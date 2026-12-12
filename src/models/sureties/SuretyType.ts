'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { SuretyTypeInterface, SuretyTypeCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class SuretyType extends Model<SuretyTypeInterface, SuretyTypeCreationAttributes>{
    declare code: string
    declare description: string | null
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ Surety }: DatabaseInterface) {
      this.hasMany(Surety, { sourceKey: 'uuid', foreignKey: 'suretyType', as: 'Sureties' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  SuretyType.init({
    code: {
      type: dataTypes.STRING,
      allowNull: false
    },
    description: {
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
    tableName: 'suretyType',
    modelName: 'SuretyType',
  })

  return SuretyType
}