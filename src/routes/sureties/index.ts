import path from 'path'
import bondType from './bond-type'
import bondClass from './bond-class'
import improvementType from './improvement-type'
import suretyType from './surety-type'
import surety from './surety'
import subdivision from './subdivision'
import project from './project'
import meeting from './meeting'
import bond from './bond'
import contact from './contact'
import contactEmail from './contact-email'
import contactPhone from './contact-phone'
import bondContact from './bond-contact'
import bondHistory from './bond-history'

// Types
import { Express, Router } from 'express'

export default (app: Express) => {
  const baseURL = `${ process.env.BASE_URL }/${ path.basename(__dirname) }`

  const setURL = (urlPath: string, router: Router) => {
    return app.use(`${ baseURL }${ urlPath }`, router)
  }

  setURL('/bond-type', bondType)
  setURL('/bond-class', bondClass)
  setURL('/improvement-type', improvementType)
  setURL('/surety-type', suretyType)
  setURL('/surety', surety)
  setURL('/subdivision', subdivision)
  setURL('/project', project)
  setURL('/meeting', meeting)
  setURL('/bond', bond)
  setURL('/contact', contact)
  setURL('/contact-email', contactEmail)
  setURL('/contact-phone', contactPhone)
  setURL('/bond-contact', bondContact)
  setURL('/bond-history', bondHistory)
}
