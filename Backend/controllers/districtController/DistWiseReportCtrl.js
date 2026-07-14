const { successResponse, errorResponse } = require('../../helper/helper');
const sequelize = require('../../config/db');
const { QueryTypes } = require('sequelize');


const getDistrictsummary = async (req, res) => {
    try {
        // Extract from body instead of params
        const { Bussinessunit, Designation, District } = req.body;

        if (!Bussinessunit || !Designation || !District) {
            return errorResponse(res, "Bussinessunit, Designation and District are required", 400);
        }


        //   const sql = `
        // ;WITH LocationData AS (
        //     SELECT DISTINCT Unit, District
        //     FROM Com_7_Location_Master
        // ),

        // PlanData AS (
        //     SELECT 
        //         bu.Business_unit AS BusinessUnit,
        //         cm.BrandName,
        //         dp.Department,
        //         dp.Category,
        //         dp.SubCategory,
        //         dp.Designation,
        //         SUM(dp.Plan1) AS TotalPlan
        //     FROM Hr_120_Designation_Plan dp
        //     JOIN Com_198_Business_Unit bu 
        //         ON dp.BUnit = bu.Business_unit
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON bu.Unit = cm.Company_Name

        //         	JOIN Com_7_Location_Master lm
        // 	    ON bu.Unit = lm.Unit
        //     WHERE 
        // 	     lm.Unit IN (:District)
        //  AND bu.Business_unit IN (:Bussinessunit)
        //       AND dp.Designation IN (:Designation)
        //     GROUP BY 
        //         bu.Business_unit, cm.BrandName, 
        //         dp.Department, dp.Category, dp.SubCategory, dp.Designation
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
        //         ISNULL(em.Excess,0) AS Excess,
        //         lm.District
        //     FROM Com_16_Employee_Basic em
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON em.Unit = cm.Company_Name
        //     LEFT JOIN LocationData lm 
        //         ON em.Unit = lm.Unit
        //     WHERE em.Status = 'Y'
        //       AND em.BUnit IN (:Bussinessunit)
        //       AND em.Designation IN (:Designation)
        //       AND lm.District IN (:District)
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
        //         ISNULL(em.Excess,0) AS Excess,
        //         lm.District
        //     FROM Com_16_Employee_Basic em
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON em.Unit = cm.Company_Name
        //     LEFT JOIN Hr_120_Designation_Plan dp  
        //            ON em.BUnit = dp.BUnit
        //           AND em.Department = dp.Department
        //           AND em.Designation = dp.Designation
        //           AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
        //           AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
        //     LEFT JOIN LocationData lm 
        //         ON em.Unit = lm.Unit
        //     WHERE em.Status = 'Y'
        //       AND dp.BUnit IS NULL
        //       AND ISNULL(em.Excess, 0) <> 0
        //       AND em.BUnit IN (:Bussinessunit)
        //       AND em.Designation IN (:Designation)
        //       AND lm.District IN (:District)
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
        //         Excess,
        //         District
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
        //         a.District,
        //         ISNULL(p.TotalPlan, 0) AS TotalPlan,
        //         COUNT(DISTINCT a.EmployeeID) AS Actual,
        //         ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
        //         SUM(ISNULL(a.Excess, 0)) AS Excess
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
        //         a.District,
        //         p.TotalPlan
        // )

        // SELECT 
        //     m.*,
        //     STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
        //     STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,

        //     (m.Actual - m.Excess) AS Matched,
        //     (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy

        // FROM MainAgg m
        // LEFT JOIN CombinedActual e 
        //     ON m.BusinessUnit = e.BusinessUnit
        //    AND m.Department = e.Department
        //    AND m.Designation = e.Designation
        //    AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
        //    AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
        //    AND m.District = e.District

        // GROUP BY 
        //     m.BusinessUnit, 
        //     m.BrandName, 
        //     m.Department, 
        //     m.Category, 
        //     m.SubCategory, 
        //     m.Designation, 
        //     m.District,
        //     m.TotalPlan, 
        //     m.Actual, 
        //     m.TotalVacancy, 
        //     m.Excess

        // ORDER BY m.District, m.Designation;
        //    `;

        // Run the query with replacements


        const sql = `
;WITH LocationData AS (
    SELECT DISTINCT Unit, District
    FROM Com_7_Location_Master
),

PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.BrandName,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
        lm.District,
        bu.Unit,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu 
        ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm 
        ON bu.Unit = cm.Company_Name
    JOIN LocationData lm
        ON bu.Unit = lm.Unit
    WHERE 
        lm.District IN (:District)
        AND bu.Business_unit IN (:Bussinessunit)
        AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation,
        lm.District, bu.Unit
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
        ISNULL(em.Excess,0) AS Excess,
        lm.District,
        em.Unit
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm 
        ON em.Unit = cm.Company_Name
    LEFT JOIN LocationData lm 
        ON em.Unit = lm.Unit
    WHERE em.Status = 'Y'
      AND em.BUnit IN (:Bussinessunit)
      AND em.Designation IN (:Designation)
      AND lm.District IN (:District)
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
        ISNULL(em.Excess,0) AS Excess,
        lm.District,
        em.Unit
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm 
        ON em.Unit = cm.Company_Name
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    LEFT JOIN LocationData lm 
        ON em.Unit = lm.Unit
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND em.BUnit IN (:Bussinessunit)
      AND em.Designation IN (:Designation)
      AND lm.District IN (:District)        
),

CombinedActual AS (
    SELECT DISTINCT * FROM (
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
        COALESCE(p.District, a.District) AS District,
        COALESCE(p.Unit, a.Unit) AS Unit,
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
       AND p.District = a.District
       AND p.Unit = a.Unit
    GROUP BY 
        COALESCE(p.BusinessUnit, a.BusinessUnit),
        COALESCE(p.BrandName, a.BrandName),
        COALESCE(p.Department, a.Department),
        COALESCE(p.Category, a.Category),
        COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        COALESCE(p.District, a.District),
        COALESCE(p.Unit, a.Unit),
        p.TotalPlan
)

SELECT 
    m.BusinessUnit,
    m.BrandName,
    m.Department,
    m.Category,
    m.SubCategory,
    m.Designation,
    m.District,
    m.Unit,
    m.TotalPlan,
    m.Actual,
    m.TotalVacancy,
    m.Excess,
    STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
    STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
    (m.Actual - m.Excess) AS Matched,
    (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy
FROM MainAgg m
LEFT JOIN CombinedActual e 
    ON m.BusinessUnit = e.BusinessUnit
   AND m.Department = e.Department
   AND m.Designation = e.Designation
   AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
   AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
   AND m.District = e.District
   AND m.Unit = e.Unit
GROUP BY 
    m.BusinessUnit, 
    m.BrandName, 
    m.Department, 
    m.Category, 
    m.SubCategory, 
    m.Designation, 
    m.District,
    m.Unit,
    m.TotalPlan, 
    m.Actual, 
    m.TotalVacancy, 
    m.Excess
ORDER BY 
    m.District, 
    m.Unit,
    m.Designation;
   `;



        const results = await sequelize.query(sql, {
            replacements: { Bussinessunit, Designation, District },
            type: QueryTypes.SELECT,
        });

        return successResponse(res, 'District summary fetched successfully.', results);
    } catch (error) {
        console.error('Error in getDistrictsummary:', error);
        return errorResponse(res, 'Server Error', 500);
    }
};

const getDistrictplan_actual = async (req, res) => {
    try {
        // Extract from body instead of params
        const { Bussinessunit, Designation, District } = req.body;

        if (!Bussinessunit || !Designation || !District) {
            return errorResponse(res, "Bussinessunit, Designation and District are required", 400);
        }

        const sql = `
;WITH LocationData AS (
    SELECT DISTINCT Unit, District
    FROM Com_7_Location_Master
),

PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.BrandName,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
        lm.District,
        bu.Unit,
		dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu 
        ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm 
        ON bu.Unit = cm.Company_Name
    JOIN LocationData lm
        ON bu.Unit = lm.Unit
    WHERE 
        lm.District IN (:District)
        AND bu.Business_unit IN (:Bussinessunit)
        AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation,
        lm.District, bu.Unit,dp.Rowid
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
        ISNULL(em.Excess,0) AS Excess,
        lm.District,
        em.Unit
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm 
        ON em.Unit = cm.Company_Name
    LEFT JOIN LocationData lm 
        ON em.Unit = lm.Unit
    WHERE em.Status = 'Y'
      AND em.BUnit IN (:Bussinessunit)
      AND em.Designation IN (:Designation)
      AND lm.District  IN (:District)
	  AND ISNULL(em.Excess,0) = 0  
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
        ISNULL(em.Excess,0) AS Excess,
        lm.District,
        em.Unit
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm 
        ON em.Unit = cm.Company_Name
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    LEFT JOIN LocationData lm 
        ON em.Unit = lm.Unit
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND em.BUnit IN (:Bussinessunit)
      AND em.Designation IN (:Designation)
      AND lm.District  IN (:District)
),

CombinedActual AS (
    SELECT DISTINCT * FROM (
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
        COALESCE(p.District, a.District) AS District,
        COALESCE(p.Unit, a.Unit) AS Unit,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
        ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
        SUM(ISNULL(a.Excess, 0)) AS Excess,
		p.Rowid
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
        ON p.BusinessUnit = a.BusinessUnit
       AND p.Department   = a.Department
       AND p.Designation  = a.Designation
       AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
       AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
       AND p.District = a.District
       AND p.Unit = a.Unit
    GROUP BY 
        COALESCE(p.BusinessUnit, a.BusinessUnit),
        COALESCE(p.BrandName, a.BrandName),
        COALESCE(p.Department, a.Department),
        COALESCE(p.Category, a.Category),
        COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        COALESCE(p.District, a.District),
        COALESCE(p.Unit, a.Unit),
        p.TotalPlan,
		p.Rowid
)

SELECT 
    m.BusinessUnit,
    m.BrandName,
    m.Department,
    m.Category,
    m.SubCategory,
    m.Designation,
    m.District,
    m.Unit,
    m.TotalPlan,
    m.Actual,
    m.TotalVacancy,
    m.Excess,
	m.Rowid,
    STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
    STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
    (m.Actual - m.Excess) AS Matched,
    (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy
FROM MainAgg m
LEFT JOIN CombinedActual e 
    ON m.BusinessUnit = e.BusinessUnit
   AND m.Department = e.Department
   AND m.Designation = e.Designation
   AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
   AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
   AND m.District = e.District
   AND m.Unit = e.Unit
   WHERE m.TotalPlan > 0
GROUP BY 
    m.BusinessUnit, 
    m.BrandName, 
    m.Department, 
    m.Category, 
    m.SubCategory, 
    m.Designation, 
    m.District,
    m.Unit,
    m.TotalPlan, 
    m.Actual, 
    m.TotalVacancy, 
    m.Excess,
	m.Rowid
ORDER BY 
    m.Rowid,
    m.Designation;
   `;



        const results = await sequelize.query(sql, {
            replacements: { Bussinessunit, Designation, District },
            type: QueryTypes.SELECT,
        });

        return successResponse(res, 'Districtplan_actual fetched successfully.', results);
    } catch (error) {
        console.error('Error in Districtplan_actual:', error);
        return errorResponse(res, 'Server Error', 500);
    }
};

const getDistrictExcessplan = async (req, res) => {
    try {
        // Extract from body instead of params
        const { Bussinessunit, Designation, District } = req.body;

        if (!Bussinessunit || !Designation || !District) {
            return errorResponse(res, "Bussinessunit, Designation and District are required", 400);
        }

        //         const sql = `
        // ;WITH LocationData AS (
        //     SELECT DISTINCT Unit, District
        //     FROM Com_7_Location_Master
        // ),

        // PlanData AS (
        //     SELECT 
        //         bu.Business_unit AS BusinessUnit,
        //         cm.BrandName,
        //         dp.Department,
        //         dp.Category,
        //         dp.SubCategory,
        //         dp.Designation,
        //         lm.District,
        //         SUM(dp.Plan1) AS TotalPlan
        //     FROM Hr_120_Designation_Plan dp
        //     JOIN Com_198_Business_Unit bu 
        //         ON dp.BUnit = bu.Business_unit
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON bu.Unit = cm.Company_Name
        //     JOIN LocationData lm 
        //         ON bu.Unit = lm.Unit   -- ✅ fixed
        //     GROUP BY 
        //         bu.Business_unit, cm.BrandName,
        //         dp.Department, dp.Category, dp.SubCategory, dp.Designation,
        //         lm.District
        // ),

        // ActualAgg AS (
        //     SELECT DISTINCT   -- ✅ remove duplicates
        //         em.BUnit AS BusinessUnit,
        //         cm.BrandName,
        //         em.Department,
        //         em.Category,
        //         em.SubCategory,
        //         em.Designation,
        //         lm.District,
        //         em.EmployeeID,
        //         em.Name AS EmployeeName,
        //         ISNULL(em.Excess,0) AS Excess
        //     FROM Com_16_Employee_Basic em
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON em.Unit = cm.Company_Name
        //     JOIN LocationData lm 
        //         ON em.Unit = lm.Unit   -- ✅ fixed
        //     WHERE em.Status = 'Y'
        // ),

        // MainAgg AS (
        //     SELECT 
        //         COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
        //         COALESCE(p.BrandName, a.BrandName) AS BrandName,
        //         COALESCE(p.Department, a.Department) AS Department,
        //         COALESCE(p.Category, a.Category) AS Category,
        //         COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        //         COALESCE(p.Designation, a.Designation) AS Designation,
        //         COALESCE(p.District, a.District) AS District,
        //         ISNULL(p.TotalPlan, 0) AS TotalPlan,
        //         COUNT(DISTINCT a.EmployeeID) AS Actual,
        //         ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
        //         SUM(ISNULL(a.Excess,0)) AS Excess
        //     FROM PlanData p
        //     FULL OUTER JOIN ActualAgg a
        //         ON p.BusinessUnit = a.BusinessUnit
        //        AND p.Department = a.Department
        //        AND p.Designation = a.Designation
        //        AND ISNULL(CAST(p.Category AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(a.Category AS NVARCHAR(50)), 'N/A')
        //        AND ISNULL(CAST(p.SubCategory AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(a.SubCategory AS NVARCHAR(50)), 'N/A')
        //     GROUP BY 
        //         COALESCE(p.BusinessUnit, a.BusinessUnit),
        //         COALESCE(p.BrandName, a.BrandName),
        //         COALESCE(p.Department, a.Department),
        //         COALESCE(p.Category, a.Category),
        //         COALESCE(p.SubCategory, a.SubCategory),
        //         COALESCE(p.Designation, a.Designation),
        //         COALESCE(p.District, a.District),
        //         p.TotalPlan
        // )

        // SELECT 
        //     m.*,
        //     STRING_AGG(CAST(e.EmployeeID AS NVARCHAR(20)), ', ') AS EmployeeIDs,
        //     STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
        //     (m.Actual - m.Excess) AS Matched,
        //     (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy

        // FROM MainAgg m

        // LEFT JOIN ActualAgg e
        //     ON m.BusinessUnit = e.BusinessUnit
        //    AND m.Department = e.Department
        //    AND m.Designation = e.Designation
        //    AND ISNULL(CAST(m.Category AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(e.Category AS NVARCHAR(50)), 'N/A')
        //    AND ISNULL(CAST(m.SubCategory AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(e.SubCategory AS NVARCHAR(50)), 'N/A')

        // WHERE 
        //     ISNULL(e.Excess, 0) <> 0   -- ✅ Excess filter
        //     AND m.District IN (:District)
        //     AND m.BusinessUnit IN (:Bussinessunit)
        //     AND m.Designation IN (:Designation)

        // GROUP BY 
        //     m.BusinessUnit, 
        //     m.BrandName, 
        //     m.Department, 
        //     m.Category, 
        //     m.SubCategory, 
        //     m.Designation, 
        //     m.District,         
        //     m.TotalPlan, 
        //     m.Actual, 
        //     m.TotalVacancy, 
        //     m.Excess

        // ORDER BY m.Designation;


        //     `;

        const sql = `
    SELECT 
    cm.BrandName,
    em.EmployeeID AS EmployeeIDs,
    em.Name AS EmployeeNames,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.SubCategory,
    em.Designation,
    dp.Plan1,
	lm.District,
	lm.unit,
	em.unit,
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
LEFT JOIN (
    SELECT DISTINCT Unit, District
    FROM Com_7_Location_Master
) lm ON em.Unit = lm.Unit

WHERE em.Status = 'Y' 
  AND ISNULL(em.Excess, 0) <> 0  
  AND lm.District IN (:District)  
  AND em.BUnit IN (:Bussinessunit) 
  AND em.Designation  IN (:Designation)
ORDER BY
em.BUnit, 
dp.Rowid;


 `;
        // Run the query with replacements
        const results = await sequelize.query(sql, {
            replacements: { Bussinessunit, Designation, District },
            type: QueryTypes.SELECT,
        });

        return successResponse(res, 'District summary fetched successfully.', results);
    } catch (error) {
        console.error('Error in getDistrictsummary:', error);
        return errorResponse(res, 'Server Error', 500);
    }
};

const getDistrictExcessZeroPlan = async (req, res) => {
    try {
        // Extract from body instead of params
        const { Bussinessunit, Designation, District } = req.body;

        if (!Bussinessunit || !Designation || !District) {
            return errorResponse(res, "Bussinessunit, Designation and District are required", 400);
        }

        //         const sql = `
        // ;WITH LocationData AS (
        //     SELECT DISTINCT Unit, District
        //     FROM Com_7_Location_Master
        // ),

        // PlanData AS (
        //     SELECT 
        //         bu.Business_unit AS BusinessUnit,
        //         cm.BrandName,
        //         dp.Department,
        //         dp.Category,
        //         dp.SubCategory,
        //         dp.Designation,
        //         lm.District,
        //         SUM(dp.Plan1) AS TotalPlan
        //     FROM Hr_120_Designation_Plan dp
        //     JOIN Com_198_Business_Unit bu 
        //         ON dp.BUnit = bu.Business_unit
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON bu.Unit = cm.Company_Name
        //     JOIN LocationData lm 
        //         ON bu.Unit = lm.Unit   -- ✅ fixed
        //     GROUP BY 
        //         bu.Business_unit, cm.BrandName,
        //         dp.Department, dp.Category, dp.SubCategory, dp.Designation,
        //         lm.District
        // ),

        // ActualAgg AS (
        //     SELECT DISTINCT   -- ✅ remove duplicates
        //         em.BUnit AS BusinessUnit,
        //         cm.BrandName,
        //         em.Department,
        //         em.Category,
        //         em.SubCategory,
        //         em.Designation,
        //         lm.District,
        //         em.EmployeeID,
        //         em.Name AS EmployeeName,
        //         ISNULL(em.Excess,0) AS Excess
        //     FROM Com_16_Employee_Basic em
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON em.Unit = cm.Company_Name
        //     JOIN LocationData lm 
        //         ON em.Unit = lm.Unit   -- ✅ fixed
        //     WHERE em.Status = 'Y'
        // ),

        // MainAgg AS (
        //     SELECT 
        //         COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
        //         COALESCE(p.BrandName, a.BrandName) AS BrandName,
        //         COALESCE(p.Department, a.Department) AS Department,
        //         COALESCE(p.Category, a.Category) AS Category,
        //         COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        //         COALESCE(p.Designation, a.Designation) AS Designation,
        //         COALESCE(p.District, a.District) AS District,
        //         ISNULL(p.TotalPlan, 0) AS TotalPlan,
        //         COUNT(DISTINCT a.EmployeeID) AS Actual,
        //         ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
        //         SUM(ISNULL(a.Excess,0)) AS Excess
        //     FROM PlanData p
        //     FULL OUTER JOIN ActualAgg a
        //         ON p.BusinessUnit = a.BusinessUnit
        //        AND p.Department = a.Department
        //        AND p.Designation = a.Designation
        //        AND ISNULL(CAST(p.Category AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(a.Category AS NVARCHAR(50)), 'N/A')
        //        AND ISNULL(CAST(p.SubCategory AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(a.SubCategory AS NVARCHAR(50)), 'N/A')
        //     GROUP BY 
        //         COALESCE(p.BusinessUnit, a.BusinessUnit),
        //         COALESCE(p.BrandName, a.BrandName),
        //         COALESCE(p.Department, a.Department),
        //         COALESCE(p.Category, a.Category),
        //         COALESCE(p.SubCategory, a.SubCategory),
        //         COALESCE(p.Designation, a.Designation),
        //         COALESCE(p.District, a.District),
        //         p.TotalPlan
        // )

        // SELECT 
        //     m.*,
        //     STRING_AGG(CAST(e.EmployeeID AS NVARCHAR(20)), ', ') AS EmployeeIDs,
        //     STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
        //     (m.Actual - m.Excess) AS Matched,
        //     (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy

        // FROM MainAgg m

        // LEFT JOIN ActualAgg e
        //     ON m.BusinessUnit = e.BusinessUnit
        //    AND m.Department = e.Department
        //    AND m.Designation = e.Designation
        //    AND ISNULL(CAST(m.Category AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(e.Category AS NVARCHAR(50)), 'N/A')
        //    AND ISNULL(CAST(m.SubCategory AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(e.SubCategory AS NVARCHAR(50)), 'N/A')

        // WHERE  
        //     m.TotalPlan = 0          -- ✅ Zero Plan
        //     AND ISNULL(e.Excess,0) = 0   -- ✅ No excess
        //     AND m.District IN (:District)  
        //     AND m.BusinessUnit IN (:Bussinessunit)  
        //     AND m.Designation IN (:Designation)

        // GROUP BY 
        //     m.BusinessUnit, 
        //     m.BrandName, 
        //     m.Department, 
        //     m.Category, 
        //     m.SubCategory, 
        //     m.Designation, 
        //     m.District,         
        //     m.TotalPlan, 
        //     m.Actual, 
        //     m.TotalVacancy, 
        //     m.Excess

        // ORDER BY m.Designation;
        //     `;

        // Run the query with replacements
        const sql = `
    SELECT 
    cm.BrandName,
    em.EmployeeID AS EmployeeIDs,
    em.Name AS EmployeeNames,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.SubCategory,
    em.Designation,
    dp.Plan1,
	lm.District,
	lm.unit,
	em.unit,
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
LEFT JOIN (
    SELECT DISTINCT Unit, District
    FROM Com_7_Location_Master
) lm ON em.Unit = lm.Unit

WHERE em.Status = 'Y' 
   AND dp.Plan1 = 0
  AND ISNULL(em.Excess,0) = 0 
  AND lm.District IN (:District)  
  AND em.BUnit IN (:Bussinessunit) 
  AND em.Designation  IN (:Designation)
ORDER BY
em.BUnit, 
dp.Rowid;


 `;


        const results = await sequelize.query(sql, {
            replacements: { Bussinessunit, Designation, District },
            type: QueryTypes.SELECT,
        });

        return successResponse(res, 'District summary fetched successfully.', results);
    } catch (error) {
        console.error('Error in getDistrictsummary:', error);
        return errorResponse(res, 'Server Error', 500);
    }
};

const getDistrictExcesswithoutPlan = async (req, res) => {
    try {
        // Extract from body instead of params
        const { Bussinessunit, Designation, District } = req.body;

        if (!Bussinessunit || !Designation || !District) {
            return errorResponse(res, "Bussinessunit, Designation and District are required", 400);
        }

        //         const sql = `
        // ;WITH LocationData AS (
        //     SELECT DISTINCT Unit, District
        //     FROM Com_7_Location_Master
        // ),

        // PlanData AS (
        //     SELECT 
        //         bu.Business_unit AS BusinessUnit,
        //         cm.BrandName,
        //         dp.Department,
        //         dp.Category,
        //         dp.SubCategory,
        //         dp.Designation,
        //         lm.District,
        //         SUM(dp.Plan1) AS TotalPlan
        //     FROM Hr_120_Designation_Plan dp
        //     JOIN Com_198_Business_Unit bu 
        //         ON dp.BUnit = bu.Business_unit
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON bu.Unit = cm.Company_Name
        //     JOIN LocationData lm 
        //         ON bu.Unit = lm.Unit
        //     GROUP BY 
        //         bu.Business_unit, cm.BrandName,
        //         dp.Department, dp.Category, dp.SubCategory, dp.Designation,
        //         lm.District
        // ),

        // ActualAgg AS (
        //     SELECT DISTINCT   -- ✅ remove duplicates
        //         em.BUnit AS BusinessUnit,
        //         cm.BrandName,
        //         em.Department,
        //         em.Category,
        //         em.SubCategory,
        //         em.Designation,
        //         lm.District,
        //         em.EmployeeID,
        //         em.Name AS EmployeeName,
        //         ISNULL(em.Excess,0) AS Excess
        //     FROM Com_16_Employee_Basic em
        //     JOIN Com_3_Company_Name_Master cm 
        //         ON em.Unit = cm.Company_Name
        //     JOIN LocationData lm 
        //         ON em.Unit = lm.Unit
        //     WHERE em.Status = 'Y'
        // ),

        // MainAgg AS (
        //     SELECT 
        //         COALESCE(p.BusinessUnit, a.BusinessUnit) AS BusinessUnit,
        //         COALESCE(p.BrandName, a.BrandName) AS BrandName,
        //         COALESCE(p.Department, a.Department) AS Department,
        //         COALESCE(p.Category, a.Category) AS Category,
        //         COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        //         COALESCE(p.Designation, a.Designation) AS Designation,
        //         COALESCE(p.District, a.District) AS District,
        //         p.TotalPlan,   -- ⚠️ keep NULL (important)
        //         COUNT(DISTINCT a.EmployeeID) AS Actual,
        //         SUM(ISNULL(a.Excess,0)) AS Excess
        //     FROM PlanData p
        //     FULL OUTER JOIN ActualAgg a
        //         ON p.BusinessUnit = a.BusinessUnit
        //        AND p.Department = a.Department
        //        AND p.Designation = a.Designation
        //        AND ISNULL(CAST(p.Category AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(a.Category AS NVARCHAR(50)), 'N/A')
        //        AND ISNULL(CAST(p.SubCategory AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(a.SubCategory AS NVARCHAR(50)), 'N/A')
        //     GROUP BY 
        //         COALESCE(p.BusinessUnit, a.BusinessUnit),
        //         COALESCE(p.BrandName, a.BrandName),
        //         COALESCE(p.Department, a.Department),
        //         COALESCE(p.Category, a.Category),
        //         COALESCE(p.SubCategory, a.SubCategory),
        //         COALESCE(p.Designation, a.Designation),
        //         COALESCE(p.District, a.District),
        //         p.TotalPlan
        // )

        // SELECT 
        //     m.*,
        //     STRING_AGG(CAST(e.EmployeeID AS NVARCHAR(20)), ', ') AS EmployeeIDs,
        //     STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames

        // FROM MainAgg m

        // LEFT JOIN ActualAgg e
        //     ON m.BusinessUnit = e.BusinessUnit
        //    AND m.Department = e.Department
        //    AND m.Designation = e.Designation
        //    AND ISNULL(CAST(m.Category AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(e.Category AS NVARCHAR(50)), 'N/A')
        //    AND ISNULL(CAST(m.SubCategory AS NVARCHAR(50)), 'N/A') = ISNULL(CAST(e.SubCategory AS NVARCHAR(50)), 'N/A')

        // WHERE  
        //     m.TotalPlan IS NULL   -- ✅ no plan
        //     AND ISNULL(m.Excess, 0) = 0   -- ✅ no excess
        //     AND m.District IN (:District)  
        //     AND m.BusinessUnit IN (:Bussinessunit)  
        //     AND m.Designation IN (:Designation)

        // GROUP BY 
        //     m.BusinessUnit, 
        //     m.BrandName, 
        //     m.Department, 
        //     m.Category, 
        //     m.SubCategory, 
        //     m.Designation, 
        //     m.District,         
        //     m.TotalPlan, 
        //     m.Actual, 
        //     m.Excess

        // ORDER BY m.Designation;
        //     `;

        // Run the query with replacements

        const sql = `
    SELECT 
    cm.BrandName,
    em.EmployeeID AS EmployeeIDs,
    em.Name AS EmployeeNames,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.SubCategory,
    em.Designation,
    dp.Plan1,
	lm.District,
	lm.unit,
	em.unit,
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
LEFT JOIN (
    SELECT DISTINCT Unit, District
    FROM Com_7_Location_Master
) lm ON em.Unit = lm.Unit

WHERE em.Status = 'Y' 
  AND dp.Plan1 IS NULL
  AND ISNULL(em.Excess, 0) = 0   -- <-- Only employees without excess
  AND lm.District IN (:District)  
  AND em.BUnit IN (:Bussinessunit) 
  AND em.Designation  IN (:Designation)
ORDER BY
em.BUnit, 
dp.Rowid;


 `;

        const results = await sequelize.query(sql, {
            replacements: { Bussinessunit, Designation, District },
            type: QueryTypes.SELECT,
        });

        return successResponse(res, 'District summary fetched successfully.', results);
    } catch (error) {
        console.error('Error in getDistrictsummary:', error);
        return errorResponse(res, 'Server Error', 500);
    }
};

module.exports = {
    getDistrictsummary,
    getDistrictplan_actual,
    getDistrictExcessplan,
    getDistrictExcessZeroPlan,
    getDistrictExcesswithoutPlan
};