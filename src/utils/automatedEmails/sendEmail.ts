// Sends mail through Microsoft Graph as an Entra app registration (client credentials flow,
// certificate credential). The app needs the Mail.Send *application* permission with admin consent,
// and should be restricted in Exchange Online (Application Access Policy) to the sender mailbox,
// otherwise it can send as any mailbox.
//
// Uses the shared "no reply" app registration, not the API's own registration (ENTRA_CLIENT_ID is only
// the audience for inbound tokens). The tenant is the same for both, so ENTRA_TENANT_ID is reused.
//
// Env (read lazily, per call): ENTRA_TENANT_ID, NO_REPLY_CLIENT_ID, NO_REPLY_CERT_KEY_PATH,
// NO_REPLY_CERT_THUMBPRINT (SHA-1, hex), NO_REPLY_MAIL_SENDER.

import { createSign, randomUUID } from "node:crypto"
import { readFileSync } from "node:fs"

const GRAPH_SCOPE = "https://graph.microsoft.com/.default"
const ASSERTION_TYPE = "urn:ietf:params:oauth:client-assertion-type:jwt-bearer"
const ASSERTION_LIFETIME_SECONDS = 10 * 60
const TOKEN_EXPIRY_MARGIN_MS = 60 * 1000
const REQUEST_TIMEOUT_MS = 30 * 1000

export class MailConfigError extends Error {}

interface MailConfig {
  tenantId: string
  clientId: string
  keyPath: string
  thumbprint: string
  sender: string
}

let cachedToken: { token: string, expiresAt: number } | undefined
let cachedKey: { path: string, pem: string } | undefined

export const getMailConfig = (): MailConfig => {

  const tenantId = process.env.ENTRA_TENANT_ID
  const clientId = process.env.NO_REPLY_CLIENT_ID
  const keyPath = process.env.NO_REPLY_CERT_KEY_PATH
  const thumbprint = process.env.NO_REPLY_CERT_THUMBPRINT
  const sender = process.env.NO_REPLY_MAIL_SENDER

  const missing = [
    ["ENTRA_TENANT_ID", tenantId],
    ["NO_REPLY_CLIENT_ID", clientId],
    ["NO_REPLY_CERT_KEY_PATH", keyPath],
    ["NO_REPLY_CERT_THUMBPRINT", thumbprint],
    ["NO_REPLY_MAIL_SENDER", sender],
  ].filter(([, value]) => !value).map(([name]) => name)

  if(missing.length > 0) {
    throw new MailConfigError(`Graph mail is not configured: set ${ missing.join(", ") }`)
  }

  return { tenantId: tenantId!, clientId: clientId!, keyPath: keyPath!, thumbprint: thumbprint!, sender: sender! }
}

const base64Url = (input: Buffer | string): string => Buffer.from(input).toString("base64url")

const getPrivateKey = (keyPath: string): string => {

  if(!cachedKey || cachedKey.path !== keyPath) {
    cachedKey = { path: keyPath, pem: readFileSync(keyPath, "utf8") }
  }

  return cachedKey.pem
}

// Signed JWT proving possession of the certificate's private key (replaces a client secret).
export const buildClientAssertion = (config: MailConfig, now: number = Math.floor(Date.now() / 1000)): string => {

  const thumbprintHex = config.thumbprint.replace(/[^0-9a-f]/gi, "")

  if(!/^[0-9a-f]{40}$/i.test(thumbprintHex)) {
    throw new MailConfigError("NO_REPLY_CERT_THUMBPRINT must be a SHA-1 thumbprint (40 hex characters)")
  }

  const header = { alg: "RS256", typ: "JWT", x5t: base64Url(Buffer.from(thumbprintHex, "hex")) }

  const claims = {
    aud: `https://login.microsoftonline.com/${ config.tenantId }/oauth2/v2.0/token`,
    iss: config.clientId,
    sub: config.clientId,
    jti: randomUUID(),
    nbf: now,
    exp: now + ASSERTION_LIFETIME_SECONDS,
  }

  const unsigned = `${ base64Url(JSON.stringify(header)) }.${ base64Url(JSON.stringify(claims)) }`
  const signature = createSign("RSA-SHA256").update(unsigned).sign(getPrivateKey(config.keyPath))

  return `${ unsigned }.${ base64Url(signature) }`
}

const getAccessToken = async (config: MailConfig): Promise<string> => {

  if(cachedToken && cachedToken.expiresAt - TOKEN_EXPIRY_MARGIN_MS > Date.now()) {
    return cachedToken.token
  }

  const response = await fetch(`https://login.microsoftonline.com/${ encodeURIComponent(config.tenantId) }/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: config.clientId,
      client_assertion_type: ASSERTION_TYPE,
      client_assertion: buildClientAssertion(config),
      scope: GRAPH_SCOPE,
      grant_type: "client_credentials",
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  const data = (await response.json().catch(() => ({}))) as { access_token?: string, expires_in?: number, error_description?: string, error?: string }

  if(!response.ok || !data.access_token) {
    throw new Error(`Graph token request failed (${ response.status }): ${ data.error_description ?? data.error ?? "no detail" }`)
  }

  cachedToken = { token: data.access_token, expiresAt: Date.now() + (data.expires_in ?? 3600) * 1000 }

  return data.access_token
}

export default async (options: { email: string | undefined, subject: string, msg: string }): Promise<void> => {

  if(!options.email) {
    throw new MailConfigError("No recipient email address")
  }

  const config = getMailConfig()
  const token = await getAccessToken(config)

  const response = await fetch(`https://graph.microsoft.com/v1.0/users/${ encodeURIComponent(config.sender) }/sendMail`, {
    method: "POST",
    headers: { Authorization: `Bearer ${ token }`, "Content-Type": "application/json" },
    body: JSON.stringify({
      message: {
        subject: options.subject,
        body: { contentType: "Text", content: options.msg },
        toRecipients: [{ emailAddress: { address: options.email } }],
      },
      saveToSentItems: false,
    }),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  })

  // Graph answers 202 Accepted with no body on success.
  if(response.status !== 202) {
    if(response.status === 401) cachedToken = undefined

    const data = (await response.json().catch(() => ({}))) as { error?: { code?: string, message?: string } }

    throw new Error(`Graph sendMail failed (${ response.status }): ${ data.error?.code ?? "" } ${ data.error?.message ?? "no detail" }`.trim())
  }
}
