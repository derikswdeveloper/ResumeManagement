//Reportassigncontrollers / roleController.js

const { QueryTypes } = require('sequelize');
const sequelize = require('../../config/db.js'); 
const { successResponse, errorResponse } = require('../../helper/helper.js');

const getSalaryRoles = async (req, res) => {
    try {
        const query = `
            SELECT 
                rolename
            FROM Com_10_Role_Master
            WHERE projectName = 'salary'
            ORDER BY rolename;
        `;

        const roles = await sequelize.query(query, {
            type: QueryTypes.SELECT,
        });

        const roleNames = roles.map(role => role.rolename.trim());

        return successResponse(res, 'Salary roles fetched successfully', roleNames);
    } catch (error) {
        console.error('Error fetching salary roles:', error);
        return errorResponse(res, 'Failed to fetch roles', 500);
    }
};

module.exports = {
    getSalaryRoles,
};