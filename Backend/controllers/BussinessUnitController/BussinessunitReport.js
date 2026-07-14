
const { Sequelize, Op, QueryTypes } = require('sequelize');
const sequelize = require('../../config/db');
const { successResponse, errorResponse } = require('../../helper/helper.js');


const Bussinessunit_summary = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit, Designation } = req.body;

    if (!Bussinessunit || !Designation) {
      return errorResponse(res, "Bussinessunit and Designation are required", 400);
    }

    const sql = `
;WITH PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.BrandName,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE bu.Business_unit IN (:Bussinessunit)
    AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation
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
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    WHERE em.BUnit IN (:Bussinessunit)
      AND em.Designation IN (:Designation)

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
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND em.BUnit IN (:Bussinessunit)	
      AND em.Designation IN (:Designation)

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
        Excess
    FROM (
        SELECT * FROM ActualAgg
        UNION ALL
        SELECT * FROM NonPlanEmployees
    ) x
),
MainAgg AS (
    SELECT 
        COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
        COALESCE(p.BrandName, a.BrandName) AS BrandName,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
        ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
        SUM(ISNULL(a.Excess, 0)) AS Excess
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
        ON p.BusinessUnit = a.BusinessUnit
       AND p.Department   = a.Department
       AND p.Designation  = a.Designation
       AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
       AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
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
    m.*,
    STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
    STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
    
    -- 🆕 New Calculated Fields:
    (m.Actual - m.Excess) AS Matched,
    (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy

FROM MainAgg m
LEFT JOIN (
    SELECT DISTINCT
        BusinessUnit,
        Department,
        Category,
        SubCategory,
        Designation,
        EmployeeID,
        EmployeeName
    FROM CombinedActual
) e 
    ON m.BusinessUnit = e.BusinessUnit
   AND m.Department = e.Department
   AND m.Designation = e.Designation
   AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
   AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
GROUP BY 
    m.BusinessUnit, 
    m.BrandName, 
    m.Department, 
    m.Category, 
    m.SubCategory, 
    m.Designation, 
    m.TotalPlan, 
    m.Actual, 
    m.TotalVacancy, 
    m.Excess
ORDER BY m.Designation;


    `;

    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit, Designation },
      type: QueryTypes.SELECT,
    });

    return successResponse(res, 'Business unit summary fetched successfully', results);
  } catch (error) {
    console.error('Error in Bussinessunit_summary:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

const getBusinessUnitDetails = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit, Designation } = req.body;

    if (!Bussinessunit || !Designation) {
      return errorResponse(res, "Bussinessunit and Designation are required", 400);
    }

    const sql = `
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
    JOIN Com_198_Business_Unit bu  ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE bu.Business_unit IN (:Bussinessunit)
      AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
),
ActualAgg AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
        em.Department,
        em.Category,
        em.SubCategory,
        em.SubText,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    JOIN Com_198_Business_Unit bu ON em.BUnit = bu.Business_unit
    WHERE em.BUnit IN (:Bussinessunit)
      AND em.Designation IN (:Designation)
      AND em.Status = 'Y'
      AND ISNULL(em.Excess,0) = 0  
)
SELECT 
    p.BusinessUnit,
    p.BrandName,
    p.Department,
    p.Category,
    p.SubCategory,
    p.Designation,
    p.TotalPlan,
    p.Rowid,
    COUNT(a.EmployeeID) AS Actual,
    STRING_AGG(CAST(a.EmployeeID AS NVARCHAR(MAX)), ', ')   AS EmployeeIDs,
    STRING_AGG(CAST(a.EmployeeName AS NVARCHAR(MAX)), ', ') AS EmployeeNames,
    STRING_AGG(CAST(a.SubText AS NVARCHAR(MAX)), ', ')      AS SubTexts

FROM PlanData p
LEFT JOIN ActualAgg a
       ON p.BusinessUnit = a.BusinessUnit
      AND p.Department   = a.Department
      AND p.Designation  = a.Designation
      AND ISNULL(p.Category,'N/A')   = ISNULL(a.Category,'N/A')
      AND ISNULL(p.SubCategory,'N/A')= ISNULL(a.SubCategory,'N/A')
WHERE p.TotalPlan > 0
GROUP BY 
    p.BusinessUnit, p.BrandName, 
    p.Department, p.Category, 
    p.SubCategory, p.Designation,
    p.TotalPlan, p.Rowid
ORDER BY 
p.BusinessUnit,
p.Rowid;

    `;

    
//       const sql = `
//  ;WITH PlanData AS (
//         SELECT 
//             bu.Business_unit AS BusinessUnit,
//             cm.BrandName,
//             dp.Department,
//             dp.Category,
//             dp.SubCategory,
//             dp.Designation,
//             dp.Rowid,
//             SUM(dp.Plan1) AS TotalPlan
//         FROM Hr_120_Designation_Plan dp
//         JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
//         JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
//         WHERE bu.Business_unit IN (:Bussinessunit)
//         AND dp.Designation IN (:Designation)
//         GROUP BY 
//             bu.Business_unit, cm.BrandName, 
//             dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
//     ),
//     ActualAgg AS (
//         SELECT 
//             em.BUnit AS BusinessUnit,
//             cm.BrandName,
//             em.Department,
//             em.Category,
//             em.SubCategory,
//             em.Designation,
//             em.EmployeeID,
//             em.Name AS EmployeeName,
//             ISNULL(em.Excess,0) AS Excess
//         FROM Com_16_Employee_Basic em
//         JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//         WHERE em.BUnit IN (:Bussinessunit)
//         AND em.Designation IN (:Designation)
//         AND em.Status = 'Y'
//     ),
//     NonPlanEmployees AS (
//         SELECT 
//             em.BUnit AS BusinessUnit,
//             cm.BrandName,
//             em.Department,
//             em.Category,
//             em.SubCategory,
//             em.Designation,
//             em.EmployeeID,
//             em.Name AS EmployeeName,
//             ISNULL(em.Excess,0) AS Excess
//         FROM Com_16_Employee_Basic em
//         JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//         LEFT JOIN Hr_120_Designation_Plan dp  
//             ON em.BUnit = dp.BUnit
//             AND em.Department = dp.Department
//             AND em.Designation = dp.Designation
//             AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
//             AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
//         WHERE em.Status = 'Y'
//         AND dp.BUnit IS NULL
//         AND ISNULL(em.Excess, 0) <> 0
//         AND em.BUnit IN (:Bussinessunit)
//         AND em.Designation IN (:Designation)
//     ),
//     CombinedActual AS (
//         SELECT DISTINCT 
//             BusinessUnit,
//             BrandName,
//             Department,
//             Category,
//             SubCategory,
//             Designation,
//             EmployeeID,
//             EmployeeName,
//             Excess
//         FROM (
//             SELECT * FROM ActualAgg
//             UNION ALL
//             SELECT * FROM NonPlanEmployees
//         ) x
//     ),
//     MainAgg AS (
//         SELECT 
//             COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
//             COALESCE(p.BrandName, a.BrandName) AS BrandName,
//             COALESCE(p.Department, a.Department) AS Department,
//             COALESCE(p.Category, a.Category) AS Category,
//             COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
//             COALESCE(p.Designation, a.Designation) AS Designation,
//             ISNULL(p.TotalPlan, 0) AS TotalPlan,
//             COUNT(DISTINCT a.EmployeeID) AS Actual,
//             ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
//             SUM(ISNULL(a.Excess, 0)) AS Excess,
//             p.Rowid
//         FROM PlanData p
//         FULL OUTER JOIN CombinedActual a
//             ON p.BusinessUnit = a.BusinessUnit
//             AND p.Department   = a.Department
//             AND p.Designation  = a.Designation
//             AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
//             AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
//         GROUP BY 
//             COALESCE(p.BusinessUnit, a.BusinessUnit),
//             COALESCE(p.BrandName, a.BrandName),
//             COALESCE(p.Department, a.Department),
//             COALESCE(p.Category, a.Category),
//             COALESCE(p.SubCategory, a.SubCategory),
//             COALESCE(p.Designation, a.Designation),
//             p.TotalPlan,
//             p.Rowid
//     )
//     SELECT 
//         m.*,
//         STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
//         STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
//         (m.Actual - m.Excess) AS Matched,
//         (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy
//     FROM MainAgg m
//     LEFT JOIN (
//         SELECT DISTINCT
//             BusinessUnit,
//             Department,
//             Category,
//             SubCategory,
//             Designation,
//             EmployeeID,
//             EmployeeName
//         FROM CombinedActual
//     ) e 
//         ON m.BusinessUnit = e.BusinessUnit
//         AND m.Department = e.Department
//         AND m.Designation = e.Designation
//         AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
//         AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
//        WHERE (m.TotalPlan > 0)
//     GROUP BY 
//         m.BusinessUnit, 
//         m.BrandName, 
//         m.Department, 
//         m.Category, 
//         m.SubCategory, 
//         m.Designation, 
//         m.TotalPlan, 
//         m.Actual, 
//         m.TotalVacancy, 
//         m.Excess,
//         m.Rowid
//     ORDER BY 
// 	m.Designation, 
// 	m.Rowid;


//     `;

    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit, Designation },
      type: QueryTypes.SELECT,
    });

    return successResponse(res, 'Business unit details fetched successfully.', results);
  } catch (error) {
    console.error('Error in getBusinessUnitDetails:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

const Bunitexcessplan = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit, Designation } = req.body;

    if (!Bussinessunit || !Designation) {
      return errorResponse(res, "Bussinessunit and Designation are required", 400);
    }

    const sql = `
SELECT 
    cm.BrandName,
    em.EmployeeID,
    em.Name,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.Subcategory,
    em.Designation,
    dp.Plan1,
    COUNT(*) OVER (
        PARTITION BY em.BUnit, em.Department, em.Category, em.Subcategory, em.Designation
    ) AS Actual
FROM Com_16_Employee_Basic em
LEFT JOIN Hr_120_Designation_Plan dp  
       ON em.BUnit = dp.BUnit
      AND em.Department = dp.Department
      AND em.Designation = dp.Designation
      AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A') 
      AND ISNULL(em.Subcategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A') 
INNER JOIN Com_3_Company_Name_Master cm 
       ON em.Unit = cm.Company_Name
WHERE em.Status = 'Y' 
  AND ISNULL(em.Excess, 0) <> 0  -- include all excess employees
  AND em.BUnit IN (:Bussinessunit)
  AND em.Designation IN (:Designation)
ORDER BY
em.BUnit, 
dp.Rowid;


    `;

    // Run the query with replacements for the parameter arrays
    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit, Designation },
      type: QueryTypes.SELECT,
    });
    return successResponse(res, 'Bussiness unit Excess Report fetched successfully.', results);
  } catch (error) {
    console.error('Error in BunitexcessZeroplan:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

const BunitexcessZeroplan = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit, Designation } = req.body;

    if (!Bussinessunit || !Designation) {
      return res.status(400).json({
        success: false,
        message: "Bussinessunit and Designation are required"
      });
    }

    const sql = `
SELECT 
    cm.BrandName,
    em.EmployeeID,
    em.Name,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.Subcategory,
    em.Designation,
    dp.Plan1,
    COUNT(em.EmployeeID) OVER(PARTITION BY em.BUnit, em.Department, em.Designation, em.Category, em.SubCategory) AS Actual
FROM Com_16_Employee_Basic em
INNER JOIN Hr_120_Designation_Plan dp 
       ON em.BUnit = dp.BUnit
      AND em.Department = dp.Department
      AND em.Designation = dp.Designation
      AND ISNULL(em.Category, 'N/A')   = ISNULL(dp.Category, 'N/A') 
      AND ISNULL(em.Subcategory, 'N/A')= ISNULL(dp.SubCategory, 'N/A') 
INNER JOIN Com_3_Company_Name_Master cm 
       ON em.Unit = cm.Company_Name
WHERE em.Status = 'Y' 
   AND dp.Plan1 = 0
  AND ISNULL(em.Excess,0) = 0    
  AND em.BUnit  IN (:Bussinessunit)
  AND em.Designation IN (:Designation)
ORDER BY dp.Rowid;


    `;

    // Run the query with replacements for the parameter arrays
    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit, Designation },
      type: QueryTypes.SELECT,
    });

    return successResponse(res, 'Excess Zero Plan Report fetched successfully.', results);
  } catch (error) {
    console.error('Error in BunitexcessZeroplan:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

const Bunitexcesswithoutplan = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit, Designation } = req.body;

    if (!Bussinessunit || !Designation) {
      return errorResponse(res, "Bussinessunit and Designation are required", 400);
    }

    const sql = `
SELECT 
    cm.BrandName,
    em.EmployeeID,
    em.Name,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.subcategory,
    em.Designation,
    dp.Plan1,
    COUNT(*) OVER (
        PARTITION BY em.BUnit, em.Department, em.Category, em.subcategory, em.Designation
    ) AS Actual
FROM Com_16_Employee_Basic em
LEFT JOIN Hr_120_Designation_Plan dp  
       ON em.BUnit = dp.BUnit
      AND em.Department = dp.Department
      AND em.Designation = dp.Designation
      AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A') 
      AND ISNULL(em.subcategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A') 
INNER JOIN Com_3_Company_Name_Master cm 
       ON em.Unit = cm.Company_Name
WHERE em.Status = 'Y' 
  AND dp.Plan1 IS NULL
  AND ISNULL(em.Excess, 0) = 0   -- <-- Only employees without excess
  AND em.BUnit IN (:Bussinessunit) 
  AND em.Designation IN (:Designation)
ORDER BY dp.Rowid;

    `;

    // Run the query with replacements
    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit, Designation },
      type: QueryTypes.SELECT,
    });
    return successResponse(res, 'Excess without Plan Report fetched successfully.', results);
  } catch (error) {
    console.error('Error in Bunitexcesswithoutplan:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};



// ==== Excess and Vancancy Report with Employee Details ==== //


// const BunitexcessReport = async (req, res) => {
//   try {
//     // Extract from body instead of params
//     const { Bussinessunit } = req.body;

//     if (!Bussinessunit ) {
//       return successResponse(res, 400, "Bussinessunit is required");
//     }

//     const sql = `
// ;WITH PlanData AS (
//     SELECT 
//         bu.Business_unit AS BusinessUnit,
//         cm.BrandName,
//         dp.Department,
//         dp.Category,
//         dp.SubCategory,
//         dp.Designation,
//         dp.Rowid,
//         SUM(dp.Plan1) AS TotalPlan
//     FROM Hr_120_Designation_Plan dp
//     JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
//     JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
//     WHERE bu.Business_unit IN (:Bussinessunit)

//     GROUP BY 
//         bu.Business_unit, cm.BrandName, 
//         dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
// ),
// ActualAgg AS (
//     SELECT 
//         em.BUnit AS BusinessUnit,
//         cm.BrandName,
//         em.Department,
//         em.Category,
//         em.SubCategory,
//         em.Designation,
//         em.EmployeeID,
//         em.Name AS EmployeeName,
//         ISNULL(em.Excess,0) AS Excess
//     FROM Com_16_Employee_Basic em
//     JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//     WHERE em.BUnit IN (:Bussinessunit)

//       AND em.Status = 'Y'
// ),
// NonPlanEmployees AS (
//     SELECT 
//         em.BUnit AS BusinessUnit,
//         cm.BrandName,
//         em.Department,
//         em.Category,
//         em.SubCategory,
//         em.Designation,
//         em.EmployeeID,
//         em.Name AS EmployeeName,
//         ISNULL(em.Excess,0) AS Excess
//     FROM Com_16_Employee_Basic em
//     JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//     LEFT JOIN Hr_120_Designation_Plan dp  
//            ON em.BUnit = dp.BUnit
//           AND em.Department = dp.Department
//           AND em.Designation = dp.Designation
//           AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
//           AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
//     WHERE em.Status = 'Y'
//       AND dp.BUnit IS NULL
//       AND ISNULL(em.Excess, 0) <> 0
//       AND em.BUnit IN (:Bussinessunit)

// ),
// CombinedActual AS (
//     SELECT DISTINCT 
//         BusinessUnit,
//         BrandName,
//         Department,
//         Category,
//         SubCategory,
//         Designation,
//         EmployeeID,
//         EmployeeName,
//         Excess
//     FROM (
//         SELECT * FROM ActualAgg
//         UNION ALL
//         SELECT * FROM NonPlanEmployees
//     ) x
// ),
// MainAgg AS (
//     SELECT 
//         COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
//         COALESCE(p.BrandName, a.BrandName) AS BrandName,
//         COALESCE(p.Department, a.Department) AS Department,
//         COALESCE(p.Category, a.Category) AS Category,
//         COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
//         COALESCE(p.Designation, a.Designation) AS Designation,
//         ISNULL(p.TotalPlan, 0) AS TotalPlan,
//         COUNT(DISTINCT a.EmployeeID) AS Actual,
//         ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
//         SUM(ISNULL(a.Excess, 0)) AS Excess,
//         MAX(p.Rowid) AS Rowid  -- carry Rowid forward
//     FROM PlanData p
//     FULL OUTER JOIN CombinedActual a
//         ON p.BusinessUnit = a.BusinessUnit
//        AND p.Department   = a.Department
//        AND p.Designation  = a.Designation
//        AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
//        AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
//     GROUP BY 
//         COALESCE(p.BusinessUnit, a.BusinessUnit),
//         COALESCE(p.BrandName, a.BrandName),
//         COALESCE(p.Department, a.Department),
//         COALESCE(p.Category, a.Category),
//         COALESCE(p.SubCategory, a.SubCategory),
//         COALESCE(p.Designation, a.Designation),
//         p.TotalPlan
// )
// SELECT 
//     m.BusinessUnit,
//     m.BrandName,
//     m.Department,
//     m.Designation,
//     m.TotalPlan AS Plan1,
//     m.Actual,
//     m.Excess,
//     STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
//     STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames
// FROM MainAgg m
// LEFT JOIN (
//     -- Only Excess Employees
//     SELECT *
//     FROM CombinedActual
//     WHERE Excess > 0
// ) e
//     ON m.BusinessUnit = e.BusinessUnit
//    AND m.Department = e.Department
//    AND m.Designation = e.Designation
//    AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
//    AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
// GROUP BY 
//     m.BusinessUnit, 
//     m.BrandName, 
//     m.Department, 
//     m.Designation, 
//     m.TotalPlan, 
//     m.Actual, 
//     m.Excess,
//     m.Rowid
// ORDER BY m.Rowid;  



//     `;

//     // Run the query with replacements for the parameter arrays
//     const results = await sequelize.query(sql, {
//       replacements: { Bussinessunit },
//       type: QueryTypes.SELECT,
//     });

//     res.json({
//       success: true,
//       data: results,
//     });
//   } catch (error) {
//     console.error('Error in BunitexcessZeroplan:', error);
//     return errorResponse(res, 'Server Error', 500);
//   }
// };


const Bunit_summary = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit } = req.body;

    if (!Bussinessunit) {
      return errorResponse(res, "Bussinessunit is required", 400);
    }

    const sql = `
;WITH PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.BrandName,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE bu.Business_unit IN (:Bussinessunit)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation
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
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    WHERE em.BUnit IN (:Bussinessunit)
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
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND em.BUnit IN (:Bussinessunit)	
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
        Excess
    FROM (
        SELECT * FROM ActualAgg
        UNION ALL
        SELECT * FROM NonPlanEmployees
    ) x
),
MainAgg AS (
    SELECT 
        COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
        COALESCE(p.BrandName, a.BrandName) AS BrandName,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
        ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
        SUM(ISNULL(a.Excess, 0)) AS Excess
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
        ON p.BusinessUnit = a.BusinessUnit
       AND p.Department   = a.Department
       AND p.Designation  = a.Designation
       AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
       AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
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
    m.*,
    STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
    STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
    
    -- 🆕 New Calculated Fields:
    (m.Actual - m.Excess) AS Matched,
    (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy

FROM MainAgg m
LEFT JOIN (
    SELECT DISTINCT
        BusinessUnit,
        Department,
        Category,
        SubCategory,
        Designation,
        EmployeeID,
        EmployeeName
    FROM CombinedActual
) e 
    ON m.BusinessUnit = e.BusinessUnit
   AND m.Department = e.Department
   AND m.Designation = e.Designation
   AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
   AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
GROUP BY 
    m.BusinessUnit, 
    m.BrandName, 
    m.Department, 
    m.Category, 
    m.SubCategory, 
    m.Designation, 
    m.TotalPlan, 
    m.Actual, 
    m.TotalVacancy, 
    m.Excess
ORDER BY 
m.Designation;


    `;

    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit },
      type: QueryTypes.SELECT,
    });

    return successResponse(res, 'Business unit summary fetched successfully', results);
  } catch (error) {
    console.error('Error in Bussinessunit_summary:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

// const BunitexcessReport = async (req, res) => {
//   try {
//     // Extract from body instead of params
//     const { Bussinessunit } = req.body;

//     if (!Bussinessunit) {
//       return successResponse(res, "Bussinessunit is required", 400);
//     }

//     const sql = `
// ;WITH PlanData AS (
//     SELECT 
//         bu.Business_unit AS BusinessUnit,
//         cm.BrandName,
//         dp.Department,
//         dp.Category,
//         dp.SubCategory,
//         dp.Designation,
//         dp.Rowid,
//         SUM(dp.Plan1) AS TotalPlan
//     FROM Hr_120_Designation_Plan dp
//     JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
//     JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
//     WHERE bu.Business_unit IN (:Bussinessunit)
//     GROUP BY 
//         bu.Business_unit, cm.BrandName, 
//         dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
// ),

// -- 🟦 Actual Employees (With SubText)
// ActualAgg AS (
//     SELECT 
//         em.BUnit AS BusinessUnit,
//         cm.BrandName,
//         em.Department,
//         em.Category,
//         em.SubCategory,
//         em.SubText,
//         em.Designation,
//         em.EmployeeID,
//         em.Name AS EmployeeName,
//         ISNULL(em.Excess,0) AS Excess
//     FROM Com_16_Employee_Basic em
//     JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//     WHERE em.BUnit IN (:Bussinessunit)
//       AND em.Status = 'Y'
// ),

// -- 🟩 Non-Plan Employees (With SubText)
// NonPlanEmployees AS (
//     SELECT 
//         em.BUnit AS BusinessUnit,
//         cm.BrandName,
//         em.Department,
//         em.Category,
//         em.SubCategory,
//         em.SubText,
//         em.Designation,
//         em.EmployeeID,
//         em.Name AS EmployeeName,
//         ISNULL(em.Excess,0) AS Excess
//     FROM Com_16_Employee_Basic em
//     JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//     LEFT JOIN Hr_120_Designation_Plan dp  
//            ON em.BUnit = dp.BUnit
//           AND em.Department = dp.Department
//           AND em.Designation = dp.Designation
//           AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
//           AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
//     WHERE em.Status = 'Y'
//       AND dp.BUnit IS NULL
//       AND ISNULL(em.Excess, 0) <> 0
//       AND em.BUnit IN (:Bussinessunit)
// ),

// -- 🟨 Combine Both Actual + NonPlan
// CombinedActual AS (
//     SELECT DISTINCT 
//         BusinessUnit,
//         BrandName,
//         Department,
//         Category,
//         SubCategory,
//         SubText,
//         Designation,
//         EmployeeID,
//         EmployeeName,
//         Excess
//     FROM (
//         SELECT * FROM ActualAgg
//         UNION ALL
//         SELECT * FROM NonPlanEmployees
//     ) x
// ),

// -- 🟧 Main Aggregation
// MainAgg AS (
//     SELECT 
//         COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
//         COALESCE(p.BrandName, a.BrandName) AS BrandName,
//         COALESCE(p.Department, a.Department) AS Department,
//         COALESCE(p.Category, a.Category) AS Category,
//         COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
//         COALESCE(p.Designation, a.Designation) AS Designation,
//         ISNULL(p.TotalPlan, 0) AS TotalPlan,
//         COUNT(DISTINCT a.EmployeeID) AS Actual,
//         ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
//         SUM(ISNULL(a.Excess, 0)) AS Excess,
//         MAX(p.Rowid) AS Rowid
//     FROM PlanData p
//     FULL OUTER JOIN CombinedActual a
//         ON p.BusinessUnit = a.BusinessUnit
//        AND p.Department   = a.Department
//        AND p.Designation  = a.Designation
//        AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
//        AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
//     GROUP BY 
//         COALESCE(p.BusinessUnit, a.BusinessUnit),
//         COALESCE(p.BrandName, a.BrandName),
//         COALESCE(p.Department, a.Department),
//         COALESCE(p.Category, a.Category),
//         COALESCE(p.SubCategory, a.SubCategory),
//         COALESCE(p.Designation, a.Designation),
//         p.TotalPlan
// )

// -- 🟥 Final Output (with SubText)
// SELECT 
//     m.BusinessUnit,
//     m.BrandName,
//     m.Department,
//     m.Designation,
//     m.Category,
//     m.SubCategory,
//     m.TotalPlan AS Plan1,
//     m.Actual,
//     m.Excess,
//     STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
//     STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
//     STRING_AGG(ISNULL(e.SubText, ''), ', ') AS SubTexts
// FROM MainAgg m
// LEFT JOIN CombinedActual e
//     ON m.BusinessUnit = e.BusinessUnit
//    AND m.Department = e.Department
//    AND m.Designation = e.Designation
//    AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
//    AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
// WHERE m.Excess > 0 
// GROUP BY 
//     m.BusinessUnit, 
//     m.BrandName, 
//     m.Department, 
//     m.Designation,
//     m.Category,
//     m.SubCategory,
//     m.TotalPlan, 
//     m.Actual, 
//     m.Excess,
//     m.Rowid
// ORDER BY 
//     m.BusinessUnit,
//     m.Rowid;



//     `;

//     // Run the query with replacements for the parameter arrays
//     const results = await sequelize.query(sql, {
//       replacements: { Bussinessunit },
//       type: QueryTypes.SELECT,
//     });

//     // return successResponse(res, 'Excess Report fetched successfully.', results);
//     res.json({
//       success: true,
//       data: results,
//     });
//   } catch (error) {
//     console.error('Error in BunitexcessZeroplan:', error);
//     return errorResponse(res, 'Server Error', 500);
//   }
// };

const BunitexcessReport = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit } = req.body;

    if (!Bussinessunit) {
      return successResponse(res, "Bussinessunit is required", 400);
    }

    const sql = `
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
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE bu.Business_unit IN (:Bussinessunit)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
),

-- 🟦 Actual Employees (with SubText)
ActualAgg AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
        em.Department,
        em.Category,
        em.SubCategory,
        em.SubText,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess, 0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    WHERE em.BUnit IN (:Bussinessunit)
      AND em.Status = 'Y'
),

-- 🟩 Non-Plan Employees (no matching plan)
NonPlanEmployees AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
        em.Department,
        em.Category,
        em.SubCategory,
        em.SubText,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND em.BUnit IN (:Bussinessunit)
),

-- 🟨 Combine Actual + Non-Plan
CombinedActual AS (
    SELECT DISTINCT 
        BusinessUnit,
        BrandName,
        Department,
        Category,
        SubCategory,
        SubText,
        Designation,
        EmployeeID,
        EmployeeName,
        Excess
    FROM (
        SELECT * FROM ActualAgg
        UNION ALL
        SELECT * FROM NonPlanEmployees
    ) x
),

-- 🟧 Match Plan with Actuals (for Matched + Vacancy calculation)
MainAgg AS (
    SELECT 
        COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
        COALESCE(p.BrandName, a.BrandName) AS BrandName,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
        SUM(ISNULL(a.Excess, 0)) AS Excess,
        (COUNT(DISTINCT a.EmployeeID) - SUM(ISNULL(a.Excess, 0))) AS Matched,
        (ISNULL(p.TotalPlan, 0) - (COUNT(DISTINCT a.EmployeeID) - SUM(ISNULL(a.Excess, 0)))) AS Vacancy,
        MAX(p.Rowid) AS Rowid
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
        ON p.BusinessUnit = a.BusinessUnit
       AND p.Department   = a.Department
       AND p.Designation  = a.Designation
       AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
       AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
    GROUP BY 
        COALESCE(p.BusinessUnit, a.BusinessUnit),
        COALESCE(p.BrandName, a.BrandName),
        COALESCE(p.Department, a.Department),
        COALESCE(p.Category, a.Category),
        COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        p.TotalPlan
),

-- 🟥 Excess Only Data (Your existing new query)
ExcessOnly AS (
    SELECT 
        a.BusinessUnit,
        a.BrandName,
        a.Department,
        a.Designation,
        a.Category,
        a.SubCategory,
        STRING_AGG(a.EmployeeID, ', ') AS EmployeeIDs,
        STRING_AGG(a.EmployeeName, ', ') AS EmployeeNames,
        STRING_AGG(ISNULL(a.SubText, ''), ', ') AS SubTexts,
        SUM(a.Excess) AS Excess,
        MAX(p.Rowid) AS Rowid
    FROM CombinedActual a
    LEFT JOIN PlanData p 
      ON a.BusinessUnit = p.BusinessUnit
     AND a.Department = p.Department
     AND a.Designation = p.Designation
     AND ISNULL(a.Category, 'N/A') = ISNULL(p.Category, 'N/A')
     AND ISNULL(a.SubCategory, 'N/A') = ISNULL(p.SubCategory, 'N/A')
    WHERE a.Excess > 0
    GROUP BY 
        a.BusinessUnit, 
        a.BrandName, 
        a.Department, 
        a.Designation, 
        a.Category, 
        a.SubCategory
)

-- 🏁 FINAL SELECT: combine both for plan/matched/excess view
SELECT 
    m.BusinessUnit,
    m.BrandName,
    m.Department,
    m.Category,
    m.SubCategory,
    m.Designation,
    m.TotalPlan,
    m.Matched,
    m.Vacancy,
    ISNULL(e.Excess, 0) AS Excess,
    e.EmployeeIDs,
    e.EmployeeNames,
    e.SubTexts,
    m.Rowid
FROM MainAgg m
LEFT JOIN ExcessOnly e
  ON m.BusinessUnit = e.BusinessUnit
 AND m.Department = e.Department
 AND m.Designation = e.Designation
 AND ISNULL(m.Category, 'N/A') = ISNULL(e.Category, 'N/A')
 AND ISNULL(m.SubCategory, 'N/A') = ISNULL(e.SubCategory, 'N/A')
WHERE ISNULL(e.Excess, 0) > 0  
ORDER BY 
    m.BusinessUnit,
    m.Rowid;




    `;

    // Run the query with replacements for the parameter arrays
    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit },
      type: QueryTypes.SELECT,
    });

    // return successResponse(res, 'Excess Report fetched successfully.', results);
    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('Error in BunitexcessZeroplan:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

const BunitVacancyReport = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit } = req.body;

    if (!Bussinessunit) {
      return successResponse(res, "Bussinessunit is required", 400);
    }

    const sql = `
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
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE bu.Business_unit IN (:Bussinessunit)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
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
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    WHERE em.BUnit IN (:Bussinessunit)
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
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND em.BUnit IN (:Bussinessunit)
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
        COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
        COALESCE(p.BrandName, a.BrandName) AS BrandName,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
        ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
        SUM(ISNULL(a.Excess, 0)) AS Excess,
        MAX(p.Rowid) AS Rowid,
        STRING_AGG(a.SubText, ', ') AS SubTexts
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
        ON p.BusinessUnit = a.BusinessUnit
       AND p.Department   = a.Department
       AND p.Designation  = a.Designation
       AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
       AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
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
    (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy,
    m.SubTexts
FROM MainAgg m
WHERE (m.TotalPlan - (m.Actual - m.Excess)) > 0
ORDER BY 
 m.BusinessUnit,
m.Rowid;



    `;

    // Run the query with replacements for the parameter arrays
    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit },
      type: QueryTypes.SELECT,
    });
    // return successResponse(res, 'Vacancy Report fetched successfully.', results);
    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('Error in BunitexcessZeroplan:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

const BUVacancyDesigReport = async (req, res) => {
  try {
    // Extract from body instead of params
    const { Bussinessunit } = req.body;

    if (!Bussinessunit) {
      return successResponse(res, "Bussinessunit is required", 400);
    }

    const sql = `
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
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE bu.Business_unit IN (:Bussinessunit)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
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
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    WHERE em.BUnit IN (:Bussinessunit)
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
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND em.BUnit IN (:Bussinessunit)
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
        COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
        COALESCE(p.BrandName, a.BrandName) AS BrandName,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
        SUM(ISNULL(a.Excess, 0)) AS Excess,
        MAX(p.Rowid) AS Rowid
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
        ON p.BusinessUnit = a.BusinessUnit
       AND p.Department   = a.Department
       AND p.Designation  = a.Designation
       AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
       AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
    GROUP BY 
        COALESCE(p.BusinessUnit, a.BusinessUnit),
        COALESCE(p.BrandName, a.BrandName),
        COALESCE(p.Department, a.Department),
        COALESCE(p.Category, a.Category),
        COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        p.TotalPlan
),
-- ✅ Final Summary per BusinessUnit + Department + Designation
Summary AS (
    SELECT 
        BusinessUnit,
        MAX(BrandName) AS BrandName,
        Department,
        Designation,
        SUM(TotalPlan) AS TotalPlan,
        SUM(Actual) AS Actual,
        SUM(Excess) AS Excess,
        SUM(TotalPlan - (Actual - Excess)) AS Vacancy
    FROM MainAgg
    GROUP BY 
        BusinessUnit,
        Department,
        Designation
)
SELECT 
    BusinessUnit,
    BrandName,
    Department,
    Designation,
    TotalPlan,
    Actual,
    Excess,
    (Actual - Excess) AS Matched,
    Vacancy
FROM Summary
WHERE (TotalPlan - (Actual - Excess)) > 0
--WHERE Designation = 'EXECUTIVE - SALES'
--ORDER BY 
--    BusinessUnit,
--    Department,
--    Designation;

ORDER BY 
 BusinessUnit,
 CASE Department
        WHEN 'SALES' THEN 1
        WHEN 'SALES SUPPORT' THEN 2
        WHEN 'SERVICE' THEN 3
        WHEN 'SERVICE SUPPORT' THEN 4
        WHEN 'OPERATIONS' THEN 5
		   ELSE 6
    END,

 CASE Designation
        WHEN 'GM - SALES' THEN 1
        WHEN 'AGM - SALES' THEN 2
        WHEN 'SR. MANAGER - SALES' THEN 3
        WHEN 'MANAGER - SALES' THEN 4
        WHEN 'ASSISTANT MANAGER - SALES' THEN 5
        WHEN 'TRAINER - SALES' THEN 6
        WHEN 'INCHARGE - SHOWROOM SALES' THEN 7
        WHEN 'EXECUTIVE HOSTESS - SALES' THEN 8
        WHEN 'TEAM LEADER - SALES' THEN 9
        WHEN 'SR EXECUTIVE - SALES' THEN 10
        WHEN 'EXECUTIVE - SALES' THEN 11
        WHEN 'EXECUTIVE TRAINEE - SALES' THEN 12
        WHEN 'TERRITORY MANAGER' THEN 13
        WHEN 'TEAM LEADER - EVALUATOR' THEN 14
        WHEN 'EXECUTIVE - EVALUATOR' THEN 15
        WHEN 'MANAGER - DIGITAL' THEN 16
        WHEN 'EXECUTIVE - DIGITAL' THEN 17
        WHEN 'HOME INSTALLOR' THEN 18
        WHEN 'MANAGER - SALES ADMIN' THEN 19
        WHEN 'OFFICER - SALES ADMIN' THEN 20
        WHEN 'EXECUTIVE - SALES ADMIN' THEN 21
        WHEN 'MANAGER - MARKETING' THEN 22
        WHEN 'MANAGER - RETAIL FINANCE' THEN 23
        WHEN 'OFFICER - RETAIL FINANCE' THEN 24
        WHEN 'EXECUTIVE - RETAIL FINANCE' THEN 25
        WHEN 'MANAGER - CUSTOMER CARE' THEN 26
        WHEN 'OFFICER - CUSTOMER CARE' THEN 27
        WHEN 'EXECUTIVE - CUSTOMER CARE' THEN 28
        WHEN 'MANAGER - ACCESSORIES' THEN 29
        WHEN 'INCHARGE - ACCESSORIES' THEN 30
        WHEN 'EXECUTIVE - ACCESSORIES' THEN 31
        WHEN 'CO-ORDINATOR - VEHICLE DELIVERY' THEN 32
        WHEN 'EXECUTIVE - VEHICLE DELIVERY' THEN 33
        WHEN 'CO-ORDINATOR - TEST DRIVE' THEN 34
        WHEN 'EXECUTIVE - VEHICLE REGISTRATION' THEN 35
        WHEN 'TEAM LEADER - TELECALLER' THEN 36
        WHEN 'EXECUTIVE - TELECALLER' THEN 37
        WHEN 'EXECUTIVE - BACK OFFICE' THEN 38
        WHEN 'DRIVER' THEN 39
        WHEN 'GM - SERVICE' THEN 40
        WHEN 'AGM - SERVICE' THEN 41
        WHEN 'SR. MANAGER - SERVICE' THEN 42
        WHEN 'MANAGER - SERVICE' THEN 43
        WHEN 'ASSISTANT MANAGER - SERVICE' THEN 44
        WHEN 'CUSTOMER RELATIONSHIP MANAGER' THEN 45
        WHEN 'INCHARGE - FRONT OFFICE' THEN 46
        WHEN 'EXECUTIVE HOSTESS - SERVICE' THEN 47
        WHEN 'ADVISOR - SERVICE' THEN 48
        WHEN 'ADVISOR - TRAINEE' THEN 49
        WHEN 'WORKS MANAGER' THEN 50
        WHEN 'TECHNICIAN - L3' THEN 51
        WHEN 'TECHNICIAN - L2' THEN 52
        WHEN 'TECHNICIAN - L1' THEN 53
        WHEN 'TECHNICIAN - TRAINEE' THEN 54
        WHEN 'TECHNICIAN - ELECTRICIAN' THEN 55
        WHEN 'TECHNICIAN - AC' THEN 56
        WHEN 'TECHNICIAN - ACCESSORIES' THEN 57
        WHEN 'ROAD TESTER' THEN 58
        WHEN 'FINAL INSPECTOR' THEN 59
        WHEN 'DIAGONISER SERVICE' THEN 60
        WHEN 'CONTROLLER - QUALITY' THEN 61
        WHEN 'CONTROLLER - WORKSHOP' THEN 62
        WHEN 'INCHARGE - PDI' THEN 63
        WHEN 'TECHNICIAN - PDI - L1' THEN 64
        WHEN 'INCHARGE - WASHING' THEN 65
        WHEN 'TRAINEE - WASHING' THEN 66
        WHEN 'MANAGER - BODYSHOP' THEN 67
        WHEN 'INCHARGE - BODYSHOP' THEN 68
        WHEN 'TECNICIAN - DENTER' THEN 69
        WHEN 'DENTER TRAINEE' THEN 70
        WHEN 'TECHNICIAN - PAINTER' THEN 71
        WHEN 'PAINTER - TRAINEE' THEN 72
        WHEN 'MANAGER - SPARE PARTS' THEN 73
        WHEN 'INCHARGE - SPARE PARTS' THEN 74
        WHEN 'SPARE PARTS - ASSISTANT' THEN 75
        WHEN 'INCHARGE - WARRANTY' THEN 76
        WHEN 'EXECUTIVE - WARRANTY' THEN 77
        WHEN 'INCHARGE - INSURANCE' THEN 78
        WHEN 'EXECUTIVE - INSURANCE' THEN 79
        WHEN 'EXECUTIVE - MARKETING' THEN 80
        WHEN 'GM - COMMERCIAL' THEN 81
        WHEN 'MANAGER - COMMERCIAL' THEN 82
        WHEN 'EXECUTIVE - COMMERCIAL' THEN 83
        WHEN 'MANAGER - ADMIN & HR' THEN 84
        WHEN 'OFFICER - ADMIN & HR' THEN 85
        WHEN 'EXECUTIVE - ADMIN & HR' THEN 86
        WHEN 'OFFICER - PUBLIC RELATION' THEN 87
        WHEN 'MANAGER - FINANCE & ACCOUNTS' THEN 88
        WHEN 'OFFICER - FINANCE & ACCOUNTS' THEN 89
        WHEN 'EXECUTIVE - FINANCE & ACCOUNTS' THEN 90
        WHEN 'INCHARGE - YARD' THEN 91
        WHEN 'EXECUTIVE - CASHIER' THEN 92
        WHEN 'HOUSE KEEPING' THEN 93
        WHEN 'SECURITY' THEN 94
        WHEN 'COOK' THEN 95
        ELSE 999 -- any other designation
    END;



    `;

    // Run the query with replacements for the parameter arrays
    const results = await sequelize.query(sql, {
      replacements: { Bussinessunit },
      type: QueryTypes.SELECT,
    });
    // return successResponse(res, 'Vacancy Report fetched successfully.', results);
    res.json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error('Error in BunitexcessZeroplan:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};


module.exports = {
  Bussinessunit_summary,
  getBusinessUnitDetails,
  BunitexcessZeroplan,
  Bunitexcesswithoutplan,
  Bunitexcessplan,
  BunitexcessReport,
  BunitVacancyReport,
  Bunit_summary,

  BUVacancyDesigReport
};

