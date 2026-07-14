// // controllers/resetPasswordController.js

// const EmployeeBasic = require('../../models/employee_Basic_model.js');
// const LoginMaster = require('../../models/LoginMaster.js');
// const { successResponse, errorResponse } = require('../../helper/helper.js');
// const bcrypt = require('bcrypt'); 


// //==== Step 1: Request OTP ====//

// const requestResetPassword = async (req, res) => {
//   try {
//     const { phone } = req.body;

//     if (!phone) return errorResponse(res, "Phone number is required", 400);

//     // Step 1: Find employee in EmployeeBasic with active status
//     const employee = await EmployeeBasic.findOne({ 
//       where: { phone, status: 'Y' } 
//     });

//     if (!employee) {
//       return errorResponse(res, "Employee not found or not active", 404);
//     }

//     // Step 2: Check LoginMaster for Project2 = 'SALARY'
//     const loginUser = await LoginMaster.findOne({
//       where: { EmployeeMasterID: employee.employeeMasterId, Project2: 'SALARY' }
//     });

//     if (!loginUser) {
//       return errorResponse(res, "This employee is not assigned to SALARY project", 403);
//     }

//     // Step 3: Generate OTP
//     const otp = Math.floor(100000 + Math.random() * 900000).toString();

//     // Step 4: Save OTP in LoginMaster
//     await LoginMaster.update(
//       { otp },
//       { where: { EmployeeMasterID: employee.employeeMasterId ,
//                   Project2: 'SALARY'

//       } }
//     );

//     console.log(`OTP for ${phone}: ${otp}`);

//     return successResponse(res, "OTP sent to your registered phone number");

//   } catch (error) {
//     console.error("RequestResetPassword error:", error);
//     return errorResponse(res, "Something went wrong while sending OTP", 500);
//   }
// };


// //===  Step 2 : Verify OTP only ===//

// const verifyOtp = async (req, res) => {
//   try {
//     const { phone, otp } = req.body;

//     if (!phone || !otp) {
//       return errorResponse(res, "Phone and OTP are required", 400);
//     }

//     const employee = await EmployeeBasic.findOne({ where: { Phone: phone, status: 'Y' } });
//     if (!employee) return errorResponse(res, "Employee not found", 404);

//     const loginUser = await LoginMaster.findOne({
//       where: { EmployeeMasterID: employee.employeeMasterId }
//     });
//     if (!loginUser) return errorResponse(res, "Login record not found", 404);

//     if (!loginUser.otp || loginUser.otp !== otp) {
//       return errorResponse(res, "Invalid or expired OTP", 401);
//     }

//     // If OTP is correct ✅
//     return successResponse(res, "OTP verified successfully", {
//       employeeMasterId: employee.employeeMasterId
//     });

//   } catch (error) {
//     console.error("VerifyOtp error:", error);
//     return errorResponse(res, "Server error", 500);
//   }
// };



// //====  Step 3: Confirm OTP and reset password ====//

// const confirmResetPassword = async (req, res) => {
//   const { phone, otp, newPassword, confirmPassword } = req.body;

//   if (!phone || !otp || !newPassword || !confirmPassword) {
//     return errorResponse(res, "All fields are required", 400);
//   }

//   if (newPassword !== confirmPassword) {
//     return errorResponse(res, "Passwords do not match", 400);
//   }

//   try {
//     const employee = await EmployeeBasic.findOne({ where: { Phone: phone, status: 'Y' } });
//     if (!employee) return errorResponse(res, "Employee not found", 404);

//     const loginUser = await LoginMaster.findOne({
//       where: { EmployeeMasterID: employee.employeeMasterId }
//     });
//     if (!loginUser) return errorResponse(res, "Login record not found", 404);

//     if (!loginUser.otp || loginUser.otp !== otp) {
//       return errorResponse(res, "Invalid or expired OTP", 401);
//     }

//     // Hash password for security
//     const hashedPassword = await bcrypt.hash(newPassword, 10);

//     loginUser.Password = hashedPassword;
//     await loginUser.save();

//     return successResponse(res, "Password successfully updated");
//   } catch (err) {
//     console.error("ConfirmResetPassword error:", err);
//     return errorResponse(res, "Server error", 500);
//   }
// };

// module.exports = {
//   requestResetPassword,
//   verifyOtp,            
//   confirmResetPassword
// };


// controllers/resetPasswordController.js
const EmployeeBasic = require('../../models/employee_Basic_model.js');
const LoginMaster = require('../../models/LoginMaster.js');
const { successResponse, errorResponse } = require('../../helper/helper.js');
const bcrypt = require('bcrypt');

const OTP_EXPIRATION_MINUTES = 10; 

//==== Step 1: Request OTP ====//
const requestResetPassword = async (req, res) => {
  try {
    const { phone } = req.body;

    const cleanedPhone = phone.replace(/\D/g, '').slice(-10);

    if (!cleanedPhone || cleanedPhone.length !== 10) {
      return errorResponse(res, "A valid 10-digit phone number is required", 400);
    }

    // Step 1: Find employee in EmployeeBasic with active status
    const employee = await EmployeeBasic.findOne({
      where: { phone: cleanedPhone, status: 'Y' }
    });

    if (!employee) {
      return errorResponse(res, "Employee not found or is not active", 404);
    }

    // Step 2: Check LoginMaster for Project2 = 'SALARY'
    const loginUser = await LoginMaster.findOne({
      where: { EmployeeMasterID: employee.employeeMasterId, Project2: 'SALARY' }
    });

    if (!loginUser) {
      return errorResponse(res, "This employee is not configured for the SALARY project", 403);
    }

    // Step 3: Generate a 4-digit OTP
    const otp = Math.floor(1000 + Math.random() * 9000).toString();
    const otpCreatedAt = new Date(); 

    // Step 4: Save OTP and its creation time in LoginMaster
    await LoginMaster.update(
      { otp, otpCreatedAt },
      { where: { LoginMasterID: loginUser.LoginMasterID } } 
    );

    console.log(`OTP for ${cleanedPhone}: ${otp}`); 

    return successResponse(res, "OTP sent to your registered phone number");

  } catch (error) {
    console.error("requestResetPassword error:", error);
    return errorResponse(res, "Something went wrong while sending OTP", 500);
  }
};

//==== New Controller: Resend OTP ====//

const resendOtp = async (req, res) => {
    return requestResetPassword(req, res);
};

//==== Step 2: Verify OTP ====//

const verifyOtp = async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return errorResponse(res, "Phone and OTP are required", 400);
    }
     const cleanedPhone = phone.replace(/\D/g, '').slice(-10);

    const employee = await EmployeeBasic.findOne({ where: { phone: cleanedPhone, status: 'Y' } });
    if (!employee) return errorResponse(res, "Employee not found", 404);

    const loginUser = await LoginMaster.findOne({
      where: { EmployeeMasterID: employee.employeeMasterId, Project2: 'SALARY' }
    });
    if (!loginUser) return errorResponse(res, "Login record not found", 404);

    // --- Security Checks ---
    if (!loginUser.otp || loginUser.otp !== otp) {
      return errorResponse(res, "Invalid OTP", 401);
    }

    // Check for OTP Expiration
    const now = new Date();
    const otpTime = new Date(loginUser.otpCreatedAt);
    const diffInMinutes = (now - otpTime) / (1000 * 60);

    if (diffInMinutes > OTP_EXPIRATION_MINUTES) {
      return errorResponse(res, "OTP has expired. Please request a new one.", 401);
    }

    // If OTP is correct and not expired ✅
    return successResponse(res, "OTP verified successfully");

  } catch (error) {
    console.error("VerifyOtp error:", error);
    return errorResponse(res, "Server error during OTP verification", 500);
  }
};

//==== Step 3: Reset Password (Confirm OTP again for security) ====//
const resetPassword = async (req, res) => {
  const { phone, otp, newPassword, confirmPassword } = req.body;

  if (!phone || !otp || !newPassword || !confirmPassword) {
    return errorResponse(res, "All fields (phone, otp, newPassword, confirmPassword) are required", 400);
  }

  if (newPassword.length < 6) {
    return errorResponse(res, "Password must be at least 6 characters long", 400);
  }

  if (newPassword !== confirmPassword) {
    return errorResponse(res, "Passwords do not match", 400);
  }

  try {
    const cleanedPhone = phone.replace(/\D/g, '').slice(-10);
    const employee = await EmployeeBasic.findOne({ where: { phone: cleanedPhone, status: 'Y' } });
    if (!employee) return errorResponse(res, "Employee not found", 404);

    const loginUser = await LoginMaster.findOne({
      where: { EmployeeMasterID: employee.employeeMasterId, Project2: 'SALARY' }
    });
    if (!loginUser) return errorResponse(res, "Login record not found", 404);

    // --- Final Security Re-Verification ---
    if (!loginUser.otp || loginUser.otp !== otp) {
      return errorResponse(res, "Invalid OTP", 401);
    }

    const now = new Date();
    const otpTime = new Date(loginUser.otpCreatedAt);
    const diffInMinutes = (now - otpTime) / (1000 * 60);

    if (diffInMinutes > OTP_EXPIRATION_MINUTES) {
        return errorResponse(res, "OTP has expired. Please restart the process.", 401);
    }
    // --- End Verification ---

    // Hash new password for security
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password and clear the OTP fields
    loginUser.Password = hashedPassword;
    loginUser.otp = null; 
    loginUser.otpCreatedAt = null; 
    await loginUser.save();

    return successResponse(res, "Password has been reset successfully");
  } catch (err) {
    console.error("resetPassword error:", err);
    return errorResponse(res, "Server error while resetting password", 500);
  }
};

module.exports = {
  requestResetPassword,
  resendOtp,
  verifyOtp,
  resetPassword, 
};