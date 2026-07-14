


import React, { useEffect, useMemo, useRef, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { jwtDecode } from "jwt-decode";
import { QRCodeCanvas } from "qrcode.react";
import axios from "axios";
import { toast } from "react-toastify";

/* ─────────────────────────── API CLIENT ─────────────────────────── */
const getApiClient = () => {
  const token =
    localStorage.getItem("token") || localStorage.getItem("authToken");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  });
};

/* ─────────────────────────── HELPERS ─────────────────────────────── */
const getErrorMessage = (error, defaultMessage) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  defaultMessage;

const formatDateOnly = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const isExpired = (endDate) => {
  if (!endDate) return false;
  const todayStr = new Date().toLocaleDateString("en-CA");
  return endDate < todayStr;
};

const normalizeSchedule = (item) => ({
  id: item.ISID || item.isid || item.Id || item.id || "",
  campaignId: item.CampaignId || item.campaignId || "",
  campaignName: item.CampaignName || item.campaignName || "",
  startDate: formatDateOnly(item.StartDate || item.startDate),
  endDate: formatDateOnly(item.EndDate || item.endDate),
  interviewPlace: item.InterviewPlace || item.interviewPlace || "-",
  link: (() => {
    const raw = item.RegistrationLink || item.registrationLink || item.link || "";
    return raw.startsWith("undefined") ? "" : raw;
  })(),
  digitalLink: item.DigitalLink || item.digitalLink || null,
  walkInLink: item.WalkInLink || item.walkInLink || null,
  createdAt: item.CreatedDate
    ? new Date(item.CreatedDate).toLocaleString()
    : item.createdAt || "",
  isActive:
    item.Status === true ||
    item.Status === 1 ||
    item.IsActive === true ||
    item.IsActive === 1 ||
    item.isActive === true ||
    item.isActive === 1,
  createdBy: item.CreatedBy || item.createdBy || "",
  designations: (() => {
    const raw =
      item.Designations || item.Designation || item.designations || item.designation;
    if (Array.isArray(raw)) {
      if (raw.length > 0 && typeof raw[0] === "object" && raw[0] !== null) {
        return raw.map((d) => ({
          Designation: d.Designation || d.designationName || d.name || "",
          Rowid: d.Rowid || d.rowid || d.RowId || d.id || d.Id || 0,
        }));
      }
      return raw.filter(Boolean).map((d) => ({ Designation: String(d), Rowid: 0 }));
    }
    if (typeof raw === "string" && raw.trim() !== "") {
      return raw.split(",").map((x) => ({ Designation: x.trim(), Rowid: 0 })).filter((d) => d.Designation);
    }
    return [];
  })(),
});

const normalizeDesignation = (item, index) => ({
  Rowid: item.Rowid || item.rowid || item.RowId || item.id || item.Id || index + 1,
  Designation:
    item.Designation ||
    item.designation ||
    item.DesignationName ||
    item.designationName ||
    item.Name ||
    item.name ||
    "",
});

/* ─────────────────────────── EMPTY FORM ──────────────────────────── */
const EMPTY_FORM = {
  campaignName: "",
  startDate: "",
  endDate: "",
  interviewPlace: "",
  designations: [],
};

/* ══════════════════════════ LINKS MODAL (separate QR codes) ══════════════════════════ */
const LinksModal = ({ item, onClose, copiedId, onCopy, onDownloadQR }) => {
  const expired = isExpired(item.endDate) || !item.isActive;

  const links = [
    {
      key: "reg",
      label: "Registration Link",
      icon: "📝",
      value: item.link,
      qrId: `qr-reg-${item.id}`,
      copyKey: item.id,
    },
    {
      key: "digital",
      label: "Digital Link",
      icon: "🌐",
      value: item.digitalLink,
      qrId: `qr-dig-${item.campaignId}`,
      copyKey: `d-${item.campaignId}`,
    },
    {
      key: "walkin",
      label: "Walk-In Link",
      icon: "🚶",
      value: item.walkInLink,
      qrId: `qr-walk-${item.campaignId}`,
      copyKey: `w-${item.campaignId}`,
    },
  ];

  const availableLinks = links.filter(link => link.value);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-container" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">{item.campaignName}</h3>
            <p className="modal-sub">
              {item.startDate} → {item.endDate}
              {expired && <span className="expired-chip">Expired</span>}
            </p>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          <div className="links-section">
            <div className="section-title">Registration Links</div>
            <div className="links-stack">
              {links.map(({ key, label, icon, value, copyKey }) => (
                <div key={key} className="link-card">
                  <div className="link-card-header">
                    <span className="link-badge">{icon} {label}</span>
                    {!value && <span className="na-badge">Not available</span>}
                  </div>
                  {value && (
                    <>
                      <div className="link-url-box">
                        <input type="text" value={value} readOnly className="link-url" />
                      </div>
                      {!expired && (
                        <div className="link-actions">
                          <button
                            className={`copy-btn ${copiedId === copyKey ? 'copied' : ''}`}
                            onClick={() => onCopy(value, copyKey)}
                          >
                            {copiedId === copyKey ? "✓ Copied" : "📋 Copy"}
                          </button>
                          <a href={value} target="_blank" rel="noopener noreferrer" className="open-link">
                            Open ↗
                          </a>
                        </div>
                      )}
                      {expired && <span className="expired-link-badge">Link expired/inactive</span>}
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>

          {availableLinks.length > 0 && (
            <div className="qr-section">
              <div className="section-title">QR Codes</div>
              <div className="qr-grid">
                {availableLinks.map((link) => (
                  <div key={link.key} className="qr-card">
                    <div className="qr-badge">{link.icon} {link.label}</div>
                    <div className="qr-code">
                      <QRCodeCanvas id={link.qrId} value={link.value} size={100} />
                    </div>
                    <button
                      className="download-qr-btn"
                      onClick={() => onDownloadQR(link.qrId, link.value, link.label)}
                      disabled={expired}
                    >
                      ⬇ Download QR
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button className="btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
};

/* ══════════════════════════ MAIN COMPONENT ══════════════════════════════ */
const Interviewplan = () => {
  const today = new Date().toISOString().split("T")[0];
  const api = useMemo(() => getApiClient(), []);

  /* ── State ── */
  const [currentTime, setCurrentTime] = useState(new Date());
  const [userInfo, setUserInfo] = useState({ empId: "N/A", username: "User" });

  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [desModalOpen, setDesModalOpen] = useState(false);
  const [designationSearch, setDesignationSearch] = useState("");

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editFormData, setEditFormData] = useState(EMPTY_FORM);
  const [editItem, setEditItem] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [editDesModalOpen, setEditDesModalOpen] = useState(false);
  const [editDesSearch, setEditDesSearch] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [scheduleList, setScheduleList] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const [designationOptions, setDesignationOptions] = useState([]);

  // Links modal state
  const [linksModalItem, setLinksModalItem] = useState(null);

  /* ── Refs ── */
  const desModalRef = useRef(null);
  const editModalRef = useRef(null);
  const editDesModalRef = useRef(null);

  /* ── Clock ── */
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  /* ── Token decode ── */
  useEffect(() => {
    const token =
      localStorage.getItem("token") || localStorage.getItem("authToken");
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserInfo({
          empId: decoded.empId || decoded.EmpId || "N/A",
          username: decoded.name || decoded.username || decoded.UserName || "User",
        });
      } catch (err) {
        console.error("Token decode error:", err);
      }
    }
  }, []);

  /* ── Outside click handler ── */
  const useOutsideClose = (ref, setOpen) => {
    useEffect(() => {
      const handler = (e) => {
        if (ref.current && !ref.current.contains(e.target)) setOpen(false);
      };
      document.addEventListener("mousedown", handler);
      return () => document.removeEventListener("mousedown", handler);
    }, [ref, setOpen]);
  };

  useOutsideClose(desModalRef, setDesModalOpen);
  useOutsideClose(editDesModalRef, setEditDesModalOpen);

  /* ── Fetch Schedules ── */
  const fetchSchedules = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/interview_plan/getAllInterviewPlans");
      const rows =
        response?.data?.content ||
        response?.data?.data ||
        response?.data?.plans ||
        response?.data?.schedules ||
        [];
      setScheduleList(Array.isArray(rows) ? rows.map(normalizeSchedule) : []);
    } catch (error) {
      console.error("Error fetching schedules:", error);
      toast.error(getErrorMessage(error, "Failed to fetch schedule list"));
    } finally {
      setLoading(false);
    }
  }, [api]);

  /* ── Fetch Designations ── */
  const fetchDesignations = useCallback(async () => {
    try {
      const response = await api.get("/designation/all-designations");
      const rows =
        response?.data?.content ||
        response?.data?.data ||
        response?.data?.result ||
        response?.data ||
        [];
      const mapped = Array.isArray(rows)
        ? rows
          .map((item, index) => normalizeDesignation(item, index))
          .filter((item) => item.Designation)
        : [];
      setDesignationOptions(mapped);
    } catch (error) {
      console.error("Error fetching designations:", error);
      toast.error(getErrorMessage(error, "Failed to fetch designations"));
      setDesignationOptions([]);
    }
  }, [api]);

  useEffect(() => {
    fetchSchedules();
    fetchDesignations();
  }, [fetchSchedules, fetchDesignations]);

  /* ── Create form handlers ── */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "startDate" && updated.endDate && updated.endDate < value) {
        updated.endDate = "";
      }
      return updated;
    });
  };

  const handleDesignationToggle = (desObj) => {
    setFormData((prev) => {
      const exists = prev.designations.some((d) => d.Rowid === desObj.Rowid);
      return {
        ...prev,
        designations: exists
          ? prev.designations.filter((d) => d.Rowid !== desObj.Rowid)
          : [...prev.designations, desObj],
      };
    });
  };

  const removeDesignation = (rowId) => {
    setFormData((prev) => ({
      ...prev,
      designations: prev.designations.filter((d) => d.Rowid !== rowId),
    }));
  };

  const resetForm = () => {
    setFormData(EMPTY_FORM);
    setDesignationSearch("");
  };

  /* ── handleSubmit ── */
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.campaignName || !formData.startDate || !formData.endDate) {
      toast.warning("Campaign Name, Start Date and End Date are required.");
      return;
    }
    if (formData.startDate < today) {
      toast.warning("Start Date cannot be before today.");
      return;
    }
    if (formData.endDate < today) {
      toast.warning("End Date cannot be before today.");
      return;
    }
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      toast.warning("Start Date cannot be greater than End Date.");
      return;
    }
    try {
      setSaving(true);
      await api.post("/interview_plan/createInterviewPlan", {
        CampaignName: formData.campaignName,
        StartDate: formData.startDate,
        EndDate: formData.endDate,
        InterviewPlace: formData.interviewPlace || "",
        Designations: formData.designations,
        CreatedBy:
          userInfo.empId && userInfo.empId !== "N/A"
            ? userInfo.empId
            : userInfo.username,
      });
      toast.success("Interview schedule created successfully");
      resetForm();
      setDesModalOpen(false);
      await fetchSchedules();
    } catch (error) {
      console.error("Error creating schedule:", error);
      toast.error(getErrorMessage(error, "Failed to create interview schedule"));
    } finally {
      setSaving(false);
    }
  };

  /* ── Edit handlers ── */
  const openEdit = (item) => {
    setEditItem(item);
    setEditFormData({
      campaignName: item.campaignName || "",
      startDate: item.startDate || "",
      endDate: item.endDate || "",
      interviewPlace: item.interviewPlace === "-" ? "" : item.interviewPlace || "",
      designations: Array.isArray(item.designations) ? [...item.designations] : [],
    });
    setEditDesSearch("");
    setEditModalOpen(true);
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === "startDate" && updated.endDate && updated.endDate < value) {
        updated.endDate = "";
      }
      return updated;
    });
  };

  const handleEditDesToggle = (desObj) => {
    setEditFormData((prev) => {
      const exists = prev.designations.some((d) => d.Rowid === desObj.Rowid);
      return {
        ...prev,
        designations: exists
          ? prev.designations.filter((d) => d.Rowid !== desObj.Rowid)
          : [...prev.designations, desObj],
      };
    });
  };

  const removeEditDesignation = (rowid) => {
    setEditFormData((prev) => ({
      ...prev,
      designations: prev.designations.filter((d) => d.Rowid !== rowid),
    }));
  };

  /* ── handleUpdate ── */
  const handleUpdate = async () => {
    if (!editFormData.campaignName || !editFormData.startDate || !editFormData.endDate) {
      toast.warning("Campaign Name, Start Date and End Date are required.");
      return;
    }
    if (new Date(editFormData.startDate) > new Date(editFormData.endDate)) {
      toast.warning("Start Date cannot be greater than End Date.");
      return;
    }
    try {
      setUpdating(true);
      await api.put(
        `/interview_plan/editInterviewPlan/${editItem?.campaignId || editItem?.id}`,
        {
          CampaignName: editFormData.campaignName,
          StartDate: editFormData.startDate,
          EndDate: editFormData.endDate,
          InterviewPlace: editFormData.interviewPlace || "",
          Designations: editFormData.designations,
          UpdatedBy:
            userInfo.empId && userInfo.empId !== "N/A"
              ? userInfo.empId
              : userInfo.username,
        }
      );
      toast.success("Schedule updated successfully");
      setEditModalOpen(false);
      await fetchSchedules();
    } catch (error) {
      console.error("Error updating schedule:", error);
      toast.error(getErrorMessage(error, "Failed to update schedule"));
    } finally {
      setUpdating(false);
    }
  };

  /* ── Delete handlers ── */
  const openDelete = (item) => setDeleteTarget(item);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      await api.delete(
        `/interview_plan/deleteInterviewPlan/${deleteTarget?.campaignId || deleteTarget?.id}`
      );
      toast.success("Interview campaign disabled successfully");
      setDeleteTarget(null);
      await fetchSchedules();
    } catch (error) {
      console.error("Error deleting schedule:", error);
      toast.error(getErrorMessage(error, "Failed to delete schedule"));
    } finally {
      setDeleting(false);
    }
  };

  /* ── Copy link ── */
  const fallbackCopyText = (text) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const success = document.execCommand("copy");
    document.body.removeChild(ta);
    return success;
  };

  const copyLink = async (link, id) => {
    if (!link) { toast.error("Link not available"); return; }
    try {
      if (window.isSecureContext && navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(link);
      } else {
        if (!fallbackCopyText(link)) throw new Error("Fallback copy failed");
      }
      setCopiedId(id);
      toast.success("Link copied successfully");
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Copy failed:", err);
      toast.error("Failed to copy link");
    }
  };

  /* ── QR Download ── */
  const downloadQR = (canvasId, link, label = "QR") => {
    if (!link) { toast.error("QR code link not available"); return; }
    const canvas = document.getElementById(canvasId);
    if (!canvas) { toast.error("QR code not found"); return; }
    try {
      const pngUrl = canvas
        .toDataURL("image/png")
        .replace("image/png", "image/octet-stream");
      const a = document.createElement("a");
      a.href = pngUrl;
      a.download = `${label.replace(/\s/g, "-")}-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(`${label} QR downloaded successfully`);
    } catch (err) {
      console.error("QR download failed:", err);
      toast.error("Failed to download QR");
    }
  };

  /* ── Filtered options ── */
  const filteredDesOptions = useMemo(() => {
    const t = designationSearch.toLowerCase().trim();
    return t
      ? designationOptions.filter((d) => d.Designation.toLowerCase().includes(t))
      : designationOptions;
  }, [designationOptions, designationSearch]);

  const filteredEditDesOptions = useMemo(() => {
    const t = editDesSearch.toLowerCase().trim();
    return t
      ? designationOptions.filter((d) => d.Designation.toLowerCase().includes(t))
      : designationOptions;
  }, [designationOptions, editDesSearch]);

  const filteredSchedules = useMemo(() => {
    const t = searchText.toLowerCase().trim();
    if (!t) return scheduleList;
    return scheduleList.filter((item) =>
      [
        item.id?.toString(),
        item.campaignId,
        item.campaignName,
        item.startDate,
        item.endDate,
        item.interviewPlace,
        item.link,
        item.digitalLink,
        item.walkInLink,
        item.createdAt,
        item.createdBy,
        Array.isArray(item.designations)
          ? item.designations.map((d) => d.Designation || "").join(", ")
          : "",
      ]
        .join(" ")
        .toLowerCase()
        .includes(t)
    );
  }, [scheduleList, searchText]);

  /* ══════════════════════════ RENDER ══════════════════════════════ */
  return (
    <div className="app-container">
      <style>{globalStyles}</style>

      {/* Header with requested gradient */}
      <div className="header">
        <div className="header-content">
          <div>
            <div className="title-section">
              <div className="title-icon">📅</div>
              <div>
                <h1 className="page-title">Interview Plan</h1>
                <p className="page-subtitle">Create and manage interview campaign schedules</p>
              </div>
            </div>
            <nav className="breadcrumb">
              <Link to="/main" className="breadcrumb-link">Home</Link>
              <span className="breadcrumb-sep">/</span>
              <span className="breadcrumb-current">Interview Plan</span>
            </nav>
          </div>
          <div className="info-stack">
            <div className="info-card">
              <div className="info-label">Current Time</div>
              <div className="info-value">{currentTime.toLocaleString()}</div>
            </div>
            <div className="info-card">
              <div className="info-label">Logged In</div>
              <div className="info-value">{userInfo.empId} — {userInfo.username}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="main-content">
        {/* Create Form Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-header-left">
              <div className="card-icon">✨</div>
              <div>
                <h2 className="card-title">Create Interview Schedule</h2>
                <p className="card-subtitle">Fill campaign details and select designations</p>
              </div>
            </div>
            <button
              type="submit"
              form="interviewScheduleForm"
              disabled={saving}
              className="btn-primary"
            >
              {saving ? "Saving..." : "Save Schedule"}
            </button>
          </div>
          <div className="card-body">
            <form id="interviewScheduleForm" onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Campaign Name <span className="required">*</span></label>
                  <input
                    type="text"
                    name="campaignName"
                    value={formData.campaignName}
                    onChange={handleChange}
                    placeholder="Enter campaign name"
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Start Date <span className="required">*</span></label>
                  <input
                    type="date"
                    name="startDate"
                    value={formData.startDate}
                    onChange={handleChange}
                    min={today}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">End Date <span className="required">*</span></label>
                  <input
                    type="date"
                    name="endDate"
                    value={formData.endDate}
                    onChange={handleChange}
                    min={formData.startDate || today}
                    className="form-input"
                    required
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Interview Place</label>
                  <input
                    type="text"
                    name="interviewPlace"
                    value={formData.interviewPlace}
                    onChange={handleChange}
                    placeholder="Enter interview location"
                    className="form-input"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Designation</label>
                  <button
                    type="button"
                    className="des-trigger"
                    onClick={() => setDesModalOpen(true)}
                  >
                    <span>
                      {formData.designations.length > 0
                        ? `${formData.designations.length} selected`
                        : "Select designations"}
                    </span>
                    <span>▼</span>
                  </button>
                  {formData.designations.length > 0 && (
                    <div className="chips-container">
                      {formData.designations.map((d, idx) => (
                        <span key={idx} className="chip">
                          {d.Designation}
                          <button type="button" className="chip-remove" onClick={() => removeDesignation(d.Rowid)}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Schedules Table Card */}
        <div className="card">
          <div className="card-header">
            <div className="card-header-left">
              <div className="card-icon">📋</div>
              <div>
                <h2 className="card-title">Interview Schedules</h2>
                <p className="card-subtitle">View, edit, or manage existing schedules</p>
              </div>
              <div className="count-badge">{filteredSchedules.length} Schedules</div>
            </div>
            <div className="search-box">
              <span className="search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search schedules..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                className="search-input"
              />
            </div>
          </div>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Campaign</th>
                  <th>Date Range</th>
                  <th>Location</th>
                  <th>Created By</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      <div className="spinner"></div>
                      <div>Loading schedules...</div>
                    </td>
                  </tr>
                ) : filteredSchedules.length > 0 ? (
                  filteredSchedules.map((item, idx) => {
                    const expired = isExpired(item.endDate) || !item.isActive;
                    return (
                      <tr key={item.campaignId || item.id || idx} className={expired ? 'expired-row' : ''}>
                        <td>
                          <span className="id-badge">#{item.campaignId || item.id}</span>
                          {expired && <span className="status-badge expired">Expired</span>}
                        </td>
                        <td>
                          <div className="campaign-name">{item.campaignName || "-"}</div>
                          {item.designations?.length > 0 && (
                            <div className="designation-chips">
                              {item.designations.slice(0, 2).map((d) => (
                                <span key={d.Rowid} className="des-chip">{d.Designation}</span>
                              ))}
                              {item.designations.length > 2 && (
                                <span className="des-chip more">+{item.designations.length - 2}</span>
                              )}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="date-range">
                            <span className="date-label">From</span>
                            <span className="date-value">{item.startDate}</span>
                            <span className="date-label">To</span>
                            <span className="date-value">{item.endDate}</span>
                          </div>
                        </td>
                        <td>{item.interviewPlace || "-"}</td>
                        <td>
                          <div className="creator">{item.createdBy || "-"}</div>
                          <div className="created-at">{item.createdAt}</div>
                        </td>
                        <td className="actions-cell">
                          <button
                            className="btn-view"
                            onClick={() => setLinksModalItem(item)}
                          >
                            🔗 View Links
                          </button>
                          <button className="btn-edit" onClick={() => openEdit(item)}>✏️ Edit</button>
                          <button className="btn-delete" onClick={() => openDelete(item)}>🗑️ Disable</button>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6" className="empty-state">
                      <div className="empty-icon">📄</div>
                      <div className="empty-title">No schedules found</div>
                      <div className="empty-subtitle">Create a new schedule to get started</div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Designation Modal (Create) */}
      {desModalOpen && (
        <div className="modal-overlay">
          <div ref={desModalRef} className="modal-container small">
            <div className="modal-header">
              <h3 className="modal-title">Select Designations</h3>
              <button className="modal-close" onClick={() => setDesModalOpen(false)}>×</button>
            </div>
            <div className="modal-search">
              <input
                type="text"
                placeholder="Search designation..."
                value={designationSearch}
                onChange={(e) => setDesignationSearch(e.target.value)}
                className="form-input"
              />
            </div>
            <div className="modal-list">
              {filteredDesOptions.length > 0 ? (
                filteredDesOptions.map((item) => {
                  const checked = formData.designations.some((d) => d.Rowid === item.Rowid);
                  return (
                    <label key={item.Rowid} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleDesignationToggle({ Designation: item.Designation, Rowid: item.Rowid })}
                      />
                      <span>{item.Designation}</span>
                    </label>
                  );
                })
              ) : (
                <div className="empty-list">No designations found</div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setDesModalOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={() => setDesModalOpen(false)}>
                Apply ({formData.designations.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editModalOpen && (
        <div className="modal-overlay">
          <div ref={editModalRef} className="modal-container medium">
            <div className="modal-header">
              <h3 className="modal-title">Edit Interview Schedule</h3>
              <button className="modal-close" onClick={() => setEditModalOpen(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-field">
                  <label className="form-label">Campaign Name <span className="required">*</span></label>
                  <input
                    type="text"
                    name="campaignName"
                    value={editFormData.campaignName}
                    onChange={handleEditChange}
                    className="form-input"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Start Date <span className="required">*</span></label>
                  <input
                    type="date"
                    name="startDate"
                    value={editFormData.startDate}
                    onChange={handleEditChange}
                    className="form-input"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">End Date <span className="required">*</span></label>
                  <input
                    type="date"
                    name="endDate"
                    value={editFormData.endDate}
                    onChange={handleEditChange}
                    min={editFormData.startDate || today}
                    className="form-input"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Interview Place</label>
                  <input
                    type="text"
                    name="interviewPlace"
                    value={editFormData.interviewPlace}
                    onChange={handleEditChange}
                    className="form-input"
                  />
                </div>
                <div className="form-field full-width">
                  <label className="form-label">Designation</label>
                  <button type="button" className="des-trigger" onClick={() => setEditDesModalOpen(true)}>
                    <span>{editFormData.designations.length > 0 ? `${editFormData.designations.length} selected` : "Select designations"}</span>
                    <span>▼</span>
                  </button>
                  {editFormData.designations.length > 0 && (
                    <div className="chips-container">
                      {editFormData.designations.map((d) => (
                        <span key={d.Rowid} className="chip">
                          {d.Designation}
                          <button type="button" className="chip-remove" onClick={() => removeEditDesignation(d.Rowid)}>×</button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setEditModalOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleUpdate} disabled={updating}>
                {updating ? "Updating..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Designation Modal */}
      {editDesModalOpen && (
        <div className="modal-overlay">
          <div ref={editDesModalRef} className="modal-container small">
            <div className="modal-header">
              <h3 className="modal-title">Select Designations</h3>
              <button className="modal-close" onClick={() => setEditDesModalOpen(false)}>×</button>
            </div>
            <div className="modal-search">
              <input
                type="text"
                placeholder="Search designation..."
                value={editDesSearch}
                onChange={(e) => setEditDesSearch(e.target.value)}
                className="form-input"
              />
            </div>
            <div className="modal-list">
              {filteredEditDesOptions.length > 0 ? (
                filteredEditDesOptions.map((item) => {
                  const checked = editFormData.designations.some((d) => d.Rowid === item.Rowid);
                  return (
                    <label key={item.Rowid} className="checkbox-item">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => handleEditDesToggle({ Designation: item.Designation, Rowid: item.Rowid })}
                      />
                      <span>{item.Designation}</span>
                    </label>
                  );
                })
              ) : (
                <div className="empty-list">No designations found</div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setEditDesModalOpen(false)}>Cancel</button>
              <button className="btn-primary" onClick={() => setEditDesModalOpen(false)}>
                Apply ({editFormData.designations.length})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay">
          <div className="modal-container confirm">
            <div className="modal-header warning">
              <h3 className="modal-title">Confirm Disable</h3>
              <button className="modal-close" onClick={() => setDeleteTarget(null)}>×</button>
            </div>
            <div className="modal-body text-center">
              <div className="confirm-icon">🗑️</div>
              <p>Are you sure you want to disable <strong>{deleteTarget?.campaignName}</strong>? This action cannot be undone.</p>
            </div>
            <div className="modal-footer">
              <button className="btn-secondary" onClick={() => setDeleteTarget(null)}>Cancel</button>
              <button className="btn-danger" onClick={handleDelete} disabled={deleting}>
                {deleting ? "Disabling..." : "Yes, Disable"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Links Modal */}
      {linksModalItem && (
        <LinksModal
          item={linksModalItem}
          onClose={() => setLinksModalItem(null)}
          copiedId={copiedId}
          onCopy={copyLink}
          onDownloadQR={downloadQR}
        />
      )}
    </div>
  );
};

/* ─────────────────────────── GLOBAL STYLES ──────────────────────────── */
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,300;14..32,400;14..32,500;14..32,600;14..32,700&display=swap');

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #f3f4f6;
  }

  .app-container {
    min-height: 100vh;
    background: #f9fafb;
  }

  /* Header with requested gradient */
  .header {
    background: linear-gradient(135deg, #064e3b 0%, #065f46 50%, #047857 100%);
    padding: 24px 32px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
  }

  .header-content {
    max-width: 1400px;
    margin: 0 auto;
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    flex-wrap: wrap;
    gap: 20px;
  }

  .title-section {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;
  }

  .title-icon {
    width: 48px;
    height: 48px;
    background: rgba(255,255,255,0.15);
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24px;
  }

  .page-title {
    font-size: 24px;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: -0.3px;
    margin: 0;
  }

  .page-subtitle {
    font-size: 14px;
    color: rgba(255,255,255,0.8);
    margin-top: 4px;
  }

  .breadcrumb {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 13px;
  }

  .breadcrumb-link {
    color: rgba(255,255,255,0.7);
    text-decoration: none;
  }

  .breadcrumb-link:hover {
    color: #ffffff;
  }

  .breadcrumb-sep {
    color: rgba(255,255,255,0.5);
  }

  .breadcrumb-current {
    color: #ffffff;
    font-weight: 600;
  }

  .info-stack {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
  }

  .info-card {
    background: rgba(255,255,255,0.12);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 12px;
    padding: 10px 18px;
    min-width: 180px;
  }

  .info-label {
    font-size: 11px;
    font-weight: 600;
    color: rgba(255,255,255,0.7);
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 4px;
  }

  .info-value {
    font-size: 14px;
    font-weight: 600;
    color: #ffffff;
  }

  /* Main Content */
  .main-content {
    max-width: 1400px;
    margin: 0 auto;
    padding: 32px;
  }

  /* Cards */
  .card {
    background: #ffffff;
    border-radius: 20px;
    border: 1px solid #e5e7eb;
    overflow: hidden;
    margin-bottom: 32px;
    box-shadow: 0 1px 3px rgba(0,0,0,0.05);
  }

  .card-header {
    padding: 20px 24px;
    background: #fafafa;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
    flex-wrap: wrap;
    gap: 16px;
  }

  .card-header-left {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
  }

  .card-icon {
    width: 40px;
    height: 40px;
    background: #f0fdf4;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 18px;
  }

  .card-title {
    font-size: 18px;
    font-weight: 700;
    color: #111827;
    margin: 0;
  }

  .card-subtitle {
    font-size: 13px;
    color: #6b7280;
    margin-top: 2px;
  }

  .count-badge {
    background: #e5e7eb;
    border-radius: 30px;
    padding: 4px 12px;
    font-size: 12px;
    font-weight: 600;
    color: #374151;
  }

  .card-body {
    padding: 24px;
  }

  /* Form */
  .form-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 24px;
  }

  .form-field {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }

  .form-field.full-width {
    grid-column: 1 / -1;
  }

  .form-label {
    font-size: 13px;
    font-weight: 600;
    color: #374151;
  }

  .required {
    color: #ef4444;
  }

  .form-input {
    padding: 10px 14px;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    font-size: 14px;
    font-family: inherit;
    transition: all 0.2s;
    background: #ffffff;
  }

  .form-input:focus {
    outline: none;
    border-color: #059669;
    box-shadow: 0 0 0 3px rgba(5,150,105,0.1);
  }

  .des-trigger {
    width: 100%;
    padding: 10px 14px;
    border: 1.5px solid #e5e7eb;
    border-radius: 10px;
    background: #ffffff;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 14px;
    color: #6b7280;
    cursor: pointer;
    transition: all 0.2s;
  }

  .des-trigger:hover {
    border-color: #059669;
  }

  .chips-container {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    margin-top: 8px;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: #f0fdf4;
    border: 1px solid #a7f3d0;
    border-radius: 30px;
    padding: 4px 10px;
    font-size: 12px;
    font-weight: 500;
    color: #065f46;
  }

  .chip-remove {
    background: none;
    border: none;
    font-size: 16px;
    cursor: pointer;
    color: #065f46;
    padding: 0;
    display: inline-flex;
    align-items: center;
  }

  /* Buttons */
  .btn-primary {
    background: #059669;
    color: white;
    border: none;
    padding: 10px 22px;
    border-radius: 10px;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
    transition: background 0.2s;
  }

  .btn-primary:hover:not(:disabled) {
    background: #047857;
  }

  .btn-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .btn-secondary {
    background: #ffffff;
    border: 1.5px solid #e5e7eb;
    padding: 8px 20px;
    border-radius: 10px;
    font-weight: 500;
    font-size: 13px;
    cursor: pointer;
    transition: background 0.2s;
  }

  .btn-secondary:hover {
    background: #f9fafb;
  }

  .btn-danger {
    background: #dc2626;
    color: white;
    border: none;
    padding: 8px 22px;
    border-radius: 10px;
    font-weight: 600;
    font-size: 13px;
    cursor: pointer;
  }

  .btn-danger:hover:not(:disabled) {
    background: #b91c1c;
  }

  /* Table */
  .table-wrapper {
    overflow-x: auto;
  }

  .data-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
  }

  .data-table th {
    text-align: left;
    padding: 14px 16px;
    background: #f9fafb;
    font-weight: 600;
    color: #4b5563;
    border-bottom: 1px solid #e5e7eb;
  }

  .data-table td {
    padding: 14px 16px;
    border-bottom: 1px solid #f3f4f6;
    vertical-align: top;
  }

  .data-table tbody tr:hover {
    background: #f9fafb;
  }

  .expired-row {
    background: #fef2f2;
    opacity: 0.9;
  }

  .id-badge {
    background: #f3f4f6;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    color: #374151;
    display: inline-block;
  }

  .status-badge {
    display: inline-block;
    margin-left: 8px;
    font-size: 10px;
    padding: 2px 8px;
    border-radius: 20px;
    font-weight: 600;
  }

  .status-badge.expired {
    background: #fee2e2;
    color: #dc2626;
  }

  .campaign-name {
    font-weight: 700;
    color: #111827;
    margin-bottom: 6px;
  }

  .designation-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .des-chip {
    background: #f3f4f6;
    padding: 2px 8px;
    border-radius: 12px;
    font-size: 11px;
    color: #4b5563;
  }

  .des-chip.more {
    background: #e5e7eb;
  }

  .date-range {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }

  .date-label {
    font-size: 10px;
    color: #9ca3af;
    text-transform: uppercase;
  }

  .date-value {
    font-weight: 600;
    color: #111827;
  }

  .creator {
    font-weight: 600;
    color: #111827;
  }

  .created-at {
    font-size: 11px;
    color: #9ca3af;
    margin-top: 2px;
  }

  .actions-cell {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
  }

  .btn-view, .btn-edit, .btn-delete {
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
    border: 1px solid;
    background: white;
  }

  .btn-view {
    border-color: #a7f3d0;
    color: #059669;
  }
  .btn-view:hover {
    background: #f0fdf4;
  }

  .btn-edit {
    border-color: #fcd34d;
    color: #d97706;
  }
  .btn-edit:hover {
    background: #fffbeb;
  }

  .btn-delete {
    border-color: #fecaca;
    color: #dc2626;
  }
  .btn-delete:hover {
    background: #fef2f2;
  }

  /* Search */
  .search-box {
    display: flex;
    align-items: center;
    gap: 8px;
    background: #ffffff;
    border: 1.5px solid #e5e7eb;
    border-radius: 12px;
    padding: 8px 12px;
    min-width: 240px;
  }

  .search-icon {
    font-size: 14px;
    color: #9ca3af;
  }

  .search-input {
    border: none;
    outline: none;
    font-size: 13px;
    width: 100%;
    background: transparent;
  }

  /* Empty State */
  .empty-state {
    text-align: center;
    padding: 60px 20px;
  }

  .empty-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }

  .empty-title {
    font-size: 16px;
    font-weight: 600;
    color: #374151;
  }

  .empty-subtitle {
    font-size: 13px;
    color: #9ca3af;
    margin-top: 4px;
  }

  /* Modal Overlay & Containers */
  .modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0,0,0,0.5);
    backdrop-filter: blur(4px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
    padding: 20px;
  }

  .modal-container {
    background: white;
    border-radius: 20px;
    width: 100%;
    max-width: 500px;
    max-height: 85vh;
    display: flex;
    flex-direction: column;
    overflow: hidden;
    box-shadow: 0 20px 35px rgba(0,0,0,0.2);
  }

  .modal-container.small { max-width: 420px; }
  .modal-container.medium { max-width: 640px; }
  .modal-container.confirm { max-width: 400px; }

  .modal-header {
    padding: 18px 20px;
    background: #ffffff;
    border-bottom: 1px solid #e5e7eb;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .modal-header.warning {
    background: #fef2f2;
  }

  .modal-title {
    font-size: 18px;
    font-weight: 700;
    color: #111827;
    margin: 0;
  }

  .modal-sub {
    font-size: 13px;
    color: #6b7280;
    margin-top: 4px;
  }

  .expired-chip {
    background: #fee2e2;
    color: #dc2626;
    border-radius: 20px;
    padding: 2px 8px;
    font-size: 10px;
    font-weight: 600;
    margin-left: 10px;
  }

  .modal-close {
    background: none;
    border: none;
    font-size: 24px;
    cursor: pointer;
    color: #9ca3af;
    padding: 0;
    width: 32px;
    height: 32px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 8px;
  }

  .modal-close:hover {
    background: #f3f4f6;
  }

  .modal-search {
    padding: 16px 20px;
    border-bottom: 1px solid #f3f4f6;
  }

  .modal-list {
    overflow-y: auto;
    flex: 1;
    padding: 8px 0;
  }

  .checkbox-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 20px;
    cursor: pointer;
    font-size: 14px;
    border-bottom: 1px solid #f3f4f6;
  }

  .checkbox-item:hover {
    background: #f9fafb;
  }

  .empty-list {
    text-align: center;
    padding: 40px;
    color: #9ca3af;
  }

  .modal-footer {
    padding: 16px 20px;
    border-top: 1px solid #e5e7eb;
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }

  .modal-body {
    padding: 20px;
    overflow-y: auto;
  }

  .modal-body.text-center {
    text-align: center;
  }

  .confirm-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }

  /* Links Modal specific */
  .links-section, .qr-section {
    margin-bottom: 24px;
  }

  .section-title {
    font-size: 13px;
    font-weight: 700;
    color: #6b7280;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    margin-bottom: 12px;
  }

  .links-stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .link-card {
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    padding: 14px;
    background: #fafafa;
  }

  .link-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 10px;
  }

  .link-badge {
    background: #f0fdf4;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 12px;
    font-weight: 600;
    color: #059669;
  }

  .na-badge {
    background: #f3f4f6;
    padding: 4px 10px;
    border-radius: 20px;
    font-size: 11px;
    color: #9ca3af;
  }

  .link-url-box {
    background: #ffffff;
    border: 1px solid #e5e7eb;
    border-radius: 10px;
    padding: 8px 12px;
    margin-bottom: 10px;
  }

  .link-url {
    width: 100%;
    border: none;
    outline: none;
    font-size: 12px;
    font-family: monospace;
    background: transparent;
  }

  .link-actions {
    display: flex;
    gap: 8px;
  }

  .copy-btn {
    background: #059669;
    color: white;
    border: none;
    padding: 6px 14px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
  }

  .copy-btn.copied {
    background: #047857;
  }

  .open-link {
    padding: 6px 14px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    font-size: 12px;
    text-decoration: none;
    color: #374151;
  }

  .expired-link-badge {
    display: inline-block;
    background: #fee2e2;
    color: #dc2626;
    font-size: 11px;
    padding: 4px 10px;
    border-radius: 20px;
  }

  .qr-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
    gap: 16px;
  }

  .qr-card {
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 14px;
    padding: 16px;
    text-align: center;
  }

  .qr-badge {
    font-size: 13px;
    font-weight: 600;
    margin-bottom: 12px;
    color: #374151;
  }

  .qr-code {
    display: flex;
    justify-content: center;
    margin-bottom: 12px;
  }

  .download-qr-btn {
    background: #059669;
    color: white;
    border: none;
    padding: 6px 12px;
    border-radius: 8px;
    font-size: 11px;
    font-weight: 500;
    cursor: pointer;
  }

  .download-qr-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .spinner {
    width: 32px;
    height: 32px;
    border: 3px solid #e5e7eb;
    border-top-color: #059669;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
    margin: 0 auto 12px;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .main-content {
      padding: 20px;
    }
    .card-header {
      flex-direction: column;
      align-items: flex-start;
    }
    .form-grid {
      grid-template-columns: 1fr;
    }
    .actions-cell {
      flex-direction: column;
    }
  }
`;

export default Interviewplan;