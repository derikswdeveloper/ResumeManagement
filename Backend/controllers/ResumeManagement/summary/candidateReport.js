const axios = require("axios");
const {  QueryTypes } = require('sequelize');
const sequelize = require("../../../config/db.js");
const { successResponse, errorResponse } = require('../../../helper/helper.js');



//CAMPAIGN WISE SUMMARY REPORT
const getCampaignWiseSummaryReport = async (req, res) => {
  try {
    const { CampaignId, StartDate, EndDate } = req.query;

    // Mandatory validation
    if (!StartDate || !EndDate) {
      return errorResponse(
        res,
        "StartDate and EndDate are required",
        400
      );
    }

    let whereConditions = [
      `CAST(cp.CreatedDate AS DATE) BETWEEN :StartDate AND :EndDate`
    ];

    if (CampaignId) {
      whereConditions.push(`cp.CampaignId = :CampaignId`);
    }

    const whereClause = `WHERE ${whereConditions.join(" AND ")}`;

    const rows = await sequelize.query(
      `
      SELECT
          cp.CampaignId,
          ip.CampaignName,
          COUNT(DISTINCT cp.CandidateId) AS Registered,
          COUNT(DISTINCT CASE WHEN s.InterviewScheduleId IS NOT NULL THEN cp.CandidateId END) AS Scheduled,
          COUNT(DISTINCT CASE WHEN s.InterviewScheduleId IS NULL THEN cp.CandidateId END) AS PendingSchedule,
          COUNT(DISTINCT CASE
              WHEN s.Status IN ('Selected','Not Selected','Selected - Appointed')
              THEN cp.CandidateId
          END) AS InterviewAttend
      FROM Ems_002_CandidateProfile cp
      LEFT JOIN Ems_006_InterviewSchedule s
          ON cp.CandidateId = s.CandidateId
          AND cp.PhoneNo = s.PhoneNo
          AND cp.CampaignId = s.CampaignId
      LEFT JOIN Emp_003_Interview_Plan ip
          ON cp.CampaignId = ip.CampaignId
      ${whereClause}
      GROUP BY cp.CampaignId, ip.CampaignName
      ORDER BY ip.CampaignName
      `,
      {
        replacements: {
          StartDate,
          EndDate,
          ...(CampaignId && { CampaignId }),
        },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return successResponse(
      res,
      "Campaign wise summary report fetched successfully",
      rows
    );
  } catch (error) {
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

//INTERVIEW LEVEL WISE REPORT
const getInterviewLevelWiseReport = async (req, res) => {
  try {
    const { CampaignId, StartDate, EndDate } = req.query;

    if (!StartDate || !EndDate) {
      return errorResponse(
        res,
        "StartDate and EndDate are required",
        400
      );
    }

    let whereConditions = [
      `CAST(s.CreatedDate AS DATE) BETWEEN :StartDate AND :EndDate`
    ];

    if (CampaignId) {
      whereConditions.push(`s.CampaignId = :CampaignId`);
    }

    const whereClause = `WHERE ${whereConditions.join(" AND ")}`;

    const rows = await sequelize.query(
      `
      SELECT
          s.InterviewLevelId,
          ISNULL(lm.LevelName, 'Interview Level') AS InterviewLevel,
          COUNT(DISTINCT s.CandidateId) AS TotalCandidates
      FROM Ems_006_InterviewSchedule s
      LEFT JOIN Ems_004_InterviewLevelMaster lm
          ON s.InterviewLevelId = lm.InterviewLevelId
      ${whereClause}
      GROUP BY s.InterviewLevelId, lm.LevelName
      ORDER BY s.InterviewLevelId
      `,
      {
        replacements: {
          StartDate,
          EndDate,
          ...(CampaignId && { CampaignId }),
        },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return successResponse(
      res,
      "Interview level wise report fetched successfully",
      rows
    );
  } catch (error) {
    console.error("Error fetching interview level wise report:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// Campagin Summary count(whatapp templete)
const formatLocalDate = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};
const getInterviewStatusWiseReport = async (req, res) => {
  try {
    const { CampaignId, date } = req.query;
    const today = date ? new Date(date) : new Date();
    const year = today.getFullYear();
    const month = today.getMonth();
    const monthStart = new Date(year, month, 1);
    const nextDay = new Date(today);
    nextDay.setDate(today.getDate() + 1);

    const todayStr = formatLocalDate(today);
    const monthStartStr = formatLocalDate(monthStart);
    const nextDayStr = formatLocalDate(nextDay);

    const replacements = { todayStr, monthStartStr, nextDayStr };
    if (CampaignId) replacements.CampaignId = CampaignId;

    // ---------- Registered candidates ----------
    const registeredWhere = `Status = 'Registered' AND CampaignId ${CampaignId ? '= :CampaignId' : 'IS NOT NULL'}`;
    const registeredTodayQuery = `
      SELECT COUNT(DISTINCT CandidateId) AS count
      FROM Ems_002_CandidateProfile
      WHERE ${registeredWhere}
        AND CAST(CreatedDate AS DATE) = :todayStr
    `;
    const registeredMonthQuery = `
      SELECT COUNT(DISTINCT CandidateId) AS count
      FROM Ems_002_CandidateProfile
      WHERE ${registeredWhere}
        AND CreatedDate >= :monthStartStr AND CreatedDate < :nextDayStr
    `;

    const registeredTodayResult = await sequelize.query(registeredTodayQuery, { replacements, type: sequelize.QueryTypes.SELECT });
    const registeredMonthResult = await sequelize.query(registeredMonthQuery, { replacements, type: sequelize.QueryTypes.SELECT });

    // ---------- Interview statuses (latest per candidate) ----------
    const interviewWhere = `CampaignId ${CampaignId ? '= :CampaignId' : 'IS NOT NULL'}`;

    const interviewTodayQuery = `
      SELECT
        SUM(CASE WHEN latest.Status = 'Selected' THEN 1 ELSE 0 END) AS Selected,
        SUM(CASE WHEN latest.Status = 'Scheduled' THEN 1 ELSE 0 END) AS Scheduled,
        SUM(CASE WHEN latest.Status = 'Waiting list' THEN 1 ELSE 0 END) AS WaitingList,
        SUM(CASE WHEN latest.Status = 'Selected - Appointed' THEN 1 ELSE 0 END) AS SelectedAppointed,
        SUM(CASE WHEN latest.Status = 'Not Selected' THEN 1 ELSE 0 END) AS NotSelected
      FROM (
        SELECT CandidateId, Status
        FROM (
          SELECT 
            CandidateId,
            Status,
            ROW_NUMBER() OVER (PARTITION BY CandidateId ORDER BY COALESCE(StatusUpdatedAt, CreatedDate) DESC) AS rn
          FROM Ems_006_InterviewSchedule
          WHERE ${interviewWhere}
            AND CAST(COALESCE(StatusUpdatedAt, CreatedDate) AS DATE) = :todayStr
            AND Status IN ('Selected','Scheduled','Waiting list','Selected - Appointed','Not Selected')
        ) AS ranked
        WHERE rn = 1
      ) AS latest
    `;

    const interviewMonthQuery = `
      SELECT
        SUM(CASE WHEN latest.Status = 'Selected' THEN 1 ELSE 0 END) AS Selected,
        SUM(CASE WHEN latest.Status = 'Scheduled' THEN 1 ELSE 0 END) AS Scheduled,
        SUM(CASE WHEN latest.Status = 'Waiting list' THEN 1 ELSE 0 END) AS WaitingList,
        SUM(CASE WHEN latest.Status = 'Selected - Appointed' THEN 1 ELSE 0 END) AS SelectedAppointed,
        SUM(CASE WHEN latest.Status = 'Not Selected' THEN 1 ELSE 0 END) AS NotSelected
      FROM (
        SELECT CandidateId, Status
        FROM (
          SELECT 
            CandidateId,
            Status,
            ROW_NUMBER() OVER (PARTITION BY CandidateId ORDER BY COALESCE(StatusUpdatedAt, CreatedDate) DESC) AS rn
          FROM Ems_006_InterviewSchedule
          WHERE ${interviewWhere}
            AND COALESCE(StatusUpdatedAt, CreatedDate) >= :monthStartStr
            AND COALESCE(StatusUpdatedAt, CreatedDate) < :nextDayStr
            AND Status IN ('Selected','Scheduled','Waiting list','Selected - Appointed','Not Selected')
        ) AS ranked
        WHERE rn = 1
      ) AS latest
    `;

    const interviewTodayResult = await sequelize.query(interviewTodayQuery, { replacements, type: sequelize.QueryTypes.SELECT });
    const interviewMonthResult = await sequelize.query(interviewMonthQuery, { replacements, type: sequelize.QueryTypes.SELECT });

    const data = {
      dateRange: { today: todayStr, monthStart: monthStartStr, monthEnd: nextDayStr },
      registered: {
        today: registeredTodayResult[0]?.count || 0,
        monthToDate: registeredMonthResult[0]?.count || 0,
      },
      selected: {
        today: interviewTodayResult[0]?.Selected || 0,
        monthToDate: interviewMonthResult[0]?.Selected || 0,
      },
      scheduled: {
        today: interviewTodayResult[0]?.Scheduled || 0,
        monthToDate: interviewMonthResult[0]?.Scheduled || 0,
      },
      waitingList: {
        today: interviewTodayResult[0]?.WaitingList || 0,
        monthToDate: interviewMonthResult[0]?.WaitingList || 0,
      },
      selectedAppointed: {
        today: interviewTodayResult[0]?.SelectedAppointed || 0,
        monthToDate: interviewMonthResult[0]?.SelectedAppointed || 0,
      },
      notSelected: {
        today: interviewTodayResult[0]?.NotSelected || 0,
        monthToDate: interviewMonthResult[0]?.NotSelected || 0,
      },
    };

    return successResponse(res, "Dashboard report fetched successfully", data);
  } catch (error) {
    console.error("Error fetching dashboard report:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

// CAMPAIGN WISE SOURCE COUNT REPORT
const getCampaignWiseSourceReport = async (req, res) => {
  try {
    const { CampaignId, StartDate, EndDate } = req.query;

    if (!StartDate || !EndDate) {
      return errorResponse(
        res,
        "StartDate and EndDate are required",
        400
      );
    }

    // let whereConditions = [
    //   `CAST(cp.CreatedDate AS DATE) BETWEEN :StartDate AND :EndDate`
    // ];
    let whereConditions = [
      `CAST(cp.CreatedDate AS DATE) BETWEEN :StartDate AND :EndDate`,
      `ip.CampaignName <> 'Direct Candidate'`
    ];
 
    if (CampaignId) {
      whereConditions.push(`cp.CampaignId = :CampaignId`);
    }

    const whereClause = `WHERE ${whereConditions.join(" AND ")}`;

    const rows = await sequelize.query(
      `
      SELECT
          cp.CampaignId,
          COALESCE(ip.CampaignName, 'Campaign') AS CampaignName,

          COUNT(DISTINCT CASE
              WHEN cp.Source = 'registration'
              THEN cp.CandidateId
          END) AS RegistrationCount,

          COUNT(DISTINCT CASE
              WHEN cp.Source = 'digital'
              THEN cp.CandidateId
          END) AS DigitalCount,

          COUNT(DISTINCT CASE
              WHEN cp.Source = 'Campaign Walk-in'
              THEN cp.CandidateId
          END) AS CampaignWalkingCount,

          COUNT(DISTINCT CASE
              WHEN cp.Source IN ('Direct Walkin', 'Direct Walking')
              THEN cp.CandidateId
          END) AS DirectWalkinCount

      FROM Ems_002_CandidateProfile cp

      LEFT JOIN Emp_003_Interview_Plan ip
          ON cp.CampaignId = ip.CampaignId

      ${whereClause}

      GROUP BY
          cp.CampaignId,
          ip.CampaignName

      ORDER BY
          ip.CampaignName
      `,
      {
        replacements: {
          StartDate,
          EndDate,
          ...(CampaignId && { CampaignId }),
        },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return successResponse(
      res,
      "Campaign wise source report fetched successfully",
      rows
    );
  } catch (error) {
    console.error("Error fetching campaign wise source report:", error);

    return errorResponse(
      res,
      error.message || "Server Error",
      500
    );
  }
};

// DIRECT WALKIN COUNT REPORT
const getDirectWalkinReport = async (req, res) => {
  try {
    const { CampaignId, StartDate, EndDate } = req.query;

    if (!StartDate || !EndDate) {
      return errorResponse(
        res,
        "StartDate and EndDate are required",
        400
      );
    }

    let whereConditions = [
      `cp.Source IN ('Direct Walk-In','Direct Walk-in', 'Direct Walking')`,
      `CAST(cp.CreatedDate AS DATE) BETWEEN :StartDate AND :EndDate`
    ];

    if (CampaignId) {
      whereConditions.push(`cp.CampaignId = :CampaignId`);
    }

    const whereClause = `WHERE ${whereConditions.join(" AND ")}`;

    const rows = await sequelize.query(
      `
      SELECT
          COUNT(DISTINCT cp.CandidateId) AS "Direct Walk_In"
      FROM Ems_002_CandidateProfile cp
      ${whereClause}
      `,
      {
        replacements: {
          StartDate,
          EndDate,
          ...(CampaignId && { CampaignId }),
        },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return successResponse(
      res,
      "Direct Walkin report fetched successfully",
      rows[0]
    );
  } catch (error) {
    return errorResponse(res, error.message || "Server Error", 500);
  }
};










const getCampaignSummarycount = async (req, res) => {
  try {

    const { reportDate } = req.query;

    if (!reportDate) {
      return errorResponse(
        res,
        "reportDate is required"
      );
    }

    const result = await sequelize.query(
      `
      SELECT 
          CONVERT(DATE, CP.CreatedDate) AS ReportDate,

          COUNT(DISTINCT CP.CandidateId) AS TotalRegistered,

          COUNT(DISTINCT CASE 
              WHEN ISCH.Status = 'Scheduled' 
              THEN ISCH.CandidateId 
          END) AS InterviewScheduled,

          COUNT(DISTINCT CASE 
              WHEN ISCH.Status = 'Selected - Appointed' 
              THEN ISCH.CandidateId 
          END) AS Appointed

      FROM Ems_002_CandidateProfile CP

      LEFT JOIN Ems_006_InterviewSchedule ISCH
          ON CP.CandidateId = ISCH.CandidateId

      WHERE CONVERT(DATE, CP.CreatedDate) = :reportDate

      GROUP BY CONVERT(DATE, CP.CreatedDate)
      `,
      {
        replacements: { reportDate },
        type: sequelize.QueryTypes.SELECT,
      }
    );

    return successResponse(
      res,
      "Campaign summary count fetched successfully",
      result[0] || {
        ReportDate: reportDate,
        TotalRegistered: 0,
        InterviewScheduled: 0,
        Appointed: 0,
      }
    );

  } catch (error) {

    console.error("Error fetching campaign summary count:", error);

    return errorResponse(
      res,
      "Internal server error",
      error.message
    );

  }
};
const sendWhatsAppSummary = async (req, res) => {
  try {
    const { phone, date, summary } = req.body;

    // Validation
    if (!phone || !date || !summary) {
      return res.status(400).json({
        error: "Missing required fields: phone, date, summary",
      });
    }

    const phoneDigits = phone.replace(/\D/g, "");

    if (phoneDigits.length !== 10) {
      return res.status(400).json({
        error: "Phone number must be exactly 10 digits",
      });
    }

    const accessToken = process.env.WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

    if (!accessToken || !phoneNumberId) {
      console.error("WhatsApp credentials missing in environment");

      return res.status(500).json({
        error: "Server configuration error",
      });
    }

    // India country code
    const finalPhone = `91${phoneDigits}`;

    // Template parameters
    const parameters = [
      {
        type: "text",
        text: summary.ReportDate || date || "-",
      },
      {
        type: "text",
        text: String(summary.TotalRegistered || 0),
      },
      {
        type: "text",
        text: String(summary.InterviewScheduled || 0),
      },
      {
        type: "text",
        text: String(summary.Appointed || 0),
      },
    ];

    // WhatsApp API request
    const response = await axios.post(
      `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
      {
        messaging_product: "whatsapp",
        to: finalPhone,
        type: "template",
        template: {
          name: "candidate_summary",
          language: {
            code: "en",
          },
          components: [
            {
              type: "body",
              parameters,
            },
          ],
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    console.log("WhatsApp sent:", response.data);

    return res.status(200).json({
      success: true,
      message: "WhatsApp summary sent successfully",
      messageId: response.data?.messages?.[0]?.id,
    });
  } catch (error) {
    console.error(
      "WhatsApp send error:",
      error?.response?.data || error.message
    );

    return res.status(500).json({
      error:
        error?.response?.data?.error?.message ||
        "Failed to send WhatsApp message",
    });
  }
};

module.exports = {
  getCampaignWiseSummaryReport,
  getInterviewLevelWiseReport,
  getInterviewStatusWiseReport,
  getCampaignSummarycount,
  getDirectWalkinReport,
  sendWhatsAppSummary,
  getCampaignWiseSourceReport,
};