'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { BondInterface, BondCreationAttributes, DatabaseInterface } from './types'
import handleDateOnly from '@utils/handleDateOnly'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class Bond extends Model<BondInterface, BondCreationAttributes>{
    declare subdivision: string
    declare project: string | null
    declare bondType: string | null
    declare bondClass: string | null
    declare improvement: string | null
    declare improvementType: string | null
    declare dateEstablished: Date | string | null
    declare originalAmount: number | null
    declare currentAmount: number | null
    declare maintenanceOriginalAmount: number | null
    declare maintenanceCurrentAmount: number | null
    declare maintenanceDateEstablished: Date | string | null
    declare maintenanceDateReleased: Date | string | null
    declare surety: string | null
    declare meeting: string | null
    declare actionRequired: string | null
    declare isPaperless: boolean
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ BondClass, BondContact, BondHistory, BondType, ImprovementType, Meeting, Project, Subdivision, Surety }: DatabaseInterface) {
      this.belongsTo(Subdivision, { targetKey: 'uuid', foreignKey: 'subdivision', as: 'subdivisionData' })
      this.belongsTo(Project, { targetKey: 'uuid', foreignKey: 'project', as: 'projectData' })
      this.belongsTo(BondType, { targetKey: 'uuid', foreignKey: 'bondType', as: 'bondTypeData' })
      this.belongsTo(BondClass, { targetKey: 'uuid', foreignKey: 'bondClass', as: 'bondClassData' })
      this.belongsTo(ImprovementType, { targetKey: 'uuid', foreignKey: 'improvementType', as: 'improvementTypeData' })
      this.belongsTo(Surety, { targetKey: 'uuid', foreignKey: 'surety', as: 'suretyData' })
      this.belongsTo(Meeting, { targetKey: 'uuid', foreignKey: 'meeting', as: 'meetingData' })
      this.hasMany(BondHistory, { sourceKey: 'uuid', foreignKey: 'bond', as: 'BondHistories' })
      this.hasMany(BondContact, { sourceKey: 'uuid', foreignKey: 'bond', as: 'BondContacts' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  Bond.init({
    subdivision: {
      type: dataTypes.UUID,
      allowNull: false
    },
    project: {
      type: dataTypes.UUID,
      allowNull: true
    },
    bondType: {
      type: dataTypes.UUID,
      allowNull: true
    },
    bondClass: {
      type: dataTypes.UUID,
      allowNull: true
    },
    improvement: {
      type: dataTypes.STRING,
      allowNull: true
    },
    improvementType: {
      type: dataTypes.UUID,
      allowNull: true
    },
    dateEstablished: {
      type: dataTypes.DATEONLY,
      allowNull: true,
      get(this: any) {
        return handleDateOnly(this.getDataValue('dateEstablished') as Date | string | null, 'YYYY-MM-DD')
      }
    },
    originalAmount: {
      type: dataTypes.DECIMAL(12, 2),
      allowNull: true,
      get(this: any) {
        const value = this.getDataValue('originalAmount')
        return value === null || value === undefined ? null : parseFloat(value)
      }
    },
    currentAmount: {
      type: dataTypes.DECIMAL(12, 2),
      allowNull: true,
      get(this: any) {
        const value = this.getDataValue('currentAmount')
        return value === null || value === undefined ? null : parseFloat(value)
      }
    },
    maintenanceOriginalAmount: {
      type: dataTypes.DECIMAL(12, 2),
      allowNull: true,
      get(this: any) {
        const value = this.getDataValue('maintenanceOriginalAmount')
        return value === null || value === undefined ? null : parseFloat(value)
      }
    },
    maintenanceCurrentAmount: {
      type: dataTypes.DECIMAL(12, 2),
      allowNull: true,
      get(this: any) {
        const value = this.getDataValue('maintenanceCurrentAmount')
        return value === null || value === undefined ? null : parseFloat(value)
      }
    },
    maintenanceDateEstablished: {
      type: dataTypes.DATEONLY,
      allowNull: true,
      get(this: any) {
        return handleDateOnly(this.getDataValue('maintenanceDateEstablished') as Date | string | null, 'YYYY-MM-DD')
      }
    },
    maintenanceDateReleased: {
      type: dataTypes.DATEONLY,
      allowNull: true,
      get(this: any) {
        return handleDateOnly(this.getDataValue('maintenanceDateReleased') as Date | string | null, 'YYYY-MM-DD')
      }
    },
    surety: {
      type: dataTypes.UUID,
      allowNull: true
    },
    meeting: {
      type: dataTypes.UUID,
      allowNull: true
    },
    actionRequired: {
      type: dataTypes.STRING,
      allowNull: true
    },
    isPaperless: {
      type: dataTypes.BOOLEAN,
      allowNull: false,
      get(this: any) {
        const value = this.getDataValue('isPaperless')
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
    tableName: 'bond',
    modelName: 'Bond',
  })

  return Bond
}