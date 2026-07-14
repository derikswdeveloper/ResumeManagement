
import React, { useEffect, useMemo, useState, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

// ================== API Client ==================
const getApiClient = () => {
  const token = localStorage.getItem("token");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

// ================== WhatsApp Reminder ==================
const sendWhatsAppReminder = async (appointment) => {
  try {
    const accessToken = import.meta.env.VITE_WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID;

    if (!accessToken || !phoneNumberId) {
      toast.error("WhatsApp configuration missing");
      return false;
    }

    const phone = String(
      appointment.contactNo || appointment.PhoneNo || appointment.PhoneNumber || ""
    ).replace(/\D/g, "");
    if (!phone || phone.length < 10) {
      toast.error("Phone number not available");
      return false;
    }

    const finalPhone = phone.length === 10 ? `91${phone}` : phone;
    const campaignName = appointment.campaignName || appointment.CampaignName || "";
    const registrationLink = appointment.RegistrationLink || appointment.registrationLink || "";

    if (!registrationLink) {
      toast.error("Registration link not available");
      return false;
    }

    await axios.post(
      `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
      {
        messaging_product: "whatsapp",
        to: finalPhone,
        type: "template",
        template: {
          name: "candidate_registration",
          language: { code: "en" },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: appointment.name || appointment.CandidateName || "-" },
                { type: "text", text: campaignName || "-" },
                { type: "text", text: registrationLink },
              ],
            },
          ],
        },
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      }
    );

    toast.success("WhatsApp reminder sent successfully");
    return true;
  } catch (error) {
    console.error("WhatsApp reminder error:", error?.response?.data || error);
    toast.error(
      error?.response?.data?.error?.message || "Failed to send WhatsApp reminder"
    );
    return false;
  }
};

// ================== UI Helpers ==================
const maskPhoneNumber = (phone) => {
  const cleanPhone = String(phone || "").replace(/\D/g, "");
  if (cleanPhone.length !== 10) return phone || "-";
  return `${cleanPhone.slice(0, 2)}*****${cleanPhone.slice(-2)}`;
};

// SearchableSelect (campaign filter)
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
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 9999,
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

// CustomSelect (status filter)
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
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 9999,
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

// Action Menu – simplified (two buttons, no dropdown)
const ActionMenu = ({ item, rowKey, sendingRowKey, savingRowKey, onSendWhatsApp, onMarkNotInterested }) => {
  const isSending = sendingRowKey === rowKey;
  const isSaving = savingRowKey === rowKey;

  // Prevent sending if already sent
  const isAlreadySent = item.status === "Registration Link Sent";

  return (
    <div style={{ display: "flex", gap: "6px", alignItems: "center", justifyContent: "center" }}>
      <button
        type="button"
        onClick={() => onSendWhatsApp(item, rowKey)}
        disabled={isSending || isSaving || isAlreadySent}
        style={{
          padding: "6px 12px",
          borderRadius: "8px",
          fontWeight: 600,
          fontSize: "12px",
          border: "none",
          cursor: (isSending || isSaving || isAlreadySent) ? "not-allowed" : "pointer",
          background: (isSending || isSaving) ? "rgba(22,163,74,0.3)" : (isAlreadySent ? "#d1d5db" : "linear-gradient(135deg, #16a34a 0%, #15803d 100%)"),
          color: (isSending || isSaving) ? "#065f46" : (isAlreadySent ? "#6b7280" : "#fff"),
          transition: "all 0.2s ease",
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
        }}
        onMouseEnter={(e) => { if (!isSending && !isSaving && !isAlreadySent) { e.currentTarget.style.filter = "brightness(1.08)"; e.currentTarget.style.transform = "translateY(-1px)"; } }}
        onMouseLeave={(e) => { e.currentTarget.style.filter = "none"; e.currentTarget.style.transform = "translateY(0)"; }}
      >
        {isSending ? (
          <><span style={{ display: "inline-block", width: "10px", height: "10px", border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} /> Sending</>
        ) : isSaving ? (
          <><span style={{ display: "inline-block", width: "10px", height: "10px", border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} /> Saving</>
        ) : isAlreadySent ? (
          <><span>✅</span> Sent</>
        ) : (
          <><span>💬</span> Registration Link</>
        )}
      </button>

      <button
        type="button"
        onClick={() => onMarkNotInterested(item, rowKey)}
        disabled={isSaving}
        style={{
          padding: "6px 12px",
          borderRadius: "8px",
          fontWeight: 600,
          fontSize: "12px",
          border: "1px solid #fecaca",
          cursor: isSaving ? "not-allowed" : "pointer",
          background: isSaving ? "rgba(239,68,68,0.1)" : "#fff",
          color: isSaving ? "#b91c1c" : "#dc2626",
          transition: "all 0.2s ease",
          display: "inline-flex",
          alignItems: "center",
          gap: "5px",
        }}
        onMouseEnter={(e) => { if (!isSaving) { e.currentTarget.style.background = "#fef2f2"; e.currentTarget.style.borderColor = "#fca5a5"; } }}
        onMouseLeave={(e) => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#fecaca"; }}
      >
        ✖ Not Interested
      </button>
    </div>
  );
};

// ================== Main Component ==================
const ImportedCandidatePreview = () => {
  const [candidateList, setCandidateList] = useState([]);
  const [searchText, setSearchText] = useState("");
  const [selectedCampaign, setSelectedCampaign] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [loading, setLoading] = useState(false);
  const [sendingRowKey, setSendingRowKey] = useState(null);
  const [savingRowKey, setSavingRowKey] = useState(null);
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [bulkSending, setBulkSending] = useState(false);
  const [hoveredRowKey, setHoveredRowKey] = useState(null);

  const api = useMemo(() => getApiClient(), []);

  const normalizeCandidate = (item, index) => ({
    id: item.LeadId ?? item.CMID ?? item.CandidateID ?? item.CID ?? item.id ?? null,
    rowKey: `row-${index}`,
    campaignId: item.CampaignId || "",
    campaignName: item.CampaignName || "",
    name: item.CandidateName || "",
    contactNo: item.PhoneNo || "",
    designation: item.Designation || "",
    location: item.Location || "",
    status: item.Status || "",
    source: item.Source || "HR",
    createdAt: item.CreatedDate || "",
    raw: item,
  });

  const fetchCandidates = async () => {
    try {
      setLoading(true);
      const response = await api.get("/import_candidate/candidate-leads");
      const rows = response?.data?.content || response?.data?.data || response?.data?.candidates || [];
      setCandidateList(Array.isArray(rows) ? rows.map((r, i) => normalizeCandidate(r, i)) : []);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to fetch candidate list");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCandidates(); }, []);

  const campaignOptions = useMemo(() => [...new Set(candidateList.map(c => c.campaignName).filter(Boolean))].sort(), [candidateList]);
  const statusOptions = useMemo(() => [...new Set(candidateList.map(c => c.status).filter(Boolean))].sort(), [candidateList]);

  // const updateCandidateStatus = async (candidate, rowKey, statusValue) => {
  //   if (!candidate.id) {
  //     toast.error("Candidate ID missing");
  //     return false;
  //   }
  //   try {
  //     setSavingRowKey(rowKey);
  //     const response = await api.put(`/import_candidate/updateCandidateLeadStatus/${candidate.id}`, { Status: statusValue });
  //     if (response.data?.success) {
  //       setCandidateList(prev => prev.map(item => item.rowKey === rowKey ? { ...item, status: statusValue } : item));
  //       toast.success(`Candidate status updated to ${statusValue}`);
  //       return true;
  //     } else {
  //       toast.error(response.data?.message || "Failed to update candidate status");
  //       return false;
  //     }
  //   } catch (error) {
  //     toast.error(error?.response?.data?.message || "Failed to update candidate status");
  //     return false;
  //   } finally {
  //     setSavingRowKey(null);
  //   }
  // };

  const handleWhatsAppMessage = async (candidate, rowKey) => {
    // Prevent sending if already sent
    if (candidate.status === "Registration Link Sent") {
      toast.info(`Registration link already sent to ${candidate.name}`);
      return;
    }

    try {
      setSendingRowKey(rowKey);
      if (!candidate.contactNo) {
        toast.error("Phone number not available");
        return;
      }
      if (!candidate.campaignId) {
        toast.error("Campaign ID missing for this candidate");
        return;
      }

      // 1. Fetch registration link
      // const linkResponse = await api.get(`/import_candidate/getCampaignById?CampaignId=${encodeURIComponent(candidate.campaignId)}`);
      // if (!linkResponse.data?.success || !linkResponse.data?.content?.RegistrationLink) {
      //   toast.error("Registration link not available for this campaign");
      //   return;
      // }
      // const registrationLink = linkResponse.data.content.RegistrationLink;

      const linkResponse = await api.get(`/import_candidate/getCampaignById?CampaignId=${encodeURIComponent(candidate.campaignId)}`);
      console.log("Full backend response:", linkResponse.data);
      const registrationLink = linkResponse.data.content.RegistrationLink;
      console.log("RegistrationLink returned:", registrationLink);

      // 2. Send WhatsApp
      await sendWhatsAppReminder({
        ...candidate,
        CampaignName: candidate.campaignName,
        CandidateName: candidate.name,
        PhoneNo: candidate.contactNo,
        RegistrationLink: registrationLink,
      });

      // 3. Update status to "Registration Link Sent"
      // await updateCandidateStatus(candidate, rowKey, "Registration Link Sent");
    } catch (error) {
      console.error("WhatsApp reminder preparation error:", error);
      toast.error("Failed to send WhatsApp reminder");
    } finally {
      setSendingRowKey(null);
    }
  };

  // const handleMarkNotInterested = async (candidate, rowKey) => {
  //   await updateCandidateStatus(candidate, rowKey, "Not Interested");
  // };

  const handleBulkSendWhatsApp = async () => {
    const selectedCandidates = filteredCandidates.filter(c => selectedRows.has(c.rowKey));
    if (selectedCandidates.length === 0) {
      toast.warning("Please select at least one candidate");
      return;
    }

    // Filter out already sent candidates
    const unsentCandidates = selectedCandidates.filter(c => c.status !== "Registration Link Sent");
    if (unsentCandidates.length === 0) {
      toast.info("All selected candidates have already received the registration link");
      return;
    }

    setBulkSending(true);
    let successCount = 0;
    let failCount = 0;
    for (const candidate of unsentCandidates) {
      try {
        if (!candidate.contactNo) { failCount++; continue; }
        if (!candidate.campaignId) { failCount++; continue; }

        const linkResponse = await api.get(`/import_candidate/getCampaignById?CampaignId=${encodeURIComponent(candidate.campaignId)}`);
        if (!linkResponse.data?.success || !linkResponse.data?.content?.RegistrationLink) {
          failCount++;
          continue;
        }
        const registrationLink = linkResponse.data.content.RegistrationLink;

        await sendWhatsAppReminder({
          ...candidate,
          CampaignName: candidate.campaignName,
          CandidateName: candidate.name,
          PhoneNo: candidate.contactNo,
          RegistrationLink: registrationLink,
        });

        await updateCandidateStatus(candidate, candidate.rowKey, "Registration Link Sent");
        successCount++;
      } catch (err) {
        failCount++;
      }
    }
    toast.success(`WhatsApp sent to ${successCount} candidate(s). Failed: ${failCount}`);
    setSelectedRows(new Set());
    setBulkSending(false);
  };

  const toggleSelectRow = (rowKey) => {
    const newSet = new Set(selectedRows);
    if (newSet.has(rowKey)) newSet.delete(rowKey);
    else newSet.add(rowKey);
    setSelectedRows(newSet);
  };

  const toggleSelectAll = () => {
    if (selectedRows.size === filteredCandidates.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredCandidates.map(c => c.rowKey)));
    }
  };

  const filteredCandidates = useMemo(() => {
    const text = searchText.toLowerCase().trim();
    return candidateList.filter(item => {
      const matchesText = !text || [item.id, item.source, item.campaignName, item.name, item.contactNo, item.designation, item.location, item.status].join(" ").toLowerCase().includes(text);
      const matchesCampaign = !selectedCampaign || item.campaignName === selectedCampaign;
      const matchesStatus = !selectedStatus || item.status === selectedStatus;
      return matchesText && matchesCampaign && matchesStatus;
    });
  }, [candidateList, searchText, selectedCampaign, selectedStatus]);

  const hasActiveFilters = searchText || selectedCampaign || selectedStatus;
  const clearAllFilters = () => { setSearchText(""); setSelectedCampaign(""); setSelectedStatus(""); };

  return (
    <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh", fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}>
      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .hover-lift { transition: transform 0.1s ease, box-shadow 0.1s ease; }
        .hover-lift:hover { transform: translateY(-1px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        table, tbody, tr, td { overflow: visible !important; }
      `}</style>

      {/* Header */}
      <div style={{ background: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)", padding: "28px 32px 80px 32px", position: "relative", overflow: "hidden" }}>
        <div style={{ maxWidth: 1400, margin: "0 auto", position: "relative", zIndex: 2 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>👥</div>
                <div>
                  <h1 style={{ color: "#fff", fontSize: 22, fontWeight: 700, margin: 0, letterSpacing: "-0.3px" }}>Imported Candidates</h1>
                  <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 13, margin: "4px 0 0" }}>View, filter & send WhatsApp invites</p>
                </div>
              </div>
              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                <Link to="/main" style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, textDecoration: "none" }}>Home</Link>
                <span style={{ color: "rgba(255,255,255,0.5)" }}>/</span>
                <span style={{ color: "#fff", fontSize: 12, fontWeight: 500 }}>Imported Candidates</span>
              </div>
            </div>
            <Link to="/candidateImport" style={{ background: "#fff", color: "#0f766e", borderRadius: 12, padding: "10px 20px", fontWeight: 600, fontSize: 13, textDecoration: "none", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 4px 12px rgba(0,0,0,0.1)" }} className="hover-lift">
              <span>+</span> Import Candidate
            </Link>
          </div>
        </div>
      </div>

      {/* Main Card */}
      <div style={{ maxWidth: 1400, margin: "-32px auto 0", padding: "0 24px 32px", position: "relative", zIndex: 3 }}>
        <div style={{ background: "#fff", borderRadius: 20, boxShadow: "0 4px 20px rgba(0,0,0,0.04), 0 1px 2px rgba(0,0,0,0.05)", overflow: "visible" }}>
          {/* Filter Bar */}
          <div style={{ padding: "16px 24px", borderBottom: "1px solid #eef2ff", background: "#fff", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, minWidth: 200 }}>
              <span style={{ fontSize: 14, color: "#64748b" }}>🔍</span>
              <input
                type="text"
                placeholder="Search name, contact, location..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                style={{ flex: 1, padding: "8px 12px", border: "1.5px solid #e2e8f0", borderRadius: 10, fontSize: 13, outline: "none", transition: "all 0.15s" }}
                onFocus={(e) => e.target.style.borderColor = "#0f766e"}
                onBlur={(e) => e.target.style.borderColor = "#e2e8f0"}
              />
              {searchText && (
                <button onClick={() => setSearchText("")} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: 14 }}>✕</button>
              )}
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
              <div style={{ minWidth: 200 }}>
                <SearchableSelect options={campaignOptions} value={selectedCampaign} onChange={setSelectedCampaign} placeholder="Campaign name" />
              </div>
              <div style={{ minWidth: 180 }}>
                <CustomSelect options={statusOptions} value={selectedStatus} onChange={setSelectedStatus} placeholder="Status" />
              </div>
              {hasActiveFilters && (
                <button onClick={clearAllFilters} style={{ background: "#f1f5f9", border: "none", borderRadius: 10, padding: "6px 14px", fontSize: 12, fontWeight: 600, color: "#475569", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
                  ✕ Clear all
                </button>
              )}
            </div>
          </div>

          {/* Bulk Actions Bar */}
          {selectedRows.size > 0 && (
            <div style={{ background: "#ecfdf5", borderBottom: "1px solid #bbf7d0", padding: "12px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#065f46" }}>{selectedRows.size} candidate(s) selected</span>
                <button onClick={() => setSelectedRows(new Set())} style={{ background: "none", border: "none", color: "#6b7280", fontSize: 11, cursor: "pointer", textDecoration: "underline" }}>Clear</button>
              </div>
              <button onClick={handleBulkSendWhatsApp} disabled={bulkSending} style={{ padding: "8px 18px", borderRadius: 10, border: "none", background: bulkSending ? "#9ca3af" : "linear-gradient(135deg, #16a34a, #15803d)", color: "#fff", fontWeight: 600, fontSize: 13, cursor: bulkSending ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8, boxShadow: "0 2px 6px rgba(22,163,74,0.3)" }}>
                {bulkSending ? (<><span style={{ width: 12, height: 12, border: "2px solid #fff", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} /> Sending...</>) : (<><span>💬</span> Send WhatsApp to Selected</>)}
              </button>
            </div>
          )}

          {/* Table */}
          <div style={{ overflowX: "auto", overflowY: "visible" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, overflow: "visible" }}>
              <thead>
                <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                  <th style={{ padding: "12px 16px", width: 40, textAlign: "center" }}>
                    <input type="checkbox" checked={filteredCandidates.length > 0 && selectedRows.size === filteredCandidates.length} onChange={toggleSelectAll} style={{ accentColor: "#16a34a", transform: "scale(1.1)", cursor: "pointer" }} />
                  </th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>#</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Campaign</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Name</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Contact</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Designation</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Location</th>
                  <th style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Status</th>
                  <th style={{ padding: "12px 16px", textAlign: "center", fontSize: 11, fontWeight: 700, color: "#475569", textTransform: "uppercase" }}>Action</th>
                </tr>
              </thead>
              <tbody style={{ overflow: "visible" }}>
                {loading ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center", padding: "64px 20px" }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                        <div style={{ width: 36, height: 36, border: "3px solid #dcfce7", borderTopColor: "#16a34a", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                        <span style={{ color: "#94a3b8" }}>Loading candidates...</span>
                      </div>
                    </td>
                  </tr>
                ) : filteredCandidates.length > 0 ? (
                  filteredCandidates.map((item, idx) => {
                    const isHovered = hoveredRowKey === item.rowKey;
                    return (
                      <tr
                        key={item.rowKey}
                        style={{ borderBottom: "1px solid #f1f5f9", background: idx % 2 === 0 ? "#fff" : "#fafcff", overflow: "visible" }}
                        className="hover-lift"
                        onMouseEnter={() => setHoveredRowKey(item.rowKey)}
                        onMouseLeave={() => setHoveredRowKey(null)}
                      >
                        <td style={{ padding: "12px 16px", textAlign: "center", overflow: "visible" }}>
                          <input type="checkbox" checked={selectedRows.has(item.rowKey)} onChange={() => toggleSelectRow(item.rowKey)} style={{ accentColor: "#16a34a", transform: "scale(1.1)", cursor: "pointer" }} />
                        </td>
                        <td style={{ padding: "12px 16px", fontWeight: 600, color: "#94a3b8" }}>{idx + 1}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{ background: "#eef2ff", padding: "4px 10px", borderRadius: 12, fontSize: 12, fontWeight: 500, color: "#0f766e" }}>{item.campaignName || "-"}</span>
                        </td>
                        <td style={{ padding: "12px 16px", fontWeight: 600, color: "#0f172a" }}>{item.name || "-"}</td>
                        <td style={{ padding: "12px 16px", overflow: "visible" }}>
                          <span style={{ cursor: "pointer", color: "#334155" }}>
                            {isHovered ? (item.contactNo || "-") : maskPhoneNumber(item.contactNo)}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px", color: "#475569" }}>{item.designation || "—"}</td>
                        <td style={{ padding: "12px 16px", color: "#475569" }}>{item.location || "—"}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <span style={{
                            background: String(item.status).toLowerCase() === "not interested" ? "#fef2f2" : (item.status === "Registration Link Sent" ? "#d1fae5" : "#ecfdf5"),
                            color: String(item.status).toLowerCase() === "not interested" ? "#b91c1c" : (item.status === "Registration Link Sent" ? "#065f46" : "#166534"),
                            fontWeight: 600, fontSize: 12, padding: "4px 10px", borderRadius: 20,
                            border: String(item.status).toLowerCase() === "not interested" ? "1px solid #fecaca" : (item.status === "Registration Link Sent" ? "1px solid #a7f3d0" : "1px solid #bbf7d0"),
                            whiteSpace: "nowrap"
                          }}>
                            {item.status || "-"}
                          </span>
                        </td>
                        <td style={{ padding: "12px 16px", textAlign: "center", overflow: "visible" }}>
                          <ActionMenu
                            item={item}
                            rowKey={item.rowKey}
                            sendingRowKey={sendingRowKey}
                            savingRowKey={savingRowKey}
                            onSendWhatsApp={handleWhatsAppMessage}
                          // onMarkNotInterested={handleMarkNotInterested}
                          />
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center", padding: "64px 20px" }}>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                        <div style={{ width: 64, height: 64, borderRadius: 18, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28 }}>👤</div>
                        <div style={{ fontWeight: 700, color: "#0f172a", fontSize: 15 }}>No candidates found</div>
                        <div style={{ color: "#94a3b8", fontSize: 13, maxWidth: 320, textAlign: "center" }}>
                          {hasActiveFilters ? "No results match your current filters. Try adjusting or clearing them." : "Import candidates to see them listed here."}
                        </div>
                        {hasActiveFilters && (
                          <button onClick={clearAllFilters} style={{ marginTop: 6, padding: "6px 16px", borderRadius: 8, border: "1px solid #d1fae5", background: "#f0fdf4", color: "#0f766e", fontWeight: 600, fontSize: 12, cursor: "pointer" }}>
                            Clear all filters
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Footer */}
          {filteredCandidates.length > 0 && (
            <div style={{ padding: "12px 24px", borderTop: "1px solid #eef2ff", background: "#fafcff", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <span style={{ fontSize: 12, color: "#64748b" }}>Showing <strong>{filteredCandidates.length}</strong> of <strong>{candidateList.length}</strong> candidates</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#94a3b8" }}>
                <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#4ade80" }} /> Data loaded
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ImportedCandidatePreview;