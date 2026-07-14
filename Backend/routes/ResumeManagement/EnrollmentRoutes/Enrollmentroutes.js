const express = require('express');
const router = express.Router();

const { createEmployee } = require('../../../controllers/ResumeManagement/EnrollmentController/EmpcreateController.js');
const { updateOfficialDetails } = require('../../../controllers/ResumeManagement/EnrollmentController/EmpcreateController.js');
const { updateSalaryDetails } = require('../../../controllers/ResumeManagement/EnrollmentController/EmpcreateController.js');


router.post("/employees", createEmployee);
router.put("/employees/:empId/official", updateOfficialDetails);
router.put("/employees/:empId/salary", updateSalaryDetails);



module.exports = router;  