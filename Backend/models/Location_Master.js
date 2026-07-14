// models/Location_Master.js

const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const Location_Master = sequelize.define(
  "Com_7_Location_Master",
  {
    LocationID: {
      type: DataTypes.INTEGER,
    },

    LocationName: {
      type: DataTypes.STRING,
    },

    Locationcode: {
      type: DataTypes.STRING,
    },

    LatMin: {
      type: DataTypes.FLOAT,
    },

    LongMin: {
      type: DataTypes.FLOAT,
    },

    LatMax: {
      type: DataTypes.FLOAT,
    },

    LongMax: {
      type: DataTypes.FLOAT,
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

    Unit: {
      type: DataTypes.STRING,
    },

    Brand: {
      type: DataTypes.STRING,
    },

    LocShort: {
      type: DataTypes.STRING,
    },

    District: {
      type: DataTypes.STRING,
    },

    State: {
      type: DataTypes.STRING,
    },

    Division: {
      type: DataTypes.STRING,
    },

    BrandType: {
      type: DataTypes.STRING,
    },

    Radious: {
      type: DataTypes.FLOAT,
    },

    LatMain: {
      type: DataTypes.FLOAT,
    },

    LongMain: {
      type: DataTypes.FLOAT,
    },
  },
  {
    tableName: "Com_7_Location_Master",
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = Location_Master;