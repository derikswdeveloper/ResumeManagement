import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  Search,
  BriefcaseFill,
  CalendarEventFill,
  FunnelFill,
  PeopleFill,
  ClockFill,
  MegaphoneFill,
  Calendar2CheckFill,
  PencilFill,
  EyeFill,
  ChevronUp,
  ChevronDown,
  BellFill,
} from "react-bootstrap-icons";
import { toast } from "react-toastify";
import CandidateViewPage from "./CandidateViewPage";
import UpdateInterviewModal from "../../componets/UpdateInterviewModal";

// ─────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────
const getApiClient = () => {
  const token = localStorage.getItem("token");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

const safeArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.content)) return data.content;
  if (Array.isArray(data?.data)) return data.data;
  if (Array.isArray(data?.result)) return data.result;
  return [];
};

const formatDisplayDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB");
};

const normalizeCandidate = (item) => ({
  id: item.CandidateId || item.Id || item.id || item.PhoneNo || "",
  candidateId: item.CandidateId || item.candidateId || "",
  profileId: item.Id || item.id || "",
  name: item.CandidateName || item.name || "",
  phone: item.PhoneNo || item.ContactNo || "",
  email: item.EmailId || item.Email || item.email || "-",
  currentLocation: item.CurrentLocation || item.Location || item.location || "-",
  designation: item.Designation || item.designation || "-",
  businessUnit: item.BusinessUnit || item.businessUnit || "-",
  resume: item.Resume || item.resume || "",
  campaignName: item.CampaignName || item.Campaign || item.campaign || "-",
  campaignId: item.CampaignId || item.campaignId || "",
  totalYearsExperience: Number(item.TotalYearsOfExperience ?? 0) || 0,
  assignmentDate:
    item.AssignmentDate ||
    item.InterviewScheduleDate ||
    item.interviewScheduleDate ||
    "",
  status: (item.Status || item.status || "Pending").toString(),
  gender: item.Gender || "",
  department: item.Department || "",
  district: item.District || "",
  currentCompany: item.CurrentCompany || "",
  preferredJobLocation: item.PreferredJobLocation || "",
  expectedSalary: item.ExpectedSalary || "",
  currentSalary: item.CurrentSalary || "",
  interviewDate: item.InterviewDate || "",
});

// ─────────────────────────────────────────────
// COMPONENT
// ─────────────────────────────────────────────
const CandidatePage = () => {
  const api = useMemo(() => getApiClient(), []);

  // ── Core Data ──────────────────────────────
  const [candidates, setCandidates] = useState([]);
  const [campaignOptions, setCampaignOptions] = useState([]); // [{CampaignId, CampaignName}]
  const [designationOptions, setDesignationOptions] = useState([]); // [{Id, DesignationName}]
  const [campaignSchedules, setCampaignSchedules] = useState({});
  const [interviewLevels, setInterviewLevels] = useState([]);
  const [interviewedBy, setInterviewedBy] = useState('');
  const [reasons, setReasons] = useState([]);
  const [interviewJourney, setInterviewJourney] = useState([]);
  const [journeyLoading, setJourneyLoading] = useState(false);

  // ── Dashboard Counts (global, from backend) ──
  const [dashboardCounts, setDashboardCounts] = useState({
    total: 0,
    registered: 0,
    scheduled: 0,
    pending: 0,
  });
  const [countsLoading, setCountsLoading] = useState(true);

  // ── Notification ───────────────────────────
  const lastSyncTimeRef = useRef(new Date().toISOString());
  const [notifCount, setNotifCount] = useState(0);
  const [notifLoading, setNotifLoading] = useState(false);

  // ── Filters ────────────────────────────────
  const [searchText, setSearchText] = useState("");
  const [campaignFilter, setCampaignFilter] = useState("All"); // CampaignName string
  const [campaignIdFilter, setCampaignIdFilter] = useState(""); // CampaignId string
  const [designationFilter, setDesignationFilter] = useState("All");
  const [experienceFilter, setExperienceFilter] = useState("All");
  const [interviewDateFilter, setInterviewDateFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // ── UI State ───────────────────────────────
  const [currentPage, setCurrentPage] = useState(1);
  const [recordsPerPage] = useState(15);
  const [loading, setLoading] = useState(false);
  const [showSummaryCards, setShowSummaryCards] = useState(true);

  // ── Modal / View ───────────────────────────
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const [showViewPage, setShowViewPage] = useState(false);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [selectedCandidateInterview, setSelectedCandidateInterview] = useState(null);

  // ─────────────────────────────────────────────
  // MAP HELPERS
  // ─────────────────────────────────────────────
  const mapInterviewLevel = (item) => ({
    id: item.InterviewLevelId || item.Id || item.id,
    name: item.InterviewLevelName || item.LevelName || item.Name || item.name || "Interview Level",
  });

  const mapReason = (item) => ({
    id: item.ReasonId || item.Id || item.id,
    name: item.ReasonName || item.Name || item.name || "Reason",
  });

  /* ─── Searchable Select with Clear Button ─── */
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
            height: 38, padding: "0 10px",
            background: "transparent",
            border: "1.5px solid rgba(255,255,255,0.3)",
            borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer",
            fontSize: 13, color: value ? "#ffffff" : "#94a3b8",
            boxShadow: open ? "0 0 0 3px rgba(37,99,235,0.08)" : "none",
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

  /* ─── Custom Select – supports { value, label } options, dark theme, clear button ─── */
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
            borderRadius: 10,
            cursor: disabled ? "not-allowed" : "pointer",
            fontSize: 12,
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
                <div style={{ padding: "10px 14px", fontSize: 12, color: "#94a3b8", textAlign: "center" }}>
                  No options
                </div>
              ) : (
                normalisedOptions.map((opt, i) => (
                  <div key={i}
                    onMouseDown={e => { e.preventDefault(); onChange(opt.value); setOpen(false); }}
                    style={{
                      padding: "9px 14px", fontSize: 13, cursor: "pointer",
                      background: value === opt.value ? "#eff6ff" : "transparent",
                      color: value === opt.value ? "#2563EB" : "#0f172a",
                      fontWeight: value === opt.value ? 600 : 400,
                      borderLeft: value === opt.value ? "3px solid #2563EB" : "3px solid transparent",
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

  // ─────────────────────────────────────────────
  // FETCH: NEW CANDIDATE NOTIFICATION COUNT
  // ─────────────────────────────────────────────
  const fetchNewCandidateCount = useCallback(async () => {
    try {
      const res = await api.get("/designation/new-candidate-count", {
        params: { lastSyncTime: lastSyncTimeRef.current },
      });
      const count = res?.data?.data?.NewCount ?? 0;
      setNotifCount(count);
    } catch {
      // silently fail
    }
  }, [api]);

  // ─────────────────────────────────────────────
  // HANDLE NOTIFICATION BELL CLICK
  // ─────────────────────────────────────────────
  const handleNotifClick = async () => {
    setNotifLoading(true);
    lastSyncTimeRef.current = new Date().toISOString();
    setNotifCount(0);
    await fetchCandidates();
    setNotifLoading(false);
  };

  // ─────────────────────────────────────────────
  // FETCH: CAMPAIGN NAMES
  // ─────────────────────────────────────────────
  const fetchCampaignNames = async () => {
    try {
      const res = await api.get("designation/campaign-names");
      const rows = res?.data?.content || [];
      setCampaignOptions(Array.isArray(rows) ? rows : []);
    } catch (error) {
      console.error("Error fetching campaign names:", error);
      setCampaignOptions([]);
    }
  };

  // ─────────────────────────────────────────────
  // FETCH: DESIGNATIONS BY CAMPAIGN ID
  // ─────────────────────────────────────────────
  const fetchDesignationsByCampaign = async (campaignId) => {
    if (!campaignId) {
      setDesignationOptions([]);
      return;
    }
    try {
      const res = await api.get(`/designation/designations/campaign/${campaignId}`);
      const rows = res?.data?.content || [];
      setDesignationOptions(Array.isArray(rows) ? rows : []);
    } catch (error) {
      console.error("Error fetching designations:", error);
      setDesignationOptions([]);
    }
  };

  // ─────────────────────────────────────────────
  // FETCH: INTERVIEW LEVELS & REASONS
  // ─────────────────────────────────────────────
  const fetchInterviewLevels = async () => {
    try {
      const res = await api.get("/interview_level/getInterviewLevelList");
      setInterviewLevels(safeArray(res.data).map(mapInterviewLevel));
    } catch (error) {
      setInterviewLevels([]);
    }
  };

  const fetchReasons = async () => {
    try {
      const res = await api.get("/reason_master/getReasonList");
      setReasons(safeArray(res.data).map(mapReason));
    } catch (error) {
      setReasons([]);
    }
  };

  // ─────────────────────────────────────────────
  // FETCH: LATEST INTERVIEW BY PHONE
  // ─────────────────────────────────────────────
  const fetchLatestInterviewByPhone = async (candidateId, phoneNo, campaignId) => {
    try {
      const res = await api.get("/interview_schedule/latest-by-phone", {
        params: { CandidateId: candidateId, PhoneNo: phoneNo, CampaignId: campaignId },
      });
      return res?.data?.content || null;
    } catch {
      return null;
    }
  };
  
  const fetchCandidates = useCallback(async () => {
    try {
      setLoading(true);
      const response = await api.get("/candidate_registration/list");
      const rows =
        response?.data?.content ||
        response?.data?.data ||
        response?.data?.candidates ||
        [];

      if (Array.isArray(rows)) {
        const updated = await Promise.all(
          rows.map(async (item) => {
            const candidate = normalizeCandidate(item);
            const latest = await fetchLatestInterviewByPhone(
              candidate.id,
              candidate.phone,
              candidate.campaignId
            );
            if (latest) {
              return {
                ...candidate,
                assignmentDate: latest.InterviewDate || candidate.assignmentDate,
                status: latest.Status || candidate.status,
              };
            }
            return candidate;
          })
        );
        setCandidates(updated);
      } else {
        setCandidates([]);
      }
    } catch (error) {
      console.error("Error fetching candidates:", error);
      setCandidates([]);
    } finally {
      setLoading(false);
    }
  }, [api]);

  // ─────────────────────────────────────────────
  // FETCH: INTERVIEW JOURNEY
  // ─────────────────────────────────────────────
  const fetchInterviewJourneyByPhone = async (candidateId, phoneNo, campaignId) => {
    if (!candidateId || !phoneNo || !campaignId) return;
    try {
      setJourneyLoading(true);
      const res = await api.get("/interview_schedule/by-phone", {
        params: { CandidateId: candidateId, PhoneNo: phoneNo, CampaignId: campaignId },
      });
      const rows = safeArray(res.data);
      setInterviewJourney(rows);
      setSelectedCandidateInterview(rows.length > 0 ? rows[rows.length - 1] : null);
    } catch {
      setInterviewJourney([]);
      setSelectedCandidateInterview(null);
    } finally {
      setJourneyLoading(false);
    }
  };

  // ─────────────────────────────────────────────
  // HANDLE CAMPAIGN FILTER CHANGE
  // ─────────────────────────────────────────────
  const handleCampaignChange = (campaignName) => {
    setCampaignFilter(campaignName);
    setDesignationFilter("All");

    if (campaignName === "All") {
      setCampaignIdFilter("");
      setDesignationOptions([]);
      return;
    }

    const found = campaignOptions.find(
      (c) =>
        (c.CampaignName || c.campaignName || c.name || c) === campaignName
    );
    const cid = found?.CampaignId || found?.campaignId || "";
    setCampaignIdFilter(cid);
    fetchDesignationsByCampaign(cid);
  };

  // ─────────────────────────────────────────────
  // HANDLE DASHBOARD CARD CLICK — quick status filter
  // ─────────────────────────────────────────────
  const handleCardClick = (statusKey) => {
    setSearchText("");
    setCampaignFilter("All");
    setCampaignIdFilter("");
    setDesignationFilter("All");
    setDesignationOptions([]);
    setExperienceFilter("All");
    setInterviewDateFilter("");
    setStatusFilter(statusKey);
    setCurrentPage(1);
  };

  // ─────────────────────────────────────────────
  // COMPUTE CAMPAIGN‑SPECIFIC COUNTS (frontend)
  // ─────────────────────────────────────────────
  const campaignSpecificCounts = useMemo(() => {
    let filtered = candidates;
    if (campaignFilter !== "All") {
      filtered = candidates.filter((c) => c.campaignName === campaignFilter);
    }

    const scheduledCount = filtered.filter((c) => c.status === "Scheduled").length;
    const notScheduledCount = filtered.length - scheduledCount;

    return {
      scheduled: scheduledCount,
      notScheduled: notScheduledCount,
      totalInFilter: filtered.length,
    };
  }, [candidates, campaignFilter]);

  const globalTotal = candidates.length;

  const secondCardLabel = campaignFilter !== "All" ? campaignFilter : "All Campaigns";
  const secondCardCount = campaignSpecificCounts.totalInFilter;

  // ─────────────────────────────────────────────
  // EFFECTS
  // ─────────────────────────────────────────────
  useEffect(() => {
    fetchCandidates();
    const interval = setInterval(fetchCandidates, 30000);
    return () => clearInterval(interval);
  }, [fetchCandidates]);

  useEffect(() => {
    fetchCampaignNames();
    fetchInterviewLevels();
    fetchReasons();
  }, []);

  useEffect(() => {
    fetchNewCandidateCount();
    const interval = setInterval(fetchNewCandidateCount, 30000);
    return () => clearInterval(interval);
  }, [fetchNewCandidateCount]);

  useEffect(() => {
    if (
      selectedCandidate?.id &&
      selectedCandidate?.phone &&
      selectedCandidate?.campaignId &&
      (showViewPage || showUpdateModal)
    ) {
      fetchInterviewJourneyByPhone(
        selectedCandidate.id,
        selectedCandidate.phone,
        selectedCandidate.campaignId
      );
    }
  }, [selectedCandidate, showViewPage, showUpdateModal]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, campaignFilter, designationFilter, experienceFilter, interviewDateFilter, statusFilter]);

  // ─────────────────────────────────────────────
  // DERIVED: unique campaign names for dropdown
  // ─────────────────────────────────────────────
  const uniqueCampaigns = useMemo(() => {
    const names = campaignOptions
      .map((c) => c.CampaignName || c.campaignName || c.name || (typeof c === "string" ? c : ""))
      .filter(Boolean);
    return ["All", ...Array.from(new Set(names))];
  }, [campaignOptions]);

  // ─────────────────────────────────────────────
  // DERIVED: filtered candidates (for table)
  // ─────────────────────────────────────────────
  const filteredCandidates = useMemo(() => {
    const text = searchText.toLowerCase().trim();

    return candidates.filter((c) => {
      // Enhanced search: search across CandidateId, Phone, Name, Email, etc.
      const matchesSearch =
        !text ||
        [
          c.candidateId,      // CandidateId
          c.id,               // id
          c.name,             // Candidate Name
          c.phone,            // Phone
          c.email,            // Email
          c.currentLocation,  // Location
          c.designation,      // Designation
          c.businessUnit,     // Business Unit
          c.campaignName,     // Campaign
          c.status            // Status
        ]
          .join(" ")
          .toLowerCase()
          .includes(text);

      const matchesCampaign =
        campaignFilter === "All" || c.campaignName === campaignFilter;

      const matchesDesignation =
        designationFilter === "All" ||
        (c.designation || "").toLowerCase() === designationFilter.toLowerCase();

      const exp = Number(c.totalYearsExperience || 0);
      const matchesExperience =
        experienceFilter === "All"
          ? true
          : experienceFilter === "0-1"
            ? exp >= 0 && exp <= 1
            : experienceFilter === "1-3"
              ? exp > 1 && exp <= 3
              : experienceFilter === "3-5"
                ? exp > 3 && exp <= 5
                : experienceFilter === "5+"
                  ? exp > 5
                  : true;

      const matchesDate = interviewDateFilter
        ? (c.assignmentDate || "").slice(0, 10) === interviewDateFilter
        : true;

      const normalize = (val) => (val || "").toLowerCase().trim().replace(/\s+/g, " ");
      const matchesStatus =
        statusFilter === "All" ? true : normalize(c.status) === normalize(statusFilter);

      return matchesSearch && matchesCampaign && matchesDesignation && matchesExperience && matchesDate && matchesStatus;
    });
  }, [candidates, searchText, campaignFilter, designationFilter, experienceFilter, interviewDateFilter, statusFilter]);

  // ─────────────────────────────────────────────
  // PAGINATION
  // ─────────────────────────────────────────────
  const totalPages = Math.ceil(filteredCandidates.length / recordsPerPage) || 1;
  const paginatedCandidates = filteredCandidates.slice(
    (currentPage - 1) * recordsPerPage,
    currentPage * recordsPerPage
  );

  // ─────────────────────────────────────────────
  // STATUS BADGE
  // ─────────────────────────────────────────────
  const getStatusBadge = (status = "") => {
    const v = (status || "").toLowerCase().replace(/[\s-]/g, "");
    const map = {
      registered: { bg: "#f0fdf4", color: "#166534", border: "#bbf7d0", label: "Registered" },
      selected: { bg: "#16a34a", color: "#fff", border: "#16a34a", label: "Selected" },
      notselected: { bg: "#fee2e2", color: "#991b1b", border: "#fca5a5", label: "Not Selected" },
      waitinglist: { bg: "#f59e0b", color: "#fff", border: "#f59e0b", label: "Waiting list" },
      selectedappointed: { bg: "#2563eb", color: "#fff", border: "#2563eb", label: "Selected - Appointed" },
      scheduled: { bg: "#dbeafe", color: "#1d4ed8", border: "#93c5fd", label: "Scheduled" },
      pending: { bg: "#fef9c3", color: "#854d0e", border: "#fde68a", label: "Pending" },
    };
    const s = map[v] || { bg: "#f1f5f9", color: "#64748b", border: "#e2e8f0", label: status || "Unassign" };
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 5,
          background: s.bg,
          color: s.color,
          fontWeight: 700,
          fontSize: 11,
          padding: "4px 10px",
          borderRadius: 20,
          border: `1px solid ${s.border}`,
        }}
      >
        {s.label}
      </span>
    );
  };

  // ─────────────────────────────────────────────
  // WHATSAPP
  // ─────────────────────────────────────────────
  const sendWhatsAppReminder = async (appointment) => {
    try {
      const accessToken = import.meta.env.VITE_WHATSAPP_ACCESS_TOKEN;
      const phoneNumberId = import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID;
      const phone = String(appointment.contactNo || appointment.PhoneNo || "").replace(/\D/g, "");
      if (!phone || phone.length < 10) return false;
      const finalPhone = phone.length === 10 ? `91${phone}` : phone;
      await axios.post(
        `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
        {
          messaging_product: "whatsapp",
          to: finalPhone,
          type: "template",
          template: {
            name: "candidate_interview_scheduled",
            language: { code: "en" },
            components: [
              {
                type: "body",
                parameters: [
                  { type: "text", text: appointment.CandidateName || "-" },
                  { type: "text", text: appointment.NewInterviewDate || "-" },
                  { type: "text", text: appointment.InterviewTime || "-" },
                  { type: "text", text: appointment.InterviewLocation || "-" },
                ],
              },
            ],
          },
        },
        { headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" } }
      );
      return true;
    } catch (error) {
      console.error("WhatsApp error:", error?.response?.data || error);
      return false;
    }
  };

  // ─────────────────────────────────────────────
  // SAVE INTERVIEW
  // ─────────────────────────────────────────────
  const handleSaveInterview = async (form) => {
    try {
      // Validation
      if (!form.interviewLevelId) {
        toast.error("Please select interview level");
        return;
      }

      const finalInterviewDate = form.nextInterviewDate || form.interviewDate;
      const finalInterviewTime = form.nextInterviewTime || form.interviewTime;

      if (form.interviewLevelId && (!finalInterviewDate || !finalInterviewTime || !form.interviewPlace)) {
        toast.error("Interview Date, Time and Place are required");
        return;
      }

      const originalStatus = selectedCandidateInterview?.Status || "";
      const finalStatus = (form.nextInterviewDate && form.nextInterviewTime) 
        ? "Scheduled" 
        : (form.status || "Scheduled");

      const isStatusChanging = form.interviewScheduleId &&
        originalStatus.trim().toLowerCase() !== finalStatus.trim().toLowerCase();

      // Update
      if (form.interviewScheduleId) {
        const payload = {
          InterviewDate: finalInterviewDate,
          InterviewTime: finalInterviewTime,
          InterviewLocation: form.interviewPlace || null,
          ScheduledBy: form.scheduledBy || "Admin",
          Status: finalStatus,
          ReasonId: form.reasonId || null,
          InterviewLevelId: form.interviewLevelId || null,
          Remarks: form.remarks || null,
          Result: form.result || null,
        };

        if (isStatusChanging) {
          payload.InterviewedBy = form.interviewedBy.trim();
        }

        await api.put(`/interview_schedule/update/${form.interviewScheduleId}`, payload);
        toast.success("Interview schedule updated successfully");
      } else {
        await api.post("/interview_schedule/createInterviewSchedule", {
          PhoneNo: selectedCandidate.phone,
          CampaignId: selectedCandidate.campaignId,
          InterviewDate: finalInterviewDate,
          InterviewTime: finalInterviewTime,
          InterviewLocation: form.interviewPlace || null,
          ScheduledBy: form.scheduledBy || "Admin",
          InterviewedBy: form.interviewedBy.trim(),
          Status: finalStatus,
          ReasonId: form.reasonId || null,
          InterviewLevelId: form.interviewLevelId || null,
          Remarks: form.remarks || null,
          Result: form.result || null,
        });
        toast.success("Interview schedule created successfully");
      }

      // WhatsApp Reminder Logic
      const isReschedule = !!(form.nextInterviewDate && form.nextInterviewTime);
      const isNewSchedule = !form.interviewScheduleId;
      const isOnlyStatusChange = form.interviewScheduleId &&
        !isReschedule &&
        form.interviewDate === selectedCandidateInterview?.InterviewDate &&
        form.interviewTime === selectedCandidateInterview?.InterviewTime;

      if (!isOnlyStatusChange && (isReschedule || isNewSchedule)) {
        await sendWhatsAppReminder({
          CandidateName: selectedCandidate?.name,
          contactNo: selectedCandidate?.phone,
          NewInterviewDate: finalInterviewDate,
          InterviewTime: finalInterviewTime,
          InterviewLocation: form.interviewPlace,
        });
      }

      await fetchCandidates();
      await fetchInterviewJourneyByPhone(
        selectedCandidate.id,
        selectedCandidate.phone,
        selectedCandidate.campaignId
      );
      setShowUpdateModal(false);
    } catch (error) {
      console.error("Error saving interview:", error);
      toast.error(error?.response?.data?.message || "Failed to save interview details");
    }
  };

  const filterInputStyle = {
    background: "rgba(255,255,255,0.15)",
    border: "1.5px solid rgba(255,255,255,0.3)",
    borderRadius: 10,
    padding: "7px 10px 7px 32px",
    fontSize: 12,
    color: "#fff",
    outline: "none",
    width: "100%",
    height: 36,
    appearance: "auto",
    boxSizing: "border-box",
    fontFamily: "inherit",
  };

  const filterIconStyle = {
    position: "absolute",
    left: 10,
    top: "50%",
    transform: "translateY(-50%)",
    color: "rgba(255,255,255,0.8)",
    pointerEvents: "none",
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

  // ─────────────────────────────────────────────
  // VIEW PAGE RENDER
  // ─────────────────────────────────────────────
  if (showViewPage && selectedCandidate) {
    return (
      <>
        <CandidateViewPage
          candidate={selectedCandidate}
          onBack={() => {
            setShowViewPage(false);
            setSelectedCandidate(null);
            setInterviewJourney([]);
            setSelectedCandidateInterview(null);
          }}
          onOpenUpdate={() => setShowUpdateModal(true)}
          interviewJourney={interviewJourney}
          journeyLoading={journeyLoading}
        />
        {showUpdateModal && selectedCandidate && (
          <UpdateInterviewModal
            candidate={selectedCandidate}
            existingInterview={selectedCandidateInterview}
            campaignSchedules={campaignSchedules[selectedCandidate.campaignName] || {}}
            interviewLevels={interviewLevels}
            reasons={reasons}
            onClose={() => {
              setShowUpdateModal(false);
              setSelectedCandidateInterview(null);
            }}
            onSave={handleSaveInterview}
          />
        )}
        <style>{cssAnimations}</style>
      </>
    );
  }

  // ─────────────────────────────────────────────
  // MAIN RENDER
  // ─────────────────────────────────────────────
  return (
    <div style={{ backgroundColor: "#fff", minHeight: "100vh", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
      <div style={{ padding: "16px 28px 36px", position: "relative" }}>
        {/* HEADER: title + notification bell + toggle */}
        <div style={{ marginBottom: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: showSummaryCards ? 10 : 0,
            }}
          >
            <span
              style={{
                fontSize: 18,
                fontWeight: 800,
                color: "#064e3b",
                letterSpacing: "-0.3px",
                borderLeft: "3px solid #16a34a",
                paddingLeft: 10,
              }}
            >
              Candidate List
            </span>

            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {/* NOTIFICATION BUTTON WITH LOADING SPINNER */}
              <button
                onClick={handleNotifClick}
                title="Refresh candidates"
                disabled={notifLoading}
                style={{
                  position: "relative",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 34,
                  height: 34,
                  borderRadius: 9,
                  background: notifCount > 0 ? "#ecfdf5" : "#f9fafb",
                  border: `1.5px solid ${notifCount > 0 ? "#bbf7d0" : "#e5e7eb"}`,
                  color: notifCount > 0 ? "#16a34a" : "#9ca3af",
                  cursor: notifLoading ? "wait" : "pointer",
                  transition: "all 0.2s",
                  opacity: notifLoading ? 0.6 : 1,
                }}
              >
                {notifLoading ? (
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      border: "2px solid #16a34a",
                      borderTopColor: "transparent",
                      borderRadius: "50%",
                      animation: "cl-spin 0.6s linear infinite",
                    }}
                  />
                ) : (
                  <BellFill size={14} />
                )}
                {!notifLoading && notifCount > 0 && (
                  <span
                    style={{
                      position: "absolute",
                      top: -6,
                      right: -6,
                      minWidth: 18,
                      height: 18,
                      borderRadius: 9,
                      background: "#ef4444",
                      color: "#fff",
                      fontSize: 10,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      padding: "0 4px",
                      boxShadow: "0 0 0 2px #fff",
                      animation: "cl-pulse 1.5s ease-in-out infinite",
                    }}
                  >
                    {notifCount > 99 ? "99+" : notifCount}
                  </span>
                )}
              </button>

              {/* TOGGLE DASHBOARD BUTTON */}
              <button
                onClick={() => setShowSummaryCards((v) => !v)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  background: "#f0fdf4",
                  border: "1.5px solid #bbf7d0",
                  borderRadius: 8,
                  color: "#166534",
                  fontSize: 11,
                  fontWeight: 700,
                  padding: "4px 10px",
                  cursor: "pointer",
                }}
              >
                {showSummaryCards ? (
                  <>
                    <ChevronUp size={11} /> Hide Dashboard
                  </>
                ) : (
                  <>
                    <ChevronDown size={11} /> Show Dashboard
                  </>
                )}
              </button>
            </div>
          </div>

          {/* SUMMARY CARDS */}
          <div
            style={{
              overflow: "hidden",
              maxHeight: showSummaryCards ? "200px" : "0px",
              opacity: showSummaryCards ? 1 : 0,
              transition: "max-height 0.35s ease, opacity 0.3s ease",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))",
                gap: 14,
              }}
            >
              {[
                {
                  label: "Total Candidates",
                  count: globalTotal,
                  icon: <PeopleFill size={20} />,
                  bg: "#dcfce7",
                  iconBg: "#16a34a",
                  statusKey: "All",
                },
                {
                  label: secondCardLabel,
                  count: secondCardCount,
                  icon: <MegaphoneFill size={18} />,
                  bg: "#fef9c3",
                  iconBg: "#f59e0b",
                  statusKey: null,
                },
                {
                  label: "Scheduled",
                  count: campaignSpecificCounts.scheduled,
                  icon: <CalendarEventFill size={18} />,
                  bg: "#dbeafe",
                  iconBg: "#3b82f6",
                  statusKey: "Scheduled",
                },
                {
                  label: "Not Scheduled",
                  count: campaignSpecificCounts.notScheduled,
                  icon: <ClockFill size={18} />,
                  bg: "#f1f5f9",
                  iconBg: "#64748b",
                  statusKey: "Pending",
                },
              ].map(({ label, count, icon, bg, iconBg, statusKey }) => (
                <div
                  key={label}
                  onClick={() => statusKey && handleCardClick(statusKey)}
                  style={{
                    background: "#fff",
                    borderRadius: 14,
                    padding: "14px 18px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    boxShadow: "0 2px 12px rgba(6,78,59,0.08)",
                    border: `1px solid ${bg}`,
                    cursor: statusKey ? "pointer" : "default",
                    transition: "transform 0.15s, box-shadow 0.15s",
                  }}
                  onMouseEnter={(e) => {
                    if (statusKey) {
                      e.currentTarget.style.transform = "translateY(-2px)";
                      e.currentTarget.style.boxShadow = "0 6px 20px rgba(6,78,59,0.14)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (statusKey) {
                      e.currentTarget.style.transform = "translateY(0)";
                      e.currentTarget.style.boxShadow = "0 2px 12px rgba(6,78,59,0.08)";
                    }
                  }}
                >
                  <div
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 11,
                      background: bg,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: iconBg,
                      flexShrink: 0,
                    }}
                  >
                    {icon}
                  </div>
                  <div>
                    <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", lineHeight: 1 }}>
                      {count}
                    </div>
                    <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 600, marginTop: 2 }}>
                      {label}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* TABLE CARD */}
        <div
          style={{
            background: "#fff",
            borderRadius: 20,
            boxShadow: "0 4px 32px rgba(6,78,59,0.12)",
            overflow: "hidden",
            border: "1px solid #e5e7eb",
          }}
        >
          {/* FILTER BAR */}
          <div
            style={{
              background: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)",
              padding: "16px 24px 18px",
            }}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))",
                gap: 10,
              }}
            >
              {/* Search with Clear Button */}
              <div>
                <label style={filterLabelStyle}>Search</label>
                <div style={{ position: "relative" }}>
                  <span style={filterIconStyle}>
                    <Search size={12} />
                  </span>
                  <input
                    type="text"
                    placeholder="Search ID, Name, Phone..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    style={{
                      ...filterInputStyle,
                      background: "transparent",
                      border: "1.5px solid rgba(255,255,255,0.3)",
                      borderRadius: 10,
                      paddingLeft: 32,
                      paddingRight: searchText ? 28 : 10,
                      color: "#fff",
                      fontSize: 12,
                      height: 36,
                    }}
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

              {/* Campaign Dropdown with SearchableSelect + Clear */}
              <div>
                <label style={filterLabelStyle}>Campaign</label>
                <div style={{ position: "relative" }}>
                  <SearchableSelect
                    options={uniqueCampaigns.filter(c => c !== "All")}
                    value={campaignFilter === "All" ? "" : campaignFilter}
                    onChange={(selected) => {
                      const campaignName = selected || "All";
                      handleCampaignChange(campaignName);
                    }}
                    placeholder="Select campaign..."
                    disabled={false}
                  />
                </div>
              </div>

              {/* Designation Dropdown with SearchableSelect */}
              <div>
                <label style={filterLabelStyle}>Designation</label>
                <div style={{ position: "relative" }}>
                  <SearchableSelect
                    options={designationOptions.map(d => d.DesignationName)}
                    value={designationFilter === "All" ? "" : designationFilter}
                    onChange={(selected) => {
                      const designationName = selected || "All";
                      setDesignationFilter(designationName);
                    }}
                    placeholder={
                      campaignFilter === "All"
                        ? "Select campaign first..."
                        : designationOptions.length === 0
                          ? "Loading designations..."
                          : "Select designation..."
                    }
                    disabled={campaignFilter === "All" || designationOptions.length === 0}
                  />
                </div>
              </div>

              {/* Experience with CustomSelect */}
              <div>
                <label style={filterLabelStyle}>Experience</label>
                <div style={{ position: "relative" }}>
                  <CustomSelect
                    options={[
                      { value: "All", label: "All" },
                      { value: "0-1", label: "0 - 1 Years" },
                      { value: "1-3", label: "1 - 3 Years" },
                      { value: "3-5", label: "3 - 5 Years" },
                      { value: "5+", label: "5+ Years" }
                    ]}
                    value={experienceFilter}
                    onChange={(selectedValue) => {
                      setExperienceFilter(selectedValue || "All");
                    }}
                    placeholder="Select experience..."
                    disabled={false}
                  />
                </div>
              </div>

              {/* Status Dropdown */}
              <div>
                <label style={filterLabelStyle}>Status</label>
                <div style={{ position: "relative" }}>
                  <CustomSelect
                    options={[
                      { value: "All", label: "All Status" },
                      { value: "Registered", label: "Registered" },
                      { value: "Scheduled", label: "Scheduled" },
                      { value: "Pending", label: "Pending" },
                      { value: "Selected", label: "Selected" },
                      { value: "Not Selected", label: "Not Selected" },
                    ]}
                    value={statusFilter}
                    onChange={(selectedValue) => {
                      setStatusFilter(selectedValue || "All");
                    }}
                    placeholder="Select status..."
                    disabled={false}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* TABLE */}
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5, minWidth: 1000 }}>
              <thead>
                <tr style={{ background: "#f0fdf4", borderBottom: "2px solid #bbf7d0" }}>
                  {["S.No", "Candidate ID", "Candidate", "Campaign", "Designation", "Experience", "Interview Date", "Status", "Actions"].map((h) => (
                    <th
                      key={h}
                      style={{
                        padding: "12px 16px",
                        textAlign: "left",
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#15803d",
                        letterSpacing: "0.7px",
                        textTransform: "uppercase",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center", padding: 60 }}>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 12,
                          color: "#9ca3af",
                        }}
                      >
                        <div
                          style={{
                            width: 36,
                            height: 36,
                            border: "3px solid #dcfce7",
                            borderTopColor: "#16a34a",
                            borderRadius: "50%",
                            animation: "cl-spin 0.8s linear infinite",
                          }}
                        />
                        <span>Loading candidates...</span>
                      </div>
                    </td>
                  </tr>
                ) : paginatedCandidates.length > 0 ? (
                  paginatedCandidates.map((candidate, index) => (
                    <tr
                      key={candidate.id}
                      style={{
                        borderBottom: "1px solid #dcfce7",
                        background: index % 2 === 0 ? "#fff" : "#f9fafb",
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "#ecfdf5")}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = index % 2 === 0 ? "#fff" : "#f9fafb")
                      }
                    >
                      <td style={{ padding: "11px 16px" }}>
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 7,
                            background: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
                            border: "1px solid #a7f3d0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontWeight: 700,
                            fontSize: 11,
                            color: "#065f46",
                          }}
                        >
                          {(currentPage - 1) * recordsPerPage + index + 1}
                        </div>
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <span
                          style={{
                            background: "#f0fdf4",
                            color: "#065f46",
                            fontWeight: 600,
                            fontSize: 11,
                            padding: "3px 10px",
                            borderRadius: 20,
                            border: "1px solid #bbf7d0",
                            whiteSpace: "nowrap",
                            fontFamily: "monospace",
                            letterSpacing: "0.3px",
                          }}
                        >
                          {candidate.candidateId || "-"}
                        </span>
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <div
                          style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
                          onClick={() => {
                            setSelectedCandidate(candidate);
                            setShowViewPage(true);
                          }}
                        >
                          <div
                            style={{
                              width: 34,
                              height: 34,
                              borderRadius: 9,
                              background: "linear-gradient(135deg,#16a34a,#15803d)",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: 12,
                              fontWeight: 700,
                              color: "#fff",
                              flexShrink: 0,
                            }}
                          >
                            {candidate.name?.charAt(0)?.toUpperCase() || "C"}
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, color: "#111827", fontSize: 13 }}>
                              {candidate.name || "-"}
                            </div>
                            <div style={{ fontSize: 11, color: "#6b7280" }}>{candidate.email}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <span
                          style={{
                            background: "#dcfce7",
                            color: "#166534",
                            border: "1px solid #bbf7d0",
                            fontWeight: 600,
                            fontSize: 11,
                            padding: "3px 10px",
                            borderRadius: 20,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {candidate.campaignName || "-"}
                        </span>
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <span
                          style={{
                            background: "#dcfce7",
                            color: "#166534",
                            border: "1px solid #bbf7d0",
                            fontWeight: 600,
                            fontSize: 11,
                            padding: "3px 10px",
                            borderRadius: 20,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {candidate.designation || "-"}
                        </span>
                      </td>
                      <td style={{ padding: "11px 16px" }}>
                        <span
                          style={{
                            background: "#f0fdf4",
                            color: "#166534",
                            fontWeight: 600,
                            fontSize: 11,
                            padding: "3px 10px",
                            borderRadius: 20,
                            border: "1px solid #bbf7d0",
                          }}
                        >
                          {candidate.totalYearsExperience || 0} Yrs
                        </span>
                      </td>
                      <td style={{ padding: "11px 16px", whiteSpace: "nowrap" }}>
                        {candidate.assignmentDate ? (
                          <span
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 5,
                              background: "#dcfce7",
                              color: "#166534",
                              fontWeight: 600,
                              fontSize: 11,
                              padding: "3px 10px",
                              borderRadius: 20,
                              border: "1px solid #bbf7d0",
                            }}
                          >
                            <Calendar2CheckFill size={9} />
                            {formatDisplayDate(candidate.assignmentDate)}
                          </span>
                        ) : (
                          <span
                            style={{
                              background: "#f1f5f9",
                              color: "#94a3b8",
                              fontWeight: 500,
                              fontSize: 11,
                              padding: "3px 10px",
                              borderRadius: 20,
                              border: "1px solid #e2e8f0",
                            }}
                          >
                            Not Assigned
                          </span>
                        )}
                      </td>
                      <td style={{ padding: "11px 16px" }}>{getStatusBadge(candidate.status)}</td>
                      <td style={{ padding: "11px 16px" }}>
                        <div style={{ display: "flex", gap: 7 }}>
                          <button
                            onClick={() => {
                              setSelectedCandidate(candidate);
                              setShowUpdateModal(true);
                            }}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              padding: "5px 12px",
                              borderRadius: 7,
                              background: "#fff",
                              border: "1.5px solid #bbf7d0",
                              color: "#166534",
                              fontWeight: 700,
                              fontSize: 11,
                              cursor: "pointer",
                              whiteSpace: "nowrap",
                            }}
                          >
                            <PencilFill size={10} /> Update
                          </button>
                          <button
                            onClick={() => {
                              setSelectedCandidate(candidate);
                              setShowViewPage(true);
                            }}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              padding: "5px 12px",
                              borderRadius: 7,
                              background: "linear-gradient(135deg,#16a34a,#15803d)",
                              border: "none",
                              color: "#fff",
                              fontWeight: 700,
                              fontSize: 11,
                              cursor: "pointer",
                              whiteSpace: "nowrap",
                              boxShadow: "0 2px 6px rgba(22,163,74,0.3)",
                            }}
                          >
                            <EyeFill size={10} /> View
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="9" style={{ textAlign: "center", padding: 64 }}>
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <div
                          style={{
                            width: 60,
                            height: 60,
                            borderRadius: 16,
                            background: "linear-gradient(135deg,#ecfdf5,#d1fae5)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 26,
                          }}
                        >
                          👤
                        </div>
                        <div style={{ fontWeight: 700, color: "#111827", fontSize: 15 }}>
                          No candidates found
                        </div>
                        <div style={{ color: "#9ca3af", fontSize: 13 }}>
                          Try adjusting your filters or search text
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div
            style={{
              padding: "12px 24px",
              borderTop: "1px solid #bbf7d0",
              background: "#f0fdf4",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ fontSize: 12, color: "#6b7280" }}>
              Showing{" "}
              <strong style={{ color: "#111827" }}>
                {filteredCandidates.length === 0 ? 0 : (currentPage - 1) * recordsPerPage + 1}
              </strong>
              {" – "}
              <strong style={{ color: "#111827" }}>
                {Math.min(currentPage * recordsPerPage, filteredCandidates.length)}
              </strong>
              {" of "}
              <strong style={{ color: "#111827" }}>{filteredCandidates.length}</strong> records
            </span>
            <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: "5px 12px",
                  borderRadius: 7,
                  border: "1.5px solid #bbf7d0",
                  background: currentPage === 1 ? "#f0fdf4" : "#fff",
                  color: currentPage === 1 ? "#9ca3af" : "#166534",
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: currentPage === 1 ? "not-allowed" : "pointer",
                }}
              >
                ‹ Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: 7,
                    border: page === currentPage ? "none" : "1.5px solid #bbf7d0",
                    background: page === currentPage ? "linear-gradient(135deg,#16a34a,#15803d)" : "#fff",
                    color: page === currentPage ? "#fff" : "#166534",
                    fontWeight: 700,
                    fontSize: 12,
                    cursor: "pointer",
                  }}
                >
                  {page}
                </button>
              ))}
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: "5px 12px",
                  borderRadius: 7,
                  border: "1.5px solid #bbf7d0",
                  background: currentPage === totalPages ? "#f0fdf4" : "#fff",
                  color: currentPage === totalPages ? "#9ca3af" : "#166534",
                  fontWeight: 600,
                  fontSize: 12,
                  cursor: currentPage === totalPages ? "not-allowed" : "pointer",
                }}
              >
                Next ›
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* UPDATE MODAL */}
      {showUpdateModal && selectedCandidate && (
        <UpdateInterviewModal
          candidate={selectedCandidate}
          existingInterview={selectedCandidateInterview}
          campaignSchedules={campaignSchedules[selectedCandidate.campaignName] || {}}
          interviewLevels={interviewLevels}
          reasons={reasons}
          onClose={() => {
            setShowUpdateModal(false);
            setSelectedCandidateInterview(null);
          }}
          onSave={handleSaveInterview}
        />
      )}

      <style>{cssAnimations}</style>
    </div>
  );
};

// ─────────────────────────────────────────────
// CSS ANIMATIONS
// ─────────────────────────────────────────────
const cssAnimations = `
  @keyframes cl-spin {
    from { transform: rotate(0deg); }
    to   { transform: rotate(360deg); }
  }
  @keyframes cl-fadeup {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes cl-pulse {
    0%, 100% { opacity: 1; transform: scale(1); }
    50%       { opacity: 0.8; transform: scale(1.15); }
  }
  select option {
    background: #064e3b;
    color: #fff;
  }
`;

export default CandidatePage;