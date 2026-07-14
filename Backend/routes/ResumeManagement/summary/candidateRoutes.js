
const express = require("express");
const router = express.Router();

const {
  getCampaignWiseSummaryReport,
  getInterviewLevelWiseReport,
  getInterviewStatusWiseReport,
  getCampaignSummarycount,
  getCampaignWiseSourceReport,
  getDirectWalkinReport
} = require("../../../controllers/ResumeManagement/summary/candidateReport.js");

const {sendWhatsAppSummary} = require("../../../controllers/ResumeManagement/summary/candidateReport.js");



router.get("/campaign-wise-summary",getCampaignWiseSummaryReport); 
router.get("/interview-level-wise",getInterviewLevelWiseReport);
router.get("/interview-status-wise",getInterviewStatusWiseReport); 
router.get("/campaign-wise-source-report",getCampaignWiseSourceReport); 
router.get("/direct-walkin-report",getDirectWalkinReport); 


router.get("/campaign-summary-count",getCampaignSummarycount);
  
router.post("/send-whatsapp-summary", sendWhatsAppSummary);

module.exports = router;