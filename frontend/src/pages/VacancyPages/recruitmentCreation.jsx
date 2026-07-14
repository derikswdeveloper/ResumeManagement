// import React, { useState, useEffect } from "react";
// import axios from "axios";
// import { Link } from "react-router-dom";
// import { jwtDecode } from "jwt-decode";
// import '../../style/assign.css'; 

// const createApiClient = () => {
//   const token = localStorage.getItem('authToken');
//   return axios.create({
//     baseURL: import.meta.env.VITE_API_BASE_URL,
//     headers: {
//       Authorization: `Bearer ${token}`
//     }
//   });
// };

// function RecruitmentNewPage() {
//   // Header/user info state
//   const [currentTime, setCurrentTime] = useState(new Date());
//   const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });

//   // Editable form fields state
//   const [formData, setFormData] = useState({
//     name: "",
//     phone: "",
//     resume: null,
//     interviewDate: "",
//     interviewPlace: ""
//   });

//   // Read-only sample data (replace with props or real API data as needed)
//   const readOnlyFields = {
//     businessUnit: "Sales",
//     department: "HR",
//     category: "Permanent",
//     subcategory: "Executive",
//     designation: "Recruiter"
//   };

//   useEffect(() => {
//     const timer = setInterval(() => setCurrentTime(new Date()), 1000);
//     return () => clearInterval(timer);
//   }, []);

//   useEffect(() => {
//     const token = localStorage.getItem('authToken');
//     if (token) {
//       try {
//         const decoded = jwtDecode(token);
//         setUserInfo({
//           empId: decoded.empId || 'N/A',
//           username: decoded.name || 'User'
//         });
//       } catch (error) {
//         // State retains default values
//       }
//     }
//   }, []);

//   const apiClient = createApiClient();

//   // Generic change handler
//   const handleChange = (e) => {
//     const { name, value, files } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: files ? files[0] : value
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     // Example: submit data to API
//     const payload = new FormData();
//     payload.append("name", formData.name);
//     payload.append("phone", formData.phone);
//     payload.append("resume", formData.resume);
//     payload.append("interviewDate", formData.interviewDate);
//     payload.append("interviewPlace", formData.interviewPlace);
//     // Add read-only fields if needed...

//     apiClient.post("/recruitment/create", payload)
//       .then(res => alert("Submission successful!"))
//       .catch(err => alert("Submission failed!"));
//   };

//   return (
//     <div className="container mt-4">
//       {/* Header Bar */}
//       <div className="d-flex justify-content-between align-items-center mb-4">
//         <div>
//           <h1 className="fw-bold mb-0" style={{ fontSize: "2rem" }}>Recruitment Entry</h1>
//           <nav aria-label="breadcrumb">
//             <ol className="breadcrumb mb-0">
//               <li className="breadcrumb-item"><Link to="/main">Home</Link></li>
//               <li className="breadcrumb-item active" aria-current="page">Recruitment Entry</li>
//             </ol>
//           </nav>
//         </div>
//         <div className="text-muted fw-semibold text-end">
//           <div>{currentTime.toLocaleString()}</div>
//           <div>{userInfo.empId} - {userInfo.username}</div>
//         </div>
//       </div>

//       {/* Read Only Fields */}
//       <div className="card bg-light mb-4 shadow-sm">
//         <div className="card-header">Position Details</div>
//         <div className="card-body row">
//           <div className="col-4 mb-3">
//             <label>Business Unit</label>
//             <input type="text" className="form-control" value={readOnlyFields.businessUnit} readOnly />
//           </div>
//           <div className="col-4 mb-3">
//             <label>Department</label>
//             <input type="text" className="form-control" value={readOnlyFields.department} readOnly />
//           </div>
//           <div className="col-4 mb-3">
//             <label>Category</label>
//             <input type="text" className="form-control" value={readOnlyFields.category} readOnly />
//           </div>
//           <div className="col-4 mb-3">
//             <label>Subcategory</label>
//             <input type="text" className="form-control" value={readOnlyFields.subcategory} readOnly />
//           </div>
//           <div className="col-4 mb-3">
//             <label>Designation</label>
//             <input type="text" className="form-control" value={readOnlyFields.designation} readOnly />
//           </div>
//         </div>
//       </div>

//       {/* Editable Fields */}
//       <form onSubmit={handleSubmit}>
//         <div className="row mb-3">
//           <div className="col-6">
//             <label>Name</label>
//             <input
//               type="text"
//               className="form-control"
//               name="name"
//               value={formData.name}
//               onChange={handleChange}
//               placeholder="Enter name"
//               required
//             />
//           </div>
//           <div className="col-6">
//             <label>Phone</label>
//             <input
//               type="text"
//               className="form-control"
//               name="phone"
//               value={formData.phone}
//               onChange={handleChange}
//               placeholder="Enter phone"
//               required
//             />
//           </div>
//         </div>
//         <div className="mb-3">
//           <label>Resume Upload</label>
//           <input
//             type="file"
//             className="form-control"
//             name="resume"
//             onChange={handleChange}
//             required
//           />
//         </div>
//         <div className="row mb-3">
//           <div className="col-6">
//             <label>Interview Date</label>
//             <input
//               type="date"
//               className="form-control"
//               name="interviewDate"
//               value={formData.interviewDate}
//               onChange={handleChange}
//               required
//             />
//           </div>
//           <div className="col-6">
//             <label>Interview Place</label>
//             <input
//               type="text"
//               className="form-control"
//               name="interviewPlace"
//               value={formData.interviewPlace}
//               onChange={handleChange}
//               placeholder="Enter place"
//               required
//             />
//           </div>
//         </div>
//         {/* Save Button, right-aligned and green */}
//         <div className="d-flex justify-content-end">
//           <button type="submit" className="btn btn-success">
//             Save
//           </button>
//         </div>
//       </form>
//     </div>
//   );
// }

// export default RecruitmentNewPage;
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

const MainVacancyPage = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserInfo({
          empId: decoded.empId || "N/A",
          username: decoded.name || "User",
        });
      } catch (error) {}
    }
  }, []);

  return (
    <div className="container mt-4">
      {/* Header Bar */}
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <h1 className="fw-bold mb-0" style={{ fontSize: "2rem" }}>
            Recruitment
          </h1>
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb mb-0">
              <li className="breadcrumb-item">
                <Link to="/main">Home</Link>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                Vacancy Dashboard
              </li>
            </ol>
          </nav>
        </div>
        <div className="text-muted fw-semibold text-end">
          <div>{currentTime.toLocaleString()}</div>
          <div>{userInfo.empId} - {userInfo.username}</div>
        </div>
      </div>

      {/* Main Content */}
      <div className="row justify-content-center mt-5">
        {/* Vacancy Box */}
        <div className="col-md-4 mb-4">
          <Link to="/vacancy" className="text-decoration-none">
            <div
              className="card text-center shadow-lg border-0 rounded-4"
              style={{
                background: "white",
                borderTop: "6px solid #16a34a",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              <div className="card-body py-5">
                <h4 className="fw-bold" style={{ color: "#16a34a" }}>Vacancy</h4>
                <p className="text-muted">Create and manage new vacancies</p>
              </div>
            </div>
          </Link>
        </div>

        {/* Common Vacancy Box */}
        <div className="col-md-4 mb-4">
          <Link to="/common-vacancy" className="text-decoration-none">
            <div
              className="card text-center shadow-lg border-0 rounded-4"
              style={{
                background: "white",
                borderTop: "6px solid #16a34a",
                transition: "transform 0.3s ease, box-shadow 0.3s ease",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
              onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
            >
              <div className="card-body py-5">
                <h4 className="fw-bold" style={{ color: "#16a34a" }}>Common Vacancy</h4>
                <p className="text-muted">View shared or merged vacancy details</p>
              </div>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default MainVacancyPage;
