const { successResponse, errorResponse } = require('../../helper/helper');
const sequelize = require('../../config/db'); // your sequelize instance

const getdivisionplan = async (req, res) => {
    try {
        const { division } = req.params;

        const query = `
                   
                    SELECT 
                        dp.BUnit,
                        dp.Unit,
                        --dp.Rowid,
                        SUM(dp.Plan1) AS TotalPlan
                    FROM 
                        Hr_120_Designation_Plan dp
                    INNER JOIN 
                        Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
                    WHERE 
                        dp.Division = :division
                    GROUP BY 
                        dp.BUnit,
                        dp.Unit;
                        --dp.Rowid
                    --ORDER BY 
                        --dp.Rowid;
    `;

        const result = await sequelize.query(query, {
            replacements: { division },
            type: sequelize.QueryTypes.SELECT,
        });

        return successResponse(res, 'Plan report fetched successfully', result);
    } catch (error) {
        console.error('Error in getdivisionplan:', error);
        return errorResponse(res, 'Failed to fetch plan report', 500);
    }
};

const getdivisionactual = async (req, res) => {
    try {
        const { division } = req.params;

        const query = `
                    SELECT 
                    dp.BUnit,
                    dp.Unit,
                COUNT(emp.EmployeeID) AS Actual
                FROM 
                    Hr_120_Designation_Plan dp
                INNER JOIN 
                    Com_198_Business_Unit bu ON dp.BUnit = bu.Business_unit
                INNER JOIN 
                    Com_16_Employee_Basic emp ON emp.BUnit = bu.Business_unit
                INNER JOIN 
                    Com_3_Company_Name_Master cm ON emp.Unit = cm.Company_Name
                WHERE 
                    cm.Divsion = :division
                    AND  emp.status='Y'
                GROUP BY 
                    dp.BUnit,
                    dp.Unit;
    `;

        const result = await sequelize.query(query, {
            replacements: { division },
            type: sequelize.QueryTypes.SELECT,
        });

        return successResponse(res, 'actual report fetched successfully', result);
    } catch (error) {
        console.error('Error in getdivisionactual:', error);
        return errorResponse(res, 'Failed to fetch actual report', 500);
    }
};

module.exports = { getdivisionplan, getdivisionactual };
