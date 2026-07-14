// src/routes/report.routes.js

const express = require('express');
const router = express.Router();

const { getBrand } = require('../controllers/brandController/brand.js');
const { getPlanReport } = require('../controllers/brandController/BrandReport.js');
const { getActualReport } = require('../controllers/brandController/BrandReport.js');
const { getVacancyReport } = require('../controllers/brandController/BrandReport.js');
const { getExcessReport } = require('../controllers/brandController/BrandReport.js');
const { getbrandlocationPlanReport } = require('../controllers/brandController/BrandReport.js');
const { getbrandlocationActualReport } = require('../controllers/brandController/BrandReport.js');
const { getbrandlocationVacancyReport } = require('../controllers/brandController/BrandReport.js');
const { getbrandlocationExcessReport } = require('../controllers/brandController/BrandReport.js');

router.get('/brands', getBrand);
//brand 
router.get('/brand-plan/:brandName', getPlanReport);
router.get('/brand-actual/:brandName', getActualReport);
router.get('/brand-vacancy/:brandName', getVacancyReport);
router.get('/brand-excess/:brandName', getExcessReport);
//brand /location
router.get('/brandlocation-plan/:brandName', getbrandlocationPlanReport);
router.get('/brandlocation-actual/:brandName', getbrandlocationActualReport);
router.get('/brandlocation-vacancy/:brandName', getbrandlocationVacancyReport);
router.get('/brandlocation-excess/:brandName', getbrandlocationExcessReport);

module.exports = router;
