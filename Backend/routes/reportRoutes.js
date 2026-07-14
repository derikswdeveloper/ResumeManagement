// src/routes/report.routes.js

const express = require('express');
const router = express.Router();

const reportController = require('../controllers/reportController.js');


router.get('/divisions', reportController.getDivisions);

router.get('/company/:divisionName',reportController.getCompanies);

router.get('/brand/:companyName', reportController.getBrands);

router.get('/District/:brandName', reportController.getDistrict);

router.get('/BrandUnit/:brandName/:locationDealer', reportController.getBrandUnit);

router.get('/business-units/:brandName/:district', reportController.getBusinessUnits);

router.get('/designations',reportController.getDesignations);

router.get('/departments', reportController.getDepartments)

router.get('/units', reportController.getUnits);



module.exports = router;