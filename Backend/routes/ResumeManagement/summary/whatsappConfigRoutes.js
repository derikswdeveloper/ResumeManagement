const express = require("express");
const router = express.Router();

const {
  getWhatsAppTemplateList,
  createWhatsAppTemplate,
  updateWhatsAppTemplate,
  deleteWhatsAppTemplate
} = require("../../../controllers/ResumeManagement/summary/whatsappConfigController");

router.get(
  "/get_WhatsAppTemplates",
  getWhatsAppTemplateList
);

router.post(
  "/create_WhatsAppTemplate",
  createWhatsAppTemplate
);

router.put(
  "/update_WhatsAppTemplate/:id",
  updateWhatsAppTemplate
);

router.delete(
  "/delete_WhatsAppTemplate/:id",
  deleteWhatsAppTemplate
);

module.exports = router;