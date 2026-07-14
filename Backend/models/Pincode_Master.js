// models/PincodeMaster.js

const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const PincodeMaster = sequelize.define('Com_9_Pincode_Master', {
  
  ID: {
    type: DataTypes.INTEGER,
  },

  Pincode: {
    type: DataTypes.STRING,
  },

  City: {
    type: DataTypes.STRING,
  },

  DISTRICT: {
    type: DataTypes.STRING,
  },

  State: {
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
  }

}, {
  tableName: 'Com_9_Pincode_Master',
  timestamps: false,
});

module.exports = PincodeMaster;