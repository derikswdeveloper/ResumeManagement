const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const ReasonMaster = sequelize.define("Ems_005_ReasonMaster", {

    ReasonId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },

    ReasonName: {
        type: DataTypes.STRING(150),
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
    tableName: 'Ems_005_ReasonMaster',
    timestamps: false,
    freezeTableName: true
});

module.exports = ReasonMaster;