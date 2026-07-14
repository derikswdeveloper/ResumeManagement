// src/routes/report.routes.js

const express = require('express');
const router = express.Router();

const { getDivisions } = require('../controllers/divisionController/division.js');
// const {   getDivisionWiseGroups } = require('../controllers/divisionController/division.js');

const { getdivisionplan } = require('../controllers/divisionController/divisionReports.js');
const { getdivisionactual } = require('../controllers/divisionController/divisionReports.js');

router.get('/division', getDivisions);
// router.get("/designation-groups/:division",   getDivisionWiseGroups);


router.get('/division-plan/:division', getdivisionplan);
router.get('/division-actual/:division', getdivisionactual);

module.exports = router;