'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { ImprovementTypeInterface, ImprovementTypeCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class ImprovementType extends Model<ImprovementTypeInterface, ImprovementTypeCreationAttributes>{
    declare code: string
    declare description: string | null
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ Bond }: DatabaseInterface) {
      this.hasMany(Bond, { sourceKey: 'uuid', foreignKey: 'improvementType', as: 'Bonds' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  ImprovementType.init({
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
    tableName: 'improvementType',
    modelName: 'ImprovementType',
  })

  return ImprovementType
}