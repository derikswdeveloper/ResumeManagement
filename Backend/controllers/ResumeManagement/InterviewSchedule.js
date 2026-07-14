//backend /controller/ResumeManagement/InterveiwSchedule.js

const sequelize = require("../../config/db.js");
const { Op, literal } = require("sequelize");

const InterviewSchedule = require("../../models/Recruitment_Models/Ems_006_InterviewSchedule.js");
const CandidateProfile = require("../../models/Recruitment_Models/Ems_002_CandidateProfile.js");
const { successResponse, errorResponse } = require("../../helper/helper.js");
const { v4: uuidv4 } = require("uuid");
const axios = require("axios"); // ✅ add axios for WhatsApp API
const fs = require("fs");
const path = require("path");
const sql = require("mssql");
const multer = require("multer");


// ---- Upload Directory ----
const uploadDir = path.join(__dirname, "../../uploads/candidates_image");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

//---- Multer Storage ----
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, fileName);
  },
});

// ---- Multer Upload Config ----
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});


const captureImage = async (req, res) => {
  try {
    const { phoneNo } = req.body;

    if (!phoneNo) {
      return res.status(400).json({ message: "Phone number is required" });
    }

    if (!req.file) {
      return res.status(400).json({ message: "Image file is required" });
    }

    // Build image URL
    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/candidates_image/${req.file.filename}`;

    // Sequelize query
    await sequelize.query(
      `
      UPDATE Ems_002_CandidateProfile
      SET 
        Photo = :photo,
        IsImageCaptured = 1,
        ImageCapturedDate = GETDATE()
      WHERE PhoneNo = :phoneNo
      `,
      {
        replacements: {
          photo: imageUrl,
          phoneNo: phoneNo,
        },
      }
    );

    res.status(200).json({
      message: "Image uploaded and updated successfully",
      imageUrl,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error", error });
  }
};

// const createInterviewSchedule = async (req, res) => {

//   try {

//     const {
//       PhoneNo,
//       CampaignId,

//       InterviewDate,
//       InterviewTime,

//       InterviewLocation,
//       ScheduledBy,

//       Status,
//       ReasonId,
//       InterviewLevelId,

//       Remarks,
//       Result,
//     } = req.body;

//     // =========================================
//     // Validation
//     // =========================================

//     if (
//       !PhoneNo ||
//       !CampaignId ||
//       !InterviewDate ||
//       !InterviewTime
//     ) {

//       return errorResponse(
//         res,
//         "PhoneNo, CampaignId, InterviewDate and InterviewTime are required",
//         400
//       );
//     }

//     // =========================================
//     // Find Candidate
//     // =========================================

//     const candidate = await CandidateProfile.findOne({
//       where: {
//         PhoneNo: PhoneNo.trim(),
//         CampaignId: CampaignId.trim(),
//       },
//     });

//     if (!candidate) {

//       return errorResponse(
//         res,
//         "Candidate not found for this campaign",
//         404
//       );
//     }

//     // =========================================
//     // Check Latest Interview Status
//     // =========================================

//     const latestInterview = await InterviewSchedule.findOne({
//       where: {
//         CandidateId: candidate.CandidateId,
//         CampaignId: CampaignId.trim(),
//       },
//       order: [
//         ["InterviewScheduleId", "DESC"],
//       ],
//     });

//     if (latestInterview) {

//       const latestStatus = (
//         latestInterview.Status || ""
//       )
//         .toLowerCase()
//         .trim();

//       // =========================================
//       // Block if previous interview still scheduled
//       // =========================================

//       if (latestStatus === "scheduled") {

//         return errorResponse(
//           res,
//           "Please update status before creating next interview.",
//           400
//         );
//       }

//       // =========================================
//       // Block if candidate already appointed
//       // =========================================

//       if (
//         latestStatus === "selected - appointed"
//       ) {

//         return errorResponse(
//           res,
//           "Candidate already selected/appointed. Cannot schedule new interview.",
//           400
//         );
//       }
//     }

//     // =========================================
//     // Duplicate Interview Level Check
//     // =========================================

//     if (InterviewLevelId) {

//       const existingSchedule =
//         await InterviewSchedule.findOne({
//           where: {
//             CandidateId: candidate.CandidateId,
//             CampaignId: CampaignId.trim(),
//             InterviewLevelId: InterviewLevelId,
//           },
//         });

//       if (existingSchedule) {

//         return errorResponse(
//           res,
//           "Interview already scheduled for this level",
//           409
//         );
//       }
//     }

//     // =========================================
//     // Create Interview Schedule
//     // =========================================

//     const schedule =
//       await InterviewSchedule.create({

//         CandidateId:
//           candidate.CandidateId,

//         CampaignId:
//           CampaignId.trim(),

//         PhoneNo:
//           PhoneNo.trim(),

//         InterviewDate,
//         InterviewTime,

//         InterviewLocation:
//           InterviewLocation?.trim() || null,

//         ScheduledBy:
//           ScheduledBy?.trim() || "Admin",

//         Status:
//           Status?.trim() || "Scheduled",

//         ReasonId:
//           ReasonId || null,

//         InterviewLevelId:
//           InterviewLevelId || null,

//         Remarks:
//           Remarks?.trim() || null,

//         Result:
//           Result?.trim() || "Awaited",

//         CreatedDate:
//           sequelize.literal("GETDATE()"),
//       });

//     // =========================================
//     // Success Response
//     // =========================================

//     return successResponse(
//       res,
//       "Interview schedule created successfully",
//       schedule
//     );

//   } catch (error) {

//     console.error(
//       "Error creating interview schedule:",
//       error
//     );

//     return errorResponse(
//       res,
//       error.message || "Internal Server Error",
//       500
//     );
//   }
// };

const createInterviewSchedule = async (req, res) => {

  try {

    const {
      PhoneNo,
      CampaignId,

      InterviewDate,
      InterviewTime,

      InterviewLocation,
      ScheduledBy,
      InterviewedBy,

      Status,
      ReasonId,
      InterviewLevelId,

      Remarks,
      Result,
    } = req.body;

    // =========================================
    // Basic Validation
    // =========================================

    if (
      !PhoneNo ||
      !CampaignId
    ) {

      return errorResponse(
        res,
        "PhoneNo and CampaignId are required",
        400
      );
    }

    // =========================================
    // Interview Level Validation
    // =========================================

    if (
      InterviewLevelId &&
      (
        !InterviewDate ||
        !InterviewTime ||
        !InterviewLocation
      )
    ) {

      return errorResponse(
        res,
        "Interview Date, Interview Time and Interview Location are required when Interview Level is selected",
        400
      );
    }

    // =========================================
    // Status Validation
    // =========================================

    // if (
    //   Status &&
    //   (
    //     !InterviewedBy ||
    //     !InterviewedBy.trim()
    //   )
    // ) 
    // {

    //   return errorResponse(
    //     res,
    //     "InterviewedBy is required when Status is updated",
    //     400
    //   );
    // }

    // =========================================
    // Find Candidate
    // =========================================

    const candidate =
      await CandidateProfile.findOne({

        where: {
          PhoneNo:
            PhoneNo.trim(),

          CampaignId:
            CampaignId.trim(),
        },
      });

    if (!candidate) {

      return errorResponse(
        res,
        "Candidate not found for this campaign",
        404
      );
    }

    // =========================================
    // Check Latest Interview Status
    // =========================================

    const latestInterview =
      await InterviewSchedule.findOne({

        where: {

          CandidateId:
            candidate.CandidateId,

          CampaignId:
            CampaignId.trim(),
        },

        order: [
          ["InterviewScheduleId", "DESC"],
        ],
      });

    if (latestInterview) {

      const latestStatus =
        (
          latestInterview.Status || ""
        )
          .toLowerCase()
          .replace(/\s+/g, " ")
          .trim();

      // =========================================
      // Block If Previous Round Still Scheduled
      // =========================================

      if (
        latestStatus === "scheduled"
      ) {

        return errorResponse(
          res,
          "Please complete the pending interview status update before scheduling the next round.",
          400
        );
      }

      // =========================================
      // Block If Candidate Already Appointed
      // =========================================

      if (
        latestStatus === 
        "selected - appointed"
      ) {

        return errorResponse(
          res,
          "Candidate already selected/appointed. Cannot schedule new interview.",
          400
        );
      }
    }

    // =========================================
    // Duplicate Interview Level Check
    // =========================================

    if (InterviewLevelId) {

      const existingSchedule =
        await InterviewSchedule.findOne({

          where: {

            CandidateId:
              candidate.CandidateId,

            CampaignId:
              CampaignId.trim(),

            InterviewLevelId:
              InterviewLevelId,
          },
        });

      if (existingSchedule) {

        return errorResponse(
          res,
          "Interview already scheduled for this level",
          409
        );
      }
    }

    // =========================================
    // Final Status
    // =========================================

    const finalStatus =
      Status?.trim() || "Scheduled";

    // =========================================
    // Create Interview Schedule
    // =========================================

    const schedule =
      await InterviewSchedule.create({

        CandidateId:
          candidate.CandidateId,

        CampaignId:
          CampaignId.trim(),

        PhoneNo:
          PhoneNo.trim(),

        InterviewDate:
          InterviewDate || null,

        InterviewTime:
          InterviewTime || null,

        InterviewLocation:
          InterviewLocation?.trim() || null,

        ScheduledBy:
          ScheduledBy?.trim() || "Admin",

        InterviewedBy:
          InterviewedBy?.trim() || null,

        Status:
          finalStatus,

        StatusUpdatedAt:
          sequelize.literal("GETDATE()"),

        ReasonId:
          ReasonId || null,

        InterviewLevelId:
          InterviewLevelId || null,

        Remarks:
          Remarks?.trim() || null,

        Result:
          Result?.trim() || "Awaited",

        CreatedDate:
          sequelize.literal("GETDATE()"),
      });

    // =========================================
    // Success Response
    // =========================================

    return successResponse(
      res,
      "Interview schedule created successfully",
      schedule
    );

  } catch (error) {

    console.error(
      "Error creating interview schedule:",
      error
    );

    return errorResponse(
      res,
      error.message || "Internal Server Error",
      500
    );
  }
};

const getAllInterviewSchedules = async (req, res) => {

  try {

    const schedules =
      await InterviewSchedule.findAll({

        include: [
          {
            model: CandidateProfile,

            attributes: [

              "CandidateId",
              "CandidateName",
              "PhoneNo",
              "EmailId",

              "Gender",

              "City",
              "District",
              "State",

              "Designation",
              "Department",

              "TotalYearsOfExperience",
              "RelevantYearsOfExperience",

              "CurrentCompany",

              "CurrentLocation",
              "PreferredJobLocation",

              "NoticePeriod",

              "CurrentSalary",
              "ExpectedSalary",

              "Resume",
            ],
          },
        ],

        order: [
          ["InterviewScheduleId", "DESC"],
        ],
      });

    return successResponse(
      res,
      "Interview schedules fetched successfully",
      schedules
    );

  } catch (error) {

    console.error(
      "Error fetching interview schedules:",
      error
    );

    return errorResponse(
      res,
      error.message || "Server Error",
      500
    );
  }
};

const getInterviewSchedulesByCampaign = async (req, res) => {

  try {

    const { CampaignId } = req.query;

    // =========================================
    // Validation
    // =========================================

    if (!CampaignId) {

      return errorResponse(
        res,
        "CampaignId is required",
        400
      );
    }

    // =========================================
    // Fetch Schedules
    // =========================================

    const schedules =
      await InterviewSchedule.findAll({

        where: {
          CampaignId:
            CampaignId.trim(),
        },

        include: [
          {
            model: CandidateProfile,

            attributes: [

              "CandidateId",

              "CandidateName",
              "PhoneNo",
              "EmailId",

              "Gender",

              "City",
              "District",
              "State",

              "Designation",
              "Department",

              "TotalYearsOfExperience",
              "RelevantYearsOfExperience",

              "CurrentCompany",

              "CurrentLocation",
              "PreferredJobLocation",

              "NoticePeriod",

              "CurrentSalary",
              "ExpectedSalary",

              "Resume",
            ],
          },
        ],

        order: [
          ["InterviewScheduleId", "DESC"],
        ],
      });

    // =========================================
    // Response
    // =========================================

    return successResponse(
      res,
      "Campaign wise interview schedules fetched successfully",
      schedules
    );

  } catch (error) {

    console.error(
      "Error fetching interview schedules by CampaignId:",
      error
    );

    return errorResponse(
      res,
      error.message || "Server Error",
      500
    );
  }
};

const getInterviewScheduleById = async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await InterviewSchedule.findOne({
      where: {
        InterviewScheduleId: id,
      },
    });

    if (!schedule) {
      return errorResponse(res, "Interview schedule not found", 404);
    }

    return successResponse(
      res,
      "Interview schedule fetched successfully",
      schedule
    );
  } catch (error) {
    console.error("Error fetching interview schedule by id:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// const updateInterviewSchedule = async (req, res) => {

//   try {

//     const { id } = req.params;

//     const {

//       InterviewDate,
//       InterviewTime,

//       InterviewLocation,
//       ScheduledBy,

//       Status,
//       ReasonId,
//       InterviewLevelId,

//       Remarks,
//       Result,

//     } = req.body;

//     // =========================================
//     // Get Existing Schedule
//     // =========================================

//     const schedule =
//       await InterviewSchedule.findOne({

//         where: {
//           InterviewScheduleId: id,
//         },
//       });

//     if (!schedule) {

//       return errorResponse(
//         res,
//         "Interview schedule not found",
//         404
//       );
//     }

//     // =========================================
//     // Block Update If Already Appointed
//     // =========================================

//     const latestInterview =
//       await InterviewSchedule.findOne({

//         where: {
//           CandidateId:
//             schedule.CandidateId,
//         },

//         order: [
//           ["InterviewDate", "DESC"],
//           // ["InterviewTime", "DESC"],
//         ],
//       });

//     if (latestInterview) {

//       const latestStatus =
//         (
//           latestInterview.Status || ""
//         )
//           .toLowerCase()
//           .replace(/\s+/g, " ")
//           .trim();

//       if (
//         latestStatus ===
//         "selected - appointed"
//       ) {

//         return errorResponse(
//           res,
//           "Candidate already Selected/Appointed. Cannot update interview.",
//           400
//         );
//       }
//     }

//     // =========================================
//     // Old Values
//     // =========================================

//     const oldDate =
//       schedule.InterviewDate
//         ? new Date(schedule.InterviewDate)
//           .toISOString()
//           .slice(0, 10)
//         : "";

//     const oldTime =
//       schedule.InterviewTime || "";

//     // =========================================
//     // New Values
//     // =========================================

//     const newDate =
//       InterviewDate || oldDate;

//     const newTime =
//       typeof InterviewTime === "string"
//         ? InterviewTime.trim()
//         : oldTime;

//     // =========================================
//     // Schedule Changed Check
//     // =========================================

//     const isScheduleChanged =
//       oldDate !== newDate ||
//       oldTime !== newTime;

//     // =========================================
//     // Duplicate Level Check
//     // =========================================

//     if (InterviewLevelId) {

//       const existingLevel =
//         await InterviewSchedule.findOne({

//           where: {

//             CandidateId:
//               schedule.CandidateId,

//             CampaignId:
//               schedule.CampaignId,

//             InterviewLevelId,

//             InterviewScheduleId: {
//               [Op.ne]: id,
//             },
//           },
//         });

//       if (existingLevel) {

//         return errorResponse(
//           res,
//           "Interview already exists for this level",
//           409
//         );
//       }
//     }

//     // =========================================
//     // Update
//     // =========================================

//     await schedule.update({

//       InterviewDate:
//         newDate,

//       InterviewTime:
//         newTime,

//       InterviewLocation:

//         InterviewLocation !== undefined

//           ? (
//             InterviewLocation
//               ? InterviewLocation.trim()
//               : null
//           )

//           : schedule.InterviewLocation,

//       ScheduledBy:

//         typeof ScheduledBy === "string"

//           ? ScheduledBy.trim()

//           : schedule.ScheduledBy,

//       Status:

//         Status
//           ? Status.trim()
//           : schedule.Status,

//       ReasonId:
//         ReasonId ??
//         schedule.ReasonId,

//       InterviewLevelId:
//         InterviewLevelId ??
//         schedule.InterviewLevelId,

//       Remarks:

//         Remarks !== undefined

//           ? (
//             Remarks
//               ? Remarks.trim()
//               : null
//           )

//           : schedule.Remarks,

//       Result:

//         Result !== undefined

//           ? (
//             Result
//               ? Result.trim()
//               : null
//           )

//           : schedule.Result,
//     });

//     // =========================================
//     // Response
//     // =========================================

//     return successResponse(
//       res,
//       "Interview schedule updated successfully",
//       {
//         schedule,
//         isScheduleChanged,
//       }
//     );

//   } catch (error) {

//     console.error(
//       "Update Interview Error:",
//       error
//     );

//     return errorResponse(
//       res,
//       error.message || "Server Error",
//       500
//     );
//   }
// };

const updateInterviewSchedule = async (req, res) => {

  try {

    const { id } = req.params;

    const {

      InterviewDate,
      InterviewTime,

      InterviewLocation,
      ScheduledBy,
      InterviewedBy,

      Status,
      ReasonId,
      InterviewLevelId,

      Remarks,
      Result,

    } = req.body;

    // =========================================
    // Get Existing Schedule
    // =========================================

    const schedule =
      await InterviewSchedule.findOne({

        where: {
          InterviewScheduleId: id,
        },
      });

    if (!schedule) {

      return errorResponse(
        res,
        "Interview schedule not found",
        404
      );
    }

    // =========================================
    // Block Update If Already Appointed
    // =========================================

    // const latestInterview =
    //   await InterviewSchedule.findOne({

    //     where: {
    //       CandidateId:
    //         schedule.CandidateId,
    //     },

    //     order: [
    //       ["InterviewScheduleId", "DESC"],
    //     ],
    //   });

    // if (latestInterview) {

    //   const latestStatus =
    //     (
    //       latestInterview.Status || ""
    //     )
    //       .toLowerCase()
    //       .replace(/\s+/g, " ")
    //       .trim();

    //   if (
    //     latestStatus ===
    //     "selected - appointed"
    //   ) {

    //     return errorResponse(
    //       res,
    //       "Candidate already Selected/Appointed. Cannot update interview.",
    //       400
    //     );
    //   }
    // }


// =========================================
// Prevent Previous Round Status Update
// =========================================

// Get latest interview round
const latestInterview =
  await InterviewSchedule.findOne({

    where: {
      CandidateId: schedule.CandidateId,
    },

    order: [
      ["InterviewScheduleId", "DESC"],
    ],
  });

// Check current row is latest round or not
const isLatestRound =
  latestInterview &&
  Number(latestInterview.InterviewScheduleId) ===
  Number(id);

// Existing status
const existingStatus =
  (schedule.Status || "")
    .trim()
    .toLowerCase();

// Incoming status
const incomingStatus =
  (Status || existingStatus)
    .trim()
    .toLowerCase();

// Status changed check
const isTryingToChangeStatus =
  existingStatus !== incomingStatus;

// Prevent old round status update
if (
  !isLatestRound &&
  isTryingToChangeStatus
) {

  return errorResponse(
    res,
    "Previous round status cannot be updated after next round scheduled",
    400
  );
}

    // =========================================
    // Old Values
    // =========================================

    const oldDate =
      schedule.InterviewDate
        ? new Date(schedule.InterviewDate)
          .toISOString()
          .slice(0, 10)
        : "";

    const oldTime =
      schedule.InterviewTime || "";

    const oldStatus =
      schedule.Status || "";

    // =========================================
    // New Values
    // =========================================

    const newDate =
      InterviewDate || oldDate;

    const newTime =
      typeof InterviewTime === "string"
        ? InterviewTime.trim()
        : oldTime;

    const newStatus =
      Status
        ? Status.trim()
        : oldStatus;

    // =========================================
    // Interview Level Validation
    // =========================================

    const finalInterviewLevelId =
      InterviewLevelId ??
      schedule.InterviewLevelId;

    if (
      finalInterviewLevelId &&
      (
        !newDate ||
        !newTime ||
        !(
          InterviewLocation !== undefined
            ? InterviewLocation
            : schedule.InterviewLocation
        )
      )
    ) {

      return errorResponse(
        res,
        "Interview Date, Interview Time and Interview Location are required when Interview Level is selected",
        400
      );
    }

    // =========================================
    // Schedule Changed Check
    // =========================================

    const isScheduleChanged =
      oldDate !== newDate ||
      oldTime !== newTime;

    // =========================================
    // Status Changed Check
    // =========================================

    const isStatusChanged =
      oldStatus
        .trim()
        .toLowerCase() !==
      newStatus
        .trim()
        .toLowerCase();

    // =========================================
    // InterviewedBy Mandatory
    // =========================================

    if (
      isStatusChanged &&
      (
        !InterviewedBy ||
        !InterviewedBy.trim()
      )
    ) {

      return errorResponse(
        res,
        "InterviewedBy is required when updating status",
        400
      );
    }

    // =========================================
    // Duplicate Level Check
    // =========================================

    if (InterviewLevelId) {

      const existingLevel =
        await InterviewSchedule.findOne({

          where: {

            CandidateId:
              schedule.CandidateId,

            CampaignId:
              schedule.CampaignId,

            InterviewLevelId,

            InterviewScheduleId: {
              [Op.ne]: id,
            },
          },
        });

      if (existingLevel) {

        return errorResponse(
          res,
          "Interview already exists for this level",
          409
        );
      }
    }

    // =========================================
    // Update Schedule
    // =========================================

    await schedule.update({

      InterviewDate:
        newDate,

      InterviewTime:
        newTime,

      InterviewLocation:

        InterviewLocation !== undefined

          ? (
            InterviewLocation
              ? InterviewLocation.trim()
              : null
          )

          : schedule.InterviewLocation,

      ScheduledBy:

        typeof ScheduledBy === "string"

          ? ScheduledBy.trim()

          : schedule.ScheduledBy,

      InterviewedBy:

        InterviewedBy !== undefined

          ? (
            InterviewedBy
              ? InterviewedBy.trim()
              : null
          )

          : schedule.InterviewedBy,

      Status:
        newStatus,

      StatusUpdatedAt:
        isStatusChanged
          ? sequelize.literal("GETDATE()")
          : schedule.StatusUpdatedAt,

      ReasonId:
        ReasonId ??
        schedule.ReasonId,

      InterviewLevelId:
        InterviewLevelId ??
        schedule.InterviewLevelId,

      Remarks:

        Remarks !== undefined

          ? (
            Remarks
              ? Remarks.trim()
              : null
          )

          : schedule.Remarks,

      Result:

        Result !== undefined

          ? (
            Result
              ? Result.trim()
              : null
          )

          : schedule.Result,
    });

    // =========================================
    // Response
    // =========================================

    return successResponse(
      res,
      "Interview schedule updated successfully",
      {
        schedule,
        isScheduleChanged,
        isStatusChanged,
      }
    );

  } catch (error) {

    console.error(
      "Update Interview Error:",
      error
    );

    return errorResponse(
      res,
      error.message || "Server Error",
      500
    );
  }
};

const deleteInterviewSchedule = async (req, res) => {
  try {
    const { id } = req.params;

    const schedule = await InterviewSchedule.findOne({
      where: {
        InterviewScheduleId: id,
      },
    });

    if (!schedule) {
      return errorResponse(res, "Interview schedule not found", 404);
    }

    await schedule.destroy();

    return successResponse(res, "Interview schedule deleted successfully", null);
  } catch (error) {
    console.error("Error deleting interview schedule:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

const getInterviewSchedulesByPhoneNo = async (req, res) => {

  try {

    const {
      CandidateId,
      PhoneNo,
      CampaignId
    } = req.query;

    // =========================================
    // Validation
    // =========================================

    if (!CandidateId || !CandidateId.trim()) {

      return errorResponse(
        res,
        "CandidateId is required",
        400
      );
    }

    if (!PhoneNo || !PhoneNo.trim()) {

      return errorResponse(
        res,
        "PhoneNo is required",
        400
      );
    }

    if (!CampaignId || !CampaignId.trim()) {

      return errorResponse(
        res,
        "CampaignId is required",
        400
      );
    }

    const candidateId =
      CandidateId.trim();

    const phone =
      PhoneNo.trim();

    const campaignId =
      CampaignId.trim();

    // =========================================
    // Query
    // =========================================

    const journeyRows =
      await sequelize.query(
        `
        SELECT 

            cp.CandidateId,
            cp.PhoneNo,
            cp.CampaignId,
            cp.CandidateName,

            'Register link'
              AS InterviewLevelName,

            CONVERT(
              VARCHAR(10),
              cp.CreatedDate,
              23
            ) AS InterviewDate,

            LEFT(
              CONVERT(
                VARCHAR(8),
                cp.CreatedDate,
                108
              ),
              5
            ) AS InterviewTime,

            NULL AS InterviewLocation,

            'Registered' AS Status,

            NULL AS ReasonId,
            NULL AS InterviewLevelId,
            NULL AS Result,
            NULL AS InterviewedBy,

            0 AS SortOrder

        FROM Ems_002_CandidateProfile cp

        WHERE cp.CandidateId =
              :CandidateId

          AND cp.PhoneNo =
              :PhoneNo

          AND cp.CampaignId =
              :CampaignId

        UNION ALL

        SELECT 

            cp.CandidateId,
            cp.PhoneNo,
            cp.CampaignId,
            cp.CandidateName,

            ISNULL(
              lm.LevelName,
              'Interview Level'
            ) AS InterviewLevelName,

            CONVERT(
              VARCHAR(10),
              s.InterviewDate,
              23
            ) AS InterviewDate,

            LEFT(
              CONVERT(
                VARCHAR(8),
                s.InterviewTime,
                108
              ),
              5
            ) AS InterviewTime,

            s.InterviewLocation,

            s.Status,
            s.ReasonId,
            s.InterviewLevelId,
            s.Result,
            s.InterviewedBy,

            1 AS SortOrder

        FROM Ems_002_CandidateProfile cp

        INNER JOIN Ems_006_InterviewSchedule s
            ON cp.CandidateId =
               s.CandidateId

           AND cp.PhoneNo =
               s.PhoneNo

           AND cp.CampaignId =
               s.CampaignId

        LEFT JOIN Ems_004_InterviewLevelMaster lm
            ON s.InterviewLevelId =
               lm.InterviewLevelId

        WHERE cp.CandidateId =
              :CandidateId

          AND cp.PhoneNo =
              :PhoneNo

          AND cp.CampaignId =
              :CampaignId

        ORDER BY
            SortOrder,
            InterviewDate ASC;
        `,
        {
          replacements: {

            CandidateId:
              candidateId,

            PhoneNo:
              phone,

            CampaignId:
              campaignId,
          },

          type:
            sequelize.QueryTypes.SELECT,
        }
      );

    // =========================================
    // Response
    // =========================================

    return successResponse(
      res,
      "Interview journey fetched successfully",
      journeyRows
    );

  } catch (error) {

    console.error(
      "Error fetching interview journey:",
      error
    );

    return errorResponse(
      res,
      error.message ||
      "Internal Server Error",
      500
    );
  }
};

const getInterviewScheduleByPhoneAndLevel = async (req, res) => {

  try {

    const {
      CandidateId,
      PhoneNo,
      CampaignId,
      InterviewLevelId
    } = req.query;

    // =========================================
    // Validation
    // =========================================

    if (!CandidateId || !CandidateId.trim()) {

      return errorResponse(
        res,
        "CandidateId is required",
        400
      );
    }

    if (!PhoneNo || !PhoneNo.trim()) {

      return errorResponse(
        res,
        "PhoneNo is required",
        400
      );
    }

    if (!CampaignId || !CampaignId.trim()) {

      return errorResponse(
        res,
        "CampaignId is required",
        400
      );
    }

    if (!InterviewLevelId) {

      return errorResponse(
        res,
        "InterviewLevelId is required",
        400
      );
    }

    const candidateId =
      CandidateId.trim();

    const phone =
      PhoneNo.trim();

    const campaignId =
      CampaignId.trim();

    const levelId =
      parseInt(
        InterviewLevelId,
        10
      );

    if (isNaN(levelId)) {

      return errorResponse(
        res,
        "Valid InterviewLevelId is required",
        400
      );
    }

    // =========================================
    // Query
    // =========================================

    const rows = await sequelize.query(
      `
      SELECT TOP 1

          s.InterviewScheduleId,

          s.CandidateId,
          s.PhoneNo,
          s.CampaignId,

          s.InterviewLevelId,

          ISNULL(
            lm.LevelName,
            'Interview Level'
          ) AS InterviewLevelName,

          CONVERT(
            VARCHAR(10),
            s.InterviewDate,
            23
          ) AS InterviewDate,

          LEFT(
            CONVERT(
              VARCHAR(8),
              s.InterviewTime,
              108
            ),
            5
          ) AS InterviewTime,

          s.InterviewLocation,
          s.ScheduledBy,

          s.Status,
          s.ReasonId,

          s.Remarks,
          s.Result,

          s.CreatedDate

      FROM Ems_006_InterviewSchedule s

      LEFT JOIN Ems_004_InterviewLevelMaster lm
          ON s.InterviewLevelId =
             lm.InterviewLevelId

      WHERE s.CandidateId =
            :CandidateId

        AND s.PhoneNo =
            :PhoneNo

        AND s.CampaignId =
            :CampaignId

        AND s.InterviewLevelId =
            :InterviewLevelId

      ORDER BY s.CreatedDate DESC
      `,
      {
        replacements: {

          CandidateId:
            candidateId,

          PhoneNo:
            phone,

          CampaignId:
            campaignId,

          InterviewLevelId:
            levelId,
        },

        type:
          sequelize.QueryTypes.SELECT,
      }
    );

    // =========================================
    // No Data
    // =========================================

    if (!rows || rows.length === 0) {

      return successResponse(
        res,
        "No interview schedule found",
        null
      );
    }

    // =========================================
    // Success
    // =========================================

    return successResponse(
      res,
      "Interview schedule fetched successfully",
      rows[0]
    );

  } catch (error) {

    console.error(
      "Error fetching interview schedule:",
      error
    );

    return errorResponse(
      res,
      error.message ||
      "Internal Server Error",
      500
    );
  }
};

const getLatestInterviewByPhone = async (req, res) => {

  try {

    const {
      CandidateId,
      PhoneNo,
      CampaignId
    } = req.query;

    // =========================================
    // Validation
    // =========================================

    if (!CandidateId || !CandidateId.trim()) {

      return errorResponse(
        res,
        "CandidateId is required",
        400
      );
    }

    if (!PhoneNo || !PhoneNo.trim()) {

      return errorResponse(
        res,
        "PhoneNo is required",
        400
      );
    }

    if (!CampaignId || !CampaignId.trim()) {

      return errorResponse(
        res,
        "CampaignId is required",
        400
      );
    }

    // =========================================
    // Query
    // =========================================

    const rows = await sequelize.query(
      `
      SELECT TOP 1

          InterviewScheduleId,

          CandidateId,
          PhoneNo,
          CampaignId,

          InterviewDate,
          InterviewTime,

          Status,
          InterviewLevelId,

          Result,
          CreatedDate

      FROM Ems_006_InterviewSchedule

      WHERE PhoneNo = :PhoneNo
        AND CandidateId = :CandidateId
        AND CampaignId = :CampaignId

      ORDER BY CreatedDate DESC
      `,
      {
        replacements: {

          CandidateId:
            CandidateId.trim(),

          PhoneNo:
            PhoneNo.trim(),

          CampaignId:
            CampaignId.trim(),
        },

        type:
          sequelize.QueryTypes.SELECT,
      }
    );

    // =========================================
    // Response
    // =========================================

    return successResponse(
      res,
      "Latest interview fetched successfully",
      rows[0] || null
    );

  } catch (error) {

    console.error(
      "Error fetching latest interview:",
      error
    );

    return errorResponse(
      res,
      error.message || "Server Error",
      500
    );
  }
};

// const getSelectedCandidates = async (req, res) => {

//   try {

//     const rows = await sequelize.query(
//       `
//      SELECT 

//     c.CandidateId,
//     c.CampaignId,

//     c.CandidateName,
//     c.PhoneNo,
//     c.EmailId,

//     c.Designation,
//     c.CurrentLocation,

//     c.TotalYearsOfExperience,
//     c.CurrentCompany,

//     c.ExpectedSalary,

//     i.InterviewScheduleId,

//     i.InterviewDate,
//     i.InterviewTime,

//     i.Status,
//     i.InterviewLevelId,

//     l.LevelName AS InterviewLevelName,

//     p.CampaignName,
//     p.StartDate,
//     p.EndDate,
//     p.InterviewPlace

// FROM Ems_002_CandidateProfile c

// INNER JOIN (

//     SELECT *,
//            ROW_NUMBER() OVER (
//                PARTITION BY
//                    CandidateId,
//                    PhoneNo,
//                    CampaignId
//                ORDER BY
//                    InterviewDate DESC,
//                    CreatedDate DESC
//            ) AS rn

//     FROM Ems_006_InterviewSchedule

// ) i

//     ON c.CandidateId = i.CandidateId
//    AND c.PhoneNo = i.PhoneNo
//    AND c.CampaignId = i.CampaignId
//    AND i.rn = 1

// LEFT JOIN Emp_003_Interview_Plan p
//     ON i.CampaignId = p.CampaignId

// LEFT JOIN Ems_004_InterviewLevelMaster l
//     ON i.InterviewLevelId = l.InterviewLevelId

// WHERE i.Status = 'Selected'

// ORDER BY
//     i.InterviewDate DESC;
//       `,
//       {
//         type:
//           sequelize.QueryTypes.SELECT,
//       }
//     );

//     // =========================================
//     // Response
//     // =========================================

//     return successResponse(
//       res,
//       "Selected candidates fetched successfully",
//       rows
//     );

//   } catch (error) {

//     console.error(
//       "Error fetching selected candidates:",
//       error
//     );

//     return errorResponse(
//       res,
//       error.message || "Server Error",
//       500
//     );
//   }
// };

const getSelectedCandidates = async (req, res) => {
  try {
    const { levelName } = req.query;

    if (!levelName) {
      return errorResponse(res, "Interview level name is required", 400);
    }

    const rows = await sequelize.query(
      `
      SELECT 
          c.CandidateId,
          c.CampaignId,
          c.CandidateName,
          c.PhoneNo,
          c.EmailId,
          c.Designation,
          c.CurrentLocation,
          c.TotalYearsOfExperience,
          c.CurrentCompany,
          c.ExpectedSalary,
          i.InterviewScheduleId,
          i.InterviewDate,
          i.InterviewTime,
          i.Status,
          i.InterviewLevelId,
          l.LevelName AS InterviewLevelName,
          p.CampaignName,
          p.StartDate,
          p.EndDate,
          p.InterviewPlace
      FROM Ems_002_CandidateProfile c
      INNER JOIN (
          SELECT *,
              ROW_NUMBER() OVER (
                  PARTITION BY CandidateId, PhoneNo, CampaignId
                  ORDER BY InterviewDate DESC, CreatedDate DESC
              ) AS rn
          FROM Ems_006_InterviewSchedule
      ) i ON c.CandidateId = i.CandidateId
          AND c.PhoneNo = i.PhoneNo
          AND c.CampaignId = i.CampaignId
          AND i.rn = 1
      LEFT JOIN Emp_003_Interview_Plan p ON i.CampaignId = p.CampaignId
      LEFT JOIN Ems_004_InterviewLevelMaster l ON i.InterviewLevelId = l.InterviewLevelId
      WHERE i.Status = 'Selected' 
        AND l.LevelName = :levelName
      ORDER BY i.InterviewDate DESC
      `,
      {
        type: sequelize.QueryTypes.SELECT,
        replacements: { levelName },
      }
    );

    return successResponse(
      res,
      `${levelName} candidates fetched successfully`,
      rows
    );
  } catch (error) {
    console.error("Error fetching candidates by level:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

const getWaitingList = async (req, res) => {
  try {
    const { levelName } = req.query;

    if (!levelName) {
      return errorResponse(res, "Interview level name is required", 400);
    }

    const rows = await sequelize.query(
      `
      SELECT 
          c.CandidateId,
          c.CampaignId,
          c.CandidateName,
          c.PhoneNo,
          c.EmailId,
          c.Designation,
          c.CurrentLocation,
          c.TotalYearsOfExperience,
          c.CurrentCompany,
          c.ExpectedSalary,
          i.InterviewScheduleId,
          i.InterviewDate,
          i.InterviewTime,
          i.Status,
          i.InterviewLevelId,
          l.LevelName AS InterviewLevelName,
          p.CampaignName,
          p.StartDate,
          p.EndDate,
          p.InterviewPlace
      FROM Ems_002_CandidateProfile c
      INNER JOIN (
          SELECT *,
              ROW_NUMBER() OVER (
                  PARTITION BY CandidateId, PhoneNo, CampaignId
                  ORDER BY InterviewDate DESC, CreatedDate DESC
              ) AS rn
          FROM Ems_006_InterviewSchedule
      ) i ON c.CandidateId = i.CandidateId
          AND c.PhoneNo = i.PhoneNo
          AND c.CampaignId = i.CampaignId
          AND i.rn = 1
      LEFT JOIN Emp_003_Interview_Plan p ON i.CampaignId = p.CampaignId
      LEFT JOIN Ems_004_InterviewLevelMaster l ON i.InterviewLevelId = l.InterviewLevelId
      WHERE i.Status = 'Waiting list' 
        AND l.LevelName = :levelName
      ORDER BY i.InterviewDate DESC
      `,
      {
        type: sequelize.QueryTypes.SELECT,
        replacements: { levelName },
      }
    );

    return successResponse(
      res,
      `${levelName} candidates fetched successfully`,
      rows
    );
  } catch (error) {
    console.error("Error fetching candidates by level:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// const getWaitingList = async (req, res) => {

//   try {

//     const rows = await sequelize.query(
//       `
//       SELECT 

//           c.CandidateId,
//           c.CampaignId,

//           c.CandidateName,
//           c.PhoneNo,
//           c.EmailId,

//           c.Designation,
//           c.CurrentLocation,

//           c.TotalYearsOfExperience,
//           c.CurrentCompany,

//           c.ExpectedSalary,

//           i.InterviewScheduleId,

//           i.InterviewDate,
//           i.InterviewTime,

//           i.Status,
//           i.InterviewLevelId,

//           p.CampaignName,
//           p.StartDate,
//           p.EndDate,
//           p.InterviewPlace

//       FROM Ems_002_CandidateProfile c

//       INNER JOIN (

//           SELECT *,

//                  ROW_NUMBER() OVER (

//                    PARTITION BY
//                      CandidateId,
//                      PhoneNo,
//                      CampaignId

//                    ORDER BY
//                      InterviewDate DESC,
//                      CreatedDate DESC

//                  ) AS rn

//           FROM Ems_006_InterviewSchedule

//       ) i

//           ON c.CandidateId =
//              i.CandidateId

//          AND c.PhoneNo =
//              i.PhoneNo

//          AND c.CampaignId =
//              i.CampaignId

//          AND i.rn = 1

//       LEFT JOIN Emp_003_Interview_Plan p

//           ON i.CampaignId =
//              p.CampaignId

//       WHERE i.Status = 'Waiting list'

//       ORDER BY
//           i.InterviewDate DESC
//       `,
//       {
//         type:
//           sequelize.QueryTypes.SELECT,
//       }
//     );

//     // =========================================
//     // Response
//     // =========================================

//     return successResponse(
//       res,
//       "Not Selected candidates fetched successfully",
//       rows
//     );

//   } catch (error) {

//     console.error(
//       "Error fetching not selected candidates:",
//       error
//     );

//     return errorResponse(
//       res,
//       error.message || "Server Error",
//       500
//     );
//   }
// };

const getNonSelectedCandidates = async (req, res) => {
  try {
    const { levelName } = req.query;

    if (!levelName) {
      return errorResponse(res, "Interview level name is required", 400);
    }

    const rows = await sequelize.query(
      `
      SELECT 
          c.CandidateId,
          c.CampaignId,
          c.CandidateName,
          c.PhoneNo,
          c.EmailId,
          c.Designation,
          c.CurrentLocation,
          c.TotalYearsOfExperience,
          c.CurrentCompany,
          c.ExpectedSalary,
          i.InterviewScheduleId,
          i.InterviewDate,
          i.InterviewTime,
          i.Status,
          i.InterviewLevelId,
          l.LevelName AS InterviewLevelName,
          p.CampaignName,
          p.StartDate,
          p.EndDate,
          p.InterviewPlace
      FROM Ems_002_CandidateProfile c
      INNER JOIN (
          SELECT *,
              ROW_NUMBER() OVER (
                  PARTITION BY CandidateId, PhoneNo, CampaignId
                  ORDER BY InterviewDate DESC, CreatedDate DESC
              ) AS rn
          FROM Ems_006_InterviewSchedule
      ) i ON c.CandidateId = i.CandidateId
          AND c.PhoneNo = i.PhoneNo
          AND c.CampaignId = i.CampaignId
          AND i.rn = 1
      LEFT JOIN Emp_003_Interview_Plan p ON i.CampaignId = p.CampaignId
      LEFT JOIN Ems_004_InterviewLevelMaster l ON i.InterviewLevelId = l.InterviewLevelId
      WHERE i.Status = 'Not Selected' 
        AND l.LevelName = :levelName
      ORDER BY i.InterviewDate DESC
      `,
      {
        type: sequelize.QueryTypes.SELECT,
        replacements: { levelName },
      }
    );

    return successResponse(
      res,
      `${levelName} candidates fetched successfully`,
      rows
    );
  } catch (error) {
    console.error("Error fetching candidates by level:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// const getNonSelectedCandidates = async (req, res) => {

//   try {

//     const rows = await sequelize.query(
//       `
//       SELECT 

//           c.CandidateId,
//           c.CampaignId,

//           c.CandidateName,
//           c.PhoneNo,
//           c.EmailId,

//           c.Designation,
//           c.CurrentLocation,

//           c.TotalYearsOfExperience,
//           c.CurrentCompany,

//           c.ExpectedSalary,

//           i.InterviewScheduleId,

//           i.InterviewDate,
//           i.InterviewTime,

//           i.Status,
//           i.InterviewLevelId,

//           p.CampaignName,
//           p.StartDate,
//           p.EndDate,
//           p.InterviewPlace

//       FROM Ems_002_CandidateProfile c

//       INNER JOIN (

//           SELECT *,

//                  ROW_NUMBER() OVER (

//                    PARTITION BY
//                      CandidateId,
//                      PhoneNo,
//                      CampaignId

//                    ORDER BY
//                      InterviewDate DESC,
//                      CreatedDate DESC

//                  ) AS rn

//           FROM Ems_006_InterviewSchedule

//       ) i

//           ON c.CandidateId =
//              i.CandidateId

//          AND c.PhoneNo =
//              i.PhoneNo

//          AND c.CampaignId =
//              i.CampaignId

//          AND i.rn = 1

//       LEFT JOIN Emp_003_Interview_Plan p

//           ON i.CampaignId =
//              p.CampaignId

//       WHERE i.Status = 'Not Selected'

//       ORDER BY
//           i.InterviewDate DESC
//       `,
//       {
//         type:
//           sequelize.QueryTypes.SELECT,
//       }
//     );

//     // =========================================
//     // Response
//     // =========================================

//     return successResponse(
//       res,
//       "Not Selected candidates fetched successfully",
//       rows
//     );

//   } catch (error) {

//     console.error(
//       "Error fetching not selected candidates:",
//       error
//     );

//     return errorResponse(
//       res,
//       error.message || "Server Error",
//       500
//     );
//   }
// };

const getInterviewSchedule = async (req, res) => {
  try {
    const { levelName } = req.query;

    if (!levelName) {
      return errorResponse(res, "Interview level name is required", 400);
    }

    const rows = await sequelize.query(
      `
      SELECT 
          c.CandidateId,
          c.CampaignId,
          c.CandidateName,
          c.PhoneNo,
          c.EmailId,
          c.Designation,
          c.CurrentLocation,
          c.TotalYearsOfExperience,
          c.CurrentCompany,
          c.ExpectedSalary,
          i.InterviewScheduleId,
          i.InterviewDate,
          i.InterviewTime,
          i.Status,
          i.InterviewLevelId,
          l.LevelName AS InterviewLevelName,
          p.CampaignName,
          p.StartDate,
          p.EndDate,
          p.InterviewPlace
      FROM Ems_002_CandidateProfile c
      INNER JOIN (
          SELECT *,
              ROW_NUMBER() OVER (
                  PARTITION BY CandidateId, PhoneNo, CampaignId
                  ORDER BY InterviewDate DESC, CreatedDate DESC
              ) AS rn
          FROM Ems_006_InterviewSchedule
      ) i ON c.CandidateId = i.CandidateId
          AND c.PhoneNo = i.PhoneNo
          AND c.CampaignId = i.CampaignId
          AND i.rn = 1
      LEFT JOIN Emp_003_Interview_Plan p ON i.CampaignId = p.CampaignId
      LEFT JOIN Ems_004_InterviewLevelMaster l ON i.InterviewLevelId = l.InterviewLevelId
      WHERE i.Status = 'Scheduled' 
        AND l.LevelName = :levelName
      ORDER BY i.InterviewDate DESC
      `,
      {
        type: sequelize.QueryTypes.SELECT,
        replacements: { levelName },
      }
    );

    return successResponse(
      res,
      `${levelName} candidates fetched successfully`,
      rows
    );
  } catch (error) {
    console.error("Error fetching candidates by level:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

const getSelectedappointed = async (req, res) => {
  try {
    // const rows = await sequelize.query(
    //   `
    //   SELECT 
    //       c.CandidateId,
    //       c.CandidateName,
    //       c.PhoneNo,
    //       c.EmailId,
    //       c.Designation,
    //       c.CurrentLocation,
    //       c.TotalYearsOfExperience,
    //       c.CurrentCompany,
    //       c.ExpectedSalary,

    //       i.InterviewDate,
    //       i.InterviewTime,
    //       i.Status,

    //       p.CampaignName,
    //       p.StartDate,
    //       p.EndDate,
    //       p.InterviewPlace

    //   FROM Ems_002_CandidateProfile c

    //   INNER JOIN (
    //       SELECT *,
    //              ROW_NUMBER() OVER (
    //                PARTITION BY PhoneNo 
    //                ORDER BY InterviewDate DESC, CreatedDate DESC
    //              ) AS rn
    //       FROM Ems_006_InterviewSchedule
    //   ) i 
    //     ON c.PhoneNo = i.PhoneNo 
    //    AND i.rn = 1

    //   LEFT JOIN Emp_003_Interview_Plan p
    //     ON i.CampaignId = p.CampaignId

    //   WHERE i.Status = 'Selected - Appointed'

    //   ORDER BY i.InterviewDate DESC
    //   `,
    //   {
    //     type: sequelize.QueryTypes.SELECT,
    //   }
    // );

    const rows = await sequelize.query(
      `
      SELECT 
    
    c.CandidateId,
    c.CandidateName,
    c.PhoneNo,
    c.EmailId,
    c.Designation,
    c.CurrentLocation,
    c.TotalYearsOfExperience,
    c.CurrentCompany,
    c.ExpectedSalary,

    i.InterviewDate,
    i.InterviewTime,
    i.Status,

    p.CampaignName,
    p.StartDate,
    p.EndDate,
    p.InterviewPlace

FROM Ems_002_CandidateProfile c

INNER JOIN (

    SELECT *,

           ROW_NUMBER() OVER (

             PARTITION BY CandidateId, CampaignId

             ORDER BY InterviewDate DESC,
                      CreatedDate DESC

           ) AS rn

    FROM Ems_006_InterviewSchedule

) i

    ON c.CandidateId = i.CandidateId
   AND c.CampaignId = i.CampaignId
   AND i.rn = 1

LEFT JOIN Emp_003_Interview_Plan p

    ON i.CampaignId = p.CampaignId

WHERE i.Status = 'Selected - Appointed'

ORDER BY i.InterviewDate DESC
`);


    return successResponse(
      res,
      "Selected - Appointed candidates fetched successfully",
      rows
    );
  } catch (error) {
    console.error("Error fetching selected candidates:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

const sendJoiningRequest = async (req, res) => {
  try {
    const { phone, name } = req.body;

    if (!phone) {
      return res.status(400).json({
        success: false,
        message: "Phone number is required",
      });
    }

    // 1. Encrypt the phone number to create a secure token
    const token = encrypt(phone);
    const link = `${process.env.FRONTEND_URL}/capture-image?token=${encodeURIComponent(token)}`;

    // 2. Format phone for WhatsApp (India: add 91 if 10 digits)
    const rawPhone = phone.replace(/\D/g, "");
    const whatsappTo = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone;

    const accessToken = process.env.VITE_WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.VITE_WHATSAPP_PHONE_NUMBER_ID;

    if (!accessToken || !phoneNumberId) {
      console.error("WhatsApp credentials missing in .env");
      return res.status(500).json({
        success: false,
        message: "WhatsApp configuration error on server",
      });
    }

    // 3. Send WhatsApp template message
    const whatsappPayload = {
      messaging_product: "whatsapp",
      to: whatsappTo,
      type: "template",
      template: {
        name: "employee_image_capture", // your approved template name
        language: { code: "en" },
        components: [
          {
            type: "body",
            parameters: [
              { type: "text", text: name || "Candidate" }, // {{1}}
              { type: "text", text: link },                // {{2}}
            ],
          },
        ],
      },
    };

    await axios.post(
      `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
      whatsappPayload,
      {
        // headers: {
        //   Authorization: `Bearer ${accessToken}`,
        //   "Content-Type": "application/json",
        // },
      }
    );

    return res.json({
      success: true,
      message: "Joining request sent successfully via WhatsApp",
    });
  } catch (error) {
    console.error("WhatsApp send error:", error?.response?.data || error.message);
    return res.status(500).json({
      success: false,
      message: "Failed to send WhatsApp message",
      error: error?.response?.data?.error?.message || error.message,
    });
  }
};


module.exports = {
  createInterviewSchedule,
  getAllInterviewSchedules,
  getInterviewSchedulesByPhoneNo,
  getInterviewSchedulesByCampaign,
  getInterviewScheduleById,
  updateInterviewSchedule,
  deleteInterviewSchedule,
  // getInterviewSchedulesByPhoneNo,
  getInterviewScheduleByPhoneAndLevel,
  getLatestInterviewByPhone,
  getWaitingList,
  getInterviewSchedule,
  getSelectedCandidates,
  getNonSelectedCandidates,
  getSelectedappointed,

  captureImage,
  upload,
  sendJoiningRequest
};