// Controller / ResumeManagement/Import_Candidate.js

const { Sequelize,Op, fn, col, where, literal } = require("sequelize");
const sequelize = require("../../config/db.js");
const CandidateLead = require("../../models/Recruitment_Models/Ems_001_CandidateLead.js");
const InterviewPlan = require("../../models/Recruitment_Models/Emp_003_Interview_Plan.js");
const designation = require("../../models/designation_model.js");
 
const { successResponse, errorResponse } = require("../../helper/helper.js");

//DESINATION
const getDesignation = async (req, res) => {
  try {
    const designations = await designation.findAll({
      attributes: [
        'Designation',
        [Sequelize.fn('MIN', Sequelize.col('Rowid')), 'MinRowId']
      ],
      where: {
        Designation: { [Op.ne]: null }
      },
      group: ['Designation'],
      order: [[Sequelize.literal('MinRowId'), 'ASC']],
      raw: true
    });

    const designationList = designations.map(item => item.Designation);

    return successResponse(res, 'Designations fetched successfully.', designationList);
  } catch (error) {
    console.error('Error fetching designations:', error);
    return errorResponse(res, 'Server error: Unable to fetch designations.', 500);
  }
};

// IMPORT CANDIDATE (SINGLE)
const createCandidateLead = async (req, res) => {
  try {
    let {
      Source,
      CampaignName,
      CandidateName,
      PhoneNo,
      Designation,
      Location,
      CreatedBy,
    } = req.body;

    CampaignName = CampaignName?.trim(); 
    CandidateName = CandidateName?.trim();
    PhoneNo = PhoneNo?.trim();

    if (!CampaignName || !CandidateName || !PhoneNo) {
      return errorResponse(
        res,
        "CampaignName, CandidateName and PhoneNo are required",
        400
      );
    }

    const campaignDetails = await InterviewPlan.findOne({
      where: where(fn("LOWER", col("CampaignName")), CampaignName.toLowerCase()),
      attributes: ["CampaignId", "CampaignName"],
    });

    if (!campaignDetails) {
      return errorResponse(
        res,
        "Selected campaign not found in Interview Plan table",
        404
      );
    }

    const CampaignId = campaignDetails.CampaignId;

    const existing = await CandidateLead.findOne({
      where: {
        PhoneNo,
        [Op.and]: [
          where(fn("LOWER", col("CampaignName")), CampaignName.toLowerCase()),
        ],
      },
    });

    if (existing) {
      return errorResponse(
        res,
        "Candidate already exists for this campaign with same phone number",
        409
      );
    }

    const candidate = await CandidateLead.create({
      Source: Source || null,
      CampaignId,
      CampaignName,
      CandidateName,
      PhoneNo,
      Designation: Designation || null,
      Location: Location || null,
      Status: "Active",
      CreatedBy: CreatedBy || "Admin",
      CreatedDate: literal("GETDATE()"),
    });

    return successResponse(
      res,
      "Candidate Lead created successfully",
      candidate
    );
  } catch (error) {
    console.error("Error creating candidate lead:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// IMPORT CANDIDATE (EXCEL SHEET BULK)
const bulkUploadCandidateLead = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const candidates = req.body;

    if (!Array.isArray(candidates) || candidates.length === 0) {
      await transaction.rollback();
      return errorResponse(res, "Please provide a non-empty array", 400);
    }

    const validCandidates = [];
    const skippedRecords = [];

    const campaignRows = await InterviewPlan.findAll({
      attributes: ["CampaignId", "CampaignName"],
      transaction,
    });

    const campaignMap = new Map(
      campaignRows.map((row) => [
        String(row.CampaignName).trim().toLowerCase(),
        {
          CampaignId: row.CampaignId,
          CampaignName: row.CampaignName,
        },
      ])
    );

    for (const item of candidates) {
      const CampaignName = item.CampaignName?.trim();
      const CandidateName = item.CandidateName?.trim();
      const PhoneNo = item.PhoneNo?.trim();

      if (!CampaignName || !CandidateName || !PhoneNo) {
        skippedRecords.push({
          CampaignName: item.CampaignName || null,
          PhoneNo: item.PhoneNo || null,
          reason: "CampaignName, CandidateName and PhoneNo are required",
        });
        continue;
      }

      const campaignDetails = campaignMap.get(CampaignName.toLowerCase());

      if (!campaignDetails) {
        skippedRecords.push({
          CampaignName,
          PhoneNo,
          reason: "Campaign not found in Interview Plan table",
        });
        continue;
      }

      validCandidates.push({
        Source: item.Source?.trim() || null,
        CampaignId: campaignDetails.CampaignId,
        CampaignName: campaignDetails.CampaignName,
        CandidateName,
        PhoneNo,
        Designation: item.Designation?.trim() || null,
        Location: item.Location?.trim() || null,
        Status: item.Status?.trim() || "Active",
        CreatedBy: item.CreatedBy?.trim() || "Admin",
        CreatedDate: literal("GETDATE()"),
      });
    }

    if (validCandidates.length === 0) {
      await transaction.rollback();
      return errorResponse(res, "No valid candidate data found for upload", 400);
    }

    const existingRecords = await CandidateLead.findAll({
      attributes: ["CampaignName", "PhoneNo"],
      transaction,
    });

    const existingSet = new Set(
      existingRecords.map(
        (row) =>
          `${String(row.CampaignName).trim().toLowerCase()}__${String(
            row.PhoneNo
          ).trim()}`
      )
    );

    const newCandidates = [];

    for (const item of validCandidates) {
      const key = `${item.CampaignName.toLowerCase()}__${item.PhoneNo}`;

      if (existingSet.has(key)) {
        skippedRecords.push({
          CampaignName: item.CampaignName,
          PhoneNo: item.PhoneNo,
          reason: "Duplicate CampaignName + PhoneNo already exists",
        });
        continue;
      }

      if (
        newCandidates.some(
          (x) =>
            x.CampaignName.toLowerCase() === item.CampaignName.toLowerCase() &&
            x.PhoneNo === item.PhoneNo
        )
      ) {
        skippedRecords.push({
          CampaignName: item.CampaignName,
          PhoneNo: item.PhoneNo,
          reason: "Duplicate found in uploaded data",
        });
        continue;
      }

      newCandidates.push(item);
    }

    if (newCandidates.length === 0) {
      await transaction.rollback();
      return errorResponse(res, "All records are duplicates", 409);
    }

    const createdCandidates = await CandidateLead.bulkCreate(newCandidates, {
      transaction,
      validate: true,
    });

    await transaction.commit();

    return successResponse(res, "Candidate leads uploaded successfully", {
      totalReceived: candidates.length,
      totalValid: validCandidates.length,
      totalInserted: createdCandidates.length,
      totalSkipped: skippedRecords.length,
      skippedRecords,
      data: createdCandidates,
    });
  } catch (error) {
    await transaction.rollback();
    console.error("Error uploading candidate leads:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// GET ALL CANDIDATE 
const getAllCandidateLeads = async (req, res) => {
  try {
    const candidates = await CandidateLead.findAll({
      order: [["LeadId", "DESC"]],
    });

    return successResponse(
      res,
      "Candidate list fetched successfully",
      candidates
    );
  } catch (error) {
    console.error("Error fetching candidates:", error);
    return errorResponse(res, "Server Error", 500);
  }
};

// GET CANDIDATE CAMPAGIN WISE 
// const getCandidatesByCampaign = async (req, res) => {
//   try {
//     const { CampaignName } = req.query;

//     if (!CampaignName) {
//       return errorResponse(res, "CampaignName is required", 400);
//     }

//     const candidates = await CandidateLead.findAll({
//       where: {
//         [Op.and]: [
//           where(fn("LOWER", col("CampaignName")), CampaignName.toLowerCase()),
//         ],
//       },
//       order: [["LeadId", "DESC"]],
//     });

//     return successResponse(
//       res,
//       "Campaign wise candidates fetched successfully",
//       candidates
//     );
//   } catch (error) {
//     console.error("Error:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };

const getCandidatesByCampaign = async (req, res) => {
  try {
    const { CampaignId } = req.query;

    if (!CampaignId) {
      return errorResponse(res, "CampaignId is required", 400);
    }

    const candidates = await CandidateLead.findAll({
      where: {
        CampaignId: CampaignId,
      },
      order: [["LeadId", "DESC"]],
    });

    return successResponse(
      res,
      "Campaign wise candidates fetched successfully",
      candidates
    );
  } catch (error) {
    console.error("Error:", error);
    return errorResponse(res, "Server Error", 500);
  }
};

//UPDATE STATUS (TEMP SEND)
const updateCandidateLeadStatus = async (req, res) => {
  try {
    const { leadId } = req.params;
    const { Status } = req.body;

    // Validate LeadId
    if (!leadId || isNaN(leadId)) {
      return errorResponse(res, "Invalid LeadId", 400);
    }

    // Validate Status
    if (!Status || Status.trim() === "") {
      return errorResponse(res, "Status is required", 400);
    }

    // Allowed Status List
    const allowedStatuses = [
      "Inserted",
      "Not Interested",
      "Selected",
      "Rejected",
    ];

    if (!allowedStatuses.includes(Status.trim())) {
      return errorResponse(res, "Invalid status value", 400);
    }

    // Find Candidate
    const candidate = await CandidateLead.findOne({
      where: {
        LeadId: leadId,
      },
    });

    if (!candidate) {
      return errorResponse(res, "Candidate lead not found", 404);
    }

    // Update Status
    await CandidateLead.update(
      {
        Status: Status.trim(),
      },
      {
        where: {
          LeadId: leadId,
        },
      }
    );

    return successResponse(
      res,
      "Candidate status updated successfully",
      {
        LeadId: leadId,
        Status: Status.trim(),
      }
    );
  } catch (error) {
    console.error("Error updating candidate lead status:", error);
    return errorResponse(res, "Internal Server Error", 500);
  }
};


const getCampaignById = async (req, res) => {
  try {
    const { CampaignId } = req.query;

    if (!CampaignId) {
      return errorResponse(res, "CampaignId is required", 400);
    }

    const campaign = await InterviewPlan.findOne({
      attributes: [
        "CampaignId",
        "CampaignName",
        "RegistrationLink",
      ],
      where: {
        CampaignId: CampaignId,
      },
      raw: true,
    });

    if (!campaign) {
      return errorResponse(res, "Campaign not found", 404);
    }

    return successResponse(
      res,
      "Campaign fetched successfully",
      campaign
    );
  } catch (error) {
    console.error("Error fetching campaign:", error);
    return errorResponse(res, "Server Error", 500);
  }
};



module.exports = {
  createCandidateLead,
  bulkUploadCandidateLead,
  getAllCandidateLeads,
  getCandidatesByCampaign,
  getDesignation,
  updateCandidateLeadStatus,
  getCampaignById
};