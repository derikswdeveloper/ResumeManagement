const { Op, literal } = require("sequelize");
const RoleMaster = require("../../../models/Recruitment_Models/Ems_009_RoleMaster");
const { successResponse, errorResponse } = require("../../../helper/helper");

   //CREATE ROLE
const createRole = async (req, res) => {
  try {

    const { RoleName } = req.body;

    // Validation
    if (!RoleName) {
      return errorResponse(res, "RoleName is required");
    }

    // Check already exists
    const existingRole = await RoleMaster.findOne({
      where: { RoleName }
    });

    if (existingRole) {
      return errorResponse(res, "Role already exists");
    }

    // Create role
    const role = await RoleMaster.create({
      RoleName,
      Status: "Active",
      CreatedDate:  literal("GETDATE()")
    });

    return successResponse(
      res,
      "Role created successfully",
      role
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

  // GET ROLE LIST
const getRoleList = async (req, res) => {
  try {

    const roles = await RoleMaster.findAll({
      attributes: ["RoleId", "RoleName"], // only these fields
      where: {
        Status: "Active" // only active roles
      },
      order: [["CreatedDate", "DESC"]],
    });

    return successResponse(
      res,
      "Role list fetched successfully",
      roles
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

   //UPDATE ROLE
const updateRole = async (req, res) => {
  try {

    const { id } = req.params;

    const {
      RoleName,
      Status
    } = req.body;

    // Check role exists
    const role = await RoleMaster.findByPk(id);

    if (!role) {
      return errorResponse(res, "Role not found");
    }

    // Validation
    if (!RoleName) {
      return errorResponse(res, "RoleName is required");
    }

    // Check duplicate role name
    const existingRole = await RoleMaster.findOne({
      where: {
        RoleName,
        RoleId: {
          [Op.ne]: id
        }
      }
    });

    if (existingRole) {
      return errorResponse(res, "Role name already exists");
    }

    // Update role
    await role.update({
      RoleName,
      Status
    });

    return successResponse(
      res,
      "Role updated successfully",
      role
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};


  // DELETE ROLE
const deleteRole = async (req, res) => {
  try {

    const { id } = req.params;

    // Check role exists
    const role = await RoleMaster.findByPk(id);

    if (!role) {
      return errorResponse(res, "Role not found");
    }

    // Delete role
    await role.destroy();

    return successResponse(
      res,
      "Role deleted successfully"
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};


module.exports = {
  createRole,
  getRoleList,
  updateRole,
  deleteRole
};