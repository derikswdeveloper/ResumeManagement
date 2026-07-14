// const { DataTypes } = require('sequelize');
// const sequelize = require('../../config/db.js');

// const InterviewSchedule = sequelize.define("Ems_006_InterviewSchedule", {

//     InterviewScheduleId: {
//         type: DataTypes.INTEGER,
//         primaryKey: true,
//         autoIncrement: true,
//     },

//     PhoneNo: {
//         type: DataTypes.STRING(15),
//         allowNull: false,
//     },

//     CampaignId: {
//         type: DataTypes.STRING(20),
//         allowNull: false,
//     },

//     InterviewDate: {
//         type: DataTypes.DATEONLY,
//         allowNull: false,
//     },

//     InterviewTime: {
//         type: DataTypes.TIME,
//         allowNull: false,
//     },

//     InterviewLocation: {
//         type: DataTypes.STRING(200),
//         allowNull: true,
//     },

//     ScheduledBy: {
//         type: DataTypes.STRING(100),
//         allowNull: true,
//     },

//     Status: {
//         type: DataTypes.STRING(50),
//         allowNull: true,
//     },

//     ReasonId: {
//         type: DataTypes.INTEGER,
//         allowNull: true,
//     },

//     InterviewLevelId: {
//         type: DataTypes.INTEGER,
//         allowNull: true,
//     },

//     Remarks: {
//         type: DataTypes.STRING(500),
//         allowNull: true,
//     },

//     Result: {
//         type: DataTypes.STRING(100),
//         allowNull: true,
//     },

//     CreatedDate: {
//         type: DataTypes.DATE,
//         allowNull: false,
//         defaultValue: DataTypes.NOW,
//     }

// }, {
//     tableName: 'Ems_006_InterviewSchedule',
//     timestamps: false,
//     freezeTableName: true
// });

// module.exports = InterviewSchedule;




// ----- InterviewSchedule Model -----
const { DataTypes } = require('sequelize');
const sequelize = require('../../config/db.js');

const CandidateProfile = require('./Ems_002_CandidateProfile.js');

const InterviewSchedule = sequelize.define(
  "Ems_006_InterviewSchedule",
  {

    InterviewScheduleId: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
      allowNull: false,
    },

    CandidateId: {
      type: DataTypes.STRING(50),
      allowNull: false,

      references: {
        model: CandidateProfile,
        key: 'CandidateId',
      },
    },

    CampaignId: {
      type: DataTypes.STRING(20),
      allowNull: false,
    },

    PhoneNo: {
      type: DataTypes.STRING(15),
      allowNull: false,
    },

    InterviewDate: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    InterviewTime: {
      type: DataTypes.TIME,
      allowNull: false,
    },

    InterviewLocation: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    ScheduledBy: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    Status: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    ReasonId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    InterviewLevelId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },

    Remarks: {
      type: DataTypes.STRING(500),
      allowNull: true,
    },

    Result: {
      type: DataTypes.STRING(100),
      allowNull: true,
    },

    CreatedDate: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    InterviewedBy: {
      type: DataTypes.STRING(150),
      allowNull: true,
    },
    StatusUpdatedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },

  },
  {
    tableName: 'Ems_006_InterviewSchedule',
    timestamps: false,
    freezeTableName: true,
  }
);

module.exports = InterviewSchedule;