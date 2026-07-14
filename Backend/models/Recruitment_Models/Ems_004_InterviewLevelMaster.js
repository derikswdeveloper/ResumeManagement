const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const InterviewLevelMaster = sequelize.define("Ems_004_InterviewLevelMaster", {

    InterviewLevelId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },

    LevelName: {
        type: DataTypes.STRING(100),
        allowNull: false,
    },

    LevelOrder: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },

    Status: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
    },

    CreatedDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    }

}, {
    tableName: 'Ems_004_InterviewLevelMaster',
    timestamps: false,
    freezeTableName: true
});

module.exports = InterviewLevelMaster;