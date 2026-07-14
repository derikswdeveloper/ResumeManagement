// // // import React, { useState } from "react";
// // // import { useNavigate } from "react-router-dom";
// // // import { Telephone, Key } from "react-bootstrap-icons";
// // // import { Spinner } from "react-bootstrap";
// // // import axios from "axios";
// // // import "../loginPage/LoginPage.css";

// // // const ResetPasswordFlow = () => {
// // //   const [phone, setPhone] = useState("");
// // //   const [otp, setOtp] = useState("");
// // //   const [newPassword, setNewPassword] = useState("");
// // //   const [error, setError] = useState("");
// // //   const [message, setMessage] = useState("");
// // //   const [isLoading, setIsLoading] = useState(false);

// // //   const [otpSent, setOtpSent] = useState(false);
// // //   const [otpVerified, setOtpVerified] = useState(false);

// // //   const navigate = useNavigate();
// // //   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// // //   // ✅ Send OTP
// // //   const handleRequestOtp = async (e) => {
// // //     e.preventDefault();
// // //     setError("");
// // //     setMessage("");
// // //     setIsLoading(true);

// // //     try {
// // //       const res = await axios.post(`${API_BASE_URL}/reset/request-reset`, {
// // //         phone: phone.trim(),
// // //       });

// // //       if (res.data.success) {
// // //         setMessage("OTP sent successfully.");
// // //         setOtpSent(true);
// // //       } else {
// // //         setError(res.data.message || "Unable to send OTP.");
// // //       }
// // //     } catch (err) {
// // //       setError(err.response?.data?.message || "Server error. Please try again.");
// // //     } finally {
// // //       setIsLoading(false);
// // //     }
// // //   };

// // //   // ✅ Verify OTP
// // //   const handleVerifyOtp = async (e) => {
// // //     e.preventDefault();
// // //     setError("");
// // //     setIsLoading(true);

// // //     try {
// // //       const res = await axios.post(`${API_BASE_URL}/reset/verify-otp`, {
// // //         phone,
// // //         otp,
// // //       });

// // //       if (res.data.success) {
// // //         setOtpVerified(true);
// // //         setMessage("OTP verified successfully.");
// // //       } else {
// // //         setError(res.data.message || "Invalid OTP.");
// // //       }
// // //     } catch (err) {
// // //       setError(err.response?.data?.message || "Server error. Please try again.");
// // //     } finally {
// // //       setIsLoading(false);
// // //     }
// // //   };

// // //   // ✅ Set New Password
// // //   const handleSetNewPassword = async (e) => {
// // //     e.preventDefault();
// // //     setError("");
// // //     setIsLoading(true);

// // //     try {
// // //       const res = await axios.post(`${API_BASE_URL}/reset/new-password`, {
// // //         phone,
// // //         password: newPassword,
// // //       });

// // //       if (res.data.success) {
// // //         setMessage("Password reset successfully.");
// // //         setTimeout(() => navigate("/login"), 1200);
// // //       } else {
// // //         setError(res.data.message || "Unable to reset password.");
// // //       }
// // //     } catch (err) {
// // //       setError(err.response?.data?.message || "Server error. Please try again.");
// // //     } finally {
// // //       setIsLoading(false);
// // //     }
// // //   };

// // //   return (
// // //     <div className="page-container">
// // //       <div className="form-wrapper">
// // //         <h2 className="header">Reset Password</h2>
// // //         <p className="sub-header">Enter your phone number to receive an OTP</p>

// // //         {/* Phone Number + Send OTP */}
// // //         <form onSubmit={handleRequestOtp}>
// // //           <div className="input-box">
// // //             <Telephone className="icon" size={20} />
// // //             <input
// // //               type="text"
// // //               value={phone}
// // //               onChange={(e) => setPhone(e.target.value)}
// // //               required
// // //               disabled={otpSent} // lock phone after OTP sent
// // //             />
// // //             <label>Phone Number</label>
// // //           </div>
// // //           {!otpSent && (
// // //             <div className="d-grid mt-4">
// // //               <button type="submit" className="submit-button" disabled={isLoading}>
// // //                 {isLoading ? <Spinner animation="border" size="sm" /> : "Send OTP"}
// // //               </button>
// // //             </div>
// // //           )}
// // //         </form>

// // //         {/* ✅ OTP Input appears below when OTP sent */}
// // //         {otpSent && !otpVerified && (
// // //           <form onSubmit={handleVerifyOtp} className="mt-3">
// // //             <div className="input-box">
// // //               <Key className="icon" size={20} />
// // //               <input
// // //                 type="text"
// // //                 value={otp}
// // //                 onChange={(e) => setOtp(e.target.value)}
// // //                 required
// // //               />
// // //               <label>Enter OTP</label>
// // //             </div>
// // //               {/* 🔁 Resend OTP link */}

// // //  <button
// // //                 type="button"
// // //                 className="btn btn-link p-0 small text-primary"
// // //                 onClick={handleRequestOtp}
// // //                 disabled={isLoading}
// // //               >
// // //                 Resend OTP
// // //               </button>
              
// // //             <div className="d-flex justify-content-between align-items-center mt-2">
// // //               <button type="submit" className="submit-button" disabled={isLoading}>
// // //                 {isLoading ? <Spinner animation="border" size="sm" /> : "Verify OTP"}
// // //               </button>

             
// // //             </div>
// // //           </form>
// // //         )}

// // //         {/* ✅ New Password Input after OTP verified */}
// // //         {otpVerified && (
// // //           <form onSubmit={handleSetNewPassword} className="mt-3">
// // //             <div className="input-box">
// // //               <Key className="icon" size={20} />
// // //               <input
// // //                 type="password"
// // //                 value={newPassword}
// // //                 onChange={(e) => setNewPassword(e.target.value)}
// // //                 required
// // //               />
// // //               <label>New Password</label>
// // //             </div>
// // //             <div className="d-grid mt-4">
// // //               <button type="submit" className="submit-button" disabled={isLoading}>
// // //                 {isLoading ? <Spinner animation="border" size="sm" /> : "Set Password"}
// // //               </button>
// // //             </div>
// // //           </form>
// // //         )}

// // //         {/* ✅ Messages & Errors */}
// // //         {error && <p className="text-danger small mt-2">{error}</p>}
// // //         {message && <p className="text-success small mt-2">{message}</p>}
// // //       </div>
// // //     </div>
// // //   );
// // // };

// // // export default ResetPasswordFlow;



// // import React, { useState } from "react";
// // import { useNavigate } from "react-router-dom";
// // import { Person, Key } from "react-bootstrap-icons"; // Changed Telephone to Person
// // import { Spinner } from "react-bootstrap";
// // import axios from "axios";
// // import "../loginPage/LoginPage.css"; // Assuming same styles

// // const ResetPasswordFlow = () => {
// //   // --- State for the new workflow ---
// //   const [employeeId, setEmployeeId] = useState("");
// //   const [tempPassword, setTempPassword] = useState("");
// //   const [newPassword, setNewPassword] = useState("");
// //   const [confirmPassword, setConfirmPassword] = useState("");
  
// //   const [error, setError] = useState("");
// //   const [message, setMessage] = useState("");
// //   const [isLoading, setIsLoading] = useState(false);

// //   // Flow control state: true after ID and temp password are verified
// //   const [credentialsVerified, setCredentialsVerified] = useState(false);

// //   const navigate = useNavigate();
// //   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// //   // --- Step 1: Verify Employee ID and Temporary Password ---
// //   const handleVerifyCredentials = async (e) => {
// //     e.preventDefault();
// //     setError("");
// //     setMessage("");
// //     setIsLoading(true);

// //     try {
// //       // NOTE: Assumes a new endpoint for verification
// //       const res = await axios.post(`${API_BASE_URL}/reset/verify-credentials`, {
// //         employeeId: employeeId.trim(),
// //         tempPassword: tempPassword,
// //       });

// //       if (res.data.success) {
// //         setMessage("Credentials verified. Please set your new password.");
// //         setCredentialsVerified(true); // Switch to the next step
// //       } else {
// //         setError(res.data.message || "Invalid Employee ID or Temporary Password.");
// //       }
// //     } catch (err) {
// //       setError(err.response?.data?.message || "Server error. Please try again.");
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };

// //   // --- Step 2: Set the New Password ---
// //   const handleResetPassword = async (e) => {
// //     e.preventDefault();
// //     setError("");
// //     setMessage("");

// //     // Client-side validation for matching passwords
// //     if (newPassword !== confirmPassword) {
// //       setError("New passwords do not match.");
// //       return;
// //     }
// //     // Optional: Add password strength validation here if needed
// //     if (newPassword.length < 6) {
// //         setError("Password must be at least 6 characters long.");
// //         return;
// //     }

// //     setIsLoading(true);

// //     try {
// //       // NOTE: Assumes a new endpoint for updating the password
// //       const res = await axios.post(`${API_BASE_URL}/reset/update-password`, {
// //         employeeId: employeeId.trim(),
// //         newPassword: newPassword,
// //       });

// //       if (res.data.success) {
// //         setMessage("Password has been reset successfully! Redirecting to login...");
// //         setTimeout(() => navigate("/login"), 2000); // Redirect after 2 seconds
// //       } else {
// //         setError(res.data.message || "Unable to reset password.");
// //       }
// //     } catch (err) {
// //       setError(err.response?.data?.message || "Server error. Please try again.");
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };

// //   return (
// //     <div className="page-container">
// //       <div className="form-wrapper">
// //         <h2 className="header">Reset Password</h2>
        
// //         {/* Render different UI based on verification status */}
// //         {!credentialsVerified ? (
// //           <>
// //             {/* --- Verification Form (Step 1) --- */}
// //             <p className="sub-header">Enter your credentials to proceed</p>
// //             <form onSubmit={handleVerifyCredentials}>
// //               <div className="input-box">
// //                 <Person className="icon" size={20} />
// //                 <input
// //                   type="text"
// //                   value={employeeId}
// //                   onChange={(e) => setEmployeeId(e.target.value)}
// //                   required
// //                 />
// //                 <label>Employee ID</label>
// //               </div>
// //               <div className="input-box">
// //                 <Key className="icon" size={20} />
// //                 <input
// //                   type="password"
// //                   value={tempPassword}
// //                   onChange={(e) => setTempPassword(e.target.value)}
// //                   required
// //                 />
// //                 <label>Temporary Password</label>
// //               </div>
// //               <div className="d-grid mt-4">
// //                 <button type="submit" className="submit-button" disabled={isLoading}>
// //                   {isLoading ? <Spinner animation="border" size="sm" /> : "Verify"}
// //                 </button>
// //               </div>
// //             </form>
// //           </>
// //         ) : (
// //           <>
// //             {/* --- New Password Form (Step 2) --- */}
// //             <p className="sub-header">Create your new password</p>
// //             <form onSubmit={handleResetPassword}>
// //               <div className="input-box">
// //                 <Key className="icon" size={20} />
// //                 <input
// //                   type="password"
// //                   value={newPassword}
// //                   onChange={(e) => setNewPassword(e.target.value)}
// //                   required
// //                 />
// //                 <label>New Password</label>
// //               </div>
// //               <div className="input-box">
// //                 <Key className="icon" size={20} />
// //                 <input
// //                   type="password"
// //                   value={confirmPassword}
// //                   onChange={(e) => setConfirmPassword(e.target.value)}
// //                   required
// //                 />
// //                 <label>Confirm New Password</label>
// //               </div>
// //               <div className="d-grid mt-4">
// //                 <button type="submit" className="submit-button" disabled={isLoading}>
// //                   {isLoading ? <Spinner animation="border" size="sm" /> : "Reset Password"}
// //                 </button>
// //               </div>
// //             </form>
// //           </>
// //         )}

// //         {/* --- Unified Message & Error Display --- */}
// //         {error && <p className="text-danger small mt-3 text-center">{error}</p>}
// //         {message && <p className="text-success small mt-3 text-center">{message}</p>}
// //       </div>
// //     </div>
// //   );
// // };

// // export default ResetPasswordFlow;






// // src/pages/ResetPasswordFlow.jsx
// import React, { useState } from "react";
// import { useNavigate } from "react-router-dom";
// import { Telephone, Key } from "react-bootstrap-icons";
// import { Spinner } from "react-bootstrap";
// import axios from "axios";
// import "../loginPage/LoginPage.css"; // Make sure your CSS is in this file

// const ResetPasswordFlow = () => {
//   const [phone, setPhone] = useState("");
//   const [otp, setOtp] = useState("");
//   const [newPassword, setNewPassword] = useState("");
//   const [error, setError] = useState("");
//   const [message, setMessage] = useState("");
//   const [isLoading, setIsLoading] = useState(false);

//   const [otpSent, setOtpSent] = useState(false);
//   const [otpVerified, setOtpVerified] = useState(false);

//   const navigate = useNavigate();
//   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

//   // --- Send OTP ---
//   const handleRequestOtp = async (e) => {
//     e.preventDefault();
//     setError("");
//     setMessage("");
//     setIsLoading(true);
//     try {
//       const res = await axios.post(`${API_BASE_URL}/reset/request-reset`, { phone: phone.trim() });
//       if (res.data.success) {
//         setMessage("OTP sent successfully.");
//         setOtpSent(true);
//       } else {
//         setError(res.data.message || "Unable to send OTP.");
//       }
//     } catch (err) {
//       setError(err.response?.data?.message || "Server error. Please try again.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // --- Verify OTP ---
//   const handleVerifyOtp = async (e) => {
//     e.preventDefault();
//     setError("");
//     setIsLoading(true);
//     try {
//       const res = await axios.post(`${API_BASE_URL}/reset/verify-otp`, { phone, otp });
//       if (res.data.success) {
//         setOtpVerified(true);
//         setMessage("OTP verified successfully.");
//       } else {
//         setError(res.data.message || "Invalid OTP.");
//       }
//     } catch (err) {
//       setError(err.response?.data?.message || "Server error. Please try again.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // --- Set New Password ---
//   const handleSetNewPassword = async (e) => {
//     e.preventDefault();
//     setError("");
//     setIsLoading(true);
//     try {
//       const res = await axios.post(`${API_BASE_URL}/reset/new-password`, { phone, password: newPassword });
//       if (res.data.success) {
//         setMessage("Password reset successfully.");
//         setTimeout(() => navigate("/login"), 1200);
//       } else {
//         setError(res.data.message || "Unable to reset password.");
//       }
//     } catch (err) {
//       setError(err.response?.data?.message || "Server error. Please try again.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // --- Resend OTP ---
//   const handleResendOtp = () => {
//     handleRequestOtp(new Event("submit"));
//   };

//   return (
//     <div className="page-container">
//       {/* Floating shapes */}
//       <div className="shape shape1"></div>
//       <div className="shape shape2"></div>
//       <div className="shape shape3"></div>

//       <div className="form-wrapper">
//         <h2 className="header">Reset Password</h2>
//         {!otpSent && <p className="sub-header">Enter your phone number to receive an OTP</p>}
//         {otpSent && !otpVerified && <p className="sub-header">Enter the OTP sent to +91 {phone}</p>}
//         {otpVerified && <p className="sub-header">Set your new password</p>}

//         {/* Step 1: Phone */}
//         {!otpSent && (
//           <form onSubmit={handleRequestOtp}>
//             <div className="input-box">
//               <Telephone className="icon" size={20} />
//               <input
//                 type="text"
//                 value={phone}
//                 onChange={(e) => setPhone(e.target.value.replace(/\D/, ""))}
//                 placeholder="Enter your mobile number"
//                 required
//               />
//               <label>Phone Number</label>
//             </div>
//             <div className="d-grid mt-4">
//               <button type="submit" className="submit-button" disabled={isLoading}>
//                 {isLoading ? <Spinner animation="border" size="sm" /> : "Send OTP"}
//               </button>
//             </div>
//           </form>
//         )}

//         {/* Step 2: OTP */}
//         {otpSent && !otpVerified && (
//           <form onSubmit={handleVerifyOtp}>
//             <div className="input-box">
//               <Key className="icon" size={20} />
//               <input
//                 type="text"
//                 value={otp}
//                 onChange={(e) => setOtp(e.target.value.replace(/\D/, ""))}
//                 placeholder="Enter 4-digit OTP"
//                 maxLength={4}
//                 required
//               />
//               <label>OTP</label>
//             </div>
//             <div className="d-flex justify-content-between mt-2">
//               <button type="button" className="submit-button" onClick={() => setOtpSent(false)}>
//                 Back
//               </button>
//               <button type="submit" className="submit-button" disabled={isLoading}>
//                 {isLoading ? <Spinner animation="border" size="sm" /> : "Verify OTP"}
//               </button>
//             </div>
//             <p
//               style={{ marginTop: 15, cursor: "pointer", color: "#16a34a" }}
//               onClick={handleResendOtp}
//             >
//               Resend OTP &gt;
//             </p>
//           </form>
//         )}

//         {/* Step 3: New Password */}
//         {otpVerified && (
//           <form onSubmit={handleSetNewPassword}>
//             <div className="input-box">
//               <Key className="icon" size={20} />
//               <input
//                 type="password"
//                 value={newPassword}
//                 onChange={(e) => setNewPassword(e.target.value)}
//                 placeholder="Enter new password"
//                 required
//               />
//               <label>New Password</label>
//             </div>
//             <div className="d-grid mt-4">
//               <button type="submit" className="submit-button" disabled={isLoading}>
//                 {isLoading ? <Spinner animation="border" size="sm" /> : "Set Password"}
//               </button>
//             </div>
//           </form>
//         )}

//         {/* Messages */}
//         {error && <p className="text-danger small mt-2">{error}</p>}
//         {message && <p className="text-success small mt-2">{message}</p>}
//       </div>
//     </div>
//   );
// };

// export default ResetPasswordFlow;


// src/pages/ResetPasswordFlow.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Telephone, Key } from "react-bootstrap-icons";
import "../loginPage/LoginPage.css";

const ResetPasswordFlow = () => {
  const [step, setStep] = useState(1); // 1: phone, 2: OTP, 3: new password
  const [phone, setPhone] = useState("+91 ");
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  useEffect(() => {
    if (step === 2) document.getElementById("otp-0")?.focus();
  }, [step]);

  const handleSendOtp = (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "").slice(2);
    if (digits.length !== 10) return setError("Enter a valid 10-digit phone number");
    setError(""); setMessage("OTP sent successfully!"); setStep(2);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 4) return setError("Enter full 4-digit OTP");
    setError(""); setMessage("OTP verified successfully!"); setStep(3);
  };

  const handleSetPassword = (e) => {
    e.preventDefault();
    if (newPassword.length < 6) return setError("Password must be at least 6 characters");
    if (newPassword !== confirmPassword) return setError("Passwords do not match");
    setError(""); setMessage("Password reset successfully!");
    setTimeout(() => navigate("/"), 1200);
  };

  const handleOtpChange = (index, value) => {
    if (/^\d?$/.test(value)) {
      const newOtpArr = [...otp]; newOtpArr[index] = value; setOtp(newOtpArr);
      if (value && index < 3) document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleResendOtp = () => {
    setOtp(["", "", "", ""]); setMessage("OTP resent!"); document.getElementById("otp-0")?.focus();
  };

  return (
    <div className="page-container">
      <div className="form-wrapper">
        

        {step === 1 && (
          <form onSubmit={handleSendOtp}>
            <h2 className="header">Your phone!</h2>
            <p className="sub-header">Enter your phone number to receive an OTP</p>
            <div className="input-box">
              <Telephone className="icon" size={20} />
              <input
                type="text"
                value={phone}
                onChange={(e) => {
                  const val = e.target.value;
                  if (!val.startsWith("+91")) setPhone("+91 ");
                  else setPhone("+91 " + val.slice(4).replace(/\D/g, ""));
                }}
                placeholder="+91 Enter mobile number"
                required
              />
              <label>Phone Number</label>
            </div>
            <button type="submit" className="submit-button">Send OTP</button>
          </form>
        )}

        {step === 2 && (
          
          <form onSubmit={handleVerifyOtp}>
            <h2 className="header">OTP Verification</h2>
            <p className="sub-header">Enter the 4-digit OTP sent to {phone}</p>
            <div className="otp-container">
              {otp.map((d, i) => (
                <input
                  key={i}
                  id={`otp-${i}`}
                  type="text"
                  maxLength={1}
                  className="otp-input"
                  value={d}
                  onChange={(e) => handleOtpChange(i, e.target.value)}
                  required
                />
              ))}
            </div>
            <div className="button-row">
              <button type="button" className="submit-button btn-sm" onClick={() => setStep(1)}>Back</button>
              <button type="submit" className="submit-button btn-sm">Verify OTP</button>
            </div>
            <p className="resend-link" onClick={handleResendOtp}>Resend OTP &gt;</p>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleSetPassword}>
            <h2 className="header">Reset Password</h2>
            <p className="sub-header">Set your new password</p>
            <div className="input-box">
              <Key className="icon" size={20} />
              <input
                type="password"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <label>New Password</label>
            </div>
            <div className="input-box">
              <Key className="icon" size={20} />
              <input
                type="password"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <label>Confirm Password</label>
            </div>
            <button type="submit" className="submit-button">Set Password</button>
          </form>
        )}

        {error && <p className="text-danger">{error}</p>}
        {message && <p className="text-success">{message}</p>}
      </div>
    </div>
  );
};

export default ResetPasswordFlow;
