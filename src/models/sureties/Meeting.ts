'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { MeetingInterface, MeetingCreationAttributes, DatabaseInterface } from './types'
import handleDateOnly from '@utils/handleDateOnly'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class Meeting extends Model<MeetingInterface, MeetingCreationAttributes>{
    declare meetingDate: Date | string
    declare reminderDate: Date | string
    declare name: string | null
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ Bond }: DatabaseInterface) {
      this.hasMany(Bond, { sourceKey: 'uuid', foreignKey: 'meeting', as: 'Bonds' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  Meeting.init({
    meetingDate: {
      type: dataTypes.DATEONLY,
      allowNull: false,
      get(this: any) {
        return handleDateOnly(this.getDataValue('meetingDate') as Date | string | null, 'YYYY-MM-DD')
      }
    },
    reminderDate: {
      type: dataTypes.DATEONLY,
      allowNull: false,
      get(this: any) {
        return handleDateOnly(this.getDataValue('reminderDate') as Date | string | null, 'YYYY-MM-DD')
      }
    },
    name: {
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
    tableName: 'meeting',
    modelName: 'Meeting',
  })

  return Meeting
}