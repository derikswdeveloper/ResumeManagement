// routes/pincodeRoutes.js

const express = require("express");
const router = express.Router();

const { getAllPincodes } = require("../../controllers/ResumeManagement/enrollmentController");
const { getLocationByPincode } = require("../../controllers/ResumeManagement/enrollmentController");
const { ImageStatus } = require("../../controllers/ResumeManagement/enrollmentController");
const { getBloodGroups } = require("../../controllers/ResumeManagement/enrollmentController");

const { getUnits } = require('../../controllers/ResumeManagement/enrollmentController');

const { getDivision } = require('../../controllers/ResumeManagement/enrollmentController');
const { getBrandsByDivision } = require('../../controllers/ResumeManagement/enrollmentController');
const { getBusinessUnitsByBrand } = require('../../controllers/ResumeManagement/enrollmentController');
const { getBunitDesignation } = require('../../controllers/ResumeManagement/enrollmentController');
const { getDistinctCategories} = require('../../controllers/ResumeManagement/enrollmentController');
const { getSubCategoriesByCategory} = require('../../controllers/ResumeManagement/enrollmentController');
const { getDepartments} = require('../../controllers/ResumeManagement/enrollmentController');
const { getLocationByCompanyName} = require('../../controllers/ResumeManagement/enrollmentController');
const { getShiftByDivision} = require('../../controllers/ResumeManagement/enrollmentController');
const { getLocationsByUnit} = require('../../controllers/ResumeManagement/enrollmentController');

const { getVacancyByBusinessUnitAndDesignation} = require('../../controllers/ResumeManagement/enrollmentController');


// 🔹 GET: Fetch City, District, State by Pincode
router.get("/pincodes", getAllPincodes);
router.get("/get-pincode/:pincode", getLocationByPincode);
router.get("/image-status", ImageStatus);
router.get("/bloodgroups", getBloodGroups);

router.get("/units",getUnits);
router.get('/division', getDivision);
router.get('/brand/:division', getBrandsByDivision);
router.get('/businessunits/:brandName',getBusinessUnitsByBrand);
router.get("/units",getUnits);
router.get('/designation/:department', getBunitDesignation);
router.get("/categories/:department", getDistinctCategories);
router.get("/subcategories/:category",getSubCategoriesByCategory);
router.get("/departments/:division",getDepartments);
router.get("/locations/:companyName",getLocationByCompanyName);
router.get("/shifts/:division",getShiftByDivision);
router.get("/locations/:unit",getLocationsByUnit);


router.post("/vacancy",getVacancyByBusinessUnitAndDesignation);


module.exports = router;