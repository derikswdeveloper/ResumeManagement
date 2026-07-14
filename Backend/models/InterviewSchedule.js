// models/InterviewSchedule.js

const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const InterviewSchedule = sequelize.define(
  "Emp_03_InterviewSchedule",
  {
    ISID: {
      type: DataTypes.STRING(20),
      primaryKey: true,
      allowNull: false,
    },

    CampaignId: {
      type: DataTypes.INTEGER,
      allowNull: false, 
    },

    CampaignName: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },

    StartDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    EndDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    InterviewPlace: {
      type: DataTypes.STRING(250),
      allowNull: true,
    },

    RegistrationLink: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    tableName: "Emp_03_InterviewSchedule",
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = InterviewSchedule;