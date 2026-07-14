const {QueryTypes, Sequelize, Op } = require('sequelize');
const sequelize = require('../../config/db');
const Company = require('../../models/company_model.js'); 
const BusinessUnit = require('../../models/BusinessUnit_model.js');
const designation = require('../../models/Designationgroup_model.js');
const { successResponse, errorResponse } = require('../../helper/helper.js');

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

const getBrand = async (req, res) => {
    try {
        // Step 1: Get the logged-in user's EmployeeMasterID from their token.
        const employeeMasterId = req.user?.employeeMasterId;

        if (!employeeMasterId) {
            return errorResponse(res, 'Authentication Error: EmployeeMasterId not found in token.', 401);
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
            ORDER BY
                cm.BrandName;
        `;
        const brands = await sequelize.query(query, {
            replacements: { employeeMasterId: employeeMasterId },
            type: QueryTypes.SELECT
        });

        const brandList = brands.map(item => item.BrandName);

        return successResponse(res, 'Assigned brand names fetched successfully.', brandList);

    } catch (error) {
        console.error('Error fetching assigned brand names:', error);
        return errorResponse(res, 'Server error: Unable to fetch assigned brand names.', 500);
    }
};

// const getBusinessUnitsByBrand = async (req, res) => {
//   try {
//     const { brandName } = req.params;
//     const employeeMasterId = req.user?.employeeMasterId; // from token

//     if (!brandName) {
//       return errorResponse(res, "Brand name is required.", 400);
//     }

//     if (!employeeMasterId) {
//       return errorResponse(res, "Authentication Error: EmployeeMasterId not found.", 401);
//     }

//     // Raw SQL query (equivalent to your working SQL)
//     const query = `
// SELECT DISTINCT
//           cm.BrandName,
//           ua.Unit,
//           bu.Business_unit
//       FROM 
//           Com_50_UnitAsign AS ua
//       JOIN 
//           Com_198_Business_Unit AS bu ON ua.Unit = bu.Unit
//       JOIN
//           Com_3_Company_Name_Master AS cm ON bu.Unit = cm.Company_Name
//       JOIN 
//           Com_16_Employee_Basic AS em ON ua.Unit = em.Unit
//       WHERE 
//           cm.BrandName = :brandName
//           AND ua.EmployeeMasterID = :employeeMasterId
//           AND ua.Projectname = 'SALARY'
//       ORDER BY
//           cm.BrandName;
//     `;

//     const results = await sequelize.query(query, {
//       replacements: { brandName, employeeMasterId },
//       type: QueryTypes.SELECT,
//     });

//     // Extract only Unit list
//     const BunitList = results.map(item => item.Business_unit);

//     return successResponse(
//       res,
//       `Business units for brand '${brandName}' fetched successfully.`,
//       BunitList
//     );

//   } catch (error) {
//     console.error("Error fetching business units by brand:", error);
//     return errorResponse(res, "Server error: Unable to fetch business units.", 500);
//   }
// };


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


const getBunitDesignation = async (req, res) => {
  try {
    const { businessUnit } = req.params;

    if (!businessUnit) {
      return errorResponse(res, "Business unit is required.", 400);
    }

    const query = `

SELECT 
    dp.Designation,
    dp.BUnit,
    dp.Rowid
FROM [DerikDB].[dbo].[Hr_120_Designation_Plan] AS dp
WHERE dp.BUnit = :businessUnit
GROUP BY 
    dp.Designation,
    dp.BUnit,
    dp.Rowid
ORDER BY dp.Rowid;

    `;

    const results = await sequelize.query(query, {
      replacements: { businessUnit },
      type: sequelize.QueryTypes.SELECT,
    });

    // Extract only designation values into array
    const designations = results.map(r => r.Designation);

    return successResponse(
      res,
      `Designations for business unit '${businessUnit}' fetched successfully.`,
      designations
    );
  } catch (error) {
    console.error("Error fetching designations by business unit:", error);
    return errorResponse(res, "Server error: Unable to fetch designations.", 500);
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


const getBrandDesignation = async (req, res) => {
  try {
    const { brandName } = req.params;

    if (!brandName) {
      return errorResponse(res, "Brand name is required.", 400);
    }

    const query = `

SELECT DISTINCT
    dp.Designation,
    cm.BrandName,
    dp.Rowid
FROM [DerikDB].[dbo].[Hr_120_Designation_Plan] AS dp
JOIN Com_198_Business_Unit AS bu ON dp.BUnit = bu.Business_unit
JOIN Com_3_Company_Name_Master AS cm ON bu.Unit = cm.Company_Name
WHERE cm.BrandName = :brandName
ORDER BY dp.Rowid;


    `;

    const results = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    // Extract only designation values into array
    const designations = results.map(r => r.Designation);

    return successResponse(
      res,
      `Designations for brand '${brandName}' fetched successfully.`,
      designations
    );
  } catch (error) {
    console.error("Error fetching designations by brand:", error);
    return errorResponse(res, "Server error: Unable to fetch designations.", 500);
  }
};







module.exports = {
    getBrand,
    getBusinessUnitsByBrand,
    getBunitDesignation,
    getDivisions,
    getBrandsByDivision,
    getBrandDesignation
};