const { DataTypes, Sequelize } = require('sequelize');
const sequelize = require('../config/db');

const Candidate = sequelize.define('Candidate', {
  CandidateID: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },

  CandidateName: {
    type: DataTypes.STRING(150),
    allowNull: false,
  },

  ContactNo: {
    type: DataTypes.STRING(20),
    allowNull: false,  
  },

  CampaignName: {
    type: DataTypes.STRING(150),
    allowNull: true,
  },

  Location: {
    type: DataTypes.STRING(150),
    allowNull: true,
  },

  Email: {
    type: DataTypes.STRING(150),
    allowNull: true,
  },

  Resume: {
    type: DataTypes.STRING(500),
    allowNull: true,
  },
  BusinessUnit: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },

    Designation: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
  CreatedDate: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: Sequelize.literal('GETDATE()')
  }

}, {
  tableName: 'Candidate_Register',
  timestamps: false,
  freezeTableName: true
});

module.exports = Candidate;