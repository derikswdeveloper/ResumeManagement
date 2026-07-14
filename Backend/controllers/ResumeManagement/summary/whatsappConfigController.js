const cron = require("node-cron");
const axios = require("axios");
const moment = require("moment");
const { Op, literal, QueryTypes } = require("sequelize");
const sequelize = require('../../../config/db');



const WhatsAppTemplate = require("../../../models/Recruitment_Models/Ems_010_WhatsAppTemplateConfig");
const RoleMaster = require("../../../models/Recruitment_Models/Ems_009_RoleMaster");
const ReportAssign = require("../../../models/Recruitment_Models/Ems_012_ReportAssign");
const EmployeeBasic = require("../../../models/employee_Basic_model");


const { successResponse, errorResponse } = require("../../../helper/helper");



// GET LIST
// const getWhatsAppTemplateList = async (req, res) => {
//   try {

//     const templates = await WhatsAppTemplate.findAll({
//       include: [
//         {
//           model: RoleMaster,
//           attributes: ["RoleName"]
//         }
//       ],
//       attributes: [
//         "Id",
//         "TemplateName",
//         "RoleId",
//         "SendingTime",
//         "Status",
//         "Remarks",
//         "CreatedBy",
//         "CreatedDate",
//         "UpdatedBy",
//         "UpdatedDate"
//       ],
//       order: [["CreatedDate", "DESC"]],
//       raw: true
//     });

//     // Custom response format
//     const formattedData = templates.map(item => ({
//       Id: item.Id,
//       TemplateName: item.TemplateName,
//       RoleId: item.RoleId,
//       RoleName: item["Ems_009_RoleMaster.RoleName"],
//       SendingTime: item.SendingTime,
//       Status: item.Status,
//       Remarks: item.Remarks,
//       CreatedBy: item.CreatedBy,
//       CreatedDate: item.CreatedDate,
//       UpdatedBy: item.UpdatedBy,
//       UpdatedDate: item.UpdatedDate
//     }));

//     return successResponse(
//       res,
//       "WhatsApp template list fetched successfully",
//       formattedData
//     );

//   } catch (error) {
//     return errorResponse(res, error.message);
//   }
// };

// GET LIST
const getWhatsAppTemplateList = async (req, res) => {
  try {
    const templates = await WhatsAppTemplate.findAll({
      include: [
        {
          model: RoleMaster,
          attributes: ["RoleName"]
        }
      ],
      attributes: [
        "Id",
        "TemplateName",
        "RoleId",
        "SendingTime",
        "Status",
        "Remarks",
        "CreatedBy",
        "CreatedDate",
        "UpdatedBy",
        "UpdatedDate"
      ],
      order: [["CreatedDate", "DESC"]],
      raw: true
    });

    // Helper: convert UTC time (from Date object) to 12‑hour format with AM/PM
    const formatTime12Hour = (dateValue) => {
      if (!dateValue) return null;

      let hours = dateValue.getUTCHours();
      const minutes = dateValue.getUTCMinutes();
      const seconds = dateValue.getUTCSeconds();
      const ampm = hours >= 12 ? 'PM' : 'AM';

      hours = hours % 12;
      hours = hours ? hours : 12; // hour '0' should be '12'

      const paddedHours = hours.toString().padStart(2, '0');
      const paddedMinutes = minutes.toString().padStart(2, '0');
      const paddedSeconds = seconds.toString().padStart(2, '0');

      return `${paddedHours}:${paddedMinutes}:${paddedSeconds} ${ampm}`;
    };

    const formattedData = templates.map(item => ({
      Id: item.Id,
      TemplateName: item.TemplateName,
      RoleId: item.RoleId,
      RoleName: item["Ems_009_RoleMaster.RoleName"],
      SendingTime: formatTime12Hour(item.SendingTime),  // 👈 12‑hour format
      Status: item.Status,
      Remarks: item.Remarks,
      CreatedBy: item.CreatedBy,
      CreatedDate: item.CreatedDate,
      UpdatedBy: item.UpdatedBy,
      UpdatedDate: item.UpdatedDate
    }));

    return successResponse(
      res,
      "WhatsApp template list fetched successfully",
      formattedData
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};


// CREATE
// const createWhatsAppTemplate = async (req, res) => {
//   try {

//     const {
//       TemplateName,
//       RoleId,
//       SendingTime,
//       Status,
//       Remarks,
//       CreatedBy
//     } = req.body;

//     // Validation
//     if (!TemplateName) {
//       return errorResponse(res, "TemplateName is required");
//     }

//     if (!RoleId) {
//       return errorResponse(res, "RoleId is required");
//     }

//     // Check role exists
//     const roleExists = await RoleMaster.findOne({
//       where: {
//         RoleId,
//         Status: "Active"
//       }
//     });

//     if (!roleExists) {
//       return errorResponse(res, "Invalid RoleId");
//     }

//     // Duplicate check
//     const existingTemplate = await WhatsAppTemplate.findOne({
//       where: {
//         TemplateName,
//         RoleId
//       }
//     });

//     if (existingTemplate) {
//       return errorResponse(
//         res,
//         "Template already exists for this role"
//       );
//     }

//     // Create
//     const template = await WhatsAppTemplate.create({
//       TemplateName,
//       RoleId,
//       SendingTime,
//       Status: Status || "Active",
//       Remarks,
//       CreatedBy,
//       CreatedDate: literal("GETDATE()")
//     });

//     return successResponse(
//       res,
//       "WhatsApp template created successfully",
//       template
//     );

//   } catch (error) {
//     return errorResponse(res, error.message);
//   }
// };
// CREATE
const createWhatsAppTemplate = async (req, res) => {
  try {
    const {
      TemplateName,
      RoleId,
      SendingTime,
      Status,
      Remarks,
      CreatedBy
    } = req.body;

    // =========================
    // VALIDATION
    // =========================
    if (!TemplateName) return errorResponse(res, "TemplateName is required");
    if (!RoleId) return errorResponse(res, "RoleId is required");
    if (!SendingTime) return errorResponse(res, "SendingTime is required");

    // =========================
    // ROLE CHECK
    // =========================
    const roleExists = await RoleMaster.findOne({
      where: {
        RoleId,
        Status: "Active"
      }
    });

    if (!roleExists) {
      return errorResponse(res, "Invalid RoleId");
    }

    // =========================
    // TIME FIX (NO 1970 ISSUE)
    // =========================
    let formattedTime = "";

    // If already 24-hour format (19:30)
    if (/^\d{2}:\d{2}$/.test(SendingTime)) {
      formattedTime = `${SendingTime}:00`;
    }
    // If already HH:mm:ss
    else if (/^\d{2}:\d{2}:\d{2}$/.test(SendingTime)) {
      formattedTime = SendingTime;
    }
    // fallback
    else {
      return errorResponse(res, "Invalid SendingTime format. Use HH:mm or HH:mm:ss");
    }

    // =========================
    // DUPLICATE CHECK
    // =========================
    const existingTemplate = await WhatsAppTemplate.findOne({
      where: {
        TemplateName,
        RoleId
      }
    });

    if (existingTemplate) {
      return errorResponse(res, "Template already exists for this role");
    }

    // =========================
    // CREATE
    // =========================
    const template = await WhatsAppTemplate.create({
      TemplateName,
      RoleId,
      SendingTime: formattedTime,
      Status: Status || "Active",
      Remarks,
      CreatedBy,
      CreatedDate: literal("GETDATE()")
    });

    return successResponse(res, "WhatsApp template created successfully", {
      ...template.dataValues,
      SendingTime: formattedTime.slice(0, 5) // return only HH:mm
    });

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// UPDATE
// const updateWhatsAppTemplate = async (req, res) => {
//   try {

//     const { id } = req.params;

//     const {
//       TemplateName,
//       RoleId,
//       SendingTime,
//       Status,
//       Remarks,
//       UpdatedBy
//     } = req.body;

//     // Check template exists
//     const template = await WhatsAppTemplate.findByPk(id);

//     if (!template) {
//       return errorResponse(res, "WhatsApp template not found");
//     }

//     // Validation
//     if (!TemplateName) {
//       return errorResponse(res, "TemplateName is required");
//     }

//     if (!RoleId) {
//       return errorResponse(res, "RoleId is required");
//     }

//     // Check role exists
//     const roleExists = await RoleMaster.findOne({
//       where: {
//         RoleId,
//         Status: "Active"
//       }
//     });

//     if (!roleExists) {
//       return errorResponse(res, "Invalid RoleId");
//     }

//     // Duplicate check
//     const existingTemplate = await WhatsAppTemplate.findOne({
//       where: {
//         TemplateName,
//         RoleId,
//         Id: {
//           [Op.ne]: id
//         }
//       }
//     });

//     if (existingTemplate) {
//       return errorResponse(
//         res,
//         "Template already exists for this Campagin"
//       );
//     }

//     // Update
//     await template.update({
//       TemplateName,
//       RoleId,
//       SendingTime,
//       Status,
//       Remarks,
//       UpdatedBy,
//       UpdatedDate: literal("GETDATE()")
//     });

//     return successResponse(
//       res,
//       "WhatsApp template updated successfully",
//       template
//     );

//   } catch (error) {
//     return errorResponse(res, error.message);
//   }
// };

const updateWhatsAppTemplate = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      TemplateName,
      RoleId,
      SendingTime,
      Status,
      Remarks,
      UpdatedBy
    } = req.body;

    // =========================
    // CHECK TEMPLATE EXISTS
    // =========================
    const template = await WhatsAppTemplate.findByPk(id);

    if (!template) {
      return errorResponse(res, "WhatsApp template not found");
    }

    // =========================
    // VALIDATION
    // =========================
    if (!TemplateName) return errorResponse(res, "TemplateName is required");
    if (!RoleId) return errorResponse(res, "RoleId is required");
    if (!SendingTime) return errorResponse(res, "SendingTime is required");

    // =========================
    // ROLE CHECK
    // =========================
    const roleExists = await RoleMaster.findOne({
      where: {
        RoleId,
        Status: "Active"
      }
    });

    if (!roleExists) {
      return errorResponse(res, "Invalid RoleId");
    }

    // =========================
    // TIME FORMAT FIX (HH:mm OR hh:mm A)
    // =========================
    let formattedTime;

    const is24Hour = /^([01]\d|2[0-3]):([0-5]\d)$/.test(SendingTime);
    const isAmPm = /^(0?[1-9]|1[0-2]):([0-5]\d)\s?(AM|PM)$/i.test(SendingTime);

    if (is24Hour) {
      formattedTime = `${SendingTime}:00`;
    } else if (isAmPm) {
      const parsed = moment(SendingTime, ["hh:mm A"]).format("HH:mm:ss");

      if (parsed === "Invalid date") {
        return errorResponse(res, "Invalid SendingTime format");
      }

      formattedTime = parsed;
    } else {
      return errorResponse(
        res,
        "Invalid SendingTime format. Use HH:mm or hh:mm AM/PM"
      );
    }

    // =========================
    // DUPLICATE CHECK
    // =========================
    const existingTemplate = await WhatsAppTemplate.findOne({
      where: {
        TemplateName,
        RoleId,
        Id: { [Op.ne]: id }
      }
    });

    if (existingTemplate) {
      return errorResponse(res, "Template already exists for this Role");
    }

    // =========================
    // UPDATE
    // =========================
    await template.update({
      TemplateName,
      RoleId,
      SendingTime: formattedTime,
      Status,
      Remarks,
      UpdatedBy,
      UpdatedDate: literal("GETDATE()")
    });

    return successResponse(
      res,
      "WhatsApp template updated successfully",
      {
        ...template.toJSON(),
        SendingTime: formattedTime.slice(0, 5)
      }
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// DELETE
const deleteWhatsAppTemplate = async (req, res) => {
  try {

    const { id } = req.params;

    // Check template exists
    const template = await WhatsAppTemplate.findByPk(id);

    if (!template) {
      return errorResponse(
        res,
        "WhatsApp template not found"
      );
    }

    // Delete
    await template.destroy();

    return successResponse(
      res,
      "WhatsApp template deleted successfully"
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};




// // WHATSAPP AUTO SCHEDULER

// ------ HELPER: Get Current IST Time as HH:mm --------
const getCurrentISTTime = () => {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
};

//------- HELPER: Parse DB Time Safely ("22:15:00.0000000" → "22:15")--------
const parseDBTime = (sendingTime) => {
  if (!sendingTime) return "";

  const date = new Date(sendingTime);

  if (!isNaN(date)) {
    const hours = String(date.getUTCHours()).padStart(2, "0");
    const minutes = String(date.getUTCMinutes()).padStart(2, "0");
    return `${hours}:${minutes}`;
  }

  return String(sendingTime).substring(0, 5);
};

//------- HELPER: Get Today's Date in IST as YYYY-MM-DD--------
const getTodayISTDate = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

// ------- HELPER: Format date as DD/MM/YYYY --------
const formatDateForTemplate = (isoDate) => {
  const [year, month, day] = isoDate.split("-");
  return `${day}/${month}/${year}`;
};

// ------- HELPER: Get MTD range string (YYYY-MM-DD - YYYY-MM-DD) --------
const getMTDRangeString = (todayIST, startOfMonthStr) => {
  return `${startOfMonthStr} - ${todayIST}`;
};

// -------HELPER: Fetch Template Body Params Based on Template Name-------
const getTemplateBodyParams = async (templateName) => {
  if (templateName === "candidate_summary") {
    const todayIST = getTodayISTDate(); // "2026-05-29"
    
    // Build month start/end directly from todayIST (no timezone conversion)
    const [year, month] = todayIST.split("-");
    const startOfMonthStr = `${year}-${month}-01`;
    const lastDayOfMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const endOfMonthStr = `${year}-${month}-${lastDayOfMonth}`;
    const mtdRangeString = `${startOfMonthStr} - ${todayIST}`;

    // Registered counts (use same start/end strings)
    const registeredQuery = `
      SELECT
        SUM(CASE WHEN CAST(CreatedDate AS DATE) = CAST(:today AS DATE) THEN 1 ELSE 0 END) AS todayReg,
        SUM(CASE WHEN CreatedDate >= CAST(:monthStart AS DATE) AND CreatedDate <= CAST(:monthEnd AS DATE) THEN 1 ELSE 0 END) AS mtdReg
      FROM Ems_002_CandidateProfile
      WHERE CampaignId IS NOT NULL
        AND Status = 'Registered'
    `;
    const regResult = await sequelize.query(registeredQuery, {
      replacements: {
        today: todayIST,
        monthStart: startOfMonthStr,
        monthEnd: endOfMonthStr
      },
      type: sequelize.QueryTypes.SELECT
    });
    const todayRegistered = Number(regResult[0]?.todayReg) || 0;
    const mtdRegistered = Number(regResult[0]?.mtdReg) || 0;

    // Interview statuses (latest per candidate)
    const interviewQuery = `
      WITH latest_per_candidate AS (
        SELECT 
          CandidateId,
          Status,
          COALESCE(StatusUpdatedAt, CreatedDate) AS status_date,
          ROW_NUMBER() OVER (PARTITION BY CandidateId ORDER BY COALESCE(StatusUpdatedAt, CreatedDate) DESC) AS rn
        FROM Ems_006_InterviewSchedule
        WHERE CampaignId IS NOT NULL
          AND Status IN ('Selected','Scheduled','Waiting list','Selected - Appointed','Not Selected')
      )
      SELECT
        COUNT(CASE WHEN CAST(status_date AS DATE) = CAST(:today AS DATE) AND Status = 'Selected' THEN 1 END) AS todaySelected,
        COUNT(CASE WHEN CAST(status_date AS DATE) = CAST(:today AS DATE) AND Status = 'Scheduled' THEN 1 END) AS todayScheduled,
        COUNT(CASE WHEN CAST(status_date AS DATE) = CAST(:today AS DATE) AND Status = 'Waiting list' THEN 1 END) AS todayWaiting,
        COUNT(CASE WHEN CAST(status_date AS DATE) = CAST(:today AS DATE) AND Status = 'Selected - Appointed' THEN 1 END) AS todayAppointed,
        COUNT(CASE WHEN CAST(status_date AS DATE) = CAST(:today AS DATE) AND Status = 'Not Selected' THEN 1 END) AS todayNotSelected,
        COUNT(CASE WHEN status_date >= CAST(:monthStart AS DATE) AND status_date <= CAST(:monthEnd AS DATE) AND Status = 'Selected' THEN 1 END) AS mtdSelected,
        COUNT(CASE WHEN status_date >= CAST(:monthStart AS DATE) AND status_date <= CAST(:monthEnd AS DATE) AND Status = 'Scheduled' THEN 1 END) AS mtdScheduled,
        COUNT(CASE WHEN status_date >= CAST(:monthStart AS DATE) AND status_date <= CAST(:monthEnd AS DATE) AND Status = 'Waiting list' THEN 1 END) AS mtdWaiting,
        COUNT(CASE WHEN status_date >= CAST(:monthStart AS DATE) AND status_date <= CAST(:monthEnd AS DATE) AND Status = 'Selected - Appointed' THEN 1 END) AS mtdAppointed,
        COUNT(CASE WHEN status_date >= CAST(:monthStart AS DATE) AND status_date <= CAST(:monthEnd AS DATE) AND Status = 'Not Selected' THEN 1 END) AS mtdNotSelected
      FROM latest_per_candidate
      WHERE rn = 1
    `;
    const interviewResult = await sequelize.query(interviewQuery, {
      replacements: {
        today: todayIST,
        monthStart: startOfMonthStr,
        monthEnd: endOfMonthStr
      },
      type: sequelize.QueryTypes.SELECT
    });

    const todaySelected = Number(interviewResult[0]?.todaySelected) || 0;
    const todayScheduled = Number(interviewResult[0]?.todayScheduled) || 0;
    const todayWaiting = Number(interviewResult[0]?.todayWaiting) || 0;
    const todayAppointed = Number(interviewResult[0]?.todayAppointed) || 0;
    const todayNotSelected = Number(interviewResult[0]?.todayNotSelected) || 0;

    const mtdSelected = Number(interviewResult[0]?.mtdSelected) || 0;
    const mtdScheduled = Number(interviewResult[0]?.mtdScheduled) || 0;
    const mtdWaiting = Number(interviewResult[0]?.mtdWaiting) || 0;
    const mtdAppointed = Number(interviewResult[0]?.mtdAppointed) || 0;
    const mtdNotSelected = Number(interviewResult[0]?.mtdNotSelected) || 0;

    return [
      todayIST,                // {{1}} Today Date
      mtdRangeString,          // {{2}} MTD Range (YYYY-MM-DD - YYYY-MM-DD)
      todayRegistered,         // {{3}}
      todayScheduled,          // {{4}}
      todaySelected,           // {{5}}
      todayWaiting,            // {{6}}
      todayAppointed,          // {{7}}
      todayNotSelected,        // {{8}}
      mtdRegistered,           // {{9}}
      mtdScheduled,            // {{10}}
      mtdSelected,             // {{11}}
      mtdWaiting,              // {{12}}
      mtdAppointed,            // {{13}}
      mtdNotSelected           // {{14}}
    ];
  }
  return [];
};

// -------HELPER: Send WhatsApp Message-----
const sendWhatsAppMessage = async (
  phoneNo,
  templateName,
  accessToken,
  phoneNumberId,
  bodyParams = []
) => {
  const payload = {
    messaging_product: "whatsapp",
    to: phoneNo,
    type: "template",
    template: {
      name: templateName,
      language: { code: "en" },
      // language: { code: "en_US" },
    },
  };

  // ✅ Only attach components if template has params
  if (bodyParams.length > 0) {
    payload.template.components = [
      {
        type: "body",
        parameters: bodyParams.map((value) => ({
          type: "text",
          text: String(value),
        })),
      },
    ];
  }

  const response = await axios.post(
    `https://graph.facebook.com/v22.0/${phoneNumberId}/messages`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    }
  );

  return response.data;
};

// -------HELPER: Process Single Template Config------
const processTemplateConfig = async (config, accessToken, phoneNumberId) => {
  console.log(
    `🔥 TRIGGERED TEMPLATE: ${config.TemplateName} | RoleId: ${config.RoleId}`
  );

  const assignedUsers = await ReportAssign.findAll({
    where: {
      RoleId: config.RoleId,
      Status: "Active",
    },
  });

  if (!assignedUsers.length) {
    console.log(`⚠️ No active users found for RoleId: ${config.RoleId}`);
    return;
  }

  console.log(`👥 Found ${assignedUsers.length} user(s) for RoleId: ${config.RoleId}`);

  // ✅ Fetch template params ONCE — reused for all users
  let bodyParams = [];
  try {
    bodyParams = await getTemplateBodyParams(config.TemplateName);
    console.log(`📦 Body Params for "${config.TemplateName}":`, bodyParams);
  } catch (err) {
    console.error(`❌ Failed to fetch body params for "${config.TemplateName}":`, err.message);
    return;
  }

  // ✅ NEW: Skip candidate_summary if all counts are zero
  // if (config.TemplateName === "candidate_summary" && bodyParams.length >= 4) {
  //   const total = parseInt(bodyParams[1], 10);
  //   const scheduled = parseInt(bodyParams[2], 10);
  //   const appointed = parseInt(bodyParams[3], 10);
  //   if (total === 0 && scheduled === 0 && appointed === 0) {
  //     console.log(`📭 Skipping "${config.TemplateName}" – no activity to report.`);
  //     return;
  //   }
  // }
  // ✅ Skip candidate_summary if NO activity today AND NO activity MTD
  // ✅ Skip candidate_summary if NO activity today AND NO activity MTD
if (config.TemplateName === "candidate_summary" && bodyParams.length >= 14) {
  // Indices: 0=todayDate, 1=mtdRange, 2=todayRegistered, 3=todayScheduled, 4=todaySelected,
  // 5=todayWaiting, 6=todayAppointed, 7=todayNotSelected, 8=mtdRegistered, 9=mtdScheduled,
  // 10=mtdSelected, 11=mtdWaiting, 12=mtdAppointed, 13=mtdNotSelected
  const todayRegistered = parseInt(bodyParams[2], 10);
  const todayScheduled  = parseInt(bodyParams[3], 10);
  const todaySelected   = parseInt(bodyParams[4], 10);
  const todayWaiting    = parseInt(bodyParams[5], 10);
  const todayAppointed  = parseInt(bodyParams[6], 10);
  const todayNotSelected= parseInt(bodyParams[7], 10);

  const mtdRegistered   = parseInt(bodyParams[8], 10);
  const mtdScheduled    = parseInt(bodyParams[9], 10);
  const mtdSelected     = parseInt(bodyParams[10], 10);
  const mtdWaiting      = parseInt(bodyParams[11], 10);
  const mtdAppointed    = parseInt(bodyParams[12], 10);
  const mtdNotSelected  = parseInt(bodyParams[13], 10);

  const todayTotal = todayRegistered + todayScheduled + todaySelected +
                     todayWaiting + todayAppointed + todayNotSelected;
  const mtdTotal   = mtdRegistered + mtdScheduled + mtdSelected +
                     mtdWaiting + mtdAppointed + mtdNotSelected;

  if (todayTotal === 0 && mtdTotal === 0) {
    console.log(`📭 Skipping "${config.TemplateName}" – no activity to report.`);
    return;
  }
}

  let successCount = 0;
  let failCount = 0;

  for (const user of assignedUsers) {
    try {
      const employee = await EmployeeBasic.findOne({
        where: {
          EmployeeID: user.EmployeeId,
          status: "Y",
        },
      });

      if (!employee) {
        console.log(`❌ Inactive/not found employee: ${user.EmployeeId}`);
        failCount++;
        continue;
      }

      if (!user.PhoneNo) {
        console.log(`❌ Missing phone number for EmployeeId: ${user.EmployeeId}`);
        failCount++;
        continue;
      }

      await sendWhatsAppMessage(
        user.PhoneNo,
        config.TemplateName,
        accessToken,
        phoneNumberId,
        bodyParams
      );

      console.log(`✅ Sent to: ${user.PhoneNo} (EmployeeId: ${user.EmployeeId})`);
      successCount++;

    } catch (err) {
      console.log(
        `❌ WhatsApp Send Error for ${user.PhoneNo}:`,
        err.response?.data || err.message
      );
      failCount++;
    }
  }

  console.log(
    `📊 Template "${config.TemplateName}" → ✅ ${successCount} sent | ❌ ${failCount} failed`
  );
};

// MAIN: Start WhatsApp Scheduler
const startWhatsAppScheduler = () => {
  console.log(" WhatsApp Scheduler Started...");

  const accessToken = process.env.VITE_WHATSAPP_ACCESS_TOKEN;
  const phoneNumberId = process.env.VITE_WHATSAPP_PHONE_NUMBER_ID;

  if (!accessToken || !phoneNumberId) {
    console.error(" WhatsApp ENV values missing. Scheduler not started.");
    return;
  }

  cron.schedule("* * * * *", async () => {
    try {
      const currentTime = getCurrentISTTime();
      console.log(`🕒 Current IST: ${currentTime}`);

      const templateConfigs = await WhatsAppTemplate.findAll({
        where: { Status: "Active" },
      });

      if (!templateConfigs.length) {
        console.log("📭 No active templates found.");
        return;
      }

      for (const config of templateConfigs) {
        const scheduleTime = parseDBTime(config.SendingTime);

        console.log(
          `📌 Template: "${config.TemplateName}" | DB Time: ${scheduleTime} | Current: ${currentTime}`
        );

        if (scheduleTime !== currentTime) continue;

        await processTemplateConfig(config, accessToken, phoneNumberId);
      }
    } catch (error) {
      console.error("🔥 Scheduler Error:", error.message);
    }
  });

  //   cron.schedule("* * * * *", async () => {
  //   try {
  //     const currentTime = getCurrentISTTime();

  //     // ✅ Get Current Day in IST
  //     const currentDay = new Intl.DateTimeFormat("en-US", {
  //       timeZone: "Asia/Kolkata",
  //       weekday: "long",
  //     }).format(new Date());

  //     console.log(`🕒 Current IST: ${currentTime}`);
  //     console.log(`📅 Today: ${currentDay}`);

  //     // ✅ Allow only Wednesday & Saturday
  //     const allowedDays = ["Wednesday", "Saturday"];

  //     if (!allowedDays.includes(currentDay)) {
  //       console.log("📭 Today is not allowed for sending messages.");
  //       return;
  //     }

  //     const templateConfigs = await WhatsAppTemplate.findAll({
  //       where: { Status: "Active" },
  //     });

  //     if (!templateConfigs.length) {
  //       console.log("📭 No active templates found.");
  //       return;
  //     }

  //     for (const config of templateConfigs) {
  //       const scheduleTime = parseDBTime(config.SendingTime);

  //       console.log(
  //         `📌 Template: "${config.TemplateName}" | DB Time: ${scheduleTime} | Current: ${currentTime}`
  //       );

  //       if (scheduleTime !== currentTime) continue;

  //       await processTemplateConfig(config, accessToken, phoneNumberId);
  //     }
  //   } catch (error) {
  //     console.error("🔥 Scheduler Error:", error.message);
  //   }
  // });
  console.log("✅ Cron job registered (runs every minute).");
};




module.exports = {
  getWhatsAppTemplateList,
  createWhatsAppTemplate,
  updateWhatsAppTemplate,
  deleteWhatsAppTemplate,
  startWhatsAppScheduler
};