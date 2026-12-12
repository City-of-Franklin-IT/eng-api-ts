import { Op, Sequelize } from 'sequelize'

// Types
import { WhereOptions } from 'sequelize'
import { ParsedQs } from 'qs'

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

// Escape SQL Server LIKE wildcards so user input matches literally
export const likeContains = (term: string) => `%${ term.replace(/[[\]%_]/g, ch => `[${ ch }]`) }%`

// A single string query param; arrays (?a=1&a=2) and objects are ignored
export const queryString = (value: undefined | string | ParsedQs | (string | ParsedQs)[]) =>
  typeof value === 'string' && value.trim() ? value.trim() : undefined

export const isDateOnly = (value: string | undefined): value is string => !!value && DATE_ONLY.test(value)

// Every whitespace-separated word must match at least one searchable field.
// Uses the include aliases from getBonds (subdivisionData, projectData, suretyData).
export const bondSearchWhere = (search: string): WhereOptions[] =>
  search
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 10)
    .map(word => {
      const like = { [Op.like]: likeContains(word) }

      return {
        [Op.or]: [
          { improvement: like },
          { legalDescription: like },
          { actionRequired: like },
          { '$subdivisionData.name$': like },
          { '$suretyData.instrumentNumber$': like },
          Sequelize.where(Sequelize.cast(Sequelize.col('projectData.projectNo'), 'NVARCHAR(20)'), like)
        ]
      }
    })
