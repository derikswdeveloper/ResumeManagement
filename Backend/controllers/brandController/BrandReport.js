
const { successResponse, errorResponse } = require('../../helper/helper');
const sequelize = require('../../config/db'); // your sequelize instance

//brand

const getPlanReport = async (req, res) => {
  try {
    const { brandName } = req.params;

    const query = `
                    SELECT 
                      cm.BrandName,
                      a.Department,
                      a.Category,
                      a.SubCategory,
                      a.Designation,
                      a.Rowid,
                      SUM(a.Plan1) AS Plan1
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_198_Business_Unit bu ON cm.Company_Name = bu.Unit
                    INNER JOIN 
                      Hr_120_Designation_Plan a ON bu.Business_unit = a.BUnit
                    WHERE
                      cm.BrandName =:brandName
                     
                    GROUP BY 
                      cm.BrandName,
                      a.Department,
                      a.Category,
                      a.SubCategory,
                      a.Designation,
                      a.Rowid
                    HAVING 
                      SUM(a.Plan1) > 0
                    ORDER BY 
                      a.Rowid;

    `;

    const result = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    return successResponse(res, 'Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in getPlanReport:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

const getActualReport = async (req, res) => {
  try {
    const { brandName } = req.params;

    const query = `
                SELECT 
                  cm.BrandName,
                  em.Department,
                  em.Category,
                  em.SubCategory,
                  em.Designation,
                  a.Rowid,
                  COUNT(*) AS Actual
                FROM 
                  Com_3_Company_Name_Master cm
                INNER JOIN 
                  Com_198_Business_Unit bu ON cm.Company_Name = bu.Unit
                INNER JOIN 
                  Com_16_Employee_Basic em ON bu.Business_unit = em.BUnit
                INNER JOIN 
                  Hr_120_Designation_Plan a ON 
                    a.BUnit = bu.Business_unit AND
                    a.Department = em.Department AND 
                    a.Designation = em.Designation AND 
                    a.Category = em.Category AND 
                    a.SubCategory = em.SubCategory
                WHERE 
                  cm.BrandName = :brandName
                  AND em.Department <> 'OPERATIONS'
                  AND em.Status = 'Y'
                GROUP BY 
                  cm.BrandName,
                  em.Department,
                  em.Category,
                  em.SubCategory,
                  em.Designation,
                  a.Rowid
                HAVING 
                  COUNT(*) > 0
                ORDER BY 
                  a.Rowid;         
   
         `;

    const result = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    return successResponse(res, 'Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in getPlanReport:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

const getVacancyReport = async (req, res) => {
  try {
    const { brandName } = req.params;

    const query = `
               SELECT 
                    p.Rowid,
                    p.BrandName,
                    p.Department,
                    p.Category,
                    p.SubCategory,
                    p.Designation,
                    (p.aPlan - ISNULL(a.Actual, 0)) AS Vacancy
                  FROM (
                    -- Plan Subquery
                    SELECT 
                      cm.BrandName,
                      a.Department,
                      a.Category,
                      a.SubCategory,
                      a.Designation,
                      a.Rowid,
                      SUM(a.Plan1) AS aPlan
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_198_Business_Unit bu ON cm.Company_Name = bu.Unit
                    INNER JOIN 
                      Hr_120_Designation_Plan a ON bu.Business_unit = a.BUnit
                    WHERE
                      cm.BrandName = :brandName
                      AND a.Department <> 'OPERATIONS'
                    GROUP BY 
                      cm.BrandName, a.Department, a.Category, a.SubCategory, a.Designation, a.Rowid
                  ) p
                  LEFT JOIN (
                    -- Actual Subquery
                    SELECT 
                      cm.BrandName,
                      em.Department,
                      em.Category,
                      em.SubCategory,
                      em.Designation,
                      COUNT(*) AS Actual
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_16_Employee_Basic em ON cm.Company_Name = em.Unit
                    WHERE 
                      cm.BrandName = :brandName
                      AND em.Department <> 'OPERATIONS'
                      AND em.Status = 'Y'
                    GROUP BY 
                      cm.BrandName, em.Department, em.Category, em.SubCategory, em.Designation
                  ) a ON 
                    p.BrandName = a.BrandName AND
                    p.Department = a.Department AND
                    p.Category = a.Category AND
                    p.SubCategory = a.SubCategory AND
                    p.Designation = a.Designation
                  WHERE 
                    (p.aPlan - ISNULL(a.Actual, 0)) > 0
                  ORDER BY 
                    p.Rowid;
           `;

    const result = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    return successResponse(res, 'Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in getPlanReport:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

const getExcessReport = async (req, res) => {
  try {
    const { brandName } = req.params;

    const query = `
                SELECT 
                    p.Rowid,
                    p.BrandName,
                    p.Department,
                    p.Category,
                    p.SubCategory,
                    p.Designation,
                    (ISNULL(a.Actual, 0) - p.aPlan) AS Excess
                  FROM (
                    -- Plan Subquery
                    SELECT 
                      cm.BrandName,
                      a.Department,
                      a.Category,
                      a.SubCategory,
                      a.Designation,
                      a.Rowid,
                      SUM(a.Plan1) AS aPlan
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_198_Business_Unit bu ON cm.Company_Name = bu.Unit
                    INNER JOIN 
                      Hr_120_Designation_Plan a ON bu.Business_unit = a.BUnit
                    WHERE
                      cm.BrandName = :brandName
                      AND a.Department <> 'OPERATIONS'
                    GROUP BY 
                      cm.BrandName, a.Department, a.Category, a.SubCategory, a.Designation, a.Rowid
                  ) p
                  LEFT JOIN (
                    -- Actual Subquery
                    SELECT 
                      cm.BrandName,
                      em.Department,
                      em.Category,
                      em.SubCategory,
                      em.Designation,
                      COUNT(*) AS Actual
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_16_Employee_Basic em ON cm.Company_Name = em.Unit
                    WHERE 
                      cm.BrandName = :brandName
                      AND em.Department <> 'OPERATIONS'
                      AND em.Status = 'Y'
                    GROUP BY 
                      cm.BrandName, em.Department, em.Category, em.SubCategory, em.Designation
                  ) a ON 
                    p.BrandName = a.BrandName AND
                    p.Department = a.Department AND
                    p.Category = a.Category AND
                    p.SubCategory = a.SubCategory AND
                    p.Designation = a.Designation
                  WHERE 
                    (ISNULL(a.Actual, 0) - p.aPlan) > 0
                  ORDER BY 
                    p.Rowid;


         `;

    const result = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    return successResponse(res, 'Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in getPlanReport:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

//brand location

const getbrandlocationPlanReport = async (req, res) => {
  try {
    const { brandName } = req.params;

    const query = `
                   SELECT 
    cm.BrandName,
    dp.Department,
    dp.Category,
    dp.SubCategory,
    dp.Designation,
    cm.LocationCode,
	dp.Rowid,
    SUM(dp.Plan1) AS Plan1

FROM Hr_120_Designation_Plan dp

INNER JOIN Com_198_Business_Unit bu 
    ON dp.BUnit = bu.Business_unit
INNER JOIN Com_3_Company_Name_Master cm 
    ON bu.Unit = cm.Company_Name
WHERE cm.BrandName =:brandName
GROUP BY 
    cm.BrandName,
    dp.Department,
    dp.Category,
    dp.SubCategory,
    dp.Designation,
    cm.LocationCode,
	dp.Rowid
ORDER BY 
    dp.Rowid;

    `;

    const result = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    return successResponse(res, 'brandlocation Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in getbrandlocationPlanReport:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

const getbrandlocationActualReport = async (req, res) => {
  try {
    const { brandName } = req.params;

    const query = `
               

	 SELECT 
                  cm.BrandName,
                  em.Department,
                  em.Category,
                  em.SubCategory,
                  em.Designation,
				  cm.LocationCode,
                  a.Rowid,
                  COUNT(*) AS Actual
                FROM 
                  Com_3_Company_Name_Master cm
                INNER JOIN 
                  Com_198_Business_Unit bu ON cm.Company_Name = bu.Unit
                INNER JOIN 
                  Com_16_Employee_Basic em ON bu.Business_unit = em.BUnit
                INNER JOIN 
                  Hr_120_Designation_Plan a ON 
                    a.BUnit = bu.Business_unit AND
                    a.Department = em.Department AND 
                    a.Designation = em.Designation AND 
                    a.Category = em.Category AND 
                    a.SubCategory = em.SubCategory
                WHERE 
                  cm.BrandName  = :brandName
                  AND em.Status = 'Y'
                GROUP BY 
                  cm.BrandName,
                  em.Department,
                  em.Category,
                  em.SubCategory,
                  em.Designation,
				  cm.LocationCode,
                  a.Rowid
                HAVING 
                  COUNT(*) > 0
                ORDER BY 
                  a.Rowid;           
   
         `;

    const result = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    return successResponse(res, 'brandlocationActual report fetched successfully', result);
  } catch (error) {
    console.error('Error in getbrandlocationActualReport:', error);
    return errorResponse(res, 'Failed to fetch brand location Actual report', 500);
  }
};

const getbrandlocationVacancyReport = async (req, res) => {
  try {
    const { brandName } = req.params;

    const query = `
                SELECT 
                    p.Rowid,
                    p.BrandName,
                    p.Department,
                    p.Category,
                    p.SubCategory,
                    p.Designation,
					p.LocationCode,
                    (p.aPlan - ISNULL(a.Actual, 0)) AS Vacancy
                  FROM (
                    -- Plan Subquery
                    SELECT 
                      cm.BrandName,
                      a.Department,
                      a.Category,
                      a.SubCategory,
                      a.Designation,
					  cm.LocationCode,
                      a.Rowid,
					  
                      SUM(a.Plan1) AS aPlan
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_198_Business_Unit bu ON cm.Company_Name = bu.Unit
                    INNER JOIN 
                      Hr_120_Designation_Plan a ON bu.Business_unit = a.BUnit
                    WHERE
                      cm.BrandName = :brandName
                    
                    GROUP BY 
                      cm.BrandName, a.Department, a.Category, a.SubCategory, a.Designation,cm.LOcationCode, a.Rowid
                  ) p
                  LEFT JOIN (
                    -- Actual Subquery
                    SELECT 
                      cm.BrandName,
                      em.Department,
                      em.Category,
                      em.SubCategory,
                      em.Designation,
					  cm.LocationCode,
                      COUNT(*) AS Actual
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_16_Employee_Basic em ON cm.Company_Name = em.Unit
                    WHERE 
                      cm.BrandName = :brandName
                      
                      AND em.Status = 'Y'
                    GROUP BY 
                      cm.BrandName, em.Department, em.Category, em.SubCategory, em.Designation,cm.LOcationCode
                  ) a ON 
                    p.BrandName = a.BrandName AND
                    p.Department = a.Department AND
                    p.Category = a.Category AND
                    p.SubCategory = a.SubCategory AND
                    p.Designation = a.Designation
                  WHERE 
                    (p.aPlan - ISNULL(a.Actual, 0)) > 0
                  ORDER BY 
                    p.Rowid;
           `;

    const result = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    return successResponse(res, 'Brand Location Vacancy report fetched successfully', result);
  } catch (error) {
    console.error('Error in getbrandlocationVacancyReport:', error);
    return errorResponse(res, 'Failed to fetch Brand location Vacancy report', 500);
  }
};

const getbrandlocationExcessReport = async (req, res) => {
  try {
    const { brandName } = req.params;

    const query = `
                SELECT 
                    p.Rowid,
                    p.BrandName,
                    p.Department,
                    p.Category,
                    p.SubCategory,
                    p.Designation,
                    (ISNULL(a.Actual, 0) - p.aPlan) AS Excess
                  FROM (
                    -- Plan Subquery
                    SELECT 
                      cm.BrandName,
                      a.Department,
                      a.Category,
                      a.SubCategory,
                      a.Designation,
                      a.Rowid,
                      SUM(a.Plan1) AS aPlan
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_198_Business_Unit bu ON cm.Company_Name = bu.Unit
                    INNER JOIN 
                      Hr_120_Designation_Plan a ON bu.Business_unit = a.BUnit
                    WHERE
                      cm.BrandName = :brandName
                      AND a.Department <> 'OPERATIONS'
                    GROUP BY 
                      cm.BrandName, a.Department, a.Category, a.SubCategory, a.Designation, a.Rowid
                  ) p
                  LEFT JOIN (
                    -- Actual Subquery
                    SELECT 
                      cm.BrandName,
                      em.Department,
                      em.Category,
                      em.SubCategory,
                      em.Designation,
                      COUNT(*) AS Actual
                    FROM 
                      Com_3_Company_Name_Master cm
                    INNER JOIN 
                      Com_16_Employee_Basic em ON cm.Company_Name = em.Unit
                    WHERE 
                      cm.BrandName = :brandName
                      AND em.Department <> 'OPERATIONS'
                      AND em.Status = 'Y'
                    GROUP BY 
                      cm.BrandName, em.Department, em.Category, em.SubCategory, em.Designation
                  ) a ON 
                    p.BrandName = a.BrandName AND
                    p.Department = a.Department AND
                    p.Category = a.Category AND
                    p.SubCategory = a.SubCategory AND
                    p.Designation = a.Designation
                  WHERE 
                    (ISNULL(a.Actual, 0) - p.aPlan) > 0
                  ORDER BY 
                    p.Rowid;


         `;

    const result = await sequelize.query(query, {
      replacements: { brandName },
      type: sequelize.QueryTypes.SELECT,
    });

    return successResponse(res, 'Plan report fetched successfully', result);
  } catch (error) {
    console.error('Error in getPlanReport:', error);
    return errorResponse(res, 'Failed to fetch plan report', 500);
  }
};

module.exports = { 
  getPlanReport,
  getActualReport,
  getVacancyReport,
  getExcessReport ,
  getbrandlocationPlanReport,
  getbrandlocationActualReport,
  getbrandlocationVacancyReport,
  getbrandlocationExcessReport
};



