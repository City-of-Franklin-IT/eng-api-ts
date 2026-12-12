'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { SubdivisionInterface, SubdivisionCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class Subdivision extends Model<SubdivisionInterface, SubdivisionCreationAttributes>{
    declare name: string
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ Bond, Project }: DatabaseInterface) {
      this.hasMany(Project, { sourceKey: 'uuid', foreignKey: 'subdivision', as: 'Projects' })
      this.hasMany(Bond, { sourceKey: 'uuid', foreignKey: 'subdivision', as: 'Bonds' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  Subdivision.init({
    name: {
      type: dataTypes.STRING,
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
    tableName: 'subdivision',
    modelName: 'Subdivision',
  })

  return Subdivision
}