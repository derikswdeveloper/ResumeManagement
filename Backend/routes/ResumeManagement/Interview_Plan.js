const express = require("express");
const router = express.Router();

const { createInterviewPlan} = require("../../controllers/ResumeManagement/Interveiw_plan");
const {getAllInterviewPlans}  = require("../../controllers/ResumeManagement/Interveiw_plan");
const { getScheduleByCampaignId } = require("../../controllers/ResumeManagement/Interveiw_plan");
const { getCampaignNames } = require("../../controllers/ResumeManagement/Interveiw_plan");
const { getDesignationsByCampaignId } = require("../../controllers/ResumeManagement/Interveiw_plan");

const { editInterviewPlan } = require("../../controllers/ResumeManagement/Interveiw_plan");
const { deleteInterviewPlan } = require("../../controllers/ResumeManagement/Interveiw_plan");




router.post("/createInterviewPlan", createInterviewPlan);
router.get("/getAllInterviewPlans", getAllInterviewPlans);
router.get("/campaign-designations/:CampaignId", getDesignationsByCampaignId);
router.get("/getCampaignNames", getCampaignNames);
router.get("/getScheduleByCampaignId/:campaignId",getScheduleByCampaignId);

// Edit Interview Plan
router.put("/editInterviewPlan/:CampaignId",editInterviewPlan);
//  Disable Interview Plan
router.delete("/deleteInterviewPlan/:CampaignId",deleteInterviewPlan);



// router.get("/getScheduleByCampaignName/:campaignName", getScheduleByCampaignName);

module.exports = router; 