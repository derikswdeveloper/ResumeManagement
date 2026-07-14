const { Sequelize, Op } = require('sequelize');
const sequelize = require("../../../config/db.js");
const jwt = require("jsonwebtoken");
const { decrypt } = require("../../../utils/encryption.js");
const Company = require('../../../models/company_model.js');
const designation = require('../../../models/designation_model.js');
const InterviewPlan = require("../../../models/Recruitment_Models/Emp_003_Interview_Plan.js");
const CandidateProfile = require("../../../models/Recruitment_Models/Ems_002_CandidateProfile.js");
const InterviewSchedule = require("../../../models/Recruitment_Models/Ems_006_InterviewSchedule.js");
const InterviewLevelMaster = require("../../../models/Recruitment_Models/Ems_004_InterviewLevelMaster.js");
const InterviewLocation = require("../../../models/Recruitment_Models/Emp_008_Interview_Locations.js");

const { successResponse, errorResponse } = require('../../../helper/helper.js');

const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Create uploads folder if not exists
const uploadDir = path.join(__dirname, "../../uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure file storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const baseName = path
      .basename(file.originalname, ext)
      .replace(/\s+/g, "-")
      .replace(/[^a-zA-Z0-9-_]/g, "");

    const uniqueName = `${Date.now()}-${baseName}${ext}`;
    cb(null, uniqueName);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = [".pdf", ".doc", ".docx"];
  const ext = path.extname(file.originalname).toLowerCase();

  if (!allowedTypes.includes(ext)) {
    return cb(new Error("Only PDF, DOC, DOCX files are allowed"));
  }

  cb(null, true);
};

// Initialize Multer
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});


// division
const getDivisions = async (req, res) => {
  try {
    const divisions = await Company.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('Divsion')), 'division']
      ],
      order: [[Sequelize.col('Divsion'), 'ASC']],
      raw: true
    });

    const divisionList = divisions.map(item => item.division);

    return successResponse(res, 'Divisions fetched successfully', divisionList);

  } catch (error) {
    console.error('Error fetching divisions:', error);
    return errorResponse(res, 'Server Error: Could not fetch divisions', 500);
  }
};

// // designation 
// const getDesignation = async (req, res) => {
//   try {
//     const designations = await designation.findAll({
//       attributes: [
//         'Designation',
//         [Sequelize.fn('MIN', Sequelize.col('Rowid')), 'MinRowId']
//       ],
//       where: {
//         Designation: { [Op.ne]: null }
//       },
//       group: ['Designation'],
//       order: [[Sequelize.literal('MinRowId'), 'ASC']],
//       raw: true
//     });

//     const designationList = designations.map(item => item.Designation);

//     return successResponse(res, 'Designations fetched successfully.', designationList);
//   } catch (error) {
//     console.error('Error fetching designations:', error);
//     return errorResponse(res, 'Server error: Unable to fetch designations.', 500);
//   }
// };

// GET DESIGNATION BY DIVISION
const getDesignation = async (req, res) => {
  try {

    const { division } = req.query;

    const designations = await designation.findAll({
      attributes: [
        'Designation',
        [Sequelize.fn('MIN', Sequelize.col('Rowid')), 'MinRowId']
      ],

      where: {
        Designation: {
          [Op.ne]: null
        },

        ...(division && {
          Division: division
        })
      },

      group: ['Designation'],

      order: [
        [Sequelize.literal('MinRowId'), 'ASC']
      ],

      raw: true
    });

    const designationList = designations.map(
      item => item.Designation
    );

    return successResponse(
      res,
      'Designations fetched successfully.',
      designationList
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

// GET DEPARTMENTS
const getDepartments = async (req, res) => {
  try {

    const departments = await designation.findAll({
      attributes: [
        'Department',
        [Sequelize.fn('MIN', Sequelize.col('Rowid')), 'MinRowId']
      ],

      where: {
        Department: {
          [Op.ne]: null
        }
      },

      group: ['Department'],

      order: [
        [Sequelize.literal('MinRowId'), 'ASC']
      ],

      raw: true
    });

    const departmentList = departments.map(
      item => item.Department
    );

    return successResponse(
      res,
      'Departments fetched successfully.',
      departmentList
    );

  } catch (error) {

    console.error('Error fetching departments:', error);

    return errorResponse(
      res,
      'Server error: Unable to fetch departments.',
      500
    );
  }
};

// GET INTERVIEW CAMPAIGNS
// const getInterviewCampaigns = async (req, res) => {
//   try {
//     const campaigns = await InterviewPlan.findAll({
//       attributes: [
//         "CampaignId",
//         "CampaignName",
//         "WalkInLink"
//       ],

//       where: {
//         Status: 1,

//         WalkInLink: {
//           [Op.ne]: null
//         },

//         CampaignName: {
//           [Op.ne]: "Direct Candidate"
//         }
//       },

//       order: [
//         ["CreatedDate", "DESC"]
//       ],

//       raw: true
//     });
//     return successResponse(
//       res,
//       "Interview campaigns fetched successfully.",
//       campaigns
//     );

//   } catch (error) {

//     console.error("Error fetching interview campaigns:", error);

//     return errorResponse(
//       res,
//       "Server error: Unable to fetch interview campaigns.",
//       500
//     );
//   }
// };

// GET INTERVIEW CAMPAIGNS ( only those with EndDate within last 15 days or in the future )
const getInterviewCampaigns = async (req, res) => {
  try {
    const campaigns = await InterviewPlan.findAll({
      attributes: [
        "CampaignId",
        "CampaignName",
        "WalkInLink"
      ],

      where: {
        Status: 1,

        WalkInLink: {
          [Op.ne]: null
        },

        CampaignName: {
          [Op.ne]: "Direct Candidate"
        },

        [Op.and]: [
          Sequelize.literal(
            "DATEADD(DAY, 15, EndDate) >= CAST(GETDATE() AS DATE)"
          )
        ]
      },

      order: [["CreatedDate", "DESC"]],

      raw: true
    });

    return successResponse(
      res,
      "Interview campaigns fetched successfully.",
      campaigns
    );

  } catch (error) {
    console.error("Error fetching interview campaigns:", error);

    return errorResponse(
      res,
      "Server error: Unable to fetch interview campaigns.",
      500
    );
  }
};

// GET DIRECTWALKIN
const getdirectWalkin = async (req, res) => {
  try {
    const campaign = await InterviewPlan.findOne({
      attributes: ["CampaignId", "CampaignName", "WalkInLink"],
      where: {
        Status: 1,
        CampaignName: "Direct Candidate",
        WalkInLink: {
          [Op.ne]: null,
          [Op.ne]: ""
        }
      },
      order: [["CreatedDate", "DESC"]],
      raw: true
    });

    if (!campaign) {
      return successResponse(
        res,
        "No active Direct Candidate walk-in campaign found.",
        null
      );
    }

    return successResponse(
      res,
      "Direct walk-in campaign fetched successfully.",
      campaign
    );
  } catch (error) {
    console.error("Error fetching direct walk-in campaign:", error);
    return errorResponse(
      res,
      "Server error: Unable to fetch direct walk-in campaign.",
      500
    );
  }
};

// const createCandidateProfile = async (req, res) => {
//   try {
//     const {
//       CampaignId,
//       PhoneNo,
//       CandidateName,
//       EmailId,
//       Gender,
//       Pincode,
//       City,
//       State,
//       District,
//       Division,           // ✅ was missing — frontend sends this
//       Designation,
//       Department,
//       TotalYearsOfExperience,
//       RelevantYearsOfExperience,
//       CurrentCompany,
//       CurrentLocation,
//       PreferredJobLocation,
//       NoticePeriod,
//       CurrentSalary,
//       ExpectedSalary,
//       Status,             // candidate selection status (e.g. "Not selected", "Selected")
//       Source,             // ✅ frontend sends Source directly — no Token needed
//       ReferredBy,
//       InterviewDate,
//       InterviewTime,
//       InterviewLocation,
//       InterviewedBy,
//     } = req.body;

//     // =========================================
//     // VALIDATION
//     // =========================================
//     if (!CampaignId || !PhoneNo || !CandidateName) {
//       return errorResponse(
//         res,
//         "CampaignId, PhoneNo and CandidateName are required",
//         400
//       );
//     }

//     if (!InterviewDate || !InterviewTime) {
//       return errorResponse(
//         res,
//         "InterviewDate and InterviewTime are required",
//         400
//       );
//     }

//     // =========================================
//     // CHECK DUPLICATE
//     // =========================================
//     const existingCandidate = await CandidateProfile.findOne({
//       where: {
//         CampaignId: CampaignId.trim(),
//         PhoneNo: PhoneNo.trim(),
//       },
//     });

//     if (existingCandidate) {
//       return errorResponse(
//         res,
//         "Candidate already registered for this campaign",
//         409
//       );
//     }

//     // =========================================
//     // SOURCE
//     // Frontend resolves Source before sending:
//     //   - Direct Walk-in  → "Direct Walking"
//     //   - Campaign chosen → decoded JWT token's `type` field (e.g. "Campaign Walking")
//     // So we just use what the frontend sent, with a safe fallback.
//     // =========================================
//     const resolvedSource = Source?.trim() || "Direct Walking";

//     // =========================================
//     // AUTO GENERATE CANDIDATE ID
//     // =========================================
//     const lastCandidate = await CandidateProfile.findOne({
//       order: [["CreatedDate", "DESC"]],
//     });
//     let nextNumber = 1;
//     if (lastCandidate && lastCandidate.CandidateId) {
//       const lastNumber = parseInt(
//         lastCandidate.CandidateId.replace("CAND", "")
//       );
//       if (!isNaN(lastNumber)) {
//         nextNumber = lastNumber + 1;
//       }
//     }
//     const CandidateId = `CAND${String(nextNumber).padStart(4, "0")}`;

//     // =========================================
//     // RESUME UPLOAD
//     // =========================================
//     let resumePath = null;
//     if (req.file) {
//       resumePath = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
//     }

//     // =========================================
//     // CREATE CANDIDATE PROFILE
//     // =========================================
//     const candidate = await CandidateProfile.create({
//       CandidateId,
//       CampaignId: CampaignId?.trim(),
//       Source: resolvedSource,        // ✅ from frontend, not Token
//       PhoneNo: PhoneNo?.trim(),
//       CandidateName: CandidateName?.trim(),
//       EmailId: EmailId?.trim() || null,
//       Gender: Gender?.trim() || null,
//       Pincode: Pincode?.trim() || null,
//       City: City?.trim() || null,
//       State: State?.trim() || null,
//       District: District?.trim() || null,
//       Division: Division?.trim() || null,  // ✅ was missing
//       Designation: Designation?.trim() || null,
//       Department: Department?.trim() || null,
//       TotalYearsOfExperience: TotalYearsOfExperience || null,
//       RelevantYearsOfExperience: RelevantYearsOfExperience || null,
//       CurrentCompany: CurrentCompany?.trim() || null,
//       CurrentLocation: CurrentLocation?.trim() || null,
//       PreferredJobLocation: PreferredJobLocation?.trim() || null,
//       NoticePeriod: NoticePeriod?.trim() || null,
//       CurrentSalary: CurrentSalary || null,
//       ExpectedSalary: ExpectedSalary || null,
//       ReferredBy: ReferredBy?.trim() || null,
//       // Status:                   Status?.trim() || "Not selected", // ✅ matches frontend default
//       Status: "Registered",  // ✅ Ems_002_CandidateProfile — always "Registered"
//       Resume: resumePath,
//       CreatedDate: sequelize.literal("GETDATE()"),
//     });

//     // =========================================
//     // FETCH HR ROUND LEVEL ID BY NAME
//     // =========================================
//     const HR_LEVEL_NAME = "HR Round";
//     const hrLevel = await InterviewLevelMaster.findOne({
//       where: { LevelName: HR_LEVEL_NAME },
//     });

//     if (!hrLevel) {
//       return errorResponse(
//         res,
//         `Interview level "${HR_LEVEL_NAME}" not found in master table. Please contact administrator.`,
//         400
//       );
//     }

//     // =========================================
//     // AUTO CREATE HR ROUND SCHEDULE
//     // Note: Status here is the SCHEDULE status ("Scheduled"),
//     //       NOT the candidate selection status (e.g. "Not selected").
//     //       These are two different concepts — don't mix them.
//     // =========================================
//     await InterviewSchedule.create({
//       CandidateId: candidate.CandidateId,
//       CampaignId: CampaignId.trim(),
//       PhoneNo: PhoneNo.trim(),
//       InterviewLevelId: hrLevel.InterviewLevelId,   // dynamic, not hardcoded
//       InterviewDate: InterviewDate,
//       InterviewTime: InterviewTime,
//       InterviewLocation: InterviewLocation?.trim() || "HR Department",
//       ScheduledBy: InterviewedBy?.trim() || null,
//       InterviewedBy: InterviewedBy?.trim() || null,
//       Status: "Scheduled",                // ✅ fixed — schedule status, not candidate status
//       StatusUpdatedAt: sequelize.literal("GETDATE()"),
//       ReasonId: null,
//       Remarks: "Auto created during candidate registration",
//       Result: "Awaited",
//       CreatedDate: sequelize.literal("GETDATE()"),
//     });

//     // =========================================
//     // SUCCESS RESPONSE
//     // =========================================
//     return successResponse(
//       res,
//       "Candidate profile and HR round created successfully",
//       candidate
//     );
//   } catch (error) {
//     console.log("Create Candidate Error:", error);
//     return errorResponse(
//       res,
//       error.message || "Internal Server Error",
//       500
//     );
//   }
// };

// GET INTERVIEW LEVELS



const createCandidateProfile = async (req, res) => {
  const transaction = await sequelize.transaction();
  let nextRoundSchedule = null; // declared once

  try {
    const {
      CampaignId,
      PhoneNo,
      CandidateName,
      EmailId,
      Gender,
      Pincode,
      City,
      State,
      District,
      Division,
      Designation,
      Department,
      TotalYearsOfExperience,
      RelevantYearsOfExperience,
      CurrentCompany,
      CurrentLocation,
      PreferredJobLocation,
      NoticePeriod,
      CurrentSalary,
      ExpectedSalary,
      Status,               // this will be used for HR round only
      Source,
      ReferredBy,

      // HR Round
      InterviewDate,
      InterviewTime,
      InterviewLocation,
      InterviewedBy,

      // Next Round (optional)
      NextInterviewLevelId,
      NextInterviewDate,
      NextInterviewTime,
      NextInterviewLocation,
      NextInterviewedBy,
    } = req.body;

    // --- Basic validation ---
    if (!CampaignId || !PhoneNo || !CandidateName) {
      await transaction.rollback();
      return errorResponse(
        res,
        "CampaignId, PhoneNo and CandidateName are required",
        400
      );
    }

    if (!InterviewDate || !InterviewTime) {
      await transaction.rollback();
      return errorResponse(
        res,
        "InterviewDate and InterviewTime are required",
        400
      );
    }

    // --- Duplicate check ---
    const existingCandidate = await CandidateProfile.findOne({
      where: {
        CampaignId: CampaignId.trim(),
        PhoneNo: PhoneNo.trim(),
      },
      transaction,
    });

    if (existingCandidate) {
      await transaction.rollback();
      return errorResponse(
        res,
        "Candidate already registered for this campaign",
        409
      );
    }

    // --- Generate CandidateId (CAND0001, CAND0002, ...) ---
    const lastCandidate = await CandidateProfile.findOne({
      order: [["CreatedDate", "DESC"]],
      transaction,
    });

    let nextNumber = 1;
    if (lastCandidate?.CandidateId) {
      const lastNumber = parseInt(
        lastCandidate.CandidateId.replace("CAND", ""),
        10
      );
      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }
    const CandidateId = `CAND${String(nextNumber).padStart(4, "0")}`;

    // --- Resume upload ---
    let resumePath = null;
    if (req.file) {
      resumePath = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }

    // --- 1. Create Candidate Profile (Status is always "Registered") ---
    const candidate = await CandidateProfile.create(
      {
        CandidateId,
        CampaignId: CampaignId.trim(),
        PhoneNo: PhoneNo.trim(),
        CandidateName: CandidateName.trim(),
        EmailId: EmailId || null,
        Gender: Gender || null,
        Pincode: Pincode || null,
        City: City || null,
        State: State || null,
        District: District || null,
        Division: Division || null,
        Designation: Designation || null,
        Department: Department || null,
        TotalYearsOfExperience,
        RelevantYearsOfExperience,
        CurrentCompany,
        CurrentLocation,
        PreferredJobLocation,
        NoticePeriod,
        CurrentSalary,
        ExpectedSalary,
        Status: "Registered",               // ← always Registered
        Source: Source || "Direct Walk-in",
        ReferredBy: ReferredBy || null,
        Resume: resumePath,
        CreatedDate: sequelize.literal("GETDATE()"),
      },
      { transaction }
    );

    // --- 2. Fetch HR Round Interview Level ID ---
    const hrLevel = await InterviewLevelMaster.findOne({
      where: { LevelName: "HR Round" },
      transaction,
    });

    if (!hrLevel) {
      await transaction.rollback();
      return errorResponse(
        res,
        "HR Round Interview Level not found",
        400
      );
    }

    // --- 3. Create HR Round Schedule (status comes from user) ---
    const hrSchedule = await InterviewSchedule.create(
      {
        CandidateId,
        CampaignId: CampaignId.trim(),
        PhoneNo: PhoneNo.trim(),
        InterviewLevelId: hrLevel.InterviewLevelId,
        InterviewDate,
        InterviewTime,
        InterviewLocation: InterviewLocation?.trim() || "HR Department",
        ScheduledBy: InterviewedBy?.trim() || null,
        InterviewedBy: InterviewedBy?.trim() || null,
        Status: Status?.trim() || "Waiting List",   // user selected status
        ReasonId: null,
        Remarks: "Auto created during candidate registration",
        Result: "Awaited",
        CreatedDate: sequelize.literal("GETDATE()"),
        StatusUpdatedAt: sequelize.literal("GETDATE()"),
      },
      { transaction }
    );

    // --- 4. Next Round Schedule (optional, only if Status = "Selected" and all fields present) ---
    if (
      Status?.trim() === "Selected" &&
      NextInterviewLevelId &&
      NextInterviewDate &&
      NextInterviewTime &&
      NextInterviewLocation
    ) {
      nextRoundSchedule = await InterviewSchedule.create(
        {
          CandidateId,
          CampaignId: CampaignId.trim(),
          PhoneNo: PhoneNo.trim(),
          InterviewLevelId: Number(NextInterviewLevelId),
          InterviewDate: NextInterviewDate,
          InterviewTime: NextInterviewTime,
          InterviewLocation: NextInterviewLocation.trim(),
          ScheduledBy: NextInterviewedBy?.trim() || "Admin",
          InterviewedBy: NextInterviewedBy?.trim() || null,
          Status: "Scheduled",
          ReasonId: null,
          Remarks: "Next round scheduled from HR round",
          Result: "Awaited",
          CreatedDate: sequelize.literal("GETDATE()"),
          StatusUpdatedAt: sequelize.literal("GETDATE()"),
        },
        { transaction }
      );
    }

    // --- Commit transaction ---
    await transaction.commit();

    // --- Return response ---
    return successResponse(
      res,
      "Candidate profile and interview schedules created successfully",
      {
        candidate,
        hrSchedule,
        nextRoundSchedule,   // may be null if not created
      }
    );
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }
    console.error(error);
    return errorResponse(
      res,
      error.message || "Internal Server Error",
      500
    );
  }
};


const getInterviewLevels = async (req, res) => {
  try {
    const levels = await InterviewLevelMaster.findAll({
      attributes: [
        "InterviewLevelId",
        "LevelName"
      ],
      where: {
        Status: 1,
        LevelName: {
          [Op.ne]: "HR Round"
        }
      },
      order: [["LevelOrder", "ASC"]],
      raw: true
    });

    return successResponse(
      res,
      "Interview levels fetched successfully.",
      levels
    );

  } catch (error) {
    console.error("Error fetching interview levels:", error);

    return errorResponse(
      res,
      "Server error: Unable to fetch interview levels.",
      500
    );
  }
};

const getInterviewLocations = async (req, res) => {
  try {

    const locations = await InterviewLocation.findAll({
      attributes: [
        "LocationID",
        "LocationName",
        "LocationLink"
      ],

      order: [
        ["CreatedDate", "DESC"]
      ],

      raw: true
    });

    return successResponse(
      res,
      "Interview locations fetched successfully.",
      locations
    );

  } catch (error) {

    console.error(
      "Error fetching interview locations:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch interview locations.",
      500
    );
  }
};

module.exports = {
  getDivisions,
  getDesignation,
  getDepartments,
  getInterviewLevels,
  getInterviewCampaigns,
  getdirectWalkin,
  getInterviewLocations,

  createCandidateProfile,
  upload,
};

