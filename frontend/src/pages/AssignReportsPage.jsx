// // src/pages/AssignReportsPage.jsx (Role based report assign page)

import React, { useState, useEffect, useMemo } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Link } from "react-router-dom";
import { jwtDecode } from "jwt-decode";

//  API Client
const createApiClient = () => {
  const token = localStorage.getItem("authToken");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

//  Empty state helper 
const EmptyState = ({ icon, text, sub }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "40px 20px", gap: 10 }}>
    <div style={{ width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg,#f0fdf4,#dcfce7)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{icon}</div>
    <div style={{ fontWeight: 600, color: "#374151", fontSize: 13, textAlign: "center" }}>{text}</div>
    {sub && <div style={{ fontSize: 12, color: "#9ca3af", textAlign: "center" }}>{sub}</div>}
  </div>
);

//  Main Component 
const AssignReportsPage = () => {
  //  State (all original) 
  const [roles, setRoles] = useState([]);
  const [reports, setReports] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [selectedRole, setSelectedRole] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userInfo, setUserInfo] = useState({ empId: "N/A", username: "User" });
  const [search, setSearch] = useState("");

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // ── Main data fetch (ALL original logic preserved) ────────────────────────────
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      const token = localStorage.getItem("authToken");
      if (token) {
        try {
          const decoded = jwtDecode(token);
          setUserInfo({ empId: decoded.empId || "N/A", username: decoded.name || "User" });
        } catch (error) {
          console.error("Failed to decode JWT:", error);
        }
      }
      const apiClient = createApiClient();
      try {
        const [rolesRes, permissionsRes, reportsRes] = await Promise.allSettled([
          apiClient.get(`/reportassign/salary-roles`),
          apiClient.get(`/permissions/get-allreports`),
          apiClient.get(`/reportassign/get-reports`),
        ]);

        let fetchedRoles = [];
        if (rolesRes.status === "fulfilled" && rolesRes.value.data.success) {
          fetchedRoles = rolesRes.value.data.content || [];
          setRoles(fetchedRoles);
          if (fetchedRoles.length > 0) setSelectedRole(fetchedRoles[0]);
        }

        let fetchedReports = [];
        if (reportsRes.status === "fulfilled" && reportsRes.value.data.success) {
          fetchedReports = reportsRes.value.data.content || [];
          setReports(fetchedReports);
        }

        const permissionsFromApi =
          permissionsRes.status === "fulfilled" && permissionsRes.value.data.success
            ? permissionsRes.value.data.content : [];

        const permissionsObject = {};
        fetchedRoles.forEach((role) => {
          permissionsObject[role] = {};
          fetchedReports.forEach((report) => {
            const permission = permissionsFromApi.find(
              (p) => p.RoleName === role && p.ReportID === report.ReportID
            );
            permissionsObject[role][report.ReportID] = {
              status: permission ? permission.status : false,
              permissionId: permission ? permission.ID : null,
            };
          });
        });
        setPermissions(permissionsObject);
      } catch (error) {
        toast.error("A network error occurred while loading initial data.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  // ── Permission toggle (original logic) ───────────────────────────────────────
  const handlePermissionChange = (reportId, newStatus) => {
    setPermissions((prev) => {
      const currentPermission = prev[selectedRole]?.[reportId] || { status: false, permissionId: null };
      return {
        ...prev,
        [selectedRole]: {
          ...prev[selectedRole],
          [reportId]: { ...currentPermission, status: newStatus },
        },
      };
    });
  };

  // ── Save (original logic) ─────────────────────────────────────────────────────
  // const handleSaveChanges = async () => {
  //   if (!selectedRole) { toast.warn("Please select a role first."); return; }
  //   setIsSaving(true);
  //   const apiClient = createApiClient();
  //   const rolePermissions = permissions[selectedRole];
  //   const promises = [];

  //   for (const reportId in rolePermissions) {
  //     const { status, permissionId } = rolePermissions[reportId];
  //     if (selectedRole === "Admin" && parseInt(reportId) === 1 && status === false) {
  //       toast.error("Role based assign cannot be disabled");
  //       continue;
  //     }
  //     if (permissionId !== null) {
  //       promises.push(apiClient.put(`/permissions/update-permission/${permissionId}`, { status }));
  //     } else if (status === true) {
  //       promises.push(
  //         apiClient.post(`/permissions/create-reports`, {
  //           RoleName: selectedRole,
  //           ReportID: reportId,
  //           status: true,
  //         })
  //       );
  //     }
  //   }

  //   try {
  //     await Promise.all(promises);
  //     toast.success(`Permissions for ${selectedRole} saved successfully!`);
  //     const updatedPermissionsRes = await apiClient.get(`/permissions/get-allreports`);
  //     if (updatedPermissionsRes.data.success) {
  //       const updatedPermissions = updatedPermissionsRes.data.content;
  //       const permissionsObject = { ...permissions };
  //       roles.forEach((role) => {
  //         reports.forEach((report) => {
  //           const permission = updatedPermissions.find(
  //             (p) => p.RoleName === role && p.ReportID === report.ReportID
  //           );
  //           if (permissionsObject[role]?.[report.ReportID]) {
  //             permissionsObject[role][report.ReportID].permissionId = permission ? permission.ID : null;
  //           }
  //         });
  //       });
  //       setPermissions(permissionsObject);
  //     }
  //   } catch (error) {
  //     toast.error("An error occurred while saving one or more permissions.");
  //   } finally {
  //     setIsSaving(false);
  //   }
  // };

  const handleSaveChanges = async () => {
    if (!selectedRole) {
      toast.warn("Please select a role first.");
      return;
    }

    setIsSaving(true);
    const apiClient = createApiClient();
    const rolePermissions = permissions[selectedRole];
    const promises = [];

    for (const reportId in rolePermissions) {
      const { status, permissionId } = rolePermissions[reportId];

      // ❌ REMOVED ADMIN RESTRICTION

      if (permissionId !== null) {
        promises.push(
          apiClient.put(`/permissions/update-permission/${permissionId}`, { status })
        );
      } else if (status === true) {
        promises.push(
          apiClient.post(`/permissions/create-reports`, {
            RoleName: selectedRole,
            ReportID: reportId,
            status: true,
          })
        );
      }
    }

    try {
      await Promise.all(promises);
      toast.success(`Permissions for ${selectedRole} saved successfully!`);

      const updatedPermissionsRes = await apiClient.get(`/permissions/get-allreports`);
      if (updatedPermissionsRes.data.success) {
        const updatedPermissions = updatedPermissionsRes.data.content;
        const permissionsObject = { ...permissions };

        roles.forEach((role) => {
          reports.forEach((report) => {
            const permission = updatedPermissions.find(
              (p) => p.RoleName === role && p.ReportID === report.ReportID
            );

            if (permissionsObject[role]?.[report.ReportID]) {
              permissionsObject[role][report.ReportID].permissionId =
                permission ? permission.ID : null;
            }
          });
        });

        setPermissions(permissionsObject);
      }

    } catch (error) {
      toast.error("An error occurred while saving one or more permissions.");
    } finally {
      setIsSaving(false);
    }
  };

  // ── Derived lists ─────────────────────────────────────────────────────────────
  const assignedReports = useMemo(() =>
    selectedRole && permissions[selectedRole]
      ? reports.filter((r) => permissions[selectedRole][r.ReportID]?.status === true)
      : [],
    [selectedRole, permissions, reports]
  );

  const availableReports = useMemo(() => {
    const base = selectedRole && permissions[selectedRole]
      ? reports.filter((r) => permissions[selectedRole][r.ReportID]?.status === false)
      : [];
    if (!search.trim()) return base;
    return base.filter((r) => r.ReportName.toLowerCase().includes(search.toLowerCase()));
  }, [selectedRole, permissions, reports, search]);

  // ── Role color helper — all green shades ──────────────────────────────────────
  const roleColor = (role) => {
    const map = {
      Admin: { bg: "#dcfce7", color: "#15803d", border: "#86efac" },
      Recruitment: { bg: "#d1fae5", color: "#065f46", border: "#6ee7b7" },
      HR: { bg: "#f0fdf4", color: "#166534", border: "#bbf7d0" },
      Finance: { bg: "#ecfdf5", color: "#047857", border: "#a7f3d0" },
      Manager: { bg: "#d1fae5", color: "#064e3b", border: "#6ee7b7" },
    };
    return map[role] || { bg: "#f0fdf4", color: "#16a34a", border: "#bbf7d0" };
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // RENDER
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div style={{ minHeight: "100vh", background: "#f0fdf4", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>

      {/* ── Sticky Header ── */}
      <div style={{ position: "sticky", top: 0, zIndex: 100, background: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)", boxShadow: "0 4px 24px rgba(6,78,59,0.28)", padding: "0 28px" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 0", borderBottom: "1px solid rgba(255,255,255,0.1)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 38, height: 38, borderRadius: 10, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🛡️</div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 17, letterSpacing: "-0.3px" }}>Role Based Report Assign</div>
              <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 11, marginTop: 1 }}>Admin · Permission Management</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ textAlign: "right", background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: 10, padding: "7px 14px" }}>
              <div style={{ color: "#bbf7d0", fontSize: 12, fontWeight: 700 }}>{currentTime.toLocaleTimeString()}</div>
              <div style={{ color: "rgba(255,255,255,0.5)", fontSize: 10, marginTop: 1 }}>{userInfo.empId} · {userInfo.username}</div>
            </div>
          </div>
        </div>

        {/* Breadcrumb */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 0", fontSize: 12 }}>
          <Link to="/main" style={{ color: "rgba(255,255,255,0.5)", textDecoration: "none" }}
            onMouseEnter={(e) => (e.target.style.color = "#fff")}
            onMouseLeave={(e) => (e.target.style.color = "rgba(255,255,255,0.5)")}>Home</Link>
          <span style={{ color: "rgba(255,255,255,0.3)" }}>›</span>
          <span style={{ color: "rgba(255,255,255,0.85)", fontWeight: 600 }}>Role Based Report Assign</span>
        </div>
      </div>

      {/* ── Body ── */}
      <div style={{ padding: "24px 28px 48px" }}>

        {isLoading ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "80px 20px", gap: 14 }}>
            <div style={{ width: 40, height: 40, border: "4px solid #bbf7d0", borderTopColor: "#16a34a", borderRadius: "50%", animation: "arp-spin 0.8s linear infinite" }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: "#15803d" }}>Loading permissions data...</span>
          </div>
        ) : (
          <>
            {/* ── Role selector row ── */}
            <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #bbf7d0", boxShadow: "0 2px 16px rgba(6,78,59,0.07)", padding: "20px 24px", marginBottom: 20, display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>

              <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
                <div style={{ width: 28, height: 28, borderRadius: 7, background: "#dcfce7", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>👤</div>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#15803d", textTransform: "uppercase", letterSpacing: "0.5px" }}>Select Role</span>
              </div>

              {/* Role pill buttons */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, flex: 1 }}>
                {roles.map((role) => {
                  const c = roleColor(role);
                  const isActive = selectedRole === role;
                  return (
                    <button
                      key={role}
                      onClick={() => { setSelectedRole(role); setSearch(""); }}
                      style={{
                        padding: "7px 18px", borderRadius: 20,
                        border: `1.5px solid ${isActive ? c.color : c.border}`,
                        background: isActive ? c.color : c.bg,
                        color: isActive ? "#fff" : c.color,
                        fontWeight: isActive ? 700 : 600, fontSize: 13,
                        cursor: "pointer", transition: "all 0.15s",
                        boxShadow: isActive ? `0 3px 10px ${c.color}55` : "none",
                      }}
                      onMouseEnter={(e) => { if (!isActive) { e.currentTarget.style.borderColor = c.color; e.currentTarget.style.background = "#dcfce7"; } }}
                      onMouseLeave={(e) => { if (!isActive) { e.currentTarget.style.borderColor = c.border; e.currentTarget.style.background = c.bg; } }}>
                      {role}
                    </button>
                  );
                })}
              </div>

              {/* Stats badge */}
              {selectedRole && (
                <div style={{ display: "flex", alignItems: "center", gap: 8, background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "6px 14px", flexShrink: 0 }}>
                  <span style={{ fontSize: 11, color: "#6b7280" }}>Assigned</span>
                  <span style={{ fontSize: 18, fontWeight: 800, color: "#16a34a", lineHeight: 1 }}>{assignedReports.length}</span>
                  <span style={{ fontSize: 11, color: "#9ca3af" }}>/ {reports.length}</span>
                </div>
              )}
            </div>

            {/* ── Two-panel layout ── */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>

              {/* ── LEFT: Available Reports ── */}
              <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #bbf7d0", boxShadow: "0 2px 16px rgba(6,78,59,0.07)", overflow: "hidden", display: "flex", flexDirection: "column" }}>

                {/* Panel header */}
                <div style={{ background: "linear-gradient(90deg,#f0fdf4,#dcfce7)", borderBottom: "1px solid #bbf7d0", padding: "13px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 26, height: 26, borderRadius: 7, background: "#dcfce7", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>📋</div>
                    <span style={{ fontWeight: 700, fontSize: 14, color: "#166534" }}>Available Reports</span>
                  </div>
                  <span style={{ fontSize: 11, fontWeight: 700, background: "#dcfce7", color: "#15803d", border: "1px solid #bbf7d0", borderRadius: 20, padding: "2px 10px" }}>
                    {availableReports.length} reports
                  </span>
                </div>

                {/* Search */}
                <div style={{ padding: "12px 16px", borderBottom: "1px solid #f0fdf4" }}>
                  <div style={{ position: "relative" }}>
                    <svg style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                    <input
                      type="text"
                      placeholder="Search reports..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      style={{ width: "100%", padding: "8px 12px 8px 32px", border: "1.5px solid #d1fae5", borderRadius: 9, fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "inherit", color: "#111827", background: "#f9fefb" }}
                      onFocus={(e) => { e.target.style.borderColor = "#16a34a"; e.target.style.boxShadow = "0 0 0 3px rgba(22,163,74,0.1)"; e.target.style.background = "#fff"; }}
                      onBlur={(e) => { e.target.style.borderColor = "#d1fae5"; e.target.style.boxShadow = "none"; e.target.style.background = "#f9fefb"; }}
                    />
                  </div>
                </div>

                {/* List */}
                <div style={{ overflowY: "auto", flex: 1, maxHeight: "52vh", padding: "8px" }}>
                  {!selectedRole ? (
                    <EmptyState icon="👤" text="Select a role to view available reports" />
                  ) : availableReports.length === 0 ? (
                    <EmptyState icon="✅" text={search ? "No matching reports found" : "All reports have been assigned"} />
                  ) : (
                    availableReports.map((report) => (
                      <div
                        key={report.ReportID}
                        onClick={() => handlePermissionChange(report.ReportID, true)}
                        style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: 10, cursor: "pointer", border: "1px solid transparent", transition: "all 0.12s", marginBottom: 4 }}
                        onMouseEnter={(e) => { e.currentTarget.style.background = "#f0fdf4"; e.currentTarget.style.borderColor = "#bbf7d0"; }}
                        onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; e.currentTarget.style.borderColor = "transparent"; }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#86efac", flexShrink: 0 }} />
                          <span style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>{report.ReportName}</span>
                        </div>
                        <div style={{ width: 26, height: 26, borderRadius: 7, background: "#dcfce7", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all 0.12s" }}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* ── RIGHT: Assigned Reports ── */}
              <div style={{ background: "#fff", borderRadius: 16, border: "1px solid #bbf7d0", boxShadow: "0 2px 16px rgba(6,78,59,0.07)", overflow: "hidden", display: "flex", flexDirection: "column" }}>

                {/* Panel header */}
                <div style={{ background: "linear-gradient(90deg,#064e3b,#065f46)", borderBottom: "1px solid #047857", padding: "13px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 26, height: 26, borderRadius: 7, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>✅</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                      <span style={{ fontWeight: 700, fontSize: 14, color: "#fff" }}>Assigned to</span>
                      {selectedRole && (
                        <span style={{ fontWeight: 700, fontSize: 13, color: "#064e3b", background: "#bbf7d0", padding: "2px 10px", borderRadius: 20, border: "1px solid #86efac" }}>
                          {selectedRole}
                        </span>
                      )}
                    </div>
                  </div>
                  {/* <span style={{ fontSize: 11, fontWeight: 700, background: "rgba(255,255,255,0.15)", color: "#bbf7d0", border: "1px solid rgba(255,255,255,0.25)", borderRadius: 20, padding: "2px 10px" }}> */}
                  <span style={{}}>

                    {/* {assignedReports.length} assignedmmmm */}

                    <button
                      onClick={handleSaveChanges}
                      disabled={isSaving || !selectedRole}
                      style={{
                        display: "flex", alignItems: "center", gap: 8,
                        padding: "10px 28px", borderRadius: 10, border: "none",
                        background: isSaving || !selectedRole
                          ? "rgba(22,163,74,0.35)"
                          : "linear-gradient(135deg,#16a34a,#15803d)",
                        color: "#fff", fontWeight: 700, fontSize: 14,
                        cursor: isSaving || !selectedRole ? "not-allowed" : "pointer",
                        boxShadow: isSaving || !selectedRole ? "none" : "0 4px 14px rgba(22,163,74,0.35)",
                        transition: "all 0.2s",
                      }}
                      onMouseEnter={(e) => { if (!isSaving && selectedRole) e.currentTarget.style.filter = "brightness(1.08)"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.filter = "none"; }}>
                      {isSaving ? (
                        <>
                          <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "arp-spin 0.7s linear infinite", display: "inline-block" }} />
                          Saving...
                        </>
                      ) : (
                        <>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                          Save Changes
                        </>
                      )}
                    </button>


                  </span>
                </div>

                {/* Assigned tags */}
                <div style={{ overflowY: "auto", flex: 1, maxHeight: "60vh", padding: "16px" }}>
                  {!selectedRole ? (
                    <EmptyState icon="🛡️" text="Select a role to see assigned reports" />
                  ) : assignedReports.length === 0 ? (
                    <EmptyState icon="📭" text="No reports assigned to this role yet" sub="Click any report on the left to assign it" />
                  ) : (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {assignedReports.map((report) => (
                        <div
                          key={report.ReportID}
                          style={{ display: "inline-flex", alignItems: "center", gap: 7, background: "#f0fdf4", border: "1.5px solid #bbf7d0", borderRadius: 22, padding: "6px 10px 6px 14px", transition: "all 0.12s" }}
                          onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#86efac"; e.currentTarget.style.background = "#dcfce7"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#bbf7d0"; e.currentTarget.style.background = "#f0fdf4"; }}>
                          <span style={{ fontSize: 12, fontWeight: 600, color: "#166534" }}>{report.ReportName}</span>
                          <button
                            onClick={() => handlePermissionChange(report.ReportID, false)}
                            style={{ width: 20, height: 20, borderRadius: "50%", border: "none", background: "#fee2e2", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0, flexShrink: 0, transition: "background 0.12s" }}
                            onMouseEnter={(e) => { e.currentTarget.style.background = "#fca5a5"; }}
                            onMouseLeave={(e) => { e.currentTarget.style.background = "#fee2e2"; }}>
                            <svg width="10" height="10" viewBox="0 0 12 12" fill="none">
                              <line x1="2" y1="2" x2="10" y2="10" stroke="#991b1b" strokeWidth="1.8" strokeLinecap="round" />
                              <line x1="10" y1="2" x2="2" y2="10" stroke="#991b1b" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Save bar ── */}
            {/* <div style={{ marginTop: 20, background: "#fff", borderRadius: 14, border: "1px solid #bbf7d0", boxShadow: "0 2px 12px rgba(6,78,59,0.06)", padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: selectedRole ? "#4ade80" : "#d1d5db" }} />
                <span style={{ fontSize: 13, color: "#6b7280" }}>
                  {selectedRole
                    ? <><strong style={{ color: "#111827" }}>{selectedRole}</strong> · {assignedReports.length} report{assignedReports.length !== 1 ? "s" : ""} assigned</>
                    : "No role selected"}
                </span>
              </div>
          
              <button
                onClick={handleSaveChanges}
                disabled={isSaving || !selectedRole}
                style={{
                  display: "flex", alignItems: "center", gap: 8,
                  padding: "10px 28px", borderRadius: 10, border: "none",
                  background: isSaving || !selectedRole
                    ? "rgba(22,163,74,0.35)"
                    : "linear-gradient(135deg,#16a34a,#15803d)",
                  color: "#fff", fontWeight: 700, fontSize: 14,
                  cursor: isSaving || !selectedRole ? "not-allowed" : "pointer",
                  boxShadow: isSaving || !selectedRole ? "none" : "0 4px 14px rgba(22,163,74,0.35)",
                  transition: "all 0.2s",
                }}
                onMouseEnter={(e) => { if (!isSaving && selectedRole) e.currentTarget.style.filter = "brightness(1.08)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.filter = "none"; }}>
                {isSaving ? (
                  <>
                    <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "arp-spin 0.7s linear infinite", display: "inline-block" }} />
                    Saving...
                  </>
                ) : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
                    Save Changes
                  </>
                )}
              </button>
            </div> */}
          </>
        )}
      </div>

      <style>{`
        @keyframes arp-spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
      `}</style>
    </div>
  );
};

export default AssignReportsPage;