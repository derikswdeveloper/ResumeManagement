const express = require('express');
const router = express.Router();
const { sendWhatsAppJoiningLink, getCandidateByToken } = require('../../../controllers/ResumeManagement/EnrollmentController/verifyController');

// POST – send WhatsApp with encrypted joining link
router.post('/whatsapp/send-joining-link', sendWhatsAppJoiningLink);

// GET – decrypt token and return candidate data
router.get('/candidate/by-token', getCandidateByToken);

module.exports = router;