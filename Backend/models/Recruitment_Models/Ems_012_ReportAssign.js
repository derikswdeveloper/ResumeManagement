const { DataTypes } = require("sequelize");
const sequelize = require("../../config/db.js");

const RoleMaster = require("../../models/Recruitment_Models/Ems_009_RoleMaster.js");

const ReportAssign = sequelize.define(
  "Ems_012_ReportAssign",
  {

    Id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },

    EmployeeId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    PhoneNo: {
      type: DataTypes.STRING,
      allowNull: false
    },

    RoleId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },

    Status: {
      type: DataTypes.STRING,
      defaultValue: "Active"
    },

    AssignBy: {
      type: DataTypes.STRING
    },

    CreatedDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW
    }

  },
  {
    tableName: "Ems_012_ReportAssign",
    timestamps: false,
    freezeTableName: true
  }
);


// ASSOCIATION
ReportAssign.belongsTo(RoleMaster, {
  foreignKey: "RoleId",
  targetKey: "RoleId"
});

module.exports = ReportAssign;