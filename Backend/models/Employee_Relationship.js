const { DataTypes } = require('sequelize');
const sequelize = require('../config/db'); 

const EmployeeRelationship = sequelize.define(
  'EmployeeRelationship',
  {
    rowid: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false, 
    },
    RelationName: {
      type: DataTypes.STRING,
      allowNull: true, 
    },
    DOB: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    Relationship: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Ocupation: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Nominee: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Employeeid: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    Createdate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    createuser: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    Modifydate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    Modifyuser: {
      type: DataTypes.STRING,
      allowNull: true,
    },
  },
  {
    tableName: 'Com_17_Employee_Relationship',
    timestamps: false, 
  }
);

module.exports = EmployeeRelationship;