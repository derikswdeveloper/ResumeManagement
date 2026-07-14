const express = require('express');
const router = express.Router();

const {
  upload,
  createCandidateProfile
} = require("../../controllers/ResumeManagement/CandidateReg_form.js");
const {getAllCandidateProfiles} = require('../../controllers/ResumeManagement/CandidateReg_form.js');
const {getCandidateProfilesByCampaign} = require('../../controllers/ResumeManagement/CandidateReg_form.js');
const {getCandidateByPhone} = require('../../controllers/ResumeManagement/CandidateReg_form.js');
const {getCandidateByToken } = require('../../controllers/ResumeManagement/CandidateReg_form.js');
 const { updateCandidate }  = require('../../controllers/ResumeManagement/CandidateReg_form.js');

router.post("/createCandidate", upload.single("Resume"), createCandidateProfile);
router.get('/list', getAllCandidateProfiles);
router.get('/campaign', getCandidateProfilesByCampaign);

router.get("/candidate-by-phone", getCandidateByPhone);
router.get("/candidate-by-token", getCandidateByToken); 
router.put("/candidate/:candidateId", updateCandidate);


module.exports = router;