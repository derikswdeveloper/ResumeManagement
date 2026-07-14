//src/pages/Recruitmentpages/candidateCreation.jsx

import React, { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";


const RecruitmentNewPage = () => {
  const { state } = useLocation();
  const navigate = useNavigate();

  // Decode 
  let vacancyData = null;
  try {
    if (state?.vacancyData) {
      vacancyData =
        typeof state.vacancyData === "string"
          ? JSON.parse(atob(state.vacancyData))
          : state.vacancyData;
    }
  } catch (error) {
    console.error("Error decoding vacancyData:", error);
    }

  const [currentTime, setCurrentTime] = useState(new Date());
  const [userInfo, setUserInfo] = useState({ empId: "N/A", username: "User" });
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    resume: null,
  });

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Decode user info from token
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserInfo({
          empId: decoded.empId || "N/A",
          username: decoded.name || "User",
        });
      } catch (error) {
        console.error("Failed to decode JWT:", error);
      }
    }
  }, []);

  // Read-only vacancy fields
const readOnlyFields = vacancyData
  ? {
      businessUnit: vacancyData.businessUnit || "",
      department: vacancyData.department || "",
      category: vacancyData.category || "",
      subcategory: vacancyData.subcategory || "",
      designation: vacancyData.designation || "",
    }
    : {
        businessUnit: "",
        department: "",
        category: "",
        subcategory: "",
        designation: "",
      };

      

  // Handle input
  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  // Handle submit
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.phone || !formData.resume) {
      alert("Please fill all required fields.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone)) {
      alert("Please enter a valid 10-digit phone number.");
      return;
    }

    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("phone", formData.phone);
      payload.append("resume", formData.resume);
      payload.append("empId", userInfo.empId);
      payload.append("username", userInfo.username);

      if (vacancyData) {
        payload.append("vacancyData", JSON.stringify(vacancyData));
      }

      // ✅ Correct API endpoint + header
      const res = await axios.post(
        "http://173.0.0.145:3000/api/recruitment/save",
        payload,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${localStorage.getItem("authToken")}`,
          },
        }
      );

      if (res.data.success) {
        alert("Recruitment entry saved successfully!");
        navigate("/recruitment");
      } else {
        alert(res.data.message || "Failed to save entry!");
      }
    } catch (error) {
      console.error("Error saving recruitment:", error);
      alert("Error while saving recruitment entry!");
    }
  };

  return (
    <div className="container mt-4">
      {/* Header */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold mb-0" style={{ fontSize: "2rem" }}>
            Recruitment Entry
          </h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link to="/main">Home</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Recruitment Entry
              </li>
            </ol>
          </nav>
        </div>
        <div className="text-muted fw-semibold text-end">
          <div>{currentTime.toLocaleString()}</div>
          <div>
            {userInfo.empId} - {userInfo.username}
          </div>
        </div>
      </div>

      {/* Position Details */}
      <div className="card bg-light mb-4 shadow-sm">
        <div className="card-header fw-semibold">Position Details</div>
        <div className="card-body row">
          {Object.entries(readOnlyFields).map(([key, value]) => (
            <div className="col-4 mb-3" key={key}>
              <label className="text-capitalize">{key}</label>
              <input
                type="text"
                className="form-control"
                value={value}
                placeholder={vacancyData ? "" : "Enter the required details"}
                readOnly={!!vacancyData}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Candidate Entry */}
      <form onSubmit={handleSubmit}>
        <div className="row mb-3">
          <div className="col-6">
            <label>Name</label>
            <input
              type="text"
              className="form-control"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter name"
              required
            />
          </div>
          <div className="col-6">
            <label>Phone</label>
            <input
              type="text"
              className="form-control"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="Enter phone"
              required
            />
          </div>
        </div>

        <div className="mb-3">
          <label>Resume Upload</label>
          <input
            type="file"
            className="form-control"
            name="resume"
            onChange={handleChange}
            required
          />
        </div>

        <div className="d-flex justify-content-between">
          {/* Back Button */}
          <button
            type="button"
            className="btn px-4"
            style={{
              border: "2px solid #16a34a",
              color: "#16a34a",
              backgroundColor: "white",
              fontWeight: "500",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "#16a34a";
              e.target.style.color = "white";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "white";
              e.target.style.color = "#16a34a";
            }}
            onClick={() => navigate("/recruitmentEntry")}
          >
            Back to List
          </button>

          {/* Save Button */}
          <button type="submit" className="btn btn-success px-4">
            Save
          </button>
        </div>
      </form>
    </div>
  );
}

export default RecruitmentNewPage;
