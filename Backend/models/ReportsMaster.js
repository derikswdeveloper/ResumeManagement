// models/ReportsMaster.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

const ReportsMaster = sequelize.define("ReportsMaster", {
  ReportID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  ReportName: {
    type: DataTypes.STRING,
    allowNull: false
  },
  Rid: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: "ReportsMaster",
  timestamps: false
});

export default ReportsMaster;
