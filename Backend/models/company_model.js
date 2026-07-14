const { DataTypes } = require('sequelize');

const sequelize = require('../config/db');


const Company = sequelize.define('Company', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'ID'
  },
  division: {
    type: DataTypes.STRING,
    field: 'Divsion'
  },
  companyName: {
    type: DataTypes.STRING,
    field: 'Company_Name'
  },
  companyShortCode: {
    type: DataTypes.STRING,
    field: 'CompanyShortCode'
  },
  location: {
    type: DataTypes.STRING,
    field: 'Location'
  },
  createUser: {
    type: DataTypes.STRING,
    field: 'CreateUser'
  },
  atUnit: {
    type: DataTypes.STRING,
    field: 'At_unit'
  },
  area: {
    type: DataTypes.STRING,
    field: 'Area'
  },
  prefix: {
    type: DataTypes.STRING,
    field: 'Prefix'
  },
  nextEmp: {
    type: DataTypes.INTEGER,
    field: 'Nextemp'
  },
  brand: {
    type: DataTypes.STRING,
    field: 'Brand'
  },
  brandType: {
    type: DataTypes.STRING,
    field: 'BrandType'
  },
  greetingMsg: {
    type: DataTypes.STRING,
    field: 'GreetingMsg'
  },
  locationCode: {
    type: DataTypes.STRING,
    field: 'LOcationCode'
  },
  brandName: {
    type: DataTypes.STRING,
    field: 'BrandName'
  },
  address: {
    type: DataTypes.STRING,
    field: 'Address'
  },
  logo: {
    type: DataTypes.STRING,
    field: 'Logo'
  },
  budgetBrand: {
    type: DataTypes.STRING,
    field: 'BudgetBrand'
  },
  warehouse: {
    type: DataTypes.STRING,
    field: 'Warehouse'
  },
  unitMaster: {
    type: DataTypes.STRING,
    field: 'Unit_Master'
  },
  locationDealer: {
    type: DataTypes.STRING,
    field: 'locationdealer'
  },
  payUnit: {
    type: DataTypes.STRING,
    field: 'payunit'
  }
}, {
  tableName: 'Com_3_Company_Name_Master',
  timestamps: true,
  createdAt: 'Createdate', // Use exact casing from your schema
  updatedAt: 'modifydate'
});



module.exports = Company;
