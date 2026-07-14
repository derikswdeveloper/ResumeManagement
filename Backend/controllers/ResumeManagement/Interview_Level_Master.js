const { Op, literal, sequelize } = require("sequelize");
const InterviewLevelMaster = require("../../models/Recruitment_Models/Ems_004_InterviewLevelMaster");
const { successResponse, errorResponse } = require("../../helper/helper.js");

/* CREATE INTERVIEW LEVEL */
const createInterviewLevel = async (req, res) => {

  const transaction =
    await InterviewLevelMaster.sequelize.transaction();

  try {

    const {
      LevelName,
      LevelOrder,
      Status
    } = req.body;

    // 🔹 Validation
    if (!LevelName) {

      await transaction.rollback();

      return errorResponse(
        res,
        "Level name is required"
      );
    }

    // 🔹 Duplicate Name Check
    const existingLevel =
      await InterviewLevelMaster.findOne({

        where: {
          LevelName:
            LevelName.trim(),
        },

        transaction
      });

    if (existingLevel) {

      await transaction.rollback();

      return errorResponse(
        res,
        "Interview level already exists"
      );
    }

    // 🔹 Shift existing orders
    if (LevelOrder) {

      // await InterviewLevelMaster.update(

      //   {
      //     LevelOrder:
      //       literal(
      //         "LevelOrder + 1"
      //       )
      //   },

      //   {
      //     where: {
      //       LevelOrder: {
      //         [Op.gte]:
      //           LevelOrder
      //       },

      //       // Status: true
      //     },

      //     transaction
      //   }
      // );

      await InterviewLevelMaster.update(

        {
          LevelOrder:
            literal("LevelOrder + 1")
        },

        {
          where: {
            LevelOrder: {
              [Op.gte]: LevelOrder
            }
          },

          transaction
        }
      );
    }

    // 🔹 Create New Level
    const level =
      await InterviewLevelMaster.create({

        LevelName:
          LevelName.trim(),

        LevelOrder:
          LevelOrder || null,

        Status:
          Status !== undefined
            ? Status
            : true,

        CreatedDate:
          literal("GETDATE()"),

      }, { transaction });

    await transaction.commit();

    return successResponse(
      res,
      "Interview level created successfully",
      level
    );

  } catch (error) {

    await transaction.rollback();

    console.error(error);

    return errorResponse(
      res,
      error.message
    );
  }
};

/* UPDATE INTERVIEW LEVEL */
const getInterviewLevelList = async (req, res) => {
  try {
    const { status } = req.query;

    let whereCondition = {};

    // ✅ Default → show only active (Status = 1)
    // if (status === undefined) {
    //   whereCondition.Status = true;
    // } else {
    //   whereCondition.Status = status === "true";
    // }

    const levels = await InterviewLevelMaster.findAll({
      where: whereCondition,
      order: [["LevelOrder", "ASC"]],
    });

    return successResponse(
      res,
      "Interview level list fetched successfully",
      levels
    );
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

/* UPDATE INTERVIEW LEVEL */
// const updateInterviewLevel = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { LevelName, LevelOrder, Status } = req.body;

//     const existingLevel = await InterviewLevelMaster.findOne({
//       where: { InterviewLevelId: id },
//     });

//     if (!existingLevel) {
//       return errorResponse(res, "Interview level not found");
//     }

//     if (LevelName) {
//       const duplicateLevel = await InterviewLevelMaster.findOne({
//         where: {
//           LevelName: LevelName.trim(),
//           InterviewLevelId: {
//             [Op.ne]: id,
//           },
//         },
//       });

//       if (duplicateLevel) {
//         return errorResponse(res, "Interview level name already exists");
//       }
//     }

//     await InterviewLevelMaster.update(
//       {
//         LevelName: LevelName ? LevelName.trim() : existingLevel.LevelName,
//         LevelOrder:
//           LevelOrder !== undefined ? LevelOrder : existingLevel.LevelOrder,
//         Status: Status !== undefined ? Status : existingLevel.Status,
//       },
//       {
//         where: { InterviewLevelId: id },
//       }
//     );

//     const updatedLevel = await InterviewLevelMaster.findOne({
//       where: { InterviewLevelId: id },
//     });

//     return successResponse(
//       res,
//       "Interview level updated successfully",
//       updatedLevel
//     );
//   } catch (error) {
//     return errorResponse(res, error.message);
//   }
// };


const updateInterviewLevel = async (req, res) => {

  const transaction =
    await InterviewLevelMaster.sequelize.transaction();

  try {

    const { id } = req.params;

    const {
      LevelName,
      LevelOrder,
      Status
    } = req.body;

    const existingLevel =
      await InterviewLevelMaster.findOne({

        where: {
          InterviewLevelId: id
        },

        transaction
      });

    if (!existingLevel) {

      await transaction.rollback();

      return errorResponse(
        res,
        "Interview level not found"
      );
    }

    // Duplicate Name Check
    if (LevelName) {

      const duplicateLevel =
        await InterviewLevelMaster.findOne({

          where: {

            LevelName:
              LevelName.trim(),

            InterviewLevelId: {
              [Op.ne]: id,
            },
          },

          transaction
        });

      if (duplicateLevel) {

        await transaction.rollback();

        return errorResponse(
          res,
          "Interview level name already exists"
        );
      }
    }

    const oldOrder =
      existingLevel.LevelOrder;

    const newOrder =
      LevelOrder !== undefined
        ? LevelOrder
        : oldOrder;

    // Shift Orders
    if (newOrder !== oldOrder) {

      // Moving Down
      if (newOrder > oldOrder) {

        await InterviewLevelMaster.update(

          {
            LevelOrder:
              literal("LevelOrder - 1")
          },

          {
            where: {

              InterviewLevelId: {
                [Op.ne]: id
              },

              LevelOrder: {
                [Op.gt]: oldOrder,
                [Op.lte]: newOrder
              }
            },

            transaction
          }
        );
      }

      // Moving Up
      else {

        await InterviewLevelMaster.update(

          {
            LevelOrder:
              literal("LevelOrder + 1")
          },

          {
            where: {

              InterviewLevelId: {
                [Op.ne]: id
              },

              LevelOrder: {
                [Op.gte]: newOrder,
                [Op.lt]: oldOrder
              }
            },

            transaction
          }
        );
      }
    }

    // Update Current Record
    await InterviewLevelMaster.update(

      {
        LevelName:
          LevelName
            ? LevelName.trim()
            : existingLevel.LevelName,

        LevelOrder:
          newOrder,

        Status:
          Status !== undefined
            ? Status
            : existingLevel.Status,
      },

      {
        where: {
          InterviewLevelId: id
        },

        transaction
      }
    );

    const updatedLevel =
      await InterviewLevelMaster.findOne({

        where: {
          InterviewLevelId: id
        },

        transaction
      });

    await transaction.commit();

    return successResponse(
      res,
      "Interview level updated successfully",
      updatedLevel
    );

  } catch (error) {

    await transaction.rollback();

    console.error(error);

    return errorResponse(
      res,
      error.message
    );
  }
};

/* DELETE INTERVIEW LEVEL - SOFT DELETE */
const deleteInterviewLevel = async (req, res) => {
  try {
    const { id } = req.params;

    const existingLevel = await InterviewLevelMaster.findOne({
      where: { InterviewLevelId: id },
    });

    if (!existingLevel) {
      return errorResponse(res, "Interview level not found");
    }

    // Full delete from DB
    await InterviewLevelMaster.destroy({
      where: { InterviewLevelId: id },
    });

    return successResponse(res, "Interview level deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message);
  }
};

module.exports = {
  createInterviewLevel,
  getInterviewLevelList,
  updateInterviewLevel,
  deleteInterviewLevel,
};