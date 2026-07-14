const { Sequelize, Op, QueryTypes } = require('sequelize');
const sequelize = require('../../config/db');
const { successResponse, errorResponse } = require('../../helper/helper.js');

// ==== SINGLE BRAND WISE DESIGNATION SUMMARY REPORT ==== //

const BD_Summaryreport = async (req, res) => {
  try {
    // Get values from request body instead of params
    const { Bussinessunit, Designation } = req.body;   

    if (!Bussinessunit || !Designation) {
      return errorResponse(res, 'Bussinessunit and Designation are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const BussinessunitArr = Bussinessunit.split(',').map(g => g.trim());
    const DesignationArr = Designation.split(',').map(b => b.trim());

    const query = `
    
;WITH PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.BrandName,
        --dp.Department,
        --dp.Category,
        --dp.SubCategory,
        dp.Designation,
		--dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE bu.Business_unit IN (:Bussinessunit)
    AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        --dp.Department, dp.Category, dp.SubCategory, 
		dp.Designation--dp.Rowid
),
ActualAgg AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
        --em.Department,
        --em.Category,
        --em.SubCategory,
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
        --em.Department,
        --em.Category,
        --em.SubCategory,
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
        --Department,
        --Category,
        --SubCategory,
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
        --COALESCE(p.Department, a.Department) AS Department,
        --COALESCE(p.Category, a.Category) AS Category,
        --COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
        ISNULL(p.TotalPlan, 0) - COUNT(DISTINCT a.EmployeeID) AS TotalVacancy,
        SUM(ISNULL(a.Excess, 0)) AS Excess
		--p.Rowid 
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
        ON p.BusinessUnit = a.BusinessUnit
       --AND p.Department   = a.Department
       AND p.Designation  = a.Designation
       --AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
       --AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
    GROUP BY 
        COALESCE(p.BusinessUnit, a.BusinessUnit),
        COALESCE(p.BrandName, a.BrandName),
        --COALESCE(p.Department, a.Department),
        --COALESCE(p.Category, a.Category),
        --COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        p.TotalPlan
		--p.Rowid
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
        --Department,
        --Category,
        --SubCategory,
        Designation,
        EmployeeID,
        EmployeeName
    FROM CombinedActual
) e 
    ON m.BusinessUnit = e.BusinessUnit
   --AND m.Department = e.Department
   AND m.Designation = e.Designation
   --AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
   --AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
GROUP BY 
    m.BusinessUnit, 
    m.BrandName, 
    --m.Department, 
    --m.Category, 
    --m.SubCategory, 
    m.Designation, 
    m.TotalPlan, 
    m.Actual, 
    m.TotalVacancy, 
    m.Excess
	 --m.Rowid


ORDER BY 
m.BusinessUnit,
--m.Rowid;
  CASE m.Designation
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

    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
      replacements: {
        Bussinessunit: BussinessunitArr,
        Designation: DesignationArr
      }
    });

    return successResponse(res, 'Single Brand Designation Summary fetched successfully', result);

  } catch (error) {
    console.error('Error in Single Brand Designation Summary:', error);
    return errorResponse(res, 'Failed to fetch Single Brand Designation Summary report', 500);
  }
};
const BD_Summaryreportdetails = async (req, res) => {
  try {
    // Get values from request body instead of params
    const { Bussinessunit, Designation } = req.body;   

    if (!Bussinessunit || !Designation) {
      return errorResponse(res, 'Bussinessunit and Designation are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const BussinessunitArr = Bussinessunit.split(',').map(g => g.trim());
    const DesignationArr = Designation.split(',').map(b => b.trim());

//     const query = `
    
// ;WITH PlanData AS (
//     SELECT 
//         bu.Business_unit AS BusinessUnit,
//         cm.BrandName,
//         dp.Department,
//         dp.Category,
//         dp.SubCategory,
//         dp.Designation,
// 		dp.Rowid,
//         SUM(dp.Plan1) AS TotalPlan
//     FROM Hr_120_Designation_Plan dp
//     JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
//     JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
//     WHERE bu.Business_unit IN (:Bussinessunit)
//     AND dp.Designation IN (:Designation)
//     GROUP BY 
//         bu.Business_unit, cm.BrandName, 
//         dp.Department, dp.Category, dp.SubCategory, dp.Designation,dp.Rowid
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
//       AND em.Designation IN (:Designation)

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
//       AND em.Designation IN (:Designation)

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
// 		p.Rowid 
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
//         p.TotalPlan,
// 		p.Rowid
// )
// SELECT 
//     m.*,
//     STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
//     STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
    
//     -- 🆕 New Calculated Fields:
//     (m.Actual - m.Excess) AS Matched,
//     (m.TotalPlan - (m.Actual - m.Excess)) AS Vacancy

// FROM MainAgg m
// LEFT JOIN (
//     SELECT DISTINCT
//         BusinessUnit,
//         Department,
//         Category,
//         SubCategory,
//         Designation,
//         EmployeeID,
//         EmployeeName
//     FROM CombinedActual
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
//     m.Category, 
//     m.SubCategory, 
//     m.Designation, 
//     m.TotalPlan, 
//     m.Actual, 
//     m.TotalVacancy, 
//     m.Excess,
// 	 m.Rowid


// ORDER BY 
// m.BusinessUnit, 
// m.Rowid;


//     `;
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
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE bu.Business_unit IN (:Bussinessunit)
    AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation,dp.Rowid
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
      AND em.Designation IN (:Designation)

),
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
		p.Rowid 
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
        p.TotalPlan,
		p.Rowid
)
SELECT 
    m.*,
    STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
    STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames,
	STRING_AGG(ISNULL(e.SubText, ''), ', ') AS SubTexts,


    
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
		SubText,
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
    m.Excess,
	 m.Rowid


ORDER BY 
m.BusinessUnit, 
m.Rowid;
`;


    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
      replacements: {
        Bussinessunit: BussinessunitArr,
        Designation: DesignationArr
      }
    });

    return successResponse(res, 'Single Brand Designation Summary fetched successfully', result);

  } catch (error) {
    console.error('Error in Single Brand Designation Summary:', error);
    return errorResponse(res, 'Failed to fetch Single Brand Designation Summary report', 500);
  }
};

// ==== MULTI BRAND WISE DESIGNATION SUMMARY REPORT ==== //

const multi_BD_SummaryPlanreport = async (req, res) => {
  try {
    // Get values from request body
    const {  Designation, BrandName } = req.body;

    if (!Designation || !BrandName) {
      return errorResponse(res, 'Designation and BrandName are required', 400);
    }

    // Convert comma-separated strings to arrays (supports multiple values)
    const DesignationArr = Designation.split(',').map(d => d.trim());
    const BrandNameArr = BrandName.split(',').map(b => b.trim());

    const query = `


SELECT 
     bu.Business_unit AS BusinessUnit,
	 cm.Brand,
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
 WHERE 
     cm.BrandName IN (:BrandName)
     AND dp.Designation IN (:Designation)

 GROUP BY 
     bu.Business_unit,
	 cm.Brand,
	 cm.BrandName,
     dp.Department,
     dp.Category,
     dp.SubCategory,
     dp.Designation,
      dp.Rowid
 HAVING 
     SUM(dp.Plan1) > 0
Order by 
  CASE 
        WHEN cm.Brand = 'HONDA-GENSET' THEN 1
        WHEN cm.Brand = 'TVS' THEN 2
        WHEN cm.Brand = 'HYUNDAI' THEN 3
        WHEN cm.Brand = 'HONDA-CARS' THEN 4
        WHEN cm.Brand = 'MAHINDRA-PERSONAL' THEN 5
		WHEN cm.Brand = 'MAHINDRA-PROSPER' THEN 6
        WHEN cm.Brand = 'TATA-TVL' THEN 7
		WHEN cm.Brand = 'TATA-TVM' THEN 8
        ELSE 9
    END,
     dp.Rowid;


    `;

    const result = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: {
        Designation: DesignationArr,
        BrandName: BrandNameArr
      }
    });

    return successResponse(res, 'Multi BD_SummaryPlanreport fetched successfully', result);

  } catch (error) {
    console.error('Error in multi_BD_SummaryPlanreport:', error);
    return errorResponse(res, 'Failed to fetch Multi BD_SummaryPlanreport report', 500);
  }
};

const multi_BD_SummaryActualreport = async (req, res) => {
  try {
    // Extract values from request body
    const { Designation, BrandName } = req.body;

    if (!Designation || !BrandName) {
      return errorResponse(res, 'Designation and BrandName are required', 400);
    }

    // Convert comma-separated strings to arrays
    const DesignationArr = Designation.split(',').map(d => d.trim());
    const BrandNameArr = BrandName.split(',').map(b => b.trim());

    const sql = `
 ;WITH PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
		dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE 
	cm.BrandName IN (:BrandName)
    AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName,cm.Brand, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation,dp.Rowid
),
ActualAgg AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
        em.Department,
        em.Category,
        em.SubCategory,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name

    WHERE 
	   cm.BrandName IN (:BrandName)
      AND em.Designation IN (:Designation)

      AND em.Status = 'Y'
),
NonPlanEmployees AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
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
      AND cm.BrandName IN (:BrandName)
      AND em.Designation IN (:Designation)

),
CombinedActual AS (
    SELECT DISTINCT 
        BusinessUnit,
        BrandName,
		Brand,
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
		COALESCE(p.Brand, a.Brand) AS Brand,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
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
    GROUP BY 
        COALESCE(p.BusinessUnit, a.BusinessUnit),
        COALESCE(p.BrandName, a.BrandName),
		COALESCE(p.Brand, a.Brand),
        COALESCE(p.Department, a.Department),
        COALESCE(p.Category, a.Category),
        COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        p.TotalPlan,
		p.Rowid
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
	m.Brand,
    m.Department, 
    m.Category, 
    m.SubCategory, 
    m.Designation, 
    m.TotalPlan, 
    m.Actual, 
    m.TotalVacancy, 
    m.Excess,
	 m.Rowid

ORDER BY  
CASE 
        WHEN m.Brand = 'HONDA-GENSET' THEN 1
        WHEN m.Brand = 'TVS' THEN 2
        WHEN m.Brand = 'HYUNDAI' THEN 3
        WHEN m.Brand = 'HONDA-CARS' THEN 4
        WHEN m.Brand = 'MAHINDRA-PERSONAL' THEN 5
        WHEN m.Brand = 'MAHINDRA-PROSPER' THEN 6
        WHEN m.Brand = 'TATA-TVL' THEN 7
        WHEN m.Brand = 'TATA-TVM' THEN 8
        ELSE 9
    END,
m.Rowid;
    `;

    const results = await sequelize.query(sql, {
      replacements: {
        Designation: DesignationArr,
        BrandName: BrandNameArr
      },
      type: QueryTypes.SELECT
    });

    return successResponse(res, 'Business unit summary fetched successfully', results);

  } catch (error) {
    console.error('Error in multi_BD_SummaryActualreport:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

const multi_BD_SummaryVacancyreport = async (req, res) => {
  try {
    // Extract values from request body
    const { Designation, BrandName } = req.body;

    if (!Designation || !BrandName) {
      return errorResponse(res, 'Designation and BrandName are required', 400);
    }

    // Convert comma-separated strings to arrays
    const DesignationArr = Designation.split(',').map(d => d.trim());
    const BrandNameArr = BrandName.split(',').map(b => b.trim());

    const sql = `
;WITH PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
		dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE 
	cm.BrandName IN (:BrandName)
    AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName,cm.Brand, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation,dp.Rowid
),
ActualAgg AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
        em.Department,
        em.Category,
        em.SubCategory,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name

    WHERE 
	   cm.BrandName IN (:BrandName)
      AND em.Designation IN (:Designation)

      AND em.Status = 'Y'
),
NonPlanEmployees AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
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
      AND cm.BrandName IN (:BrandName)
      AND em.Designation IN (:Designation)

),
CombinedActual AS (
    SELECT DISTINCT 
        BusinessUnit,
        BrandName,
		Brand,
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
		COALESCE(p.Brand, a.Brand) AS Brand,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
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
    GROUP BY 
        COALESCE(p.BusinessUnit, a.BusinessUnit),
        COALESCE(p.BrandName, a.BrandName),
		COALESCE(p.Brand, a.Brand),
        COALESCE(p.Department, a.Department),
        COALESCE(p.Category, a.Category),
        COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        p.TotalPlan,
		p.Rowid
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
	m.Brand,
    m.Department, 
    m.Category, 
    m.SubCategory, 
    m.Designation, 
    m.TotalPlan, 
    m.Actual, 
    m.TotalVacancy, 
    m.Excess,
	 m.Rowid

ORDER BY  
CASE 
        WHEN m.Brand = 'HONDA-GENSET' THEN 1
        WHEN m.Brand = 'TVS' THEN 2
        WHEN m.Brand = 'HYUNDAI' THEN 3
        WHEN m.Brand = 'HONDA-CARS' THEN 4
        WHEN m.Brand = 'MAHINDRA-PERSONAL' THEN 5
        WHEN m.Brand = 'MAHINDRA-PROSPER' THEN 6
        WHEN m.Brand = 'TATA-TVL' THEN 7
        WHEN m.Brand = 'TATA-TVM' THEN 8
        ELSE 9
    END,
m.Rowid;
    `;

    const results = await sequelize.query(sql, {
      replacements: {
        Designation: DesignationArr,
        BrandName: BrandNameArr
      },
      type: QueryTypes.SELECT
    });

    return successResponse(res, 'Business unit vacancy report fetched successfully', results);

  } catch (error) {
    console.error('Error in multi_BD_SummaryVacancyreport:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};

const multi_BD_SummaryExcessreport = async (req, res) => {
  try {
    // Extract values from request body
    const { Designation, BrandName } = req.body;

    if ( !Designation || !BrandName) {
      return errorResponse(res, 'Designation and BrandName are required', 400);
    }

    // Convert comma-separated strings to arrays
    const DesignationArr = Designation.split(',').map(d => d.trim());
    const BrandNameArr = BrandName.split(',').map(b => b.trim());

    const sql = `
    ;WITH PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
		dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    WHERE 
	cm.BrandName IN (:BrandName)
    AND dp.Designation IN (:Designation)
    GROUP BY 
        bu.Business_unit, cm.BrandName,cm.Brand, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation,dp.Rowid
),
ActualAgg AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
        em.Department,
        em.Category,
        em.SubCategory,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name

    WHERE 
	   cm.BrandName IN (:BrandName)
      AND em.Designation IN (:Designation)

      AND em.Status = 'Y'
),
NonPlanEmployees AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.BrandName,
		cm.Brand,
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
      AND cm.BrandName IN (:BrandName)
      AND em.Designation IN (:Designation)

),
CombinedActual AS (
    SELECT DISTINCT 
        BusinessUnit,
        BrandName,
		Brand,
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
		COALESCE(p.Brand, a.Brand) AS Brand,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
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
    GROUP BY 
        COALESCE(p.BusinessUnit, a.BusinessUnit),
        COALESCE(p.BrandName, a.BrandName),
		COALESCE(p.Brand, a.Brand),
        COALESCE(p.Department, a.Department),
        COALESCE(p.Category, a.Category),
        COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        p.TotalPlan,
		p.Rowid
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
	m.Brand,
    m.Department, 
    m.Category, 
    m.SubCategory, 
    m.Designation, 
    m.TotalPlan, 
    m.Actual, 
    m.TotalVacancy, 
    m.Excess,
	 m.Rowid

ORDER BY  
CASE 
        WHEN m.Brand = 'HONDA-GENSET' THEN 1
        WHEN m.Brand = 'TVS' THEN 2
        WHEN m.Brand = 'HYUNDAI' THEN 3
        WHEN m.Brand = 'HONDA-CARS' THEN 4
        WHEN m.Brand = 'MAHINDRA-PERSONAL' THEN 5
        WHEN m.Brand = 'MAHINDRA-PROSPER' THEN 6
        WHEN m.Brand = 'TATA-TVL' THEN 7
        WHEN m.Brand = 'TATA-TVM' THEN 8
        ELSE 9
    END,
m.Rowid;

    `;

    const results = await sequelize.query(sql, {
      replacements: {
        Designation: DesignationArr,
        BrandName: BrandNameArr
      },
      type: QueryTypes.SELECT
    });

    return successResponse(res, 'Business unit excess report fetched successfully', results);

  } catch (error) {
    console.error('Error in multi_BD_SummaryExcessreport:', error);
    return errorResponse(res, 'Server Error', 500);
  }
};


module.exports = {

  BD_Summaryreport,
  BD_Summaryreportdetails,

  multi_BD_SummaryPlanreport,
  multi_BD_SummaryActualreport,
  multi_BD_SummaryVacancyreport,
  multi_BD_SummaryExcessreport

};




// // ==== MULTI BRAND WISE DESIGNATION SUMMARY REPORT ==== //

// const multi_BD_SummaryPlanreport = async (req, res) => {
//   try {
//     // Get values from request body
//     const { Bussinessunit, Designation, BrandName } = req.body;

//     if (!Bussinessunit || !Designation || !BrandName) {
//       return errorResponse(res, 'Bussinessunit, Designation, and BrandName are required', 400);
//     }

//     // Convert comma-separated strings to arrays (supports multiple values)
//     const BussinessunitArr = Bussinessunit.split(',').map(g => g.trim());
//     const DesignationArr = Designation.split(',').map(d => d.trim());
//     const BrandNameArr = BrandName.split(',').map(b => b.trim());

//     const query = `


// SELECT 
//      bu.Business_unit AS BusinessUnit,
//      CASE 
//          WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//          WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//          WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//          WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//          WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//          WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//          WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//          WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//          ELSE bu.Business_unit
//      END AS BrandName,
    
//      dp.Department,
//      dp.Category,
//      dp.SubCategory,
//      dp.Designation,
//      dp.Rowid,
//      SUM(dp.Plan1) AS TotalPlan
//  FROM Hr_120_Designation_Plan dp
//  JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
//  JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
//  WHERE 
//      cm.BrandName IN (:BrandName)
//      AND bu.Business_unit IN (:Bussinessunit) 
//      AND dp.Designation IN (:Designation)

//  GROUP BY 
//      bu.Business_unit,
//      dp.Department,
//      dp.Category,
//      dp.SubCategory,
//      dp.Designation,
//       dp.Rowid
//  HAVING 
//      SUM(dp.Plan1) > 0
//  ORDER BY 
//      CASE 
//          WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 1   
//          WHEN bu.Business_unit LIKE 'TVS%' THEN 2       
//          WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 3   
//          WHEN bu.Business_unit LIKE 'HONDA%' THEN 4     
//          WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 5
//          WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 6
//          WHEN bu.Business_unit LIKE 'TATA%' THEN 7
//          WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 8
//          ELSE 9
//      END,
//      dp.Rowid;

//     `;

//     const result = await sequelize.query(query, {
//       type: QueryTypes.SELECT,
//       replacements: {
//         Bussinessunit: BussinessunitArr,
//         Designation: DesignationArr,
//         BrandName: BrandNameArr
//       }
//     });

//     return successResponse(res, 'Multi BD_SummaryPlanreport fetched successfully', result);

//   } catch (error) {
//     console.error('Error in multi_BD_SummaryPlanreport:', error);
//     return errorResponse(res, 'Failed to fetch Multi BD_SummaryPlanreport report', 500);
//   }
// };

// const multi_BD_SummaryActualreport = async (req, res) => {
//   try {
//     // Extract values from request body
//     const { Bussinessunit, Designation, BrandName } = req.body;

//     if (!Bussinessunit || !Designation || !BrandName) {
//       return errorResponse(res, 'Bussinessunit, Designation, and BrandName are required', 400);
//     }

//     // Convert comma-separated strings to arrays
//     const BussinessunitArr = Bussinessunit.split(',').map(g => g.trim());
//     const DesignationArr = Designation.split(',').map(d => d.trim());
//     const BrandNameArr = BrandName.split(',').map(b => b.trim());

//     const sql = `
//           SELECT 
//      em.BUnit AS BusinessUnit,
//      CASE 
//          WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//          WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//          WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//            WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//         WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//          WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//          WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//         WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//          ELSE bu.Business_unit
//      END AS BrandName,
//      em.Department,
//      em.Category,
//      em.SubCategory,
//      em.Designation,
//      COUNT(em.EmployeeID) AS Actual
//  FROM Com_16_Employee_Basic em
//  JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//  JOIN Com_198_Business_Unit bu ON em.BUnit = bu.Business_unit
//  WHERE 
//      cm.BrandName IN (:BrandName)
//      AND bu.Business_unit IN (:Bussinessunit) 
//      AND em.Designation IN (:Designation)
//      AND em.Status = 'Y'
//  GROUP BY 
//      em.BUnit,
//      CASE 
//          WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//          WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//          WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//          WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//          WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//          WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//          WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//          WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//          ELSE bu.Business_unit
//      END,
//      em.Department,
//      em.Category,
//      em.SubCategory,
//      em.Designation;
//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         Bussinessunit: BussinessunitArr,
//         Designation: DesignationArr,
//         BrandName: BrandNameArr
//       },
//       type: QueryTypes.SELECT
//     });

//     return successResponse(res, 'Business unit summary fetched successfully', results);

//   } catch (error) {
//     console.error('Error in multi_BD_SummaryActualreport:', error);
//     return errorResponse(res, 'Server Error', 500);
//   }
// };

// const multi_BD_SummaryVacancyreport = async (req, res) => {
//   try {
//     // Extract values from request body
//     const { Bussinessunit, Designation, BrandName } = req.body;

//     if (!Bussinessunit || !Designation || !BrandName) {
//       return errorResponse(res, 'Bussinessunit, Designation, and BrandName are required', 400);
//     }

//     // Convert comma-separated strings to arrays
//     const BussinessunitArr = Bussinessunit.split(',').map(g => g.trim());
//     const DesignationArr = Designation.split(',').map(d => d.trim());
//     const BrandNameArr = BrandName.split(',').map(b => b.trim());

//     const sql = `
// SELECT 
//     p.BusinessUnit,
//     p.BrandName,
//     p.Department,
//     p.Category,
//     p.SubCategory,
//     p.Designation,
//     p.TotalPlan,
//     ISNULL(a.Actual, 0) AS Actual,
//     (ISNULL(p.TotalPlan, 0) - ISNULL(a.Actual, 0)) AS Vacancy
// FROM (
//     -- Plan Data
//     SELECT 
//         bu.Business_unit AS BusinessUnit,
//         CASE 
//             WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//             WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//             WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//             WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//             WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//             WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//             WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//             WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//             ELSE bu.Business_unit
//         END AS BrandName,
//         dp.Department,
//         dp.Category,
//         dp.SubCategory,
//         dp.Designation,
//         SUM(dp.Plan1) AS TotalPlan
//     FROM Hr_120_Designation_Plan dp
//     JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
//     JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
//     WHERE 
//         cm.BrandName  IN (:BrandName)
//         AND bu.Business_unit IN (:Bussinessunit)
//         AND dp.Designation IN (:Designation)
//     GROUP BY 
//         bu.Business_unit, 
//         CASE 
//             WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//             WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//             WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//             WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//             WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//             WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//             WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//             WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//             ELSE bu.Business_unit
//         END,
//         dp.Department, 
//         dp.Category, 
//         dp.SubCategory, 
//         dp.Designation
// ) p
// LEFT JOIN (
//     -- Actual Data
//     SELECT 
//         em.BUnit AS BusinessUnit,
//         CASE 
//             WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//             WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//             WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//             WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//             WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//             WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//             WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//             WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//             ELSE bu.Business_unit
//         END AS BrandName,
//         em.Department,
//         em.Category,
//         em.SubCategory,
//         em.Designation,
//         COUNT(em.EmployeeID) AS Actual
//     FROM Com_16_Employee_Basic em
//     JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//     JOIN Com_198_Business_Unit bu ON em.BUnit = bu.Business_unit
//     WHERE 
//         cm.BrandName IN (:BrandName)
//         AND bu.Business_unit IN (:Bussinessunit)
//         AND em.Designation IN (:Designation)
//         AND em.Status = 'Y' 
//     GROUP BY 
//         em.BUnit, 
//         CASE 
//             WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//             WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//             WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//             WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//             WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//             WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//             WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//             WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//             ELSE bu.Business_unit
//         END,
//         em.Department,
//         em.Category,
//         em.SubCategory,
//         em.Designation
// ) a 
//     ON p.BusinessUnit = a.BusinessUnit
//    AND p.BrandName = a.BrandName
//    AND p.Department = a.Department
//    AND p.Category = a.Category
//    AND p.SubCategory = a.SubCategory
//    AND p.Designation = a.Designation
// WHERE (ISNULL(p.TotalPlan, 0) - ISNULL(a.Actual, 0)) > 0;
//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         Bussinessunit: BussinessunitArr,
//         Designation: DesignationArr,
//         BrandName: BrandNameArr
//       },
//       type: QueryTypes.SELECT
//     });

//     return successResponse(res, 'Business unit vacancy report fetched successfully', results);

//   } catch (error) {
//     console.error('Error in multi_BD_SummaryVacancyreport:', error);
//     return errorResponse(res, 'Server Error', 500);
//   }
// };

// const multi_BD_SummaryExcessreport = async (req, res) => {
//   try {
//     // Extract values from request body
//     const { Bussinessunit, Designation, BrandName } = req.body;

//     if (!Bussinessunit || !Designation || !BrandName) {
//       return errorResponse(res, 'Bussinessunit, Designation, and BrandName are required', 400);
//     }

//     // Convert comma-separated strings to arrays
//     const BussinessunitArr = Bussinessunit.split(',').map(g => g.trim());
//     const DesignationArr = Designation.split(',').map(d => d.trim());
//     const BrandNameArr = BrandName.split(',').map(b => b.trim());

//     const sql = `
//        SELECT 
//           em.BUnit AS BusinessUnit,
//           CASE 
//               WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//               WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//               WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//               WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//               WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//               WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//               WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//               WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//               ELSE bu.Business_unit
//           END AS BrandName,
//           em.Department,
//           em.Category,
//           em.SubCategory,
//           em.Designation,
//           SUM(ISNULL(em.Excess, 0)) AS Excess
//       FROM Com_16_Employee_Basic em
//       JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//       JOIN Com_198_Business_Unit bu ON em.BUnit = bu.Business_unit
//       WHERE 
//           cm.BrandName IN (:BrandName)
//           AND bu.Business_unit IN (:Bussinessunit)
//           AND em.Designation IN (:Designation)
//           AND em.Status = 'Y' 
//       GROUP BY 
//           em.BUnit, 
//           CASE 
//               WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
//               WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
//               WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
//               WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
//               WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
//               WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
//               WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
//               WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
//               ELSE bu.Business_unit
//           END,
//           em.Department, 
//           em.Category, 
//           em.SubCategory, 
//           em.Designation;
//     `;

//     const results = await sequelize.query(sql, {
//       replacements: {
//         Bussinessunit: BussinessunitArr,
//         Designation: DesignationArr,
//         BrandName: BrandNameArr
//       },
//       type: QueryTypes.SELECT
//     });

//     return successResponse(res, 'Business unit excess report fetched successfully', results);

//   } catch (error) {
//     console.error('Error in multi_BD_SummaryExcessreport:', error);
//     return errorResponse(res, 'Server Error', 500);
//   }
// };
