// src/pages/Recruitmentpages/Selectedappointed.jsx

import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
import axios from "axios";
import {
  Search,
  BriefcaseFill,
  CalendarEventFill,
  PeopleFill,
  ClockFill,
  MegaphoneFill,
  EyeFill,
  CameraFill,
  Whatsapp,
  PersonPlusFill,
  ExclamationCircleFill,
  XLg,
  PersonBadgeFill,
  ShieldLockFill,
  CheckCircleFill,
  PencilSquare,
} from "react-bootstrap-icons";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

// -------------------- HELPERS --------------------
const getApiClient = () => {
  const token = localStorage.getItem("token");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

const getUserRole = () => (localStorage.getItem("role") || "").toLowerCase();
const hasRole = (roles) =>
  roles.map((r) => r.toLowerCase()).includes(getUserRole());

// Normalize candidate (matches backend SQL)
const normalizeCandidate = (item) => ({
  id: item.CandidateId || item.PhoneNo || "",
  profileId: item.CandidateId || "",
  name: item.CandidateName || (item.name ? item.name : "-"),
  phone: item.PhoneNo || "",
  email: item.EmailId || "-",
  currentLocation: item.CurrentLocation || "-",
  designation: item.Designation || "-",
  campaignName: item.CampaignName || "-",
  totalYearsExperience: Number(item.TotalYearsOfExperience ?? 0),
  interviewDate: item.InterviewDate || "",
  interviewTime: item.InterviewTime || "",
  status: item.Status || "Selected-Appointed",
  currentCompany: item.CurrentCompany || "",
  expectedSalary: item.ExpectedSalary || "",
  startDate: item.StartDate || "",
  endDate: item.EndDate || "",
  interviewPlace: item.InterviewPlace || "",
  isImageCaptured: false,
  photo: "",
});

// Fetch image status for a single phone
const fetchImageStatusForPhone = async (phone) => {
  try {
    const rawPhone = String(phone).replace(/\D/g, "");
    if (!rawPhone || rawPhone.length < 10) return null;
    const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/enrollment/image-status?phone=${rawPhone}`;
    const response = await axios.get(apiUrl);
    if (response.data?.success && response.data?.content) {
      return {
        isImageCaptured: response.data.content.IsImageCaptured === true,
        photo: response.data.content.Photo || null,
      };
    }
    return null;
  } catch (err) {
    console.error(`Image status failed for ${phone}:`, err);
    return null;
  }
};

const enrichWithImageStatus = async (candidatesList) => {
  const enriched = await Promise.all(
    candidatesList.map(async (candidate) => {
      const status = await fetchImageStatusForPhone(candidate.phone);
      if (status) {
        return {
          ...candidate,
          isImageCaptured: status.isImageCaptured,
          photo: status.photo || candidate.photo,
        };
      }
      return candidate;
    })
  );
  return enriched;
};

// Status badge for image capture
const StatusBadge = ({ isImageCaptured }) => {
  if (isImageCaptured) {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          background: "#d1fae5",
          color: "#065f46",
          fontWeight: 700,
          fontSize: 11,
          padding: "4px 10px",
          borderRadius: 20,
          border: "1px solid #6ee7b7",
        }}
      >
        <CameraFill size={10} /> Completed
      </span>
    );
  } else {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          background: "#ffedd5",
          color: "#9a3412",
          fontWeight: 700,
          fontSize: 11,
          padding: "4px 10px",
          borderRadius: 20,
          border: "1px solid #fdba74",
        }}
      >
        <ClockFill size={10} /> Pending Image
      </span>
    );
  }
};

// ---------- Create Employee Modal (unchanged) ----------
const CreateEmployeeModal = ({ candidate, onClose, onSave }) => {
  const api = useMemo(() => getApiClient(), []);
  const canSave = hasRole(["hr", "admin"]);

  const [form, setForm] = useState({
    name: candidate?.name || "",
    phone: candidate?.phone || "",
    email: candidate?.email === "-" ? "" : candidate?.email || "",
    photo: candidate?.photo || "",
    department: candidate?.department || "",
    designation: candidate?.designation === "-" ? "" : candidate?.designation || "",
    joiningDate: new Date().toISOString().slice(0, 10),
    employeeId: "",
    salary: candidate?.expectedSalary || "",
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!canSave) {
      toast.error("Only HR/Admin can create employees");
      return;
    }
    if (!form.name || !form.phone) {
      toast.error("Name and Phone are required");
      return;
    }
    try {
      setSaving(true);
      await api.post("/employee_basic/createEmployee", {
        EmployeeName: form.name,
        PhoneNo: form.phone,
        EmailId: form.email,
        Photo: form.photo,
        Department: form.department,
        Designation: form.designation,
        DateOfJoining: form.joiningDate,
        EmployeeId: form.employeeId,
        Salary: form.salary,
        CandidatePhone: candidate?.phone,
      });
      toast.success("Employee created successfully!");
      onSave?.();
      onClose();
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to create employee");
    } finally {
      setSaving(false);
    }
  };

  const field = (label, key, type = "text", readOnly = false) => (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.5px" }}>
        {label}
      </label>
      <input
        type={type}
        value={form[key]}
        readOnly={readOnly}
        onChange={(e) => !readOnly && setForm((p) => ({ ...p, [key]: e.target.value }))}
        style={{
          border: readOnly ? "1.5px solid #e5e7eb" : "1.5px solid #d1d5db",
          borderRadius: 9,
          padding: "9px 12px",
          fontSize: 13,
          background: readOnly ? "#f9fafb" : "#fff",
          color: "#111827",
          outline: "none",
          transition: "border 0.2s",
        }}
      />
    </div>
  );

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.55)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: 20 }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 560, boxShadow: "0 25px 60px rgba(0,0,0,0.25)", overflow: "hidden" }}>
        <div style={{ background: "linear-gradient(135deg,#064e3b,#047857)", padding: "20px 24px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(255,255,255,0.2)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <PersonBadgeFill size={18} color="#fff" />
            </div>
            <div>
              <div style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Create Employee</div>
              <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>{candidate?.name}</div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: "rgba(255,255,255,0.15)", border: "none", borderRadius: 8, width: 32, height: 32, cursor: "pointer" }}>
            <XLg size={14} color="#fff" />
          </button>
        </div>
        {!canSave && (
          <div style={{ margin: "16px 24px 0", padding: "10px 14px", background: "#fef3c7", border: "1px solid #fcd34d", borderRadius: 10, display: "flex", alignItems: "center", gap: 8 }}>
            <ShieldLockFill size={14} color="#92400e" />
            <span style={{ fontSize: 12, color: "#92400e", fontWeight: 600 }}>HR or Admin role required to create employees</span>
          </div>
        )}
        {form.photo && (
          <div style={{ display: "flex", justifyContent: "center", paddingTop: 20 }}>
            <img src={form.photo} alt="candidate" style={{ width: 80, height: 80, borderRadius: 16, objectFit: "cover", border: "3px solid #bbf7d0" }} />
          </div>
        )}
        <div style={{ padding: "20px 24px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          {field("Full Name", "name")}
          {field("Phone", "phone", "tel")}
          {field("Email", "email", "email")}
          {field("Employee ID", "employeeId")}
          {field("Department", "department")}
          {field("Designation", "designation")}
          {field("Date of Joining", "joiningDate", "date")}
          {field("Salary", "salary")}
        </div>
        <div style={{ padding: "16px 24px", borderTop: "1px solid #f0fdf4", display: "flex", justifyContent: "flex-end", gap: 10 }}>
          <button onClick={onClose} style={{ padding: "9px 20px", borderRadius: 9, border: "1.5px solid #d1d5db", background: "#fff", color: "#374151", fontWeight: 600, fontSize: 13, cursor: "pointer" }}>Cancel</button>
          <button onClick={handleSave} disabled={saving || !canSave} style={{ padding: "9px 24px", borderRadius: 9, border: "none", background: canSave ? "linear-gradient(135deg,#16a34a,#15803d)" : "#d1d5db", color: "#fff", fontWeight: 700, fontSize: 13, cursor: canSave && !saving ? "pointer" : "not-allowed", display: "flex", alignItems: "center", gap: 7 }}>
            {saving ? "Creating…" : <><PersonPlusFill size={14} /> Create Employee</>}
          </button>
        </div>
      </div>
    </div>
  );
};

// ---------- WhatsApp helper ----------
// const sendWhatsAppTemplate = async (candidate) => {
//   const accessToken = import.meta.env.VITE_WHATSAPP_ACCESS_TOKEN;
//   const phoneNumberId = import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID;

//   if (!accessToken || !phoneNumberId) {
//     toast.error("WhatsApp API credentials not configured.");
//     return false;
//   }

//   const phone = String(candidate.phone || "").replace(/\D/g, "");
//   if (!phone || phone.length < 10) {
//     toast.error("Invalid phone number.");
//     return false;
//   }

//   const finalPhone = phone.length === 10 ? `91${phone}` : phone;
//   const link = `${import.meta.env.VITE_APP_URL || window.location.origin}/capture-image?phone=${phone}`;

//   try {
//     await axios.post(
//       `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
//       {
//         messaging_product: "whatsapp",
//         to: finalPhone,
//         type: "template",
//         template: {
//           name: "employee_image_capture",
//           language: { code: "en" },
//           components: [
//             {
//               type: "body",
//               parameters: [
//                 { type: "text", text: candidate.name || "-" },
//                 { type: "text", text: link },
//               ],
//             },
//           ],
//         },
//       },
//       {
//         headers: {
//           Authorization: `Bearer ${accessToken}`,
//           "Content-Type": "application/json",
//         },
//         timeout: 30000,
//       }
//     );
//     toast.success("Joining request sent via WhatsApp!");
//     return true;
//   } catch (error) {
//     console.error("WhatsApp API error:", error?.response?.data || error);
//     toast.error("Failed to send WhatsApp message. Check console.");
//     return false;
//   }
// };

// ---------- WhatsApp helper (backend encrypted link) ----------
const sendWhatsAppTemplate = async (candidate) => {
  try {
    const api = getApiClient(); // already has auth token
    const response = await api.post("/whatsapp/send-joining-link", {
      phone: candidate.phone,
      candidateName: candidate.name,
      campaignId: candidate.campaignId,
    });
    if (response.data.success) {
      toast.success("Joining request sent via WhatsApp!");
      return true;
    } else {
      toast.error("Failed to send, please try again.");
      return false;
    }
  } catch (error) {
    console.error("WhatsApp send error:", error?.response?.data || error);
    toast.error(error?.response?.data?.error || "Failed to send WhatsApp message");
    return false;
  }
};
// ---------- Custom UI Components (matching the pattern) ----------

// SearchableSelect – for Campaign dropdown (string options, dark theme, clearable)
const SearchableSelect = ({ options, value, onChange, placeholder = "Search or select…", disabled }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const filtered = options.filter((o) => o.toLowerCase().includes(query.toLowerCase()));

  const handleClear = (e) => {
    e.stopPropagation();
    onChange(null);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <div
        onClick={() => { if (!disabled) { setOpen(o => !o); setTimeout(() => inputRef.current?.focus(), 50); } }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 36, padding: "0 10px",
          background: "transparent",
          border: "1.5px solid rgba(255,255,255,0.3)",
          borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 13, color: value ? "#ffffff" : "#94a3b8",
          transition: "all .15s",
        }}
      >
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {value || placeholder}
        </span>
        {value && !disabled && (
          <span
            onClick={handleClear}
            style={{
              cursor: "pointer",
              marginRight: 6,
              display: "flex",
              alignItems: "center",
              color: "#94a3b8",
              fontSize: 14,
              fontWeight: "bold",
              padding: "0 3px",
            }}
            title="Clear selection"
          >
            ✕
          </span>
        )}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"
          style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 300,
          background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 10,
          boxShadow: "0 8px 24px rgba(0,0,0,0.10)", overflow: "hidden",
        }}>
          <div style={{ padding: "6px 8px", borderBottom: "1px solid #f1f5f9" }}>
            <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Type to search…"
              style={{ width: "100%", border: "none", outline: "none", fontSize: 13, padding: "4px 6px", background: "#f8fafc", borderRadius: 6, color: "#0f172a" }}
            />
          </div>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            {filtered.length === 0
              ? <div style={{ padding: "10px 14px", fontSize: 12, color: "#94a3b8", textAlign: "center" }}>No results</div>
              : filtered.map((o, i) => (
                <div key={i}
                  onMouseDown={e => { e.preventDefault(); onChange(o); setOpen(false); setQuery(""); }}
                  style={{
                    padding: "9px 14px", fontSize: 13, cursor: "pointer",
                    background: value === o ? "#f0fdf4" : "transparent",
                    color: value === o ? "#0f766e" : "#0f172a",
                    fontWeight: value === o ? 600 : 400,
                    borderLeft: value === o ? "3px solid #0f766e" : "3px solid transparent",
                  }}
                  onMouseEnter={e => { if (value !== o) e.target.style.background = "#f8fafc"; }}
                  onMouseLeave={e => { if (value !== o) e.target.style.background = "transparent"; }}
                >{o}</div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

// CustomSelect – for Experience & Tab selection (value-label pairs, dark theme, clearable)
const CustomSelect = ({ options = [], value, onChange, placeholder = "Select option", disabled }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const normalisedOptions = options.map(opt =>
    typeof opt === "string" ? { value: opt, label: opt } : opt
  );
  const selectedOption = normalisedOptions.find(opt => opt.value === value);
  const displayValue = selectedOption ? selectedOption.label : "";

  useEffect(() => {
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleClear = (e) => {
    e.stopPropagation();
    onChange(null);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <div
        onClick={() => { if (!disabled) setOpen(o => !o); }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 36, padding: "0 10px",
          background: "transparent",
          border: "1.5px solid rgba(255,255,255,0.3)",
          borderRadius: 8,
          cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 13,
          color: value ? "#fff" : "rgba(255,255,255,0.7)",
          transition: "all .15s",
        }}
      >
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {displayValue || placeholder}
        </span>
        {value && !disabled && (
          <span
            onClick={handleClear}
            style={{
              cursor: "pointer",
              marginRight: 6,
              display: "flex",
              alignItems: "center",
              color: "rgba(255,255,255,0.8)",
              fontSize: 14,
              fontWeight: "bold",
              padding: "0 3px",
            }}
            title="Clear selection"
          >
            ✕
          </span>
        )}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.8)" strokeWidth="2"
          style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 300,
          background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 10,
          boxShadow: "0 8px 24px rgba(0,0,0,0.10)", overflow: "hidden",
        }}>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            {normalisedOptions.length === 0 ? (
              <div style={{ padding: "10px 14px", fontSize: 12, color: "#94a3b8", textAlign: "center" }}>No options</div>
            ) : (
              normalisedOptions.map((opt, i) => (
                <div key={i}
                  onMouseDown={e => { e.preventDefault(); onChange(opt.value); setOpen(false); }}
                  style={{
                    padding: "9px 14px", fontSize: 13, cursor: "pointer",
                    background: value === opt.value ? "#f0fdf4" : "transparent",
                    color: value === opt.value ? "#0f766e" : "#0f172a",
                    fontWeight: value === opt.value ? 600 : 400,
                    borderLeft: value === opt.value ? "3px solid #0f766e" : "3px solid transparent",
                  }}
                  onMouseEnter={e => { if (value !== opt.value) e.target.style.background = "#f8fafc"; }}
                  onMouseLeave={e => { if (value !== opt.value) e.target.style.background = "transparent"; }}
                >
                  {opt.label}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};

// ---------- MAIN COMPONENT ----------
const Selectedappointed = () => {
  const navigate = useNavigate();
  const api = useMemo(() => getApiClient(), []);
  const userRole = getUserRole();

  const [candidates, setCandidates] = useState([]);
  const [campaignOptions, setCampaignOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  // Tab replaced by dropdown value
  const [activeTab, setActiveTab] = useState("all");
  const [searchText, setSearchText] = useState("");
  const [campaignFilter, setCampaignFilter] = useState("All");
  const [experienceFilter, setExperienceFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const recordsPerPage = 15;
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [sendingWhatsApp, setSendingWhatsApp] = useState(null);

  // Fetch candidates (with proper response handling)
  const fetchCandidates = useCallback(async () => {
    try {
      setLoading(true);
      const res = await api.get("/interview_schedule/Selectedappointed");
      let rows = res?.data?.content;
      if (Array.isArray(rows) && rows.length > 0 && Array.isArray(rows[0])) {
        rows = rows[0];
      } else {
        rows = res?.data?.data || res?.data?.candidates || [];
      }
      if (!Array.isArray(rows)) rows = [];
      let normalized = rows.map(normalizeCandidate);
      normalized = await enrichWithImageStatus(normalized);
      setCandidates(normalized);
    } catch (err) {
      console.error("Error fetching candidates:", err);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  }, [api]);

  const fetchCampaignNames = useCallback(async () => {
    try {
      const res = await api.get("/interview_plan/getCampaignNames");
      const rows = res?.data?.content || [];
      setCampaignOptions(
        Array.isArray(rows)
          ? rows.map((i) => (typeof i === "string" ? i : i?.CampaignName || "")).filter(Boolean)
          : []
      );
    } catch {
      setCampaignOptions([]);
    }
  }, [api]);

  useEffect(() => {
    fetchCandidates();
    fetchCampaignNames();
  }, [fetchCandidates, fetchCampaignNames]);

  const handleViewCandidate = (candidate) => {
    navigate("/onboarding", { state: { candidate } });
  };

  const handleSendWhatsApp = async (candidate) => {
    if (sendingWhatsApp) {
      toast.warning("Please wait for the previous request to complete.");
      return;
    }
    setSendingWhatsApp(candidate.id);
    await sendWhatsAppTemplate(candidate);
    setSendingWhatsApp(null);
    setTimeout(() => fetchCandidates(), 5000);
  };

  const uniqueCampaigns = useMemo(
    () => ["All", ...Array.from(new Set(campaignOptions.filter(Boolean)))],
    [campaignOptions]
  );

  // Filter logic (using interviewDate)
  const baseFiltered = useMemo(() => {
    const text = searchText.toLowerCase().trim();
    return candidates.filter((c) => {
      const matchSearch = !text || [c.id, c.name, c.phone, c.email, c.designation, c.campaignName, c.status].join(" ").toLowerCase().includes(text);
      const matchCampaign = campaignFilter === "All" || c.campaignName === campaignFilter;
      const exp = Number(c.totalYearsExperience || 0);
      const matchExp = experienceFilter === "All" ? true
        : experienceFilter === "0-1" ? exp >= 0 && exp <= 1
          : experienceFilter === "1-3" ? exp > 1 && exp <= 3
            : experienceFilter === "3-5" ? exp > 3 && exp <= 5
              : experienceFilter === "5+" ? exp > 5 : true;
      const matchDate = !dateFilter ? true : (c.interviewDate || "").slice(0, 10) === dateFilter;
      return matchSearch && matchCampaign && matchExp && matchDate;
    });
  }, [candidates, searchText, campaignFilter, experienceFilter, dateFilter]);

  const tabCounts = useMemo(() => ({
    all: baseFiltered.length,
    captured: baseFiltered.filter((c) => c.isImageCaptured).length,
    noncaptured: baseFiltered.filter((c) => !c.isImageCaptured).length,
  }), [baseFiltered]);

  const filteredCandidates = useMemo(() => {
    if (activeTab === "captured") return baseFiltered.filter((c) => c.isImageCaptured);
    if (activeTab === "noncaptured") return baseFiltered.filter((c) => !c.isImageCaptured);
    return baseFiltered;
  }, [baseFiltered, activeTab]);

  const totalPages = Math.ceil(filteredCandidates.length / recordsPerPage) || 1;
  const paginatedCandidates = filteredCandidates.slice((currentPage - 1) * recordsPerPage, currentPage * recordsPerPage);

  useEffect(() => { setCurrentPage(1); }, [searchText, campaignFilter, experienceFilter, dateFilter, activeTab]);

  // Styles for filter elements (matching the pattern)
  const filterInputStyle = {
    background: "transparent",
    border: "1.5px solid rgba(255,255,255,0.3)",
    borderRadius: 10,
    padding: "7px 10px 7px 32px",
    fontSize: 12,
    color: "#fff",
    outline: "none",
    width: "100%",
    height: 36,
    boxSizing: "border-box",
  };
  const filterLabelStyle = {
    display: "block",
    fontSize: 10,
    fontWeight: 700,
    color: "rgba(255,255,255,0.7)",
    marginBottom: 5,
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  };
  const filterIconStyle = {
    position: "absolute",
    left: 10,
    top: "50%",
    transform: "translateY(-50%)",
    color: "rgba(255,255,255,0.8)",
    pointerEvents: "none",
  };

  const actionBtn = (onClick, icon, label, bg, disabled = false) => (
    <button onClick={onClick} disabled={disabled} title={label} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "5px 11px", borderRadius: 8, border: "none", background: disabled ? "#e5e7eb" : bg, color: disabled ? "#9ca3af" : "#fff", fontWeight: 700, fontSize: 11, cursor: disabled ? "not-allowed" : "pointer", transition: "opacity 0.15s", whiteSpace: "nowrap" }}>
      {icon} {label}
    </button>
  );

  return (
    <div style={{ backgroundColor: "#fff", minHeight: "100vh", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
      <div style={{ padding: "16px 28px 36px" }}>
        <div style={{ background: "#fff", borderRadius: 20, boxShadow: "0 4px 32px rgba(6,78,59,0.12)", overflow: "hidden", border: "1px solid #e5e7eb" }}>
          {/* Header with gradient */}
          <div style={{ background: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)", padding: "16px 24px 18px" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 15 }}>Selected-Appointed</span>
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <span style={{ background: "rgba(255,255,255,0.18)", border: "1.5px solid rgba(255,255,255,0.3)", borderRadius: 20, padding: "4px 12px", fontSize: 11, fontWeight: 700, color: "#fff", display: "inline-flex", alignItems: "center", gap: 5 }}>
                  <ShieldLockFill size={11} /> {userRole || "Guest"}
                </span>
                <span style={{ background: "rgba(255,255,255,0.18)", border: "1.5px solid rgba(255,255,255,0.3)", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#fff", display: "inline-flex", alignItems: "center", gap: 6 }}>
                  <PeopleFill size={13} /> {candidates.length} Total
                </span>
              </div>
            </div>

            {/* Filters grid (3 columns + optional date clear) */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10 }}>
              {/* Search with clear button */}
              <div>
                <label style={filterLabelStyle}>Search</label>
                <div style={{ position: "relative" }}>
                  <span style={filterIconStyle}><Search size={12} /></span>
                  <input
                    type="text"
                    placeholder="Search candidate…"
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    style={filterInputStyle}
                  />
                  {searchText && (
                    <span
                      onClick={() => setSearchText("")}
                      style={{
                        position: "absolute",
                        right: 10,
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                        color: "rgba(255,255,255,0.8)",
                        fontSize: 14,
                        fontWeight: "bold",
                        zIndex: 2,
                      }}
                      title="Clear search"
                    >
                      ✕
                    </span>
                  )}
                </div>
              </div>

              {/* Campaign – SearchableSelect */}
              <div>
                <label style={filterLabelStyle}>Campaign</label>
                <SearchableSelect
                  options={uniqueCampaigns.filter(c => c !== "All")}
                  value={campaignFilter === "All" ? "" : campaignFilter}
                  onChange={(selected) => {
                    const campaignName = selected || "All";
                    setCampaignFilter(campaignName);
                  }}
                  placeholder="Select campaign..."
                  disabled={false}
                />
              </div>

              {/* Experience – CustomSelect */}
              <div>
                <label style={filterLabelStyle}>Experience</label>
                <CustomSelect
                  options={[
                    { value: "All", label: "All" },
                    { value: "0-1", label: "0 – 1 Years" },
                    { value: "1-3", label: "1 – 3 Years" },
                    { value: "3-5", label: "3 – 5 Years" },
                    { value: "5+", label: "5+ Years" }
                  ]}
                  value={experienceFilter}
                  onChange={(val) => setExperienceFilter(val || "All")}
                  placeholder="Select experience..."
                  disabled={false}
                />
              </div>

              {/* Date filter with inline clear button */}
              {/* <div>
                <label style={filterLabelStyle}>Interview Date</label>
                <div style={{ position: "relative" }}>
                  <span style={filterIconStyle}><CalendarEventFill size={12} /></span>
                  <input
                    type="date"
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    style={{ ...filterInputStyle, colorScheme: "dark", paddingRight: dateFilter ? "28px" : "10px" }}
                  />
                  {dateFilter && (
                    <span
                      onClick={() => setDateFilter("")}
                      style={{
                        position: "absolute",
                        right: 10,
                        top: "50%",
                        transform: "translateY(-50%)",
                        cursor: "pointer",
                        color: "rgba(255,255,255,0.8)",
                        fontSize: 14,
                        fontWeight: "bold",
                        zIndex: 2,
                      }}
                      title="Clear date"
                    >
                      ✕
                    </span>
                  )}
                </div>
              </div> */}
              {/*Filter by image status  */}
              <div>
                <label style={filterLabelStyle}>Filter by image status</label>
                <CustomSelect
                  options={[
                    { value: "all", label: `All` },
                    { value: "captured", label: `Image Captured (${tabCounts.captured})` },
                    { value: "noncaptured", label: `Pending Image (${tabCounts.noncaptured})` },
                  ]}
                  value={activeTab}
                  onChange={(val) => setActiveTab(val || "all")}
                  placeholder="Select status"
                  disabled={false}
                />
              </div>



            </div>
          </div>

          {/* Table */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, minWidth: 1000 }}>
              <thead>
                <tr style={{ background: "#f0fdf4", borderBottom: "2px solid #bbf7d0" }}>
                  {["S.No", "Candidate", "Campaign", "Designation", "Experience", "Image Status", "Joining Formality"].map((h) => (
                    <th key={h} style={{ padding: "12px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#15803d", letterSpacing: "0.7px", textTransform: "uppercase", whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan="7" style={{ textAlign: "center", padding: 60 }}>Loading…</td></tr>
                ) : paginatedCandidates.length > 0 ? (
                  paginatedCandidates.map((c, index) => (
                    <tr key={c.id || index} style={{ borderBottom: "1px solid #dcfce7", background: index % 2 === 0 ? "#fff" : "#f9fafb" }}>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ width: 28, height: 28, borderRadius: 7, background: "linear-gradient(135deg,#ecfdf5,#d1fae5)", border: "1px solid #a7f3d0", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 11, color: "#065f46" }}>
                          {(currentPage - 1) * recordsPerPage + index + 1}
                        </div>
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          {c.photo ? (
                            <img src={c.photo} alt={c.name} style={{ width: 34, height: 34, borderRadius: 9, objectFit: "cover", border: "2px solid #bbf7d0", flexShrink: 0 }} />
                          ) : (
                            <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(135deg,#16a34a,#15803d)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#fff", flexShrink: 0 }}>
                              {c.name?.charAt(0)?.toUpperCase() || "C"}
                            </div>
                          )}
                          <div>
                            <div style={{ fontWeight: 700, color: "#111827", fontSize: 13 }}>{c.name || "-"}</div>
                            <div style={{ fontSize: 11, color: "#6b7280" }}>{c.phone}</div>
                            <div style={{ fontSize: 11, color: "#9ca3af" }}>{c.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <span style={{ background: "#dcfce7", color: "#166534", border: "1px solid #bbf7d0", fontWeight: 600, fontSize: 11, padding: "3px 10px", borderRadius: 20 }}>{c.campaignName || "-"}</span>
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <span style={{ background: "#f0fdf4", color: "#166534", border: "1px solid #bbf7d0", fontWeight: 600, fontSize: 11, padding: "3px 10px", borderRadius: 20 }}>{c.designation || "-"}</span>
                      </td>
                      <td style={{ padding: "11px 14px" }}>
                        <span style={{ background: "#f0fdf4", color: "#166534", fontWeight: 600, fontSize: 11, padding: "3px 10px", borderRadius: 20, border: "1px solid #bbf7d0" }}>{c.totalYearsExperience || 0} Yrs</span>
                      </td>
                      <td style={{ padding: "11px 14px" }}><StatusBadge isImageCaptured={c.isImageCaptured} /></td>
                      <td style={{ padding: "11px 14px" }}>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {!c.isImageCaptured && actionBtn(
                            () => handleSendWhatsApp(c),
                            <Whatsapp size={12} />,
                            sendingWhatsApp === c.id ? "Sending…" : "Pending",
                            "#ff7300",
                            sendingWhatsApp === c.id
                          )}
                          {c.isImageCaptured && actionBtn(
                            null,
                            <CheckCircleFill size={12} />,
                            "Completed",
                            "#16a34a",
                            true
                          )}
                          {actionBtn(
                            () => handleViewCandidate(c),
                            <PencilSquare size={12} />,
                            "Form",
                            "#0ea5e9"
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan="7" style={{ textAlign: "center", padding: 64 }}>No candidates found</td></tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div style={{ padding: "12px 24px", borderTop: "1px solid #bbf7d0", background: "#f0fdf4", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 12, color: "#6b7280" }}>
              Showing <strong>{filteredCandidates.length === 0 ? 0 : (currentPage - 1) * recordsPerPage + 1}</strong> – <strong>{Math.min(currentPage * recordsPerPage, filteredCandidates.length)}</strong> of <strong>{filteredCandidates.length}</strong> records
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} style={{ padding: "5px 12px", borderRadius: 7, border: "1.5px solid #bbf7d0", background: currentPage === 1 ? "#f0fdf4" : "#fff", color: currentPage === 1 ? "#9ca3af" : "#166534", fontWeight: 600, fontSize: 12, cursor: currentPage === 1 ? "not-allowed" : "pointer" }}>‹ Prev</button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button key={page} onClick={() => setCurrentPage(page)} style={{ width: 30, height: 30, borderRadius: 7, border: page === currentPage ? "none" : "1.5px solid #bbf7d0", background: page === currentPage ? "linear-gradient(135deg,#16a34a,#15803d)" : "#fff", color: page === currentPage ? "#fff" : "#166534", fontWeight: 700, fontSize: 12, cursor: "pointer" }}>{page}</button>
              ))}
              <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} style={{ padding: "5px 12px", borderRadius: 7, border: "1.5px solid #bbf7d0", background: currentPage === totalPages ? "#f0fdf4" : "#fff", color: currentPage === totalPages ? "#9ca3af" : "#166534", fontWeight: 600, fontSize: 12, cursor: currentPage === totalPages ? "not-allowed" : "pointer" }}>Next ›</button>
            </div>
          </div>
        </div>
      </div>
      {showEmployeeModal && selectedCandidate && (
        <CreateEmployeeModal candidate={selectedCandidate} onClose={() => { setShowEmployeeModal(false); setSelectedCandidate(null); }} onSave={fetchCandidates} />
      )}
      <style>{`
        @keyframes cl-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        select option { background: #064e3b; color: #fff; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1); opacity: 0.7; cursor: pointer; }
      `}</style>
    </div>
  );
};

export default Selectedappointed;