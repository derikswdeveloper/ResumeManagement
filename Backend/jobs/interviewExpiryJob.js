const cron = require("node-cron");
const { Op } = require("sequelize");

const InterviewPlan = require("../models/Recruitment_Models/Emp_003_Interview_Plan");

const updateInterviewStatus =
  () => {

    cron.schedule(
      "0 0 * * *",

      async () => {
        try {
          const today =
            new Date();
          await InterviewPlan.update(
            {
              Status: 0
            },

            {
              where: {

                EndDate: {
                  [Op.lt]: today
                },

                Status: 1
              }
            }
          );

          console.log(
            "Interview status updated successfully"
          );

        } catch (error) {

          console.error(
            "Interview status update error:",
            error
          );
        }
      }
    );
  };

module.exports =
  updateInterviewStatus;