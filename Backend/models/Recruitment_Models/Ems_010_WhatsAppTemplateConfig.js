const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const RoleMaster = require("../Recruitment_Models/Ems_009_RoleMaster.js");

const WhatsAppTemplate = sequelize.define(
  "Ems_010_WhatsAppTemplateConfig",
  {

    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    TemplateName: {
      type: DataTypes.STRING,
      allowNull: false
    },

    RoleId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    SendingTime: {
      type: DataTypes.TIME
    },
    // ✅ NEW FIELD
    // SendingDays: {
    //   type: DataTypes.JSON,
    //   allowNull: true,
    //   defaultValue: []
    // },

    Status: {
      type: DataTypes.STRING,
      defaultValue: "Active"
    },

    Remarks: {
      type: DataTypes.STRING
    },

    CreatedBy: {
      type: DataTypes.INTEGER
    },

    CreatedDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    },

    UpdatedBy: {
      type: DataTypes.INTEGER
    },

    UpdatedDate: {
      type: DataTypes.DATE
    }

  },
  {
    tableName: 'Ems_010_WhatsAppTemplateConfig',
    timestamps: false,
    freezeTableName: true
  }
);


// ASSOCIATION
WhatsAppTemplate.belongsTo(RoleMaster, {
  foreignKey: "RoleId",
  targetKey: "RoleId"
});

module.exports = WhatsAppTemplate;