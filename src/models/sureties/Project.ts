'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { ProjectInterface, ProjectCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class Project extends Model<ProjectInterface, ProjectCreationAttributes>{
    declare projectNo: number
    declare subdivision: string
    declare legalDescription: string | null
    declare geocivixProjectId: number | null
    declare longitude: number | null
    declare latitude: number | null
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ Bond, Subdivision }: DatabaseInterface) {
      this.belongsTo(Subdivision, { targetKey: 'uuid', foreignKey: 'subdivision', as: 'subdivisionData' })
      this.hasMany(Bond, { sourceKey: 'uuid', foreignKey: 'project', as: 'Bonds' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  Project.init({
    projectNo: {
      type: dataTypes.INTEGER,
      allowNull: false
    },
    subdivision: {
      type: dataTypes.UUID,
      allowNull: false
    },
    legalDescription: {
      type: dataTypes.STRING,
      allowNull: true
    },
    // Set by the geocivix-sync job (scripts/geocivix-sync); read-only through the API
    geocivixProjectId: {
      type: dataTypes.INTEGER,
      allowNull: true
    },
    longitude: {
      type: dataTypes.DECIMAL(9, 6),
      allowNull: true,
      get(this: any) {
        const value = this.getDataValue('longitude')
        return value === null || value === undefined ? null : parseFloat(value)
      }
    },
    latitude: {
      type: dataTypes.DECIMAL(9, 6),
      allowNull: true,
      get(this: any) {
        const value = this.getDataValue('latitude')
        return value === null || value === undefined ? null : parseFloat(value)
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
    tableName: 'project',
    modelName: 'Project',
  })

  return Project
}