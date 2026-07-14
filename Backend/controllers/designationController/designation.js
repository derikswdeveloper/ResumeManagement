const { Sequelize, Op } = require('sequelize'); 
const designation = require('../../models/designation_model.js'); 
const DesignationGroup = require('../../models/Designationgroup_model.js'); 

const { successResponse, errorResponse } = require('../../helper/helper.js');

// designation 
const getDesignation = async (req, res) => {
  try {
    const designations = await designation.findAll({
      attributes: [
        'Designation',
        [Sequelize.fn('MIN', Sequelize.col('Rowid')), 'MinRowId']
      ],
      where: {
        Designation: { [Op.ne]: null }
      },
      group: ['Designation'],
      order: [[Sequelize.literal('MinRowId'), 'ASC']],
      raw: true
    });

    const designationList = designations.map(item => item.Designation);

    return successResponse(res, 'Designations fetched successfully.', designationList);
  } catch (error) {
    console.error('Error fetching designations:', error);
    return errorResponse(res, 'Server error: Unable to fetch designations.', 500);
  }
};

// get designation group only 
const getDesignationgroup = async (req, res) => {
  try {
    const groups = await DesignationGroup.findAll({
      attributes: [
        ['Group_Name', 'groupName'],
        [Sequelize.fn('MIN', Sequelize.col('ID')), 'MinID']
      ],
      where: {
        Group_Name: { [Op.ne]: null }
      },
      group: ['Group_Name'],
      order: [[Sequelize.literal('MinID'), 'ASC']],
      raw: true
    });

    const groupNameList = groups.map(item => item.groupName);

    return res.status(200).json({
      success: true,
      message: 'Group names fetched successfully.',
      data: groupNameList
    });
  } catch (error) {
    console.error('Error fetching group names:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: Unable to fetch group names.'
    });
  }
};

// get designation group with designations
const getDesignationgroupAll = async (req, res) => {
  try {
    const groups = await DesignationGroup.findAll({
      attributes: [
        ['Group_Name', 'groupName'],
        [Sequelize.fn('MIN', Sequelize.col('ID')), 'MinID']
      ],
      where: {
        Group_Name: { [Op.ne]: null }
      },
      group: ['Group_Name'], 
      order: [[Sequelize.literal('MinID'), 'ASC']],
      raw: true
    });

    // Now get designations for each group
    const result = await Promise.all(
      groups.map(async (g) => {
        const designations = await DesignationGroup.findAll({
          attributes: [['Designation', 'designation']],
          where: { Group_Name: g.groupName },
          raw: true
        });
        return {
          groupName: g.groupName,
          designations: designations.map(d => d.designation)
        };
      })
    );


    return res.status(200).json({
      success: true,
      message: 'Groups with designations fetched successfully.',
      data: result
    });

  } catch (error) {
    console.error('Error fetching group names:', error);
    return errorResponse(res, 'Server error: Unable to fetch group names.', 500);
  }
};


// // get designation group with designations
// const getDesignationgroupAll = async (req, res) => {
//   try {
//     const groups = await DesignationGroup.findAll({
//       attributes: [
//         ['Group_Name', 'groupName'],
//         [Sequelize.fn('MIN', Sequelize.col('ID')), 'MinID']
//       ],
//       where: {
//         Group_Name: { [Op.ne]: null }
//       },
//       group: ['Group_Name'], 
//       order: [[Sequelize.literal('MinID'), 'ASC']],
//       raw: true
//     });

//     // Now get designations for each group
//     const result = await Promise.all(
//       groups.map(async (g) => {
//         const designations = await DesignationGroup.findAll({
//           attributes: [['Designation', 'designation']],
//           where: { Group_Name: g.groupName },
//           raw: true
//         });
//         return {
//           groupName: g.groupName,
//           designations: designations.map(d => d.designation)
//         };
//       })
//     );

//     // Return success response
//     return successResponse(res, 'Designation groups fetched successfully', result);

//   } catch (error) {
//     console.error('Error fetching designation groups:', error);
//     return errorResponse(res, 'Failed to fetch designation groups', 500);
//   }
// };


const getDesignationGroupCount = async (req, res) => {
  try {
    const totalCount = await DesignationGroup.count({
      distinct: true,
      col: 'Designation',
      where: {
        Designation: { [Op.ne]: null }
      }
    });

    return successResponse(res, 'Total designations count fetched successfully.', { total: totalCount });

  } catch (error) {
    console.error('Error fetching designation count:', error);
    return errorResponse(res, 'Server error: Unable to fetch designation count.', 500);
  }
};


const getDesignationCount = async (req, res) => {
  try {
    const totalCount = await designation.count({
      distinct: true,
      col: 'Designation',
      where: {
        Designation: { [Op.ne]: null }
      }
    });

    return successResponse(res, 'Total designations count fetched successfully.', { total: totalCount });

  } catch (error) {
    console.error('Error fetching designation count:', error);
    return errorResponse(res, 'Server error: Unable to fetch designation count.', 500);
  }
};



// //POST designation
// const postDesignationGroup = async (req, res) => {
//   try {
//     const { groupName, designations } = req.body;

//     // Validate input
//     if (!groupName || !designations || !Array.isArray(designations) || designations.length === 0) {
//       return res.status(400).json({ 
//         success: false, 
//         message: 'Invalid input: groupName and designations (non-empty array) are required.' 
//       });
//     }

//     // Optional: If you want to avoid duplicates, delete existing designations for this group before inserting new ones
//     await DesignationGroup.destroy({ where: { groupName } });

//     // Create new records for each designation
//     const createPromises = designations.map((designation) => {
//       return DesignationGroup.create({
//         groupName,
//         designation,
//       });
//     });

//     await Promise.all(createPromises);

//     return res.status(201).json({
//       success: true,
//       message: 'Designation group created successfully',
//     });
//   } catch (error) {
//     console.error('Error creating designation group:', error);
//     return res.status(500).json({
//       success: false,
//       message: 'Failed to create designation group',
//       error: error.message,
//     });
//   }
// };


// POST designation

const postDesignationGroup = async (req, res) => {
  try {
    const { groupName, designations } = req.body;

    // Validate input
    if (!groupName || !designations || !Array.isArray(designations) || designations.length === 0) {
      return res.status(400).json({ 
        success: false, 
        message: 'Invalid input: groupName and designations (non-empty array) are required.' 
      });
    }

    // Fetch all existing designations across all groups
    const existingDesignations = await DesignationGroup.findAll({
      attributes: ['designation']
    });

    const existingSet = new Set(existingDesignations.map(d => d.designation));

    // Filter out designations that already exist in any group
    const newDesignations = designations.filter(d => !existingSet.has(d));

    if (newDesignations.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'All provided designations already exist in the system. Nothing to add.'
      });
    }

    // Create new records
    const createPromises = newDesignations.map(designation => 
      DesignationGroup.create({ groupName, designation })
    );

    await Promise.all(createPromises);

    return res.status(201).json({
      success: true,
      message: `Added ${newDesignations.length} new designation(s) to group "${groupName}"`,
    });

  } catch (error) {
    console.error('Error creating designation group:', error);
    return errorResponse(res, 'Failed to create designation group', 500);
  }
};

// Edit group using findOne
const DesignationGroupedit = async (req, res) => {
  const { id } = req.params;
  const { groupName, designation, active } = req.body;

  try {
    const group = await DesignationGroup.findOne({
      where: { ID: id }
    });

    if (!group) {
      return res.status(404).json({ success: false, message: 'Designation group not found.' });
    }

    group.Group_Name = groupName ?? group.Group_Name;
    group.Designation = designation ?? group.Designation;
    group.Active = active ?? group.Active;

    await group.save();

    return res.json({ success: true, message: 'Designation group updated successfully.', data: group });
  } catch (error) {
    console.error('Error updating designation group:', error);
    return res.status(500).json({ success: false, message: 'Server error while updating designation group.' });
  }
};
// Delete designation group by group name
const DesignationGroupdelete = async (req, res) => {
  const { Group_Name } = req.params;

  try {
    // Delete all rows with this group name
    const deletedCount = await DesignationGroup.destroy({
      where: { groupName: Group_Name }
    });

    if (deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'No designation groups found with this name.'
      });
    }

    return res.json({
      success: true,
      message: `Deleted ${deletedCount} designation(s) under group "${Group_Name}".`
    });
  } catch (error) {
    console.error('Error deleting designation group:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error while deleting designation group.'
    });
  }
};

module.exports = {
    getDesignation,
    getDesignationgroup,
    DesignationGroupedit,
    DesignationGroupdelete,
    getDesignationgroupAll,
    postDesignationGroup,


    getDesignationCount,
    getDesignationGroupCount
};
