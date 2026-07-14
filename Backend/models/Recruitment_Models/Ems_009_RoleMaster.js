
const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const RoleMaster = sequelize.define("Ems_009_RoleMaster", {

    RoleId: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },

      RoleName: {
        type: DataTypes.STRING,
        allowNull: false
      },

      Status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
      },

      CreatedDate: {
        type: DataTypes.DATE,
        defaultValue: sequelize.literal("GETDATE()")
      }

}, {
    tableName: 'Ems_009_RoleMaster',
    timestamps: false,
    freezeTableName: true
});

module.exports = RoleMaster;