'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { SuretyInterface, SuretyCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class Surety extends Model<SuretyInterface, SuretyCreationAttributes>{
    declare suretyType: string
    declare instrumentNumber: string | null
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ SuretyType }: DatabaseInterface) {
      this.belongsTo(SuretyType, { targetKey: 'uuid', foreignKey: 'suretyType', as: 'suretyTypeData' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  Surety.init({
    suretyType: {
      type: dataTypes.UUID,
      allowNull: false
    },
    instrumentNumber: {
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
    tableName: 'surety',
    modelName: 'Surety',
  })

  return Surety
}