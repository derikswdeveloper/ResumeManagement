const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const EmployeeLanguage = sequelize.define(
  'EmployeeLanguage',
  {
    ID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,  
      allowNull: false,
    },
    rowid: {
      type: DataTypes.INTEGER,
      allowNull: true,       
    },
    Language: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    S: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    R: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    W: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },
    EmployeeId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    createuser: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    createdate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    Modifyuser: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    Modifydate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: 'Com_18_Employee_Language',
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = EmployeeLanguage;