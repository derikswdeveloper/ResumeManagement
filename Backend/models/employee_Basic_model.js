const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const EmployeeBasic = sequelize.define('EmployeeBasic', {
    employeeId: {
        type: DataTypes.STRING,
        field: 'EmployeeID'
    },
    unit: {
        type: DataTypes.STRING,
        field: 'Unit'
    },
    location: {
        type: DataTypes.STRING,
        field: 'Location'
    },
    joiningDate: {
        type: DataTypes.DATE,
        field: 'JoiningDate'
    },
    designation: {
        type: DataTypes.STRING,
        field: 'Designation'
    },
    department: {
        type: DataTypes.STRING,
        field: 'Department'
    },
    reportTo: {
        type: DataTypes.STRING,
        field: 'Report_To'
    },
    name: {
        type: DataTypes.STRING,
        field: 'Name'
    },
    addharNo: {
        type: DataTypes.STRING,
        field: 'AddharNo'
    },
    relationName: {
        type: DataTypes.STRING,
        field: 'RelationName'
    },
    dob: {
        type: DataTypes.DATEONLY,
        field: 'DOB'
    },
    age: {
        type: DataTypes.INTEGER,
        field: 'Age'
    },
    gender: {
        type: DataTypes.STRING,
        field: 'Gender'
    },
    phone: {
        type: DataTypes.STRING,
        primaryKey: true,
        field: 'Phone'
    },
    mobile: {
        type: DataTypes.STRING,
        field: 'Mobile'
    },
    emailId: {
        type: DataTypes.STRING,
        field: 'EmailID'
    },
    religion: {
        type: DataTypes.STRING,
        field: 'Religion'
    },
    maritalStatus: {
        type: DataTypes.STRING,
        field: 'MaritalStatus'
    },
    nationality: {
        type: DataTypes.STRING,
        field: 'Nationality'
    },
    bloodGroup: {
        type: DataTypes.STRING,
        field: 'BloodGroup'
    },
    food: {
        type: DataTypes.STRING,
        field: 'Food'
    },
    pan: {
        type: DataTypes.STRING,
        field: 'PAN'
    },
    address: {
        type: DataTypes.STRING,
        field: 'Address'
    },
    city: {
        type: DataTypes.STRING,
        field: 'City'
    },
    pincode: {
        type: DataTypes.STRING,
        field: 'Pincode'
    },
    divingLicenseNo: {
        type: DataTypes.STRING,
        field: 'DivingLicenseNo'
    },
    passport: {
        type: DataTypes.STRING,
        field: 'Passport'
    },
    employeeMasterId: {
        type: DataTypes.INTEGER,
        field: 'Employeemasterid'
    },
    createUser: {
        type: DataTypes.STRING,
        field: 'Createuser'
    },
    modifyUser: {
        type: DataTypes.STRING,
        field: 'modifyuser'
    },
    status: {
        type: DataTypes.STRING,
        field: 'status'
    },
    role: {
        type: DataTypes.STRING,
        field: 'Role'
    },
    abry: {
        type: DataTypes.STRING,
        field: 'ABRY'
    },
    statusDate: {
        type: DataTypes.DATE,
        field: 'StatusDate'
    },
    resignReason: {
        type: DataTypes.STRING,
        field: 'Resignreason'
    },
    budgetAssignTo: {
        type: DataTypes.STRING,
        field: 'Budget_Assign_to'
    },
    otp: {
        type: DataTypes.STRING,
        field: 'OTP'
    },
    grade: {
        type: DataTypes.STRING,
        field: 'Grade'
    },
    oemDesignation: {
        type: DataTypes.STRING,
        field: 'oemDesignation'
    },
    category: {
        type: DataTypes.STRING,
        field: 'Category'
    },
    subcategory: {
        type: DataTypes.STRING,
        field: 'subcategory'
    },
    district: {
        type: DataTypes.STRING,
        field: 'District'
    },
    subDepartment: {
        type: DataTypes.STRING,
        field: 'SubDepartment'
    },
    marriageDate: {
        type: DataTypes.DATEONLY,
        field: 'marriagedate'
    },
    businessUnit: {
        type: DataTypes.STRING,
        field: 'Business_unit'
    },
    bUnit: {
        type: DataTypes.STRING,
        field: 'BUnit'
    },
    shift: {
        type: DataTypes.STRING,
        field: 'Shift'
    },
    lastOpenTime: {
        type: DataTypes.DATE,
        field: 'LastOpenTime'
    },
    fakeGpsLock: {
        type: DataTypes.BOOLEAN,
        field: 'FakeGPSLock'
    },
    excess: {
        type: DataTypes.BOOLEAN,
        field: 'Excess'
    },
    subText: {
        type: DataTypes.STRING,
        field: 'SubText'
    },
    tokenGen: {
        type: DataTypes.STRING,
        field: 'Tokengen'
    },
    deviceName: {
        type: DataTypes.STRING,
        field: 'DeviceName'
    },
    newApp: {
        type: DataTypes.BOOLEAN,
        field: 'NewApp'
    },
    // EM_token: {
    //     type: DataTypes.TEXT,
    // },
    // EM_DATE: {
    //     type: DataTypes.DATE,
    // }
    // division: {
    //     type: DataTypes.STRING(100),
    //     field: 'Division'  
    // }
}, {
    tableName: 'Com_16_Employee_Basic',
    timestamps: true,
    createdAt: 'createdate',
    updatedAt: 'Modifydate'
});

module.exports = EmployeeBasic;
