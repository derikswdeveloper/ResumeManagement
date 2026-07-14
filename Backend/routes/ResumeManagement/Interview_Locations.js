const express = require("express");
const router = express.Router();

const { createInterviewLocation} = require("../../controllers/ResumeManagement/Interview_Locations");
const { getInterviewLocations} = require("../../controllers/ResumeManagement/Interview_Locations");
const { updateInterviewLocation} = require("../../controllers/ResumeManagement/Interview_Locations");
const { deleteInterviewLocation} = require("../../controllers/ResumeManagement/Interview_Locations");

router.post("/createLocation", createInterviewLocation);
router.get("/getLocations", getInterviewLocations);
router.put("/updateLocation/:id", updateInterviewLocation);
router.delete("/deleteLocation/:id", deleteInterviewLocation);

module.exports = router;