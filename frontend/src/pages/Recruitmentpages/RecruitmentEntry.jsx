// import React, { useState, useEffect, useMemo } from "react";
// import { Link } from "react-router-dom";
// import axios from "axios";
// import "bootstrap/dist/css/bootstrap.min.css";
// import "bootstrap/dist/js/bootstrap.bundle.min.js";
// import { jwtDecode } from "jwt-decode";

// const RecruitmentEntry = () => {
//   const [currentTime, setCurrentTime] = useState(new Date());
//   const [userInfo, setUserInfo] = useState({ empId: "N/A", username: "User" });

//   const [division, setDivision] = useState("");
//   const [divisions, setDivisions] = useState([]);
//   const [brandName, setBrandName] = useState("");
//   const [brands, setBrands] = useState([]);
//   const [businessUnit, setBusinessUnit] = useState("");
//   const [businessUnits, setBusinessUnits] = useState([]);
//   const [vacancyReports, setVacancyReports] = useState([]);
//   const [loadingReports, setLoadingReports] = useState(false);

//   const [selectedMode, setSelectedMode] = useState("vacancy");
//   const [showEmployeeModal, setShowEmployeeModal] = useState(false);
//   const [expandedRows, setExpandedRows] = useState({});
//   const [employeeSearch, setEmployeeSearch] = useState("");
//   const [employeeList, setEmployeeList] = useState([]);
//   const [loadingEmployees, setLoadingEmployees] = useState(false);

//   const [assignedCandidates, setAssignedCandidates] = useState([]);
//   const [rowEmployeesMap, setRowEmployeesMap] = useState({});
//   const [selectedEmployee, setSelectedEmployee] = useState(null);

//   const [selectedVacancy, setSelectedVacancy] = useState({
//     businessUnit: "",
//     department: "",
//     category: "",
//     subcategory: "",
//     designation: "",
//   });

//   const [showCandidateForm, setShowCandidateForm] = useState(false);

//   const [formData, setFormData] = useState({
//     name: "",
//     phone: "",
//     resume: null,
//   });

//   const apiClient = useMemo(
//     () =>
//       axios.create({
//         baseURL: import.meta.env.VITE_API_BASE_URL,
//         headers: {
//           Authorization: `Bearer ${localStorage.getItem("authToken")}`,
//         },
//       }),
//     []
//   );

//   const getListData = (res) => {
//     if (Array.isArray(res?.data)) return res.data;
//     if (Array.isArray(res?.data?.data)) return res.data.data;
//     if (Array.isArray(res?.data?.content)) return res.data.content;
//     return [];
//   };

//   const getRowKey = (bu, desg) =>
//     `${(bu || "").toLowerCase()}__${(desg || "").toLowerCase()}`;

//   useEffect(() => {
//     const timer = setInterval(() => setCurrentTime(new Date()), 1000);
//     return () => clearInterval(timer);
//   }, []);

//   useEffect(() => {
//     const token = localStorage.getItem("authToken");
//     if (token) {
//       try {
//         const decoded = jwtDecode(token);
//         setUserInfo({
//           empId: decoded.empId || "N/A",
//           username: decoded.name || "User",
//         });
//       } catch (error) {
//         console.error("Failed to decode JWT:", error);
//       }
//     }
//   }, []);

//   useEffect(() => {
//     const fetchDivisions = async () => {
//       try {
//         const res = await apiClient.get("/recruitment/division");
//         if (res.data?.content) {
//           setDivisions(res.data.content.map((d) => d.trim()));
//         } else {
//           setDivisions([]);
//         }
//       } catch (error) {
//         console.error("Error fetching divisions:", error);
//         setDivisions([]);
//       }
//     };

//     fetchDivisions();
//   }, [apiClient]);

//   useEffect(() => {
//     if (!division) {
//       setBrands([]);
//       setBrandName("");
//       setBusinessUnits([]);
//       setBusinessUnit("");
//       setVacancyReports([]);
//       setAssignedCandidates([]);
//       setRowEmployeesMap({});
//       return;
//     }

//     const fetchBrands = async () => {
//       try {
//         const res = await apiClient.get(
//           `/bunit/brand/${encodeURIComponent(division)}`
//         );
//         if (res.data?.content) {
//           setBrands(res.data.content);
//         } else {
//           setBrands([]);
//         }
//         setBrandName("");
//         setBusinessUnits([]);
//         setBusinessUnit("");
//         setVacancyReports([]);
//         setAssignedCandidates([]);
//         setRowEmployeesMap({});
//       } catch (error) {
//         console.error("Error fetching brands:", error);
//         setBrands([]);
//         setBrandName("");
//         setBusinessUnits([]);
//         setBusinessUnit("");
//         setVacancyReports([]);
//         setAssignedCandidates([]);
//         setRowEmployeesMap({});
//       }
//     };

//     fetchBrands();
//   }, [division, apiClient]);

//   useEffect(() => {
//     if (!brandName) {
//       setBusinessUnits([]);
//       setBusinessUnit("");
//       setVacancyReports([]);
//       setAssignedCandidates([]);
//       setRowEmployeesMap({});
//       return;
//     }

//     const fetchBusinessUnits = async () => {
//       try {
//         const res = await apiClient.get(
//           `/bunit/businessunits/${encodeURIComponent(brandName)}`
//         );
//         if (res.data?.content) {
//           setBusinessUnits(res.data.content);
//         } else {
//           setBusinessUnits([]);
//         }
//         setBusinessUnit("");
//         setVacancyReports([]);
//         setAssignedCandidates([]);
//         setRowEmployeesMap({});
//       } catch (error) {
//         console.error("Error fetching business units:", error);
//         setBusinessUnits([]);
//         setBusinessUnit("");
//         setVacancyReports([]);
//         setAssignedCandidates([]);
//         setRowEmployeesMap({});
//       }
//     };

//     fetchBusinessUnits();
//   }, [brandName, apiClient]);

//   useEffect(() => {
//     const fetchVacancyReports = async () => {
//       if (!businessUnit) {
//         setVacancyReports([]);
//         setAssignedCandidates([]);
//         setRowEmployeesMap({});
//         return;
//       }

//       setLoadingReports(true);
//       try {
//         const [vacancyRes, assignedRes] = await Promise.all([
//           apiClient.post("/recruitment/vacancy-report", {
//             Bussinessunit: businessUnit,
//           }),
//           apiClient.get("/recruitment/assigned-candidates"),
//         ]);

//         if (vacancyRes.data?.data) {
//           setVacancyReports(vacancyRes.data.data);
//         } else {
//           setVacancyReports([]);
//         }

//         setAssignedCandidates(getListData(assignedRes));
//         setRowEmployeesMap({});
//       } catch (error) {
//         console.error("Error fetching vacancy report:", error);
//         setVacancyReports([]);
//         setAssignedCandidates([]);
//         setRowEmployeesMap({});
//       } finally {
//         setLoadingReports(false);
//       }
//     };

//     fetchVacancyReports();
//   }, [businessUnit, apiClient]);

//   useEffect(() => {
//     if (!showEmployeeModal) return;

//     const fetchEmployees = async () => {
//       setLoadingEmployees(true);
//       try {
//         const res = await apiClient.get("/recruitment/unassigned-candidates");
//         setEmployeeList(getListData(res));
//       } catch (error) {
//         console.error("Error fetching unassigned employee list:", error);
//         setEmployeeList([]);
//       } finally {
//         setLoadingEmployees(false);
//       }
//     };

//     fetchEmployees();
//   }, [showEmployeeModal, apiClient]);

//   const filteredEmployees = employeeList.filter((emp) => {
//     const search = employeeSearch.toLowerCase();

//     return (
//       (emp.CandidateName || emp.candidate || emp.name || "")
//         .toLowerCase()
//         .includes(search) ||
//       (emp.ContactNo || emp.Phone || emp.phone || "")
//         .toLowerCase()
//         .includes(search) ||
//       (emp.Email || emp.email || "").toLowerCase().includes(search) ||
//       (emp.Location || emp.location || "").toLowerCase().includes(search) ||
//       (emp.Designation || emp.designation || "")
//         .toLowerCase()
//         .includes(search)
//     );
//   });

//   const resetCandidateForm = () => {
//     setFormData({
//       name: "",
//       phone: "",
//       resume: null,
//     });
//     setSelectedEmployee(null);
//   };

//   const handleVacancyMode = () => {
//     setSelectedMode("vacancy");
//     setShowCandidateForm(false);
//     resetCandidateForm();
//     setSelectedVacancy({
//       businessUnit: "",
//       department: "",
//       category: "",
//       subcategory: "",
//       designation: "",
//     });
//   };

//   const handleCommonVacancyMode = () => {
//     setSelectedMode("common");
//     setShowCandidateForm(true);
//     resetCandidateForm();
//     setSelectedVacancy({
//       businessUnit: "",
//       department: "",
//       category: "",
//       subcategory: "",
//       designation: "",
//     });
//   };

//   const handleRowClick = (item) => {
//     setSelectedVacancy({
//       businessUnit: businessUnit || "",
//       department: item.Department || "",
//       category: item.Category || "",
//       subcategory: item.SubCategory || "",
//       designation: item.Designation || "",
//     });

//     setShowCandidateForm(true);
//     resetCandidateForm();
//     window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
//   };

//   const handleVacancyFieldChange = (e) => {
//     const { name, value } = e.target;
//     setSelectedVacancy((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handleCandidateChange = (e) => {
//     const { name, value, files } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: files ? files[0] : value,
//     }));
//   };

//   const handleEmployeeSelect = (employee) => {
//     setSelectedEmployee(employee);
//     setFormData((prev) => ({
//       ...prev,
//       name:
//         employee.CandidateName ||
//         employee.Candidate ||
//         employee.candidate ||
//         employee.name ||
//         "",
//       phone:
//         employee.ContactNo || employee.Phone || employee.phone || "",
//       resume: null,
//     }));
//     setShowEmployeeModal(false);
//   };

//   const fetchRowEmployees = async (bu, desg) => {
//     if (!bu || !desg) return;

//     const rowKey = getRowKey(bu, desg);

//     try {
//       const res = await apiClient.get("/recruitment/candidates/filter", {
//         params: {
//           businessUnit: bu,
//           designation: desg,
//         },
//       });

//       setRowEmployeesMap((prev) => ({
//         ...prev,
//         [rowKey]: getListData(res),
//       }));
//     } catch (error) {
//       console.error("Error fetching filtered candidates:", error);
//       setRowEmployeesMap((prev) => ({
//         ...prev,
//         [rowKey]: [],
//       }));
//     }
//   };

//   const toggleRowExpand = async (index, item) => {
//     const nextExpanded = !expandedRows[index];

//     setExpandedRows((prev) => ({
//       ...prev,
//       [index]: nextExpanded,
//     }));

//     if (nextExpanded) {
//       await fetchRowEmployees(businessUnit, item.Designation || "");
//     }
//   };

//   const getEmployeesByDesignation = (designation) => {
//     const rowKey = getRowKey(businessUnit, designation);

//     if (rowEmployeesMap[rowKey]) {
//       return rowEmployeesMap[rowKey];
//     }

//     return assignedCandidates.filter(
//       (emp) =>
//         (emp.BusinessUnit || emp.businessUnit || "").toLowerCase() ===
//           (businessUnit || "").toLowerCase() &&
//         (emp.Designation || emp.designation || "").toLowerCase() ===
//           (designation || "").toLowerCase()
//     );
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!formData.name || !formData.phone) {
//       alert("Please fill all required fields.");
//       return;
//     }

//     if (!/^\d{10}$/.test(formData.phone)) {
//       alert("Please enter a valid 10-digit phone number.");
//       return;
//     }

//     try {
//       if (selectedEmployee) {
//         const res = await apiClient.put("/recruitment/candidate/vacancy", {
//           name: formData.name,
//           phone: formData.phone,
//           businessUnit: selectedVacancy.businessUnit,
//           designation: selectedVacancy.designation,
//         });

//         if (res.data?.success) {
//           alert("Candidate assigned successfully!");
//           resetCandidateForm();
//           setShowCandidateForm(false);

//           const [assignedRes, unassignedRes] = await Promise.all([
//             apiClient.get("/recruitment/assigned-candidates"),
//             apiClient.get("/recruitment/unassigned-candidates"),
//           ]);

//           setAssignedCandidates(getListData(assignedRes));
//           setEmployeeList(getListData(unassignedRes));
//           setRowEmployeesMap({});

//           if (selectedMode === "common") {
//             setSelectedVacancy({
//               businessUnit: "",
//               department: "",
//               category: "",
//               subcategory: "",
//               designation: "",
//             });
//           }
//         } else {
//           alert(res.data?.message || "Failed to assign candidate!");
//         }

//         return;
//       }

//       if (!formData.resume) {
//         alert("Please upload resume.");
//         return;
//       }

//       const payload = new FormData();
//       payload.append("name", formData.name);
//       payload.append("phone", formData.phone);
//       payload.append("resume", formData.resume);
//       payload.append("empId", userInfo.empId);
//       payload.append("username", userInfo.username);
//       payload.append("vacancyData", JSON.stringify(selectedVacancy));
//       payload.append("entryType", selectedMode);

//       const res = await apiClient.post("/recruitment/save", payload, {
//         headers: {
//           "Content-Type": "multipart/form-data",
//         },
//       });

//       if (res.data?.success) {
//         alert("Recruitment entry saved successfully!");
//         resetCandidateForm();
//         setShowCandidateForm(false);

//         const assignedRes = await apiClient.get("/recruitment/assigned-candidates");
//         setAssignedCandidates(getListData(assignedRes));
//         setRowEmployeesMap({});

//         if (selectedMode === "common") {
//           setSelectedVacancy({
//             businessUnit: "",
//             department: "",
//             category: "",
//             subcategory: "",
//             designation: "",
//           });
//         }
//       } else {
//         alert(res.data?.message || "Failed to save entry!");
//       }
//     } catch (error) {
//       console.error("Error saving recruitment:", error);
//       alert(
//         error?.response?.data?.message || "Error while saving recruitment entry!"
//       );
//     }
//   };

//   return (
//     <div
//       className="container-fluid py-4 px-3 px-md-4"
//       style={{
//         minHeight: "100vh",
//         background: "linear-gradient(180deg, #f8fafc 0%, #eef6f0 100%)",
//       }}
//     >
//       <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
//         <div>
//           <h2 className="fw-bold mb-1" style={{ color: "#0f172a" }}>
//             Recruitment Entry
//           </h2>

//           <nav aria-label="breadcrumb">
//             <ol className="breadcrumb mb-0">
//               <li className="breadcrumb-item">
//                 <Link to="/main" className="text-decoration-none">
//                   Home
//                 </Link>
//               </li>
//               <li className="breadcrumb-item active" aria-current="page">
//                 Recruitment Entry
//               </li>
//             </ol>
//           </nav>
//         </div>

//         <div className="d-flex flex-wrap gap-2">
//           <div
//             className="bg-white border shadow-sm rounded-4 px-3 py-2"
//             style={{ minWidth: "200px" }}
//           >
//             <div className="small text-muted">Current Time</div>
//             <div className="fw-semibold">{currentTime.toLocaleString()}</div>
//           </div>

//           <div
//             className="bg-white border shadow-sm rounded-4 px-3 py-2"
//             style={{ minWidth: "200px" }}
//           >
//             <div className="small text-muted">Logged In User</div>
//             <div className="fw-semibold">
//               {userInfo.empId} - {userInfo.username}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="card border-0 shadow-sm rounded-4 mb-4">
//         <div
//           className="card-body p-3 px-4 d-flex justify-content-between align-items-center flex-wrap gap-3"
//           style={{
//             background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
//           }}
//         >
//           <h5 className="text-white fw-bold mb-0">Vacancy Dashboard</h5>

//           <div className="dropdown">
//             <button
//               className="btn btn-light dropdown-toggle fw-semibold px-4 rounded-pill"
//               type="button"
//               data-bs-toggle="dropdown"
//             >
//               {selectedMode === "common" ? "Common Vacancy" : "Vacancy"}
//             </button>

//             <ul className="dropdown-menu dropdown-menu-end shadow border-0 rounded-4">
//               <li>
//                 <button
//                   className="dropdown-item py-2"
//                   onClick={handleVacancyMode}
//                 >
//                   Vacancy
//                 </button>
//               </li>
//               <li>
//                 <button
//                   className="dropdown-item py-2"
//                   onClick={handleCommonVacancyMode}
//                 >
//                   Common Vacancy / Manual Enter
//                 </button>
//               </li>
//             </ul>
//           </div>
//         </div>
//       </div>

//       {selectedMode === "vacancy" && (
//         <div className="card border-0 shadow-sm rounded-4 mb-4">
//           <div className="card-header bg-white border-0 px-4 py-3">
//             <h5 className="mb-0 fw-bold" style={{ color: "#15803d" }}>
//               Vacancy Filter
//             </h5>
//           </div>

//           <div className="card-body p-4">
//             <div className="row g-3">
//               <div className="col-12 col-md-4">
//                 <label className="form-label fw-semibold text-secondary">
//                   Division
//                 </label>
//                 <select
//                   className="form-select rounded-3 py-2"
//                   value={division}
//                   onChange={(e) => setDivision(e.target.value)}
//                 >
//                   <option value="">Select Division</option>
//                   {divisions.map((div, index) => (
//                     <option key={index} value={div}>
//                       {div}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="col-12 col-md-4">
//                 <label className="form-label fw-semibold text-secondary">
//                   Brand Name
//                 </label>
//                 <select
//                   className="form-select rounded-3 py-2"
//                   value={brandName}
//                   onChange={(e) => setBrandName(e.target.value)}
//                   disabled={!brands.length}
//                 >
//                   <option value="">Select Brand</option>
//                   {brands.map((b, index) => (
//                     <option key={index} value={b}>
//                       {b}
//                     </option>
//                   ))}
//                 </select>
//               </div>

//               <div className="col-12 col-md-4">
//                 <label className="form-label fw-semibold text-secondary">
//                   Business Unit
//                 </label>
//                 <select
//                   className="form-select rounded-3 py-2"
//                   value={businessUnit}
//                   onChange={(e) => setBusinessUnit(e.target.value)}
//                   disabled={!businessUnits.length}
//                 >
//                   <option value="">Select Business Unit</option>
//                   {businessUnits.map((u, index) => (
//                     <option key={index} value={u}>
//                       {u}
//                     </option>
//                   ))}
//                 </select>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}

//       {selectedMode === "vacancy" && (
//         <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
//           <div className="card-header bg-white border-0 px-4 py-3">
//             <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
//               <h6 className="mb-0 fw-bold" style={{ color: "#0f172a" }}>
//                 Vacancy Report Table
//               </h6>
//               <span className="badge bg-success-subtle text-success px-3 py-2 rounded-pill">
//                 {vacancyReports.length} record(s)
//               </span>
//             </div>
//           </div>

//           <div className="card-body p-0">
//             {loadingReports ? (
//               <div className="text-center py-5">
//                 <div className="spinner-border text-success mb-3" role="status">
//                   <span className="visually-hidden">Loading...</span>
//                 </div>
//                 <div className="fw-semibold text-muted">
//                   Loading Vacancy Report...
//                 </div>
//               </div>
//             ) : (
//               <div className="table-responsive">
//                 <table className="table align-middle mb-0">
//                   <thead style={{ backgroundColor: "#f1f5f9" }}>
//                     <tr>
//                       <th className="px-4 py-3 text-secondary fw-semibold text-center">
//                         View
//                       </th>
//                       <th className="px-4 py-3 text-secondary fw-semibold">
//                         Brand
//                       </th>
//                       <th className="px-4 py-3 text-secondary fw-semibold">
//                         Department
//                       </th>
//                       <th className="px-4 py-3 text-secondary fw-semibold">
//                         Category
//                       </th>
//                       <th className="px-4 py-3 text-secondary fw-semibold">
//                         SubCategory
//                       </th>
//                       <th className="px-4 py-3 text-secondary fw-semibold">
//                         Designation
//                       </th>
//                       <th className="px-4 py-3 text-secondary fw-semibold text-center">
//                         Plan
//                       </th>
//                       <th className="px-4 py-3 text-secondary fw-semibold text-center">
//                         Actual
//                       </th>
//                       <th className="px-4 py-3 text-secondary fw-semibold text-center">
//                         Vacancy
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     {vacancyReports.length > 0 ? (
//                       vacancyReports.map((item, index) => {
//                         const matchingEmployees = getEmployeesByDesignation(
//                           item.Designation
//                         );
//                         const isExpanded = expandedRows[index];

//                         return (
//                           <React.Fragment key={index}>
//                             <tr
//                               onClick={() => handleRowClick(item)}
//                               style={{ cursor: "pointer" }}
//                             >
//                               <td
//                                 className="px-4 py-3 text-center"
//                                 onClick={(e) => {
//                                   e.stopPropagation();
//                                   toggleRowExpand(index, item);
//                                 }}
//                               >
//                                 <button
//                                   type="button"
//                                   className="btn btn-sm btn-light border rounded-circle"
//                                   style={{ width: "34px", height: "34px" }}
//                                 >
//                                   {isExpanded ? "▲" : "▼"}
//                                 </button>
//                               </td>
//                               <td className="px-4 py-3">{item.BrandName || "-"}</td>
//                               <td className="px-4 py-3">
//                                 {item.Department || "-"}
//                               </td>
//                               <td className="px-4 py-3">{item.Category || "-"}</td>
//                               <td className="px-4 py-3">
//                                 {item.SubCategory || "-"}
//                               </td>
//                               <td className="px-4 py-3 fw-semibold">
//                                 {item.Designation || "-"}
//                               </td>
//                               <td className="px-4 py-3 text-center">
//                                 <span className="badge bg-primary-subtle text-primary px-3 py-2 rounded-pill">
//                                   {item.TotalPlan ?? 0}
//                                 </span>
//                               </td>
//                               <td className="px-4 py-3 text-center">
//                                 <span className="badge bg-info-subtle text-info px-3 py-2 rounded-pill">
//                                   {item.Actual ?? 0}
//                                 </span>
//                               </td>
//                               <td className="px-4 py-3 text-center">
//                                 <span className="badge bg-danger-subtle text-danger px-3 py-2 rounded-pill">
//                                   {item.Vacancy ?? 0}
//                                 </span>
//                               </td>
//                             </tr>

//                             {isExpanded && (
//                               <tr>
//                                 <td colSpan="9" className="bg-light">
//                                   <div className="p-3">
//                                     <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
//                                       <h6 className="mb-0 fw-bold text-success">
//                                         Employee Details - {item.Designation || "-"}
//                                       </h6>
//                                       <span className="badge bg-dark-subtle text-dark rounded-pill px-3 py-2">
//                                         {matchingEmployees.length} employee(s)
//                                       </span>
//                                     </div>

//                                     {matchingEmployees.length > 0 ? (
//                                       <div className="table-responsive">
//                                         <table className="table table-sm table-bordered align-middle mb-0 bg-white">
//                                           <thead className="table-light">
//                                             <tr>
//                                               <th>Candidate</th>
//                                               <th>Phone</th>
//                                               <th>Email</th>
//                                               <th>Location</th>
//                                               <th>Designation</th>
//                                               <th>Resume</th>
//                                             </tr>
//                                           </thead>
//                                           <tbody>
//                                             {matchingEmployees.map((emp, empIndex) => (
//                                               <tr key={empIndex}>
//                                                 <td>
//                                                   {emp.CandidateName ||
//                                                     emp.Candidate ||
//                                                     emp.candidate ||
//                                                     emp.name ||
//                                                     "-"}
//                                                 </td>
//                                                 <td>
//                                                   {emp.ContactNo ||
//                                                     emp.Phone ||
//                                                     emp.phone ||
//                                                     "-"}
//                                                 </td>
//                                                 <td>{emp.Email || emp.email || "-"}</td>
//                                                 <td>
//                                                   {emp.Location || emp.location || "-"}
//                                                 </td>
//                                                 <td>
//                                                   {emp.Designation ||
//                                                     emp.designation ||
//                                                     "-"}
//                                                 </td>
//                                                 <td>
//                                                   {emp.Resume ? (
//                                                     <a
//                                                       href={emp.Resume}
//                                                       target="_blank"
//                                                       rel="noreferrer"
//                                                     >
//                                                       View Resume
//                                                     </a>
//                                                   ) : (
//                                                     "-"
//                                                   )}
//                                                 </td>
//                                               </tr>
//                                             ))}
//                                           </tbody>
//                                         </table>
//                                       </div>
//                                     ) : (
//                                       <div className="text-muted">
//                                         No employees available for this designation.
//                                       </div>
//                                     )}
//                                   </div>
//                                 </td>
//                               </tr>
//                             )}
//                           </React.Fragment>
//                         );
//                       })
//                     ) : (
//                       <tr>
//                         <td colSpan="9" className="text-center py-5 text-muted">
//                           No data found
//                         </td>
//                       </tr>
//                     )}
//                   </tbody>
//                 </table>
//               </div>
//             )}
//           </div>
//         </div>
//       )}

//       {showCandidateForm && (
//         <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
//           <div
//             className="card-header border-0 px-4 py-3 text-white d-flex justify-content-between align-items-center flex-wrap gap-2"
//             style={{
//               background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
//             }}
//           >
//             <h5 className="mb-0 fw-bold">
//               {selectedMode === "common"
//                 ? "Common Vacancy - Manual Entry"
//                 : "Selected Vacancy - Candidate Entry"}
//             </h5>

//             <button
//               type="button"
//               className="btn btn-light btn-sm fw-semibold rounded-pill px-4"
//               onClick={() => setShowEmployeeModal(true)}
//             >
//               Add Employee
//             </button>
//           </div>

//           <div className="card-body p-4">
//             <div className="card bg-light border-0 mb-4 rounded-4">
//               <div className="card-header fw-semibold bg-transparent border-0 pt-3 px-3">
//                 Position Details
//               </div>

//               <div className="card-body row">
//                 <div className="col-12 col-md-4 mb-3">
//                   <label className="form-label">Business Unit</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     name="businessUnit"
//                     value={selectedVacancy.businessUnit}
//                     onChange={handleVacancyFieldChange}
//                     readOnly={selectedMode === "vacancy"}
//                     placeholder="Enter business unit"
//                   />
//                 </div>

//                 <div className="col-12 col-md-4 mb-3">
//                   <label className="form-label">Department</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     name="department"
//                     value={selectedVacancy.department}
//                     onChange={handleVacancyFieldChange}
//                     readOnly={selectedMode === "vacancy"}
//                     placeholder="Enter department"
//                   />
//                 </div>

//                 <div className="col-12 col-md-4 mb-3">
//                   <label className="form-label">Category</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     name="category"
//                     value={selectedVacancy.category}
//                     onChange={handleVacancyFieldChange}
//                     readOnly={selectedMode === "vacancy"}
//                     placeholder="Enter category"
//                   />
//                 </div>

//                 <div className="col-12 col-md-6 mb-3">
//                   <label className="form-label">Subcategory</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     name="subcategory"
//                     value={selectedVacancy.subcategory}
//                     onChange={handleVacancyFieldChange}
//                     readOnly={selectedMode === "vacancy"}
//                     placeholder="Enter subcategory"
//                   />
//                 </div>

//                 <div className="col-12 col-md-6 mb-3">
//                   <label className="form-label">Designation</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     name="designation"
//                     value={selectedVacancy.designation}
//                     onChange={handleVacancyFieldChange}
//                     readOnly={selectedMode === "vacancy"}
//                     placeholder="Enter designation"
//                   />
//                 </div>
//               </div>
//             </div>

//             <form onSubmit={handleSubmit}>
//               <div className="row mb-3">
//                 <div className="col-12 col-md-6 mb-3 mb-md-0">
//                   <label className="form-label">Candidate Name</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     name="name"
//                     value={formData.name}
//                     onChange={handleCandidateChange}
//                     placeholder="Enter candidate name"
//                     required
//                   />
//                 </div>

//                 <div className="col-12 col-md-6">
//                   <label className="form-label">Phone Number</label>
//                   <input
//                     type="text"
//                     className="form-control"
//                     name="phone"
//                     value={formData.phone}
//                     onChange={handleCandidateChange}
//                     placeholder="Enter 10-digit phone number"
//                     required
//                   />
//                 </div>
//               </div>

//               <div className="mb-4">
//                 <label className="form-label">Resume Upload</label>
//                 <input
//                   type="file"
//                   className="form-control"
//                   name="resume"
//                   onChange={handleCandidateChange}
//                   required={!selectedEmployee}
//                 />
//               </div>

//               <div className="d-flex flex-wrap gap-2 justify-content-end">
//                 <button
//                   type="button"
//                   className="btn btn-outline-secondary px-4"
//                   onClick={() => setShowCandidateForm(false)}
//                 >
//                   Cancel
//                 </button>

//                 <button type="submit" className="btn btn-success px-4">
//                   Save
//                 </button>
//               </div>
//             </form>
//           </div>
//         </div>
//       )}

//       {showEmployeeModal && (
//         <div
//           className="modal fade show"
//           style={{ display: "block", backgroundColor: "rgba(0,0,0,0.45)" }}
//           tabIndex="-1"
//         >
//           <div className="modal-dialog modal-xl modal-dialog-centered modal-dialog-scrollable">
//             <div className="modal-content border-0 rounded-4 shadow">
//               <div
//                 className="modal-header border-0 text-white"
//                 style={{
//                   background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
//                 }}
//               >
//                 <div className="w-100 d-flex justify-content-between align-items-center gap-3">
//                   <h5 className="modal-title fw-bold mb-0">Employee List</h5>

//                   <div className="d-flex align-items-center gap-2 ms-auto">
//                     <input
//                       type="text"
//                       className="form-control rounded-pill border-0 shadow-sm"
//                       placeholder="Search employee..."
//                       value={employeeSearch}
//                       onChange={(e) => setEmployeeSearch(e.target.value)}
//                       style={{ width: "260px" }}
//                     />

//                     <button
//                       type="button"
//                       className="btn-close btn-close-white"
//                       onClick={() => setShowEmployeeModal(false)}
//                     ></button>
//                   </div>
//                 </div>
//               </div>

//               <div className="modal-body p-0">
//                 {loadingEmployees ? (
//                   <div className="text-center py-5">
//                     <div className="spinner-border text-success mb-3" role="status">
//                       <span className="visually-hidden">Loading...</span>
//                     </div>
//                     <div className="fw-semibold text-muted">
//                       Loading employee list...
//                     </div>
//                   </div>
//                 ) : (
//                   <div className="table-responsive">
//                     <table className="table align-middle mb-0">
//                       <thead className="table-light">
//                         <tr>
//                           <th className="px-3 py-3">Candidate</th>
//                           <th className="px-3 py-3">Phone</th>
//                           <th className="px-3 py-3">Email</th>
//                           <th className="px-3 py-3">Location</th>
//                           <th className="px-3 py-3">Designation</th>
//                           <th className="px-3 py-3">Resume</th>
//                           <th className="px-3 py-3 text-center">Action</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {filteredEmployees.length > 0 ? (
//                           filteredEmployees.map((employee, index) => (
//                             <tr key={index}>
//                               <td className="px-3 py-3 fw-semibold">
//                                 {employee.CandidateName ||
//                                   employee.candidate ||
//                                   employee.name ||
//                                   "-"}
//                               </td>
//                               <td className="px-3 py-3">
//                                 {employee.Phone || employee.ContactNo || "-"}
//                               </td>
//                               <td className="px-3 py-3">
//                                 {employee.Email || employee.email || "-"}
//                               </td>
//                               <td className="px-3 py-3">
//                                 {employee.Location || employee.location || "-"}
//                               </td>
//                               <td className="px-3 py-3">
//                                 {employee.Designation ||
//                                   employee.designation ||
//                                   "-"}
//                               </td>
//                               <td className="px-3 py-3">
//                                 {employee.Resume ? (
//                                   <a
//                                     href={employee.Resume}
//                                     target="_blank"
//                                     rel="noreferrer"
//                                   >
//                                     View Resume
//                                   </a>
//                                 ) : (
//                                   "-"
//                                 )}
//                               </td>
//                               <td className="px-3 py-3 text-center">
//                                 <button
//                                   type="button"
//                                   className="btn btn-success btn-sm rounded-pill px-3"
//                                   onClick={() => handleEmployeeSelect(employee)}
//                                 >
//                                   Select
//                                 </button>
//                               </td>
//                             </tr>
//                           ))
//                         ) : (
//                           <tr>
//                             <td colSpan="7" className="text-center py-4 text-muted">
//                               No employees found
//                             </td>
//                           </tr>
//                         )}
//                       </tbody>
//                     </table>
//                   </div>
//                 )}
//               </div>

//               <div className="modal-footer border-0">
//                 <button
//                   type="button"
//                   className="btn btn-outline-secondary rounded-pill px-4"
//                   onClick={() => setShowEmployeeModal(false)}
//                 >
//                   Close
//                 </button>
//               </div>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default RecruitmentEntry;



import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const getApiClient = () =>
  axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${localStorage.getItem("authToken")}` },
  });

/* ── tiny helpers ─────────────────────────────────────────────────────────── */
const getListData = (res) => {
  if (Array.isArray(res?.data)) return res.data;
  if (Array.isArray(res?.data?.data)) return res.data.data;
  if (Array.isArray(res?.data?.content)) return res.data.content;
  return [];
};

const getRowKey = (bu, desg) =>
  `${(bu || "").toLowerCase()}__${(desg || "").toLowerCase()}`;

/* ── badge helpers ────────────────────────────────────────────────────────── */
const PlanBadge = ({ n }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    minWidth: 32, padding: "4px 12px", borderRadius: 20,
    background: "#dbeafe", color: "#1d4ed8",
    fontWeight: 700, fontSize: 12, border: "1px solid #bfdbfe",
  }}>{n ?? 0}</span>
);

const ActualBadge = ({ n }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    minWidth: 32, padding: "4px 12px", borderRadius: 20,
    background: "#dcfce7", color: "#166534",
    fontWeight: 700, fontSize: 12, border: "1px solid #bbf7d0",
  }}>{n ?? 0}</span>
);

const VacancyBadge = ({ n }) => (
  <span style={{
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    minWidth: 32, padding: "4px 12px", borderRadius: 20,
    background: "#fee2e2", color: "#991b1b",
    fontWeight: 700, fontSize: 12, border: "1px solid #fca5a5",
  }}>{n ?? 0}</span>
);

/* ── reusable styled select / input ──────────────────────────────────────── */
const FieldBox = ({ label, children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
    <label style={{
      fontSize: 11, fontWeight: 700, color: "#15803d",
      letterSpacing: "0.6px", textTransform: "uppercase",
    }}>{label}</label>
    {children}
  </div>
);

const greenSelect = {
  background: "#f0fdf4",
  border: "1.5px solid #bbf7d0",
  borderRadius: 10,
  padding: "9px 12px",
  fontSize: 13,
  color: "#166534",
  fontWeight: 500,
  outline: "none",
  width: "100%",
  cursor: "pointer",
  appearance: "auto",
};

const greenInput = {
  background: "#f0fdf4",
  border: "1.5px solid #bbf7d0",
  borderRadius: 10,
  padding: "9px 12px",
  fontSize: 13,
  color: "#166534",
  fontWeight: 500,
  outline: "none",
  width: "100%",
};

const readonlyInput = {
  ...greenInput,
  background: "#f8fffe",
  color: "#374151",
  cursor: "default",
};

/* ── focus ring via inline handlers ──────────────────────────────────────── */
const focusOn = (e) => { e.target.style.borderColor = "#16a34a"; e.target.style.boxShadow = "0 0 0 3px rgba(22,163,74,0.12)"; };
const focusOff = (e) => { e.target.style.borderColor = "#bbf7d0"; e.target.style.boxShadow = "none"; };

/* ═══════════════════════════════════════════════════════════════════════════ */
const RecruitmentEntry = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userInfo, setUserInfo] = useState({ empId: "N/A", username: "User" });

  const [division, setDivision] = useState("");
  const [divisions, setDivisions] = useState([]);
  const [brandName, setBrandName] = useState("");
  const [brands, setBrands] = useState([]);
  const [businessUnit, setBusinessUnit] = useState("");
  const [businessUnits, setBusinessUnits] = useState([]);
  const [vacancyReports, setVacancyReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);

  const [selectedMode, setSelectedMode] = useState("vacancy");
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [expandedRows, setExpandedRows] = useState({});
  const [employeeSearch, setEmployeeSearch] = useState("");
  const [employeeList, setEmployeeList] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);

  const [assignedCandidates, setAssignedCandidates] = useState([]);
  const [rowEmployeesMap, setRowEmployeesMap] = useState({});
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [modeDropOpen, setModeDropOpen] = useState(false);

  const [selectedVacancy, setSelectedVacancy] = useState({
    businessUnit: "", department: "", category: "",
    subcategory: "", designation: "",
  });

  const [showCandidateForm, setShowCandidateForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", phone: "", resume: null });

  const apiClient = useMemo(() => getApiClient(), []);

  /* ── clock ── */
  useEffect(() => {
    const t = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  /* ── jwt ── */
  useEffect(() => {
    const token = localStorage.getItem("authToken");
    if (token) {
      try {
        const d = jwtDecode(token);
        setUserInfo({ empId: d.empId || "N/A", username: d.name || "User" });
      } catch {}
    }
  }, []);

  /* ── divisions ── */
  useEffect(() => {
    apiClient.get("/recruitment/division")
      .then(res => setDivisions(res.data?.content?.map(d => d.trim()) || []))
      .catch(() => setDivisions([]));
  }, [apiClient]);

  /* ── brands ── */
  useEffect(() => {
    if (!division) { setBrands([]); setBrandName(""); setBusinessUnits([]); setBusinessUnit(""); setVacancyReports([]); setAssignedCandidates([]); setRowEmployeesMap({}); return; }
    apiClient.get(`/bunit/brand/${encodeURIComponent(division)}`)
      .then(res => { setBrands(res.data?.content || []); setBrandName(""); setBusinessUnits([]); setBusinessUnit(""); setVacancyReports([]); setAssignedCandidates([]); setRowEmployeesMap({}); })
      .catch(() => { setBrands([]); setBrandName(""); setBusinessUnits([]); setBusinessUnit(""); setVacancyReports([]); setAssignedCandidates([]); setRowEmployeesMap({}); });
  }, [division, apiClient]);

  /* ── business units ── */
  useEffect(() => {
    if (!brandName) { setBusinessUnits([]); setBusinessUnit(""); setVacancyReports([]); setAssignedCandidates([]); setRowEmployeesMap({}); return; }
    apiClient.get(`/bunit/businessunits/${encodeURIComponent(brandName)}`)
      .then(res => { setBusinessUnits(res.data?.content || []); setBusinessUnit(""); setVacancyReports([]); setAssignedCandidates([]); setRowEmployeesMap({}); })
      .catch(() => { setBusinessUnits([]); setBusinessUnit(""); setVacancyReports([]); setAssignedCandidates([]); setRowEmployeesMap({}); });
  }, [brandName, apiClient]);

  /* ── vacancy report ── */
  useEffect(() => {
    if (!businessUnit) { setVacancyReports([]); setAssignedCandidates([]); setRowEmployeesMap({}); return; }
    setLoadingReports(true);
    Promise.all([
      apiClient.post("/recruitment/vacancy-report", { Bussinessunit: businessUnit }),
      apiClient.get("/recruitment/assigned-candidates"),
    ]).then(([vacRes, assignRes]) => {
      setVacancyReports(vacRes.data?.data || []);
      setAssignedCandidates(getListData(assignRes));
      setRowEmployeesMap({});
    }).catch(() => { setVacancyReports([]); setAssignedCandidates([]); setRowEmployeesMap({}); })
      .finally(() => setLoadingReports(false));
  }, [businessUnit, apiClient]);

  /* ── employees modal ── */
  useEffect(() => {
    if (!showEmployeeModal) return;
    setLoadingEmployees(true);
    apiClient.get("/recruitment/unassigned-candidates")
      .then(res => setEmployeeList(getListData(res)))
      .catch(() => setEmployeeList([]))
      .finally(() => setLoadingEmployees(false));
  }, [showEmployeeModal, apiClient]);

  const filteredEmployees = employeeList.filter(emp => {
    const s = employeeSearch.toLowerCase();
    return (
      (emp.CandidateName || emp.candidate || emp.name || "").toLowerCase().includes(s) ||
      (emp.ContactNo || emp.Phone || emp.phone || "").toLowerCase().includes(s) ||
      (emp.Email || emp.email || "").toLowerCase().includes(s) ||
      (emp.Location || emp.location || "").toLowerCase().includes(s) ||
      (emp.Designation || emp.designation || "").toLowerCase().includes(s)
    );
  });

  const resetCandidateForm = () => {
    setFormData({ name: "", phone: "", resume: null });
    setSelectedEmployee(null);
  };

  const handleVacancyMode = () => {
    setSelectedMode("vacancy"); setShowCandidateForm(false); resetCandidateForm();
    setSelectedVacancy({ businessUnit: "", department: "", category: "", subcategory: "", designation: "" });
    setModeDropOpen(false);
  };

  const handleCommonVacancyMode = () => {
    setSelectedMode("common"); setShowCandidateForm(true); resetCandidateForm();
    setSelectedVacancy({ businessUnit: "", department: "", category: "", subcategory: "", designation: "" });
    setModeDropOpen(false);
  };

  const handleRowClick = (item) => {
    setSelectedVacancy({
      businessUnit: businessUnit || "",
      department: item.Department || "",
      category: item.Category || "",
      subcategory: item.SubCategory || "",
      designation: item.Designation || "",
    });
    setShowCandidateForm(true);
    resetCandidateForm();
    setTimeout(() => window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" }), 80);
  };

  const handleVacancyFieldChange = (e) => {
    const { name, value } = e.target;
    setSelectedVacancy(prev => ({ ...prev, [name]: value }));
  };

  const handleCandidateChange = (e) => {
    const { name, value, files } = e.target;
    setFormData(prev => ({ ...prev, [name]: files ? files[0] : value }));
  };

  const handleEmployeeSelect = (employee) => {
    setSelectedEmployee(employee);
    setFormData(prev => ({
      ...prev,
      name: employee.CandidateName || employee.Candidate || employee.candidate || employee.name || "",
      phone: employee.ContactNo || employee.Phone || employee.phone || "",
      resume: null,
    }));
    setShowEmployeeModal(false);
  };

  const fetchRowEmployees = async (bu, desg) => {
    if (!bu || !desg) return;
    const rowKey = getRowKey(bu, desg);
    try {
      const res = await apiClient.get("/recruitment/candidates/filter", { params: { businessUnit: bu, designation: desg } });
      setRowEmployeesMap(prev => ({ ...prev, [rowKey]: getListData(res) }));
    } catch {
      setRowEmployeesMap(prev => ({ ...prev, [rowKey]: [] }));
    }
  };

  const toggleRowExpand = async (index, item) => {
    const next = !expandedRows[index];
    setExpandedRows(prev => ({ ...prev, [index]: next }));
    if (next) await fetchRowEmployees(businessUnit, item.Designation || "");
  };

  const getEmployeesByDesignation = (designation) => {
    const rowKey = getRowKey(businessUnit, designation);
    if (rowEmployeesMap[rowKey]) return rowEmployeesMap[rowKey];
    return assignedCandidates.filter(emp =>
      (emp.BusinessUnit || emp.businessUnit || "").toLowerCase() === (businessUnit || "").toLowerCase() &&
      (emp.Designation || emp.designation || "").toLowerCase() === (designation || "").toLowerCase()
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) { alert("Please fill all required fields."); return; }
    if (!/^\d{10}$/.test(formData.phone)) { alert("Please enter a valid 10-digit phone number."); return; }

    try {
      if (selectedEmployee) {
        const res = await apiClient.put("/recruitment/candidate/vacancy", {
          name: formData.name, phone: formData.phone,
          businessUnit: selectedVacancy.businessUnit, designation: selectedVacancy.designation,
        });
        if (res.data?.success) {
          alert("Candidate assigned successfully!");
          resetCandidateForm(); setShowCandidateForm(false);
          const [aRes, uRes] = await Promise.all([
            apiClient.get("/recruitment/assigned-candidates"),
            apiClient.get("/recruitment/unassigned-candidates"),
          ]);
          setAssignedCandidates(getListData(aRes));
          setEmployeeList(getListData(uRes));
          setRowEmployeesMap({});
          if (selectedMode === "common") setSelectedVacancy({ businessUnit: "", department: "", category: "", subcategory: "", designation: "" });
        } else alert(res.data?.message || "Failed to assign candidate!");
        return;
      }

      if (!formData.resume) { alert("Please upload resume."); return; }
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("phone", formData.phone);
      payload.append("resume", formData.resume);
      payload.append("empId", userInfo.empId);
      payload.append("username", userInfo.username);
      payload.append("vacancyData", JSON.stringify(selectedVacancy));
      payload.append("entryType", selectedMode);

      const res = await apiClient.post("/recruitment/save", payload, { headers: { "Content-Type": "multipart/form-data" } });
      if (res.data?.success) {
        alert("Recruitment entry saved successfully!");
        resetCandidateForm(); setShowCandidateForm(false);
        const aRes = await apiClient.get("/recruitment/assigned-candidates");
        setAssignedCandidates(getListData(aRes));
        setRowEmployeesMap({});
        if (selectedMode === "common") setSelectedVacancy({ businessUnit: "", department: "", category: "", subcategory: "", designation: "" });
      } else alert(res.data?.message || "Failed to save entry!");
    } catch (error) {
      alert(error?.response?.data?.message || "Error while saving recruitment entry!");
    }
  };

  /* ── render ── */
  return (
    <div style={{
      backgroundColor: "#f0fdf4",
      minHeight: "100vh",
      fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    }}>

      {/* ── Hero Banner ── */}
      <div style={{
        background: "linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)",
        padding: "28px 32px 80px 32px",
        position: "relative",
        overflow: "hidden",
      }}>
        {/* decorative blobs */}
        {[
          { top: "-50px", right: "-50px", w: 220, h: 220, o: 0.04 },
          { bottom: "-70px", left: "25%", w: 300, h: 300, o: 0.03 },
          { top: "20px", left: "55%", w: 120, h: 120, o: 0.025 },
        ].map((b, i) => (
          <div key={i} style={{
            position: "absolute", borderRadius: "50%",
            background: `rgba(255,255,255,${b.o})`, pointerEvents: "none",
            width: b.w, height: b.h, top: b.top, right: b.right, bottom: b.bottom, left: b.left,
          }} />
        ))}

        <div style={{ position: "relative", zIndex: 1, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
          {/* left */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 13,
                background: "rgba(255,255,255,0.12)",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 22, border: "1px solid rgba(255,255,255,0.18)", flexShrink: 0,
              }}>📋</div>
              <div>
                <h2 style={{ color: "#fff", fontWeight: 700, fontSize: 22, margin: 0, letterSpacing: "-0.3px" }}>
                  Recruitment Entry
                </h2>
                <p style={{ color: "rgba(255,255,255,0.55)", fontSize: 12, margin: 0, marginTop: 2 }}>
                  Manage vacancies and assign candidates
                </p>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 6 }}>
              <Link to="/main" style={{ color: "rgba(255,255,255,0.65)", textDecoration: "none", fontSize: 13 }}
                onMouseEnter={e => e.target.style.color = "#fff"}
                onMouseLeave={e => e.target.style.color = "rgba(255,255,255,0.65)"}>Home</Link>
              <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 13 }}>›</span>
              <span style={{ color: "rgba(255,255,255,0.9)", fontSize: 13, fontWeight: 500 }}>Recruitment Entry</span>
            </div>
          </div>

          {/* right: info chips */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
            {[
              { icon: "🕐", label: "Current Time", value: currentTime.toLocaleTimeString() },
              { icon: "👤", label: "Logged In", value: `${userInfo.empId} · ${userInfo.username}` },
            ].map(chip => (
              <div key={chip.label} style={{
                background: "rgba(255,255,255,0.1)", backdropFilter: "blur(8px)",
                border: "1px solid rgba(255,255,255,0.15)", borderRadius: 14,
                padding: "10px 18px",
              }}>
                <div style={{ fontSize: 11, color: "rgba(255,255,255,0.55)", textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 2 }}>
                  {chip.icon} {chip.label}
                </div>
                <div style={{ fontSize: 13, color: "#fff", fontWeight: 600 }}>{chip.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main Content ── */}
      <div style={{ padding: "0 28px 40px 28px", marginTop: -48, position: "relative", zIndex: 2 }}>

        {/* ── Mode Selector Card ── */}
        <div style={{
          background: "#fff", borderRadius: 20,
          boxShadow: "0 4px 32px rgba(6,78,59,0.12), 0 1px 4px rgba(22,163,74,0.08)",
          overflow: "visible", marginBottom: 20,
        }}>
          <div style={{
            background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
            padding: "16px 24px",
            display: "flex", justifyContent: "space-between", alignItems: "center",
            flexWrap: "wrap", gap: 12, borderRadius: "20px 20px 0 0",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{
                width: 34, height: 34, borderRadius: 10,
                background: "rgba(255,255,255,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
              }}>🗂️</div>
              <div>
                <h5 style={{ color: "#fff", fontWeight: 700, fontSize: 15, margin: 0 }}>Vacancy Filter</h5>
                <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 11.5, margin: 0 }}>Select division → brand → business unit</p>
              </div>
            </div>

            {/* Mode Dropdown */}
            <div style={{ position: "relative" }}>
              <button
                type="button"
                onClick={() => setModeDropOpen(prev => !prev)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 8,
                  background: "#fff", color: "#15803d",
                  border: "none", borderRadius: 12,
                  padding: "9px 20px", fontWeight: 700, fontSize: 13.5,
                  cursor: "pointer", boxShadow: "0 4px 16px rgba(0,0,0,0.15)",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.2)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.15)"}
              >
                {selectedMode === "common" ? "📋 Common Vacancy" : "📊 Vacancy"}
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
                  style={{ transition: "transform 0.2s", transform: modeDropOpen ? "rotate(180deg)" : "rotate(0deg)" }}>
                  <path d="M2 4L6 8L10 4" stroke="#15803d" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {modeDropOpen && (
                <div style={{
                  position: "absolute", top: "calc(100% + 6px)", right: 0, zIndex: 9999,
                  background: "#fff", borderRadius: 14,
                  boxShadow: "0 8px 32px rgba(6,78,59,0.16), 0 2px 8px rgba(0,0,0,0.08)",
                  border: "1px solid #d1fae5", minWidth: 220, overflow: "hidden",
                  animation: "re-dropin 0.15s ease",
                }}>
                  <div style={{ padding: "8px 14px 6px", background: "linear-gradient(90deg, #f0fdf4, #dcfce7)", borderBottom: "1px solid #bbf7d0" }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: "#15803d", letterSpacing: "0.8px", textTransform: "uppercase" }}>Select Mode</span>
                  </div>
                  <div style={{ padding: 6 }}>
                    {[
                      { label: "📊 Vacancy", onClick: handleVacancyMode },
                      { label: "📋 Common Vacancy / Manual Enter", onClick: handleCommonVacancyMode },
                    ].map(item => (
                      <button key={item.label} type="button" onClick={item.onClick}
                        style={{
                          width: "100%", textAlign: "left", padding: "9px 12px",
                          border: "none", background: "transparent",
                          borderRadius: 8, fontSize: 13, fontWeight: 600,
                          color: "#065f46", cursor: "pointer", transition: "background 0.15s",
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f0fdf4"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                        {item.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── Vacancy Filter Card ── */}
        {selectedMode === "vacancy" && (
          <div style={{
            background: "#fff", borderRadius: 20,
            boxShadow: "0 4px 3px rgba(6,78,59,0.12), 0 1px 4px rgba(22,163,74,0.08)",
            overflow: "hidden", marginBottom: 20,
          }}>
            {/* <div style={{
              background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
              padding: "14px 24px",
              display: "flex", alignItems: "center", gap: 10,
            }}>
              <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>🔍</div>
              <div>
                <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 14, margin: 0 }}>Vacancy Filter</h6>
                <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, margin: 0 }}>Select division → brand → business unit</p>
              </div>
            </div> */}

            <div style={{ padding: "20px 24px", background: "#ffffff" }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16 }}>
                <FieldBox label="Division">
                  <select value={division} onChange={e => setDivision(e.target.value)}
                    style={greenSelect} onFocus={focusOn} onBlur={focusOff}>
                    <option value="">Select Division</option>
                    {divisions.map((d, i) => <option key={i} value={d}>{d}</option>)}
                  </select>
                </FieldBox>

                <FieldBox label="Brand Name">
                  <select value={brandName} onChange={e => setBrandName(e.target.value)}
                    style={{ ...greenSelect, opacity: brands.length ? 1 : 0.5, cursor: brands.length ? "pointer" : "not-allowed" }}
                    disabled={!brands.length} onFocus={focusOn} onBlur={focusOff}>
                    <option value="">Select Brand</option>
                    {brands.map((b, i) => <option key={i} value={b}>{b}</option>)}
                  </select>
                </FieldBox>

                <FieldBox label="Business Unit">
                  <select value={businessUnit} onChange={e => setBusinessUnit(e.target.value)}
                    style={{ ...greenSelect, opacity: businessUnits.length ? 1 : 0.5, cursor: businessUnits.length ? "pointer" : "not-allowed" }}
                    disabled={!businessUnits.length} onFocus={focusOn} onBlur={focusOff}>
                    <option value="">Select Business Unit</option>
                    {businessUnits.map((u, i) => <option key={i} value={u}>{u}</option>)}
                  </select>
                </FieldBox>
              </div>
            </div>
          </div>
        )}

        {/* ── Vacancy Table Card ── */}
        {selectedMode === "vacancy" && (
          <div style={{
            background: "#fff", borderRadius: 20,
            boxShadow: "0 4px 32px rgba(6,78,59,0.12), 0 1px 4px rgba(22,163,74,0.08)",
            overflow: "hidden", marginBottom: 20,
          }}>
            {/* table header */}
            <div style={{
              background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
              padding: "14px 24px",
              display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>📊</div>
                <div>
                  <h6 style={{ color: "#fff", fontWeight: 700, fontSize: 14, margin: 0 }}>Vacancy Report Table</h6>
                  <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, margin: 0 }}>Click a row to open candidate entry</p>
                </div>
              </div>
              <span style={{
                background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.22)",
                borderRadius: 20, padding: "4px 16px",
                fontSize: 12, fontWeight: 700, color: "#fff",
              }}>{vacancyReports.length} record(s)</span>
            </div>

            {loadingReports ? (
              <div style={{ textAlign: "center", padding: "60px 20px" }}>
                <div style={{
                  width: 36, height: 36, border: "3px solid #dcfce7", borderTopColor: "#16a34a",
                  borderRadius: "50%", animation: "re-spin 0.8s linear infinite",
                  margin: "0 auto 12px",
                }} />
                <div style={{ color: "#9ca3af", fontSize: 14, fontWeight: 500 }}>Loading Vacancy Report...</div>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                  <thead>
                    <tr style={{ background: "#f0fdf4", borderBottom: "2px solid #bbf7d0" }}>
                      {["", "Brand", "Department", "Category", "SubCategory", "Designation", "Plan", "Actual", "Vacancy"].map((h, i) => (
                        <th key={i} style={{
                          padding: "13px 16px",
                          textAlign: i >= 6 ? "center" : i === 0 ? "center" : "left",
                          fontSize: 11, fontWeight: 700, color: "#15803d",
                          letterSpacing: "0.7px", textTransform: "uppercase", whiteSpace: "nowrap",
                        }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {vacancyReports.length > 0 ? vacancyReports.map((item, index) => {
                      const isExpanded = expandedRows[index];
                      const matchingEmployees = getEmployeesByDesignation(item.Designation);
                      return (
                        <React.Fragment key={index}>
                          <tr
                            onClick={() => handleRowClick(item)}
                            style={{
                              borderBottom: "1px solid #dcfce7",
                              background: index % 2 === 0 ? "#fff" : "#f0fdf4",
                              cursor: "pointer", transition: "background 0.15s",
                            }}
                            onMouseEnter={e => e.currentTarget.style.background = "#dcfce7"}
                            onMouseLeave={e => e.currentTarget.style.background = index % 2 === 0 ? "#fff" : "#f0fdf4"}
                          >
                            {/* expand toggle */}
                            <td style={{ padding: "12px 16px", textAlign: "center" }}
                              onClick={e => { e.stopPropagation(); toggleRowExpand(index, item); }}>
                              <button type="button" style={{
                                width: 30, height: 30, borderRadius: 8,
                                background: isExpanded ? "linear-gradient(135deg, #16a34a, #15803d)" : "#f0fdf4",
                                border: "1.5px solid #bbf7d0",
                                color: isExpanded ? "#fff" : "#16a34a",
                                fontSize: 11, cursor: "pointer",
                                display: "inline-flex", alignItems: "center", justifyContent: "center",
                                transition: "all 0.2s",
                              }}>
                                {isExpanded ? "▲" : "▼"}
                              </button>
                            </td>
                            <td style={{ padding: "12px 16px", color: "#374151" }}>{item.BrandName || "-"}</td>
                            <td style={{ padding: "12px 16px", color: "#374151" }}>{item.Department || "-"}</td>
                            <td style={{ padding: "12px 16px", color: "#374151" }}>{item.Category || "-"}</td>
                            <td style={{ padding: "12px 16px", color: "#374151" }}>{item.SubCategory || "-"}</td>
                            <td style={{ padding: "12px 16px", fontWeight: 700, color: "#111827" }}>{item.Designation || "-"}</td>
                            <td style={{ padding: "12px 16px", textAlign: "center" }}><PlanBadge n={item.TotalPlan} /></td>
                            <td style={{ padding: "12px 16px", textAlign: "center" }}><ActualBadge n={item.Actual} /></td>
                            <td style={{ padding: "12px 16px", textAlign: "center" }}><VacancyBadge n={item.Vacancy} /></td>
                          </tr>

                          {/* expanded sub-table */}
                          {isExpanded && (
                            <tr>
                              <td colSpan={9} style={{ padding: 0 }}>
                                <div style={{ background: "#f0fdf4", borderBottom: "2px solid #bbf7d0", padding: "16px 24px" }}>
                                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
                                    <div style={{ fontWeight: 700, color: "#065f46", fontSize: 13 }}>
                                      👥 Employee Details — {item.Designation || "-"}
                                    </div>
                                    <span style={{
                                      background: "#dcfce7", color: "#166534",
                                      borderRadius: 20, padding: "3px 14px",
                                      fontSize: 12, fontWeight: 700, border: "1px solid #bbf7d0",
                                    }}>{matchingEmployees.length} employee(s)</span>
                                  </div>

                                  {matchingEmployees.length > 0 ? (
                                    <div style={{ overflowX: "auto", borderRadius: 12, border: "1px solid #bbf7d0", overflow: "hidden" }}>
                                      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
                                        <thead>
                                          <tr style={{ background: "#dcfce7" }}>
                                            {["Candidate", "Phone", "Email", "Location", "Designation", "Resume"].map(h => (
                                              <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontWeight: 700, color: "#065f46", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.5px", borderBottom: "1px solid #bbf7d0" }}>{h}</th>
                                            ))}
                                          </tr>
                                        </thead>
                                        <tbody>
                                          {matchingEmployees.map((emp, ei) => (
                                            <tr key={ei} style={{ background: ei % 2 === 0 ? "#fff" : "#f0fdf4", borderBottom: "1px solid #dcfce7" }}>
                                              <td style={{ padding: "10px 14px", fontWeight: 600, color: "#111827" }}>{emp.CandidateName || emp.Candidate || emp.candidate || emp.name || "-"}</td>
                                              <td style={{ padding: "10px 14px", color: "#4b5563" }}>{emp.ContactNo || emp.Phone || emp.phone || "-"}</td>
                                              <td style={{ padding: "10px 14px", color: "#4b5563" }}>{emp.Email || emp.email || "-"}</td>
                                              <td style={{ padding: "10px 14px", color: "#4b5563" }}>{emp.Location || emp.location || "-"}</td>
                                              <td style={{ padding: "10px 14px", color: "#4b5563" }}>{emp.Designation || emp.designation || "-"}</td>
                                              <td style={{ padding: "10px 14px" }}>
                                                {emp.Resume ? (
                                                  <a href={emp.Resume} target="_blank" rel="noreferrer" style={{
                                                    display: "inline-flex", alignItems: "center", gap: 4,
                                                    padding: "4px 12px", borderRadius: 8,
                                                    background: "linear-gradient(135deg, #16a34a, #15803d)",
                                                    color: "#fff", textDecoration: "none",
                                                    fontSize: 11, fontWeight: 700,
                                                  }}>📄 View</a>
                                                ) : <span style={{ color: "#9ca3af", fontSize: 12 }}>-</span>}
                                              </td>
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  ) : (
                                    <div style={{ color: "#9ca3af", fontSize: 13, padding: "12px 0" }}>No employees available for this designation.</div>
                                  )}
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    }) : (
                      <tr>
                        <td colSpan={9} style={{ textAlign: "center", padding: "64px 20px" }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                            <div style={{
                              width: 64, height: 64, borderRadius: 18,
                              background: "linear-gradient(135deg, #ecfdf5, #d1fae5)",
                              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28,
                            }}>📊</div>
                            <div style={{ fontWeight: 700, color: "#111827", fontSize: 15 }}>No data found</div>
                            <div style={{ color: "#9ca3af", fontSize: 13 }}>Select a business unit to load vacancy data.</div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {/* footer */}
            {vacancyReports.length > 0 && (
              <div style={{
                padding: "12px 24px", borderTop: "1px solid #bbf7d0",
                background: "#f0fdf4",
                display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8,
              }}>
                <span style={{ fontSize: 12.5, color: "#6b7280" }}>
                  <strong style={{ color: "#111827" }}>{vacancyReports.length}</strong> vacancy record(s) loaded
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#9ca3af" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80" }} />
                  Data loaded successfully
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Candidate Entry Form Card ── */}
        {showCandidateForm && (
          <div style={{
            background: "#fff", borderRadius: 20,
            boxShadow: "0 4px 32px rgba(6,78,59,0.12), 0 1px 4px rgba(22,163,74,0.08)",
            overflow: "hidden",
          }}>
            {/* form header */}
            <div style={{
              background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
              padding: "16px 24px",
              display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                  {selectedMode === "common" ? "✍️" : "👤"}
                </div>
                <div>
                  <h5 style={{ color: "#fff", fontWeight: 700, fontSize: 15, margin: 0 }}>
                    {selectedMode === "common" ? "Common Vacancy — Manual Entry" : "Selected Vacancy — Candidate Entry"}
                  </h5>
                  <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 11.5, margin: 0 }}>Fill in candidate details below</p>
                </div>
              </div>

              <button type="button"
                onClick={() => setShowEmployeeModal(true)}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 7,
                  background: "#fff", color: "#15803d",
                  border: "none", borderRadius: 12,
                  padding: "9px 20px", fontWeight: 700, fontSize: 13,
                  cursor: "pointer", boxShadow: "0 4px 14px rgba(0,0,0,0.12)",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = "0 6px 18px rgba(0,0,0,0.18)"}
                onMouseLeave={e => e.currentTarget.style.boxShadow = "0 4px 14px rgba(0,0,0,0.12)"}
              >
                ➕ Add Employee
              </button>
            </div>

            <div style={{ padding: "24px" }}>
              {/* position details */}
              <div style={{
                background: "#f0fdf4", border: "1.5px solid #bbf7d0",
                borderRadius: 16, padding: "20px 20px 8px", marginBottom: 24,
              }}>
                <div style={{ fontWeight: 700, color: "#15803d", fontSize: 12, letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 16, display: "flex", alignItems: "center", gap: 7 }}>
                  🏢 Position Details
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14, marginBottom: 12 }}>
                  {[
                    { label: "Business Unit", name: "businessUnit" },
                    { label: "Department", name: "department" },
                    { label: "Category", name: "category" },
                    { label: "Subcategory", name: "subcategory" },
                    { label: "Designation", name: "designation" },
                  ].map(f => (
                    <FieldBox key={f.name} label={f.label}>
                      <input type="text" name={f.name}
                        value={selectedVacancy[f.name]}
                        onChange={handleVacancyFieldChange}
                        readOnly={selectedMode === "vacancy"}
                        placeholder={`Enter ${f.label.toLowerCase()}`}
                        style={selectedMode === "vacancy" ? readonlyInput : greenInput}
                        onFocus={selectedMode !== "vacancy" ? focusOn : undefined}
                        onBlur={selectedMode !== "vacancy" ? focusOff : undefined}
                      />
                    </FieldBox>
                  ))}
                </div>
              </div>

              {/* candidate form */}
              <form onSubmit={handleSubmit}>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 20 }}>
                  <FieldBox label="Candidate Name *">
                    <input type="text" name="name" value={formData.name}
                      onChange={handleCandidateChange}
                      placeholder="Enter candidate name" required
                      style={greenInput} onFocus={focusOn} onBlur={focusOff}
                    />
                  </FieldBox>

                  <FieldBox label="Phone Number *">
                    <input type="text" name="phone" value={formData.phone}
                      onChange={handleCandidateChange}
                      placeholder="10-digit number" required
                      style={greenInput} onFocus={focusOn} onBlur={focusOff}
                    />
                  </FieldBox>

                  <FieldBox label={`Resume Upload${!selectedEmployee ? " *" : ""}`}>
                    <input type="file" name="resume"
                      onChange={handleCandidateChange}
                      required={!selectedEmployee}
                      style={{ ...greenInput, padding: "7px 12px", cursor: "pointer" }}
                    />
                  </FieldBox>
                </div>

                {selectedEmployee && (
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 8,
                    background: "#dcfce7", border: "1.5px solid #bbf7d0",
                    borderRadius: 10, padding: "8px 16px", marginBottom: 20,
                    fontSize: 13, color: "#065f46", fontWeight: 600,
                  }}>
                    ✅ Pre-filled from existing employee — resume upload optional
                  </div>
                )}

                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", flexWrap: "wrap" }}>
                  <button type="button"
                    onClick={() => setShowCandidateForm(false)}
                    style={{
                      padding: "9px 24px", borderRadius: 10,
                      border: "1.5px solid #bbf7d0",
                      background: "#f0fdf4", color: "#166534",
                      fontWeight: 600, fontSize: 13, cursor: "pointer",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#dcfce7"; e.currentTarget.style.borderColor = "#16a34a"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "#f0fdf4"; e.currentTarget.style.borderColor = "#bbf7d0"; }}>
                    Cancel
                  </button>

                  <button type="submit"
                    style={{
                      padding: "9px 28px", borderRadius: 10,
                      background: "linear-gradient(135deg, #16a34a, #15803d)",
                      border: "none", color: "#fff",
                      fontWeight: 700, fontSize: 13, cursor: "pointer",
                      boxShadow: "0 2px 10px rgba(22,163,74,0.35)",
                      transition: "box-shadow 0.2s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 16px rgba(22,163,74,0.5)"}
                    onMouseLeave={e => e.currentTarget.style.boxShadow = "0 2px 10px rgba(22,163,74,0.35)"}>
                    💾 Save Entry
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* ── Employee Modal ── */}
      {showEmployeeModal && (
        <div style={{
          position: "fixed", inset: 0,
          background: "rgba(6,78,59,0.45)", backdropFilter: "blur(3px)",
          zIndex: 1050, display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
        }}>
          <div style={{
            background: "#fff", borderRadius: 20, width: "100%", maxWidth: 900,
            maxHeight: "90vh", display: "flex", flexDirection: "column",
            boxShadow: "0 20px 60px rgba(6,78,59,0.3)", overflow: "hidden",
            animation: "re-fadeup 0.25s ease",
          }}>
            {/* modal header */}
            <div style={{
              background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
              padding: "16px 24px",
              display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexShrink: 0,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 34, height: 34, borderRadius: 10, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>👥</div>
                <div>
                  <h5 style={{ color: "#fff", fontWeight: 700, fontSize: 15, margin: 0 }}>Employee List</h5>
                  <p style={{ color: "rgba(255,255,255,0.6)", fontSize: 11.5, margin: 0 }}>Select a candidate to pre-fill the form</p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                {/* search */}
                <div style={{
                  display: "flex", alignItems: "center", gap: 8,
                  background: "rgba(255,255,255,0.12)", backdropFilter: "blur(4px)",
                  border: "1px solid rgba(255,255,255,0.2)", borderRadius: 12,
                  padding: "8px 14px", minWidth: 240,
                }}>
                  <span style={{ fontSize: 13, opacity: 0.75 }}>🔍</span>
                  <input type="text" placeholder="Search employee..."
                    value={employeeSearch}
                    onChange={e => setEmployeeSearch(e.target.value)}
                    style={{ background: "transparent", border: "none", outline: "none", color: "#fff", fontSize: 12.5, width: "100%" }}
                  />
                  {employeeSearch && (
                    <button onClick={() => setEmployeeSearch("")}
                      style={{ background: "rgba(255,255,255,0.2)", border: "none", borderRadius: "50%", width: 20, height: 20, color: "#fff", fontSize: 11, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, padding: 0 }}>✕</button>
                  )}
                </div>

                {/* close */}
                <button type="button" onClick={() => setShowEmployeeModal(false)}
                  style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.2)", borderRadius: 8, color: "#fff", width: 32, height: 32, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0, fontSize: 13 }}>
                  ✕
                </button>
              </div>
            </div>

            {/* modal body */}
            <div style={{ overflowY: "auto", flex: 1 }}>
              {loadingEmployees ? (
                <div style={{ textAlign: "center", padding: "60px 20px" }}>
                  <div style={{
                    width: 36, height: 36, border: "3px solid #dcfce7", borderTopColor: "#16a34a",
                    borderRadius: "50%", animation: "re-spin 0.8s linear infinite",
                    margin: "0 auto 12px",
                  }} />
                  <div style={{ color: "#9ca3af", fontSize: 14 }}>Loading employee list...</div>
                </div>
              ) : (
                <div style={{ overflowX: "auto" }}>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                    <thead style={{ position: "sticky", top: 0, zIndex: 1 }}>
                      <tr style={{ background: "#f0fdf4", borderBottom: "2px solid #bbf7d0" }}>
                        {["Candidate", "Phone", "Email", "Location", "Designation", "Resume", "Action"].map(h => (
                          <th key={h} style={{
                            padding: "12px 16px", textAlign: h === "Action" ? "center" : "left",
                            fontSize: 11, fontWeight: 700, color: "#15803d",
                            letterSpacing: "0.7px", textTransform: "uppercase", whiteSpace: "nowrap",
                          }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filteredEmployees.length > 0 ? filteredEmployees.map((emp, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #dcfce7", background: i % 2 === 0 ? "#fff" : "#f0fdf4", transition: "background 0.15s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#dcfce7"}
                          onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? "#fff" : "#f0fdf4"}>
                          <td style={{ padding: "12px 16px", fontWeight: 600, color: "#111827" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <div style={{
                                width: 32, height: 32, borderRadius: 9,
                                background: "linear-gradient(135deg, #16a34a, #15803d)",
                                display: "flex", alignItems: "center", justifyContent: "center",
                                color: "#fff", fontSize: 12, fontWeight: 700, flexShrink: 0,
                              }}>
                                {(emp.CandidateName || emp.candidate || emp.name || "?").charAt(0).toUpperCase()}
                              </div>
                              {emp.CandidateName || emp.candidate || emp.name || "-"}
                            </div>
                          </td>
                          <td style={{ padding: "12px 16px", color: "#4b5563" }}>{emp.ContactNo || emp.Phone || emp.phone || "-"}</td>
                          <td style={{ padding: "12px 16px", color: "#4b5563" }}>{emp.Email || emp.email || "-"}</td>
                          <td style={{ padding: "12px 16px", color: "#4b5563" }}>{emp.Location || emp.location || "-"}</td>
                          <td style={{ padding: "12px 16px" }}>
                            <span style={{ background: "#dcfce7", color: "#065f46", fontWeight: 600, fontSize: 12, padding: "3px 12px", borderRadius: 20, border: "1px solid #bbf7d0", whiteSpace: "nowrap" }}>
                              {emp.Designation || emp.designation || "-"}
                            </span>
                          </td>
                          <td style={{ padding: "12px 16px" }}>
                            {emp.Resume ? (
                              <a href={emp.Resume} target="_blank" rel="noreferrer" style={{
                                display: "inline-flex", alignItems: "center", gap: 4,
                                padding: "4px 12px", borderRadius: 8,
                                background: "linear-gradient(135deg, #16a34a, #15803d)",
                                color: "#fff", textDecoration: "none",
                                fontSize: 11, fontWeight: 700,
                              }}>📄 View</a>
                            ) : <span style={{ color: "#9ca3af", fontSize: 12 }}>-</span>}
                          </td>
                          <td style={{ padding: "12px 16px", textAlign: "center" }}>
                            <button type="button" onClick={() => handleEmployeeSelect(emp)}
                              style={{
                                padding: "7px 18px", borderRadius: 9,
                                background: "linear-gradient(135deg, #16a34a, #15803d)",
                                border: "none", color: "#fff",
                                fontWeight: 700, fontSize: 12, cursor: "pointer",
                                boxShadow: "0 2px 8px rgba(22,163,74,0.3)",
                                transition: "all 0.2s",
                              }}
                              onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 12px rgba(22,163,74,0.45)"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                              onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 2px 8px rgba(22,163,74,0.3)"; e.currentTarget.style.transform = "translateY(0)"; }}>
                              ✓ Select
                            </button>
                          </td>
                        </tr>
                      )) : (
                        <tr>
                          <td colSpan={7} style={{ textAlign: "center", padding: "48px 20px" }}>
                            <div style={{ color: "#9ca3af", fontSize: 13 }}>No employees found</div>
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* modal footer */}
            <div style={{
              padding: "12px 24px", borderTop: "1px solid #bbf7d0",
              background: "#f0fdf4", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, flexWrap: "wrap",
            }}>
              <span style={{ fontSize: 12.5, color: "#6b7280" }}>
                Showing <strong style={{ color: "#111827" }}>{filteredEmployees.length}</strong> of <strong style={{ color: "#111827" }}>{employeeList.length}</strong> employees
              </span>
              <button type="button" onClick={() => setShowEmployeeModal(false)}
                style={{
                  padding: "8px 22px", borderRadius: 9,
                  border: "1.5px solid #bbf7d0", background: "#f0fdf4",
                  color: "#166534", fontWeight: 600, fontSize: 13, cursor: "pointer",
                }}
                onMouseEnter={e => { e.currentTarget.style.background = "#dcfce7"; e.currentTarget.style.borderColor = "#16a34a"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "#f0fdf4"; e.currentTarget.style.borderColor = "#bbf7d0"; }}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes re-spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes re-fadeup {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes re-dropin {
          from { opacity: 0; transform: translateY(-6px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (max-width: 768px) {
          div[style*="padding: 0 28px"] {
            padding: 0 12px 28px 12px !important;
          }
        }
      `}</style>
    </div>
  );
};

export default RecruitmentEntry;