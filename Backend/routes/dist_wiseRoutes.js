
const express = require('express');
const router = express.Router();

const { getDistrict } = require('../controllers/districtController/DistWiseFilter');
const { getDistrictByBUnit } = require('../controllers/districtController/DistWiseFilter');
const { getBunitDesignation } = require('../controllers/districtController/DistWiseFilter');    
// District Summary Report  
const { getDistrictsummary } = require('../controllers/districtController/DistWiseReportCtrl');
const { getDistrictplan_actual } = require('../controllers/districtController/DistWiseReportCtrl');
const { getDistrictExcessplan } = require('../controllers/districtController/DistWiseReportCtrl');
const { getDistrictExcessZeroPlan } = require('../controllers/districtController/DistWiseReportCtrl');
const { getDistrictExcesswithoutPlan } = require('../controllers/districtController/DistWiseReportCtrl');

router.get('/districts', getDistrict);
router.get('/bunits/:Districts', getDistrictByBUnit);
router.get('/designations/:businessUnit', getBunitDesignation);

router.post('/district-summary', getDistrictsummary);
router.post('/district-plan-actual', getDistrictplan_actual);
router.post('/district-excess-plan', getDistrictExcessplan);
router.post('/district-excess-zero-plan', getDistrictExcessZeroPlan);
router.post('/district-excess-without-plan', getDistrictExcesswithoutPlan);



module.exports = router;  