import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import { toast } from 'react-toastify';
import { jwtDecode } from 'jwt-decode';

const DesignationGroupPage = () => {
  const [groups, setGroups] = useState([]);
  const [designations, setDesignations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalDesignations, setTotalDesignations] = useState(0);

  // Form state
  const [groupName, setGroupName] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDesignations, setSelectedDesignations] = useState([]);
  const [editId, setEditId] = useState(null);

  const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserInfo({
          empId: decoded.empId || 'N/A',
          username: decoded.name || 'User',
          role: decoded.role || 'Employee'
        });
        // console.log("Decoded JWT:", decoded);
      } catch (error) {
        console.error("Failed to decode JWT:", error);
        // State will keep its default values
      }
    }
  }, []);
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const API_BASE = import.meta.env.VITE_API_BASE_URL;

  useEffect(() => {
    fetchGroups();
    fetchDesignations();
  }, []);

  // Fetch all groups
  const fetchGroups = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE}/design/designation-group-all`);
      if (Array.isArray(res.data?.data)) {
        setGroups(res.data.data);
      } else {
        setGroups([]);
      }
    } catch (error) {
      console.error("[ERROR] Fetching groups failed:", error);
      setGroups([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch all designations

  useEffect(() => {
    console.log("[INIT] Component mounted");
    fetchDesignations();
    fetchGroups();
  }, []);


  const fetchDesignations = async () => {
    try {
      setLoading(true);
      console.log("[FETCH] Getting designations from:", `${API_BASE}/design/designation`);
      const res = await axios.get(`${API_BASE}/design/designation`);
      // console.log("[FETCH SUCCESS] Designations response:", res.data);
      setDesignations(res.data.content || []);
    } catch (error) {
      console.error("[ERROR] Fetching designations failed:", error);
    } finally {
      setLoading(false);
    }
  };


  const filteredDesignations = designations.filter((d) =>
    d.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleCheckboxChange = (designation) => {
    setSelectedDesignations((prev) =>
      prev.includes(designation)
        ? prev.filter((item) => item !== designation)
        : [...prev, designation]
    );
  };

  // Add or Update group
  const handleSaveGroup = async () => {
    if (!groupName.trim()) {
      return toast.error("Group name cannot be empty");
    }
    if (selectedDesignations.length === 0) {
      return toast.warning("Please select at least one designation");
    }

    try {
      if (editId) {
        await axios.put(`${API_BASE}/design/designation-group/${editId}`, {
          groupName,
          designations: selectedDesignations,
        });
        toast.success("Group updated successfully");
      } else {
        await axios.post(`${API_BASE}/design/designation-group`, {
          groupName,
          designations: selectedDesignations,
        });
        toast.success("Group added successfully");
      }
      resetForm();
      fetchGroups();
    } catch (error) {
      console.error("[ERROR] Saving group:", error);
      toast.error("Error saving group");
    }
  };


  const handleEditClick = (group) => {
    setEditId(group.MinID || group.ID);
    setGroupName(group.groupName || group.Group_Name || "");
    setSelectedDesignations(group.designations || []);
  };

  const handleDelete = async (groupName) => {
    if (!groupName) {
      toast.warning("Invalid group name, cannot delete");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete group "${groupName}"? All related designations will be removed.`)) {
      return;
    }

    try {
      await axios.delete(`${API_BASE}/design/designation-group/${encodeURIComponent(groupName)}`);
      toast.success(`Group "${groupName}" deleted successfully`);
      fetchGroups();
    } catch (error) {
      console.error("[ERROR] Deleting group:", error);
      toast.error("Error deleting group");
    }
  };

  const resetForm = () => {
    setEditId(null);
    setGroupName("");
    setSearchTerm("");
    setSelectedDesignations([]);
  };

  return (
    <div className="container  p-2">
      {/* <h2 className="mb-4">Designation Group Creation</h2> */}
      {/* <div className="my-4 mt-0">
                <div className="d-flex align-items-center justify-content-between gap-2">
                    <h3 className="fw-bold mb-0">Designation Group Creation</h3>
                    <div className="text-muted fw-semibold text-end">
                        <div>{currentTime.toLocaleString()}</div> 
                        <div>{userInfo.empId} - {userInfo.username}</div>
                        {/* <div>{userInfo.role}</div> */}
      {/* </div>
                </div>
                <nav aria-label="breadcrumb" className="mt-2">
                    <ol className="breadcrumb mb-0">
                        <li className="breadcrumb-item"><Link to="/main">Home</Link></li>
                        <li className="breadcrumb-item active" aria-current="page">Designation Group Creation</li>
                    </ol>
                </nav>
            </div> */}



      <div className="sticky-page-header mb-4 ">
        <div className="sticky-page-header-content">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <h3 className="fw-bold mb-0">Report Creation</h3>
            <div className="text-muted fw-semibold text-end">
              <div>{currentTime.toLocaleString()}</div>
              <div>{userInfo.empId} - {userInfo.username}</div>

            </div>
          </div>

          <nav aria-label="breadcrumb" className="mt-2">
            <div className="d-flex justify-content-between align-items-center">
              <ol className="breadcrumb mb-0">
                <li className="breadcrumb-item"><Link to="/main">Home</Link></li>
                <li className="breadcrumb-item active" aria-current="page">
                  Report Creation
                </li>
              </ol>
            </div>
          </nav>
        </div>
      </div>

      {/* Form Section */}
      <div className="card p-3 mb-4 shadow-sm">
        <div className="mb-3">
          <label className="form-label fw-semibold">Group Name</label>
          <input
            type="text"
            className="form-control"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
            placeholder="Enter group name"
          />
        </div>

        <div className="mb-3">
          <label className="form-label fw-semibold">Search Designations</label>
          <input
            type="text"
            className="form-control"
            placeholder="Type to search designation..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="mb-3">
          {loading ? (
            <p>Loading designations...</p>
          ) : (
            <div
              className="border rounded p-2"
              style={{ maxHeight: "200px", overflowY: "auto", backgroundColor: "#f8f9fa" }}
            >
              {filteredDesignations.length > 0 ? (
                filteredDesignations.map((designation, i) => (
                  <div key={i} className="form-check">
                    <input
                      type="checkbox"
                      className="form-check-input"
                      id={`check-${i}`}
                      checked={selectedDesignations.includes(designation)}
                      onChange={() => handleCheckboxChange(designation)}
                    />
                    <label className="form-check-label" htmlFor={`check-${i}`}>
                      {designation}
                    </label>
                  </div>
                ))
              ) : (
                <p className="text-muted mb-0">No matching designation found</p>
              )}
            </div>
          )}
        </div>

        <button className="btn btn-primary" onClick={handleSaveGroup}>
          {editId ? "Update Group" : "Add Group"}
        </button>
        {editId && (
          <button
            className="btn btn-secondary ms-2"
            onClick={resetForm}
          >
            Cancel
          </button>
        )}
      </div>

      {/* Table Section */}
      {loading ? (
        <p>Loading groups...</p>
      ) : groups.length > 0 ? (
        <table className="table table-bordered shadow-sm">
          <thead className="table-light">
            <tr>
              <th>Group Name</th>
              <th>Designations</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {groups.map((group, idx) => {
              // Determine the correct ID to use for both Edit and Delete
              const groupId = group.ID || group.MinID;

              return (
                <tr key={idx}>
                  <td>{group.groupName || group.Group_Name || "N/A"}</td>
                  <td>
                    {Array.isArray(group.designations)
                      ? group.designations.join(", ")
                      : group.Designations || "N/A"}
                  </td>
                  <td>
                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-warning btn-sm"
                        onClick={() => handleEditClick(group)}
                      >
                        Edit
                      </button>

                      <button
                        className="btn btn-danger"
                        onClick={() => handleDelete(group.groupName)}  // 👈 use groupName
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>

        </table>
      ) : (
        <p className="text-muted">No groups found.</p>
      )}
    </div>
  );
};

export default DesignationGroupPage;
