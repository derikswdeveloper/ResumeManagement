// models/ReportPermissions.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";
import ReportsMaster from "./ReportsMaster.js";

const ReportPermissions = sequelize.define("ReportPermissions", {
  ID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  RoleName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  ReportID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: ReportsMaster,
      key: "ReportID"
    }
  },
  status: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
}, {
  tableName: "ReportPermissions",
  timestamps: false
});

// Association: Each permission belongs to a report
ReportPermissions.belongsTo(ReportsMaster, { foreignKey: "ReportID" });

export default ReportPermissions;
