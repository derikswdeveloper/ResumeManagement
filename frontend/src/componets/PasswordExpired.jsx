// src/pages/PasswordExpired.jsx
import React from "react";
import { Link } from "react-router-dom";

const styles = {
  container: {
    fontFamily: "Arial, sans-serif",
    backgroundColor: "#fff8e1", // light cream background like Rediffmail
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    textAlign: "center",
  },
  message: {
    maxWidth: "600px",
    padding: "30px",
    border: "1px solid #f0d7a1",
    backgroundColor: "#fff",
    borderRadius: "10px",
    boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
  },
  heading: {
    color: "#d0021b", // red for emphasis
    fontSize: "28px",
    fontWeight: "bold",
    marginBottom: "20px",
  },
  subText: {
    fontSize: "16px",
    marginBottom: "10px",
  },
  highlight: {
    color: "#d0021b",
    fontWeight: "bold",
  },
  email: {
    fontWeight: "bold",
    marginBottom: "15px",
  },
  button: {
    marginTop: "20px",
    padding: "12px 25px",
    backgroundColor: "#d0021b",
    color: "#fff",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontSize: "16px",
    textDecoration: "none",
  },
};

const PasswordExpired = () => {
  return (
    <div style={styles.container}>
      <div style={styles.message}>
        <h1 style={styles.heading}>Renew Your Account Today!</h1>
        <p style={styles.subText}>
          Hello <span style={styles.email}>mis@derikgroups.com</span>
        </p>
        <p style={styles.subText}>
          Your account has expired. Please reset your password to continue accessing your account.
        </p>
        <p style={styles.subText}>
          Your account expires on <span style={styles.highlight}>October 20, 2025</span>.
        </p>
        <p style={styles.subText}>
          Inform your mail administrator (<span style={styles.email}>info@derikgroups.com</span>) to renew your account before it expires.
        </p>

        <Link to="/reset-password" style={styles.button}>
          Reset Password
        </Link>
      </div>
    </div>
  );
};

export default PasswordExpired;
