// models/LoginMaster.js

const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); // Your Sequelize instance

const LoginMaster = sequelize.define('LoginMaster', {
  EmployeeMasterID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    allowNull: false,
  },
  UserName: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  Password: {
    type: DataTypes.STRING,
  },
  Active: {
    type: DataTypes.BOOLEAN,
  },
  Project1: {
    type: DataTypes.STRING,
  },
  Project2: {
    type: DataTypes.STRING,
  },
  Createdate: {
    type: DataTypes.DATE,
  },
  modifydate: {
    type: DataTypes.DATE,
  },
  CreateUser: {
    type: DataTypes.STRING,
  },
  ID: {
    type: DataTypes.INTEGER,
  },
  Role: {
    type: DataTypes.STRING,
  },
  Unit: {
    type: DataTypes.STRING,
  },
  Location: {
    type: DataTypes.STRING,
  },
  Dept: {
    type: DataTypes.STRING,
  },
  Designation: {
    type: DataTypes.STRING,
  },
  Project2role: {
    type: DataTypes.STRING,
  },
  otp: {
    type: DataTypes.STRING,
  },
  EnqAssign: {
    type: DataTypes.STRING,
  },
  Complaint_Type: {
    type: DataTypes.STRING,
  },
  EnqDemo: {
    type: DataTypes.STRING,
  },
  Brand: {
    type: DataTypes.STRING,
  },
  BrandType: {
    type: DataTypes.STRING,
  },
  ReportTo: {
    type: DataTypes.STRING,
  },
  Role1: {
    type: DataTypes.STRING,
  },
  password1: {
    type: DataTypes.STRING,
  },
  ReportTo2: {
    type: DataTypes.STRING,
  },
}, {
  tableName: 'Com_1_Login_Master',
  timestamps: false,
});

module.exports = LoginMaster;
