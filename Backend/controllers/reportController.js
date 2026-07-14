// src/controllers/report.controller.js

const { QueryTypes,Sequelize, Op } = require('sequelize');

const db = require('../config/db.js'); 

const  DesignationPlan  = require('../models/designation_model.js'); 
const  Company = require('../models/company_model.js'); 
const  EmployeeBasic = require('../models/employee_Basic_model.js');
const  BusinessUnit =require('../models/BusinessUnit_model.js');

const { successResponse, errorResponse } = require('../helper/helper.js');

// 2. --- THIS IS THE CRITICAL FIX ---
Company.hasMany(BusinessUnit, { foreignKey: 'unit', sourceKey: 'companyName' });
BusinessUnit.belongsTo(Company, { foreignKey: 'unit', targetKey: 'companyName' });


// GET /division   
const getDivisions = async (req, res) => {
  try {
    const divisions = await Company.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('Divsion')), 'division']
      ],
      order: [['Divsion', 'ASC']],
      raw: true
    });
    
    const divisionList = divisions.map(item => item.division);

    return successResponse(res, 'Divisions fetched successfully', divisionList);

  } catch (error) {
    console.error('Error fetching divisions:', error);
    return errorResponse(res, 'Server Error: Could not fetch divisions', 500);
  }
};

// GET /company_name/:divisionName
const getCompanies = async (req, res) => {
  try {
    const { divisionName } = req.params;

    if (!divisionName) {
      return errorResponse(res, 'Division name is required', 400);
    }

    const companies = await Company.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('Unit_Master')), 'name']
      ],
      where: {
        division: divisionName,
        unitMaster: {
          [Op.ne]: null  // Exclude null values
        }
      },
      order: [[Sequelize.col('Unit_Master'), 'ASC']],
      raw: true
    });

    if (companies.length === 0) {
      return successResponse(res, `No companies found for division: ${divisionName}`, []);
    }

    return successResponse(res, `Companies for division '${divisionName}' fetched successfully`, companies);

  } catch (error) {
    console.error('Error fetching companies by division:', error);
    return errorResponse(res, 'Server Error: Could not fetch companies', 500);
  }
};

// GET /Brands/:companyName
const getBrands = async (req, res) => {
  try {
    const { companyName } = req.params;

    if (!companyName) {
      return errorResponse(res, 'Company name is required', 400);
    }

    const brands = await Company.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('BrandName')), 'brand']
      ],
      where: {
        unitMaster: companyName // Correct mapping
      },
      order: [[Sequelize.col('BrandName'), 'ASC']],
      raw: true
    });

    const brandList = brands.map(item => item.brand).filter(Boolean); // Removes null/empty

    if (brandList.length === 0) {
      return successResponse(res, `No brands found for company: '${companyName}'`, []);
    }

    return successResponse(res, `Brands for company '${companyName}' fetched successfully`, brandList);

  } catch (error) {
    console.error('Error fetching brands by company name:', error);
    return errorResponse(res, 'Server Error: Could not fetch brands', 500);
  }
};

// GET /getDistrict/Brand
const getDistrict = async (req, res) => {
  try {
    const { brandName } = req.params;

    if (!brandName) {
      return errorResponse(res, 'Brand name is required', 400);
    }

    const results = await Company.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('locationdealer')), 'district']
      ],
      where: {
        brandName: brandName
      },
      order: [[Sequelize.col('locationdealer'), 'ASC']],
      raw: true
    });

    const districtList = results
      .map(item => item.district)
      .filter(Boolean); // Removes null/empty

    if (districtList.length === 0) {
      return successResponse(res, `No districts found for Brand: '${brandName}'`, []);
    }

    return successResponse(res, `Districts for Brand '${brandName}' fetched successfully`, districtList);

  } catch (error) {
    console.error('Error fetching districts by brand name:', error);
    return errorResponse(res, 'Server Error: Could not fetch districts', 500);
  }
};

// GET /BrandUnit/:brandName/:locationDealer
const getBrandUnit = async (req, res) => {
  try {
    const { brandName, locationDealer } = req.params;

    if (!brandName || !locationDealer) {
      return errorResponse(res, 'Both brandName and locationDealer are required', 400);
    }

    const result = await Company.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('Brand')), 'brand']
      ],
      where: {
        BrandName: brandName,
        locationdealer: locationDealer
      },
      order: [[Sequelize.col('Brand'), 'ASC']],
      raw: true
    });

    const brandList = result.map(item => item.brand).filter(Boolean);

    if (brandList.length === 0) {
      return successResponse(res, `No Brand found for BrandName: '${brandName}' and Location Dealer: '${locationDealer}'`, []);
    }

    return successResponse(res, `Brands fetched successfully`, brandList);

  } catch (error) {
    console.error('Error fetching brand unit:', error);
    return errorResponse(res, 'Server Error: Could not fetch brand unit', 500);
  }
};

//GET /getBusinessUnits 
const getBusinessUnits = async (req, res) => {
  try {
    // 1. Get BOTH brandName and district from the request parameters
    const { brandName, district } = req.params;

    if (!brandName || !district) {
      return res.status(400).json({ success: false, message: 'Both brand name and district are required' });
    }

    const businessUnits = await BusinessUnit.findAll({
      attributes: [
        ['Business_unit', 'name']
      ],
      group: ['Business_unit'],
      
      include: [{
        model: Company,
        attributes: [],
        required: true,
        // 2. --- THIS IS THE FIX ---
        // The 'where' clause now filters by BOTH brandName AND locationdealer
        where: {
          brandName: brandName,
          locationdealer: district // The new filter
        }
      }],
      where: {
        businessUnit: {
          [Op.ne]: null,
          [Op.ne]: ''
        }
      },
      order: [
        ['Business_unit', 'ASC']
      ]
    });
    
    const unitList = businessUnits.map(item => item.get('name'));

    if (unitList.length === 0) {
      return res.status(200).json({ success: true, message: `No business units found for brand '${brandName}' in district '${district}'`, content: [] });
    }

    return res.status(200).json({ success: true, message: `Business units for brand '${brandName}' in district '${district}' fetched successfully`, content: unitList });

  } catch (error) {
    console.error('Error fetching business units:', error);
    return res.status(500).json({ success: false, message: 'Server Error: Could not fetch business units' });
  }
};













//GET /Designation Group
const getDesignations = async (req, res) => {
  try {
    const designations = await DesignationPlan.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('Designation')), 'designation']
      ],
      order: [
        ['Designation'] 
      ],
      where: {
        Designation: {
          [Sequelize.Op.ne]: null,
          [Sequelize.Op.ne]: ''   
        }
      },
      raw: true
    });
    
    const designationList = designations.map(item => item.designation);

    return successResponse(res, 'Designations fetched successfully', designationList);

  } catch (error) {
    console.error('Error fetching designations:', error);
    return errorResponse(res, 'Server Error: Could not fetch designations', 500);
  }
};

//GET /Department
const getDepartments = async (req, res) => {
  try {
    const departments = await EmployeeBasic.findAll({
      attributes: [
        [Sequelize.fn('DISTINCT', Sequelize.col('Department')), 'department']
      ],
      order: [
        ['Department', 'ASC']
      ],
      where: {
        Department: {
          [Sequelize.Op.ne]: null,
          [Sequelize.Op.ne]: ''
        }
      },
      raw: true
    });
        const departmentList = departments.map(item => item.department);

    return successResponse(res, 'Departments fetched successfully', departmentList);

  } catch (error) {
    console.error('Error fetching departments:', error);
    return errorResponse(res, 'Server Error: Could not fetch departments', 500);
  }
};

// GET unit
const getUnits = async (req, res) => {
  try {
    // Find all distinct 'unit' values in the EmployeeBasic table
    const units = await EmployeeBasic.findAll({
      attributes: [
        // Use DISTINCT to get only unique unit names
        [Sequelize.fn('DISTINCT', Sequelize.col('unit')), 'name']
      ],
      where: {
        unit: {
          [Op.not]: null,
          [Op.ne]: ''
        }
      },
      order: [
        ['unit', 'ASC']
      ],
      raw: true 
    });


    const unitList = units.map(item => ({  name: item.name }));

    return successResponse(res, 'Units fetched successfully', unitList);

  } catch (error) {
    console.error('Error fetching units:', error);
    return errorResponse(res, 'Server Error: Could not fetch units', 500);
  }
};


module.exports = {
  getDivisions,
  getCompanies,
  getBrands,
  getDistrict,
  getBrandUnit,
  getDesignations,
  getDepartments,
  getBusinessUnits,


  getUnits
};
