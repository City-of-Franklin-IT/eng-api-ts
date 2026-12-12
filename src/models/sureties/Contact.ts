'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { ContactInterface, ContactCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class Contact extends Model<ContactInterface, ContactCreationAttributes>{
    declare name: string | null
    declare company: string | null
    declare addressLine1: string | null
    declare addressLine2: string | null
    declare city: string | null
    declare state: string | null
    declare zip: string | null
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ BondContact, ContactEmail, ContactPhone }: DatabaseInterface) {
      this.hasMany(ContactEmail, { sourceKey: 'uuid', foreignKey: 'contact', as: 'Emails' })
      this.hasMany(ContactPhone, { sourceKey: 'uuid', foreignKey: 'contact', as: 'Phones' })
      this.hasMany(BondContact, { sourceKey: 'uuid', foreignKey: 'contact', as: 'BondContacts' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  Contact.init({
    name: {
      type: dataTypes.STRING,
      allowNull: true
    },
    company: {
      type: dataTypes.STRING,
      allowNull: true
    },
    addressLine1: {
      type: dataTypes.STRING,
      allowNull: true
    },
    addressLine2: {
      type: dataTypes.STRING,
      allowNull: true
    },
    city: {
      type: dataTypes.STRING,
      allowNull: true
    },
    state: {
      type: dataTypes.STRING,
      allowNull: true
    },
    zip: {
      type: dataTypes.STRING,
      allowNull: true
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
    tableName: 'contact',
    modelName: 'Contact',
  })

  return Contact
}