// routes/resetPasswordRoutes.js

const express = require('express');
const router = express.Router();

const { requestResetPassword } = require('../controllers/authController/resetPasswordController'); 
const { resendOtp } = require('../controllers/authController/resetPasswordController'); 
const { verifyOtp } = require('../controllers/authController/resetPasswordController');
const { resetPassword } = require('../controllers/authController/resetPasswordController');


router.post('/request-reset', requestResetPassword);
router.post('/confirm-reset', resendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/reset-password', resetPassword);


module.exports = router; 
