// // controller /authcontroller/authController.js

// const bcrypt = require("bcryptjs");
// const { Sequelize,literal } = require('sequelize');
// const EmployeeBasic = require('../../models/employee_Basic_model');
// const LoginMaster = require('../../models/LoginMaster');
// const jwt = require('jsonwebtoken');
// const {successResponse,errorResponse} = require('../../helper/helper.js');

// const login = async (req, res) => {
//   const { EmployeeID, password } = req.body;

//   if (!EmployeeID || !password) {
//     return errorResponse(res, "EmployeeID and password required", 400);
//   }

//   try {
//     const employee = await EmployeeBasic.findOne({ where: { employeeId: EmployeeID } });

//     if (!employee) {
//       return errorResponse(res, "No user found with this Employee ID", 404);
//     }

//     if (employee.status !== 'Y') {
//       return errorResponse(res, "Employee is not active", 403);
//     }

//     const loginUser = await LoginMaster.findOne({
//       where: {
//         EmployeeMasterID: employee.employeeMasterId,
//         Password: password,
//         Project2: "SALARY"
//       }
//     });

//     if (!loginUser) {
//       return errorResponse(res, "password incorrect", 401);
//     }
//     // const project = (loginUser.Project2 || "").trim();

// // if (!project) {
// //   return errorResponse(res, "Project not assigned", 403);
// // }

// // if (project !== "SALARY") {
// //   return errorResponse(res, "your role is not authorized", 403);
// // }

//     const token = jwt.sign(
//       {
//         empId: employee.employeeId,
//         employeeMasterId: employee.employeeMasterId,
//         name: employee.name,
//         role: loginUser.Project2role,
//         unit: loginUser.Unit,
//         location: loginUser.Location,
//         Phone: employee.Phone,
//         Date: Sequelize.literal("GETDATE()"),
//       }, 
//       process.env.JWT_SECRET ,
//       { expiresIn: "30d" }
//     );

//     return successResponse(res, "Login successful", {
//       token,
//       employee: {
//         empid: employee.employeeId,
//         employeeMasterId: employee.employeeMasterId,
//         name: employee.name,
//         role: loginUser.Project2role,
//         department: employee.department,
//         designation: employee.designation,
//         location: employee.location,
//         Phone: employee.Phone,
//         Date: Sequelize.literal("GETDATE()"),
//       }
//     });

//   } catch (error) {
//     console.error("Login error:", error);
//     return errorResponse(res, error.message || "Server error", 500);
//   }
// };


// // serverController
// const setServer = async (req, res) => {
//   try {
//     res.json({
//       dbHost: process.env.DB_HOST,
//     });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ error: "Server error" });
//   }
// };





// module.exports = { login ,setServer};



// controller /authcontroller/authController.js

const bcrypt = require("bcryptjs");
const jwt = require('jsonwebtoken');
const { Sequelize,literal } = require('sequelize');
const EmployeeBasic = require('../../models/employee_Basic_model.js');
const LoginMaster = require('../../models/LoginMaster.js');
const {successResponse,errorResponse} = require('../../helper/helper.js');

const login = async (req, res) => {
  const { EmployeeID, password } = req.body;

  if (!EmployeeID || !password) {
    return errorResponse(res, "EmployeeID and password required", 400);
  }

  try {
    const employee = await EmployeeBasic.findOne({ where: { employeeId: EmployeeID } });

    if (!employee) {
      return errorResponse(res, "No user found with this Employee ID", 404);
    }

    if (employee.status !== 'Y') {
      return errorResponse(res, "Employee is not active", 403);
    }

    const loginUser = await LoginMaster.findOne({
      where: {
        EmployeeMasterID: employee.employeeMasterId,
        Password: password,
        Project2: "SALARY"
      }
    });

    if (!loginUser) {
      return errorResponse(res, "password incorrect", 401);
    }
    const token = jwt.sign(
      {
        empId: employee.employeeId,
        employeeMasterId: employee.employeeMasterId,
        name: employee.name,
        role: loginUser.Project2role,
        unit: loginUser.Unit,
        location: loginUser.Location,
        Phone: employee.Phone,
        Date: Sequelize.literal("GETDATE()"),
      }, 
      process.env.JWT_SECRET ,
      { expiresIn: "1d" }
    );

    return successResponse(res, "Login successful", {
      token,
      employee: {
        empid: employee.employeeId,
        employeeMasterId: employee.employeeMasterId,
        name: employee.name,
        role: loginUser.Project2role,
        department: employee.department,
        designation: employee.designation,
        location: employee.location,
        Phone: employee.Phone,
        Date: Sequelize.literal("GETDATE()"),
      }
    });

  } catch (error) {
    console.error("Login error:", error);
    return errorResponse(res, error.message || "Server error", 500);
  }
};

// GET USER FROM TOKEN
const getUserFromToken = async (req, res) => {
  try {
    const {empId,employeeMasterId,name,role,unit,location,Phone,Date,} = req.user || {};

    if (!empId) {
      return errorResponse(res,"Invalid token. Please login again.",401);
    }

    return successResponse(
      res,
      "User fetched successfully",
      {
        empId,
        employeeMasterId,
        name,
        role,
        unit,
        location,
        Phone,
        Date,
      }
    );
  } catch (error) {
    console.error("Get user error:", error);

    return errorResponse(
      res,
      error.message || "Server error",
      500
    );
  }
};


// serverController
const setServer = async (req, res) => {
  try {
    res.json({
      dbHost: process.env.DB_HOST,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
};


module.exports = {
  login,
  getUserFromToken,
  setServer
};