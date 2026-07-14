// routes/permissionsRoutes.js

const express = require('express');
const router = express.Router();

const authMiddleware = require('../Middleware/authMiddleware');
const { createPermission, } = require('../controllers/ReportAssignController/reportSettings');
const { getPermissions, } = require('../controllers/ReportAssignController/reportSettings'); 
const { getRoleReports } = require('../controllers/ReportAssignController/reportSettings');
const { getReportsByRole } = require('../controllers/ReportAssignController/reportSettings');
const { updatePermission } = require('../controllers/ReportAssignController/reportSettings');

router.post('/create-reports', createPermission);
router.get('/get-allreports', getPermissions);
router.get('/get-reports-by-role', getReportsByRole);
router.put('/update-permission/:id', updatePermission);

router.get('/get-role-reports', authMiddleware, getRoleReports);



module.exports = router;