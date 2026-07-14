

import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { MegaphoneFill, BriefcaseFill } from "react-bootstrap-icons";
import CandidateViewPage from "./CandidateViewPage";
import UpdateInterviewModal from "../../componets/UpdateInterviewModal";

// API 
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

const formatDate = (val) => {
    if (!val) return null;
    const d = new Date(val);
    if (isNaN(d)) return val;
    return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
};

const normalizeCandidate = (item) => ({
    id: item.CandidateId || item.id || item.PhoneNo || "",
    name: item.CandidateName || item.name || "",
    phone: item.PhoneNo || item.ContactNo || "",
    email: item.EmailId || item.Email || item.email || "-",
    currentLocation: item.CurrentLocation || item.Location || "-",
    designation: item.Designation || item.designation || "-",
    businessUnit: item.BusinessUnit || item.businessUnit || "-",
    resume: item.Resume || item.resume || "",
    campaignName: item.CampaignName || item.Campaign || "-",
    campaignId: item.CampaignId || item.campaignId || "",
    totalYearsExperience: Number(item.TotalYearsOfExperience ?? 0) || 0,
    assignmentDate: item.InterviewDate || item.AssignmentDate || "",
    status: (item.Status || item.status || "Pending").toString(),
    interviewLevelName: item.InterviewLevelName || "",
    interviewScheduleId: item.InterviewScheduleId,
    interviewTime: item.InterviewTime,
    interviewPlace: item.InterviewPlace,
});

// ─── STATUS CONFIG ────────────────────────────
const STATUS_MAP = {
    scheduled: { bg: "#dbeafe", color: "#1e40af", dot: "#3b82f6", label: "Scheduled" },
    selected: { bg: "#dcfce7", color: "#166534", dot: "#22c55e", label: "Selected" },
    notselected: { bg: "#fee2e2", color: "#991b1b", dot: "#ef4444", label: "Not Selected" },
    pending: { bg: "#fef9c3", color: "#854d0e", dot: "#eab308", label: "Pending" },
    waitinglist: { bg: "#fef3c7", color: "#92400e", dot: "#f59e0b", label: "Waiting List" },
    registered: { bg: "#f0fdf4", color: "#166534", dot: "#4ade80", label: "Registered" },
    selectedappointed: { bg: "#ede9fe", color: "#4c1d95", dot: "#8b5cf6", label: "Appointed" },
};

const StatusBadge = ({ status }) => {
    const key = (status || "").toLowerCase().replace(/[\s-]/g, "");
    const s = STATUS_MAP[key] || { bg: "#f1f5f9", color: "#64748b", dot: "#94a3b8", label: status || "Unknown" };
    return (
        <span style={{
            display: "inline-flex", alignItems: "center", gap: 6,
            background: s.bg, color: s.color, fontSize: 11, fontWeight: 700,
            padding: "4px 10px", borderRadius: 99, whiteSpace: "nowrap",
        }}>
            <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
            {s.label}
        </span>
    );
};

// ─── AVATAR ───────────────────────────────────
const AVATAR_COLORS = [
    ["#bbf7d0", "#166534"], ["#bfdbfe", "#1e40af"], ["#ddd6fe", "#4c1d95"],
    ["#fed7aa", "#9a3412"], ["#fecaca", "#991b1b"], ["#d1fae5", "#065f46"],
];
const Avatar = ({ name, size = 36 }) => {
    const idx = (name?.charCodeAt(0) || 0) % AVATAR_COLORS.length;
    const [bg, fg] = AVATAR_COLORS[idx];
    return (
        <div style={{
            width: size, height: size, borderRadius: 10, background: bg,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: size * 0.38, fontWeight: 700, color: fg, flexShrink: 0,
        }}>
            {name?.charAt(0)?.toUpperCase() || "?"}
        </div>
    );
};

// ─── SKELETON ROW ─────────────────────────────
const SkeletonRow = () => (
    <tr>
        {[28, 180, 120, 100, 70, 100, 90, 100].map((w, i) => (
            <td key={i} style={{ padding: "14px 16px" }}>
                <div style={{
                    height: 14, width: w, borderRadius: 6,
                    background: "linear-gradient(90deg,#f0fdf4 25%,#dcfce7 50%,#f0fdf4 75%)",
                    backgroundSize: "200% 100%",
                    animation: "shimmer 1.4s infinite",
                }} />
            </td>
        ))}
    </tr>
);

// ─── STAT CARD ────────────────────────────────
const StatCard = ({ label, value, color, icon }) => (
    <div style={{
        background: "#fff", borderRadius: 14, padding: "14px 18px",
        border: "1px solid #e5e7eb", display: "flex", alignItems: "center", gap: 14,
        boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
    }}>
        <div style={{
            width: 42, height: 42, borderRadius: 12, background: color + "22",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20,
        }}>
            {icon}
        </div>
        <div>
            <div style={{ fontSize: 22, fontWeight: 800, color: "#111827", lineHeight: 1 }}>{value}</div>
            <div style={{ fontSize: 11, color: "#6b7280", marginTop: 2, fontWeight: 500 }}>{label}</div>
        </div>
    </div>
);

// ─── MAIN COMPONENT ───────────────────────────
const NonSelectedCandidatePage = () => {
    const api = useMemo(() => getApiClient(), []);
    const [campaignOptions, setCampaignOptions] = useState([]); // [{CampaignId, CampaignName}]
    const [designationOptions, setDesignationOptions] = useState([]); // [{Id, DesignationName}]
    const [interviewLevels, setInterviewLevels] = useState([]);
    const [reasons, setReasons] = useState([]);
    const [interviewJourney, setInterviewJourney] = useState([]);
    const [journeyLoading, setJourneyLoading] = useState(false);
    const [showViewPage, setShowViewPage] = useState(false);
    const [showUpdateModal, setShowUpdateModal] = useState(false);
    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [selectedCandidateInterview, setSelectedCandidateInterview] = useState(null);
    const [campaignSchedules] = useState({});

    // Selected level
    const [selectedLevelName, setSelectedLevelName] = useState("");
    const [selectedLevelId, setSelectedLevelId] = useState(null);

    // Data & UI state
    const [candidates, setCandidates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [search, setSearch] = useState("");
    const [campaignFilter, setCampaignFilter] = useState("All");
    const [campaignIdFilter, setCampaignIdFilter] = useState("");
    const [designationFilter, setDesignationFilter] = useState("All");
    const [expFilter, setExpFilter] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");
    const [page, setPage] = useState(1);
    const [refreshing, setRefreshing] = useState(false);
    const PER_PAGE = 12;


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
                e.stopPropagation();  // prevent opening dropdown
                onChange(null);       // signal clear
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
                            background: "transparent",  // ✅ transparent to match dark green bar
                            border: "1.5px solid rgba(255,255,255,0.3)", // light border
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
    
            // Normalise options: if string, treat as { value: string, label: string }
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
        /* ─── Custom Select – Light Theme (white background, no search, with clear) ─── */
        const CustomSelectLight = ({ options = [], value, onChange, placeholder = "Select option", disabled }) => {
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
    
            return (
                <div ref={wrapRef} style={{ position: "relative", width: "100%" }}>
                    <div
                        onClick={() => { if (!disabled) setOpen(o => !o); }}
                        style={{
                            display: "flex", alignItems: "center", justifyContent: "space-between",
                            height: 42, padding: "0 16px",
                            background: disabled ? "#f8fafc" : "#fff",
                            border: `1.5px solid ${open ? "#10b981" : "#e2e8f0"}`,
                            borderRadius: 10,
                            cursor: disabled ? "not-allowed" : "pointer",
                            fontSize: 14,
                            color: value ? "#1f2937" : "#9ca3af",
                            boxShadow: open ? "0 0 0 3px rgba(16,185,129,0.1)" : "none",
                            transition: "all .15s",
                        }}
                    >
                        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                            {displayValue || placeholder}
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
                            boxShadow: "0 8px 24px rgba(0,0,0,0.1)", overflow: "hidden",
                        }}>
                            <div style={{ maxHeight: 220, overflowY: "auto" }}>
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
                                            onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                                            onMouseLeave={e => e.currentTarget.style.background = "transparent"}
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

    // ─── Fetch interview levels dynamically ─────
    const fetchInterviewLevels = useCallback(async () => {
        try {
            const res = await api.get("/interview_level/getInterviewLevelList");
            const levels = safeArray(res.data);
            setInterviewLevels(levels);
            if (levels.length > 0) {
                setSelectedLevelName(levels[0].LevelName);
                setSelectedLevelId(levels[0].InterviewLevelId);
            }
        } catch (e) {
            console.error("Failed to fetch interview levels", e);
            toast.error("Could not load interview levels");
        }
    }, [api]);

    // ============================================
    // FETCH INTERVIEW JOURNEY
    // ============================================
    const fetchInterviewJourneyByPhone = async (
        candidateId,
        phoneNo,
        campaignId
    ) => {
        if (!candidateId || !phoneNo || !campaignId) return;

        try {
            setJourneyLoading(true);

            const res = await api.get("/interview_schedule/by-phone", {
                params: {
                    CandidateId: candidateId,
                    PhoneNo: phoneNo,
                    CampaignId: campaignId,
                },
            });

            const rows = safeArray(res.data);

            setInterviewJourney(rows);

            setSelectedCandidateInterview(
                rows.length > 0 ? rows[rows.length - 1] : null
            );
        } catch (error) {
            console.error("Error fetching interview journey:", error);
            setInterviewJourney([]);
            setSelectedCandidateInterview(null);
        } finally {
            setJourneyLoading(false);
        }
    };

    // ─── Fetch candidates for the selected level ─
    const fetchCandidates = useCallback(async () => {
        if (!selectedLevelName) return;
        try {
            setLoading(true);
            const res = await api.get("/interview_schedule/non-selected-candidates", {
                params: { levelName: selectedLevelName }
            });
            const rows = res?.data?.content || res?.data?.data || [];
            setCandidates(Array.isArray(rows) ? rows.map(normalizeCandidate) : []);
        } catch (e) {
            console.error(e);
            toast.error("Failed to load candidates");
            setCandidates([]);
        } finally {
            setLoading(false);
        }
    }, [selectedLevelName, api]);

    // ─────────────────────────────────────────────
    // FETCH: CAMPAIGN NAMES (objects with Id + Name)
    // ─────────────────────────────────────────────
    const fetchCampaignNames = useCallback(async () => {
        try {
            const res = await api.get("/designation/campaign-names");
            const rows = res?.data?.content || [];
            setCampaignOptions(Array.isArray(rows) ? rows : []);
        } catch (error) {
            console.error("Error fetching campaign names:", error);
            setCampaignOptions([]);
        }
    }, [api]);

    // ─────────────────────────────────────────────
    // FETCH: DESIGNATIONS BY CAMPAIGN ID
    // ─────────────────────────────────────────────
    const fetchDesignationsByCampaign = useCallback(async (campaignId) => {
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
    }, [api]);

    // ─── Campaign change handler ─────────────────
    const handleCampaignChange = useCallback(async (campaignName) => {
        setCampaignFilter(campaignName);
        setDesignationFilter("All");
        setPage(1);
        if (campaignName === "All") {
            setDesignationOptions([]);
            setCampaignIdFilter("");
            return;
        }
        const selectedCampaign = campaignOptions.find(c => c.CampaignName === campaignName);
        if (selectedCampaign?.CampaignId) {
            setCampaignIdFilter(selectedCampaign.CampaignId);
            await fetchDesignationsByCampaign(selectedCampaign.CampaignId);
        } else {
            setDesignationOptions([]);
        }
    }, [campaignOptions, fetchDesignationsByCampaign]);

    // Refresh (manual)
    const handleRefresh = async () => {
        setRefreshing(true);
        await fetchCandidates();
        setRefreshing(false);
        toast.info("Data refreshed");
    };

    // When level changes, reset filters and fetch
    useEffect(() => {
        if (selectedLevelName) {
            setPage(1);
            setSearch("");
            setCampaignFilter("All");
            setDesignationFilter("All");
            setExpFilter("All");
            setStatusFilter("All");
            fetchCandidates();
        }
    }, [selectedLevelName, fetchCandidates]);

    // Reset page when filters change
    useEffect(() => {
        setPage(1);
    }, [search, campaignFilter, designationFilter, expFilter, statusFilter]);

    // Fetch levels and campaigns on mount
    useEffect(() => {
        fetchInterviewLevels();
        fetchCampaignNames();
    }, [fetchInterviewLevels, fetchCampaignNames]);

    // ── Filtering logic ─────────────────────────
    const uniqueCampaigns = useMemo(() =>
        ["All", ...Array.from(new Set(campaignOptions.map(c => c.CampaignName)))], [campaignOptions]);

    const filtered = useMemo(() => {
        const t = search.toLowerCase().trim();
        return candidates.filter((c) => {
            if (t && !`${c.name} ${c.email} ${c.phone} ${c.campaignName} ${c.designation} ${c.status}`.toLowerCase().includes(t)) return false;
            if (campaignFilter !== "All" && c.campaignName !== campaignFilter) return false;
            if (designationFilter !== "All" && c.designation !== designationFilter) return false;
            const exp = Number(c.totalYearsExperience || 0);
            if (expFilter === "0-1" && !(exp >= 0 && exp <= 1)) return false;
            if (expFilter === "1-3" && !(exp > 1 && exp <= 3)) return false;
            if (expFilter === "3-5" && !(exp > 3 && exp <= 5)) return false;
            if (expFilter === "5+" && exp <= 5) return false;
            if (statusFilter !== "All" && c.status.toLowerCase() !== statusFilter.toLowerCase()) return false;
            return true;
        });
    }, [candidates, search, campaignFilter, designationFilter, expFilter, statusFilter]);

    const totalPages = Math.ceil(filtered.length / PER_PAGE) || 1;
    const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

    // Summary stats for current level
    const stats = useMemo(() => ({
        total: candidates.length,
        scheduled: candidates.filter(c => c.status.toLowerCase().includes("schedul")).length,
        selected: candidates.filter(c => c.status.toLowerCase() === "selected").length,
        pending: candidates.filter(c => c.status.toLowerCase().includes("pending")).length,
    }), [candidates]);

    // ── Static data (reasons) ────────────────────
    const fetchStaticData = useCallback(async () => {
        try {
            const rsnRes = await api.get("/reason_master/getReasonList");
            setReasons(safeArray(rsnRes.data).map(i => ({ id: i.ReasonId || i.Id, name: i.ReasonName || i.Name || "Reason" })));
        } catch (e) { console.error(e); }
    }, [api]);

    useEffect(() => { fetchStaticData(); }, [fetchStaticData]);

    // ── Journey & modals ────────────────────────
    const fetchJourney = useCallback(async (candidateId, phoneNo, campaignId) => {
        if (!candidateId || !phoneNo || !campaignId) return;
        setJourneyLoading(true);
        try {
            const res = await api.get("/interview_schedule/by-phone", { params: { CandidateId: candidateId, PhoneNo: phoneNo, CampaignId: campaignId } });
            const rows = safeArray(res.data);
            setInterviewJourney(rows);
            setSelectedCandidateInterview(rows.at(-1) || null);
        } catch {
            setInterviewJourney([]);
            setSelectedCandidateInterview(null);
        } finally { setJourneyLoading(false); }
    }, [api]);

    useEffect(() => {
        if (selectedCandidate?.id && selectedCandidate?.phone && selectedCandidate?.campaignId && (showViewPage || showUpdateModal)) {
            fetchJourney(selectedCandidate.id, selectedCandidate.phone, selectedCandidate.campaignId);
        }
    }, [selectedCandidate, showViewPage, showUpdateModal, fetchJourney]);


    // ─────────────────────────────────────────────
    // WHATSAPP & SAVE INTERVIEW (unchanged, but kept for completeness)
    // ─────────────────────────────────────────────
    const sendWhatsAppReminder = async (appointment) => {
        try {
            const accessToken = import.meta.env.VITE_WHATSAPP_ACCESS_TOKEN;
            const phoneNumberId = import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID;
            const phone = String(appointment.contactNo || appointment.PhoneNo || appointment.PhoneNumber || "").replace(/\D/g, "");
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
    // const handleSaveInterview = async (form) => {
    //     try {
    //         if (!form.interviewLevelId) { toast.error("Please select interview level"); return; }
    //         if (form.interviewScheduleId) {
    //             const payload = {
    //                 InterviewDate: form.interviewDate || null,
    //                 InterviewTime: form.interviewTime || null,
    //                 InterviewLocation: form.interviewPlace || null,
    //                 ScheduledBy: form.scheduledBy || "Admin",
    //                 Status: form.status,
    //                 ReasonId: form.reasonId || null,
    //                 InterviewLevelId: form.interviewLevelId || null,
    //                 Remarks: form.remarks || null,
    //                 Result: form.result || null,
    //             };
    //             if (form.nextInterviewDate && form.nextInterviewTime) {
    //                 payload.InterviewDate = form.nextInterviewDate;
    //                 payload.InterviewTime = form.nextInterviewTime;
    //                 payload.Status = "Scheduled";
    //             }
    //             await api.put(`/interview_schedule/update/${form.interviewScheduleId}`, payload);
    //             toast.success("Updated successfully!");
    //         } else {
    //             if (!form.interviewDate || !form.interviewTime) { toast.error("Date and time required"); return; }
    //             await api.post("/interview_schedule/createInterviewSchedule", {
    //                 PhoneNo: selectedCandidate.phone,
    //                 CampaignId: selectedCandidate.campaignId,
    //                 InterviewDate: form.interviewDate,
    //                 InterviewTime: form.interviewTime,
    //                 InterviewLocation: form.interviewPlace || null,
    //                 ScheduledBy: form.scheduledBy || "Admin",
    //                 Status: form.status || "Scheduled",
    //                 ReasonId: form.reasonId || null,
    //                 InterviewLevelId: form.interviewLevelId || null,
    //                 Remarks: form.remarks || null,
    //                 Result: form.result || null,
    //             });
    //             toast.success("Schedule created!");
    //         }
    //         await fetchJourney(selectedCandidate.id, selectedCandidate.phone, selectedCandidate.campaignId);
    //         await fetchCandidates();
    //         setShowUpdateModal(false);
    //     } catch (err) {
    //         toast.error(err?.response?.data?.message || "Failed to save");
    //     }
    // };

    // ─── Filter input styles (green gradient theme) ───

    const handleSaveInterview = async (form) => {

        try {

            // =========================================
            // Validation
            // =========================================

            if (!form.interviewLevelId) {

                toast.error(
                    "Please select interview level"
                );

                return;
            }

            // =========================================
            // Interview Schedule Validation
            // =========================================

            const finalInterviewDate =
                form.nextInterviewDate ||
                form.interviewDate;

            const finalInterviewTime =
                form.nextInterviewTime ||
                form.interviewTime;

            if (
                form.interviewLevelId &&
                (
                    !finalInterviewDate ||
                    !finalInterviewTime ||
                    !form.interviewPlace
                )
            ) {

                toast.error(
                    "Interview Date, Time and Place are required"
                );

                return;
            }

            // =========================================
            // Existing Status
            // =========================================

            const originalStatus =
                selectedCandidateInterview?.Status || "";

            // =========================================
            // Final Status
            // =========================================

            const finalStatus =
                (
                    form.nextInterviewDate &&
                    form.nextInterviewTime
                )
                    ? "Scheduled"
                    : (
                        form.status ||
                        "Scheduled"
                    );

            // =========================================
            // Status Change Check
            // =========================================

            const isStatusChanging =
                form.interviewScheduleId &&
                (
                    originalStatus
                        .trim()
                        .toLowerCase() !==
                    finalStatus
                        .trim()
                        .toLowerCase()
                );

            // =========================================
            // InterviewedBy Validation
            // =========================================

            // if (
            //   finalStatus &&
            //   (
            //     !form.interviewedBy ||
            //     !form.interviewedBy.trim()
            //   )
            // ) {

            //   toast.error(
            //     "InterviewedBy is required when status is updated"
            //   );

            //   return;
            // }

            // =========================================
            // UPDATE
            // =========================================

            if (form.interviewScheduleId) {

                const payload = {

                    InterviewDate:
                        finalInterviewDate,

                    InterviewTime:
                        finalInterviewTime,

                    InterviewLocation:
                        form.interviewPlace || null,

                    ScheduledBy:
                        form.scheduledBy || "Admin",

                    Status:
                        finalStatus,

                    ReasonId:
                        form.reasonId || null,

                    InterviewLevelId:
                        form.interviewLevelId || null,

                    Remarks:
                        form.remarks || null,

                    Result:
                        form.result || null,
                };

                // =========================================
                // Add InterviewedBy
                // =========================================

                if (isStatusChanging) {

                    payload.InterviewedBy =
                        form.interviewedBy.trim();
                }

                await api.put(
                    `/interview_schedule/update/${form.interviewScheduleId}`,
                    payload
                );

                toast.success(
                    "Interview schedule updated successfully"
                );

            } else {

                // =========================================
                // CREATE
                // =========================================

                await api.post(
                    "/interview_schedule/createInterviewSchedule",
                    {

                        PhoneNo:
                            selectedCandidate.phone,

                        CampaignId:
                            selectedCandidate.campaignId,

                        InterviewDate:
                            finalInterviewDate,

                        InterviewTime:
                            finalInterviewTime,

                        InterviewLocation:
                            form.interviewPlace || null,

                        ScheduledBy:
                            form.scheduledBy || "Admin",

                        InterviewedBy:
                            form.interviewedBy.trim(),

                        Status:
                            finalStatus,

                        ReasonId:
                            form.reasonId || null,

                        InterviewLevelId:
                            form.interviewLevelId || null,

                        Remarks:
                            form.remarks || null,

                        Result:
                            form.result || null,
                    }
                );

                toast.success(
                    "Interview schedule created successfully"
                );
            }

            // =========================================
            // WhatsApp Reminder Logic
            // =========================================

            const isReschedule =
                !!(
                    form.nextInterviewDate &&
                    form.nextInterviewTime
                );

            const isNewSchedule =
                !form.interviewScheduleId;

            const isOnlyStatusChange =
                form.interviewScheduleId &&
                !isReschedule &&
                (
                    form.interviewDate ===
                    selectedCandidateInterview?.InterviewDate &&
                    form.interviewTime ===
                    selectedCandidateInterview?.InterviewTime
                );

            // =========================================
            // Send WhatsApp Reminder
            // =========================================

            if (
                !isOnlyStatusChange &&
                (
                    isReschedule ||
                    isNewSchedule
                )
            ) {

                await sendWhatsAppReminder({

                    CandidateName:
                        selectedCandidate?.name,

                    contactNo:
                        selectedCandidate?.phone,

                    NewInterviewDate:
                        finalInterviewDate,

                    InterviewTime:
                        finalInterviewTime,

                    InterviewLocation:
                        form.interviewPlace,
                });
            }

            // =========================================
            // Refresh Data
            // =========================================

            await fetchCandidates();

            await fetchInterviewJourneyByPhone(

                selectedCandidate.id,

                selectedCandidate.phone,

                selectedCandidate.campaignId
            );

            setShowUpdateModal(false);

        } catch (error) {

            console.error(
                "Error saving interview:",
                error
            );

            toast.error(

                error?.response?.data?.message ||

                "Failed to save interview details"
            );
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

    // Get accent color based on selected level
    const getLevelAccent = () => {
        if (selectedLevelName?.toLowerCase().includes("hr")) return "#059669";
        if (selectedLevelName?.toLowerCase().includes("department")) return "#059669";
        if (selectedLevelName?.toLowerCase().includes("management")) return "#047857";
        return "#059669";
    };
    const accentColor = getLevelAccent();
    const accentLight = "#ecfdf5";
    const accentBorder = "#6ee7b7";
    const accentDark = "#064e3b";

    // ─── RENDER VIEW PAGE ────────────────────────
    if (showViewPage && selectedCandidate) {
        return (
            <>
                <CandidateViewPage
                    candidate={selectedCandidate}
                    onBack={() => { setShowViewPage(false); setSelectedCandidate(null); setInterviewJourney([]); setSelectedCandidateInterview(null); }}
                    onOpenUpdate={() => setShowUpdateModal(true)}
                    interviewJourney={interviewJourney}
                    journeyLoading={journeyLoading}
                />
                {showUpdateModal && (
                    <UpdateInterviewModal
                        candidate={selectedCandidate}
                        existingInterview={selectedCandidateInterview}
                        campaignSchedules={campaignSchedules[selectedCandidate.campaignName] || {}}
                        interviewLevels={interviewLevels.map(l => ({ id: l.InterviewLevelId, name: l.LevelName }))}
                        reasons={reasons}
                        onClose={() => { setShowUpdateModal(false); setSelectedCandidateInterview(null); }}
                        onSave={handleSaveInterview}
                    />
                )}
                <style>{CSS}</style>
            </>
        );
    }

    // ─── MAIN RENDER ─────────────────────────────
    return (
        <div style={{ backgroundColor: "#f8fafc", minHeight: "100vh", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
            <div style={{ padding: "28px 32px" }}>
                {/* Header with title and refresh button */}
                {/* <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 22, fontWeight: 800, color: "#064e3b", margin: 0, letterSpacing: "-0.5px" }}>
              Interview Schedule
            </h1>
            <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>
              {selectedLevelName ? `${selectedLevelName} · Manage candidates` : "Select an interview level"}
            </p>
          </div>
        </div> */}

                {/* Header with title and refresh button */}
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 16 }}>
                    <div>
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
                            Non-Selected Candidate List
                        </span>
                    </div>


      <div>
                        <div style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 16,
                            flexWrap: "wrap",
                            padding: "8px 12px",
                            borderRadius: 60,
                            border: "1px solid #e5e7eb",
                            boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                        }}>
                            {/* Label pill */}
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span style={{ fontSize: 16 }}>🎯</span>
                                <span style={{ fontSize: 13, fontWeight: 700, color: "#064e3b" }}>Interview Level :</span>
                            </div>

                            {/* CustomSelectLight */}
                            <div style={{ flex: 1, minWidth: 220 }}>
                                <CustomSelectLight
                                    options={interviewLevels.map(level => ({
                                        value: level.InterviewLevelId,
                                        label: level.LevelName
                                    }))}
                                    value={selectedLevelId}
                                    onChange={(val) => {
                                        if (val === null) {
                                            // Clear selection
                                            setSelectedLevelId(null);
                                            setSelectedLevelName("");
                                        } else {
                                            const level = interviewLevels.find(l => l.InterviewLevelId === val);
                                            if (level) {
                                                setSelectedLevelId(val);
                                                setSelectedLevelName(level.LevelName);
                                            }
                                        }
                                    }}
                                    placeholder="Select round"
                                    disabled={false}
                                />
                            </div>
                        </div>
                    </div>


                </div>



                {/* Main table card */}
                <div style={{
                    background: "#fff", borderRadius: 20, overflow: "hidden",
                    border: "1px solid #e5e7eb", boxShadow: "0 4px 32px rgba(6,78,59,0.12)",
                }}>
                    {/* FILTER BAR (green gradient) */}
                    <div style={{
                        background: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)",
                        padding: "16px 24px 18px",
                    }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 10 }}>
                            {/* Search */}
                            {/* <div>
                                <label style={filterLabelStyle}>Search</label>
                                <div style={{ position: "relative" }}>
                                    <span style={filterIconStyle}>🔍</span>
                                    <input
                                        type="text"
                                        placeholder="Search candidate..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        style={{ ...filterInputStyle, paddingLeft: 32 }}
                                    />
                                </div>
                            </div> */}

                            {/* Campaign Dropdown */}
                            {/* <div>
                                <label style={filterLabelStyle}>Campaign</label>
                                <div style={{ position: "relative" }}>
                                    <span style={filterIconStyle}>
                                        <MegaphoneFill size={12} />
                                    </span>
                                    <select
                                        value={campaignFilter}
                                        onChange={(e) => handleCampaignChange(e.target.value)}
                                        style={filterInputStyle}
                                    >
                                        {uniqueCampaigns.map((c) => (
                                            <option key={c} value={c}>
                                                {c === "All" ? "All Campaigns" : c}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div> */}

                            {/* Designation Dropdown */}
                            {/* <div>
                                <label style={filterLabelStyle}>Designation</label>
                                <div style={{ position: "relative" }}>
                                    <span style={filterIconStyle}>
                                        <BriefcaseFill size={12} />
                                    </span>
                                    {designationOptions.length > 0 ? (
                                        <select
                                            value={designationFilter}
                                            onChange={(e) => setDesignationFilter(e.target.value)}
                                            style={filterInputStyle}
                                        >
                                            <option value="All">All Designations</option>
                                            {designationOptions.map((d) => (
                                                <option key={d.Id} value={d.DesignationName}>
                                                    {d.DesignationName}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input
                                            type="text"
                                            placeholder={campaignFilter === "All" ? "Select campaign first..." : "Loading..."}
                                            value={designationFilter === "All" ? "" : designationFilter}
                                            onChange={(e) => setDesignationFilter(e.target.value || "All")}
                                            style={{ ...filterInputStyle, paddingLeft: 32 }}
                                            disabled={campaignFilter === "All"}
                                        />
                                    )}
                                </div>
                            </div> */}

                            {/* Experience */}
                            {/* <div>
                                <label style={filterLabelStyle}>Experience</label>
                                <div style={{ position: "relative" }}>
                                    <span style={filterIconStyle}>💼</span>
                                    <select
                                        value={expFilter}
                                        onChange={(e) => setExpFilter(e.target.value)}
                                        style={filterInputStyle}
                                    >
                                        <option value="All">All</option>
                                        <option value="0-1">0 - 1 Years</option>
                                        <option value="1-3">1 - 3 Years</option>
                                        <option value="3-5">3 - 5 Years</option>
                                        <option value="5+">5+ Years</option>
                                    </select>
                                </div>
                            </div> */}

                                                              {/* Search with Clear Button (dark theme) */}
                            <div>
                                <label style={filterLabelStyle}>Search</label>
                                <div style={{ position: "relative" }}>
                                    <span style={filterIconStyle}>🔍</span>
                                    <input
                                        type="text"
                                        placeholder="Search candidate..."
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        style={{
                                            ...filterInputStyle,
                                            background: "transparent",
                                            border: "1.5px solid rgba(255,255,255,0.3)",
                                            borderRadius: 10,
                                            paddingLeft: 32,
                                            paddingRight: search ? 28 : 10,
                                            color: "#fff",
                                            fontSize: 12,
                                            height: 36,
                                        }}
                                    />
                                    {search && (
                                        <span
                                            onClick={() => setSearch("")}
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

                            {/* Campaign Dropdown with SearchableSelect */}
                            <div>
                                <label style={filterLabelStyle}>Campaign</label>
                                <div style={{ position: "relative" }}>
                                    <SearchableSelect
                                        options={uniqueCampaigns.filter(c => c !== "All")}   // exclude "All" from list
                                        value={campaignFilter === "All" ? "" : campaignFilter}
                                        onChange={(selectedCampaign) => {
                                            // If cleared (null) → reset to "All"
                                            const campaignName = selectedCampaign || "All";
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
                                        onChange={(selectedDesignation) => {
                                            // If cleared (null) → reset to "All"
                                            const designationName = selectedDesignation || "All";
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

                            {/* Experience with CustomSelect (dark theme, value-label pairs, clear button) */}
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
                                        value={expFilter}
                                        onChange={(selectedValue) => {
                                            // If clear button clicked → selectedValue === null → fallback to "All"
                                            setExpFilter(selectedValue || "All");
                                        }}
                                        placeholder="Select experience..."
                                        disabled={false}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* TABLE */}
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 860 }}>
                            <thead>
                                <tr style={{ background: accentLight, borderBottom: `2px solid ${accentBorder}` }}>
                                    {["#", "Candidate", "Campaign", "Designation", "Exp.", "Interview Date", "Status", "Actions"].map((h) => (
                                        <th key={h} style={{
                                            padding: "11px 16px", textAlign: "left",
                                            fontSize: 11, fontWeight: 700, color: accentDark,
                                            letterSpacing: "0.6px", textTransform: "uppercase", whiteSpace: "nowrap",
                                        }}>
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {loading ? (
                                    Array.from({ length: 6 }).map((_, i) => <SkeletonRow key={i} />)
                                ) : paginated.length === 0 ? (
                                    <tr>
                                        <td colSpan={8} style={{ padding: "60px 20px", textAlign: "center" }}>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
                                                <div style={{ fontSize: 40 }}>🔍</div>
                                                <div style={{ fontWeight: 700, color: "#374151", fontSize: 15 }}>No candidates found</div>
                                                <div style={{ color: "#9ca3af", fontSize: 13 }}>Try adjusting filters or search</div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    paginated.map((c, idx) => (
                                        <tr
                                            key={c.id || idx}
                                            style={{
                                                borderBottom: "1px solid #f3f4f6",
                                                background: "#fff",
                                                transition: "background 0.12s",
                                            }}
                                            onMouseEnter={e => e.currentTarget.style.background = accentLight}
                                            onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                                        >
                                            <td style={{ padding: "13px 16px" }}>
                                                <span style={{
                                                    display: "inline-flex", alignItems: "center", justifyContent: "center",
                                                    width: 26, height: 26, borderRadius: 7,
                                                    background: accentLight, border: `1px solid ${accentBorder}`,
                                                    fontSize: 11, fontWeight: 700, color: accentDark,
                                                }}>
                                                    {(page - 1) * PER_PAGE + idx + 1}
                                                </span>
                                            </td>
                                            <td style={{ padding: "13px 16px" }}>
                                                <div
                                                    style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}
                                                    onClick={() => { setSelectedCandidate(c); setShowViewPage(true); }}
                                                >
                                                    <Avatar name={c.name} size={34} />
                                                    <div>
                                                        <div style={{ fontWeight: 700, color: "#111827", fontSize: 13 }}>{c.name || "—"}</div>
                                                        <div style={{ fontSize: 11, color: "#9ca3af" }}>{c.phone}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td style={{ padding: "13px 16px" }}>
                                                <span style={{
                                                    fontSize: 11, fontWeight: 600, color: accentDark,
                                                    background: accentLight, border: `1px solid ${accentBorder}`,
                                                    padding: "3px 9px", borderRadius: 99, whiteSpace: "nowrap",
                                                }}>
                                                    {c.campaignName || "—"}
                                                </span>
                                            </td>
                                            <td style={{ padding: "13px 16px", fontSize: 12, color: "#374151", fontWeight: 500 }}>
                                                {c.designation || "—"}
                                            </td>
                                            <td style={{ padding: "13px 16px" }}>
                                                <span style={{
                                                    fontSize: 11, fontWeight: 700, color: accentDark,
                                                    background: accentLight, padding: "3px 9px",
                                                    borderRadius: 99, border: `1px solid ${accentBorder}`,
                                                }}>
                                                    {c.totalYearsExperience || 0} Yrs
                                                </span>
                                            </td>
                                            <td style={{ padding: "13px 16px", whiteSpace: "nowrap" }}>
                                                {c.assignmentDate ? (
                                                    <span style={{ fontSize: 11, fontWeight: 600 }}>
                                                        📅 {formatDate(c.assignmentDate)}
                                                    </span>
                                                ) : (
                                                    <span style={{ fontSize: 11, color: "#9ca3af" }}>Not set</span>
                                                )}
                                            </td>
                                            <td style={{ padding: "13px 16px" }}>
                                                <StatusBadge status={c.status} />
                                            </td>
                                            <td style={{ padding: "13px 16px" }}>
                                                <div style={{ display: "flex", gap: 6 }}>
                                                    <button
                                                        onClick={() => { setSelectedCandidate(c); setShowUpdateModal(true); }}
                                                        style={{
                                                            display: "inline-flex", alignItems: "center", gap: 4,
                                                            padding: "5px 11px", borderRadius: 8,
                                                            border: `1.5px solid ${accentBorder}`,
                                                            background: "#fff", color: accentDark,
                                                            fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                                                        }}
                                                        onMouseEnter={e => e.currentTarget.style.background = accentLight}
                                                        onMouseLeave={e => e.currentTarget.style.background = "#fff"}
                                                    >
                                                        ✏️ Update
                                                    </button>
                                                    <button
                                                        onClick={() => { setSelectedCandidate(c); setShowViewPage(true); }}
                                                        style={{
                                                            display: "inline-flex", alignItems: "center", gap: 4,
                                                            padding: "5px 11px", borderRadius: 8, border: "none",
                                                            background: accentColor, color: "#fff",
                                                            fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: "inherit",
                                                            boxShadow: `0 2px 8px ${accentColor}44`,
                                                        }}
                                                        onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
                                                        onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                                                    >
                                                        👁 View
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION */}
                    {!loading && filtered.length > 0 && (
                        <div style={{
                            display: "flex", alignItems: "center", justifyContent: "space-between",
                            padding: "12px 20px", borderTop: `1px solid ${accentBorder}`,
                            background: accentLight, flexWrap: "wrap", gap: 10,
                        }}>
                            <span style={{ fontSize: 12, color: "#6b7280" }}>
                                {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of <strong>{filtered.length}</strong>
                            </span>
                            <div style={{ display: "flex", gap: 4 }}>
                                <button
                                    onClick={() => setPage(p => Math.max(1, p - 1))}
                                    disabled={page === 1}
                                    style={{
                                        width: 30, height: 30, borderRadius: 7, border: `1.5px solid ${accentBorder}`,
                                        background: page === 1 ? accentLight : "#fff",
                                        color: page === 1 ? "#9ca3af" : accentDark,
                                        fontWeight: 700, fontSize: 13, cursor: page === 1 ? "not-allowed" : "pointer",
                                    }}
                                >‹</button>
                                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                                    let p;
                                    if (totalPages <= 7) p = i + 1;
                                    else if (page <= 4) p = i + 1;
                                    else if (page >= totalPages - 3) p = totalPages - 6 + i;
                                    else p = page - 3 + i;
                                    return (
                                        <button
                                            key={p}
                                            onClick={() => setPage(p)}
                                            style={{
                                                width: 30, height: 30, borderRadius: 7,
                                                border: p === page ? "none" : `1.5px solid ${accentBorder}`,
                                                background: p === page ? accentColor : "#fff",
                                                color: p === page ? "#fff" : accentDark,
                                                fontWeight: 700, fontSize: 12, cursor: "pointer",
                                            }}
                                        >{p}</button>
                                    );
                                })}
                                <button
                                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                    disabled={page === totalPages}
                                    style={{
                                        width: 30, height: 30, borderRadius: 7, border: `1.5px solid ${accentBorder}`,
                                        background: page === totalPages ? accentLight : "#fff",
                                        color: page === totalPages ? "#9ca3af" : accentDark,
                                        fontWeight: 700, fontSize: 13, cursor: page === totalPages ? "not-allowed" : "pointer",
                                    }}
                                >›</button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* UPDATE MODAL */}
            {showUpdateModal && selectedCandidate && (
                <UpdateInterviewModal
                    candidate={selectedCandidate}
                    existingInterview={selectedCandidateInterview}
                    campaignSchedules={campaignSchedules[selectedCandidate.campaignName] || {}}
                    interviewLevels={interviewLevels.map(l => ({ id: l.InterviewLevelId, name: l.LevelName }))}
                    reasons={reasons}
                    onClose={() => { setShowUpdateModal(false); setSelectedCandidateInterview(null); }}
                    onSave={handleSaveInterview}
                />
            )}

            <style>{CSS}</style>
        </div>
    );
};

const CSS = `
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  * { box-sizing: border-box; }
  select option { background: #064e3b; color: #fff; }
  input::placeholder { color: #9ca3af; }
`;

export default NonSelectedCandidatePage;