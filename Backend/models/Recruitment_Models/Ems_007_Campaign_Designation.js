const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const CampaignDesignation = sequelize.define("Ems_007_Campaign_Designation", {

    Id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },

    CampaignId: {
        type: DataTypes.STRING,
        allowNull: false,
    },

    DesignationName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
      RowId: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    CreatedDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    }

}, {
    tableName: 'Ems_007_Campaign_Designation',
    timestamps: false,
    freezeTableName: true
});

module.exports = CampaignDesignation;