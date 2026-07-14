const express = require("express");
const router = express.Router();

const {
  createReason,
  updateReason,
  deleteReason,
  getReasonList,
} = require("../../controllers/ResumeManagement/Reason_Master.js");

router.post("/createReason", createReason);
router.put("/updateReason/:id", updateReason);
router.delete("/deleteReason/:id", deleteReason);
router.get("/getReasonList", getReasonList);

module.exports = router;