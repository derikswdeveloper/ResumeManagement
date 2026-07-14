const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const DesignationGroup = sequelize.define('DesignationGroup', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    field: 'ID',
  },
  groupName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'Group_Name',  
  },
  designation: {
    type: DataTypes.STRING,
    allowNull: false,
    primaryKey: true,
    field: 'Designation',
  },
  createDate: {
    type: DataTypes.DATEONLY,
    defaultValue: sequelize.literal('CAST(GETDATE() AS DATE)'),
    field: 'CreateDate',
  },
  active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true,
    field: 'Active',
  },
}, {
  tableName: 'Hr_Designation_Group',  
  timestamps: false,
});

module.exports = DesignationGroup;
