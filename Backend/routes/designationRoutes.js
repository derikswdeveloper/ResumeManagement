
const express = require('express');
const router = express.Router();

// DESIGNATION GROUP 
const { getDesignation } = require('../controllers/designationController/designation.js');
const { getDesignationgroup } = require('../controllers/designationController/designation.js');
const { DesignationGroupedit } = require('../controllers/designationController/designation.js');
const { DesignationGroupdelete } = require('../controllers/designationController/designation.js');

const { getdesignationplan } = require('../controllers/designationController/designationGroup.js');
const { getdesignationactual } = require('../controllers/designationController/designationGroup.js');
const { getdesignationexcess } = require('../controllers/designationController/designationGroup.js');
const { getdesignationavacancy } = require('../controllers/designationController/designationGroup.js');
const { getDesignationgroupAll } = require('../controllers/designationController/designation.js');
const { postDesignationGroup } = require('../controllers/designationController/designation.js');
const { getDesignationCount } = require('../controllers/designationController/designation.js');
const { getDesignationGroupCount } = require('../controllers/designationController/designation.js');

const { excessToatal } = require('../controllers/designationController/designationGroup.js');
const { getDesignationSummary } = require('../controllers/designationController/designationGroup.js');
const { excessplan } = require('../controllers/designationController/designationGroup.js');
const { excessZeroplan } = require('../controllers/designationController/designationGroup.js');
const { excesswithoutplan } = require('../controllers/designationController/designationGroup.js');

const { Multibranddetail } = require('../controllers/designationController/designationGroup.js');  
const { Multidesignsummary } = require('../controllers/designationController/designationGroup.js');
const { multidesignexcessplan } = require('../controllers/designationController/designationGroup.js');
const { multidesignexcesszeroplan } = require('../controllers/designationController/designationGroup.js');
const { multiexcesswithoutplan } = require('../controllers/designationController/designationGroup.js');


const { getallreports } = require('../controllers/designationController/designationGroup.js');



router.get('/designation', getDesignation);
//group name only
router.get('/designation-group', getDesignationgroup);
//group name /designation
router.get('/designation-group-all', getDesignationgroupAll); 
router.post('/designation-group', postDesignationGroup);
router.put('/designation-group/:id', DesignationGroupedit); 
router.delete('/designation-group/:Group_Name', DesignationGroupdelete);

router.get('/designation-count', getDesignationCount);
router.get('/designation-group-count', getDesignationGroupCount);




//Multi brand desgination group(summary) POST
router.post('/designation-plan', getdesignationplan);
router.post('/designation-actual', getdesignationactual);
router.post('/designation-vacancy', getdesignationavacancy);
router.post('/designation-excess', getdesignationexcess);
router.post('/all-reports', getallreports);



//Multi brand desgination group(details) POST
router.post('/designation-details', Multibranddetail);
router.post('/designation-summary', Multidesignsummary);
router.post('/designationexcess-plan', multidesignexcessplan);
router.post('/designationexcesszero-plan', multidesignexcesszeroplan);
router.post('/designationexcess-without-plan', multiexcesswithoutplan);




//Single brand desgination group (POST)
router.post('/excess-total', excessToatal);
router.post('/designation_summary', getDesignationSummary);
router.post('/excess-plan', excessplan);
router.post('/excess-zeroplan', excessZeroplan);
router.post('/excess-withoutplan', excesswithoutplan);

module.exports = router;  