const express = require("express");
const router = express.Router();

const { createCandidateLead } = require("../../controllers/ResumeManagement/Import_Candidate");
const { bulkUploadCandidateLead } = require("../../controllers/ResumeManagement/Import_Candidate");   
const { getAllCandidateLeads } = require("../../controllers/ResumeManagement/Import_Candidate");
const { getCandidatesByCampaign } = require("../../controllers/ResumeManagement/Import_Candidate");

const { getDesignation } = require("../../controllers/ResumeManagement/Import_Candidate");
const { updateCandidateLeadStatus } = require("../../controllers/ResumeManagement/Import_Candidate");
const { getCampaignById } = require("../../controllers/ResumeManagement/Import_Candidate");


router.post("/create-candidateLead", createCandidateLead);
router.post("/bulk-upload", bulkUploadCandidateLead);
router.get("/candidate-leads", getAllCandidateLeads);
router.get("/by-campaign", getCandidatesByCampaign);
router.put("/updateCandidateLeadStatus/:leadId",updateCandidateLeadStatus);

router.get("/designation", getDesignation);
router.get("/getCampaignById",getCampaignById);


module.exports = router;