

const express = require('express');
const router = express.Router();

const authMiddleware = require('../Middleware/authMiddleware');

// === FILTER CONTROLLERS  === //
const { getBrand } = require('../controllers/BussinessUnitController/BussinessunitFilter.js');
const { getBrandsByDivision } = require('../controllers/BussinessUnitController/BussinessunitFilter.js');
const { getBusinessUnitsByBrand } = require('../controllers/BussinessUnitController/BussinessunitFilter.js');
const { getBunitDesignation } = require('../controllers/BussinessUnitController/BussinessunitFilter.js');
const { getDivisions } = require('../controllers/BussinessUnitController/BussinessunitFilter.js');

const { getBrandDesignation } = require('../controllers/BussinessUnitController/BussinessunitFilter.js');

// === BUSINESS UNIT REPORT CONTROLLERS === //
const { Bussinessunit_summary, } = require('../controllers/BussinessUnitController/BussinessunitReport.js');
const { getBusinessUnitDetails, } = require('../controllers/BussinessUnitController/BussinessunitReport.js');
const { Bunitexcessplan } = require ('../controllers/BussinessUnitController/BussinessunitReport.js')
const { BunitexcessZeroplan, } = require('../controllers/BussinessUnitController/BussinessunitReport.js');
const { Bunitexcesswithoutplan } = require('../controllers/BussinessUnitController/BussinessunitReport.js');

// === EXCESS AND VACANCY REPORT CONTROLLERS === //

const { Bunit_summary } = require('../controllers/BussinessUnitController/BussinessunitReport.js'); 

const { BunitexcessReport } = require('../controllers/BussinessUnitController/BussinessunitReport.js');
const { BunitVacancyReport } = require('../controllers/BussinessUnitController/BussinessunitReport.js');

const { BUVacancyDesigReport } = require('../controllers/BussinessUnitController/BussinessunitReport.js');  

// Filter routes
router.get('/division', getDivisions);
router.get('/brand',authMiddleware, getBrand);
router.get('/brand/:division', authMiddleware, getBrandsByDivision);

router.get('/businessunits/:brandName',authMiddleware,getBusinessUnitsByBrand);

router.get('/designation/:businessUnit',authMiddleware, getBunitDesignation);
router.get('/designations/:brandName', getBrandDesignation);

// Business Unit Report 
router.post('/Bunitsummary', Bussinessunit_summary);
router.post('/Bunitdetails', getBusinessUnitDetails);
router.post('/Bunitexcessplan', Bunitexcessplan);
router.post('/BunitexcessZeroplan', BunitexcessZeroplan);
router.post('/Bunitexcesswithoutplan', Bunitexcesswithoutplan);

router.post('/Bunit_summary', Bunit_summary);
// Excess and Vacancy Report routes
router.post('/BunitexcessReport', BunitexcessReport);
router.post('/BunitVacancyReport', BunitVacancyReport);

router.post('/BUVacancyDesigReport', BUVacancyDesigReport);

module.exports = router;