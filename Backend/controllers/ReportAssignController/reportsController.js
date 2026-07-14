import ReportsMaster from "../../models/ReportsMaster.js";
import ReportPermissions from "../../models/ReportPermissions.js";
import { successResponse, errorResponse } from "../../helper/helper.js";

// Create new report
const createReport = async (req, res) => {
  try {
    const { ReportName, Rid } = req.body;

    if (!ReportName || Rid === undefined || Rid === null) {
      return errorResponse(res, "ReportName and Rid are required", 400);
    }
    const existingReport = await ReportsMaster.findOne({
      where: {
        ReportName: ReportName.trim() 
      }
    });

    if (existingReport) {
      return errorResponse(
        res, 
        `A report with the name "${ReportName}" already exists.`, 
        409 
      );
    }
    const newReport = await ReportsMaster.create({ ReportName, Rid });

    return successResponse(res, "Report created successfully", newReport, 201);
  } catch (error) {
    console.error("Error creating report:", error);
    return errorResponse(res, "Internal server error while creating report", 500);
  }
};

const getReports = async (req, res) => {
  try {
    const reports = await ReportsMaster.findAll({
      attributes: ["ReportID", "ReportName", "Rid"],
      order: [["Rid", "ASC"]],
    });
    return successResponse(res, "Reports fetched successfully", reports);
  } catch (error) {
    console.error("Error fetching reports:", error);
    return errorResponse(res, "Internal server error while fetching reports", 500);
  }
};

const updateReport = async (req, res) => {
    const { reportId } = req.params; 
    const { ReportName, Rid } = req.body;

    if (!ReportName || Rid === undefined) {
        return errorResponse(res, "ReportName and Rid are required for update.", 400);
    }

    try {
        
        const reportToUpdate = await ReportsMaster.findOne({
            where: { ReportID: reportId } // Assuming ReportID is the primary key column name
        });
      

        if (!reportToUpdate) {
            return errorResponse(res, `Report with ID '${reportId}' not found.`, 404);
        }

        reportToUpdate.ReportName = ReportName;
        reportToUpdate.Rid = Rid;

        await reportToUpdate.save();

        return successResponse(res, "Report updated successfully", reportToUpdate);

    } catch (error) {
        console.error("Error updating report:", error);
        return errorResponse(res, "Internal server error while updating report", 500);
    }
};

// In reportsController.js
const deleteReport = async (req, res) => {
    const { reportId } = req.params;

    const sequelize = ReportsMaster.sequelize;
    const t = await sequelize.transaction();


    try {
        const reportToDelete = await ReportsMaster.findOne({
            where: { ReportID: reportId },
            transaction: t
        });

        if (!reportToDelete) {
            await t.rollback();
            return errorResponse(res, `Report with ID '${reportId}' not found.`, 404);
        }

        // Delete associated permissions
        await ReportPermissions.destroy({
            where: { ReportID: reportId },
            transaction: t
        });

        // Delete the master report
        await reportToDelete.destroy({ transaction: t });
        
        await t.commit();
        
        return successResponse(res, `Report '${reportId}' and its permissions were deleted successfully.`);

    } catch (error) {
        await t.rollback();
        console.error("Error deleting report:", error);
        return errorResponse(res, "Internal server error while deleting report", 500);
    }
};


export { createReport, getReports, deleteReport, updateReport };
