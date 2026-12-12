'use strict'

// Types
import { Sequelize, Model, DataTypes } from "sequelize"
import { BondHistoryInterface, BondHistoryCreationAttributes, DatabaseInterface } from './types'
import handleDateOnly from '@utils/handleDateOnly'

export default (sequelize: Sequelize, dataTypes: typeof DataTypes) => {
  class BondHistory extends Model<BondHistoryInterface, BondHistoryCreationAttributes>{
    declare bond: string
    declare sequence: number
    declare entryDate: Date | string | null
    declare note: string
    declare uuid: string
    declare createdBy: string
    declare createdAt: Date
    declare updatedBy: string
    declare updatedAt: Date

    static associate({ Bond }: DatabaseInterface) {
      this.belongsTo(Bond, { targetKey: 'uuid', foreignKey: 'bond', as: 'bondData' })
    }

    toJSON() {
      return { ...this.get(), id: undefined }
    }
  }

  BondHistory.init({
    bond: {
      type: dataTypes.UUID,
      allowNull: false
    },
    sequence: {
      type: dataTypes.INTEGER,
      allowNull: false
    },
    entryDate: {
      type: dataTypes.DATEONLY,
      allowNull: true,
      get(this: any) {
        return handleDateOnly(this.getDataValue('entryDate') as Date | string | null, 'YYYY-MM-DD')
      }
    },
    note: {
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
    tableName: 'bondHistory',
    modelName: 'BondHistory',
  })

  return BondHistory
}