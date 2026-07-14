// src/route/employeeReportRoutes.js

const express = require('express');
const router = express.Router();
const authMiddleware = require('../Middleware/authMiddleware');


const { getDivisions } = require('../controllers/employeeReportController/employeeReport.js');
const { getBrandsByDivision } = require('../controllers/employeeReportController/employeeReport.js');
const { getBusinessUnitsByBrand } = require('../controllers/employeeReportController/employeeReport.js');

const { newJoiningReport } = require('../controllers/employeeReportController/employeeReport.js');
const { leftReport } = require('../controllers/employeeReportController/employeeReport.js');
const { CUGReport } = require('../controllers/employeeReportController/employeeReport.js');

// Filter Routes
router.get('/divisions', getDivisions);
router.get('/brands/:division',authMiddleware, getBrandsByDivision);
router.get('/business-units/:brandName', authMiddleware, getBusinessUnitsByBrand);
// Report Routes
// router.get('/new-joiners/:startDate/:endDate/:division/:brand/:BUnits', newJoiningReport);
// router.get('/left/:startDate/:endDate/:division/:brand/:BUnits', leftReport);
// router.get('/cugReport/:division/:brand/:BUnits', CUGReport);

router.post('/new-joining-report', newJoiningReport);
router.post('/left-report',leftReport);
router.post('/cug-report', CUGReport);

module.exports = router;

