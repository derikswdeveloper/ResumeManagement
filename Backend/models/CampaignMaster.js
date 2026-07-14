const { DataTypes } = require("sequelize");
const sequelize = require("../config/db"); // Sequelize instance

const CampaignMaster = sequelize.define(
  "CampaignMaster",
  {
    CampaignId: {
      type: DataTypes.STRING(50),
      primaryKey: true,
    },
    CampaignName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },

    CreatedBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },

    IsActive: {
      type: DataTypes.BOOLEAN, 
      allowNull: true,
    },
  },
  {
    tableName: "CampaignMaster", 
    timestamps: false,
  }
);

module.exports = CampaignMaster;