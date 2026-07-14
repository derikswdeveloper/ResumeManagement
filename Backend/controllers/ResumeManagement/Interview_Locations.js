const { Op, fn, col, where,literal } = require("sequelize");
const InterviewLocations = require("../../models/Recruitment_Models/Emp_008_Interview_Locations");
const { successResponse, errorResponse } = require("../../helper/helper");

/* CREATE LOCATION */
const createInterviewLocation = async (req, res) => {
  try {
    const { LocationName, LocationLink } = req.body;

    if (!LocationName || !LocationName.trim()) {
      return errorResponse(res, "Location name is required");
    }

    if (!LocationLink || !LocationLink.trim()) {
      return errorResponse(res, "Location link is required");
    }

    // Case-insensitive check
    const existing = await InterviewLocations.findOne({
      where: where(
        fn('LOWER', col('LocationName')),
        LocationName.trim().toLowerCase()
      )
    });

    if (existing) {
      return errorResponse(res, "Location already exists");
    }

    const location = await InterviewLocations.create({
      LocationName: LocationName.trim(),
      LocationLink: LocationLink.trim(),
      CreatedDate: literal("GETDATE()")   // ✅ MSSQL current datetime
    });

    return successResponse(res, "Location created successfully", location);

  } catch (error) {
    console.error("ERROR:", error);
    return errorResponse(res, error.message);
  }
};

/* GET LOCATION LIST */
const getInterviewLocations = async (req, res) => {
  try {

    const locations = await InterviewLocations.findAll({
      order: [["LocationID", "DESC"]],
    });

    return successResponse(
      res,
      "Interview locations fetched successfully",
      locations
    );

  } catch (error) {
    return errorResponse(res, error.message);
  }
};

/* UPDATE LOCATION */
const updateInterviewLocation = async (req, res) => {
  try {
    const { id } = req.params;
    const { LocationName, LocationLink } = req.body;

    if (!LocationName || !LocationName.trim()) {
      return errorResponse(res, "Location name is required");
    }

    if (!LocationLink || !LocationLink.trim()) {
      return errorResponse(res, "Location link is required");
    }

    const location = await InterviewLocations.findByPk(id);

    if (!location) {
      return errorResponse(res, "Location not found");
    }

    // Case-insensitive duplicate check (exclude current record)
    const existing = await InterviewLocations.findOne({
      where: {
        LocationID: { [Op.ne]: id },
        [Op.and]: where(
          fn("LOWER", col("LocationName")),
          LocationName.trim().toLowerCase()
        ),
      },
    });

    if (existing) {
      return errorResponse(res, "Location already exists");
    }

    await location.update({
      LocationName: LocationName.trim(),
      LocationLink: LocationLink.trim(),
    });

    return successResponse(res, "Location updated successfully", location);

  } catch (error) {
    console.error("ERROR:", error);
    return errorResponse(res, error.message);
  }
};

/* DELETE LOCATION */
const deleteInterviewLocation = async (req, res) => {
  try {
    const { id } = req.params;

    const location = await InterviewLocations.findByPk(id);

    if (!location) {
      return errorResponse(res, "Location not found");
    }

    await location.destroy();

    return successResponse(res, "Location deleted successfully");

  } catch (error) {
    console.error("ERROR:", error);
    return errorResponse(res, error.message);
  }
};

module.exports = {
  createInterviewLocation,
  getInterviewLocations,
  updateInterviewLocation,
  deleteInterviewLocation
};