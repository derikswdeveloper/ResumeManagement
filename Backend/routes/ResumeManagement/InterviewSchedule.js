const express = require("express");
const router = express.Router();

 const { createInterviewSchedule,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { getAllInterviewSchedules,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { getInterviewSchedulesByPhoneNo,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { getInterviewSchedulesByCampaign,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { getInterviewScheduleById,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { updateInterviewSchedule,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { deleteInterviewSchedule,} = require("../../controllers/ResumeManagement/InterviewSchedule");
  // getInterviewJourneyByPhone
 const { getInterviewScheduleByPhoneAndLevel,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { getLatestInterviewByPhone,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { getSelectedCandidates,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { getNonSelectedCandidates,} = require("../../controllers/ResumeManagement/InterviewSchedule");
 const { getSelectedappointed } = require("../../controllers/ResumeManagement/InterviewSchedule");
  const { getWaitingList,} = require("../../controllers/ResumeManagement/InterviewSchedule");
  const { getInterviewSchedule,} = require("../../controllers/ResumeManagement/InterviewSchedule");


router.post("/createInterviewSchedule", createInterviewSchedule);
router.get("/list", getAllInterviewSchedules);
router.get("/by-phone", getInterviewSchedulesByPhoneNo);
router.get("/by-campaign", getInterviewSchedulesByCampaign);
router.get("/interview", getInterviewScheduleByPhoneAndLevel);
router.get("/latest-by-phone", getLatestInterviewByPhone); 

router.get("/selected-candidates", getSelectedCandidates);
router.get("/non-selected-candidates", getNonSelectedCandidates);
router.get("/Selectedappointed", getSelectedappointed);
router.get("/waiting-list", getWaitingList);
router.get("/candidates/by-level", getInterviewSchedule); // Interview schedule list Controller 

router.get("/:id", getInterviewScheduleById);
router.put("/update/:id", updateInterviewSchedule);
router.delete("/delete/:id", deleteInterviewSchedule);

// router.get("/getInterviewJourneyByPhone", getInterviewJourneyByPhone);


module.exports = router;



