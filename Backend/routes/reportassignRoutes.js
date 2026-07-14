
const express = require('express');
const router = express.Router();
const { getSalaryRoles } = require('../controllers/ReportAssignController/roleController'); 
const { createReport} = require('../controllers/ReportAssignController/reportsController.js')
const { getReports} = require('../controllers/ReportAssignController/reportsController.js')
const { deleteReport} = require('../controllers/ReportAssignController/reportsController.js')
const { updateReport} = require('../controllers/ReportAssignController/reportsController.js')

router.get('/salary-roles', getSalaryRoles);

// Reports
router.post("/create-reports", createReport);
router.get("/get-reports", getReports);
router.delete("/delete-reports/:reportId", deleteReport);  
router.put("/update-reports/:reportId", updateReport);


module.exports = router;