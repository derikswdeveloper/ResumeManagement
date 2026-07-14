const express = require("express");
const router = express.Router();

const { createInterviewLevel } = require("../../controllers/ResumeManagement/Interview_Level_Master");
const { getInterviewLevelList } = require("../../controllers/ResumeManagement/Interview_Level_Master");
const { updateInterviewLevel } = require("../../controllers/ResumeManagement/Interview_Level_Master");
const { deleteInterviewLevel } = require("../../controllers/ResumeManagement/Interview_Level_Master");

router.post("/createInterviewLevel", createInterviewLevel);
router.get("/getInterviewLevelList", getInterviewLevelList);
router.put("/updateInterviewLevel/:id", updateInterviewLevel);
router.delete("/deleteInterviewLevel/:id", deleteInterviewLevel);

module.exports = router;