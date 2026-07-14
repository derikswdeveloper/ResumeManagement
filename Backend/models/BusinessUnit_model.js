const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const BusinessUnit = sequelize.define('BusinessUnit', {
  rid: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'Rid'
  },
  unit: {
    type: DataTypes.STRING,
    field: 'Unit'
  },
  businessUnit: {
    type: DataTypes.STRING,
    field: 'Business_unit'
  },
  active: {
    type: DataTypes.STRING,
    field: 'Active'
  },
  collection: {
    type: DataTypes.STRING,
    field: 'Collection'
  },
  warehouse: {
    type: DataTypes.STRING,
    field: 'WareHouse'
  }
}, {
  tableName: 'Com_198_Business_Unit',
  timestamps: false
});

module.exports = BusinessUnit;
