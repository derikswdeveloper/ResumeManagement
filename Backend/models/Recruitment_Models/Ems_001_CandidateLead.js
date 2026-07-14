const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const CandidateLead = sequelize.define("Ems_001_CandidateLead", {

    LeadId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },

    Source: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },

    CampaignId: {
        type: DataTypes.STRING(20),
        allowNull: false,
    },

    CampaignName: {
        type: DataTypes.STRING(150),
        allowNull: false,
    },

    CandidateName: {
        type: DataTypes.STRING(150),
        allowNull: false,
    },

    PhoneNo: {
        type: DataTypes.STRING(15),
        allowNull: false,
    },

    Designation: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },

    Location: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },

    Status: {
        type: DataTypes.STRING(50),
        allowNull: true,
    },
    CreatedBy: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },
    CreatedDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },

}, {
    tableName: 'Ems_001_CandidateLead',
    timestamps: false,
    freezeTableName: true
});

module.exports = CandidateLead;