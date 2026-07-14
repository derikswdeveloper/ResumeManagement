const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); 

const EmployeeIDPrefix = sequelize.define(
  'EmployeeIDPrefix',
  {
    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,   
      allowNull: false,
    },
    Division: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    Unit: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    Location: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    Role: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    Prefix: {
      type: DataTypes.STRING(3), 
      allowNull: true,
    },
    Lastno: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    createdate: {
      type: DataTypes.DATE,      
      allowNull: true,
    },
  },
  {
    tableName: 'HR_114_EmployeeIDPrefix',
    timestamps: false,            
    freezeTableName: true,       
  }
);

module.exports = EmployeeIDPrefix;