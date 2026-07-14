const { Op, literal } = require("sequelize");
const ReasonMaster = require("../../models/Recruitment_Models/Ems_005_ReasonMaster");
const { successResponse, errorResponse } = require("../../helper/helper");

/* CREATE REASON */
const createReason = async (req, res) => {
  try {
    const { ReasonName, Status } = req.body;

    if (!ReasonName || !ReasonName.trim()) {
      return errorResponse(res, "Reason name is required");
    }

    const existingReason = await ReasonMaster.findOne({
      where: {
        ReasonName: ReasonName.trim(),
      },
    });

    if (existingReason) {
      return errorResponse(res, "Reason already exists");
    }

    const reason = await ReasonMaster.create({
      ReasonName: ReasonName.trim(),
      Status: Status !== undefined ? Status : true,
      CreatedDate: literal("GETDATE()"),
    });

    return successResponse(res, "Reason created successfully", reason);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

/* UPDATE REASON */
const updateReason = async (req, res) => {
  try {
    const { id } = req.params;
    const { ReasonName, Status } = req.body;

    const existingReason = await ReasonMaster.findOne({
      where: { ReasonId: id },
    });

    if (!existingReason) {
      return errorResponse(res, "Reason not found");
    }

    if (ReasonName && ReasonName.trim()) {
      const duplicateReason = await ReasonMaster.findOne({
        where: {
          ReasonName: ReasonName.trim(),
          ReasonId: {
            [Op.ne]: id,
          },
        },
      });

      if (duplicateReason) {
        return errorResponse(res, "Reason name already exists");
      }
    }

    await ReasonMaster.update(
      {
        ReasonName: ReasonName ? ReasonName.trim() : existingReason.ReasonName,
        Status: Status !== undefined ? Status : existingReason.Status,
      },
      {
        where: { ReasonId: id },
      }
    );

    const updatedReason = await ReasonMaster.findOne({
      where: { ReasonId: id },
    });

    return successResponse(res, "Reason updated successfully", updatedReason);
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

/* DELETE REASON - SOFT DELETE */
const deleteReason = async (req, res) => {
  try {
    const { id } = req.params;

    const existingReason = await ReasonMaster.findOne({
      where: { ReasonId: id },
    });

    if (!existingReason) {
      return errorResponse(res, "Reason not found");
    }

    await ReasonMaster.update(
      {
        Status: false,
      },
      {
        where: { ReasonId: id },
      }
    );

    return successResponse(res, "Reason deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

/* GET REASON LIST */
const getReasonList = async (req, res) => {
  try {
    const { status } = req.query;

    let whereCondition = {};

    // default only active
    if (status === undefined) {
      whereCondition.Status = true;
    } else {
      whereCondition.Status = status === "true";
    }

    const reasons = await ReasonMaster.findAll({
      where: whereCondition,
      order: [["ReasonId", "DESC"]],
    });

    return successResponse(
      res,
      "Reason list fetched successfully",
      reasons
    );
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  createReason,
  updateReason,
  deleteReason,
  getReasonList,
};