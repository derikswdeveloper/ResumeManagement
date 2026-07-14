const sequelize = require("../../../config/db");
const { successResponse, errorResponse } = require("../../../helper/helper");
const EmployeeBasic = require("../../../models/employee_Basic_model");
const EmployeeLanguage = require("../../../models/EmployeeLanguage");
const EmployeeRelationship = require("../../../models/Employee_Relationship"); 
const { Sequelize,QueryTypes } = require("sequelize");




// // ---------- Helper functions ----------
// const safeString = (value, maxLen) => {
//   if (!value || typeof value !== "string") return null;
//   const trimmed = value.trim();
//   if (trimmed === "") return null;
//   return trimmed.length > maxLen ? trimmed.substring(0, maxLen) : trimmed;
// };

// const calculateAge = (dob) => {
//   if (!dob) return null;
//   const birthDate = new Date(dob);
//   const today = new Date();
//   let age = today.getFullYear() - birthDate.getFullYear();
//   const monthDiff = today.getMonth() - birthDate.getMonth();
//   if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
//   return age;
// };

// const toIntBool = (val) => {
//   if (val === undefined || val === null) return 0;
//   if (typeof val === "boolean") return val ? 1 : 0;
//   const num = Number(val);
//   return isNaN(num) ? 0 : (num ? 1 : 0);
// };

// // Generate Employee ID (string) from HR_114_EmployeeIDPrefix
// const generateEmployeeId = async (division, unit, transaction) => {
//   const prefixRow = await sequelize.query(
//     `SELECT TOP 1 Prefix, Lastno FROM HR_114_EmployeeIDPrefix 
//      WHERE Division = :division OR Unit = :unit
//      ORDER BY CASE WHEN Division = :division THEN 0 ELSE 1 END`,
//     {
//       replacements: { division, unit },
//       type: QueryTypes.SELECT,
//       transaction,
//     }
//   );
//   if (!prefixRow || prefixRow.length === 0) {
//     throw new Error(`No prefix configured for division: ${division} or unit: ${unit}`);
//   }
//   const { Prefix, Lastno } = prefixRow[0];
//   const newLastNo = Lastno + 1;
//   const paddedNumber = String(newLastNo).padStart(4, "0");
//   const employeeId = `${Prefix}${paddedNumber}`;
//   await sequelize.query(
//     `UPDATE HR_114_EmployeeIDPrefix SET Lastno = :newLastNo WHERE Prefix = :prefix`,
//     { replacements: { newLastNo, prefix: Prefix }, transaction }
//   );
//   return employeeId;
// };

// // Insert family members – uses numeric Employeemasterid
// const insertFamilyMembers = async (employeemasterid, familyMembers, transaction) => {
//   if (!familyMembers || !familyMembers.length) return;
//   for (const member of familyMembers) {
//     const sql = `
//       INSERT INTO Com_17_Employee_Relationship 
//       (RelationName, DOB, Relationship, Employeeid, Createdate)
//       VALUES (:relationName, :dob, :relationship, :employeemasterid, GETDATE())
//     `;
//     await sequelize.query(sql, {
//       replacements: {
//         relationName: safeString(member.RelationName || member.Name, 50),
//         dob: member.DOB || member.Dob || null,
//         relationship: safeString(member.Relationship, 20),
//         employeemasterid,
//       },
//       transaction,
//     });
//   }
// };

// // Insert languages – uses numeric Employeemasterid
// const insertLanguages = async (employeemasterid, languages, transaction, createUser) => {
//   if (!languages || !languages.length) return;
//   for (const lang of languages) {
//     const sql = `
//       INSERT INTO Com_18_Employee_Language 
//       (Language, S, R, W, EmployeeId, createdate, createuser)
//       VALUES (:language, :s, :r, :w, :employeemasterid, GETDATE(), :createUser)
//     `;
//     await sequelize.query(sql, {
//       replacements: {
//         language: safeString(lang.Language, 100),
//         s: toIntBool(lang.S),
//         r: toIntBool(lang.R),
//         w: toIntBool(lang.W),
//         employeemasterid,
//         createUser,
//       },
//       transaction,
//     });
//   }
// };

// // ---------- Main controller ----------
// const createEmployee = async (req, res) => {
//   let transaction;
//   try {
//     transaction = await sequelize.transaction();

//     const {
//       EmployeeName, PhoneNo, Aadhar, Pan, FatherName,
//       DateOfBirth, Gender, PermanentAddress,
//       Pincode, City, District,
//       Nationality, Religion, MaritalStatus, MarriageDate,
//       Email, BloodGroup, FoodPreference,
//       DrivingLicense, PassportNo,
//       Division, BusinessUnit, Unit, Location, Shift,
//       Designation, Department, Category, Subcategory, ExcessMark,
//       FamilyMembers, Languages
//     } = req.body;

//     if (!EmployeeName || !PhoneNo) {
//       if (transaction && !transaction.finished) await transaction.rollback();
//       return errorResponse(res, "EmployeeName and PhoneNo are required", 400);
//     }

//     // Generate string EmployeeID
//     const employeeId = await generateEmployeeId(Division, Unit, transaction);
//     const age = calculateAge(DateOfBirth);
//     const createUser = req.user?.username || "SYSTEM";

//     // Prepare values
//     const safe = (val, max) => safeString(val, max);
//     const name        = safe(EmployeeName, 150);
//     const phone       = safe(PhoneNo, 10);
//     const mobile      = safe(PhoneNo, 50);
//     const email       = safe(Email, 50);
//     const aadhar      = safe(Aadhar, 50);
//     const pan         = safe(Pan, 50);
//     const father      = safe(FatherName, 50);
//     const address     = PermanentAddress ? PermanentAddress.trim() : null;
//     const pincode     = safe(Pincode, 50);
//     const city        = safe(City, 50);
//     const district    = safe(District, 50);
//     const nationality = safe(Nationality, 50) || "Indian";
//     const religion    = safe(Religion, 50);
//     const maritalStat = safe(MaritalStatus, 50);
//     const blood       = safe(BloodGroup, 4);
//     const food        = safe(FoodPreference, 50);
//     const license     = safe(DrivingLicense, 30);
//     const passport    = safe(PassportNo, 35);
//     const division    = safe(Division, 100);
//     const businessUnit= safe(BusinessUnit, 150);
//     const unit        = safe(Unit, 150);
//     const location    = safe(Location, 50);
//     const shift       = safe(Shift, 20);
//     const designation = safe(Designation, 50);
//     const department  = safe(Department, 50);
//     const category    = safe(Category, 50);
//     const subcategory = safe(Subcategory, 50);
//     const excess      = ExcessMark ? 1 : 0;

//     // Insert into Com_16_Employee_Basic
//     const insertBasicSQL = `
//       INSERT INTO Com_16_Employee_Basic (
//         EmployeeID, Name, Phone, Mobile, EmailID, Gender, DOB, Age,
//         AddharNo, PAN, RelationName, Address, Pincode, City, District,
//         Nationality, Religion, MaritalStatus, marriagedate, BloodGroup, Food,
//         DivingLicenseNo, Passport,
//         Division, Business_unit, Unit, Location, Shift,
//         Designation, Department, Category, subcategory, Excess,
//         status, createdate, Createuser
//       ) VALUES (
//         :employeeId, :name, :phone, :mobile, :email, :gender, :dob, :age,
//         :aadhar, :pan, :father, :address, :pincode, :city, :district,
//         :nationality, :religion, :maritalStatus, :marriageDate, :blood, :food,
//         :license, :passport,
//         :division, :businessUnit, :unit, :location, :shift,
//         :designation, :department, :category, :subcategory, :excess,
//         :status, GETDATE(), :createUser
//       );
//       SELECT SCOPE_IDENTITY() AS Employeemasterid;
//     `;

//     // Execute and get the new numeric ID
//     const insertResult = await sequelize.query(insertBasicSQL, {
//       replacements: {
//         employeeId, name, phone, mobile, email,
//         gender: safe(Gender, 7),
//         dob: DateOfBirth || null,
//         age, aadhar, pan, father, address, pincode, city, district,
//         nationality, religion, maritalStatus: maritalStat,
//         marriageDate: MarriageDate || null,
//         blood, food, license, passport,
//         division, businessUnit, unit, location, shift,
//         designation, department, category, subcategory,
//         excess,
//         status: null,
//         createUser,
//       },
//       type: QueryTypes.SELECT,  // because we have SELECT SCOPE_IDENTITY()
//       transaction,
//     });

//     const employeemasterid = insertResult[0]?.Employeemasterid;
//     if (!employeemasterid) {
//       throw new Error("Failed to retrieve Employeemasterid after insert");
//     }

//     // Insert family members (if any)
//     await insertFamilyMembers(employeemasterid, FamilyMembers, transaction);
//     // Insert languages (if any)
//     await insertLanguages(employeemasterid, Languages, transaction, createUser);

//     await transaction.commit();
//     return successResponse(res, "Employee created successfully", {
//       employeeId,      // string ID (e.g., "DG04590")
//       employeemasterid // numeric primary key
//     });
//   } catch (error) {
//     // Only rollback if transaction exists and is not finished
//     if (transaction && !transaction.finished) {
//       try {
//         await transaction.rollback();
//       } catch (rollbackErr) {
//         console.error("Rollback failed:", rollbackErr);
//       }
//     }
//     console.error("Create employee error:", error);
//     let msg = error.message;
//     if (error.original?.message) msg = error.original.message;
//     if (error.parent?.message) msg = error.parent.message;
//     return errorResponse(res, msg, 500);
//   }
// };







// ---------- Helper functions ----------
const safeString = (value, maxLen) => {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed === "") return null;
  return trimmed.length > maxLen ? trimmed.substring(0, maxLen) : trimmed;
};

const calculateAge = (dob) => {
  if (!dob) return null;
  const birthDate = new Date(dob);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) age--;
  return age;
};

const toIntBool = (val) => {
  if (val === undefined || val === null) return 0;
  if (typeof val === "boolean") return val ? 1 : 0;
  const num = Number(val);
  return isNaN(num) ? 0 : (num ? 1 : 0);
};

// Generate Employee ID (string) from HR_114_EmployeeIDPrefix
const generateEmployeeId = async (division, unit, transaction) => {
  const prefixRow = await sequelize.query(
    `SELECT TOP 1 Prefix, Lastno FROM HR_114_EmployeeIDPrefix 
     WHERE Division = :division OR Unit = :unit
     ORDER BY CASE WHEN Division = :division THEN 0 ELSE 1 END`,
    {
      replacements: { division, unit },
      type: QueryTypes.SELECT,
      transaction,
    }
  );
  if (!prefixRow || prefixRow.length === 0) {
    throw new Error(`No prefix configured for division: ${division} or unit: ${unit}`);
  }
  const { Prefix, Lastno } = prefixRow[0];
  const newLastNo = Lastno + 1;
  const paddedNumber = String(newLastNo).padStart(4, "0");
  const employeeId = `${Prefix}${paddedNumber}`;
  await sequelize.query(
    `UPDATE HR_114_EmployeeIDPrefix SET Lastno = :newLastNo WHERE Prefix = :prefix`,
    { replacements: { newLastNo, prefix: Prefix }, transaction }
  );
  return employeeId;
};

// Insert family members – uses numeric Employeemasterid
// const insertFamilyMembers = async (employeemasterid, familyMembers, transaction) => {
//   if (!familyMembers || !familyMembers.length) return;
//   for (const member of familyMembers) {
//     const sql = `
//       INSERT INTO Com_17_Employee_Relationship 
//       (RelationName, DOB, Relationship, Employeeid, Createdate)
//       VALUES (:relationName, :dob, :relationship, :employeemasterid, GETDATE())
//     `;
//     await sequelize.query(sql, {
//       replacements: {
//         relationName: safeString(member.RelationName || member.Name, 50),
//         dob: member.DOB || member.Dob || null,
//         relationship: safeString(member.Relationship, 20),
//         employeemasterid,
//       },
//       transaction,
//     });
//   }
// };
// Insert family members – manually generate rowid
const insertFamilyMembers = async (employeemasterid, familyMembers, transaction) => {
  if (!familyMembers || !familyMembers.length) return;

  for (const member of familyMembers) {
    const sql = `
      INSERT INTO Com_17_Employee_Relationship 
      (RelationName, DOB, Relationship, Employeeid, Createdate)
      VALUES (:relationName, :dob, :relationship, :employeemasterid, GETDATE())
    `;
    await sequelize.query(sql, {
      replacements: {
        relationName: safeString(member.RelationName || member.Name, 50),
        dob: member.DOB || member.Dob || null,
        relationship: safeString(member.Relationship, 20),
        employeemasterid,
      },
      transaction,
    });
  }
};


// Insert languages – uses numeric Employeemasterid
const insertLanguages = async (employeemasterid, languages, transaction, createUser) => {
  if (!languages || !languages.length) return;
  for (const lang of languages) {
    const sql = `
      INSERT INTO Com_18_Employee_Language 
      (Language, S, R, W, EmployeeId, createdate, createuser)
      VALUES (:language, :s, :r, :w, :employeemasterid, GETDATE(), :createUser)
    `;
    await sequelize.query(sql, {
      replacements: {
        language: safeString(lang.Language, 100),
        s: toIntBool(lang.S),
        r: toIntBool(lang.R),
        w: toIntBool(lang.W),
        employeemasterid,
        createUser,
      },
      transaction,
    });
  }
};

// ---------- Main controller ----------
const createEmployee = async (req, res) => {
  let transaction;
  try {
    transaction = await sequelize.transaction();

    // Destructure both the direct fields and the nested frontend structures
    const {
      EmployeeName, PhoneNo, Aadhar, Pan, FatherName,
      DateOfBirth, Gender, PermanentAddress,
      Pincode, City, District,
      Nationality, Religion, MaritalStatus, MarriageDate,
      Email, BloodGroup, FoodPreference,
      DrivingLicense, PassportNo,
      Division, BusinessUnit, Unit, Location, Shift,
      Designation, Department, Category, Subcategory, ExcessMark,
      // Frontend sends these:
      FamilyDetails,      // array of { relation, name, dob }
      CommunicationSkills // object: { Tamil: {speak,read,write}, ... }
    } = req.body;

    // ──────────────────────────────────────────────────────────────
    // 1. Transform FamilyDetails → FamilyMembers (backend format)
    const FamilyMembers = Array.isArray(FamilyDetails)
      ? FamilyDetails.filter(m => m.relation || m.name).map(m => ({
          RelationName: m.name,
          Relationship: m.relation,
          DOB: m.dob || null
        }))
      : [];

    // 2. Transform CommunicationSkills → Languages (backend format)
    const Languages = [];
    if (CommunicationSkills && typeof CommunicationSkills === 'object') {
      for (const [lang, skills] of Object.entries(CommunicationSkills)) {
        if (lang === 'Others') {
          // "Others" has a custom label – use that as language name
          const otherLang = skills.label?.trim();
          if (otherLang) {
            Languages.push({
              Language: otherLang,
              S: skills.speak ? 1 : 0,
              R: skills.read ? 1 : 0,
              W: skills.write ? 1 : 0
            });
          }
        } else {
          // Standard languages: Tamil, English, Malayalam, Hindi
          Languages.push({
            Language: lang,
            S: skills.speak ? 1 : 0,
            R: skills.read ? 1 : 0,
            W: skills.write ? 1 : 0
          });
        }
      }
    }
    // ──────────────────────────────────────────────────────────────

    if (!EmployeeName || !PhoneNo) {
      if (transaction && !transaction.finished) await transaction.rollback();
      return errorResponse(res, "EmployeeName and PhoneNo are required", 400);
    }

    // Generate string EmployeeID
    const employeeId = await generateEmployeeId(Division, Unit, transaction);
    const age = calculateAge(DateOfBirth);
    const createUser = req.user?.username || "SYSTEM";

    // Prepare values (safe strings etc.)
    const safe = (val, max) => safeString(val, max);
    const name        = safe(EmployeeName, 150);
    const phone       = safe(PhoneNo, 10);
    const mobile      = safe(PhoneNo, 50);
    const email       = safe(Email, 50);
    const aadhar      = safe(Aadhar, 50);
    const pan         = safe(Pan, 50);
    const father      = safe(FatherName, 50);
    const address     = PermanentAddress ? PermanentAddress.trim() : null;
    const pincode     = safe(Pincode, 50);
    const city        = safe(City, 50);
    const district    = safe(District, 50);
    const nationality = safe(Nationality, 50) || "Indian";
    const religion    = safe(Religion, 50);
    const maritalStat = safe(MaritalStatus, 50);
    const blood       = safe(BloodGroup, 4);
    const food        = safe(FoodPreference, 50);
    const license     = safe(DrivingLicense, 30);
    const passport    = safe(PassportNo, 35);
    const division    = safe(Division, 100);
    const businessUnit= safe(BusinessUnit, 150);
    const unit        = safe(Unit, 150);
    const location    = safe(Location, 50);
    const shift       = safe(Shift, 20);
    const designation = safe(Designation, 50);
    const department  = safe(Department, 50);
    const category    = safe(Category, 50);
    const subcategory = safe(Subcategory, 50);
    const excess      = ExcessMark ? 1 : 0;

    // Insert into Com_16_Employee_Basic
    const insertBasicSQL = `
      INSERT INTO Com_16_Employee_Basic (
        EmployeeID, Name, Phone, Mobile, EmailID, Gender, DOB, Age,
        AddharNo, PAN, RelationName, Address, Pincode, City, District,
        Nationality, Religion, MaritalStatus, marriagedate, BloodGroup, Food,
        DivingLicenseNo, Passport,
        Division, Business_unit, Unit, Location, Shift,
        Designation, Department, Category, subcategory, Excess,
        status, createdate, Createuser
      ) VALUES (
        :employeeId, :name, :phone, :mobile, :email, :gender, :dob, :age,
        :aadhar, :pan, :father, :address, :pincode, :city, :district,
        :nationality, :religion, :maritalStatus, :marriageDate, :blood, :food,
        :license, :passport,
        :division, :businessUnit, :unit, :location, :shift,
        :designation, :department, :category, :subcategory, :excess,
        :status, GETDATE(), :createUser
      );
      SELECT SCOPE_IDENTITY() AS Employeemasterid;
    `;

    const insertResult = await sequelize.query(insertBasicSQL, {
      replacements: {
        employeeId, name, phone, mobile, email,
        gender: safe(Gender, 7),
        dob: DateOfBirth || null,
        age, aadhar, pan, father, address, pincode, city, district,
        nationality, religion, maritalStatus: maritalStat,
        marriageDate: MarriageDate || null,
        blood, food, license, passport,
        division, businessUnit, unit, location, shift,
        designation, department, category, subcategory,
        excess,
        status: null,
        createUser,
      },
      type: QueryTypes.SELECT,
      transaction,
    });

    const employeemasterid = insertResult[0]?.Employeemasterid;
    if (!employeemasterid) {
      throw new Error("Failed to retrieve Employeemasterid after insert");
    }

    // Insert family members (transformed)
    await insertFamilyMembers(employeemasterid, FamilyMembers, transaction);
    // Insert languages (transformed)
    await insertLanguages(employeemasterid, Languages, transaction, createUser);

    await transaction.commit();
    return successResponse(res, "Employee created successfully", {
      employeeId,
      employeemasterid
    });
  } catch (error) {
    if (transaction && !transaction.finished) {
      try {
        await transaction.rollback();
      } catch (rollbackErr) {
        console.error("Rollback failed:", rollbackErr);
      }
    }
    console.error("Create employee error:", error);
    let msg = error.message;
    if (error.original?.message) msg = error.original.message;
    if (error.parent?.message) msg = error.parent.message;
    return errorResponse(res, msg, 500);
  }
};







// Update official details (role, reporting, DOJ, grade, etc.)

const updateOfficialDetails = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { empId } = req.params;
    const {
      role, reportTo1, reportTo2, doj, payUnit, grade, referredBy
    } = req.body;

    if (!empId) {
      await transaction.rollback();
      return errorResponse(res, "Employee ID is required", 400);
    }

    // Update Com_16_Employee_Basic
    const updateQuery = `
      UPDATE Com_16_Employee_Basic
      SET Role = :role,
          Report_To = :reportTo1,
          Budget_Assign_to = :reportTo2,
          JoiningDate = :doj,
          PayUnit = :payUnit,
          Grade = :grade,
          ReferredBy = :referredBy,
          Modifydate = GETDATE(),
          modifyuser = :modifyUser
      WHERE EmployeeID = :empId
    `;

    const result = await sequelize.query(updateQuery, {
      replacements: {
        empId,
        role: role || null,
        reportTo1: reportTo1 || null,
        reportTo2: reportTo2 || null,
        doj: doj || null,
        payUnit: payUnit || null,
        grade: grade || null,
        referredBy: referredBy || null,
        modifyUser: req.user?.username || "SYSTEM",
      },
      transaction,
    });

    if (result[0] === 0) {
      await transaction.rollback();
      return errorResponse(res, "Employee not found", 404);
    }

    await transaction.commit();
    return successResponse(res, "Official details updated successfully");
  } catch (error) {
    await transaction.rollback();
    console.error("Update official error:", error);
    return errorResponse(res, error.message || "Internal server error", 500);
  }
};

// Update salary & bank details

const updateSalaryDetails = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { empId } = req.params;
    const {
      basicSalary, hra, allowance, totalSalary,
      bankName, accountNo, ifscCode,
      pfUanNo, esicNo, pfEsiNominee, dispensaryLocation
    } = req.body;

    if (!empId) {
      await transaction.rollback();
      return errorResponse(res, "Employee ID is required", 400);
    }

    // Update basic table with salary fields (add columns if missing)
    const updateQuery = `
      UPDATE Com_16_Employee_Basic
      SET BasicSalary = :basicSalary,
          HRA = :hra,
          Allowance = :allowance,
          TotalSalary = :totalSalary,
          BankName = :bankName,
          AccountNo = :accountNo,
          IFSC = :ifscCode,
          PF_UAN = :pfUanNo,
          ESIC_No = :esicNo,
          PFESINominee = :pfEsiNominee,
          DispensaryLocation = :dispensaryLocation,
          Modifydate = GETDATE(),
          modifyuser = :modifyUser
      WHERE EmployeeID = :empId
    `;

    const result = await sequelize.query(updateQuery, {
      replacements: {
        empId,
        basicSalary: basicSalary || null,
        hra: hra || null,
        allowance: allowance || null,
        totalSalary: totalSalary || null,
        bankName: bankName || null,
        accountNo: accountNo || null,
        ifscCode: ifscCode || null,
        pfUanNo: pfUanNo || null,
        esicNo: esicNo || null,
        pfEsiNominee: pfEsiNominee || null,
        dispensaryLocation: dispensaryLocation || null,
        modifyUser: req.user?.username || "SYSTEM",
      },
      transaction,
    });

    if (result[0] === 0) {
      await transaction.rollback();
      return errorResponse(res, "Employee not found", 404);
    }

    await transaction.commit();
    return successResponse(res, "Salary details updated successfully");
  } catch (error) {
    await transaction.rollback();
    console.error("Update salary error:", error);
    return errorResponse(res, error.message || "Internal server error", 500);
  }
};

module.exports = {
  createEmployee,
  updateOfficialDetails,
  updateSalaryDetails,
};