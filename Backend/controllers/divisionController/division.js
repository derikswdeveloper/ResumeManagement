

const { Sequelize } = require('sequelize'); 
const  Company = require('../../models/company_model.js');
const { successResponse, errorResponse } = require('../../helper/helper.js');

// GET /division
const getDivisions = async (req, res) => {
  try {
    const divisions = await Company.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('Divsion')), 'division']
      ],
      order: [[Sequelize.col('Divsion'), 'ASC']],
      raw: true
    });

    const divisionList = divisions.map(item => item.division);

    return successResponse(res, 'Divisions fetched successfully', divisionList);

  } catch (error) {
    console.error('Error fetching divisions:', error);
    return errorResponse(res, 'Server Error: Could not fetch divisions', 500);
  }
};

// POST /division/designation-groups
const getDesignationGroupsByDivision = async (req, res) => {
  try {
    const { division } = req.body;

    if (!division) {
      return res.status(400).json({
        success: false,
        message: 'Division name is required in request body.'
      });
    }

    // Fetch related designation groups based on division
    const groups = await DesignationGroup.findAll({
      attributes: [
        ['Group_Name', 'groupName'],
        [Sequelize.fn('MIN', Sequelize.col('ID')), 'MinID']
      ],
      include: [
        {
          model: Company,
          attributes: [],
          where: { Divsion: division }
        }
      ],
      where: {
        Group_Name: { [Op.ne]: null }
      },
      group: ['Group_Name'],
      order: [[Sequelize.literal('MinID'), 'ASC']],
      raw: true
    });

    if (!groups.length) {
      return res.status(404).json({
        success: false,
        message: `No designation groups found for division: ${division}`
      });
    }

    const groupList = groups.map(g => g.groupName);

    return res.status(200).json({
      success: true,
      message: `Designation groups fetched successfully for division: ${division}`,
      data: groupList
    });

  } catch (error) {
    console.error('Error fetching designation groups by division:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error: Unable to fetch designation groups by division.'
    });
  }
};




module.exports = {
  getDivisions,
  getDesignationGroupsByDivision
};
