const crypto = require("crypto");
const { Op, literal } = require("sequelize");
const jwt = require("jsonwebtoken");
const sequelize = require("../../config/db");
const InterviewPlan = require("../../models/Recruitment_Models/Emp_003_Interview_Plan");
const CampaignDesignation = require("../../models/Recruitment_Models/Ems_007_Campaign_Designation");
const { successResponse, errorResponse } = require("../../helper/helper");

// with out token
// const createInterviewPlan = async (
//   req,
//   res
// ) => {

//   const transaction =
//     await sequelize.transaction();

//   try {

//     console.log(
//       "req.body:",
//       req.body
//     );

//     const {
//       CampaignName,
//       StartDate,
//       EndDate,
//       InterviewPlace,
//       CreatedBy,
//       Designations,
//     } = req.body;

//     // 🔹 Validation
//     if (
//       !CampaignName ||
//       !StartDate ||
//       !EndDate
//     ) {

//       await transaction.rollback();

//       return errorResponse(
//         res,
//         "CampaignName, StartDate and EndDate are required",
//         400
//       );
//     }

//     // 🔹 Date Validation
//     if (
//       new Date(StartDate) >
//       new Date(EndDate)
//     ) {

//       await transaction.rollback();

//       return errorResponse(
//         res,
//         "StartDate cannot be greater than EndDate",
//         400
//       );
//     }

//     // 🔹 Generate CampaignId
//     // Example: QR052601

//     const now = new Date();

//     const month = String(
//       now.getMonth() + 1
//     ).padStart(2, "0");

//     const year = String(
//       now.getFullYear()
//     ).slice(-2);

//     const prefix =
//       `QR${month}${year}`;

//     const lastSchedule =
//       await InterviewPlan.findOne({

//         where: {
//           CampaignId: {
//             [Op.like]:
//               `${prefix}%`,
//           },
//         },

//         order: [
//           ["CampaignId", "DESC"]
//         ],

//         transaction,
//       });

//     let nextNumber = 1;

//     if (
//       lastSchedule &&
//       lastSchedule.CampaignId
//     ) {

//       const lastSeq =
//         parseInt(
//           lastSchedule.CampaignId
//             .slice(-2),
//           10
//         );

//       nextNumber =
//         lastSeq + 1;
//     }

//     const sequence =
//       String(nextNumber)
//         .padStart(2, "0");

//     const CampaignId =
//       `${prefix}${sequence}`;

//     // 🔹 Registration Link
//     const registrationLink =
//       `${process.env.FRONTEND_URL}/candidateRegister/${CampaignId}`;

//     // 🔹 Create Interview Plan
//     const schedule =
//       await InterviewPlan.create(

//         {
//           CampaignId,
//           CampaignName,

//           StartDate,
//           EndDate,

//           InterviewPlace:
//             InterviewPlace || null,

//           RegistrationLink:
//             registrationLink,

//           CreatedDate:
//             literal("GETDATE()"),

//           CreatedBy:
//             CreatedBy || null,

//           Status: true
//         },

//         { transaction }
//       );

//     // 🔹 Insert Designations
//     if (
//       Array.isArray(
//         Designations
//       ) &&
//       Designations.length > 0
//     ) {

//       const designationRows =

//         Designations
//           .filter(
//             (item) =>
//               item.Designation
//           )
//           .map((item) => ({

//             CampaignId,

//             DesignationName:
//               item.Designation,

//       RowId:
//         item.Rowid || null,

//             CreatedDate:
//               literal("GETDATE()"),

//           }));

//       if (
//         designationRows.length > 0
//       ) {

//         await CampaignDesignation
//           .bulkCreate(
//             designationRows,
//             { transaction }
//           );
//       }
//     }

//     await transaction.commit();

//     return successResponse(
//       res,
//       "Interview plan created successfully",

//       {
//         ...schedule.toJSON(),

//         RegistrationLink:
//           registrationLink,

//         Designations:
//           Array.isArray(
//             Designations
//           )
//             ? Designations
//             : [],
//       }
//     );

//   } catch (error) {

//     await transaction.rollback();

//     console.error(
//       "Error creating interview plan:",
//       error
//     );

//     return errorResponse(
//       res,
//       error.message ||
//       "Server Error: Could not create interview plan",
//       500
//     );
//   }
// };

// with token

// const createInterviewPlan = async (
//   req,
//   res
// ) => {

//   const transaction =
//     await sequelize.transaction();

//   try {

//     console.log(
//       "req.body:",
//       req.body
//     );

//     const {
//       CampaignName,
//       StartDate,
//       EndDate,
//       InterviewPlace,
//       CreatedBy,
//       Designations,
//     } = req.body;

//     // =========================
//     // VALIDATION
//     // =========================

//     if (
//       !CampaignName ||
//       !StartDate ||
//       !EndDate
//     ) {

//       await transaction.rollback();

//       return errorResponse(
//         res,
//         "CampaignName, StartDate and EndDate are required",
//         400
//       );
//     }

//     // =========================
//     // DATE VALIDATION
//     // =========================

//     if (
//       new Date(StartDate) >
//       new Date(EndDate)
//     ) {

//       await transaction.rollback();

//       return errorResponse(
//         res,
//         "StartDate cannot be greater than EndDate",
//         400
//       );
//     }

//     // =========================
//     // GENERATE CAMPAIGN ID
//     // Example: QR052601
//     // =========================

//     const now = new Date();

//     const month = String(
//       now.getMonth() + 1
//     ).padStart(2, "0");

//     const year = String(
//       now.getFullYear()
//     ).slice(-2);

//     const prefix =
//       `QR${month}${year}`;

//     const lastSchedule =
//       await InterviewPlan.findOne({

//         where: {
//           CampaignId: {
//             [Op.like]:
//               `${prefix}%`,
//           },
//         },

//         order: [
//           ["CampaignId", "DESC"]
//         ],

//         transaction,
//       });

//     let nextNumber = 1;

//     if (
//       lastSchedule &&
//       lastSchedule.CampaignId
//     ) {

//       const lastSeq =
//         parseInt(
//           lastSchedule.CampaignId
//             .slice(-2),
//           10
//         );

//       nextNumber =
//         lastSeq + 1;
//     }

//     const sequence =
//       String(nextNumber)
//         .padStart(2, "0");

//     const CampaignId =
//       `${prefix}${sequence}`;

//     // =========================
//     // GENERATE ENCRYPTED TOKEN
//     // =========================

//     const token = jwt.sign(

//       {
//         CampaignId,
//       },

//       process.env.JWT_SECRET,

//       {
//         expiresIn: "30d",
//       }
//     );

//     // =========================
//     // REGISTRATION LINK
//     // =========================

//     const registrationLink =
//       `${process.env.FRONTEND_URL}/candidateRegister/${token}`;

//     // =========================
//     // CREATE INTERVIEW PLAN
//     // =========================

//     const schedule =
//       await InterviewPlan.create(

//         {
//           CampaignId,

//           CampaignName,

//           StartDate,

//           EndDate,

//           InterviewPlace:
//             InterviewPlace || null,

//           RegistrationLink:
//             registrationLink,

//           CreatedDate:
//             literal("GETDATE()"),

//           CreatedBy:
//             CreatedBy || null,

//           Status: true,
//         },

//         { transaction }
//       );

//     // =========================
//     // INSERT DESIGNATIONS
//     // =========================

//     if (
//       Array.isArray(
//         Designations
//       ) &&
//       Designations.length > 0
//     ) {

//       const designationRows =

//         Designations
//           .filter(
//             (item) =>
//               item.Designation
//           )
//           .map((item) => ({

//             CampaignId,

//             DesignationName:
//               item.Designation,

//             RowId:
//               item.Rowid || null,

//             CreatedDate:
//               literal("GETDATE()"),

//           }));

//       if (
//         designationRows.length > 0
//       ) {

//         await CampaignDesignation
//           .bulkCreate(
//             designationRows,
//             { transaction }
//           );
//       }
//     }

//     // =========================
//     // COMMIT TRANSACTION
//     // =========================

//     await transaction.commit();

//     // =========================
//     // SUCCESS RESPONSE
//     // =========================

//     return successResponse(
//       res,
//       "Interview plan created successfully",

//       {
//         ...schedule.toJSON(),

//         RegistrationLink:
//           registrationLink,

//         Designations:
//           Array.isArray(
//             Designations
//           )
//             ? Designations
//             : [],
//       }
//     );

//   } catch (error) {

//     await transaction.rollback();

//     console.error(
//       "Error creating interview plan:",
//       error
//     );

//     return errorResponse(
//       res,
//       error.message ||
//       "Server Error: Could not create interview plan",
//       500
//     );
//   }
// };

//

const createInterviewPlan = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    console.log("req.body:", req.body);

    const {
      CampaignName,
      StartDate,
      EndDate,
      InterviewPlace,
      CreatedBy,
      Designations,
    } = req.body;

    // =========================
    // VALIDATION
    // =========================

    if (!CampaignName || !StartDate || !EndDate) {
      await transaction.rollback();

      return errorResponse(
        res,
        "CampaignName, StartDate and EndDate are required",
        400,
      );
    }

    // =========================
    // DATE VALIDATION
    // =========================

    if (new Date(StartDate) > new Date(EndDate)) {
      await transaction.rollback();

      return errorResponse(
        res,
        "StartDate cannot be greater than EndDate",
        400,
      );
    }

    // =========================
    // ADD THIS: CHECK FOR EXISTING CAMPAIGN NAME
    // =========================

    const existingCampaign = await InterviewPlan.findOne({
      where: { CampaignName },
      transaction,
    });

    if (existingCampaign) {
      await transaction.rollback();
      return errorResponse(res, "Campaign name already exists", 400);
    }

    // =========================
    // GENERATE CAMPAIGN ID
    // Example: QR052601
    // =========================

    const now = new Date();

    const month = String(now.getMonth() + 1).padStart(2, "0");

    const year = String(now.getFullYear()).slice(-2);

    const prefix = `QR${month}${year}`;

    const lastSchedule = await InterviewPlan.findOne({
      where: {
        CampaignId: {
          [Op.like]: `${prefix}%`,
        },
      },

      order: [["CampaignId", "DESC"]],

      transaction,
    });

    let nextNumber = 1;

    if (lastSchedule && lastSchedule.CampaignId) {
      const lastSeq = parseInt(lastSchedule.CampaignId.slice(-2), 10);

      nextNumber = lastSeq + 1;
    }

    const sequence = String(nextNumber).padStart(2, "0");

    const CampaignId = `${prefix}${sequence}`;

    // =========================
    // GENERATE ENCRYPTED TOKEN
    // =========================

    // const token = jwt.sign(

    //   {
    //     CampaignId,
    //   },

    //   process.env.JWT_SECRET,

    //   // {
    //   //   expiresIn: "30d",
    //   // }
    // );
    const registrationToken = jwt.sign(
      {
        CampaignId,
        type: "registration",
      },
      process.env.JWT_SECRET,
    );

    const digitalToken = jwt.sign(
      {
        CampaignId,
        type: "digital",
      },
      process.env.JWT_SECRET,
    );

    const walkInToken = jwt.sign(
      {
        CampaignId,
        type: "Campaign Walk-in",
      },
      process.env.JWT_SECRET,
    );

    // =========================
    // REGISTRATION LINK
    // =========================

    const registrationLink = `${process.env.FRONTEND_URL}/candidateRegister/${registrationToken}`;

    const digitalLink = `${process.env.FRONTEND_URL}/candidateRegister/${digitalToken}`;

    const walkInLink = `${process.env.FRONTEND_URL}/candidateRegister/${walkInToken}`;

    // =========================
    // CREATE INTERVIEW PLAN
    // =========================

    const schedule = await InterviewPlan.create(
      {
        CampaignId,
        CampaignName,
        StartDate,
        EndDate,
        InterviewPlace: InterviewPlace || null,

        RegistrationLink: registrationLink,
        DigitalLink: digitalLink,
        WalkInLink: walkInLink,

        CreatedDate: literal("GETDATE()"),
        CreatedBy: CreatedBy || null,
        Status: true,
      },
      { transaction },
    );

    // =========================
    // INSERT DESIGNATIONS
    // =========================

    if (Array.isArray(Designations) && Designations.length > 0) {
      const designationRows = Designations.filter(
        (item) => item.Designation,
      ).map((item) => ({
        CampaignId,

        DesignationName: item.Designation,

        RowId: item.Rowid || null,

        CreatedDate: literal("GETDATE()"),
      }));

      if (designationRows.length > 0) {
        await CampaignDesignation.bulkCreate(designationRows, { transaction });
      }
    }

    // =========================
    // COMMIT TRANSACTION
    // =========================

    await transaction.commit();

    // =========================
    // SUCCESS RESPONSE
    // =========================

    return successResponse(
      res,
      "Interview plan created successfully",

      {
        ...schedule.toJSON(),

        RegistrationLink: registrationLink,
        DigitalLink: digitalLink,
        WalkInLink: walkInLink,

        Designations: Array.isArray(Designations) ? Designations : [],
      },
    );
  } catch (error) {
    await transaction.rollback();

    console.error("Error creating interview plan:", error);

    return errorResponse(
      res,
      error.message || "Server Error: Could not create interview plan",
      500,
    );
  }
};

const getAllInterviewPlans = async (req, res) => {
  try {
    const plans = await InterviewPlan.findAll({
      order: [["CreatedDate", "DESC"]],
    });

    return successResponse(res, "Interview plans fetched successfully", plans);
  } catch (error) {
    console.error("Error fetching interview plans:", error);
    return errorResponse(
      res,
      error.message || "Server Error: Could not fetch interview plans",
      500,
    );
  }
};

// GET designation by CampaignId
const getDesignationsByCampaignId = async (req, res) => {
  try {
    const { CampaignId } = req.params;

    if (!CampaignId) {
      return errorResponse(res, "CampaignId is required", 400);
    }

    const rows = await CampaignDesignation.findAll({
      where: { CampaignId },
      attributes: ["DesignationName"],
      order: [["RowId"]],
    });

    return successResponse(
      res,
      "Campaign designations fetched successfully",
      rows,
    );
  } catch (error) {
    console.error("Error fetching designations by CampaignId:", error);
    return errorResponse(
      res,
      error.message || "Failed to fetch campaign designations",
      500,
    );
  }
};
//GET /CampaignName
// const getCampaignNames = async (req, res) => {
//   try {
//     const campaigns = await InterviewPlan.findAll({
//       attributes: ["CampaignName"],
//       group: ["CampaignName"],
//       raw: true,
//     });

//     // 👉 convert object → string array
//     const result = campaigns.map(item => item.CampaignName);

//     return successResponse(
//       res,
//       "Distinct campaign names fetched successfully",
//       result
//     );
//   } catch (error) {
//     console.error("Error fetching campaign names:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };

const getCampaignNames = async (req, res) => {
  try {
    const campaigns = await InterviewPlan.findAll({
      attributes: ["CampaignId", "CampaignName"],
      group: ["CampaignId", "CampaignName"],
      raw: true,
    });

    // 👉 format response
    const result = campaigns.map((item) => ({
      CampaignId: item.CampaignId,
      CampaignName: item.CampaignName,
    }));

    return successResponse(
      res,
      "Campaign Id and names fetched successfully",
      result,
    );
  } catch (error) {
    console.error("Error fetching campaign names:", error);
    return errorResponse(res, "Server Error", 500);
  }
};

const getScheduleByCampaignId = async (req, res) => {
  try {
    let { campaignId } = req.params;

    // 🔹 Validation
    if (!campaignId) {
      return errorResponse(res, "CampaignId is required", 400);
    }

    // 🔹 Trim
    campaignId = campaignId.trim();

    // 🔹 Fetch latest active plan
    const plan = await InterviewPlan.findOne({
      where: {
        CampaignId: campaignId,

        Status: 1,
      },

      order: [["CreatedDate", "DESC"]],
    });

    // 🔹 Not found
    if (!plan) {
      return errorResponse(res, "No active schedule found", 404);
    }

    return successResponse(res, "Campaign schedule fetched successfully", plan);
  } catch (error) {
    console.error("Schedule fetch error:", error);

    return errorResponse(res, "Server Error", 500);
  }
};

// const getScheduleByCampaignName = async (req, res) => {
//   try {
//     let { campaignName } = req.params; // 👈 lowercase

//     if (!campaignName) {
//       return errorResponse(res, "campaignName is required", 400);
//     }

//     campaignName = decodeURIComponent(campaignName.trim());

//     const plan = await InterviewPlan.findOne({
//       where: { CampaignName: campaignName },
//       order: [["CreatedDate", "DESC"]],
//     });

//     if (!plan) {
//       return errorResponse(res, "No schedule found", 404);
//     }

//     return successResponse(
//       res,
//       "Campaign schedule fetched successfully",
//       plan
//     );
//   } catch (error) {
//     console.error("Error:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };

// 🔹 Update Interview Plan

// 🔹 Edit Interview Plan + Designations

// 🔹 Delete Interview Plan

// 🔹 Edit Interview Plan

const editInterviewPlan = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { CampaignId } = req.params;

    const {
      CampaignName,
      StartDate,
      EndDate,
      InterviewPlace,
      Status,
      Designations,
    } = req.body;

    // 🔹 Validation
    if (!CampaignId) {
      await transaction.rollback();

      return errorResponse(res, "CampaignId is required", 400);
    }

    // 🔹 Find Existing Plan
    const existingPlan = await InterviewPlan.findOne({
      where: {
        CampaignId,
      },

      transaction,
    });

    if (!existingPlan) {
      await transaction.rollback();

      return errorResponse(res, "Interview plan not found", 404);
    }
    // 🔹 Block edit for Direct Candidate campaign
    if (
      existingPlan.CampaignName &&
      existingPlan.CampaignName.trim().toLowerCase() === "direct candidate"
    ) {
      await transaction.rollback();

      return errorResponse(
        res,
        "Direct Candidate campaign cannot be edited",
        403,
      );
    }

    // 🔹 Date Validation
    if (StartDate && EndDate && new Date(StartDate) > new Date(EndDate)) {
      await transaction.rollback();

      return errorResponse(
        res,
        "StartDate cannot be greater than EndDate",
        400,
      );
    }

    // 🔹 Update Interview Plan
    // RegistrationLink not changed
    await InterviewPlan.update(
      {
        CampaignName: CampaignName ?? existingPlan.CampaignName,

        StartDate: StartDate ?? existingPlan.StartDate,

        EndDate: EndDate ?? existingPlan.EndDate,

        InterviewPlace: InterviewPlace ?? existingPlan.InterviewPlace,

        Status: Status ?? existingPlan.Status,
      },

      {
        where: {
          CampaignId,
        },

        transaction,
      },
    );

    // 🔹 Update Designations
    if (Array.isArray(Designations)) {
      // delete old designations
      await CampaignDesignation.destroy({
        where: {
          CampaignId,
        },

        transaction,
      });

      // insert new designations
      const designationRows = Designations.filter(
        (item) => item.Designation,
      ).map((item) => ({
        CampaignId,

        DesignationName: item.Designation,

        RowId: item.Rowid || null,

        CreatedDate: literal("GETDATE()"),
      }));

      if (designationRows.length > 0) {
        await CampaignDesignation.bulkCreate(
          designationRows,

          { transaction },
        );
      }
    }

    await transaction.commit();

    return successResponse(res, "Interview plan updated successfully");
  } catch (error) {
    await transaction.rollback();

    console.error("Edit interview plan error:", error);

    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// 🔹 Disable Interview Plan
// const deleteInterviewPlan = async (
//   req,
//   res
// ) => {

//   const transaction =
//     await sequelize.transaction();

//   try {

//     const { CampaignId } =
//       req.params;

//     // 🔹 Validation
//     if (!CampaignId) {

//       await transaction.rollback();

//       return errorResponse(
//         res,
//         "CampaignId is required",
//         400
//       );
//     }

//     // 🔹 Check Existing Plan
//     const existingPlan =
//       await InterviewPlan.findOne({

//         where: {
//           CampaignId
//         },

//         transaction
//       });

//     if (!existingPlan) {

//       await transaction.rollback();

//       return errorResponse(
//         res,
//         "Interview plan not found",
//         404
//       );
//     }

//     // 🔹 Prevent Direct Candidate deletion
//     if (
//       existingPlan.CampaignName &&
//       existingPlan.CampaignName.trim().toLowerCase() === "direct candidate"
//     ) {

//       await transaction.rollback();

//       return errorResponse(
//         res,
//         "Direct Candidate campaign cannot be deleted",
//         403
//       );
//     }

//     // 🔹 Disable Plan
//     await InterviewPlan.update(

//       {
//         Status: false
//       },

//       {
//         where: {
//           CampaignId
//         },

//         transaction
//       }
//     );

//     await transaction.commit();

//     return successResponse(
//       res,
//       "Interview plan disabled successfully"
//     );

//   } catch (error) {

//     await transaction.rollback();

//     console.error(
//       "Disable interview plan error:",
//       error
//     );

//     return errorResponse(
//       res,
//       "Server Error",
//       500
//     );
//   }
// };

const deleteInterviewPlan = async (req, res) => {
  const transaction = await sequelize.transaction();

  try {
    const { CampaignId } = req.params;

    // Validation
    if (!CampaignId) {
      await transaction.rollback();

      return errorResponse(res, "CampaignId is required", 400);
    }

    // Check Campaign Exists
    const existingPlan = await InterviewPlan.findOne({
      where: { CampaignId },
      transaction,
    });

    if (!existingPlan) {
      await transaction.rollback();

      return errorResponse(res, "Interview plan not found", 404);
    }

    // Prevent Direct Candidate deletion
    if (
      existingPlan.CampaignName &&
      existingPlan.CampaignName.trim().toLowerCase() === "direct candidate"
    ) {
      await transaction.rollback();

      return errorResponse(
        res,
        "Direct Candidate campaign cannot be disabled",
        403,
      );
    }

    // =====================================
    // Check Latest Candidate Status
    // =====================================
    const pendingCandidates = await sequelize.query(
      `
      SELECT COUNT(*) AS PendingCount
      FROM (
          SELECT
              CandidateId,
              Status,
              ROW_NUMBER() OVER (
                  PARTITION BY CandidateId
                  ORDER BY InterviewScheduleId DESC
              ) AS RN
          FROM Ems_006_InterviewSchedule
          WHERE CampaignId = :CampaignId
      ) x
      WHERE RN = 1
      AND Status NOT IN (
          'Selected - Appointed',
          'Not Selected'
      )
      `,
      {
        replacements: { CampaignId },
        type: sequelize.QueryTypes.SELECT,
        transaction,
      },
    );

    const pendingCount = pendingCandidates?.[0]?.PendingCount || 0;

    if (pendingCount > 0) {
      await transaction.rollback();

      return errorResponse(
        res,
        `Campaign cannot be disabled. ${pendingCount} candidate(s) are still in process with status: Selected, Scheduled.`,
        400,
      );
    }

    // =====================================
    // Disable Campaign
    // =====================================
    await InterviewPlan.update(
      {
        Status: false,
      },
      {
        where: { CampaignId },
        transaction,
      },
    );

    await transaction.commit();

    return successResponse(res, "Interview plan disabled successfully");
  } catch (error) {
    if (transaction && !transaction.finished) {
      await transaction.rollback();
    }

    console.error("Disable interview plan error:", error);

    return errorResponse(res, error.message || "Server Error", 500);
  }
};

module.exports = {
  createInterviewPlan,
  getAllInterviewPlans,
  getScheduleByCampaignId,
  getCampaignNames,
  getDesignationsByCampaignId,

  deleteInterviewPlan,
  editInterviewPlan,
};
