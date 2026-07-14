// Controller / ResumeManagement/EnrollmentController.js

const { QueryTypes, Sequelize,Op } = require('sequelize');
const sequelize = require("../../config/db.js");
const { successResponse, errorResponse } = require("../../helper/helper.js");
const PincodeMaster = require("../../models/Pincode_Master.js");
const CandidateProfile = require("../../models/Recruitment_Models/Ems_002_CandidateProfile.js");
const Company = require('../../models/company_model.js');


// const getLocationByPincode = async (req, res) => {
//   try {
//     const { pincode } = req.body;

//     // 🔹 Validation
//     if (!pincode) {
//       return errorResponse(res, "Pincode is required", 400);
//     }

//     // 🔹 Optional: 6-digit validation
//     if (!/^\d{6}$/.test(pincode)) {
//       return errorResponse(res, "Invalid pincode format", 400);
//     }

//     const data = await PincodeMaster.findOne({
//       where: { Pincode: pincode },
//       attributes: ["City", "DISTRICT", "State"],
//     });

//     if (!data) {
//       return errorResponse(res, "Pincode not found", 404);
//     }

//     return successResponse(res, "Location fetched successfully", data);

//   } catch (error) {
//     console.error("Error fetching pincode:", error);
//     return errorResponse(res, "Internal server error", 500);
//   }
// };

// Get Candidate Profile By Phone Number



// const getLocationByPincode = async (req, res) => {
//   try {
//     const { pincode } = req.params;

//     // 🔹 Validation
//     if (!pincode) {
//       return errorResponse(res, "Pincode is required", 400);
//     }

//     // 🔹 6-digit validation
//     if (!/^\d{6}$/.test(pincode)) {
//       return errorResponse(res, "Invalid pincode format", 400);
//     }

//     const data = await PincodeMaster.findOne({
//       where: { Pincode: pincode },
//       attributes: ["City", "DISTRICT", "State"],
//     });

//     if (!data) {
//       return errorResponse(res, "Pincode not found", 404);
//     }

//     return successResponse(res, "Location fetched successfully", data);

//   } catch (error) {
//     console.error("Error fetching pincode:", error);
//     return errorResponse(res, "Internal server error", 500);
//   }
// };

// const getAllPincodes = async (req, res) => {
//   try {

//     const pincodes = await PincodeMaster.findAll({
//       attributes: [
//         [sequelize.fn("DISTINCT", sequelize.col("Pincode")), "Pincode"]
//       ],
//       order: [["Pincode", "ASC"]],
//     });

//     // 🔹 Return only distinct pincode list
//     const pincodeList = pincodes.map(
//       (item) => item.Pincode
//     );

//     return successResponse(
//       res,
//       "Pincodes fetched successfully.",
//       pincodeList
//     );

//   } catch (error) {
//     console.error("Error fetching pincodes:", error);

//     return errorResponse(
//       res,
//       "Server error: Unable to fetch pincodes.",
//       500
//     );
//   }
// };


const getAllPincodes = async (req, res) => {
  try {

    const { search = "" } = req.query;

    const pincodes = await PincodeMaster.findAll({
      attributes: [
        [sequelize.fn("DISTINCT", sequelize.col("Pincode")), "Pincode"]
      ],

      where: {
        Pincode: {
          [Op.like]: `${search}%`
        }
      },

      order: [["Pincode", "ASC"]],
      limit: 20
    });

    // 🔹 Return only pincode list
    const pincodeList = pincodes.map(
      (item) => item.Pincode
    );

    return successResponse(
      res,
      "Pincodes fetched successfully.",
      pincodeList
    );

  } catch (error) {
    console.error("Error fetching pincodes:", error);

    return errorResponse(
      res,
      "Server error: Unable to fetch pincodes.",
      500
    );
  }
};

const getLocationByPincode = async (req, res) => {
  try {
    const { pincode } = req.params;

    // 🔹 Validation
    if (!pincode) {
      return errorResponse(res, "Pincode is required", 400);
    }

    // 🔹 6-digit validation
    if (!/^\d{6}$/.test(pincode)) {
      return errorResponse(res, "Invalid pincode format", 400);
    }

    const data = await PincodeMaster.findAll({
      where: { Pincode: pincode },
      attributes: ["City", "DISTRICT", "State"],
    });

    if (!data || data.length === 0) {
      return errorResponse(res, "Pincode not found", 404);
    }

    // 🔹 City dropdown list
    const cityList = data.map((item) => ({
      City: item.City,
      DISTRICT: item.DISTRICT,
      State: item.State,
    }));

    return successResponse(
      res,
      "Locations fetched successfully",
      cityList
    );

  } catch (error) {
    console.error("Error fetching pincode:", error);
    return errorResponse(res, "Internal server error", 500);
  }
};

const ImageStatus = async (req, res) => {
  try {
    const { phone } = req.query;

    // 🔹 Validation
    if (!phone) {
      return errorResponse(res, "Phone number is required", 400);
    }

    const candidate = await CandidateProfile.findOne({
      where: { PhoneNo: phone },
      attributes: [
        "PhoneNo",
        "CandidateName",
        "Photo",
        "IsImageCaptured",
        "ImageCapturedDate",
      ],
    });

    if (!candidate) {
      return errorResponse(res, "Candidate not found", 404);
    }

    return successResponse(
      res,
      "Candidate details fetched successfully",
      candidate
    );

  } catch (error) {
    console.error("Error fetching candidate by phone:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};
const getBloodGroups = async (req, res) => {
  try {

    // 🔹 Manual blood group list
    const bloodGroups = [
      "A+",
      "A-",
      "B+",
      "B-",
      "AB+",
      "AB-",
      "O+",
      "O-"
    ];

    return successResponse(
      res,
      "Blood groups fetched successfully.",
      bloodGroups
    );

  } catch (error) {
    console.error("Error fetching blood groups:", error);

    return errorResponse(
      res,
      "Server error: Unable to fetch blood groups.",
      500
    );
  }
};






// GET /division
const getDivision = async (req, res) => {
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
// GET /brand
const getBrandsByDivision = async (req, res) => {
  try {
    const { division } = req.params;

    // 🔹 Validation
    if (!division) {
      return errorResponse(res, "Division parameter is required.", 400);
    }

    const query = `
      SELECT DISTINCT
        cm.BrandName
      FROM 
        Com_198_Business_Unit AS bu 
      JOIN
        Com_3_Company_Name_Master AS cm 
        ON bu.Unit = cm.Company_Name
      WHERE 
        cm.Divsion = :division
      ORDER BY
        cm.BrandName;
    `;

    const brands = await sequelize.query(query, {
      replacements: { division },
      type: QueryTypes.SELECT
    });

    const brandList = brands.map(item => item.BrandName);

    return successResponse(res, `Brands for division '${division}' fetched successfully.`, brandList);

  } catch (error) {
    console.error('Error fetching brands by division:', error);
    return errorResponse(res, 'Server error: Unable to fetch brands for division.', 500);
  }
};
//GET /Bussiness unit 
const getBusinessUnitsByBrand = async (req, res) => {
  try {

    const { brandName } = req.params;

    // 🔹 Validation
    if (!brandName) {

      return errorResponse(
        res,
        "Brand name is required.",
        400
      );
    }

    const query = `
      SELECT DISTINCT
          cm.BrandName,
          ua.Unit,
          bu.Business_unit
      FROM 
          Com_50_UnitAsign AS ua
      JOIN 
          Com_198_Business_Unit AS bu 
          ON ua.Unit = bu.Unit
      JOIN
          Com_3_Company_Name_Master AS cm 
          ON bu.Unit = cm.Company_Name
      JOIN 
          Com_16_Employee_Basic AS em 
          ON ua.Unit = em.Unit
      WHERE 
          cm.BrandName = :brandName
      ORDER BY
          bu.Business_unit;
    `;

    const results = await sequelize.query(query, {
      replacements: { brandName },
      type: QueryTypes.SELECT,
    });

    // 🔹 Return Business Unit + Unit
    const data = results.map((item) => ({
      Business_unit: item.Business_unit,
      Unit: item.Unit,
    }));

    return successResponse(
      res,
      "Business units fetched successfully.",
      data
    );

  } catch (error) {

    console.error(
      "Error fetching business units by brand:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch business units.",
      500
    );
  }
};
//GET /designation
// const getBunitDesignation = async (req, res) => {
//   try {
//     const { businessUnit } = req.params;

//     if (!businessUnit) {
//       return errorResponse(res, "Business unit is required.", 400);
//     }

//     const query = `

//                   SELECT 
//                       dp.Designation,
//                       dp.BUnit,
//                       dp.Rowid
//                   FROM [DerikDB].[dbo].[Hr_120_Designation_Plan] AS dp
//                   WHERE dp.BUnit = :businessUnit
//                   GROUP BY 
//                       dp.Designation,
//                       dp.BUnit,
//                       dp.Rowid
//                   ORDER BY dp.Rowid;

//     `;

//     const results = await sequelize.query(query, {
//       replacements: { businessUnit },
//       type: sequelize.QueryTypes.SELECT,
//     });

//     // Extract only designation values into array
//     const designations = results.map(r => r.Designation);

//     return successResponse(
//       res,
//       `Designations for business unit '${businessUnit}' fetched successfully.`,
//       designations
//     );
//   } catch (error) {
//     console.error("Error fetching designations by business unit:", error);
//     return errorResponse(res, "Server error: Unable to fetch designations.", 500);
//   }
// };
// GET /Categories
// const getDistinctCategories = async (req, res) => {
//   try {

//     const query = `
//       SELECT DISTINCT
//           Category
//       FROM 
//           HR_215_DesignationPlan
//       ORDER BY
//           Category;
//     `;

//     const results = await sequelize.query(query, {
//       type: QueryTypes.SELECT,
//     });

//     // 🔹 Return only category names
//     const categoryList = results.map((item) => item.Category);

//     return successResponse(
//       res,
//       "Categories fetched successfully.",
//       categoryList
//     );

//   } catch (error) {
//     console.error("Error fetching categories:", error);

//     return errorResponse(
//       res,
//       "Server error: Unable to fetch categories.",
//       500
//     );
//   }
// };
// GET /Sub-Categories
const getSubCategoriesByCategory = async (req, res) => {
  try {
    const { category } = req.params;

    // 🔹 Validation
    if (!category) {
      return errorResponse(res, "Category is required.", 400);
    }

    const query = `
      SELECT DISTINCT
          SubCategory
      FROM 
          HR_215_DesignationPlan
      WHERE 
          Category = :category
      ORDER BY
          SubCategory;
    `;

    const results = await sequelize.query(query, {
      replacements: { category },
      type: QueryTypes.SELECT,
    });

    // 🔹 Return only subcategory list
    const subCategoryList = results.map(
      (item) => item.SubCategory
    );

    return successResponse(
      res,
      "SubCategories fetched successfully.",
      subCategoryList
    );

  } catch (error) {
    console.error("Error fetching subcategories:", error);

    return errorResponse(
      res,
      "Server error: Unable to fetch subcategories.",
      500
    );
  }
};
// GET /Department 
// const getDepartments = async (req, res) => {

//   try {

//     const query = `
//       SELECT DISTINCT
//           Department
//       FROM 
//           Hr_120_Designation_Plan
//       ORDER BY
//           Department;
//     `;

//     const results = await sequelize.query(query, {
//       type: QueryTypes.SELECT,
//     });

//     // 🔹 Return only department list
//     const departmentList = results.map(
//       (item) => item.Department
//     );

//     return successResponse(
//       res,
//       "Departments fetched successfully.",
//       departmentList
//     );

//   } catch (error) {

//     console.error(
//       "Error fetching departments:",
//       error
//     );

//     return errorResponse(
//       res,
//       "Server error: Unable to fetch departments.",
//       500
//     );
//   }
// };
// GET /Location
const getLocationByCompanyName = async (req, res) => {

  try {

    const { companyName } = req.params;

    // 🔹 Validation
    if (!companyName) {

      return errorResponse(
        res,
        "Company name is required.",
        400
      );
    }

    const query = `
      SELECT DISTINCT
          Location
      FROM
          Com_3_Company_Name_Master
      WHERE
          Company_Name = :companyName
      ORDER BY
          Location;
    `;

    const results = await sequelize.query(query, {
      replacements: { companyName },
      type: QueryTypes.SELECT,
    });

    // 🔹 Return only location list
    const locationList = results.map(
      (item) => item.Location
    );

    return successResponse(
      res,
      "Locations fetched successfully.",
      locationList
    );

  } catch (error) {

    console.error(
      "Error fetching locations:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch locations.",
      500
    );
  }
};

// Reports
// const getVacancyByBusinessUnitAndDesignation = async (req, res) => {

//   try {

//     const { businessUnit, designation } = req.params;

//     // 🔹 Validation
//     if (!businessUnit || !designation) {

//       return errorResponse(
//         res,
//         "Business Unit and Designation are required.",
//         400
//       );
//     }

//     const query = `
//       ;WITH PlanData AS (

//           SELECT 
//               bu.Business_unit AS BusinessUnit,
//               cm.BrandName,
//               dp.Department,
//               dp.Category,
//               dp.SubCategory,
//               dp.Designation,
//               dp.Rowid,
//               SUM(dp.Plan1) AS TotalPlan

//           FROM Hr_120_Designation_Plan dp

//           JOIN Com_198_Business_Unit bu
//               ON dp.BUnit = bu.Business_unit

//           JOIN Com_3_Company_Name_Master cm
//               ON bu.Unit = cm.Company_Name

//           WHERE 
//               bu.Business_unit = :businessUnit
//               AND dp.Designation = :designation

//           GROUP BY 
//               bu.Business_unit,
//               cm.BrandName,
//               dp.Department,
//               dp.Category,
//               dp.SubCategory,
//               dp.Designation,
//               dp.Rowid
//       ),

//       ActualAgg AS (

//           SELECT 
//               em.BUnit AS BusinessUnit,
//               cm.BrandName,
//               em.Department,
//               em.Category,
//               em.SubCategory,
//               em.Designation,
//               em.EmployeeID,
//               em.Name AS EmployeeName,
//               em.SubText,
//               ISNULL(em.Excess,0) AS Excess

//           FROM Com_16_Employee_Basic em

//           JOIN Com_3_Company_Name_Master cm
//               ON em.Unit = cm.Company_Name

//           WHERE 
//               em.BUnit = :businessUnit
//               AND em.Designation = :designation
//               AND em.Status = 'Y'
//       ),

//       NonPlanEmployees AS (

//           SELECT 
//               em.BUnit AS BusinessUnit,
//               cm.BrandName,
//               em.Department,
//               em.Category,
//               em.SubCategory,
//               em.Designation,
//               em.EmployeeID,
//               em.Name AS EmployeeName,
//               em.SubText,
//               ISNULL(em.Excess,0) AS Excess

//           FROM Com_16_Employee_Basic em

//           JOIN Com_3_Company_Name_Master cm
//               ON em.Unit = cm.Company_Name

//           LEFT JOIN Hr_120_Designation_Plan dp  
//                  ON em.BUnit = dp.BUnit
//                 AND em.Department = dp.Department
//                 AND em.Designation = dp.Designation
//                 AND ISNULL(em.Category, 'N/A') =
//                     ISNULL(dp.Category, 'N/A')
//                 AND ISNULL(em.SubCategory, 'N/A') =
//                     ISNULL(dp.SubCategory, 'N/A')

//           WHERE 
//               em.Status = 'Y'
//               AND dp.BUnit IS NULL
//               AND ISNULL(em.Excess, 0) <> 0
//               AND em.BUnit = :businessUnit
//               AND em.Designation = :designation
//       ),

//       CombinedActual AS (

//           SELECT DISTINCT 
//               BusinessUnit,
//               BrandName,
//               Department,
//               Category,
//               SubCategory,
//               Designation,
//               EmployeeID,
//               EmployeeName,
//               SubText,
//               Excess

//           FROM (

//               SELECT * FROM ActualAgg

//               UNION ALL

//               SELECT * FROM NonPlanEmployees

//           ) x
//       ),

//       MainAgg AS (

//           SELECT 
//               COALESCE(p.BusinessUnit, a.BusinessUnit)
//                   AS BusinessUnit,

//               COALESCE(p.BrandName, a.BrandName)
//                   AS BrandName,

//               COALESCE(p.Department, a.Department)
//                   AS Department,

//               COALESCE(p.Category, a.Category)
//                   AS Category,

//               COALESCE(p.SubCategory, a.SubCategory)
//                   AS SubCategory,

//               COALESCE(p.Designation, a.Designation)
//                   AS Designation,

//               ISNULL(p.TotalPlan, 0) AS TotalPlan,

//               COUNT(DISTINCT a.EmployeeID) AS Actual,

//               ISNULL(p.TotalPlan, 0)
//               - COUNT(DISTINCT a.EmployeeID)
//                   AS TotalVacancy,

//               SUM(ISNULL(a.Excess, 0)) AS Excess,

//               MAX(p.Rowid) AS Rowid,

//               STRING_AGG(a.SubText, ', ')
//                   AS SubTexts

//           FROM PlanData p

//           FULL OUTER JOIN CombinedActual a

//               ON p.BusinessUnit = a.BusinessUnit
//              AND p.Department   = a.Department
//              AND p.Designation  = a.Designation
//              AND ISNULL(p.Category, 'N/A')
//                  = ISNULL(a.Category, 'N/A')
//              AND ISNULL(p.SubCategory, 'N/A')
//                  = ISNULL(a.SubCategory, 'N/A')

//           GROUP BY 
//               COALESCE(p.BusinessUnit, a.BusinessUnit),
//               COALESCE(p.BrandName, a.BrandName),
//               COALESCE(p.Department, a.Department),
//               COALESCE(p.Category, a.Category),
//               COALESCE(p.SubCategory, a.SubCategory),
//               COALESCE(p.Designation, a.Designation),
//               p.TotalPlan
//       )

//       SELECT 
//           m.BusinessUnit,
//           m.BrandName,
//           m.Department,
//           m.Category,
//           m.SubCategory,
//           m.Designation,
//           m.TotalPlan,
//           m.Actual,
//           m.Excess,
//           (m.Actual - m.Excess) AS Matched,
//           (m.TotalPlan - (m.Actual - m.Excess))
//               AS Vacancy,
//           m.SubTexts

//       FROM MainAgg m

//       WHERE
//           (m.TotalPlan - (m.Actual - m.Excess)) > 0

//       ORDER BY
//           m.BusinessUnit,
//           m.Rowid;
//     `;

//     const results = await sequelize.query(query, {

//       replacements: {
//         businessUnit,
//         designation
//       },

//       type: QueryTypes.SELECT,
//     });

//     return successResponse(
//       res,
//       "Vacancy details fetched successfully.",
//       results
//     );

//   } catch (error) {

//     console.error(
//       "Error fetching vacancy details:",
//       error
//     );

//     return errorResponse(
//       res,
//       "Server error: Unable to fetch vacancy details.",
//       500
//     );
//   }
// };

const getVacancyByBusinessUnitAndDesignation = async (
  req,
  res
) => {

  try {

    const {
      businessUnit,
      designation,
      category,
      subCategory
    } = req.body;

    // 🔹 Validation
    if (
      !businessUnit ||
      !designation ||
      !category ||
      !subCategory
    ) {

      return errorResponse(
        res,
        "Business Unit, Designation, Category and SubCategory are required.",
        400
      );
    }

    const query = `
      ;WITH PlanData AS (

          SELECT 
              bu.Business_unit AS BusinessUnit,
              cm.BrandName,
              dp.Department,
              dp.Category,
              dp.SubCategory,
              dp.Designation,
              dp.Rowid,
              SUM(dp.Plan1) AS TotalPlan

          FROM Hr_120_Designation_Plan dp

          JOIN Com_198_Business_Unit bu
              ON dp.BUnit = bu.Business_unit

          JOIN Com_3_Company_Name_Master cm
              ON bu.Unit = cm.Company_Name

          WHERE 
              bu.Business_unit = :businessUnit
              AND dp.Category = :category
              AND dp.SubCategory = :subCategory
              AND dp.Designation = :designation

          GROUP BY 
              bu.Business_unit,
              cm.BrandName,
              dp.Department,
              dp.Category,
              dp.SubCategory,
              dp.Designation,
              dp.Rowid
      ),

      ActualAgg AS (

          SELECT 
              em.BUnit AS BusinessUnit,
              cm.BrandName,
              em.Department,
              em.Category,
              em.SubCategory,
              em.Designation,
              em.EmployeeID,
              em.Name AS EmployeeName,
              em.SubText,
              ISNULL(em.Excess,0) AS Excess

          FROM Com_16_Employee_Basic em

          JOIN Com_3_Company_Name_Master cm
              ON em.Unit = cm.Company_Name

          WHERE 
              em.BUnit = :businessUnit
              AND em.Category = :category
              AND em.SubCategory = :subCategory
              AND em.Designation = :designation
              AND em.Status = 'Y'
      ),

      NonPlanEmployees AS (

          SELECT 
              em.BUnit AS BusinessUnit,
              cm.BrandName,
              em.Department,
              em.Category,
              em.SubCategory,
              em.Designation,
              em.EmployeeID,
              em.Name AS EmployeeName,
              em.SubText,
              ISNULL(em.Excess,0) AS Excess

          FROM Com_16_Employee_Basic em

          JOIN Com_3_Company_Name_Master cm
              ON em.Unit = cm.Company_Name

          LEFT JOIN Hr_120_Designation_Plan dp  
                 ON em.BUnit = dp.BUnit
                AND em.Department = dp.Department
                AND em.Designation = dp.Designation
                AND ISNULL(em.Category, 'N/A') =
                    ISNULL(dp.Category, 'N/A')
                AND ISNULL(em.SubCategory, 'N/A') =
                    ISNULL(dp.SubCategory, 'N/A')

          WHERE 
              em.Status = 'Y'
              AND dp.BUnit IS NULL
              AND ISNULL(em.Excess, 0) <> 0
              AND em.BUnit = :businessUnit
              AND em.Category = :category
              AND em.SubCategory = :subCategory
              AND em.Designation = :designation
      ),

      CombinedActual AS (

          SELECT DISTINCT 
              BusinessUnit,
              BrandName,
              Department,
              Category,
              SubCategory,
              Designation,
              EmployeeID,
              EmployeeName,
              SubText,
              Excess

          FROM (

              SELECT * FROM ActualAgg

              UNION ALL

              SELECT * FROM NonPlanEmployees

          ) x
      ),

      MainAgg AS (

          SELECT 
              COALESCE(p.BusinessUnit, a.BusinessUnit)
                  AS BusinessUnit,

              COALESCE(p.BrandName, a.BrandName)
                  AS BrandName,

              COALESCE(p.Department, a.Department)
                  AS Department,

              COALESCE(p.Category, a.Category)
                  AS Category,

              COALESCE(p.SubCategory, a.SubCategory)
                  AS SubCategory,

              COALESCE(p.Designation, a.Designation)
                  AS Designation,

              ISNULL(p.TotalPlan, 0) AS TotalPlan,

              COUNT(DISTINCT a.EmployeeID) AS Actual,

              ISNULL(p.TotalPlan, 0)
              - COUNT(DISTINCT a.EmployeeID)
                  AS TotalVacancy,

              SUM(ISNULL(a.Excess, 0)) AS Excess,

              MAX(p.Rowid) AS Rowid,

              STRING_AGG(a.SubText, ', ')
                  AS SubTexts

          FROM PlanData p

          FULL OUTER JOIN CombinedActual a

              ON p.BusinessUnit = a.BusinessUnit
             AND p.Department   = a.Department
             AND p.Designation  = a.Designation
             AND ISNULL(p.Category, 'N/A')
                 = ISNULL(a.Category, 'N/A')
             AND ISNULL(p.SubCategory, 'N/A')
                 = ISNULL(a.SubCategory, 'N/A')

          GROUP BY 
              COALESCE(p.BusinessUnit, a.BusinessUnit),
              COALESCE(p.BrandName, a.BrandName),
              COALESCE(p.Department, a.Department),
              COALESCE(p.Category, a.Category),
              COALESCE(p.SubCategory, a.SubCategory),
              COALESCE(p.Designation, a.Designation),
              p.TotalPlan
      )

      SELECT 
          m.BusinessUnit,
          m.BrandName,
          m.Department,
          m.Category,
          m.SubCategory,
          m.Designation,
          m.TotalPlan,
          m.Actual,
          m.Excess,
          (m.Actual - m.Excess) AS Matched,
          (m.TotalPlan - (m.Actual - m.Excess))
              AS Vacancy,
          m.SubTexts

      FROM MainAgg m

      WHERE
          (m.TotalPlan - (m.Actual - m.Excess)) > 0

      ORDER BY
          m.BusinessUnit,
          m.Rowid;
    `;

    const results = await sequelize.query(query, {

      replacements: {
        businessUnit,
        designation,
        category,
        subCategory
      },

      type: QueryTypes.SELECT,
    });

    return successResponse(
      res,
      "Vacancy details fetched successfully.",
      results
    );

  } catch (error) {

    console.error(
      "Error fetching vacancy details:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch vacancy details.",
      500
    );
  }
};

// Modifided Controller 

//GET /unit
const getUnits = async (req, res) => {

  try {

    const query = `
      SELECT DISTINCT
          Company_Name

      FROM 
          Com_3_Company_Name_Master

      ORDER BY
          Company_Name;
    `;

    const results = await sequelize.query(query, {

      type: QueryTypes.SELECT,
    });

    // 🔹 Return only unit list
    const unitList = results.map(
      (item) => item.Company_Name
    );

    return successResponse(
      res,
      "Units fetched successfully.",
      unitList
    );

  } catch (error) {

    console.error(
      "Error fetching units:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch units.",
      500
    );
  }
};
// GET /Department 
const getDepartments = async (
  req,
  res
) => {

  try {

    const { division } = req.params;

    // 🔹 Validation
    if (!division) {

      return errorResponse(
        res,
        "Division is required.",
        400
      );
    }

    const query = `
      SELECT DISTINCT
          Division,
          Department

      FROM 
          Hr_120_Designation_Plan

      WHERE
          Division = :division

      ORDER BY
          Department;
    `;

    const results = await sequelize.query(query, {

      replacements: {
        division
      },

      type: QueryTypes.SELECT,
    });

    // 🔹 Return only department list
    const departmentList = results.map(
      (item) => item.Department
    );

    return successResponse(
      res,
      "Departments fetched successfully.",
      departmentList
    );

  } catch (error) {

    console.error(
      "Error fetching departments:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch departments.",
      500
    );
  }
};
// GET /designation
const getBunitDesignation = async (
  req,
  res
) => {

  try {

    const { department } = req.params;

    // 🔹 Validation
    if (!department) {

      return errorResponse(
        res,
        "Department is required.",
        400
      );
    }

    const query = `
      SELECT DISTINCT
          dp.Department,
          dp.Designation,
          dp.Plan1,
          dp.Rowid

      FROM
          [DerikDB].[dbo].[Hr_120_Designation_Plan] AS dp

      WHERE
          dp.Department = :department
          AND dp.Plan1 = '1'

      ORDER BY
          dp.Rowid;
    `;

    const results = await sequelize.query(query, {

      replacements: {
        department
      },

      type: sequelize.QueryTypes.SELECT,
    });

    // 🔹 Extract designation list
    const designations = results.map(
      (r) => r.Designation
    );

    return successResponse(
      res,
      `Designations for department '${department}' fetched successfully.`,
      designations
    );

  } catch (error) {

    console.error(
      "Error fetching designations:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch designations.",
      500
    );
  }
};
// GET /categories
const getDistinctCategories = async (
  req,
  res
) => {

  try {

    const { department } = req.params;

    // 🔹 Validation
    if (!department) {

      return errorResponse(
        res,
        "Department is required.",
        400
      );
    }

    const query = `
      SELECT DISTINCT
          Department,
          Category

      FROM 
          HR_215_DesignationPlan

      WHERE
          Department = :department

      ORDER BY
          Category;
    `;

    const results = await sequelize.query(query, {

      replacements: {
        department
      },

      type: QueryTypes.SELECT,
    });

    // 🔹 Return only category names
    const categoryList = results.map(
      (item) => item.Category
    );

    return successResponse(
      res,
      "Categories fetched successfully.",
      categoryList
    );

  } catch (error) {

    console.error(
      "Error fetching categories:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch categories.",
      500
    );
  }
};
//GET /Shift 
const getShiftByDivision = async (
  req,
  res
) => {

  try {

    const { division } = req.params;

    // 🔹 Validation
    if (!division) {

      return errorResponse(
        res,
        "Division is required.",
        400
      );
    }

    const query = `
      SELECT DISTINCT
          cm.Divsion,
          em.Shift

      FROM
          [DerikDB].[dbo].[Com_16_Employee_Basic] AS em

      JOIN
          [DerikDB].[dbo].[Com_3_Company_Name_Master] AS cm
          ON em.Unit = cm.Company_Name

      WHERE
          cm.Divsion = :division
          AND em.Shift IS NOT NULL
          AND em.Shift <> ''

      ORDER BY
          em.Shift;
    `;

    const results = await sequelize.query(query, {

      replacements: {
        division
      },

      type: QueryTypes.SELECT,
    });

    // 🔹 Return only shift list
    const shiftList = results.map(
      (item) => item.Shift
    );

    return successResponse(
      res,
      "Shifts fetched successfully.",
      shiftList
    );

  } catch (error) {

    console.error(
      "Error fetching shifts:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch shifts.",
      500
    );
  }
};
// GET /Location 
const getLocationsByUnit = async (
  req,
  res
) => {

  try {

    const { unit } = req.params;

    // 🔹 Validation
    if (!unit) {

      return errorResponse(
        res,
        "Unit is required.",
        400
      );
    }

    const query = `
      SELECT DISTINCT
          LocationName

      FROM
          [DerikDB].[dbo].[Com_7_Location_Master]

      WHERE
          Unit = :unit

      ORDER BY
          LocationName;
    `;

    const results = await sequelize.query(query, {

      replacements: {
        unit
      },

      type: QueryTypes.SELECT,
    });

    // 🔹 Return only location list
    const locationList = results.map(
      (item) => item.LocationName
    );

    return successResponse(
      res,
      "Locations fetched successfully.",
      locationList
    );

  } catch (error) {

    console.error(
      "Error fetching locations:",
      error
    );

    return errorResponse(
      res,
      "Server error: Unable to fetch locations.",
      500
    );
  }
};

module.exports = {
  getAllPincodes,
  getLocationByPincode,
  ImageStatus,
  getBloodGroups,

  getUnits,
  getDivision,
  getBrandsByDivision,
  getBusinessUnitsByBrand,
  getBunitDesignation,
  getDistinctCategories,
  getSubCategoriesByCategory,
  getDepartments,
  getLocationByCompanyName,
  getShiftByDivision,
  getLocationsByUnit,

  getVacancyByBusinessUnitAndDesignation
};
