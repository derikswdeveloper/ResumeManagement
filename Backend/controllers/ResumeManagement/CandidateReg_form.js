//backend /controller/ResumeManagement/CandidateReg_form.js

const { Op } = require("sequelize");
const sequelize = require("../../config/db.js");
const jwt = require("jsonwebtoken");
const CandidateProfile = require("../../models/Recruitment_Models/Ems_002_CandidateProfile.js");
const InterviewPlan = require("../../models/Recruitment_Models/Emp_003_Interview_Plan.js");
const { successResponse, errorResponse } = require("../../helper/helper.js");
const { decrypt } = require("../../utils/encryption.js");
const axios = require("axios");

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

// const createCandidateProfile = async (req, res) => {

//   try {

//     const {
//       Token,

//       CampaignId,
//       PhoneNo,
//       CandidateName,
//       EmailId,
//       Gender,

//       Pincode,
//       City,
//       State,
//       District,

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

//       Status,

//     } = req.body;

//     if (!CampaignId || !PhoneNo || !CandidateName) {
//       return errorResponse(res, "CampaignId, PhoneNo and CandidateName are required", 400);
//     }

//     // Duplicate Check (Same campaign → same phone not allowed)
//     const existingCandidate =
//       await CandidateProfile.findOne({
//         where: {
//           CampaignId: CampaignId.trim(),
//           PhoneNo: PhoneNo.trim(),
//         },
//       });

//     if (existingCandidate) {

//       return errorResponse(res, "Candidate already registered for this campaign", 409);
//     }
//     let Source = null;

//     if (Token) {

//       const decoded = jwt.verify(
//         Token,
//         process.env.JWT_SECRET
//       );

//       Source = decoded.type;
//     }

//     // Auto Generate CandidateId
//     const lastCandidate =
//       await CandidateProfile.findOne({

//         order: [
//           ["CreatedDate", "DESC"]
//         ],
//       });

//     let nextNumber = 1;

//     if (
//       lastCandidate &&
//       lastCandidate.CandidateId
//     ) {

//       const lastNumber =
//         parseInt(
//           lastCandidate.CandidateId.replace("CAND", "")
//         );

//       if (!isNaN(lastNumber)) {

//         nextNumber = lastNumber + 1;
//       }
//     }

//     const CandidateId =
//       `CAND${String(nextNumber).padStart(4, "0")}`;

//     // Resume Upload
//     let resumePath = null;

//     if (req.file) {

//       resumePath =
//         `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
//     }

//     // Create Candidate
//     const candidate =
//       await CandidateProfile.create({

//         CandidateId,
//         CampaignId:
//           CampaignId?.trim(),
//         PhoneNo:
//           PhoneNo?.trim(),
//         CandidateName:
//           CandidateName?.trim(),
//         EmailId:
//           EmailId?.trim() || null,
//         Gender:
//           Gender?.trim() || null,
//         Pincode:
//           Pincode?.trim() || null,
//         City:
//           City?.trim() || null,
//         State:
//           State?.trim() || null,
//         District:
//           District?.trim() || null,
//         Designation:
//           Designation?.trim() || null,
//         Department:
//           Department?.trim() || null,
//         TotalYearsOfExperience:
//           TotalYearsOfExperience || null,
//         RelevantYearsOfExperience:
//           RelevantYearsOfExperience || null,
//         CurrentCompany:
//           CurrentCompany?.trim() || null,
//         CurrentLocation:
//           CurrentLocation?.trim() || null,
//         PreferredJobLocation:
//           PreferredJobLocation?.trim() || null,
//         NoticePeriod:
//           NoticePeriod?.trim() || null,
//         CurrentSalary:
//           CurrentSalary || null,
//         ExpectedSalary:
//           ExpectedSalary || null,
//         Status:
//           Status?.trim() || "Registered",
//         Resume:
//           resumePath,
//         CreatedDate:
//           sequelize.literal("GETDATE()"),
//           Source: Source || null,
//       });

//     return successResponse(res, "Candidate profile created successfully", candidate);

//   } catch (error) {
//     console.log("Create Candidate Error:", error);

//     return errorResponse(res, error.message || "Internal Server Error", 500);
//   }
// };

// ✅ HELPER: generate unique CandidateId with retry

const createCandidateProfile = async (req, res) => {
  try {
    const {
      Token,

      CampaignId,
      PhoneNo,
      CandidateName,
      EmailId,
      Gender,

      Pincode,
      City,
      State,
      District,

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

      Status,
    } = req.body;

    // =========================
    // VALIDATION
    // =========================

    if (!CampaignId || !PhoneNo || !CandidateName) {
      return errorResponse(
        res,
        "CampaignId, PhoneNo and CandidateName are required",
        400,
      );
    }

    // =========================
    // CHECK DUPLICATE
    // =========================

    const existingCandidate = await CandidateProfile.findOne({
      where: {
        CampaignId: CampaignId.trim(),

        PhoneNo: PhoneNo.trim(),
      },
    });

    if (existingCandidate) {
      return errorResponse(
        res,
        "Candidate already registered for this campaign",
        409,
      );
    }

    // =========================
    // GET SOURCE FROM TOKEN
    // =========================

    let Source = "Manual";

    if (Token) {
      try {
        console.log("TOKEN :", Token);

        const decoded = jwt.verify(Token, process.env.JWT_SECRET);

        console.log("DECODED TOKEN :", decoded);

        Source = decoded.type || decoded.Source || "Digital";

        console.log("SOURCE :", Source);
      } catch (err) {
        console.log("TOKEN ERROR :", err.message);

        return errorResponse(res, "Invalid token", 401);
      }
    }

    // =========================
    // AUTO GENERATE CANDIDATE ID
    // =========================

    const lastCandidate = await CandidateProfile.findOne({
      order: [["CreatedDate", "DESC"]],
    });

    let nextNumber = 1;

    if (lastCandidate && lastCandidate.CandidateId) {
      const lastNumber = parseInt(
        lastCandidate.CandidateId.replace("CAND", ""),
      );

      if (!isNaN(lastNumber)) {
        nextNumber = lastNumber + 1;
      }
    }

    const CandidateId = `CAND${String(nextNumber).padStart(4, "0")}`;

    // =========================
    // RESUME UPLOAD
    // =========================

    let resumePath = null;

    if (req.file) {
      resumePath = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }

    // =========================
    // CREATE CANDIDATE
    // =========================

    const candidate = await CandidateProfile.create({
      CandidateId,

      CampaignId: CampaignId?.trim(),

      Source: Source,

      PhoneNo: PhoneNo?.trim(),

      CandidateName: CandidateName?.trim(),

      EmailId: EmailId?.trim() || null,

      Gender: Gender?.trim() || null,

      Pincode: Pincode?.trim() || null,

      City: City?.trim() || null,

      State: State?.trim() || null,

      District: District?.trim() || null,

      Designation: Designation?.trim() || null,

      Department: Department?.trim() || null,

      TotalYearsOfExperience: TotalYearsOfExperience || null,

      RelevantYearsOfExperience: RelevantYearsOfExperience || null,

      CurrentCompany: CurrentCompany?.trim() || null,

      CurrentLocation: CurrentLocation?.trim() || null,

      PreferredJobLocation: PreferredJobLocation?.trim() || null,

      NoticePeriod: NoticePeriod?.trim() || null,

      CurrentSalary: CurrentSalary || null,

      ExpectedSalary: ExpectedSalary || null,

      Status: Status?.trim() || "Registered",

      Resume: resumePath,

      CreatedDate: sequelize.literal("GETDATE()"),
    });

    // =========================
    // SUCCESS RESPONSE
    // =========================

    const msgdetail = `Thanks for applying. Your job reference number is ${CandidateId}. - Derik Group`;
    const encodedMsg = encodeURIComponent(msgdetail);
    const apiUrl = `https://api.msg4.cloud.robeeta.com/sms.aspx?apikey=e2fd13bf9b3d461d8ab5d0f1d21353efcee96fa21a304965ab56eb1e4934d6ab&tmpid=1707178247174107805&sid=DERIKG&to=${PhoneNo}&msg=${encodedMsg}`;

    await axios.get(apiUrl);

    return successResponse(
      res,
      "Candidate profile created successfully",
      candidate,
    );
  } catch (error) {
    console.log("Create Candidate Error:", error);

    return errorResponse(res, error.message || "Internal Server Error", 500);
  }
};

// const createCandidateProfile = async (req, res) => {

//   try {

//     const {

//       Token,

//       CampaignId,
//       PhoneNo,
//       CandidateName,
//       EmailId,
//       Gender,

//       Pincode,
//       City,
//       State,
//       District,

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

//       Status,

//     } = req.body;

//     // =========================
//     // VALIDATION
//     // =========================

//     if (!CampaignId || !PhoneNo || !CandidateName) {

//       return errorResponse(
//         res,
//         "CampaignId, PhoneNo and CandidateName are required",
//         400
//       );
//     }

//     // =========================
//     // CHECK DUPLICATE
//     // =========================

//     const existingCandidate =
//       await CandidateProfile.findOne({

//         where: {

//           CampaignId: CampaignId.trim(),

//           PhoneNo: PhoneNo.trim(),
//         },
//       });

//     if (existingCandidate) {

//       return errorResponse(
//         res,
//         "Candidate already registered for this campaign",
//         409
//       );
//     }

//     // =========================
//     // GET SOURCE FROM TOKEN
//     // =========================

//     let Source = null;

//     if (Token) {

//       try {

//         const decoded = jwt.verify(
//           Token,
//           process.env.JWT_SECRET
//         );

//         Source = decoded.type || null;

//       } catch (err) {

//         return errorResponse(
//           res,
//           "Invalid token",
//           401
//         );
//       }
//     }

//     // =========================
//     // AUTO GENERATE CANDIDATE ID
//     // =========================

//     const lastCandidate =
//       await CandidateProfile.findOne({

//         order: [
//           ["CreatedDate", "DESC"]
//         ],
//       });

//     let nextNumber = 1;

//     if (
//       lastCandidate &&
//       lastCandidate.CandidateId
//     ) {

//       const lastNumber =
//         parseInt(
//           lastCandidate.CandidateId.replace("CAND", "")
//         );

//       if (!isNaN(lastNumber)) {

//         nextNumber = lastNumber + 1;
//       }
//     }

//     const CandidateId =
//       `CAND${String(nextNumber).padStart(4, "0")}`;

//     // =========================
//     // RESUME UPLOAD
//     // =========================

//     let resumePath = null;

//     if (req.file) {

//       resumePath =
//         `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
//     }

//     // =========================
//     // CREATE CANDIDATE
//     // =========================

//     const candidate =
//       await CandidateProfile.create({

//         CandidateId,

//         CampaignId:
//           CampaignId?.trim(),

//         Source:
//           Source || null,

//         PhoneNo:
//           PhoneNo?.trim(),

//         CandidateName:
//           CandidateName?.trim(),

//         EmailId:
//           EmailId?.trim() || null,

//         Gender:
//           Gender?.trim() || null,

//         Pincode:
//           Pincode?.trim() || null,

//         City:
//           City?.trim() || null,

//         State:
//           State?.trim() || null,

//         District:
//           District?.trim() || null,

//         Designation:
//           Designation?.trim() || null,

//         Department:
//           Department?.trim() || null,

//         TotalYearsOfExperience:
//           TotalYearsOfExperience || null,

//         RelevantYearsOfExperience:
//           RelevantYearsOfExperience || null,

//         CurrentCompany:
//           CurrentCompany?.trim() || null,

//         CurrentLocation:
//           CurrentLocation?.trim() || null,

//         PreferredJobLocation:
//           PreferredJobLocation?.trim() || null,

//         NoticePeriod:
//           NoticePeriod?.trim() || null,

//         CurrentSalary:
//           CurrentSalary || null,

//         ExpectedSalary:
//           ExpectedSalary || null,

//         Status:
//           Status?.trim() || "Registered",

//         Resume:
//           resumePath,

//         CreatedDate:
//           sequelize.literal("GETDATE()"),
//       });

//     // =========================
//     // SUCCESS RESPONSE
//     // =========================

//     return successResponse(
//       res,
//       "Candidate profile created successfully",
//       candidate
//     );

//   } catch (error) {

//     console.log(
//       "Create Candidate Error:",
//       error
//     );

//     return errorResponse(
//       res,
//       error.message || "Internal Server Error",
//       500
//     );
//   }
// };

const getAllCandidateProfiles = async (req, res) => {
  try {
    // const [candidates] = await sequelize.query(`

    //   SELECT

    //       cp.CandidateId,

    //       cp.CampaignId,

    //       ip.CampaignName,
    //       ip.StartDate,
    //       ip.EndDate,
    //       ip.InterviewPlace,
    //       ip.RegistrationLink,
    //       ip.CreatedBy,
    //       ip.Status AS CampaignStatus,

    //       cp.PhoneNo,
    //       cp.CandidateName,
    //       cp.EmailId,
    //       cp.Gender,

    //       cp.Pincode,
    //       cp.City,
    //       cp.State,
    //       cp.District,

    //       cp.Designation,
    //       cp.Department,

    //       cp.TotalYearsOfExperience,
    //       cp.RelevantYearsOfExperience,

    //       cp.CurrentCompany,
    //       cp.CurrentLocation,
    //       cp.PreferredJobLocation,

    //       cp.NoticePeriod,

    //       cp.CurrentSalary,
    //       cp.ExpectedSalary,

    //       cp.Status,

    //       cp.Resume,
    //       cp.Photo,

    //       cp.IsImageCaptured,
    //       cp.ImageCapturedDate,

    //       cp.CreatedDate

    //   FROM Ems_002_CandidateProfile cp

    //   LEFT JOIN Emp_003_Interview_Plan ip
    //       ON cp.CampaignId = ip.CampaignId

    //   ORDER BY cp.CandidateId DESC
    // `);

    const [candidates] = await sequelize.query(`
SELECT 

      cp.CandidateId,

      cp.CampaignId,

      ip.CampaignName,
      ip.StartDate,
      ip.EndDate,
      ip.InterviewPlace,
      ip.RegistrationLink,
      ip.CreatedBy,

      ip.Status AS CampaignStatus,

      cp.PhoneNo,
      cp.CandidateName,
      cp.EmailId,
      cp.Gender,

      cp.Pincode,
      cp.City,
      cp.State,
      cp.District,

      cp.Designation,
      cp.Department,

      cp.TotalYearsOfExperience,
      cp.RelevantYearsOfExperience,

      cp.CurrentCompany,
      cp.CurrentLocation,
      cp.PreferredJobLocation,

      cp.NoticePeriod,

      cp.CurrentSalary,
      cp.ExpectedSalary,

      cp.Status,

      cp.Resume,
      cp.Photo,

      cp.IsImageCaptured,
      cp.ImageCapturedDate,

      cp.CreatedDate,

      -- Interview Table Columns

      s.InterviewScheduleId,
      s.InterviewDate,
      s.InterviewTime,
      s.InterviewLocation,

      s.ScheduledBy,

      s.Status AS InterviewStatus,

      s.ReasonId,
      s.InterviewLevelId,

      s.Remarks,
      s.Result

FROM Ems_002_CandidateProfile cp

LEFT JOIN Emp_003_Interview_Plan ip
    ON cp.CampaignId = ip.CampaignId

LEFT JOIN Ems_006_InterviewSchedule s
    ON cp.CandidateId = s.CandidateId

WHERE ISNULL(s.Status, '') NOT IN
(
    'Selected',
    'Selected - Appointed',
    'Not Selected',
    'Waiting list',
    'Scheduled'
)

ORDER BY cp.CandidateId DESC;
`);

    return successResponse(
      res,
      "Candidate profiles fetched successfully",
      candidates,
    );
  } catch (error) {
    console.error("Error fetching candidate profiles:", error);

    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// Get Candidate Profiles By CampaignId
const getCandidateProfilesByCampaign = async (req, res) => {
  try {
    const { CampaignId } = req.query;

    if (!CampaignId) {
      return errorResponse(res, "CampaignId is required", 400);
    }

    const candidates = await CandidateProfile.findAll({
      where: {
        CampaignId: CampaignId.trim(),
      },
      order: [["Id", "DESC"]],
    });

    return successResponse(
      res,
      "Campaign wise candidate profiles fetched successfully",
      candidates,
    );
  } catch (error) {
    console.error("Error fetching candidate profiles by campaign:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// Get Candidate Profile By Phone Number
const getCandidateByPhone = async (req, res) => {
  try {
    const { phone } = req.query;

    if (!phone) {
      return errorResponse(res, "Phone number is required", 400);
    }

    const candidates = await CandidateProfile.findAll({
      where: {
        PhoneNo: phone.trim(),
      },
      order: [["Id", "DESC"]],
    });

    if (!candidates || candidates.length === 0) {
      return errorResponse(
        res,
        "No candidate found for this phone number",
        404,
      );
    }

    return successResponse(
      res,
      "Candidate details fetched successfully",
      candidates,
    );
  } catch (error) {
    console.error("Error fetching candidate by phone:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// Get Candidate By Decrypted Token
const getCandidateByToken = async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return errorResponse(res, "Token is required", 400);
    }

    let phone;
    try {
      phone = decrypt(token);
    } catch (err) {
      console.error("Decryption error:", err);
      return errorResponse(res, "Invalid or expired token", 400);
    }

    const candidates = await CandidateProfile.findAll({
      where: {
        PhoneNo: phone.trim(),
      },
      order: [["Id", "DESC"]],
    });

    if (!candidates || candidates.length === 0) {
      return errorResponse(
        res,
        "No candidate found for this phone number",
        404,
      );
    }

    // Return the first (most recent) candidate
    return successResponse(
      res,
      "Candidate details fetched successfully",
      candidates[0],
    );
  } catch (error) {
    console.error("Error fetching candidate by token:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

const updateCandidate = async (req, res) => {
  try {
    const { candidateId } = req.params;
    const payload = req.body;

    if (!candidateId) {
      return res.status(400).json({ message: "Candidate ID is required" });
    }

    // 🔥 Build dynamic update query (only send fields that exist)
    const fields = [];
    const replacements = { id: candidateId };

    Object.keys(payload).forEach((key) => {
      if (
        payload[key] !== undefined &&
        payload[key] !== null &&
        payload[key] !== ""
      ) {
        fields.push(`${key} = :${key}`);
        replacements[key] = payload[key];
      }
    });

    if (fields.length === 0) {
      return res.status(400).json({ message: "No valid fields to update" });
    }

    const query = `
      UPDATE Ems_002_CandidateProfile
      SET ${fields.join(", ")},
          CreatedDate = GETDATE()
      WHERE Id = :id
    `;

    await sequelize.query(query, { replacements });

    res.status(200).json({
      success: true,
      message: "Candidate updated successfully",
    });
  } catch (error) {
    console.error("Update Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error,
    });
  }
};

const getCandidateImageByPhone = async (req, res) => {
  try {
    const { phoneNo } = req.query;

    if (!phoneNo) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }

    const [result] = await sequelize.query(
      `
      SELECT TOP (1) Photo, IsImageCaptured, ImageCapturedDate
      FROM Ems_002_CandidateProfile
      WHERE PhoneNo = :phoneNo
      ORDER BY CreatedDate DESC
      `,
      {
        replacements: { phoneNo },
      },
    );

    if (!result || result.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Candidate not found",
      });
    }

    const candidate = result[0];

    res.status(200).json({
      success: true,
      photo: candidate.Photo,
      isImageCaptured: candidate.IsImageCaptured,
      imageCapturedDate: candidate.ImageCapturedDate,
    });
  } catch (error) {
    console.error("Fetch Image Error:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error,
    });
  }
};

module.exports = {
  upload,
  createCandidateProfile,
  getAllCandidateProfiles,
  getCandidateProfilesByCampaign,
  getCandidateByPhone,
  getCandidateByToken,
  updateCandidate,
  getCandidateImageByPhone,
};
