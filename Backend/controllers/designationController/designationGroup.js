

const { successResponse, errorResponse } = require('../../helper/helper');
const sequelize = require('../../config/db'); 
const { QueryTypes } = require('sequelize');


//DESIGANTION SUMMARY (MULTI BRAND DESIGNATION GROUP)

const getdesignationplan = async (req, res) => {
  try {
    let { Group_Name } = req.body;  

    if (!Group_Name) {
      return errorResponse(res, 'Group_Name is required', 400);
    }

    // Convert comma-separated string to array
    const groupArray = Group_Name.split(',')
      .map(g => g.trim())
      .filter(Boolean);

    if (groupArray.length === 0) {
      return errorResponse(res, 'No valid group names provided', 400);
    }

    const query = `
SELECT 
    bu.Business_unit,
    CASE 
        WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
        WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
        WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
        WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
        WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
        WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
        WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
        WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
    END AS BrandName,
    dg.Group_Name,
    dp.Department,
    dp.Designation,
    dp.Rowid,
    SUM(dp.Plan1) AS TotalPlan
FROM Hr_120_Designation_Plan dp
INNER JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
INNER JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
INNER JOIN Hr_Designation_Group dg ON dp.Designation = dg.Designation
WHERE dg.Group_Name IN (:Group_Name)
  AND (
        bu.Business_unit LIKE 'HONDA-GS%' OR
        bu.Business_unit LIKE 'HONDA%' OR
        bu.Business_unit LIKE 'TVS%' OR
        bu.Business_unit LIKE 'HYUNDAI%' OR
        bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' OR
        bu.Business_unit LIKE 'MAHINDRA-PROSPER%' OR
        bu.Business_unit LIKE 'TATA%' OR
        bu.Business_unit LIKE 'TATA-TVM%'
  )
GROUP BY 
    bu.Business_unit,
    CASE 
        WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
        WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
        WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
        WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
        WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
        WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
        WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
        WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
    END,
    dg.Group_Name,
    dp.Department,
    dp.Designation,
    dp.Rowid
ORDER BY  
    dp.Rowid;

    `;

    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
      replacements: { Group_Name: groupArray },
    });

    return successResponse(res, 'Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in getdesignationplan:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

const getdesignationactual = async (req, res) => {
  try {
    let { Group_Name } = req.body;  

    if (!Group_Name) {
      return errorResponse(res, 'Group_Name is required', 400);
    }

    // Convert comma-separated string to array
    const groupArray = Group_Name.split(',')
      .map(g => g.trim())
      .filter(Boolean);

    if (groupArray.length === 0) {
      return errorResponse(res, 'No valid group names provided', 400);
    }

    const query = `
SELECT 
    bu.Business_unit,
    CASE 
        WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
        WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
        WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
        WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
        WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
        WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
        WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
        WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
    END AS BrandName,
    dg.Group_Name,
    em.Department,
    em.Designation,
    COUNT(em.EmployeeID) AS Actual
FROM Com_16_Employee_Basic em
INNER JOIN Com_198_Business_Unit bu ON em.BUnit = bu.Business_unit
INNER JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
INNER JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
WHERE dg.Group_Name IN (:Group_Name)
  AND em.Status = 'Y'
  AND (
        bu.Business_unit LIKE 'HONDA-GS%'
     OR bu.Business_unit LIKE 'HONDA%'
     OR bu.Business_unit LIKE 'TVS%'
     OR bu.Business_unit LIKE 'HYUNDAI%'
     OR bu.Business_unit LIKE 'MAHINDRA-PERSONAL%'
     OR bu.Business_unit LIKE 'MAHINDRA-PROSPER%'
     OR bu.Business_unit LIKE 'TATA%'
     OR bu.Business_unit LIKE 'TATA-TVM%'
  )
GROUP BY 
    bu.Business_unit,
    CASE 
        WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
        WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
        WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
        WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
        WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
        WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
        WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
        WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
    END,
    dg.Group_Name,
    em.Department,
    em.Designation;
    `;

    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
      replacements: { Group_Name: groupArray },
    });

    return successResponse(res, 'Actual report fetched successfully', result); // ✅ fixed message
  } catch (error) {
    console.error('Error in getdesignationactual:', error);
    return errorResponse(res, 'Failed to fetch actual report', 500);
  }
};

const getdesignationavacancy = async (req, res) => {
  try {
    let { Group_Name } = req.body;   // ✅ changed from req.params to req.body

    if (!Group_Name) {
      return errorResponse(res, 'Group_Name is required', 400);
    }

    // Convert comma-separated string to array
    const groupArray = Group_Name.split(',')
      .map(g => g.trim())
      .filter(Boolean);

    if (groupArray.length === 0) {
      return errorResponse(res, 'No valid group names provided', 400);
    }

    const query = `
      SELECT 
          p.Business_unit,
          p.BrandName,
          p.Group_Name,
          p.Department,
          p.Designation,
          p.Rowid,
          ISNULL(p.TotalPlan, 0) AS TotalPlan,
          ISNULL(a.Actual, 0) AS Actual,
          (ISNULL(p.TotalPlan, 0) - ISNULL(a.Actual, 0)) AS Vacancy
      FROM (
          -- PLAN SUBQUERY
          SELECT 
              bu.Business_unit,
              CASE 
                  WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
                  WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
                  WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
                  WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
                  WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
                  WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
                  WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
                  WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
              END AS BrandName,
              dg.Group_Name,
              dp.Department,
              dp.Designation,
              dp.Rowid,
              SUM(dp.Plan1) AS TotalPlan
          FROM Hr_120_Designation_Plan dp
          INNER JOIN Com_198_Business_Unit bu 
              ON dp.BUnit = bu.Business_unit
          INNER JOIN Com_3_Company_Name_Master cm 
              ON bu.Unit = cm.Company_Name
          INNER JOIN Hr_Designation_Group dg 
              ON dp.Designation = dg.Designation
          WHERE dg.Group_Name IN (:Group_Name)
            AND (
                  bu.Business_unit LIKE 'HONDA-GS%'
               OR bu.Business_unit LIKE 'HONDA%'
               OR bu.Business_unit LIKE 'TVS%'
               OR bu.Business_unit LIKE 'HYUNDAI%'
               OR bu.Business_unit LIKE 'MAHINDRA-PERSONAL%'
               OR bu.Business_unit LIKE 'MAHINDRA-PROSPER%'
               OR bu.Business_unit LIKE 'TATA%'
               OR bu.Business_unit LIKE 'TATA-TVM%'
            )
          GROUP BY 
              bu.Business_unit,
              CASE 
                  WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
                  WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
                  WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
                  WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
                  WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
                  WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
                  WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
                  WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
              END,
              dg.Group_Name,
              dp.Department,
              dp.Designation,
              dp.Rowid
      ) p
      LEFT JOIN (
          -- ACTUAL SUBQUERY
          SELECT 
              bu.Business_unit,
              CASE 
                  WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
                  WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
                  WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
                  WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
                  WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
                  WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
                  WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
                  WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
              END AS BrandName,
              em.Department,
              em.Designation,
              a.Rowid,
              COUNT(*) AS Actual
          FROM Com_3_Company_Name_Master cm
          INNER JOIN Com_16_Employee_Basic em 
              ON cm.Company_Name = em.Unit
          INNER JOIN Com_198_Business_Unit bu 
              ON cm.Company_Name = bu.Unit
          INNER JOIN Hr_120_Designation_Plan a 
              ON a.BUnit = bu.Business_unit
             AND a.Department = em.Department
             AND a.Designation = em.Designation
             AND a.Category = em.Category
             AND a.SubCategory = em.SubCategory
          INNER JOIN Hr_Designation_Group dg 
              ON em.Designation = dg.Designation
          WHERE dg.Group_Name IN (:Group_Name)
            AND em.Status = 'Y'
            AND (
                  bu.Business_unit LIKE 'HONDA-GS%'
               OR bu.Business_unit LIKE 'HONDA%'
               OR bu.Business_unit LIKE 'TVS%'
               OR bu.Business_unit LIKE 'HYUNDAI%'
               OR bu.Business_unit LIKE 'MAHINDRA-PERSONAL%'
               OR bu.Business_unit LIKE 'MAHINDRA-PROSPER%'
               OR bu.Business_unit LIKE 'TATA%'
               OR bu.Business_unit LIKE 'TATA-TVM%'
            )
          GROUP BY 
              bu.Business_unit,
              CASE 
                  WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
                  WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
                  WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
                  WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
                  WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
                  WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
                  WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
                  WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
              END,
              em.Department,
              em.Designation,
              a.Rowid
      ) a
          ON p.Business_unit = a.Business_unit
         AND p.BrandName = a.BrandName
         AND p.Department = a.Department
         AND p.Designation = a.Designation
         AND p.Rowid = a.Rowid
      WHERE (ISNULL(p.TotalPlan, 0) - ISNULL(a.Actual, 0)) > 0
      ORDER BY 
          p.Rowid;
    `;

    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
      replacements: { Group_Name: groupArray },
    });

    return successResponse(res, 'Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in getdesignationavacancy:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

const getdesignationexcess = async (req, res) => {
  try {
    let { Group_Name } = req.body;   // ✅ changed from req.params to req.body

    if (!Group_Name) {
      return errorResponse(res, 'Group_Name is required', 400);
    }

    // Convert comma-separated string to array
    const groupArray = Group_Name.split(',')
      .map(g => g.trim())
      .filter(Boolean);

    if (groupArray.length === 0) {
      return errorResponse(res, 'No valid group names provided', 400);
    }

    const query = `
      SELECT 
          bu.Business_unit,
          CASE 
              WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
              WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
              WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
              WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
              WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
              WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
              WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
              WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
          END AS BrandName,
          dg.Group_Name,
          em.Department,
          em.Designation,
          COUNT(em.Excess) AS excess
      FROM Com_16_Employee_Basic em
      INNER JOIN Com_198_Business_Unit bu ON em.BUnit = bu.Business_unit
      INNER JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
      INNER JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
      WHERE dg.Group_Name IN (:Group_Name)
        AND em.Status = 'Y'
        AND (
              bu.Business_unit LIKE 'HONDA-GS%'
           OR bu.Business_unit LIKE 'HONDA%'
           OR bu.Business_unit LIKE 'TVS%'
           OR bu.Business_unit LIKE 'HYUNDAI%'
           OR bu.Business_unit LIKE 'MAHINDRA-PERSONAL%'
           OR bu.Business_unit LIKE 'MAHINDRA-PROSPER%'
           OR bu.Business_unit LIKE 'TATA%'
           OR bu.Business_unit LIKE 'TATA-TVM%'
        )
      GROUP BY 
          bu.Business_unit,
          CASE 
              WHEN bu.Business_unit LIKE 'HONDA-GS%' THEN 'HONDA-GENSET'
              WHEN bu.Business_unit LIKE 'HONDA%' THEN 'HONDA-CARS'
              WHEN bu.Business_unit LIKE 'TVS%' THEN 'TVS'
              WHEN bu.Business_unit LIKE 'HYUNDAI%' THEN 'HYUNDAI'
              WHEN bu.Business_unit LIKE 'MAHINDRA-PERSONAL%' THEN 'MAHINDRA-PERSONAL'
              WHEN bu.Business_unit LIKE 'MAHINDRA-PROSPER%' THEN 'MAHINDRA-PROSPERS'
              WHEN bu.Business_unit LIKE 'TATA%' THEN 'TATA TN'
              WHEN bu.Business_unit LIKE 'TATA-TVM%' THEN 'TATA KL'
          END,
          dg.Group_Name,
          em.Department,
          em.Designation;
    `;

    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
      replacements: { Group_Name: groupArray },
    });

    return successResponse(res, 'Excess report fetched successfully', result);
  } catch (error) {
    console.error('Error in getdesignationexcess:', error);
    return errorResponse(res, 'Failed to fetch excess report', 500);
  }
};

const getallreports = async (req, res) => {

  try {
    // Get values from request body instead of params
    const { Group_Name, Division } = req.body;   // ✅ changed here

    if (!Group_Name || !Division) {
      return errorResponse(res, 'Group_Name and Division are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const groupNames = Group_Name.split(',').map(g => g.trim());
    const Divisions = Division.split(',').map(b => b.trim());


    // Query with parameterized replacements
    const query = `
      

;WITH PlanData AS (
    SELECT 
	    cm.Divsion,
        cm.Brand,              
        dg.Group_Name,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
        dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON dp.Designation = dg.Designation
    WHERE dg.Group_Name IN (:Group_Name)
	  AND cm.Divsion  IN (:Division) 
    GROUP BY 
        cm.Brand, dg.Group_Name, cm.Divsion,
        dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
),
ActualAgg AS (
    SELECT
	    cm.Divsion,
        cm.Brand,               
        dg.Group_Name,
        em.Department,
        em.Category,
        em.SubCategory,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
     WHERE dg.Group_Name IN (:Group_Name)
	  AND cm.Divsion IN (:Division)
      AND em.Status = 'Y'
),
NonPlanEmployees AS (
    SELECT
	    cm.Divsion,
        cm.Brand,               
        dg.Group_Name,
        em.Department,
        em.Category,
        em.SubCategory,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND dg.Group_Name IN (:Group_Name)
	  AND cm.Divsion IN (:Division) 
),
CombinedActual AS (
    SELECT DISTINCT 
        Brand,                
        Group_Name,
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
        COALESCE(p.Brand, a.Brand) AS Brand,      
        COALESCE(p.Group_Name, a.Group_Name) AS Group_Name,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
        SUM(ISNULL(a.Excess, 0)) AS Excess,
        (ISNULL(p.TotalPlan,0) - (COUNT(DISTINCT a.EmployeeID) - SUM(ISNULL(a.Excess,0)))) AS Vacancy,
        p.Rowid
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
       ON p.Brand      = a.Brand     
      AND p.Group_Name = a.Group_Name
      AND p.Department = a.Department
      AND p.Designation = a.Designation
      AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
      AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
    GROUP BY 
        COALESCE(p.Brand, a.Brand),
        COALESCE(p.Group_Name, a.Group_Name),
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
    STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames
FROM MainAgg m
LEFT JOIN (
    SELECT DISTINCT
        Brand,               
        Group_Name,
        Department,
        Category,
        SubCategory,
        Designation,
        EmployeeID,
        EmployeeName
    FROM CombinedActual
) e ON 
   m.Brand = e.Brand
   AND m.Group_Name = e.Group_Name
   AND m.Department = e.Department
   AND m.Designation = e.Designation
   AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
   AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
GROUP BY 
     m.Brand, m.Group_Name, m.Department, m.Category, m.SubCategory, 
     m.Designation, m.TotalPlan, m.Actual, m.Vacancy, m.Excess, m.Rowid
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


const result = await sequelize.query(query, {
  type: sequelize.QueryTypes.SELECT,
  replacements: {
    Division: Divisions,   // matches :Division in query
    Group_Name: groupNames // matches :Group_Name in query
  }
});

    return successResponse(res, 'Excess without plan report fetched successfully', result);

  } catch (error) {
    console.error('Error in excessTotal:', error);
    return errorResponse(res, 'Failed to fetch excess without plan report', 500);
  }
};











// DESIGNATION GROUPS DETAILS (MULTI BRAND DESIGNATION GROUP)

const Multibranddetail = async (req, res) => {
    try {
    const { Group_Name, Division } = req.body; 

    if (!Group_Name || !Division) {
      return errorResponse(res, 'Group_Name and Division are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const groupNames = Group_Name.split(',').map(g => g.trim());
    const Divisions = Division.split(',').map(b => b.trim());

    const query = `

    
;WITH PlanData AS (
    SELECT 
	    cm.Divsion,
        cm.Brand,
        dg.Group_Name,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON dp.Designation = dg.Designation
    WHERE dg.Group_Name IN (:groupNames) 
	      AND cm.Divsion IN (:Division)
    GROUP BY cm.Brand, dg.Group_Name, cm.Divsion
),

ActualData AS (
    SELECT 
	    cm.Divsion,
        cm.Brand,
        dg.Group_Name,
        COUNT(DISTINCT em.EmployeeID) AS ActualCount,
        SUM(ISNULL(em.Excess,0)) AS TotalExcess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
    WHERE em.Status = 'Y'
      AND dg.Group_Name IN (:groupNames)
	  AND cm.Divsion IN (:Division)
    GROUP BY cm.Brand, dg.Group_Name, cm.Divsion
)

SELECT 
    p.Brand,
    p.Group_Name,
    p.TotalPlan,
    ISNULL(a.ActualCount, 0) AS Actual,
    (ISNULL(a.ActualCount, 0) - ISNULL(a.TotalExcess, 0)) AS Matched,
    (ISNULL(p.TotalPlan, 0) - (ISNULL(a.ActualCount, 0) - ISNULL(a.TotalExcess, 0))) AS Vacancy,
    ISNULL(a.TotalExcess, 0) AS Excess
FROM PlanData p
LEFT JOIN ActualData a
    ON p.Brand = a.Brand
   AND p.Group_Name = a.Group_Name
ORDER BY 
    CASE 
        WHEN p.Brand = 'HONDA-GENSET' THEN 1
        WHEN p.Brand = 'TVS' THEN 2
        WHEN p.Brand = 'HYUNDAI' THEN 3
        WHEN p.Brand = 'HONDA-CARS' THEN 4
        WHEN p.Brand = 'MAHINDRA-PERSONAL' THEN 5
        WHEN p.Brand = 'MAHINDRA-PROSPER' THEN 6
        WHEN p.Brand = 'TATA-TVL' THEN 7
        WHEN p.Brand = 'TATA-TVM' THEN 8
        ELSE 9
    END;





    `;


const result = await sequelize.query(query, {
  type: sequelize.QueryTypes.SELECT,
  replacements: {
    groupNames,    // ✅ matches :groupNames
    Division: Divisions // ✅ matches :Division
  }
});
    return successResponse(res, 'Multibrandsummary report fetched successfully', result);

  } catch (error) {
    console.error('Error in Multibrandsummary:', error);
    return errorResponse(res, 'Failed to fetch Multibrandsummary report', 500);
  }
};

const Multidesignsummary = async (req, res) => {
   try {
    const { Group_Name, Division } = req.body; 

    if (!Group_Name || !Division) {
      return errorResponse(res, 'Group_Name and Division are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const groupNames = Group_Name.split(',').map(g => g.trim());
    const Divisions = Division.split(',').map(b => b.trim());

//     const query = `
// ;WITH PlanData AS (
//     SELECT 
//         bu.Business_unit AS BusinessUnit,
// 		cm.Divsion,
//         cm.Brand,
// 		 dg.Group_Name,
//         dp.Department,
//         dp.Category,
//         dp.SubCategory,
//         dp.Designation,
//         dp.Rowid,
//         SUM(dp.Plan1) AS TotalPlan
//     FROM Hr_120_Designation_Plan dp
//     JOIN Com_198_Business_Unit bu  ON dp.BUnit = bu.Business_unit
//     JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
//   JOIN Hr_Designation_Group dg ON dp.Designation = dg.Designation
//     WHERE dg.Group_Name IN (:groupNames)
// 		And cm.Divsion  IN (:Division) 
//     GROUP BY 
//         bu.Business_unit, cm.Brand,dg.Group_Name,cm.Divsion, 
//         dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
// ),
// ActualAgg AS (
//     SELECT 
//         em.BUnit AS BusinessUnit,
// 		cm.Divsion,
//         cm.Brand,
// 		dg.Group_Name,
//         em.Department,
//         em.Category,
//         em.SubCategory,
//         em.Designation,
//         em.EmployeeID,
//         em.Name AS EmployeeName
//     FROM Com_16_Employee_Basic em
//     JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
//     JOIN Com_198_Business_Unit bu ON em.BUnit = bu.Business_unit
//    JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
//     WHERE dg.Group_Name IN (:groupNames)
// 		And cm.Divsion  IN (:Division) 
//       AND em.Status = 'Y'
//       AND ISNULL(em.Excess,0) = 0  
// )
// SELECT 
//     p.BusinessUnit,
//     p.Brand,
// 	p.Group_Name,
//     p.Department,
//     p.Category,
//     p.SubCategory,
//     p.Designation,
//     p.TotalPlan,
//     p.Rowid,
//     COUNT(a.EmployeeID) AS Actual,
//     STRING_AGG(CAST(a.EmployeeID AS NVARCHAR(MAX)), ', ')   AS EmployeeIDs,
//     STRING_AGG(CAST(a.EmployeeName AS NVARCHAR(MAX)), ', ') AS EmployeeNames
// FROM PlanData p
// LEFT JOIN ActualAgg a
//        ON p.BusinessUnit = a.BusinessUnit
//       AND p.Department   = a.Department
//       AND p.Designation  = a.Designation
//       AND ISNULL(p.Category,'N/A')   = ISNULL(a.Category,'N/A')
//       AND ISNULL(p.SubCategory,'N/A')= ISNULL(a.SubCategory,'N/A')
// WHERE p.TotalPlan > 0
// GROUP BY 
//     p.BusinessUnit, p.Brand, p.Group_Name,
//     p.Department, p.Category, 
//     p.SubCategory, p.Designation,
//     p.TotalPlan, p.Rowid
// ORDER BY 
//     CASE 
//         WHEN p.Brand = 'HONDA-GENSET' THEN 1
//         WHEN p.Brand = 'TVS' THEN 2
//         WHEN p.Brand = 'HYUNDAI' THEN 3
//         WHEN p.Brand = 'HONDA-CARS' THEN 4
//         WHEN p.Brand = 'MAHINDRA-PERSONAL' THEN 5
// 		WHEN p.Brand = 'MAHINDRA-PROSPER' THEN 6
//         WHEN p.Brand = 'TATA-TVL' THEN 7
// 		WHEN p.Brand = 'TATA-TVM' THEN 8
//         ELSE 9
//     END,
//     p.Rowid;

//     `;

const query = `
;WITH PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
        cm.Divsion,
        cm.Brand,
        dg.Group_Name,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
        dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu  ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON dp.Designation = dg.Designation
    WHERE dg.Group_Name IN (:groupNames)
      AND cm.Divsion IN (:Division)
    GROUP BY 
        bu.Business_unit, cm.Brand, dg.Group_Name, cm.Divsion,
        dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
),
ActualAgg AS (
    SELECT 
        em.BUnit AS BusinessUnit,
        cm.Divsion,
        cm.Brand,
        dg.Group_Name,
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
    JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
    WHERE dg.Group_Name IN (:groupNames)
      AND cm.Divsion IN (:Division)
      AND em.Status = 'Y'
      AND ISNULL(em.Excess, 0) = 0  
)
SELECT 
    p.BusinessUnit,
    p.Brand,
    p.Group_Name,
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
    p.BusinessUnit, p.Brand, p.Group_Name,
    p.Department, p.Category, 
    p.SubCategory, p.Designation,
    p.TotalPlan, p.Rowid
ORDER BY 
    CASE 
        WHEN p.Brand = 'HONDA-GENSET' THEN 1
        WHEN p.Brand = 'TVS' THEN 2
        WHEN p.Brand = 'HYUNDAI' THEN 3
        WHEN p.Brand = 'HONDA-CARS' THEN 4
        WHEN p.Brand = 'MAHINDRA-PERSONAL' THEN 5
        WHEN p.Brand = 'MAHINDRA-PROSPER' THEN 6
        WHEN p.Brand = 'TATA-TVL' THEN 7
        WHEN p.Brand = 'TATA-TVM' THEN 8
        ELSE 9
    END,
    p.Rowid;
`;











const result = await sequelize.query(query, {
  type: sequelize.QueryTypes.SELECT,
  replacements: {
    groupNames,    
    Division: Divisions 
  }
});

    res.json({ success: true, message:"Multidesignsummary report",content: result });
  } catch (error) {
    console.error('Error in Multidesignsummary:', error);
    res.status(500).json({ success: false, message: 'Server Error' });
  }
};

const multidesignexcessplan = async (req, res) => {
  try {
    const { Group_Name, Division } = req.body; 

    if (!Group_Name || !Division) {
      return errorResponse(res, 'Group_Name and Division are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const groupNames = Group_Name.split(',').map(g => g.trim());
    const Divisions = Division.split(',').map(b => b.trim());

    const query = `
SELECT
    cm.Divsion,
    cm.Brand,
    dg.Group_Name,
    em.EmployeeID,
    em.Name,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.SubCategory,
    em.Designation,
    dp.Plan1,
    COUNT(*) OVER (
        PARTITION BY em.BUnit, em.Department, em.Category, em.SubCategory, em.Designation
    ) AS Actual
FROM Com_16_Employee_Basic em
LEFT JOIN Hr_120_Designation_Plan dp  
       ON em.BUnit = dp.BUnit
      AND em.Department = dp.Department
      AND em.Designation = dp.Designation
      AND ISNULL(em.Category, 'N/A')   = ISNULL(dp.Category, 'N/A') 
      AND ISNULL(em.SubCategory, 'N/A')= ISNULL(dp.SubCategory, 'N/A') 
INNER JOIN Com_3_Company_Name_Master cm 
        ON em.Unit = cm.Company_Name
LEFT JOIN Hr_Designation_Group dg 
       ON em.Designation = dg.Designation
WHERE em.Status = 'Y' 
   AND ISNULL(em.Excess, 0) <> 0  
  AND dg.Group_Name IN (:groupNames)
  AND cm.Divsion  IN (:Division)
ORDER BY 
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
  type: sequelize.QueryTypes.SELECT,
  replacements: {
    groupNames,    
    Division: Divisions 
  }
});

    return successResponse(res, 'Excess report fetched successfully', result);
  } catch (error) {
    console.error('Error in multidesignexcessplan:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

const multidesignexcesszeroplan = async (req, res) => {
  try {
    const { Group_Name, Division } = req.body; 

    if (!Group_Name || !Division) {
      return errorResponse(res, 'Group_Name and Division are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const groupNames = Group_Name.split(',').map(g => g.trim());
    const Divisions = Division.split(',').map(b => b.trim());

    const query = `
SELECT
    cm.Divsion, 
    cm.Brand,
    dg.Group_Name,
    em.EmployeeID,
    em.Name,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.SubCategory,
    em.Designation,
    dp.Plan1,
    COUNT(*) OVER (
        PARTITION BY em.BUnit, em.Department, em.Category, em.SubCategory, em.Designation
    ) AS Actual
FROM Com_16_Employee_Basic em
LEFT JOIN Hr_120_Designation_Plan dp  
       ON em.BUnit = dp.BUnit
      AND em.Department = dp.Department
      AND em.Designation = dp.Designation
      AND ISNULL(em.Category, 'N/A')   = ISNULL(dp.Category, 'N/A') 
      AND ISNULL(em.SubCategory, 'N/A')= ISNULL(dp.SubCategory, 'N/A') 
INNER JOIN Com_3_Company_Name_Master cm 
        ON em.Unit = cm.Company_Name
LEFT JOIN Hr_Designation_Group dg 
       ON em.Designation = dg.Designation
WHERE em.Status = 'Y' 
     AND dp.Plan1 = 0
  AND ISNULL(em.Excess,0) = 0    
  AND dg.Group_Name IN (:groupNames)
  AND cm.Divsion  IN (:Division)
ORDER BY 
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
  type: sequelize.QueryTypes.SELECT,
  replacements: {
    groupNames,    
    Division: Divisions 
  }
});

    return successResponse(res, 'Excess Zero Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in multidesignexcessplan:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

const multiexcesswithoutplan = async (req, res) => {
   try {
    const { Group_Name, Division } = req.body; 

    if (!Group_Name || !Division) {
      return errorResponse(res, 'Group_Name and Division are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const groupNames = Group_Name.split(',').map(g => g.trim());
    const Divisions = Division.split(',').map(b => b.trim());

    const query = `
      SELECT 
          cm.Divsion,
          cm.Brand,
          dg.Group_Name,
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
      FROM 
          Com_16_Employee_Basic em
      LEFT JOIN 
          Hr_120_Designation_Plan dp  
              ON em.BUnit = dp.BUnit
              AND em.Department = dp.Department
              AND em.Designation = dp.Designation
              AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A') 
              AND ISNULL(em.subcategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A') 
      INNER JOIN 
          Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
      LEFT JOIN 
          Hr_Designation_Group dg ON em.Designation = dg.Designation
      WHERE 
          em.Status = 'Y' 
           AND dp.Plan1 IS NULL
          AND ISNULL(em.Excess, 0) = 0   -- <-- Only employees without excess
          AND dg.Group_Name IN (:groupNames)
          AND cm.Divsion  IN (:Division)
ORDER BY 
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
  type: sequelize.QueryTypes.SELECT,
  replacements: {
    groupNames,    
    Division: Divisions 
  }
});

    return successResponse(res, 'Excess without plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in multiexcesswithoutplan:', error);
    return errorResponse(res, 'Failed to fetch excess without plan report', 500);
  }
};







// DESIGNATION GROUP SUMMARY (SINGLE BRAND DESIGNATION GROUP)

const excessToatal = async (req, res) => {
  try {
    // Get values from request body instead of params
    const { Group_Name, brandName } = req.body;   // ✅ changed here

    if (!Group_Name || !brandName) {
      return errorResponse(res, 'Group_Name and brandName are required', 400);
    }

    // Convert to arrays (supports multiple comma-separated values)
    const groupNames = Group_Name.split(',').map(g => g.trim());
    const brandNames = brandName.split(',').map(b => b.trim());

    const query = `
;WITH PlanData AS (
    SELECT 
        cm.BrandName,
        dg.Group_Name,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
        dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON dp.Designation = dg.Designation
    WHERE dg.Group_Name IN (:groupNames)
	AND cm.BrandName IN (:brandNames)
    GROUP BY 
        cm.BrandName, dg.Group_Name,
        dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
),
ActualAgg AS (
    SELECT 
        cm.BrandName,
        dg.Group_Name,
        em.Department,
        em.Category,
        em.SubCategory,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
    WHERE dg.Group_Name IN (:groupNames)
	AND cm.BrandName IN (:brandNames)
      AND em.Status = 'Y'
),
NonPlanEmployees AS (
    SELECT 
        cm.BrandName,
        dg.Group_Name,
        em.Department,
        em.Category,
        em.SubCategory,
        em.Designation,
        em.EmployeeID,
        em.Name AS EmployeeName,
        ISNULL(em.Excess,0) AS Excess
    FROM Com_16_Employee_Basic em
    JOIN Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
    JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
    LEFT JOIN Hr_120_Designation_Plan dp  
           ON em.BUnit = dp.BUnit
          AND em.Department = dp.Department
          AND em.Designation = dp.Designation
          AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A')
          AND ISNULL(em.SubCategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A')
    WHERE em.Status = 'Y'
      AND dp.BUnit IS NULL
      AND ISNULL(em.Excess, 0) <> 0
      AND dg.Group_Name IN (:groupNames)
	  AND cm.BrandName IN (:brandNames)
),
CombinedActual AS (
    SELECT DISTINCT 
        BrandName,
        Group_Name,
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
        COALESCE(p.BrandName, a.BrandName) AS BrandName,
        COALESCE(p.Group_Name, a.Group_Name) AS Group_Name,
        COALESCE(p.Department, a.Department) AS Department,
        COALESCE(p.Category, a.Category) AS Category,
        COALESCE(p.SubCategory, a.SubCategory) AS SubCategory,
        COALESCE(p.Designation, a.Designation) AS Designation,
        ISNULL(p.TotalPlan, 0) AS TotalPlan,
        COUNT(DISTINCT a.EmployeeID) AS Actual,
       (ISNULL(p.TotalPlan,0) - (COUNT(DISTINCT a.EmployeeID) - SUM(ISNULL(a.Excess,0)))) AS Vacancy,
        SUM(ISNULL(a.Excess, 0)) AS Excess,
        p.Rowid
    FROM PlanData p
    FULL OUTER JOIN CombinedActual a
       ON p.BrandName    = a.BrandName  
      AND p.Group_Name   = a.Group_Name
      AND p.Department   = a.Department
      AND p.Designation  = a.Designation
      AND ISNULL(p.Category, 'N/A') = ISNULL(a.Category, 'N/A')
      AND ISNULL(p.SubCategory, 'N/A') = ISNULL(a.SubCategory, 'N/A')
    GROUP BY 
        COALESCE(p.BrandName, a.BrandName),
        COALESCE(p.Group_Name, a.Group_Name),
        COALESCE(p.Department, a.Department),
        COALESCE(p.Category, a.Category),
        COALESCE(p.SubCategory, a.SubCategory),
        COALESCE(p.Designation, a.Designation),
        p.TotalPlan,
        p.Rowid
)
SELECT 
    m.*,
    (m.Actual - m.Excess) AS Matched,
    STRING_AGG(e.EmployeeID, ', ') AS EmployeeIDs,
    STRING_AGG(e.EmployeeName, ', ') AS EmployeeNames
FROM MainAgg m
LEFT JOIN (
    SELECT DISTINCT
        BrandName,
        Group_Name,
        Department,
        Category,
        SubCategory,
        Designation,
        EmployeeID,
        EmployeeName
    FROM CombinedActual
) e ON 
   m.BrandName   = e.BrandName
   AND m.Group_Name = e.Group_Name
   AND m.Department = e.Department
   AND m.Designation = e.Designation
   AND ISNULL(m.Category,'N/A') = ISNULL(e.Category,'N/A')
   AND ISNULL(m.SubCategory,'N/A') = ISNULL(e.SubCategory,'N/A')
GROUP BY 
     m.BrandName, m.Group_Name, m.Department, m.Category, m.SubCategory, 
     m.Designation, m.TotalPlan, m.Actual, m.Vacancy, m.Excess, m.Rowid
ORDER BY 
    CASE 
        WHEN m.BrandName = 'HONDA-GENSET' THEN 1
        WHEN m.BrandName = 'TVS' THEN 2
        WHEN m.BrandName = 'HYUNDAI' THEN 3
        WHEN m.BrandName = 'HONDA-CARS' THEN 4
        WHEN m.BrandName = 'MAHINDRA' THEN 5
        WHEN m.BrandName = 'TATA' THEN 6
        ELSE 7
    END,
    m.Group_Name,
    m.Rowid;
    `;

    const result = await sequelize.query(query, {
      type: sequelize.QueryTypes.SELECT,
      replacements: {
        brandNames,
        groupNames
      }
    });

    return successResponse(res, 'Excess without plan report fetched successfully', result);

  } catch (error) {
    console.error('Error in excessTotal:', error);
    return errorResponse(res, 'Failed to fetch excess without plan report', 500);
  }
};

const getDesignationSummary = async (req, res) => {
  try {
    const { Group_Name, brandName } = req.body;

    if (!Group_Name || !brandName) {
      return res.status(400).json({
        success: false,
        message: "Group_Name and brandName are required in request body",
      });
    }

    // Convert to arrays safely
    const groupNames = Group_Name.split(",").map((g) => g.trim());
    const brandNames = brandName.split(",").map((b) => b.trim());

    const sql = ` 
  ;WITH PlanData AS (
    SELECT 
        bu.Business_unit AS BusinessUnit,
		cm.Divsion,
        cm.BrandName,
		 dg.Group_Name,
        dp.Department,
        dp.Category,
        dp.SubCategory,
        dp.Designation,
        dp.Rowid,
        SUM(dp.Plan1) AS TotalPlan
    FROM Hr_120_Designation_Plan dp
    JOIN Com_198_Business_Unit bu  ON dp.BUnit = bu.Business_unit
    JOIN Com_3_Company_Name_Master cm ON bu.Unit = cm.Company_Name
  JOIN Hr_Designation_Group dg ON dp.Designation = dg.Designation
    WHERE dg.Group_Name IN (:groupNames)
		And cm.BrandName IN (:brandNames) 
    GROUP BY 
        bu.Business_unit, cm.BrandName,dg.Group_Name,cm.Divsion, 
        dp.Department, dp.Category, dp.SubCategory, dp.Designation, dp.Rowid
),
ActualAgg AS (
    SELECT 
        em.BUnit AS BusinessUnit,
		cm.Divsion,
        cm.BrandName,
		dg.Group_Name,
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
   JOIN Hr_Designation_Group dg ON em.Designation = dg.Designation
    WHERE dg.Group_Name IN (:groupNames)
		And cm.BrandName IN (:brandNames) 
      AND em.Status = 'Y'
      AND ISNULL(em.Excess,0) = 0  
)
SELECT 
    p.BusinessUnit,
    p.BrandName,
	  p.Group_Name,
    p.Department,
    p.Category,
    p.SubCategory,
    p.Designation,
    p.TotalPlan,
    p.Rowid,
    COUNT(a.EmployeeID) AS Actual,
    STRING_AGG(CAST(a.EmployeeID AS NVARCHAR(MAX)), ', ')   AS EmployeeID,
    STRING_AGG(CAST(a.EmployeeName AS NVARCHAR(MAX)), ', ') AS EmployeeName,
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
    p.BusinessUnit, p.BrandName, p.Group_Name,
    p.Department, p.Category, 
    p.SubCategory, p.Designation,
    p.TotalPlan, p.Rowid
ORDER BY 
    p.BusinessUnit,
    --p.Group_Name,
    p.Rowid;


     `;

    const results = await sequelize.query(sql, {
      replacements: { groupNames, brandNames },
      type: QueryTypes.SELECT,
    });

    res.json({ success: true, data: results });
  } catch (error) {
    console.error("Error in getDesignationSummary:", error);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};

const excessplan = async (req, res) => {
  try {
    // Get values from request body
    const { Group_Name = "", brandName = "" } = req.body;

    // Safely convert to arrays
    const groupNames = Group_Name
      ? Group_Name.split(",").map((g) => g.trim())
      : [];
    const brandNames = brandName
      ? brandName.split(",").map((b) => b.trim())
      : [];

    if (groupNames.length === 0 || brandNames.length === 0) {
      return errorResponse(res, "Group_Name and brandName are required", 400);
    }

    const query = `
SELECT 
    cm.BrandName,
    dg.Group_Name,
    em.EmployeeID,
    em.Name,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.SubCategory,
    em.Designation,
    dp.Plan1,
    COUNT(*) OVER (
        PARTITION BY em.BUnit, em.Department, em.Category, em.SubCategory, em.Designation
    ) AS Actual
FROM Com_16_Employee_Basic em
LEFT JOIN Hr_120_Designation_Plan dp  
       ON em.BUnit = dp.BUnit
      AND em.Department = dp.Department
      AND em.Designation = dp.Designation
      AND ISNULL(em.Category, 'N/A')   = ISNULL(dp.Category, 'N/A') 
      AND ISNULL(em.SubCategory, 'N/A')= ISNULL(dp.SubCategory, 'N/A') 
INNER JOIN Com_3_Company_Name_Master cm 
        ON em.Unit = cm.Company_Name
LEFT JOIN Hr_Designation_Group dg 
       ON em.Designation = dg.Designation
WHERE em.Status = 'Y' 
   AND ISNULL(em.Excess, 0) <> 0  
  AND dg.Group_Name IN (:groupNames)
   AND cm.BrandName IN (:brandNames)
ORDER BY
em.BUnit, 
dg.Group_Name,
dp.RowID;
    `;

    const result = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: { brandNames, groupNames },
    });

    return successResponse(res, "Plan report fetched successfully", result);
  } catch (error) {
    console.error("Error in excessZeroplan:", error);
    return errorResponse(res, "Failed to fetch plan report", 500);
  }
};

const excessZeroplan = async (req, res) => {
  try {
    // Get values from request body
    const { Group_Name = "", brandName = "" } = req.body;

    // Safely convert to arrays
    const groupNames = Group_Name
      ? Group_Name.split(",").map((g) => g.trim())
      : [];
    const brandNames = brandName
      ? brandName.split(",").map((b) => b.trim())
      : [];

    if (groupNames.length === 0 || brandNames.length === 0) {
      return errorResponse(res, "Group_Name and brandName are required", 400);
    }

    const query = `
SELECT 
    cm.BrandName,
    dg.Group_Name,
    em.EmployeeID,
    em.Name,
    em.BUnit AS BusinessUnit,
    em.Department,
    em.Category,
    em.SubCategory,
    em.Designation,
    dp.Plan1,
    COUNT(*) OVER (
        PARTITION BY em.BUnit, em.Department, em.Category, em.SubCategory, em.Designation
    ) AS Actual
FROM Com_16_Employee_Basic em
LEFT JOIN Hr_120_Designation_Plan dp  
       ON em.BUnit = dp.BUnit
      AND em.Department = dp.Department
      AND em.Designation = dp.Designation
      AND ISNULL(em.Category, 'N/A')   = ISNULL(dp.Category, 'N/A') 
      AND ISNULL(em.SubCategory, 'N/A')= ISNULL(dp.SubCategory, 'N/A') 
INNER JOIN Com_3_Company_Name_Master cm 
        ON em.Unit = cm.Company_Name
LEFT JOIN Hr_Designation_Group dg 
       ON em.Designation = dg.Designation
WHERE em.Status = 'Y' 
     AND dp.Plan1 = 0
  AND ISNULL(em.Excess,0) = 0    
  AND dg.Group_Name IN (:groupNames)
  AND cm.BrandName IN (:brandNames)
  ORDER BY 
    CASE 
        WHEN cm.BrandName = 'HONDA-GENSET' THEN 1
        WHEN cm.BrandName = 'TVS' THEN 2
        WHEN cm.BrandName = 'HYUNDAI' THEN 3
        WHEN cm.BrandName = 'HONDA-CARS' THEN 4
        WHEN cm.BrandName = 'MAHINDRA' THEN 5
        WHEN cm.BrandName = 'TATA' THEN 6
        ELSE 7
    END,
 dp.RowID;
    `;

    const result = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: { brandNames, groupNames },
    });

    return successResponse(res, "Plan report fetched successfully", result);
  } catch (error) {
    console.error("Error in excessZeroplan:", error);
    return errorResponse(res, "Failed to fetch plan report", 500);
  }
};

const excesswithoutplan = async (req, res) => {
  try {
    // Get values from request body safely
    const { Group_Name = "", brandName = "" } = req.body;

    // Validate input
    if (!Group_Name || !brandName) {
      return errorResponse(res, "Group_Name and brandName are required", 400);
    }

    // Convert to arrays if comma-separated
    const groupNames = Group_Name.split(",").map((g) => g.trim());
    const brandNames = brandName.split(",").map((b) => b.trim());

    const query = `
           SELECT 
          cm.BrandName,
          dg.Group_Name,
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
      FROM 
          Com_16_Employee_Basic em
      LEFT JOIN 
          Hr_120_Designation_Plan dp  
              ON em.BUnit = dp.BUnit
              AND em.Department = dp.Department
              AND em.Designation = dp.Designation
              AND ISNULL(em.Category, 'N/A') = ISNULL(dp.Category, 'N/A') 
              AND ISNULL(em.subcategory, 'N/A') = ISNULL(dp.SubCategory, 'N/A') 
      INNER JOIN 
          Com_3_Company_Name_Master cm ON em.Unit = cm.Company_Name
      LEFT JOIN 
          Hr_Designation_Group dg ON em.Designation = dg.Designation
      WHERE 
          em.Status = 'Y' 
           AND dp.Plan1 IS NULL
          AND ISNULL(em.Excess, 0) = 0   -- <-- Only employees without excess
          AND dg.Group_Name IN (:groupNames)
		   AND cm.BrandName IN (:brandNames)
      ORDER BY 
    CASE 
        WHEN cm.BrandName = 'HONDA-GENSET' THEN 1
        WHEN cm.BrandName = 'TVS' THEN 2
        WHEN cm.BrandName = 'HYUNDAI' THEN 3
        WHEN cm.BrandName = 'HONDA-CARS' THEN 4
        WHEN cm.BrandName = 'MAHINDRA' THEN 5
        WHEN cm.BrandName = 'TATA' THEN 6
        ELSE 7
    END,
    dp.RowID;
    `;

    const result = await sequelize.query(query, {
      type: QueryTypes.SELECT,
      replacements: { brandNames, groupNames },
    });

    return successResponse(
      res,
      "Excess Without Plan report fetched successfully",
      result
    );
  } catch (error) {
    console.error("Error in excesswithoutplan:", error);
    return errorResponse(res, "Failed to fetch Excess Without Plan report", 500);
  }
};






module.exports = {
  getdesignationplan, 
  getdesignationactual,
  getdesignationexcess,
  getdesignationavacancy,
  getallreports,

  excessToatal,
  getDesignationSummary,
  excessplan,
  excessZeroplan,
  excesswithoutplan,


  Multibranddetail,
  Multidesignsummary,
  multidesignexcessplan,
  multidesignexcesszeroplan,
  multiexcesswithoutplan
};


