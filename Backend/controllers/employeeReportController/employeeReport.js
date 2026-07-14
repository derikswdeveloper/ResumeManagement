const { QueryTypes, Sequelize, Op } = require('sequelize');
const sequelize = require('../../config/db');
const { successResponse, errorResponse } = require('../../helper/helper.js');
const Company = require('../../models/company_model.js');
const BusinessUnit = require('../../models/BusinessUnit_model.js');
const designation = require('../../models/Designationgroup_model.js');


// filter controller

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

const getBrandsByDivision = async (req, res) => {
  try {
    // Step 1: Get Employee ID from token
    const employeeMasterId = req.user?.employeeMasterId;
    if (!employeeMasterId) {
      return errorResponse(res, 'Authentication Error: EmployeeMasterId not found in token.', 401);
    }

    // Step 2: Get Division from route params
    const { division } = req.params;
    if (!division) {
      return errorResponse(res, 'Division parameter is required.', 400);
    }

    const query = `
      SELECT DISTINCT
          cm.BrandName
      FROM 
          Com_50_UnitAsign AS ua
      JOIN 
          Com_198_Business_Unit AS bu ON ua.Unit = bu.Unit
      JOIN
          Com_3_Company_Name_Master AS cm ON bu.Unit = cm.Company_Name
      WHERE 
          ua.EmployeeMasterID = :employeeMasterId
          AND ua.Projectname = 'SALARY'
          AND cm.Divsion = :division   -- ✅ using Division from param
      ORDER BY
          cm.BrandName;
    `;

    const brands = await sequelize.query(query, {
      replacements: { employeeMasterId, division },
      type: QueryTypes.SELECT
    });

    const brandList = brands.map(item => item.BrandName);

    return successResponse(res, `Brands for division '${division}' fetched successfully.`, brandList);

  } catch (error) {
    console.error('Error fetching brands by division:', error);
    return errorResponse(res, 'Server error: Unable to fetch brands for division.', 500);
  }
};


const getBusinessUnitsByBrand = async (req, res) => {
  try {
    const { brandName } = req.params;
    const employeeMasterId = req.user?.employeeMasterId;

    if (!brandName) {
      return errorResponse(res, "Brand name is required.", 400);
    }

    if (!employeeMasterId) {
      return errorResponse(
        res,
        "Authentication Error: EmployeeMasterId not found.",
        401
      );
    }

    // 🔥 SPLIT MULTI BRANDS
    const brands = brandName.split(",").map((b) => b.trim());

    // 🔥 RAW SQL WITH IN
    const query = `
      SELECT DISTINCT
          cm.BrandName,
          ua.Unit,
          bu.Business_unit
      FROM 
          Com_50_UnitAsign AS ua
      JOIN 
          Com_198_Business_Unit AS bu ON ua.Unit = bu.Unit
      JOIN
          Com_3_Company_Name_Master AS cm ON bu.Unit = cm.Company_Name
      JOIN 
          Com_16_Employee_Basic AS em ON ua.Unit = em.Unit
      WHERE 
          cm.BrandName IN (:brands)  
          AND ua.EmployeeMasterID = :employeeMasterId
          AND ua.Projectname = 'SALARY'
      ORDER BY
          cm.BrandName;
    `;

    const results = await sequelize.query(query, {
      replacements: { brands, employeeMasterId },
      type: QueryTypes.SELECT,
    });

    // 🔥 RETURN ONLY BUSINESS UNIT LIST
    const BunitList = results.map((item) => item.Business_unit);

    return successResponse(
      res,
      `Business units fetched successfully.`,
      BunitList
    );

  } catch (error) {
    console.error("Error fetching business units by brand:", error);
    return errorResponse(
      res,
      "Server error: Unable to fetch business units.",
      500
    );
  }
};



// Employee Report Controller
// const newJoiningReport = async (req, res) => {
//   try {
//     const { startDate, endDate, BUnits } = req.params;

//     // ✅ validation
//     if (!startDate || !endDate) {
//       return errorResponse(res, "startDate and endDate are required", 400);
//     }

//     // ✅ convert BUnits string → array
//     const bunitArray = BUnits ? BUnits.split(",") : [];


//  const sql = `
// SELECT 
//     t1.EmployeeID,
//     t1.Name,
//     t1.Status,
//     t1.JoiningDate,
//     t2.BrandName,
//     t2.Divsion,
//     t1.Designation,
//     t1.BUnit
// FROM Com_16_Employee_Basic t1
// LEFT JOIN Com_3_Company_Name_Master t2 
//     ON t1.Unit = t2.Company_Name
// WHERE 
//     (t1.Status IS NULL OR t1.Status = 'U' OR t1.Status = 'Y') 
// 	AND t2.Divsion = :Divsion
// 	AND  t2.BrandName IN (:BrandName)
//     AND t1.JoiningDate BETWEEN :startDate AND :endDate
//     AND t1.BUnit IN (:BUnits)              
// ORDER BY t1.JoiningDate DESC;
//  `;




//     const results = await sequelize.query(sql, {
//       replacements: {
//         startDate,
//         endDate,
//         BUnits: bunitArray
//       },
//       type: QueryTypes.SELECT,
//     });

//     return successResponse(res, "New joining report fetched successfully", results);

//   } catch (error) {
//     console.error("Error in newJoiningReport:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };


// const newJoiningReport = async (req, res) => {
//   try {
//     const { startDate, endDate, division, brand, BUnits } = req.params;

//     // ✅ validation
//     if (!startDate || !endDate) {
//       return errorResponse(res, "startDate and endDate are required", 400);
//     }

//     if (!division || !brand || !BUnits) {
//       return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
//     }

//     // ✅ convert to arrays
//     const brandArray = brand.split(",").map(b => b.trim());
//     const bunitArray = BUnits.split(",").map(b => b.trim());

//     const sql = `
//       SELECT 
//           t1.EmployeeID,
//           t1.Name,
//           t1.Status,
//           t1.JoiningDate,
//           t2.BrandName,
//           t2.Divsion,
//           t1.Designation,
//           t1.BUnit
//       FROM Com_16_Employee_Basic t1
//       LEFT JOIN Com_3_Company_Name_Master t2 
//           ON t1.Unit = t2.Company_Name
//       WHERE 
//           (t1.Status IS NULL OR t1.Status IN ('U','Y'))
//           AND t2.Divsion = :division
//           AND t2.BrandName IN (:brandArray)
//           AND t1.BUnit IN (:bunitArray)
//           AND t1.JoiningDate BETWEEN :startDate AND :endDate
//       ORDER BY t1.JoiningDate DESC;
//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         startDate,
//         endDate,
//         division,
//         brandArray,
//         bunitArray
//       },
//       type: QueryTypes.SELECT,
//     });

//     return successResponse(res, "New joining report fetched successfully", results);

//   } catch (error) {
//     console.error("Error in newJoiningReport:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };

// const newJoiningReport = async (req, res) => {
//   try {
//     const { startDate, endDate, division, brand, BUnits } = req.params;

//     // ✅ validation
//     if (!startDate || !endDate) {
//       return errorResponse(res, "startDate and endDate are required", 400);
//     }

//     if (!division || !brand || !BUnits) {
//       return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
//     }

//     // ✅ decode (IMPORTANT)
//     const decodedBrand = decodeURIComponent(brand);
//     const decodedBUnits = decodeURIComponent(BUnits);

//     // ✅ convert to arrays
//     const brandArray = decodedBrand.split(",").map(b => b.trim());
//     const bunitArray = decodedBUnits.split(",").map(b => b.trim());

//     const sql = `
//       SELECT 
//           t1.EmployeeID,
//           t1.Name,
//           t1.Status,
//           t1.JoiningDate,
//           t2.BrandName,
//           t2.Divsion,
//           t1.Designation,
//           t1.BUnit
//       FROM Com_16_Employee_Basic t1
//       LEFT JOIN Com_3_Company_Name_Master t2 
//           ON t1.Unit = t2.Company_Name
//       WHERE 
//           (t1.Status IS NULL OR t1.Status IN ('U','Y'))
//           AND t2.Divsion = :division
//           AND t2.BrandName IN (:brandArray)
//           AND t1.BUnit IN (:bunitArray)
//           AND t1.JoiningDate BETWEEN :startDate AND :endDate
//       ORDER BY t1.JoiningDate DESC;
//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         startDate,
//         endDate,
//         division,
//         brandArray,
//         bunitArray
//       },
//       type: QueryTypes.SELECT,
//     });

//     return successResponse(res, "New joining report fetched successfully", results);

//   } catch (error) {
//     console.error("Error in newJoiningReport:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };

// const leftReport = async (req, res) => {
//   try {
//     const { startDate, endDate, division, brand, BUnits } = req.params;

//     // ✅ validation
//     if (!startDate || !endDate) {
//       return errorResponse(res, "startDate and endDate are required", 400);
//     }

//     if (!division || !brand || !BUnits) {
//       return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
//     }

//     // ✅ convert to arrays
//     const brandArray = brand.split(",").map(b => b.trim());
//     const bunitArray = BUnits.split(",").map(b => b.trim());

//     const sql = `
//       SELECT 
//           t1.EmployeeID,
//           t1.Name,
//           t1.Status,
//           t1.StatusDate,
//           t2.BrandName,
//           t2.Divsion,
//           t1.Designation,
//           t1.BUnit
//       FROM Com_16_Employee_Basic t1
//       LEFT JOIN Com_3_Company_Name_Master t2 
//           ON t1.Unit = t2.Company_Name
//       WHERE 
//           t1.Status = 'N'
//           AND t2.Divsion = :division
//           AND t2.BrandName IN (:brandArray)
//           AND t1.BUnit IN (:bunitArray)
//           AND t1.StatusDate BETWEEN :startDate AND :endDate
//       ORDER BY t1.StatusDate DESC;
//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         startDate,
//         endDate,
//         division,
//         brandArray,
//         bunitArray
//       },
//       type: QueryTypes.SELECT,
//     });

//     return successResponse(res, "Left report fetched successfully", results);

//   } catch (error) {
//     console.error("Error in leftReport:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };



// const leftReport = async (req, res) => {
//   try {
//     const { startDate, endDate, division, brand, BUnits } = req.params;

//     // ✅ validation
//     if (!startDate || !endDate) {
//       return errorResponse(res, "startDate and endDate are required", 400);
//     }

//     if (!division || !brand || !BUnits) {
//       return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
//     }

//     // ✅ decode (IMPORTANT for URL params)
//     const decodedBrand = decodeURIComponent(brand);
//     const decodedBUnits = decodeURIComponent(BUnits);

//     // ✅ convert to arrays safely
//     const brandArray = decodedBrand.split(",").map(b => b.trim()).filter(Boolean);
//     const bunitArray = decodedBUnits.split(",").map(b => b.trim()).filter(Boolean);

//     // ❌ prevent empty IN ()
//     if (brandArray.length === 0 || bunitArray.length === 0) {
//       return errorResponse(res, "Invalid Brand or BusinessUnit values", 400);
//     }

//     const sql = `
//       SELECT 
//           t1.EmployeeID,
//           t1.Name,
//           t1.Status,
//           t1.StatusDate,
//           t2.BrandName,
//           t2.Divsion,
//           t1.Designation,
//           t1.BUnit,
//           		 CAST(
//     (DATEDIFF(MONTH, t1.JoiningDate, t1.StatusDate) / 12) 
//     AS VARCHAR
// )
// +
// CASE 
//     WHEN (DATEDIFF(MONTH, t1.JoiningDate, t1.StatusDate) % 12) = 0 
//     THEN ''
//     ELSE '.' + RIGHT('0' + CAST(DATEDIFF(MONTH, t1.JoiningDate, t1.StatusDate) % 12 AS VARCHAR), 2)
// END
// AS Experience
//       FROM Com_16_Employee_Basic t1
//       LEFT JOIN Com_3_Company_Name_Master t2 
//           ON t1.Unit = t2.Company_Name
//       WHERE 
//           t1.Status = 'N'
//           AND t2.Divsion = :division
//           AND t2.BrandName IN (:brandArray)
//           AND t1.BUnit IN (:bunitArray)
//           AND t1.StatusDate BETWEEN :startDate AND :endDate
//       ORDER BY t1.StatusDate DESC;
//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         startDate,
//         endDate,
//         division,
//         brandArray,
//         bunitArray
//       },
//       type: QueryTypes.SELECT,
//     });

//     return successResponse(res, "Left report fetched successfully", results);

//   } catch (error) {
//     console.error("Error in leftReport:", error);
//     return errorResponse(res, error.message || "Server Error", 500);
//   }
// };


// const CUGReport = async (req, res) => {
//   try {
//     const {division, brand, BUnits } = req.params;

//     // ✅ validation

//     if (!division || !brand || !BUnits) {
//       return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
//     }

//         // ✅ decode (IMPORTANT for URL params)
//     const decodedBrand = decodeURIComponent(brand);
//     const decodedBUnits = decodeURIComponent(BUnits);


//     // ✅ convert to arrays
//     const brandArray = decodedBrand.split(",").map(b => b.trim());
//     const bunitArray = decodedBUnits.split(",").map(b => b.trim());

//     const sql = `
//      SELECT 
//     t1.EmployeeID,
//     t1.Name,
//   CASE 
//         WHEN t1.Status = 'Y' THEN 'Active'
//         WHEN t1.Status = 'N' THEN 'Left'
//         ELSE 'Unknown'
//     END AS Status,
//     t1.Mobile,
//     t2.BrandName,
//     t2.Divsion,
//     t1.Designation,
//     t1.BUnit
// FROM Com_16_Employee_Basic t1
// LEFT JOIN Com_3_Company_Name_Master t2 
//     ON t1.Unit = t2.Company_Name
// WHERE 
//      t2.Divsion = :division
// 	AND  t2.BrandName IN (:brandArray)
//     AND t1.BUnit IN (:bunitArray)
// 	  AND t1.Mobile IS NOT NULL         -- ✅ not null
//     AND t1.Mobile <> ''               -- ✅ not empty
// ORDER BY t1.JoiningDate DESC;

//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         division,
//         brandArray,
//         bunitArray
//       },
//       type: QueryTypes.SELECT,
//     });

//     return successResponse(res, "CUG report fetched successfully", results);

//   } catch (error) {
//     console.error("Error in CUGReport:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };

// const CUGReport = async (req, res) => {
//   try {
//     let { division, brand, BUnits } = req.params;

//     // ✅ validation
//     if (!division || !brand || !BUnits) {
//       return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
//     }

//     // ✅ decode + trim (IMPORTANT FIX)
//     division = decodeURIComponent(division).trim();
//     const decodedBrand = decodeURIComponent(brand);
//     const decodedBUnits = decodeURIComponent(BUnits);

//     // ✅ convert to arrays + clean values
//     const brandArray = decodedBrand.split(",").map(b => b.trim()).filter(Boolean);
//     const bunitArray = decodedBUnits.split(",").map(b => b.trim()).filter(Boolean);

//     // ❌ avoid empty IN ()
//     if (brandArray.length === 0 || bunitArray.length === 0) {
//       return errorResponse(res, "Invalid brand or business unit", 400);
//     }

//     const sql = `
//       SELECT 
//         t1.EmployeeID,
//         t1.Name,
//         CASE 
//           WHEN t1.Status = 'Y' THEN 'Active'
//           WHEN t1.Status = 'N' THEN 'Left'
//           ELSE 'Unknown'
//         END AS Status,
//         t1.Mobile,
//         t2.BrandName,
//         t2.Divsion,
//         t1.Designation,
//         t1.BUnit
//       FROM Com_16_Employee_Basic t1
//       LEFT JOIN Com_3_Company_Name_Master t2 
//         ON t1.Unit = t2.Company_Name
//       WHERE 
//         t2.Divsion = :division
//         AND t2.BrandName IN (:brandArray)
//         AND t1.BUnit IN (:bunitArray)
//         AND t1.Mobile IS NOT NULL
//         AND t1.Mobile <> ''
//       ORDER BY t1.JoiningDate DESC
//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         division,
//         brandArray,
//         bunitArray
//       },
//       type: QueryTypes.SELECT,
//     });

//     return successResponse(res, "CUG report fetched successfully", results);

//   } catch (error) {
//     console.error("Error in CUGReport:", error);
//     return errorResponse(res, "Server Error", 500);
//   }
// };

const newJoiningReport = async (req, res) => {
  try {
    const { startDate, endDate, division, brand, BUnits } = req.body;

    // ✅ validation
    if (!startDate || !endDate) {
      return errorResponse(res, "startDate and endDate are required", 400);
    }

    if (!division || !brand || !BUnits) {
      return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
    }

    // ✅ convert to arrays (no need decode now)
    const brandArray = Array.isArray(brand) ? brand : brand.split(",");
    const bunitArray = Array.isArray(BUnits) ? BUnits : BUnits.split(",");

    const sql = `
      SELECT 
          t1.EmployeeID,
          t1.Name,
          t1.Status,
          t1.JoiningDate,
          t2.BrandName,
          t2.Divsion,
          t1.Designation,
          t1.BUnit
      FROM Com_16_Employee_Basic t1
      LEFT JOIN Com_3_Company_Name_Master t2 
          ON t1.Unit = t2.Company_Name
      WHERE 
          (t1.Status IS NULL OR t1.Status IN ('U','Y'))
          AND t2.Divsion = :division
          AND t2.BrandName IN (:brandArray)
          AND t1.BUnit IN (:bunitArray)
          AND t1.JoiningDate BETWEEN :startDate AND :endDate
      ORDER BY t1.JoiningDate DESC;
    `;

    const results = await sequelize.query(sql, {
      replacements: {
        startDate,
        endDate,
        division,
        brandArray,
        bunitArray
      },
      type: QueryTypes.SELECT,
    });

    return successResponse(res, "New joining report fetched successfully", results);

  } catch (error) {
    console.error("Error in newJoiningReport:", error);
    return errorResponse(res, "Server Error", 500);
  }
};

const leftReport = async (req, res) => {
  try {
    const { startDate, endDate, division, brand, BUnits } = req.body;

    // validation
    if (!startDate || !endDate) {
      return errorResponse(res, "startDate and endDate are required", 400);
    }

    if (!division || !brand || !BUnits) {
      return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
    }

    // convert to arrays (safe for both string & array)
    const brandArray = Array.isArray(brand)
      ? brand
      : brand.split(",").map(b => b.trim()).filter(Boolean);

    const bunitArray = Array.isArray(BUnits)
      ? BUnits
      : BUnits.split(",").map(b => b.trim()).filter(Boolean);

    // prevent empty IN ()
    if (brandArray.length === 0 || bunitArray.length === 0) {
      return errorResponse(res, "Invalid Brand or BusinessUnit values", 400);
    }

    const sql = `
      SELECT 
          t1.EmployeeID,
          t1.Name,
          t1.Status,
          t1.StatusDate,
          t2.BrandName,
          t2.Divsion,
          t1.Designation,
          t1.BUnit,

          CAST((DATEDIFF(MONTH, t1.JoiningDate, t1.StatusDate) / 12) AS VARCHAR)
          +
          CASE 
              WHEN (DATEDIFF(MONTH, t1.JoiningDate, t1.StatusDate) % 12) = 0 
              THEN ''
              ELSE '.' + RIGHT('0' + CAST(DATEDIFF(MONTH, t1.JoiningDate, t1.StatusDate) % 12 AS VARCHAR), 2)
          END AS Experience

      FROM Com_16_Employee_Basic t1
      LEFT JOIN Com_3_Company_Name_Master t2 
          ON t1.Unit = t2.Company_Name
      WHERE 
          t1.Status = 'N'
          AND t2.Divsion = :division
          AND t2.BrandName IN (:brandArray)
          AND t1.BUnit IN (:bunitArray)
          AND t1.StatusDate BETWEEN :startDate AND :endDate
      ORDER BY t1.StatusDate DESC;
    `;

    const results = await sequelize.query(sql, {
      replacements: {
        startDate,
        endDate,
        division,
        brandArray,
        bunitArray
      },
      type: QueryTypes.SELECT,
    });

    return successResponse(res, "Left report fetched successfully", results);

  } catch (error) {
    console.error("Error in leftReport:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};

const CUGReport = async (req, res) => {
  try {
    const { division, brand, BUnits } = req.body;

    // ✅ validation
    if (!division || !brand || !BUnits) {
      return errorResponse(res, "Division, Brand and BusinessUnit are required", 400);
    }

    // ✅ convert to arrays (handle both array & string)
    const brandArray = Array.isArray(brand)
      ? brand
      : brand.split(",").map(b => b.trim()).filter(Boolean);

    const bunitArray = Array.isArray(BUnits)
      ? BUnits
      : BUnits.split(",").map(b => b.trim()).filter(Boolean);

    if (brandArray.length === 0 || bunitArray.length === 0) {
      return errorResponse(res, "Invalid Brand or BusinessUnit values", 400);
    }

    const sql = `
      SELECT 
        t1.EmployeeID,
        t1.Name,
        CASE 
            WHEN t1.Status = 'Y' THEN 'Active'
            WHEN t1.Status = 'N' THEN 'Left'
            ELSE 'Unknown'
        END AS Status,
        t1.Mobile,
        t2.BrandName,
        t2.Divsion,
        t1.Designation,
        t1.BUnit
      FROM Com_16_Employee_Basic t1
      LEFT JOIN Com_3_Company_Name_Master t2 
          ON t1.Unit = t2.Company_Name
      WHERE 
          t2.Divsion = :division
          AND t2.BrandName IN (:brandArray)
          AND t1.BUnit IN (:bunitArray)
          AND t1.Mobile IS NOT NULL
          AND t1.Mobile <> ''
      ORDER BY t1.JoiningDate DESC;
    `;

    const results = await sequelize.query(sql, {
      replacements: {
        division,
        brandArray,
        bunitArray
      },
      type: QueryTypes.SELECT,
    });

    return successResponse(res, "CUG report fetched successfully", results);

  } catch (error) {
    console.error("Error in CUGReport:", error);
    return errorResponse(res, error.message || "Server Error", 500);
  }
};




module.exports = {
  getDivisions,
  getBrandsByDivision,
  getBusinessUnitsByBrand,
  newJoiningReport,
  leftReport,
  CUGReport
};