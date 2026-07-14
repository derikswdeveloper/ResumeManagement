const express = require('express');
const router = express.Router();

// DESIGNATION GROUP 
const { getDesignation } = require('../../controllers/ResumeManagement/Designation.js');
const { getDesignationByCampaignId } = require('../../controllers/ResumeManagement/Designation.js');
const { getCampaignNames } = require('../../controllers/ResumeManagement/Designation.js');
const { getNewCandidateCount } = require('../../controllers/ResumeManagement/Designation.js');

router.get('/all-designations', getDesignation);
router.get('/designations/campaign/:CampaignId', getDesignationByCampaignId);


router.get('/campaign-names', getCampaignNames);

router.get('/new-candidate-count', getNewCandidateCount);


module.exports = router;  