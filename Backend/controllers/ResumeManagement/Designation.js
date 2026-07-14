
const { QueryTypes } = require("sequelize");
const { Sequelize, Op } = require('sequelize');
const sequelize = require("../../config/db.js");
const designation = require('../../models/designation_model.js');
const InterviewPlan = require("../../models/Recruitment_Models/Emp_003_Interview_Plan");
const CandidateProfile = require("../../models/Recruitment_Models/Ems_002_CandidateProfile.js");

const { successResponse, errorResponse } = require('../../helper/helper.js');

// designation
const getDesignation = async (req, res) => {
  try {
    const designations = await designation.findAll({
      attributes: [
        'Designation',
        [Sequelize.fn('MIN', Sequelize.col('Rowid')), 'Rowid'] 
      ],
      where: {
        Designation: {
          [Op.ne]: null
        }
      },
      group: ['Designation'],
      order: [[Sequelize.literal('Rowid')]],
      raw: true
    });

    return successResponse(
      res,
      'Designations fetched successfully.',
      designations
    );

  } catch (error) {
    console.error('Error fetching designations:', error);
    return errorResponse(
      res,
      'Server error: Unable to fetch designations.',
      500
    );
  }
};


// GET DESIGNATIONS BY CAMPAIGN NAME
const getDesignationByCampaignId = async (req, res) => {
  try {

    const { CampaignId } = req.params;

    if (!CampaignId) {
      return errorResponse(res, "CampaignId is required");
    }

    const query = `
      SELECT
          d.Id,
          d.CampaignId,
          d.DesignationName,
          p.CampaignName

      FROM Ems_007_Campaign_Designation d

      INNER JOIN Emp_003_Interview_Plan p
          ON d.CampaignId = p.CampaignId

      WHERE d.CampaignId = :CampaignId

      ORDER BY d.DesignationName ASC
    `;

    const data = await sequelize.query(query, {
      replacements: { CampaignId },
      type: QueryTypes.SELECT,
    });

    return successResponse(
      res,
      "Designation list fetched successfully",
      data
    );

  } catch (error) {

    console.error("Error fetching designations:", error);

    return errorResponse(
      res,
      "Failed to fetch designation list",
      error.message
    );
  }
};





// const getCampaignNames = async (req, res) => {
//   try {
//     const campaigns = await InterviewPlan.findAll({
//       attributes: ["CampaignId", "CampaignName"],
//       group: ["CampaignId", "CampaignName"],
//       raw: true,
//     });

//     return successResponse(
//       res,
//       "Campaign details fetched successfully",
//       campaigns
//     );
//   } catch (error) {
//     console.error("Error fetching campaign details:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };



// const getNewCandidateCount = async (req, res) => {
//   try {

//     const { lastSyncTime } = req.query;

//     if (!lastSyncTime) {
//       return res.status(400).json({
//         error: "lastSyncTime query parameter is required"
//       });
//     }

//     // =========================
//     // FORMAT DATE FOR MSSQL
//     // =========================
//     const formattedDate = new Date(lastSyncTime)
//       .toISOString()
//       .slice(0, 19)
//       .replace("T", " ");

//     // =========================
//     // USING SEQUELIZE LITERAL
//     // =========================
//     const result = await CandidateProfile.count({
//       where: Sequelize.literal(
//         `CreatedDate > '${formattedDate}'`
//       )
//     });

//     return res.json({
//       data: {
//         NewCount: result || 0
//       }
//     });

//   } catch (error) {

//     console.error("Error in getNewCandidateCount:", error);

//     return res.status(500).json({
//       error: "Server Error"
//     });
//   }
// };

const getCampaignNames = async (req, res) => {
  try {
    const campaigns = await sequelize.query(
      `
      SELECT DISTINCT
          ip.CampaignId,
          ip.CampaignName
      FROM Emp_003_Interview_Plan ip
      ORDER BY ip.CampaignName
      `,
      {
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return successResponse(
      res,
      "Campaign details fetched successfully",
      campaigns
    );
  } catch (error) {
    console.error("Error fetching campaign details:", error);
    return errorResponse(res, "Server Error", 500);
  }
};

// const getCampaignNames = async (req, res) => {
//   try {
//     const campaigns = await sequelize.query(
//       `
//       ;WITH LatestStatus AS (
//           SELECT
//               CampaignId,
//               CandidateId,
//               Status,
//               ROW_NUMBER() OVER (
//                   PARTITION BY CampaignId, CandidateId
//                   ORDER BY InterviewScheduleId DESC
//               ) AS rn
//           FROM Ems_006_InterviewSchedule
//       )

//       SELECT DISTINCT
//           ip.CampaignId,
//           ip.CampaignName
//       FROM Emp_003_Interview_Plan ip

//       WHERE EXISTS (
//           SELECT 1
//           FROM LatestStatus ls
//           WHERE ls.CampaignId = ip.CampaignId
//             AND ls.rn = 1
//             AND ls.Status NOT IN (
//                 'Not Selected',
//                 'Selected - Appointed'
//             )
//       )

//       ORDER BY ip.CampaignName
//       `,
//       {
//         type: sequelize.QueryTypes.SELECT,
//       }
//     );

//     return successResponse(
//       res,
//       "Campaign details fetched successfully",
//       campaigns
//     );
//   } catch (error) {
//     console.error("Error fetching campaign details:", error);

//     return errorResponse(
//       res,
//       "Server Error",
//       500
//     );
//   }
// };

const getNewCandidateCount = async (req, res) => {
  try {
    const { lastSyncTime } = req.query;

    if (!lastSyncTime) {
      return res.status(400).json({
        error: "lastSyncTime query parameter is required"
      });
    }

    const formattedDate = new Date(lastSyncTime)
      .toISOString()
      .slice(0, 19)
      .replace("T", " ");

    // ✅ FIX — Find all new candidates, not just count
    // So we can return the latest CreatedDate as the new anchor
    const newCandidates = await CandidateProfile.findAll({
      where: Sequelize.literal(`CreatedDate > '${formattedDate}'`),
      attributes: ["CreatedDate"],
      order: [["CreatedDate", "DESC"]],
      raw: true,
    });

    const count = newCandidates.length;

    // ✅ Return the latest CreatedDate so frontend can advance its window
    const latestCreatedDate =
      count > 0 ? newCandidates[0].CreatedDate : null;

    return res.json({
      data: {
        NewCount: count,
        LatestCreatedDate: latestCreatedDate, // ← NEW field
      }
    });

  } catch (error) {
    console.error("Error in getNewCandidateCount:", error);
    return res.status(500).json({ error: "Server Error" });
  }
};

 
module.exports = {
  getDesignation,
  getDesignationByCampaignId,
  getNewCandidateCount,
  getCampaignNames
};

