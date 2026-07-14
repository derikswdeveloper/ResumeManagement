// ----- CandidateProfile Model ------

const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const CandidateProfile = sequelize.define(
  "Ems_002_CandidateProfile",
  {

    CandidateId: {
      type: DataTypes.STRING(50),
      primaryKey: true,
      allowNull: false,
      unique: true,
    },

    CampaignId: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },

    PhoneNo: {
      type: DataTypes.STRING(15),
      allowNull: false,
    },

    CandidateName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },

    EmailId: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },

    Gender: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },

    Pincode: {
      type: DataTypes.STRING(10),
      allowNull: true,
    },

    City: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    State: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    District: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    Designation: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    Department: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    TotalYearsOfExperience: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },

    RelevantYearsOfExperience: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,
    },

    CurrentCompany: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },

    CurrentLocation: {
      type: DataTypes.STRING(250),
      allowNull: true,
    },

    PreferredJobLocation: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    NoticePeriod: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },

    CurrentSalary: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },

    ExpectedSalary: {
      type: DataTypes.DECIMAL(12, 2),
      allowNull: true,
    },

    Status: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    Resume: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    Photo: {
      type: DataTypes.TEXT,
      allowNull: true,
    },

    IsImageCaptured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },

    ImageCapturedDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
      Source: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
      ReferredBy: {
      type: DataTypes.STRING(200),
      allowNull: true,
    },
  },
  {
    tableName: 'Ems_002_CandidateProfile',
    timestamps: false,
    freezeTableName: true,

    indexes: [
      {
        unique: true,
        fields: ['CampaignId', 'PhoneNo'],
        name: 'UQ_Campaign_Phone',
      },
    ],
  }
);

module.exports = CandidateProfile;