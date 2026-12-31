// Types
import { ModelStatic, Sequelize, Model } from 'sequelize'
import { BaseInterface } from "../types"

export interface BondTypeInterface extends BaseInterface {
  code: string
  description: string | null
}

export interface BondTypeCreationAttributes extends Omit<BondTypeInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface BondClassInterface extends BaseInterface {
  code: string
  description: string | null
}

export interface BondClassCreationAttributes extends Omit<BondClassInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface ImprovementTypeInterface extends BaseInterface {
  code: string
  description: string | null
}

export interface ImprovementTypeCreationAttributes extends Omit<ImprovementTypeInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface SuretyTypeInterface extends BaseInterface {
  code: string
  description: string | null
}

export interface SuretyTypeCreationAttributes extends Omit<SuretyTypeInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface SuretyInterface extends BaseInterface {
  suretyType: string
  instrumentNumber: string | null
}

export interface SuretyCreationAttributes extends Omit<SuretyInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface SubdivisionInterface extends BaseInterface {
  name: string
}

export interface SubdivisionCreationAttributes extends Omit<SubdivisionInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface ProjectInterface extends BaseInterface {
  projectNo: number
  subdivision: string
  legalDescription: string | null
  geocivixProjectId: number | null
  longitude: number | null
  latitude: number | null
}

// geocivixProjectId, longitude and latitude are written only by the geocivix-sync job
export interface ProjectCreationAttributes extends Omit<ProjectInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy' | 'geocivixProjectId' | 'longitude' | 'latitude'>{}

export interface MeetingInterface extends BaseInterface {
  meetingDate: Date | string
  reminderDate: Date | string
}

export interface MeetingCreationAttributes extends Omit<MeetingInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface BondInterface extends BaseInterface {
  subdivision: string
  project: string | null
  bondType: string | null
  bondClass: string | null
  improvement: string | null
  improvementType: string | null
  dateEstablished: Date | string | null
  originalAmount: number | null
  currentAmount: number | null
  maintenanceOriginalAmount: number | null
  maintenanceCurrentAmount: number | null
  maintenanceDateEstablished: Date | string | null
  maintenanceDateReleased: Date | string | null
  surety: string | null
  meeting: string | null
  actionRequired: string | null
  isPaperless: boolean
}

export interface BondCreationAttributes extends Omit<BondInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface ContactInterface extends BaseInterface {
  name: string | null
  company: string | null
  addressLine1: string | null
  addressLine2: string | null
  city: string | null
  state: string | null
  zip: string | null
}

export interface ContactCreationAttributes extends Omit<ContactInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface ContactEmailInterface extends BaseInterface {
  contact: string
  email: string
  isPrimary: boolean
}

export interface ContactEmailCreationAttributes extends Omit<ContactEmailInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface ContactPhoneInterface extends BaseInterface {
  contact: string
  phoneNumber: string
  extension: string | null
  phoneType: string | null
  isPrimary: boolean
}

export interface ContactPhoneCreationAttributes extends Omit<ContactPhoneInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface BondContactInterface extends BaseInterface {
  bond: string
  contact: string
}

export interface BondContactCreationAttributes extends Omit<BondContactInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface BondHistoryInterface extends BaseInterface {
  bond: string
  sequence: number
  entryDate: Date | string | null
  note: string
}

export interface BondHistoryCreationAttributes extends Omit<BondHistoryInterface, 'uuid' | 'createdAt' | 'createdBy' | 'updatedAt' | 'updatedBy'>{}

export interface DatabaseInterface {
  sequelize: Sequelize
  BondType: ModelStatic<Model<BondTypeInterface, BondTypeCreationAttributes>>
  BondClass: ModelStatic<Model<BondClassInterface, BondClassCreationAttributes>>
  ImprovementType: ModelStatic<Model<ImprovementTypeInterface, ImprovementTypeCreationAttributes>>
  SuretyType: ModelStatic<Model<SuretyTypeInterface, SuretyTypeCreationAttributes>>
  Surety: ModelStatic<Model<SuretyInterface, SuretyCreationAttributes>>
  Subdivision: ModelStatic<Model<SubdivisionInterface, SubdivisionCreationAttributes>>
  Project: ModelStatic<Model<ProjectInterface, ProjectCreationAttributes>>
  Meeting: ModelStatic<Model<MeetingInterface, MeetingCreationAttributes>>
  Bond: ModelStatic<Model<BondInterface, BondCreationAttributes>>
  Contact: ModelStatic<Model<ContactInterface, ContactCreationAttributes>>
  ContactEmail: ModelStatic<Model<ContactEmailInterface, ContactEmailCreationAttributes>>
  ContactPhone: ModelStatic<Model<ContactPhoneInterface, ContactPhoneCreationAttributes>>
  BondContact: ModelStatic<Model<BondContactInterface, BondContactCreationAttributes>>
  BondHistory: ModelStatic<Model<BondHistoryInterface, BondHistoryCreationAttributes>>
  [key: string]: ModelStatic<Model> | Sequelize
}

export interface ModelWithAssociate extends ModelStatic<Model> {
  associate: (db: DatabaseInterface) => void
}
