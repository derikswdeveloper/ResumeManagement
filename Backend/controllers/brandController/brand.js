const { Sequelize, Op } = require('sequelize'); 
const Company = require('../../models/company_model.js');

const { successResponse, errorResponse } = require('../../helper/helper.js');

// GET /brand
const getBrand = async (req, res) => {
  try {
    const brands = await Company.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('BrandName')), 'BrandName']
      ],
      where: {
        BrandName: {
          [Op.ne]: null 
        }
      },
      order: [['BrandName', 'ASC']],
      raw: true
    });

    const brandList = brands.map(item => item.BrandName);

    return successResponse(res, 'Brand names fetched successfully.', brandList);
  } catch (error) {
    console.error('Error fetching brand names:', error);
    return errorResponse(res, 'Server error: Unable to fetch brand names.', 500);
  }
};

module.exports = {
  getBrand,
};
