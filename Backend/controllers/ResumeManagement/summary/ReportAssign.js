const { Op,literal } = require("sequelize");

const ReportAssign = require("../../../models/Recruitment_Models/Ems_012_ReportAssign");
const RoleMaster = require("../../../models/Recruitment_Models/Ems_009_RoleMaster");
const EmployeeBasic = require("../../../models/employee_Basic_model");

const {successResponse, errorResponse} = require("../../../helper/helper");


// GET LIST
const getReportAssignList = async (req, res) => {
  try {

    const reports = await ReportAssign.findAll({
      include: [
        {
          model: RoleMaster,
          attributes: ["RoleName"]
        }
      ],
      order: [["CreatedDate", "DESC"]],
      raw: true
    });

    // Custom response
    const formattedData = reports.map(item => ({
      Id: item.Id,
      EmployeeId: item.EmployeeId,
      PhoneNo: item.PhoneNo,
      RoleId: item.RoleId,
      RoleName: item["Ems_009_RoleMaster.RoleName"],
      Status: item.Status,
      AssignBy: item.AssignBy,
      CreatedDate: item.CreatedDate
    }));

    return successResponse(
      res,
      "Report assign list fetched successfully",
      formattedData
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// CREATE
const createReportAssign = async (req, res) => {
  try {

    const {
      EmployeeId,
      PhoneNo,
      RoleId,
      Status,
      AssignBy
    } = req.body;

    // Validation
    if (!EmployeeId) {
      return errorResponse(res, "EmployeeId is required");
    }

    if (!PhoneNo) {
      return errorResponse(res, "PhoneNo is required");
    }

    if (!RoleId) {
      return errorResponse(res, "RoleId is required");
    }

    // =========================================
    // CHECK EMPLOYEE EXISTS & STATUS = Y
    // =========================================
    const employeeExists = await EmployeeBasic.findOne({
      where: {
        EmployeeID: EmployeeId,
        status: "Y"
      }
    });

    if (!employeeExists) {
      return errorResponse(
        res,
        "Employee not found or inactive"
      );
    }

    // =========================================
    // CHECK ROLE EXISTS
    // =========================================
    const roleExists = await RoleMaster.findOne({
      where: {
        RoleId,
        Status: "Active"
      }
    });

    if (!roleExists) {
      return errorResponse(res, "Invalid RoleId");
    }

    // =========================================
    // DUPLICATE CHECK
    // =========================================
    const existingAssign = await ReportAssign.findOne({
      where: {
        EmployeeId,
        RoleId
      }
    });

    if (existingAssign) {
      return errorResponse(
        res,
        "Report already assigned"
      );
    }

    // =========================================
    // CREATE
    // =========================================
    const reportAssign = await ReportAssign.create({
      EmployeeId,
      PhoneNo,
      RoleId,
      Status: Status || "Active",
      AssignBy,
      CreatedDate:  literal("GETDATE()")
    });

    return successResponse(
      res,
      "Report assigned successfully",
      reportAssign
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// UPDATE
const updateReportAssign = async (req, res) => {
  try {

    const { id } = req.params;

    const {
      EmployeeId,
      PhoneNo,
      RoleId,
      Status,
      AssignBy
    } = req.body;

    // =========================================
    // CHECK REPORT ASSIGN EXISTS
    // =========================================
    const reportAssign = await ReportAssign.findByPk(id);

    if (!reportAssign) {
      return errorResponse(
        res,
        "Report assign not found"
      );
    }

    // =========================================
    // VALIDATION
    // =========================================
    if (!EmployeeId) {
      return errorResponse(res, "EmployeeId is required");
    }

    if (!PhoneNo) {
      return errorResponse(res, "PhoneNo is required");
    }

    if (!RoleId) {
      return errorResponse(res, "RoleId is required");
    }

    // =========================================
    // CHECK EMPLOYEE EXISTS & STATUS = Y
    // =========================================
    const employeeExists = await EmployeeBasic.findOne({
      where: {
        EmployeeID: EmployeeId,
        status: "Y"
      }
    });

    if (!employeeExists) {
      return errorResponse(
        res,
        "Employee not found or inactive"
      );
    }

    // =========================================
    // CHECK ROLE EXISTS
    // =========================================
    const roleExists = await RoleMaster.findOne({
      where: {
        RoleId,
        Status: "Active"
      }
    });

    if (!roleExists) {
      return errorResponse(res, "Invalid RoleId");
    }

    // =========================================
    // DUPLICATE CHECK
    // =========================================
    const existingAssign = await ReportAssign.findOne({
      where: {
        EmployeeId,
        RoleId,
        Id: {
          [Op.ne]: id
        }
      }
    });

    if (existingAssign) {
      return errorResponse(
        res,
        "Report already assigned"
      );
    }

    // =========================================
    // UPDATE
    // =========================================
    await reportAssign.update({
      EmployeeId,
      PhoneNo,
      RoleId,
      Status,
      AssignBy
    });

    return successResponse(
      res,
      "Report assign updated successfully",
      reportAssign
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

// DELETE
const deleteReportAssign = async (req, res) => {
  try {

    const { id } = req.params;

    // =========================================
    // CHECK REPORT ASSIGN EXISTS
    // =========================================
    const reportAssign = await ReportAssign.findByPk(id);

    if (!reportAssign) {
      return errorResponse(
        res,
        "Report assign not found"
      );
    }

    // =========================================
    // DELETE
    // =========================================
    await reportAssign.destroy();

    return successResponse(
      res,
      "Report assign deleted successfully"
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};


module.exports = {
  getReportAssignList,
  createReportAssign,
  updateReportAssign,
  deleteReportAssign
};