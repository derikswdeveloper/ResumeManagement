const XLSX = require("xlsx");
const multer = require("multer");
const { Op, Sequelize } = require("sequelize");
const sequelize = require("../../../config/db.js");
const CandidateProfile = require("../../../models/Ems_0002_CandidateProfile.js");
const { successResponse, errorResponse } = require("../../../helper/helper.js");

// ==================== MULTER SETUP ====================
const storage = multer.memoryStorage();
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
});

// ==================== HELPER FUNCTIONS ====================
const normalize = (str) =>
  str?.toString().trim().toLowerCase().replace(/\s+/g, " ");

const headerMap = {
  "campaignid": "CampaignId",
  "phoneno": "PhoneNo",
  "candidatename": "CandidateName",
  "emailid": "EmailId",
  "designation": "Designation",
  "totalyearsofexperience": "TotalYearsOfExperience",
  "relevantyearsofexperience": "RelevantYearsOfExperience",
  "currentcompany": "CurrentCompany",
  "currentlocation": "CurrentLocation",
  "preferredjoblocation": "PreferredJobLocation",
  "noticeperiod": "NoticePeriod",
  "currentsalary": "CurrentSalary",
  "expectedsalary": "ExpectedSalary",
  "district": "District",
  "status": "Status",
  "resume": "Resume",
  "createddate": "CreatedDate",
  "gender": "Gender",
  "department": "Department",
};

const parseDecimal = (val) => {
  if (val === undefined || val === null || val === "") return null;
  if (typeof val === "string") {
    const cleaned = val.replace(/,/g, "").trim();
    if (cleaned.toUpperCase() === "NULL") return null;
    const num = parseFloat(cleaned);
    return isNaN(num) ? null : num;
  }
  const num = parseFloat(val);
  return isNaN(num) ? null : num;
};

const formatSqlDate = (date) => {
  if (!date) return null;
  if (date instanceof Date && !isNaN(date.getTime())) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
  return null;
};

const parseDate = (val) => {
  if (!val) return null;
  if (val instanceof Date && !isNaN(val.getTime())) return val;
  if (typeof val === "string") {
    const str = val.trim();
    const dmy = str.match(/^(\d{2})[-/](\d{2})[-/](\d{4})/);
    if (dmy) {
      const [, day, month, year] = dmy;
      const d = new Date(`${year}-${month}-${day}T00:00:00`);
      return isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(str);
    return isNaN(d.getTime()) ? null : d;
  }
  if (typeof val === "number") {
    const excelEpoch = new Date(1899, 11, 30);
    const d = new Date(excelEpoch.getTime() + val * 86400000);
    return isNaN(d.getTime()) ? null : d;
  }
  return null;
};

// ==================== MIDDLEWARE ====================
const acceptAnyFile = (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) return next(err);
    if (req.files && req.files.length > 0) {
      req.file = req.files[0];
    }
    next();
  });
};

// ==================== IMPORT CONTROLLER ====================
const importExcelCandidates = async (req, res) => {
  try {
    if (!req.file) {
      return errorResponse(res, "Excel file is required", 400);
    }

    const workbook = XLSX.read(req.file.buffer, { type: "buffer", cellDates: false });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(sheet, { defval: null, raw: false });

    if (!rows.length) {
      return errorResponse(res, "Excel file contains no data", 400);
    }

    const decimalFields = [
      "TotalYearsOfExperience",
      "RelevantYearsOfExperience",
      "CurrentSalary",
      "ExpectedSalary",
    ];

    const errors = [];
    const validData = [];
    const candidateKeys = [];

    for (let i = 0; i < rows.length; i++) {
      const row = rows[i];
      const rowErrors = {};
      const newRow = {};

      // Map headers
      Object.keys(row).forEach((key) => {
        const normalizedKey = normalize(key);
        if (headerMap[normalizedKey]) {
          let value = row[key];
          if (value === "" || value === undefined || value === null || value === "NULL") value = null;
          if (typeof value === "string") value = value.replace(/,/g, "").trim();
          newRow[headerMap[normalizedKey]] = value;
        }
      });

      // Required fields
      if (!newRow.CampaignId) rowErrors.CampaignId = "CampaignId is required";
      if (!newRow.PhoneNo) rowErrors.PhoneNo = "PhoneNo is required";
      if (!newRow.CandidateName) rowErrors.CandidateName = "CandidateName is required";

      // Decimal conversion
      decimalFields.forEach((field) => {
        let val = newRow[field];
        if (val === null || val === undefined || val === "") {
          newRow[field] = null;
        } else {
          const num = parseDecimal(val);
          if (num === null) {
            rowErrors[field] = "Invalid number";
          } else {
            newRow[field] = num;
          }
        }
      });

      // CreatedDate - always valid (default to GETDATE() if invalid)
      if (newRow.CreatedDate) {
        const d = parseDate(newRow.CreatedDate);
        newRow.CreatedDate = d ? formatSqlDate(d) : Sequelize.literal("GETDATE()");
      } else {
        newRow.CreatedDate = Sequelize.literal("GETDATE()");
      }

      if (!rowErrors.CampaignId && !rowErrors.PhoneNo) {
        candidateKeys.push({
          CampaignId: newRow.CampaignId,
          PhoneNo: newRow.PhoneNo,
        });
      }

      if (Object.keys(rowErrors).length) {
        errors.push({ row: i + 2, errors: rowErrors });
      } else {
        validData.push({
          ...newRow,
          Status: newRow.Status || "Active",
        });
      }
    }

    if (errors.length) {
      return errorResponse(res, "Validation failed", 400, errors);
    }

    if (validData.length === 0) {
      return errorResponse(res, "No valid data to import", 400);
    }

    // Batch duplicate check
    const existing = await CandidateProfile.findAll({
      attributes: ["CampaignId", "PhoneNo"],
      where: { [Op.or]: candidateKeys },
      raw: true,
    });

    if (existing.length) {
      const dupList = existing.map((rec) => `${rec.CampaignId} / ${rec.PhoneNo}`);
      return errorResponse(res, `Duplicate records found: ${dupList.join(", ")}`, 400);
    }

    // Bulk insert
    await CandidateProfile.bulkCreate(validData);

    return successResponse(
      res,
      { count: validData.length },
      "Candidates imported successfully ✅",
      200
    );
  } catch (error) {
    console.error("IMPORT ERROR:", error);
    return errorResponse(res, "Import failed", 500, error.message || "Unknown error");
  }
};

module.exports = { importExcelCandidates, upload, acceptAnyFile };