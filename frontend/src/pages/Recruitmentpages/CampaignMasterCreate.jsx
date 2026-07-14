// import React, { useState, useMemo, useEffect } from "react";
// import { Link } from "react-router-dom";
// import axios from "axios";
// import { toast } from "react-toastify";
// import { jwtDecode } from "jwt-decode";

// const getApiClient = () => {
//   const token = localStorage.getItem("token");

//   return axios.create({
//     baseURL: import.meta.env.VITE_API_BASE_URL,
//     headers: {
//       Authorization: `Bearer ${token}`,
//     },
//   });
// };

// const CampaignMasterCreate = () => {
//   const api = useMemo(() => getApiClient(), []);
//   const [currentTime, setCurrentTime] = useState(new Date());

//   const [userInfo, setUserInfo] = useState({
//     empId: "N/A",
//     username: "User",
//   });

//   const [saving, setSaving] = useState(false);
//   const [loadingList, setLoadingList] = useState(false);
//   const [campaignList, setCampaignList] = useState([]);
//   const [searchText, setSearchText] = useState("");

//   const [formData, setFormData] = useState({
//     campaignName: "",
//     createdBy: "",
//     createdDate: new Date().toISOString().split("T")[0],
//     isActive: true,
//   });

//   const handleChange = (e) => {
//     const { name, value, type, checked } = e.target;

//     setFormData((prev) => ({
//       ...prev,
//       [name]: type === "checkbox" ? checked : value,
//     }));
//   };

//   useEffect(() => {
//     const timer = setInterval(() => setCurrentTime(new Date()), 1000);
//     return () => clearInterval(timer);
//   }, []);

//   useEffect(() => {
//     const token =
//       localStorage.getItem("token") || localStorage.getItem("authToken");

//     if (token) {
//       try {
//         const decoded = jwtDecode(token);

//         const empId = decoded.empId || decoded.EmpId || "N/A";
//         const username =
//           decoded.name || decoded.username || decoded.UserName || "User";

//         setUserInfo({
//           empId,
//           username,
//         });

//         setFormData((prev) => ({
//           ...prev,
//           createdBy: empId,
//         }));
//       } catch (error) {
//         console.error("Token decode error:", error);
//       }
//     }
//   }, []);

//   const normalizeCampaign = (item) => ({
//     campaignId: item.CampaignId || item.campaignId || "",
//     campaignName: item.CampaignName || item.campaignName || "",
//     createdBy: item.CreatedBy || item.createdBy || "-",
//     createdDate: item.CreatedDate || item.createdDate || "-",
//     isActive:
//       item.IsActive === true ||
//       item.IsActive === 1 ||
//       item.IsActive === "1" ||
//       item.isActive === true,
//   });

//   const fetchCampaignList = async () => {
//     try {
//       setLoadingList(true);

//       const response = await api.get("/campaign/getCampaignList");

//       const rows =
//         response?.data?.content ||
//         response?.data?.data ||
//         response?.data?.campaigns ||
//         [];

//       setCampaignList(Array.isArray(rows) ? rows.map(normalizeCampaign) : []);
//     } catch (error) {
//       console.error("Error fetching campaign list:", error);
//       toast.error(
//         error?.response?.data?.message || "Failed to fetch campaign list"
//       );
//     } finally {
//       setLoadingList(false);
//     }
//   };

//   useEffect(() => {
//     fetchCampaignList();
//   }, []);

//   const handleClear = () => {
//     setFormData({
//       campaignName: "",
//       createdBy: userInfo.empId !== "N/A" ? userInfo.empId : "",
//       createdDate: new Date().toISOString().split("T")[0],
//       isActive: true,
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     if (!formData.campaignName.trim()) {
//       toast.warning("Campaign Name is required");
//       return;
//     }

//     const payload = {
//       CampaignName: formData.campaignName,
//       CreatedBy: formData.createdBy || userInfo.empId,
//     };

//     try {
//       setSaving(true);

//       await api.post("/campaign/createCampaign", payload);

//       toast.success("Campaign created successfully");
//       handleClear();
//       fetchCampaignList();
//     } catch (error) {
//       console.error("Error creating campaign:", error);
//       toast.error(
//         error?.response?.data?.message || "Failed to create campaign"
//       );
//     } finally {
//       setSaving(false);
//     }
//   };

//   const filteredCampaignList = useMemo(() => {
//     const text = searchText.toLowerCase().trim();

//     if (!text) return campaignList;

//     return campaignList.filter((item) =>
//       [
//         item.campaignId,
//         item.campaignName,
//         item.createdBy,
//         item.createdDate,
//         item.isActive ? "active" : "inactive",
//       ]
//         .join(" ")
//         .toLowerCase()
//         .includes(text)
//     );
//   }, [campaignList, searchText]);

//   return (
//     <div
//       className="container-fluid py-4 px-3 px-md-4"
//       style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}
//     >
//       <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
//         <div>
//           <h2 className="fw-bold mb-1" style={{ color: "#0f172a" }}>
//             Campaign Master
//           </h2>
//           <ol className="breadcrumb mb-0">
//             <li className="breadcrumb-item">
//               <Link to="/main" className="text-decoration-none">
//                 Home
//               </Link>
//             </li>
//             <li className="breadcrumb-item active">Campaign Master Create</li>
//           </ol>
//         </div>

//         <div className="d-flex flex-wrap gap-2">
//           <div
//             className="bg-white border shadow-sm rounded-4 px-3 py-2"
//             style={{ minWidth: "180px" }}
//           >
//             <div className="small text-muted">Current Time</div>
//             <div className="fw-semibold">{currentTime.toLocaleString()}</div>
//           </div>

//           <div
//             className="bg-white border shadow-sm rounded-4 px-3 py-2"
//             style={{ minWidth: "220px" }}
//           >
//             <div className="small text-muted">Logged In User</div>
//             <div className="fw-semibold">
//               {userInfo.empId} - {userInfo.username}
//             </div>
//           </div>
//         </div>
//       </div>

//       <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
//         <div
//           className="card-header border-0 py-4 px-4"
//           style={{
//             background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
//             color: "#fff",
//           }}
//         >
//           <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
//             <div>
//               <h5 className="mb-1 fw-bold">Create New Campaign</h5>
//               <div className="small" style={{ opacity: 0.9 }}>
//                 Add campaign details for recruitment and digital lead process
//               </div>
//             </div>

//             {/* <div
//               className="px-3 py-2 rounded-3"
//               style={{
//                 background: "rgba(255,255,255,0.18)",
//                 border: "1px solid rgba(255,255,255,0.25)",
//                 backdropFilter: "blur(4px)",
//               }}
//             >
//               <span className="small">Campaign Setup</span>
//             </div> */}
//           </div>
//         </div>

//         <div className="card-body p-4 p-lg-5 bg-white">
//           <form onSubmit={handleSubmit}>
//             <div className="row g-4">
//               <div className="col-12 col-md-6">
//                 <label className="form-label fw-semibold text-secondary">
//                   Campaign Name <span className="text-danger">*</span>
//                 </label>
//                 <input
//                   type="text"
//                   className="form-control rounded-3 py-3"
//                   name="campaignName"
//                   value={formData.campaignName}
//                   onChange={handleChange}
//                   placeholder="Enter campaign name"
//                   required
//                 />
//               </div>

//               {/* <div className="col-12 col-md-6">
//                 <label className="form-label fw-semibold text-secondary">
//                   Created By
//                 </label>
//                 <input
//                   type="text"
//                   className="form-control rounded-3 py-3 bg-light"
//                   name="createdBy"
//                   value={formData.createdBy}
//                   readOnly
//                   placeholder="Created by"
//                 />
//               </div> */}
//             </div>

//             <div className="d-flex justify-content-end gap-2 mt-4">
//               <button
//                 type="button"
//                 className="btn btn-outline-secondary px-4 rounded-3"
//                 onClick={handleClear}
//               >
//                 Clear
//               </button>

//               <button
//                 type="submit"
//                 className="btn px-4 rounded-3 text-white"
//                 style={{
//                   background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
//                   border: "none",
//                 }}
//                 disabled={saving}
//               >
//                 {saving ? "Saving..." : "Save Campaign"}
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>

//       <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
//         <div className="card-header bg-dark text-white py-3 px-4">
//           <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
//             <h5 className="mb-0 fw-bold">Campaign List</h5>

//             <div style={{ minWidth: "280px" }}>
//               <input
//                 type="text"
//                 className="form-control rounded-3"
//                 placeholder="Search campaign id, name, created by, status..."
//                 value={searchText}
//                 onChange={(e) => setSearchText(e.target.value)}
//               />
//             </div>
//           </div>
//         </div>

//         <div className="card-body bg-white">
//           <div className="table-responsive">
//             <table className="table align-middle table-hover">
//               <thead>
//                 <tr>
//                   <th>Campaign ID</th>
//                   <th>Campaign Name</th>
//                   <th>Created By</th>
//                   <th>Created Date</th>
//                   <th>Status</th>
//                 </tr>
//               </thead>

//               <tbody>
//                 {loadingList ? (
//                   <tr>
//                     <td colSpan="5" className="text-center py-4 text-muted">
//                       Loading campaigns...
//                     </td>
//                   </tr>
//                 ) : filteredCampaignList.length > 0 ? (
//                   filteredCampaignList.map((item, index) => (
//                     <tr key={item.campaignId || index}>
//                       <td className="fw-semibold">{item.campaignId || "-"}</td>
//                       <td>{item.campaignName || "-"}</td>
//                       <td>{item.createdBy || "-"}</td>
//                       <td>
//                         {item.createdDate
//                           ? new Date(item.createdDate).toLocaleString()
//                           : "-"}
//                       </td>
//                       <td>
//                         <span
//                           className={`badge rounded-pill px-3 py-2 ${
//                             item.isActive ? "bg-success" : "bg-secondary"
//                           }`}
//                         >
//                           {item.isActive ? "Active" : "Inactive"}
//                         </span>
//                       </td>
//                     </tr>
//                   ))
//                 ) : (
//                   <tr>
//                     <td colSpan="5" className="text-center py-4 text-muted">
//                       No campaigns found
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CampaignMasterCreate;






import React, { useState, useMemo, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { jwtDecode } from "jwt-decode";

const getApiClient = () => {
  const token = localStorage.getItem("token");

  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
};

const CampaignMasterCreate = () => {
  const api = useMemo(() => getApiClient(), []);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [userInfo, setUserInfo] = useState({
    empId: "N/A",
    username: "User",
  });

  const [saving, setSaving] = useState(false);
  const [loadingList, setLoadingList] = useState(false);
  const [campaignList, setCampaignList] = useState([]);
  const [searchText, setSearchText] = useState("");

  const [formData, setFormData] = useState({
    campaignName: "",
    createdBy: "",
    createdDate: new Date().toISOString().split("T")[0],
    isActive: true,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]:
        name === "isActive"
          ? value === "true"
          : type === "checkbox"
            ? checked
            : value,
    }));
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("authToken");

    if (token) {
      try {
        const decoded = jwtDecode(token);

        const empId = decoded.empId || decoded.EmpId || "N/A";
        const username =
          decoded.name || decoded.username || decoded.UserName || "User";

        setUserInfo({
          empId,
          username,
        });

        setFormData((prev) => ({
          ...prev,
          createdBy: empId,
        }));
      } catch (error) {
        console.error("Token decode error:", error);
      }
    }
  }, []);

  const normalizeCampaign = (item) => ({
    campaignId: item.CampaignId || item.campaignId || "",
    campaignName: item.CampaignName || item.campaignName || "",
    createdBy: item.CreatedBy || item.createdBy || "-",
    createdDate: item.CreatedDate || item.createdDate || "-",
    isActive:
      item.IsActive === true ||
      item.IsActive === 1 ||
      item.IsActive === "1" ||
      item.IsActive === "true" ||
      item.isActive === true,
  });

  const fetchCampaignList = async () => {
    try {
      setLoadingList(true);

      const response = await api.get("/campaign/getCampaignList");

      const rows =
        response?.data?.content ||
        response?.data?.data ||
        response?.data?.campaigns ||
        [];

      setCampaignList(Array.isArray(rows) ? rows.map(normalizeCampaign) : []);
    } catch (error) {
      console.error("Error fetching campaign list:", error);
      toast.error(
        error?.response?.data?.message || "Failed to fetch campaign list"
      );
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchCampaignList();
  }, []);

  const handleClear = () => {
    setFormData({
      campaignName: "",
      createdBy: userInfo.empId !== "N/A" ? userInfo.empId : "",
      createdDate: new Date().toISOString().split("T")[0],
      isActive: true,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.campaignName.trim()) {
      toast.warning("Campaign Name is required");
      return;
    }

    const payload = {
      CampaignName: formData.campaignName,
      CreatedBy: formData.createdBy || userInfo.empId,
      IsActive: formData.isActive,
    };

    try {
      setSaving(true);

      await api.post("/campaign/createCampaign", payload);

      toast.success("Campaign created successfully");
      handleClear();
      fetchCampaignList();
    } catch (error) {
      console.error("Error creating campaign:", error);
      toast.error(
        error?.response?.data?.message || "Failed to create campaign"
      );
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id, value) => {
    try {
      await api.put(`/campaignMaster/updateStatus/${id}`, {
        IsActive: value === "true",
      });

      setCampaignList((prev) =>
        prev.map((item) =>
          item.campaignId === id || String(item.campaignId) === String(id)
            ? { ...item, isActive: value === "true" }
            : item
        )
      );

      toast.success("Status updated successfully");
    } catch (err) {
      console.error("Status update error:", err);
      toast.error(err?.response?.data?.message || "Failed to update status");
    }
  };

  const filteredCampaignList = useMemo(() => {
    const text = searchText.toLowerCase().trim();

    if (!text) return campaignList;

    return campaignList.filter((item) =>
      [
        item.campaignId,
        item.campaignName,
        item.createdBy,
        item.createdDate,
        item.isActive ? "active" : "inactive",
      ]
        .join(" ")
        .toLowerCase()
        .includes(text)
    );
  }, [campaignList, searchText]);

  return (
    <div
      className="container-fluid py-4 px-3 px-md-4"
      style={{ backgroundColor: "#f8fafc", minHeight: "100vh" }}
    >
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1" style={{ color: "#0f172a" }}>
            Campaign Master
          </h2>
          <ol className="breadcrumb mb-0">
            <li className="breadcrumb-item">
              <Link to="/main" className="text-decoration-none">
                Home
              </Link>
            </li>
            <li className="breadcrumb-item active">Campaign Master Create</li>
          </ol>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <div
            className="bg-white border shadow-sm rounded-4 px-3 py-2"
            style={{ minWidth: "180px" }}
          >
            <div className="small text-muted">Current Time</div>
            <div className="fw-semibold">{currentTime.toLocaleString()}</div>
          </div>

          <div
            className="bg-white border shadow-sm rounded-4 px-3 py-2"
            style={{ minWidth: "220px" }}
          >
            <div className="small text-muted">Logged In User</div>
            <div className="fw-semibold">
              {userInfo.empId} - {userInfo.username}
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden mb-4">
        <div
          className="card-header border-0 py-4 px-4"
          style={{
            background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
            color: "#fff",
          }}
        >
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h5 className="mb-1 fw-bold">Create New Campaign</h5>
              <div className="small" style={{ opacity: 0.9 }}>
                Add campaign details for recruitment and digital lead process
              </div>
            </div>
          </div>
        </div>

        <div className="card-body p-4 p-lg-5 bg-white">
          <form onSubmit={handleSubmit}>
            <div className="row g-4">
              <div className="col-12 col-md-6">
                <label className="form-label fw-semibold text-secondary">
                  Campaign Name <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  className="form-control rounded-3 py-3"
                  name="campaignName"
                  value={formData.campaignName}
                  onChange={handleChange}
                  placeholder="Enter campaign name"
                  required
                />
              </div>

              {/* <div className="col-12 col-md-6">
                <label className="form-label fw-semibold text-secondary">
                  Status
                </label>
                <select
                  className="form-select rounded-3 py-3"
                  name="isActive"
                  value={formData.isActive.toString()}
                  onChange={handleChange}
                >
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div> */}
            </div>

            <div className="d-flex justify-content-end gap-2 mt-4">
              <button
                type="button"
                className="btn btn-outline-secondary px-4 rounded-3"
                onClick={handleClear}
              >
                Clear
              </button>

              <button
                type="submit"
                className="btn px-4 rounded-3 text-white"
                style={{
                  background: "linear-gradient(90deg, #16a34a 0%, #15803d 100%)",
                  border: "none",
                }}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Campaign"}
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="card border-0 shadow-lg rounded-4 overflow-hidden mt-4">
        <div
          className="card-header border-0 px-4 py-3"
          style={{
            background: "linear-gradient(90deg, #0f172a 0%, #1e293b 100%)",
            color: "#fff",
          }}
        >
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h5 className="mb-1 fw-bold">Campaign List</h5>
              {/* <small style={{ opacity: 0.85 }}>
                View and manage all created campaigns
              </small> */}
            </div>

            <div style={{ minWidth: "300px" }}>
              <input
                type="text"
                className="form-control rounded-pill border-0 shadow-sm px-3"
                placeholder="Search Campaign List..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ height: "42px" }}
              />
            </div>
          </div>
        </div>

        <div className="card-body bg-white p-0">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead
                style={{
                  background: "#f1f5f9",
                  position: "sticky",
                  top: 0,
                  zIndex: 1,
                }}
              >
                <tr>
                  <th className="px-4 py-3 text-secondary fw-semibold">S.No</th>
                  <th className="py-3 text-secondary fw-semibold">Campaign ID</th>
                  <th className="py-3 text-secondary fw-semibold">Campaign Name</th>
                  <th className="py-3 text-secondary fw-semibold">Created By</th>
                  <th className="py-3 text-secondary fw-semibold">Created Date</th>
                  <th className="py-3 text-secondary fw-semibold">Status</th>
                </tr>
              </thead>

              <tbody>
                {loadingList ? (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">
                      Loading campaigns...
                    </td>
                  </tr>
                ) : filteredCampaignList.length > 0 ? (
                  filteredCampaignList.map((item, index) => (
                    <tr
                      key={item.campaignId || index}
                      style={{
                        borderBottom: "1px solid #eef2f7",
                      }}
                    >
                      <td className="px-4 fw-semibold text-dark">{index + 1}</td>

                      <td>
                        <span
                          className="badge rounded-pill px-3 py-2"
                          style={{
                            background: "#dcfce7",
                            color: "#166534",
                            fontSize: "0.82rem",
                          }}
                        >
                          {item.campaignId || "-"}
                        </span>
                      </td>

                      <td className="fw-semibold text-dark">
                        {item.campaignName || "-"}
                      </td>

                      <td className="text-secondary">
                        {item.createdBy || "-"}
                      </td>

                      <td className="text-secondary">
                        {item.createdDate
                          ? new Date(item.createdDate).toLocaleString()
                          : "-"}
                      </td>

                      <td style={{ maxWidth: "160px" }}>
                        <select
                          className={`form-select form-select-sm rounded-pill fw-semibold shadow-sm ${item.isActive
                              ? "border-success text-success"
                              : "border-secondary text-secondary"
                            }`}
                          value={item.isActive ? "true" : "false"}
                          onChange={(e) =>
                            handleStatusChange(item.campaignId, e.target.value)
                          }
                          style={{
                            minWidth: "120px",
                            backgroundColor: item.isActive ? "#f0fdf4" : "#f8fafc",
                          }}
                        >
                          <option value="true">Active</option>
                          <option value="false">Inactive</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" className="text-center py-5 text-muted">
                      No campaigns found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CampaignMasterCreate;