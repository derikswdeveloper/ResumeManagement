const { DataTypes, Model } = require('sequelize');

const sequelize = require('../config/db');

const DesignationPlan = sequelize.define('DesignationPlan', {
  rid: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'Rid'
  },
  department: {
    type: DataTypes.STRING,
    field: 'Department'
  },
  unit: {
    type: DataTypes.STRING,
    field: 'Unit'
  },
  designation: {
    type: DataTypes.STRING,
    field: 'Designation'
  },
  plan1: {
    type: DataTypes.INTEGER,
    field: 'Plan1'
  },
  statusDate: {
    type: DataTypes.DATE,
    field: 'Statusdate'
  },
  ord: {
    type: DataTypes.INTEGER,
    field: 'Ord'
  },
  location: {
    type: DataTypes.STRING,
    field: 'Location'
  },
  category: {
    type: DataTypes.STRING,
    field: 'Category'
  },
  subCategory: {
    type: DataTypes.STRING,
    field: 'SubCategory'
  },
  division: {
    type: DataTypes.STRING,
    field: 'Division'
  },
  bUnit: {
    type: DataTypes.STRING,
    field: 'BUnit'
  },
  basic: {
    type: DataTypes.DECIMAL(18, 2),
    field: 'Basic'
  },
  qualification: {
    type: DataTypes.STRING,
    field: 'Qualification'
  },
  active: {
    type: DataTypes.BOOLEAN,
    field: 'Active'
  },
  createUser: {
    type: DataTypes.STRING,
    field: 'createuser'
  },
  modifyUser: {
    type: DataTypes.STRING,
    field: 'modifyuser'
  },
  rowId: {
    type: DataTypes.INTEGER,
    field: 'Rowid'
  }
}, {

  tableName: 'Hr_120_Designation_Plan',
  timestamps: true,
  createdAt: 'createdate',
  updatedAt: 'modifydate'
});



module.exports = DesignationPlan;
