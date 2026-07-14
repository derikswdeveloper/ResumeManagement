const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const InterviewLocations = sequelize.define("Emp_008_Interview_Locations", {

    LocationID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },

    LocationName: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    LocationLink: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    CreatedDate: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    }

}, {
    tableName: 'Emp_008_Interview_Locations',
    timestamps: false,
    freezeTableName: true
});

module.exports = InterviewLocations;