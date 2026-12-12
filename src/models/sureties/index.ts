import dotenv from 'dotenv'
dotenv.config({ path: 'config/config.env' })

// Types
import { Sequelize, Model, DataTypes, ModelStatic } from 'sequelize'
import BondTypeModel from './BondType'
import BondClassModel from './BondClass'
import ImprovementTypeModel from './ImprovementType'
import SuretyTypeModel from './SuretyType'
import SuretyModel from './Surety'
import SubdivisionModel from './Subdivision'
import ProjectModel from './Project'
import MeetingModel from './Meeting'
import BondModel from './Bond'
import ContactModel from './Contact'
import ContactEmailModel from './ContactEmail'
import ContactPhoneModel from './ContactPhone'
import BondContactModel from './BondContact'
import BondHistoryModel from './BondHistory'
import { ConfigInterface, DBPathInterface } from '@models/types'
import { BondTypeInterface, BondTypeCreationAttributes, BondClassInterface, BondClassCreationAttributes, ImprovementTypeInterface, ImprovementTypeCreationAttributes, SuretyTypeInterface, SuretyTypeCreationAttributes, SuretyInterface, SuretyCreationAttributes, SubdivisionInterface, SubdivisionCreationAttributes, ProjectInterface, ProjectCreationAttributes, MeetingInterface, MeetingCreationAttributes, BondInterface, BondCreationAttributes, ContactInterface, ContactCreationAttributes, ContactEmailInterface, ContactEmailCreationAttributes, ContactPhoneInterface, ContactPhoneCreationAttributes, BondContactInterface, BondContactCreationAttributes, BondHistoryInterface, BondHistoryCreationAttributes, DatabaseInterface, ModelWithAssociate } from './types'

const env = process.env.NODE_ENV || 'development'

import config from '../../config/config'

const cfg = config as ConfigInterface

const db = {
  sequelize: {} as Sequelize,
  BondType: {} as ModelStatic<Model<BondTypeInterface, BondTypeCreationAttributes>>,
  BondClass: {} as ModelStatic<Model<BondClassInterface, BondClassCreationAttributes>>,
  ImprovementType: {} as ModelStatic<Model<ImprovementTypeInterface, ImprovementTypeCreationAttributes>>,
  SuretyType: {} as ModelStatic<Model<SuretyTypeInterface, SuretyTypeCreationAttributes>>,
  Surety: {} as ModelStatic<Model<SuretyInterface, SuretyCreationAttributes>>,
  Subdivision: {} as ModelStatic<Model<SubdivisionInterface, SubdivisionCreationAttributes>>,
  Project: {} as ModelStatic<Model<ProjectInterface, ProjectCreationAttributes>>,
  Meeting: {} as ModelStatic<Model<MeetingInterface, MeetingCreationAttributes>>,
  Bond: {} as ModelStatic<Model<BondInterface, BondCreationAttributes>>,
  Contact: {} as ModelStatic<Model<ContactInterface, ContactCreationAttributes>>,
  ContactEmail: {} as ModelStatic<Model<ContactEmailInterface, ContactEmailCreationAttributes>>,
  ContactPhone: {} as ModelStatic<Model<ContactPhoneInterface, ContactPhoneCreationAttributes>>,
  BondContact: {} as ModelStatic<Model<BondContactInterface, BondContactCreationAttributes>>,
  BondHistory: {} as ModelStatic<Model<BondHistoryInterface, BondHistoryCreationAttributes>>
} as DatabaseInterface

const dbPath: DBPathInterface = cfg[env].databases['sureties']

db.sequelize = new Sequelize(dbPath.database, dbPath.username, dbPath.password, dbPath)

db.BondType = BondTypeModel(db.sequelize, DataTypes)
db.BondClass = BondClassModel(db.sequelize, DataTypes)
db.ImprovementType = ImprovementTypeModel(db.sequelize, DataTypes)
db.SuretyType = SuretyTypeModel(db.sequelize, DataTypes)
db.Surety = SuretyModel(db.sequelize, DataTypes)
db.Subdivision = SubdivisionModel(db.sequelize, DataTypes)
db.Project = ProjectModel(db.sequelize, DataTypes)
db.Meeting = MeetingModel(db.sequelize, DataTypes)
db.Bond = BondModel(db.sequelize, DataTypes)
db.Contact = ContactModel(db.sequelize, DataTypes)
db.ContactEmail = ContactEmailModel(db.sequelize, DataTypes)
db.ContactPhone = ContactPhoneModel(db.sequelize, DataTypes)
db.BondContact = BondContactModel(db.sequelize, DataTypes)
db.BondHistory = BondHistoryModel(db.sequelize, DataTypes)

Object.keys(db).forEach(modelName => {
  if((db[modelName] as ModelWithAssociate).associate) {
    (db[modelName] as ModelWithAssociate).associate(db)
  }
})

export const BondType = db.BondType
export const BondClass = db.BondClass
export const ImprovementType = db.ImprovementType
export const SuretyType = db.SuretyType
export const Surety = db.Surety
export const Subdivision = db.Subdivision
export const Project = db.Project
export const Meeting = db.Meeting
export const Bond = db.Bond
export const Contact = db.Contact
export const ContactEmail = db.ContactEmail
export const ContactPhone = db.ContactPhone
export const BondContact = db.BondContact
export const BondHistory = db.BondHistory
export const sequelize = db.sequelize
