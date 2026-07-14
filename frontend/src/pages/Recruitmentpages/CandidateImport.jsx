

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { CloudArrowUpFill, Download, PersonPlus, FileEarmarkSpreadsheet, JournalCheck } from "react-bootstrap-icons";
import axios from "axios";
import { toast } from "react-toastify";

// ================== Reusable UI Primitives ==================
const getApiClient = () => {
  const token = localStorage.getItem("token");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// SearchableSelect (improved z-index & no overflow clipping)
const SearchableSelect = ({ options, value, onChange, placeholder = "Search or select…", disabled }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) { setOpen(false); setQuery(""); } };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const filtered = options.filter(o => o.toLowerCase().includes(query.toLowerCase()));

  return (
    <div ref={wrapRef} style={{ position: "relative", overflow: "visible" }}>
      <div
        onClick={() => { if (!disabled) { setOpen(o => !o); setTimeout(() => inputRef.current?.focus(), 50); } }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 38, padding: "0 10px", background: disabled ? "#f8fafc" : "#fff",
          border: "1.5px solid", borderColor: open ? "#0f766e" : "#e2e8f0",
          borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 13, color: value ? "#0f172a" : "#94a3b8",
          boxShadow: open ? "0 0 0 3px rgba(15,118,110,0.08)" : "none",
          transition: "all .15s",
        }}
      >
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {value || placeholder}
        </span>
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

const CustomSelect = ({ options = [], value, onChange, placeholder = "Select option", disabled }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={wrapRef} style={{ position: "relative", overflow: "visible" }}>
      <div
        onClick={() => { if (!disabled) setOpen(o => !o); }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 38, padding: "0 10px", background: disabled ? "#f8fafc" : "#fff",
          border: "1.5px solid", borderColor: open ? "#0f766e" : "#e2e8f0",
          borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 13, color: value ? "#0f172a" : "#94a3b8",
          boxShadow: open ? "0 0 0 3px rgba(15,118,110,0.08)" : "none",
          transition: "all .15s",
        }}
      >
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {value || placeholder}
        </span>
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
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            {options.length === 0
              ? <div style={{ padding: "10px 14px", fontSize: 12, color: "#94a3b8", textAlign: "center" }}>No results</div>
              : options.map((o, i) => (
                <div key={i}
                  onMouseDown={e => { e.preventDefault(); onChange(o); setOpen(false); }}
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

// ================== Main Component ==================
const CandidateImport = () => {
  const fileInputRef = useRef(null);
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [savingSingle, setSavingSingle] = useState(false);
  const [savingBulk, setSavingBulk] = useState(false);

  const [campaignList, setCampaignList] = useState([]);
  const [campaignLoading, setCampaignLoading] = useState(false);
  const [designationList, setDesignationList] = useState([]);
  const [designationLoading, setDesignationLoading] = useState(false);

  const [selectedDigitalCampaign, setSelectedDigitalCampaign] = useState("");
  const [showDigitalModal, setShowDigitalModal] = useState(false);
  const [digitalCandidates, setDigitalCandidates] = useState([]);
  const [selectedDigitalCandidates, setSelectedDigitalCandidates] = useState([]);

  const [sessionImportedRows, setSessionImportedRows] = useState([]);

  // For bulk upload: selected campaign (overrides CSV)
  const [bulkCampaign, setBulkCampaign] = useState("");

  const [formData, setFormData] = useState({
    source: "HR",
    campaignName: "",
    name: "",
    contactNo: "",
    designation: "",
    location: "",
  });

  const api = useMemo(() => getApiClient(), []);

  const normalizeImportedRow = (item, index = 0) => ({
    id: item.LeadId || item.CID || item.CandidateID || item.id || `temp-${Date.now()}-${index}`,
    source: item.Source || item.source || "HR",
    campaignId: item.CampaignId || item.campaignId || "",
    campaignName: item.CampaignName || item.campaignName || "",
    name: item.CandidateName || item.name || "",
    contactNo: item.PhoneNo || item.ContactNo || item.contactNo || "",
    designation: item.Designation || item.designation || "",
    location: item.Location || item.location || "",
    createdAt: item.CreatedDate || item.createdAt || new Date().toLocaleString(),
  });

  // Fetch campaigns
  const fetchCampaigns = async () => {
    try {
      setCampaignLoading(true);
      const response = await api.get("/interview_plan/getCampaignNames");
      const rows = response?.data?.content || response?.data?.data || response?.data?.campaigns || [];
      const normalized = Array.isArray(rows) ? rows.map((item, index) => {
        if (typeof item === "string") return { id: index + 1, name: item };
        return { id: item.Id || item.id || index + 1, name: item.CampaignName || item.campaignName || item.name || "" };
      }).filter(c => c.name) : [];
      setCampaignList(normalized);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch campaign list");
    } finally {
      setCampaignLoading(false);
    }
  };

  // Fetch designations
  const fetchDesignations = async () => {
    try {
      setDesignationLoading(true);
      const response = await api.get("/import_candidate/designation");
      const list = response?.data?.content || [];
      setDesignationList(Array.isArray(list) ? list : []);
    } catch (error) {
      toast.error("Failed to load designations");
    } finally {
      setDesignationLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
    fetchDesignations();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "contactNo") {
      // Only allow digits, max 10
      const digits = value.replace(/\D/g, "").slice(0, 10);
      setFormData(prev => ({ ...prev, contactNo: digits }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const resetForm = () => setFormData({
    source: "HR",
    campaignName: "",
    name: "",
    contactNo: "",
    designation: "",
    location: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.campaignName.trim() || !formData.name.trim() || !formData.contactNo.trim()) {
      toast.warning("Campaign, Candidate Name and Contact No are mandatory.");
      return;
    }
    if (formData.contactNo.length !== 10) {
      toast.warning("Contact number must be exactly 10 digits.");
      return;
    }
    const payload = {
      Source: formData.source,
      CampaignName: formData.campaignName.trim(),
      CandidateName: formData.name.trim(),
      PhoneNo: formData.contactNo.trim(),
      Designation: formData.designation?.trim() || "",
      Location: formData.location?.trim() || "",
    };
    try {
      setSavingSingle(true);
      const response = await api.post("/import_candidate/create-candidateLead", payload);
      const createdRow = response?.data?.content || response?.data?.data || payload;
      setSessionImportedRows(prev => [normalizeImportedRow(createdRow), ...prev]);
      toast.success("Candidate imported successfully");
      resetForm();
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create candidate");
    } finally {
      setSavingSingle(false);
    }
  };

  const downloadTemplate = () => {
    const headers = ["Source", "CampaignName", "CandidateName", "PhoneNo", "Designation", "Location"];
    const blob = new Blob([headers.join(",")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "candidate_import_template.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleSheetUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploadedFileName(file.name);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        const lines = text.split("\n").map(line => line.trim()).filter(line => line);
        if (lines.length <= 1) { toast.warning("CSV file is empty or invalid."); return; }
        const headers = lines[0].split(",").map(h => h.replace(/"/g, "").trim().toLowerCase());
        const required = ["source", "candidatename", "phoneno", "designation", "location"];
        // Note: campaignname is now optional because we override with bulkCampaign
        const missing = required.filter(r => !headers.includes(r));
        if (missing.length) { toast.error(`Missing columns: ${missing.join(", ")}`); return; }

        const parsedRows = lines.slice(1).map(line => {
          const values = line.split(",").map(v => v.replace(/"/g, "").trim());
          const row = {};
          headers.forEach((h, i) => { row[h] = values[i] || ""; });
          return {
            Source: row.source || "HR",
            CampaignName: bulkCampaign || row.campaignname, // use selected bulk campaign if provided
            CandidateName: row.candidatename,
            PhoneNo: row.phoneno,
            Designation: row.designation,
            Location: row.location,
          };
        }).filter(item => item.CampaignName && item.CandidateName && item.PhoneNo);

        if (!parsedRows.length) { toast.warning("No valid candidate data found."); return; }
        // Validate phone numbers
        for (let row of parsedRows) {
          if (!/^\d{10}$/.test(row.PhoneNo)) {
            toast.error(`Invalid phone number: ${row.PhoneNo}. Must be 10 digits.`);
            return;
          }
        }

        setSavingBulk(true);
        const response = await api.post("/import_candidate/bulk-upload", parsedRows);
        const insertedRows = response?.data?.content?.data || response?.data?.data?.data || response?.data?.content || [];
        const normalized = Array.isArray(insertedRows) ? insertedRows.map((item, idx) => normalizeImportedRow(item, idx)) : parsedRows.map((item, idx) => normalizeImportedRow(item, idx));
        setSessionImportedRows(normalized);
        toast.success(`${normalized.length} candidates uploaded successfully`);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setUploadedFileName("");
      } catch (error) {
        toast.error(error?.response?.data?.message || "Failed to upload CSV.");
      } finally {
        setSavingBulk(false);
      }
    };
    reader.readAsText(file);
  };

  const handleDigitalCampaignChange = async (campaignName) => {
    setSelectedDigitalCampaign(campaignName);
    if (!campaignName) {
      setDigitalCandidates([]);
      setSelectedDigitalCandidates([]);
      setShowDigitalModal(false);
      return;
    }
    try {
      const response = await api.get(`/import_candidate/candidate-leads?CampaignName=${encodeURIComponent(campaignName)}`);
      const rows = response?.data?.content || response?.data?.data || [];
      const normalized = Array.isArray(rows) ? rows.map((item, idx) => ({
        id: item.LeadId || item.CID || item.id || idx,
        source: item.Source || "HR",
        campaignId: item.CampaignId || "",
        campaignName: item.CampaignName || "",
        name: item.CandidateName || "",
        contactNo: item.PhoneNo || "",
        designation: item.Designation || "",
        location: item.Location || "",
      })) : [];
      setDigitalCandidates(normalized);
      setSelectedDigitalCandidates(normalized.map(c => c.id));
      setShowDigitalModal(true);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch candidates");
    }
  };

  const handleImportDigitalCandidates = async () => {
    const selectedRows = digitalCandidates.filter(c => selectedDigitalCandidates.includes(c.id)).map(c => ({
      Source: c.source,
      CampaignName: c.campaignName,
      CandidateName: c.name,
      PhoneNo: c.contactNo,
      Designation: c.designation,
      Location: c.location,
    }));
    if (!selectedRows.length) { toast.warning("Please select at least one candidate"); return; }
    // Validate phone numbers
    for (let row of selectedRows) {
      if (!/^\d{10}$/.test(row.PhoneNo)) {
        toast.error(`Invalid phone number: ${row.PhoneNo}. Must be 10 digits.`);
        return;
      }
    }
    try {
      setSavingBulk(true);
      const response = await api.post("/import_candidate/bulk-upload", selectedRows);
      const insertedRows = response?.data?.content?.data || response?.data?.data?.data || response?.data?.content || [];
      const normalized = Array.isArray(insertedRows) ? insertedRows.map((item, idx) => normalizeImportedRow(item, idx)) : selectedRows.map((item, idx) => normalizeImportedRow(item, idx));
      setSessionImportedRows(normalized);
      toast.success(`${normalized.length} digital candidates imported`);
      setShowDigitalModal(false);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to import digital candidates");
    } finally {
      setSavingBulk(false);
    }
  };

  // Styles
  const cardStyle = { background: "#fff", borderRadius: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.05)", overflow: "visible", marginBottom: 24 };
  const headerStyle = { padding: "16px 24px", borderBottom: "1px solid #eef2ff", background: "#ffffff" };
  const inputStyle = { width: "100%", padding: "10px 14px", border: "1.5px solid #e2e8f0", borderRadius: 12, fontSize: 13, color: "#0f172a", background: "#fff", outline: "none", transition: "all 0.15s", boxSizing: "border-box" };
  const labelStyle = { display: "block", fontSize: 11, fontWeight: 600, color: "#475569", marginBottom: 6, letterSpacing: "0.3px" };

  return (
    <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh", fontFamily: "'Inter', system-ui, sans-serif", overflowX: "hidden" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400;14..32,500;14..32,600;14..32,700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        .hover-lift { transition: transform 0.1s ease, box-shadow 0.1s ease; }
        .hover-lift:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)", padding: "32px 32px 64px 32px", position: "relative" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", position: "relative", zIndex: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>📥</div>
                <div>
                  <h1 style={{ color: "#fff", fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.3px" }}>Import Candidate Details</h1>
                  <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, margin: "4px 0 0" }}>Add candidates individually or via CSV</p>
                </div>
              </div>
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <Link to="/main" style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, textDecoration: "none" }}>Home</Link>
                <span style={{ color: "rgba(255,255,255,0.5)" }}>/</span>
                <span style={{ color: "#fff", fontSize: 12, fontWeight: 500 }}>Import Candidates</span>
              </div>
            </div>
            <Link to="/importedCandidate" style={{ background: "#fff", color: "#0f766e", borderRadius: 12, padding: "10px 20px", fontWeight: 600, fontSize: 13, textDecoration: "none", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} className="hover-lift">
              <JournalCheck size={16} /> View Imported List
            </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: 1400, margin: "-32px auto 0", padding: "0 24px 32px", position: "relative", zIndex: 3 }}>
        {/* Single Candidate Form */}
        <div style={cardStyle}>
          <div style={headerStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <PersonPlus size={20} color="#0f766e" />
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: 0 }}>Add Single Candidate</h3>
            </div>
          </div>
          <div style={{ padding: "24px" }}>
            <form onSubmit={handleSubmit}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 20 }}>
                <div>
                  <label style={labelStyle}>Source</label>
                  <CustomSelect options={["HR", "Digital Team"]} value={formData.source} onChange={(val) => setFormData(prev => ({ ...prev, source: val }))} placeholder="Select source" />
                </div>
                <div>
                  <label style={labelStyle}>Campaign Name <span style={{ color: "#ef4444" }}>*</span></label>
                  <SearchableSelect options={campaignList.map(c => c.name)} value={formData.campaignName} onChange={(val) => setFormData(prev => ({ ...prev, campaignName: val }))} placeholder={campaignLoading ? "Loading campaigns..." : "Select campaign"} disabled={campaignLoading} />
                </div>
                <div>
                  <label style={labelStyle}>Candidate Name <span style={{ color: "#ef4444" }}>*</span></label>
                  <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Full name" style={inputStyle} onFocus={e => e.target.style.borderColor = "#0f766e"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                <div>
                  <label style={labelStyle}>Contact No <span style={{ color: "#ef4444" }}>*</span></label>
                  <input type="tel" name="contactNo" value={formData.contactNo} onChange={handleChange} placeholder="10 digits only" maxLength={10} style={inputStyle} onFocus={e => e.target.style.borderColor = "#0f766e"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
                </div>
               
                <div>
                  <label style={labelStyle}>Location</label>
                  <input type="text" name="location" value={formData.location} onChange={handleChange} placeholder="Enter the Location" style={inputStyle} onFocus={e => e.target.style.borderColor = "#0f766e"} onBlur={e => e.target.style.borderColor = "#e2e8f0"} />
                </div>
                 <div>
                  <label style={labelStyle}>Designation</label>
                  <SearchableSelect options={designationList} value={formData.designation} onChange={(val) => setFormData(prev => ({ ...prev, designation: val }))} placeholder={designationLoading ? "Loading designations..." : "Select or type designation"} disabled={designationLoading} />
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, marginTop: 28, paddingTop: 20, borderTop: "1px solid #eef2ff" }}>
                <button type="button" onClick={resetForm} style={{ padding: "8px 20px", borderRadius: 10, border: "1.5px solid #e2e8f0", background: "#fff", color: "#475569", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>Clear</button>
                <button type="submit" disabled={savingSingle} style={{ padding: "8px 24px", borderRadius: 10, border: "none", background: savingSingle ? "#94a3b8" : "#0f766e", color: "#fff", fontWeight: 600, fontSize: 12, cursor: savingSingle ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8 }}>
                  {savingSingle ? <><span style={{ width: 12, height: 12, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} /> Saving...</> : <>💾 Save Candidate</>}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Bulk Upload Section with Campaign Selector */}
        <div style={cardStyle}>
          <div style={headerStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, justifyContent: "space-between", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><FileEarmarkSpreadsheet size={20} color="#0f766e" /><h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: 0 }}>Bulk Upload (CSV)</h3></div>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={downloadTemplate} style={{ background: "#f1f5f9", border: "none", borderRadius: 10, padding: "6px 14px", fontSize: 12, fontWeight: 600, color: "#0f766e", cursor: "pointer", display: "flex", alignItems: "center", gap: 6 }}><Download size={13} /> Template</button>
                <button onClick={() => fileInputRef.current?.click()} disabled={savingBulk} style={{ background: "#0f766e", border: "none", borderRadius: 10, padding: "6px 16px", fontSize: 12, fontWeight: 600, color: "#fff", cursor: savingBulk ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 6, opacity: savingBulk ? 0.6 : 1 }}><CloudArrowUpFill size={13} /> {savingBulk ? "Uploading..." : (uploadedFileName || "Upload CSV")}</button>
                <input ref={fileInputRef} type="file" accept=".csv" style={{ display: "none" }} onChange={handleSheetUpload} />
              </div>
            </div>
          </div>
          <div style={{ padding: "24px", background: "#fafcff", borderBottomLeftRadius: 20, borderBottomRightRadius: 20, display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ maxWidth: 320 }}>
              <label style={labelStyle}>Apply Campaign to all rows (overrides CSV column)</label>
              <SearchableSelect options={campaignList.map(c => c.name)} value={bulkCampaign} onChange={setBulkCampaign} placeholder="Select campaign (optional)" disabled={campaignLoading} />
              <p style={{ fontSize: 11, color: "#64748b", marginTop: 6 }}>If you select a campaign here, it will replace any CampaignName in the CSV.</p>
            </div>
            <p style={{ fontSize: 12, color: "#64748b", margin: 0, display: "flex", alignItems: "center", gap: 8 }}>📌 Download template, fill with candidate data (CampaignName optional if selected above). Required: CandidateName, PhoneNo (10 digits).</p>
          </div>
        </div>

        {/* Digital Campaign Import
        <div style={cardStyle}>
          <div style={headerStyle}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>🌐</span>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: 0 }}>Import from Digital Campaign</h3>
            </div>
          </div>
          <div style={{ padding: "24px" }}>
            <div style={{ maxWidth: 320 }}>
              <label style={labelStyle}>Select Campaign</label>
              <SearchableSelect options={campaignList.map(c => c.name)} value={selectedDigitalCampaign} onChange={handleDigitalCampaignChange} placeholder="Choose campaign" disabled={campaignLoading} />
            </div>
          </div>
        </div> */}

        {/* Imported Data Table */}
        <div style={cardStyle}>
          <div style={headerStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}><span style={{ fontSize: 20 }}>📋</span><h3 style={{ fontSize: 16, fontWeight: 700, color: "#0f172a", margin: 0 }}>Session Imported Data</h3></div>
              <div style={{ background: "#eef2ff", borderRadius: 20, padding: "4px 12px", fontSize: 12, fontWeight: 600, color: "#0f766e" }}>Total: {sessionImportedRows.length}</div>
            </div>
          </div>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  {["#", "Source", "Campaign", "Name", "Contact", "Designation", "Location"].map(h => <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {sessionImportedRows.length ? sessionImportedRows.map((row, idx) => (
                  <tr key={row.id} style={{ borderBottom: "1px solid #f1f5f9" }} className="hover-lift">
                    <td style={{ padding: "12px 16px", color: "#94a3b8", fontWeight: 600 }}>{idx + 1}</td>
                    <td style={{ padding: "12px 16px" }}><span style={{ background: "#eef2ff", color: "#0f766e", borderRadius: 12, padding: "2px 10px", fontSize: 11, fontWeight: 600 }}>{row.source}</span></td>
                    <td style={{ padding: "12px 16px", fontWeight: 500, color: "#0f172a" }}>{row.campaignName}</td>
                    <td style={{ padding: "12px 16px", fontWeight: 500 }}>{row.name}</td>
                    <td style={{ padding: "12px 16px", color: "#334155" }}>{row.contactNo}</td>
                    <td style={{ padding: "12px 16px", color: "#475569" }}>{row.designation || "—"}</td>
                    <td style={{ padding: "12px 16px", color: "#475569" }}>{row.location || "—"}</td>
                  </tr>
                )) : (
                  <tr><td colSpan="7" style={{ textAlign: "center", padding: "48px 20px", color: "#94a3b8" }}>No candidates imported in this session. Add one using the form above or upload a CSV.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Digital Candidates Modal (same as before, but with overflow visible) */}
      {showDigitalModal && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)", backdropFilter: "blur(3px)", zIndex: 1050, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}>
          <div style={{ background: "#fff", borderRadius: 24, width: "100%", maxWidth: 1000, maxHeight: "85vh", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 25px 50px -12px rgba(0,0,0,0.25)" }}>
            <div style={{ padding: "18px 24px", borderBottom: "1px solid #eef2ff", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div><h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#0f172a" }}>Digital Campaign Candidates</h3><p style={{ margin: "4px 0 0", fontSize: 12, color: "#64748b" }}>{selectedDigitalCampaign}</p></div>
              <button onClick={() => setShowDigitalModal(false)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: "#94a3b8" }}>✕</button>
            </div>
            <div style={{ overflowY: "auto", flex: 1 }}>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                <thead style={{ position: "sticky", top: 0, background: "#fff", zIndex: 1 }}>
                  <tr style={{ borderBottom: "1px solid #e2e8f0" }}>
                    <th style={{ padding: "12px 16px", width: 40 }}><input type="checkbox" checked={digitalCandidates.length && selectedDigitalCandidates.length === digitalCandidates.length} onChange={() => setSelectedDigitalCandidates(selectedDigitalCandidates.length === digitalCandidates.length ? [] : digitalCandidates.map(c => c.id))} /></th>
                    <th style={{ textAlign: "left", padding: "12px 16px" }}>Name</th><th>Contact</th><th>Designation</th><th>Location</th><th>Campaign</th>
                  </tr>
                </thead>
                <tbody>
                  {digitalCandidates.map(c => (
                    <tr key={c.id} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "12px 16px" }}><input type="checkbox" checked={selectedDigitalCandidates.includes(c.id)} onChange={() => setSelectedDigitalCandidates(prev => prev.includes(c.id) ? prev.filter(id => id !== c.id) : [...prev, c.id])} /></td>
                      <td style={{ padding: "12px 16px", fontWeight: 600 }}>{c.name}</td>
                      <td style={{ padding: "12px 16px" }}>{c.contactNo}</td>
                      <td style={{ padding: "12px 16px" }}>{c.designation || "—"}</td>
                      <td style={{ padding: "12px 16px" }}>{c.location || "—"}</td>
                      <td style={{ padding: "12px 16px" }}><span style={{ background: "#eef2ff", padding: "2px 8px", borderRadius: 12, fontSize: 11 }}>{c.campaignName}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div style={{ padding: "16px 24px", borderTop: "1px solid #eef2ff", display: "flex", justifyContent: "space-between", alignItems: "center", background: "#fafcff" }}>
              <span style={{ fontSize: 12, color: "#475569" }}>{selectedDigitalCandidates.length} selected</span>
              <div style={{ display: "flex", gap: 12 }}>
                <button onClick={() => setShowDigitalModal(false)} style={{ padding: "8px 20px", borderRadius: 10, border: "1px solid #e2e8f0", background: "#fff", fontWeight: 500 }}>Cancel</button>
                <button onClick={handleImportDigitalCandidates} disabled={savingBulk} style={{ padding: "8px 24px", borderRadius: 10, border: "none", background: savingBulk ? "#94a3b8" : "#0f766e", color: "#fff", fontWeight: 600, cursor: savingBulk ? "not-allowed" : "pointer" }}>{savingBulk ? "Importing..." : "Import Selected"}</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CandidateImport;