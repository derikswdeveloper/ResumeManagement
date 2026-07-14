const express = require("express");
const router = express.Router();
const { acceptAnyFile, importExcelCandidates } = require("../../../controllers/ResumeManagement/EnrollmentController/candidate_profile");

router.post("/candidates/import", acceptAnyFile, importExcelCandidates);

module.exports = router;