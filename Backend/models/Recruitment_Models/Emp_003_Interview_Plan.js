const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const InterviewPlan = sequelize.define("Emp_003_Interview_Plan", {

    Id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
    },

    CampaignId: {
        type: DataTypes.STRING(20),
        primaryKey: true,
        allowNull: false,
    },

    CampaignName: {
        type: DataTypes.STRING(150),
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
        type: DataTypes.STRING(200),
        allowNull: true,
    },

    RegistrationLink: {
        type: DataTypes.STRING(500),
        allowNull: true,
    },

    CreatedDate: {
        type: DataTypes.DATE,
        allowNull: true,
        defaultValue: DataTypes.NOW,
    },

    CreatedBy: {
        type: DataTypes.STRING(100),
        allowNull: true,
    },

    Status: {
        type: DataTypes.BOOLEAN,
        allowNull: true,
        defaultValue: true,
    },
    DigitalLink: {
        type: DataTypes.STRING(1000),
        allowNull: true,
    },
    WalkInLink: {
        type: DataTypes.STRING(1000),
        allowNull: true,
    },

}, {
    tableName: 'Emp_003_Interview_Plan',
    timestamps: false,
    freezeTableName: true
});

module.exports = InterviewPlan;