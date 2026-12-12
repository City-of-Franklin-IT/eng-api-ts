'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { BondContactInterface, BondContactCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class BondContact extends Model<BondContactInterface, BondContactCreationAttributes>{
    declare bond: string
    declare contact: string
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ Bond, Contact }: DatabaseInterface) {
      this.belongsTo(Bond, { targetKey: 'uuid', foreignKey: 'bond', as: 'bondData' })
      this.belongsTo(Contact, { targetKey: 'uuid', foreignKey: 'contact', as: 'contactData' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  BondContact.init({
    bond: {
      type: dataTypes.UUID,
      allowNull: false
    },
    contact: {
      type: dataTypes.UUID,
      allowNull: false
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
    tableName: 'bondContact',
    modelName: 'BondContact',
  })

  return BondContact
}