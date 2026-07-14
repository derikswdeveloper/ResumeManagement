const express = require('express');
const router = express.Router();

// DESIGNATION GROUP 
const { getDivisions } = require('../../../controllers/ResumeManagement/WalkinRegistration/walkinController');
const { getDesignation } = require('../../../controllers/ResumeManagement/WalkinRegistration/walkinController');
const { getDepartments} = require('../../../controllers/ResumeManagement/WalkinRegistration/walkinController');
const { getInterviewCampaigns} = require('../../../controllers/ResumeManagement/WalkinRegistration/walkinController');
const { getdirectWalkin} = require('../../../controllers/ResumeManagement/WalkinRegistration/walkinController');
const { getInterviewLevels} = require('../../../controllers/ResumeManagement/WalkinRegistration/walkinController');
const { getInterviewLocations} = require('../../../controllers/ResumeManagement/WalkinRegistration/walkinController');

const { createCandidateProfile,
  upload
} = require("../../../controllers/ResumeManagement/WalkinRegistration/walkinController");

router.get('/division', getDivisions);
router.get('/designations', getDesignation);
router.get('/departments', getDepartments);
router.get("/interview-campaigns",getInterviewCampaigns);
router.get("/directwalkin",getdirectWalkin);
router.get("/interview-levels",getInterviewLevels);
router.get("/interview-locations",getInterviewLocations);

router.post(
  "/createCandidateProfile",
  upload.single("Resume"),
  createCandidateProfile
);

// router.post(
//   "/createCandidateProfile",
//   createCandidateProfile
// );



module.exports = router;  