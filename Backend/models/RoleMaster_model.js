// models/RoleMaster.js
import { DataTypes } from "sequelize";
import sequelize from "../config/db.js"; 

const RoleMaster = sequelize.define("Com_10_Role_Master", {
  rid: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  rolename: {
    type: DataTypes.STRING
  },
  projectName: {
    type: DataTypes.STRING
  }
}, {
  tableName: "Com_10_Role_Master",
  timestamps: false
});

export default RoleMaster;
