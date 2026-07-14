
const express = require('express');
const router = express.Router();

const tableController = require('../controllers/tableController.js');

//table
router.post('/generate', tableController.generateReport);

router.post('/generate-actuals', tableController.generateReport);

router.post('/brand-reports',tableController.generatePlanVsActualReport);

router.post('/sales-executive-activity', tableController.getSalesExecutiveActivity);

router.post('/employee-list', tableController.getEmployeeList);




module.exports = router;