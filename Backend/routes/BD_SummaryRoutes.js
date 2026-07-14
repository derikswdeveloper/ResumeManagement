

const express = require('express');
const router = express.Router();

const {BD_Summaryreport} = require('../controllers/BDSummaryController/BDSummaryReport.js');
const {BD_Summaryreportdetails} = require('../controllers/BDSummaryController/BDSummaryReport.js');

const {multi_BD_SummaryPlanreport,} = require('../controllers/BDSummaryController/BDSummaryReport.js'); 
const {multi_BD_SummaryActualreport} = require('../controllers/BDSummaryController/BDSummaryReport.js');
const {multi_BD_SummaryVacancyreport} = require('../controllers/BDSummaryController/BDSummaryReport.js');
const {multi_BD_SummaryExcessreport} = require('../controllers/BDSummaryController/BDSummaryReport.js');

// // =====SINGLE BRAND WISE DESIGNATION SUMMARY REPORT ===== //
router.post('/BDsummaryreport', BD_Summaryreport);
router.post('/BDsummaryreportdetails', BD_Summaryreportdetails);

// ===== MULTI BRAND WISE DESIGNATION SUMMARY REPORT ===== //
router.post('/multi-BDsummaryplan', multi_BD_SummaryPlanreport);
router.post('/multi-BDsummaryactual', multi_BD_SummaryActualreport);
router.post('/multi-BDsummaryvacancy', multi_BD_SummaryVacancyreport);
router.post('/multi-BDsummaryexcess', multi_BD_SummaryExcessreport);

module.exports = router;