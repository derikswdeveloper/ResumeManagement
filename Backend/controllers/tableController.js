// Make sure you have these at the top of your file
const { QueryTypes,Sequelize ,Op } = require('sequelize');
const db = require('../config/db'); // Your Sequelize instance


const  EmployeeBasic = require('../models/employee_Basic_model.js');
const  Company = require('../models/company_model.js');

const { successResponse, errorResponse } = require('../helper/helper.js');

EmployeeBasic.belongsTo(Company, { foreignKey: 'unit', targetKey: 'companyName' });
Company.hasMany(EmployeeBasic, { foreignKey: 'unit', sourceKey: 'companyName' });

// bussinessUnit /actualReport 
const getPlanReport = async (req, res) => {
  try {
    const { division, brandName, businessUnits } = req.body;

    let sqlQuery = `
      SELECT
          P.Department, P.Category, P.SubCategory, P.Designation, P.Plan1 AS [Plan]
      FROM
          [DerikDB].[dbo].[Hr_120_Designation_Plan] AS P
      INNER JOIN
          [DerikDB].[dbo].[Com_198_Business_Unit] AS BU ON P.BUnit = BU.Business_unit
      INNER JOIN
          [DerikDB].[dbo].[Com_3_Company_Name_Master] AS C ON BU.Unit = C.Company_Name
    `;

    const replacements = {};
    const whereClauses = [];

    // Add optional filters
    if (division) {
      whereClauses.push(`C.Divsion = :division`);
      replacements.division = division;
    }
    if (brandName) {
      whereClauses.push(`C.BrandName = :brandName`);
      replacements.brandName = brandName;
    }
    if (businessUnits && businessUnits.length > 0) {
      whereClauses.push(`P.BUnit IN (:businessUnits)`);
      replacements.businessUnits = businessUnits;
    }

    // Apply the special business rule for the 'Automobile' division
    if (division && division.toLowerCase() === 'automobile') {
      // *** THIS IS THE CORRECTED LINE ***
      // Use UPPER() to handle case-sensitivity and correctly exclude 'OPERATIONS'
      whereClauses.push(`UPPER(P.Department) <> 'OPERATIONS'`);
    }

    // Assemble and execute the final query
    if (whereClauses.length > 0) {
      sqlQuery += ` WHERE ` + whereClauses.join(' AND ');
    }

    sqlQuery += ` ORDER BY P.Department, P.Category, P.SubCategory, P.Designation;`;

    const results = await db.query(sqlQuery, {
      replacements,
      type: QueryTypes.SELECT
    });

    res.status(200).json({
      success: true,
      message: 'Plan report generated successfully.',
      data: results
    });

  } catch (error) {
    console.error('Error generating plan report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error while generating report.',
    });
  }
};

// bussiness /plan and actual 
const generatePlanActualReport  = async (req, res) => {
  try {
    const { division, brandName, businessUnits } = req.body;

    const replacements = {};

    // --- Build WHERE clause for the PLAN query ---
    const planWhereClauses = [];
    if (division) {
      planWhereClauses.push(`C.Divsion = :division`);
      replacements.division = division;
    }
    if (brandName) {
      planWhereClauses.push(`C.BrandName = :brandName`);
      replacements.brandName = brandName;
    }
    if (businessUnits && businessUnits.length > 0) {
      planWhereClauses.push(`P.BUnit IN (:businessUnits)`);
      replacements.businessUnits = businessUnits;
    }
    // ** APPLY THE RULE ONLY TO THE PLAN QUERY **
    if (division && division.toLowerCase() === 'automobile') {
      planWhereClauses.push(`UPPER(P.Department) <> 'OPERATIONS'`);
    }

    // --- Build WHERE clause for the ACTUAL query ---
    const actualWhereClauses = [];
    if (division) {
      actualWhereClauses.push(`C.Divsion = :division`);
    }
    if (brandName) {
      actualWhereClauses.push(`C.BrandName = :brandName`);
    }
    if (businessUnits && businessUnits.length > 0) {
      actualWhereClauses.push(`emp.BUnit IN (:businessUnits)`);
    }
    // ** THE BUG IS FIXED: The "No Operations" rule is NOT here! **

    // --- Define BOTH SQL Queries ---
    const planQuery = `
      SELECT P.Department, P.Category, P.SubCategory, P.Designation, P.Plan1 AS [Plan]
      FROM [DerikDB].[dbo].[Hr_120_Designation_Plan] AS P
      INNER JOIN [DerikDB].[dbo].[Com_198_Business_Unit] AS BU ON P.BUnit = BU.Business_unit
      INNER JOIN [DerikDB].[dbo].[Com_3_Company_Name_Master] AS C ON BU.Unit = C.Company_Name
      ${planWhereClauses.length > 0 ? 'WHERE ' + planWhereClauses.join(' AND ') : ''}
    `;

    const actualQuery = `
      SELECT emp.Department, emp.Category, emp.SubCategory, emp.Designation, COUNT(*) AS Actual
      FROM [DerikDB].[dbo].[Com_16_Employee_Basic] emp
      INNER JOIN [DerikDB].[dbo].[Com_198_Business_Unit] AS BU ON emp.BUnit = BU.Business_unit
      INNER JOIN [DerikDB].[dbo].[Com_3_Company_Name_Master] AS C ON BU.Unit = C.Company_Name
      WHERE emp.status = 'Y'
      ${actualWhereClauses.length > 0 ? 'AND ' + actualWhereClauses.join(' AND ') : ''}
      GROUP BY emp.Department, emp.Category, emp.SubCategory, emp.Designation
    `;

    // --- Run Both Queries in Parallel ---
    const [planResults, actualResults] = await Promise.all([
      db.query(planQuery, { replacements, type: QueryTypes.SELECT }),
      db.query(actualQuery, { replacements, type: QueryTypes.SELECT })
    ]);

    // --- Merge the results ---
    const reportMap = new Map();

    planResults.forEach(item => {
      const key = `${item.Department}|${item.Category}|${item.SubCategory}|${item.Designation}`;
      reportMap.set(key, { ...item, Actual: 0 });
    });

    actualResults.forEach(item => {
      const key = `${item.Department}|${item.Category}|${item.SubCategory}|${item.Designation}`;
      if (reportMap.has(key)) {
        reportMap.get(key).Actual = item.Actual;
      } else {
        reportMap.set(key, { ...item, Plan: 0 });
      }
    });

    const finalReport = Array.from(reportMap.values()).sort((a, b) => {
        return (a.Department + a.Designation).localeCompare(b.Department + b.Designation);
    });

    res.status(200).json({
      success: true,
      message: 'Plan vs Actual report generated successfully.',
      data: finalReport
    });

  } catch (error) {
    console.error('Error generating Plan vs Actual report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error while generating report.',
    });
  }
};


// POST /generate (for table data)
const generateReport = async (req, res) => {
  try {
    // --- LOGIC CHANGE IS HERE ---
    // Safely access the nested 'brandUnits' array.
    // If `req.body.filters` or `req.body.filters.brandUnits` does not exist,
    // `brandUnits` will be `undefined`, which is handled correctly by the next step.
    let brandUnits = req.body.filters?.brandUnits;
    // --- END OF LOGIC CHANGE ---


    // This logic remains the same. If 'brandUnits' was not found or is an empty array,
    // we fetch all distinct units from the database.
    if (!brandUnits || brandUnits.length === 0) {
      const allUnitsResult = await db.query(
        `SELECT DISTINCT unit FROM [DerikDB].[dbo].[Com_16_Employee_Basic] WHERE unit IS NOT NULL AND unit <> ''`,
        { type: QueryTypes.SELECT }
      );
      // Transform the result [{ unit: 'A' }] into ['A']
      brandUnits = allUnitsResult.map(item => item.unit);
    }

    // Edge Case: If the table has no units at all, prevent a SQL error.
    if (!brandUnits || brandUnits.length === 0) {
        return res.status(200).json({
            success: true,
            message: 'Report generated successfully. No units found to report on.',
            data: []
        });
    }

    // The main query remains unchanged. It uses the `brandUnits` variable,
    // which now holds either the specific units from the filter or all available units.
    const results = await db.query(`
      SELECT 
          emp.unit AS Unit,
          emp.department AS Department,
          emp.category AS Category,
          emp.subcategory AS SubCategory,
          emp.designation AS Designation,
          COUNT(*) AS Actual
      FROM 
          [DerikDB].[dbo].[Com_16_Employee_Basic] emp
      WHERE 
          emp.status = 'Y'
          AND emp.unit IN (:brandUnits)
      GROUP BY 
          emp.unit,
          emp.department,
          emp.category,
          emp.subcategory,
          emp.designation
      ORDER BY 
          emp.unit, emp.designation;
    `, {
      replacements: { brandUnits },
      type: QueryTypes.SELECT
    });

    res.status(200).json({
      success: true,
      message: 'Report generated successfully',
      data: results
    });

  } catch (error) {
    console.error('Error generating actual count report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
    });
  }
};


const generatePlanVsActualReport = async (req, res) => {
  try {
    // --- Dynamic Filtering ---
    // Safely get the brandUnits from the request body.
    const brandUnits = req.body.filters?.brandUnits;
    
    let whereClause = '';
    const replacements = {};

    // If units are provided in the filter, build a WHERE clause.
    // If not, the clause remains empty, and the report runs for all units.
    if (brandUnits && brandUnits.length > 0) {
      whereClause = `
        WHERE
            ISNULL(p.Unit, a.Unit) IN (:brandUnits)
      `;
      replacements.brandUnits = brandUnits;
    }

    // --- The Full SQL Query ---
    // This is our perfected query from the previous steps, now inside a template literal.
    const fullQuery = `
      -- Use a Common Table Expression (CTE) to make the query readable and modular.
      WITH PlanData AS (
          SELECT
              Unit, Department, Category, SubCategory, Designation,
              SUM(Plan1) AS PlanCount
          FROM 
              [DerikDB].[dbo].[Hr_120_Designation_Plan]
          WHERE Active = 1
          GROUP BY Unit, Department, Category, SubCategory, Designation
      ),
      ActualData AS (
          SELECT
              Unit, Department, Category, subcategory AS SubCategory, Designation,
              COUNT(*) AS ActualCount
          FROM 
              [DerikDB].[dbo].[Com_16_Employee_Basic]
          WHERE status = 'Y'
          GROUP BY Unit, Department, Category, subcategory, Designation
      )
      
      -- Main query to combine, calculate, and present the data.
      SELECT
          ISNULL(p.Unit, a.Unit) AS Unit,
          ISNULL(p.Department, a.Department) AS Department,
          ISNULL(p.Category, a.Category) AS Category,
          ISNULL(p.SubCategory, a.SubCategory) AS SubCategory,
          ISNULL(p.Designation, a.Designation) AS Designation,
          company.BrandName AS Brand,
          company.Divsion AS Division,
          ISNULL(p.PlanCount, 0) AS [Plan],
          ISNULL(a.ActualCount, 0) AS [Actual],
          (ISNULL(p.PlanCount, 0) - ISNULL(a.ActualCount, 0)) AS [Vacancy_Or_Excess]
      FROM 
          PlanData p
      FULL OUTER JOIN 
          ActualData a ON
              UPPER(TRIM(p.Unit)) = UPPER(TRIM(a.Unit))
              AND UPPER(TRIM(p.Department)) = UPPER(TRIM(a.Department))
              AND UPPER(TRIM(p.Designation)) = UPPER(TRIM(a.Designation))
              AND ISNULL(UPPER(TRIM(p.Category)), '') = ISNULL(UPPER(TRIM(a.Category)), '')
              AND ISNULL(UPPER(TRIM(p.SubCategory)), '') = ISNULL(UPPER(TRIM(a.SubCategory)), '')
      LEFT JOIN 
          [DerikDB].[dbo].[Com_3_Company_Name_Master] AS company 
          ON UPPER(TRIM(ISNULL(p.Unit, a.Unit))) = UPPER(TRIM(company.Unit_Master))
      
      -- Dynamically insert the WHERE clause here
      ${whereClause}

      ORDER BY
          Brand, Division, Department, Category, SubCategory, Designation;
    `;

    // --- Execute Query and Send Response ---
    const results = await db.query(fullQuery, {
      replacements, // Safely replaces :brandUnits with the array
      type: QueryTypes.SELECT
    });

    res.status(200).json({
      success: true,
      message: 'Plan vs. Actual report generated successfully',
      data: results
    });

  } catch (error) {
    console.error('Error generating Plan vs. Actual report:', error);
    res.status(500).json({
      success: false,
      message: 'Internal Server Error',
    });
  }
};



const getSalesExecutiveActivity = async (req, res) => {
  try {
    const { filters } = req.body;
    if (!filters || (!filters.brands && !filters.bUnits)) {
      return errorResponse(res, 'At least one filter (brands or bUnits) is required.', 400);
    }


    const orConditions = [];

    // Condition 1: Check for brand matches
    if (filters.brands && filters.brands.length > 0) {
      orConditions.push({ '$Company.brandName$': { [Op.in]: filters.brands } });
    }

    // Condition 2: Check for bUnit matches
    if (filters.bUnits && filters.bUnits.length > 0) {
      orConditions.push({ BUnit: { [Op.in]: filters.bUnits } });
    }


    // Start with the m designation filter.
    const finalWhere = {
        Designation: 'SALES EXECUTIVE'
    };

    // If there are brand/bUnit filters, add them as a sub-group with Op.or
    if (orConditions.length > 0) {
        finalWhere[Op.or] = orConditions;
    }


    const employees = await EmployeeBasic.findAll({
      attributes: [
        'EmployeeID', 'Name', 'BUnit', 'Location',
        'Designation', 'status', 'JoiningDate'
      ],
      include: [{
        model: Company,
        attributes: ['brandName'],
        required: false // MUST be a LEFT JOIN for the OR logic to work correctly
      }],
      where: finalWhere, // Our where clause is now { Designation: '...', [Op.or]: [...] }
      order: [
        [{ model: Company }, 'brandName', 'ASC'],
        ['BUnit', 'ASC'],
        ['Name', 'ASC']
      ],
    });

    const reportData = employees.map(emp => {
      return {
        employeeId: emp.EmployeeID,
        name: emp.Name,
        bUnit: emp.BUnit,
        location: emp.Location,
        designation: emp.Designation,
        status: emp.status,
        joiningDate: emp.JoiningDate,
        brandName: emp.Company ? emp.Company.brandName : 'N/A',
      };
    });

    return successResponse(res, 'Sales Executive activity report generated successfully.', reportData);

  } catch (error) {
    console.error('Error generating Sales Executive activity report:', error);
    return errorResponse(res, 'Server Error: Could not generate report', 500);
  }
};


// const getSalesExecutiveActivity = async (req, res) => {
//   try {
//     const { filters } = req.body;
//     if (!filters) {
//       return errorResponse(res, 'Filters are required.', 400);
//     }
    

//     const companyWhere = {};
//     if (filters.brands && filters.brands.length > 0) {
//       companyWhere.brandName = { [Op.in]: filters.brands };
//     }
//     if (filters.locations && filters.locations.length > 0) {
//       // Assuming 'locations' from frontend corresponds to 'locationdealer'
//       companyWhere.locationdealer = { [Op.in]: filters.locations };
//     }

//     // This is the primary 'where' clause for the EmployeeBasic table
//     const employeeWhere = {
//       designation: 'EXECUTIVE - SALES',
//       status: 'Active'
//     };
//     // --- CORRECTION 2: Filter by 'BUnit' directly on the EmployeeBasic table ---
//     if (filters.businessUnits && filters.businessUnits.length > 0) {
//       employeeWhere.BUnit = { [Op.in]: filters.businessUnits };
//     }

//     // --- CORRECTION 1: Improved logic for the conditional check ---
//     // Now it checks if the employee was hired *before* the period started
//     // AND if they had any attendance *within* that period.
//     const checkAttribute = (months) => {
//       const periodStartDate = `DATE(NOW() - INTERVAL '${months} MONTH')`;
//       return [
//         Sequelize.literal(`
//           CASE
//             -- If employee joined after the period started, they are not applicable for this check
//             WHEN "EmployeeBasic"."JoiningDate" > ${periodStartDate} THEN 'NA'
//             -- If they were employed during the period, check for attendance
//             ELSE (
//               CASE
//                 -- Check if at least one attendance record exists in the period
//                 WHEN EXISTS (
//                   SELECT 1
//                   FROM "Hr_Attendance" AS A
//                   WHERE A."EmployeeID" = "EmployeeBasic"."EmployeeID"
//                     AND A."AttendanceDate" >= ${periodStartDate}
//                 ) THEN 'Y'
//                 ELSE 'N'
//               END
//             )
//           END
//         `),
//         `${months}m_check`
//       ];
//     };

//     const employees = await EmployeeBasic.findAll({
//       attributes: [
//         ['employeeId', 'employeeId'],
//         ['name', 'name'],
//         ['JoiningDate', 'joiningDate'], 
        
//         [Sequelize.col('Company.BrandName'), 'brandName'],
//         [Sequelize.col('Company.locationdealer'), 'location'],
        
//         ['BUnit', 'businessUnit'],
//         checkAttribute(3),
//         checkAttribute(6),
//         checkAttribute(9),
//         checkAttribute(12),
//       ],
      
//       include: [
//         {
//           model: Company,
//           attributes: [], 
//           where: companyWhere,
 
//           required: (filters.brands?.length > 0 || filters.locations?.length > 0),
//         },
//       ],
//       where: employeeWhere, 
      
//       order: [['name', 'ASC']],
//     });

//     const finalReport = employees.map(emp => ({
//       employeeId: emp.get('employeeId'),
//       name: emp.get('name'),
//       joiningDate: emp.get('joiningDate'),
//       brand: emp.Company?.get('brandName') || 'N/A',
//       location: emp.Company?.get('location') || 'N/A',
//       businessUnit: emp.get('businessUnit'),
//       check3m: emp.get('3m_check'),
//       check6m: emp.get('6m_check'),
//       check9m: emp.get('9m_check'),
//       check12m: emp.get('12m_check'),
//     }));

//     return successResponse(res, 'Sales executive activity report generated successfully.', finalReport);

//   } catch (error) {
//     console.error('Error generating sales executive activity report:', error);
//     return errorResponse(res, 'Server Error: Could not generate report', 500);
//   }
// };

const getEmployeeList = async (req, res) => {
  try {
    const { filters } = req.body;
    if (!filters || (!filters.brands && !filters.bUnits)) {
      return errorResponse(res, 'At least one filter (brands or bUnits) is required.', 400);
    }

    // --- Build Dynamic 'where' Clauses ---
    const companyWhere = {};
    if (filters.brands && filters.brands.length > 0) {
      companyWhere.brandName = { [Op.in]: filters.brands };
    }

    const employeeWhere = {};
    if (filters.bUnits && filters.bUnits.length > 0) {
      employeeWhere.BUnit = { [Op.in]: filters.bUnits };
    }

    // Determine if the join to Company should be required (INNER) or optional (LEFT)
    const isCompanyJoinRequired = filters.brands && filters.brands.length > 0;

    const employees = await EmployeeBasic.findAll({
      // **FIX 1: Explicitly select all required top-level attributes.**
      // This ensures we get all the data from the EmployeeBasic table.
      attributes: [
        'EmployeeID',
        'Name',
        'BUnit',
        'Location',
        'Designation',
        'status',
        'JoiningDate'
      ],
      include: [{
        model: Company,
        // **FIX 2: Select brandName and make it clear this is the only attribute from Company.**
        attributes: ['brandName'],
        where: companyWhere,
        required: isCompanyJoinRequired // Use our clear boolean variable
      }],
      where: employeeWhere,
      order: [
        // Sequelize 6 syntax for ordering by included model
        [{ model: Company }, 'brandName', 'ASC'],
        ['BUnit', 'ASC'],
        ['Name', 'ASC']
      ],
    });

    // **FIX 3: More robust mapping logic.**
    // This logs a warning if an employee is found without a matching company, which helps debugging.
    const reportData = employees.map(emp => {
      // Check if the included Company model exists on the result
      if (!emp.Company && isCompanyJoinRequired) {
          // This case should not happen with an INNER JOIN (required: true),
          // but it's good defensive programming.
          console.warn(`Employee ${emp.EmployeeID} was returned from an INNER JOIN but has no Company model.`);
      }

      return {
        
        employeeId: emp.EmployeeID,
        name: emp.Name,
        bUnit: emp.BUnit,
        location: emp.Location,
        designation: emp.Designation,
        status: emp.status,
        joiningDate: emp.JoiningDate,
        brandName: emp.Company ? emp.Company.brandName : 'N/A',
      };
    });

    return successResponse(res, 'Employee list generated successfully.', reportData);

  } catch (error) {
    console.error('Error generating employee list report:', error);
    return errorResponse(res, 'Server Error: Could not generate report', 500);
  }
};





module.exports = {
  generatePlanVsActualReport,
  generateReport,
  generatePlanActualReport,
  getPlanReport,
  getSalesExecutiveActivity,
  getEmployeeList
};