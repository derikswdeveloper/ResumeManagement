const express = require("express");

const router = express.Router();

const {
  getReportAssignList,
  createReportAssign,
  updateReportAssign,
  deleteReportAssign
} = require("../../../controllers/ResumeManagement/summary/ReportAssign");

// GET
router.get("/get_ReportAssign",getReportAssignList);

// CREATE
router.post( "/create_ReportAssign",createReportAssign);

// UPDATE
router.put("/update_ReportAssign/:id",updateReportAssign);

// DELETE
router.delete( "/delete_ReportAssign/:id", deleteReportAssign);


module.exports = router;