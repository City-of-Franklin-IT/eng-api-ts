'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { ProjectInterface, ProjectCreationAttributes, DatabaseInterface } from './types'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class Project extends Model<ProjectInterface, ProjectCreationAttributes>{
    declare projectNo: number
    declare subdivision: string
    declare legalDescription: string | null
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