'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { ContactEmailInterface, ContactEmailCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class ContactEmail extends Model<ContactEmailInterface, ContactEmailCreationAttributes>{
    declare contact: string
    declare email: string
    declare isPrimary: boolean
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ Contact }: DatabaseInterface) {
      this.belongsTo(Contact, { targetKey: 'uuid', foreignKey: 'contact', as: 'contactData' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  ContactEmail.init({
    contact: {
      type: dataTypes.UUID,
      allowNull: false
    },
    email: {
      type: dataTypes.STRING,
      allowNull: false
    },
    isPrimary: {
      type: dataTypes.BOOLEAN,
      allowNull: false,
      get(this: any) {
        const value = this.getDataValue('isPrimary')
        return value === null || value === undefined ? null : !!value
      }
    },
    uuid: {
      type: dataTypes.UUID,
      allowNull: false,
      defaultValue: dataTypes.UUIDV4
    },
    createdBy: {
      type: dataTypes.STRING,
      allowNull: false
    },
    createdAt: {
      type: dataTypes.DATE,
      allowNull: false
    },
    updatedBy: {
      type: dataTypes.STRING,
      allowNull: false
    },
    updatedAt: {
      type: dataTypes.DATE,
      allowNull: false
    }
  }, {
    sequelize,
    freezeTableName: true,
    tableName: 'contactEmail',
    modelName: 'ContactEmail',
  })

  return ContactEmail
}