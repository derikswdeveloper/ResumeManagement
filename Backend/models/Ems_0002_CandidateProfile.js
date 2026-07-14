const { DataTypes } = require("sequelize");
const sequelize = require("../config/db"); // adjust path as needed

const CandidateProfile = sequelize.define(
  "CandidateProfile",
  {
    // Auto-increment integer, unique but not primary key
    Id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      allowNull: false,
      unique: true,
    },
    // NEW PRIMARY KEY – string, generated in code (e.g., CAND0001)
    CandidateId: {
      type: DataTypes.STRING(50),
      primaryKey: true,
      allowNull: false,
    },
    // PhoneNo is no longer a primary key, but still required
    PhoneNo: {
      type: DataTypes.STRING(15),
      allowNull: false,
    },
    CampaignId: {
      type: DataTypes.STRING(20),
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
    Designation: {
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
      type: DataTypes.STRING(100),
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
    District: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    Status: {
      type: DataTypes.STRING(50),
      allowNull: true,
    },
    Resume: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },
    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    Gender: {
      type: DataTypes.STRING(20),
      allowNull: true,
    },
    Department: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },
    // ========== NEW COLUMNS ==========
    Photo: {
      type: DataTypes.TEXT, // or DataTypes.STRING(MAX) if you prefer
      allowNull: true,
    },
    IsImageCaptured: {
      type: DataTypes.BOOLEAN,
      allowNull: true,
      defaultValue: false,
    },
    ImageCapturedDate: {
      type: DataTypes.DATE,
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
    tableName: "Ems_0002_CandidateProfile", // Use correct table name (the one you showed earlier)
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = CandidateProfile; 