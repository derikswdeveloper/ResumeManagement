
import React, { useEffect, useMemo, useState, useCallback, useRef } from "react";
import axios from "axios";
import {
  MegaphoneFill,
  BarChartFill,
  PeopleFill,
  FunnelFill,
  XCircleFill,
  Download,
  CalendarDateFill,
} from "react-bootstrap-icons";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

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

const getStatusStyle = (status) => {
  const s = (status || "").toLowerCase();
  if (s === "selected")
    return { bg: "rgba(34,197,94,0.12)", color: "#16a34a", border: "rgba(34,197,94,0.3)", dot: "#22c55e" };
  if (s.includes("appointed"))
    return { bg: "rgba(16,185,129,0.12)", color: "#059669", border: "rgba(16,185,129,0.3)", dot: "#10b981" };
  if (s === "non-selected" || s === "not selected" || s === "rejected")
    return { bg: "rgba(239,68,68,0.1)", color: "#dc2626", border: "rgba(239,68,68,0.25)", dot: "#ef4444" };
  if (s === "scheduled")
    return { bg: "rgba(245,158,11,0.1)", color: "#d97706", border: "rgba(245,158,11,0.25)", dot: "#f59e0b" };
  if (s === "waiting list")
    return { bg: "rgba(100,116,139,0.08)", color: "#475569", border: "rgba(100,116,139,0.2)", dot: "#94a3b8" };
  return { bg: "rgba(100,116,139,0.08)", color: "#475569", border: "rgba(100,116,139,0.2)", dot: "#94a3b8" };
};

const Spinner = () => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "64px 0", gap: 16 }}>
    <div style={{
      width: 36, height: 36, borderRadius: "50%",
      border: "3px solid rgba(15,118,110,0.15)", borderTopColor: "#0f766e",
      animation: "spin 0.7s linear infinite",
    }} />
    <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase" }}>Loading data…</span>
  </div>
);

const EmptyState = ({ message = "No data available" }) => (
  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "64px 0", gap: 12 }}>
    <div style={{ width: 56, height: 56, borderRadius: 16, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>📭</div>
    <p style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600, margin: 0 }}>{message}</p>
  </div>
);

const StatPill = ({ label, value, color = "#1d4ed8" }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
    <span style={{ width: 6, height: 6, borderRadius: "50%", background: color, flexShrink: 0 }} />
    <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600 }}>{label}</span>
    <span style={{ fontSize: 13, fontWeight: 800, color }}>{value}</span>
  </div>
);

const SectionCard = ({ icon, title, badge, children }) => (
  <div style={{
    background: "#fff", borderRadius: 20,
    boxShadow: "0 1px 3px rgba(0,0,0,0.06), 0 8px 32px rgba(6,78,59,0.06)",
    border: "1px solid #e2e8f0", overflow: "hidden", marginBottom: 24,
    animation: "fadeUp 0.3s ease both",
  }}>
    <div style={{
      background: "linear-gradient(135deg, #064e3b 0%, #0f766e 100%)",
      padding: "16px 24px", display: "flex", alignItems: "center", gap: 10,
    }}>
      <div style={{ color: "rgba(255,255,255,0.8)", display: "flex" }}>{icon}</div>
      <span style={{ fontWeight: 800, fontSize: 15, color: "#fff", letterSpacing: "-0.2px", flex: 1 }}>{title}</span>
      {badge && (
        <span style={{
          background: "rgba(255,255,255,0.15)", backdropFilter: "blur(4px)",
          borderRadius: 20, padding: "3px 12px", fontSize: 11, fontWeight: 700, color: "#fff",
          border: "1px solid rgba(255,255,255,0.2)",
        }}>{badge}</span>
      )}
    </div>
    {children}
  </div>
);

const Th = ({ children, align = "left" }) => (
  <th style={{
    padding: "11px 16px", textAlign: align, fontWeight: 700, color: "#0f766e",
    fontSize: 11, textTransform: "uppercase", letterSpacing: "0.07em",
    borderBottom: "1.5px solid #d1fae5", background: "#f0fdf4", whiteSpace: "nowrap",
    position: "sticky", top: 0, zIndex: 10,
  }}>{children}</th>
);

const Bar = ({ pct, color }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 8, justifyContent: "center" }}>
    <div style={{ height: 6, width: 80, background: "#f1f5f9", borderRadius: 99, overflow: "hidden" }}>
      <div style={{ height: 6, width: `${pct}%`, background: color, borderRadius: 99, transition: "width 0.5s cubic-bezier(.4,0,.2,1)" }} />
    </div>
    <span style={{ fontSize: 11, fontWeight: 700, color, minWidth: 32 }}>{pct}%</span>
  </div>
);

const TableFooter = ({ stats }) => (
  <div style={{ padding: "12px 20px", background: "#fafafa", borderTop: "1px solid #e2e8f0", display: "flex", gap: 28, flexWrap: "wrap" }}>
    {stats.map((s) => <StatPill key={s.label} {...s} />)}
  </div>
);

const ScrollableTableWrapper = ({ children, maxHeight = "50vh" }) => (
  <div style={{ overflowX: "auto", overflowY: "auto", maxHeight, position: "relative" }}>
    {children}
  </div>
);

/* ─── Searchable Select ─── */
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
    <div ref={wrapRef} style={{ position: "relative", width: "240px" }}>
      <div
        onClick={() => { if (!disabled) { setOpen(o => !o); setTimeout(() => inputRef.current?.focus(), 50); } }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 38, padding: "0 10px", background: disabled ? "#f8fafc" : "#fff",
          border: "1.5px solid", borderColor: open ? "#2563EB" : "#e2e8f0",
          borderRadius: 30, cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 13, color: value ? "#0f172a" : "#94a3b8",
          boxShadow: open ? "0 0 0 3px rgba(37,99,235,0.08)" : "none",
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
                    background: value === o ? "#eff6ff" : "transparent",
                    color: value === o ? "#2563EB" : "#0f172a",
                    fontWeight: value === o ? 600 : 400,
                    borderLeft: value === o ? "3px solid #2563EB" : "3px solid transparent",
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

const ReportsPage = () => {
  const api = useMemo(() => getApiClient(), []);

  // Date range state – initially empty
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [loading, setLoading] = useState({ campaign: false, level: false, status: false, campaigns: false, source: false, directWalkin: false });
  const [campaignSummary, setCampaignSummary] = useState([]);
  const [levelSummary, setLevelSummary] = useState([]);
  const [dashboardData, setDashboardData] = useState(null);
  const [sourceReport, setSourceReport] = useState([]);
  const [directWalkinCount, setDirectWalkinCount] = useState(0);
  const [campaignOptions, setCampaignOptions] = useState([]);
  const [selectedCampaignId, setSelectedCampaignId] = useState(null);
  const [selectedCampaignName, setSelectedCampaignName] = useState("All");

  const setTabLoading = (tab, val) => setLoading((prev) => ({ ...prev, [tab]: val }));

  const hasValidDates = startDate && endDate;

  // Fetch campaign names (no date dependency)
  const fetchCampaignNames = useCallback(async () => {
    setTabLoading("campaigns", true);
    try {
      const res = await api.get("/designation/campaign-names");
      const rows = safeArray(res?.data);
      const options = rows
        .map((item) => ({
          CampaignId: item?.CampaignId ?? item?.campaignId ?? item?.id ?? null,
          CampaignName: item?.CampaignName ?? item?.campaignName ?? item?.name ?? "",
        }))
        .filter((o) => o.CampaignId !== null && o.CampaignName);
      setCampaignOptions(options);
    } catch { setCampaignOptions([]); }
    finally { setTabLoading("campaigns", false); }
  }, [api]);

  // Reports that require StartDate & EndDate
  const fetchCampaign = useCallback(async (CampaignId, start, end) => {
    if (!start || !end) return;
    setTabLoading("campaign", true);
    try {
      const params = { StartDate: start, EndDate: end };
      if (CampaignId) params.CampaignId = CampaignId;
      const res = await api.get("/candidate-reports/campaign-wise-summary", { params });
      setCampaignSummary(safeArray(res.data));
    } catch { toast.error("Failed to load campaign summary."); setCampaignSummary([]); }
    finally { setTabLoading("campaign", false); }
  }, [api]);

  const fetchLevel = useCallback(async (CampaignId, start, end) => {
    if (!start || !end) return;
    setTabLoading("level", true);
    try {
      const params = { StartDate: start, EndDate: end };
      if (CampaignId) params.CampaignId = CampaignId;
      const res = await api.get("/candidate-reports/interview-level-wise", { params });
      setLevelSummary(safeArray(res.data));
    } catch { toast.error("Failed to load level report."); setLevelSummary([]); }
    finally { setTabLoading("level", false); }
  }, [api]);

  const fetchSourceReport = useCallback(async (CampaignId, start, end) => {
    if (!start || !end) return;
    setTabLoading("source", true);
    try {
      const params = { StartDate: start, EndDate: end };
      if (CampaignId) params.CampaignId = CampaignId;
      const res = await api.get("/candidate-reports/campaign-wise-source-report", { params });
      setSourceReport(safeArray(res.data?.content || res.data));
    } catch { toast.error("Failed to load source report."); setSourceReport([]); }
    finally { setTabLoading("source", false); }
  }, [api]);

  const fetchDirectWalkin = useCallback(async (CampaignId, start, end) => {
    if (!start || !end) return;
    setTabLoading("directWalkin", true);
    try {
      const params = { StartDate: start, EndDate: end };
      if (CampaignId) params.CampaignId = CampaignId;
      const res = await api.get("/candidate-reports/direct-walkin-report", { params });
      const count = res.data?.content?.["Direct Walk_In"] ?? res.data?.DirectWalkInCount ?? 0;
      setDirectWalkinCount(count);
    } catch { toast.error("Failed to load direct walk-in report."); setDirectWalkinCount(0); }
    finally { setTabLoading("directWalkin", false); }
  }, [api]);

  // Status report does NOT use date filters
  const fetchDashboard = useCallback(async (CampaignId) => {
    setTabLoading("status", true);
    try {
      const params = CampaignId ? { CampaignId } : {};
      const res = await api.get("/candidate-reports/interview-status-wise", { params });
      if (res.data?.success && res.data?.content) {
        setDashboardData(res.data.content);
      } else {
        setDashboardData(null);
      }
    } catch { toast.error("Failed to load dashboard report."); setDashboardData(null); }
    finally { setTabLoading("status", false); }
  }, [api]);

  // Unified fetch for all date‑dependent reports
  const fetchAllDateDependent = useCallback((campaignId, start, end) => {
    if (!start || !end) return;
    fetchCampaign(campaignId, start, end);
    fetchLevel(campaignId, start, end);
    fetchSourceReport(campaignId, start, end);
    fetchDirectWalkin(campaignId, start, end);
  }, [fetchCampaign, fetchLevel, fetchSourceReport, fetchDirectWalkin]);

  // Fetch all (including status)
  const fetchAll = useCallback((campaignId, start, end) => {
    fetchAllDateDependent(campaignId, start, end);
    fetchDashboard(campaignId);
  }, [fetchAllDateDependent, fetchDashboard]);

  // Initial load: campaign names only
  useEffect(() => {
    fetchCampaignNames();
  }, [fetchCampaignNames]);

  // When date range or campaign changes, fetch date‑dependent reports (only if dates valid)
  useEffect(() => {
    if (hasValidDates) {
      fetchAll(selectedCampaignId, startDate, endDate);
    } else {
      // Clear date‑dependent data when dates are missing
      setCampaignSummary([]);
      setLevelSummary([]);
      setSourceReport([]);
      setDirectWalkinCount(0);
    }
  }, [startDate, endDate, selectedCampaignId, fetchAll, hasValidDates]);

  // Prepare data for searchable select
  const campaignNameList = useMemo(() => {
    if (!campaignOptions.length) return ["All Campaigns"];
    return ["All Campaigns", ...campaignOptions.map(c => c.CampaignName)];
  }, [campaignOptions]);

  const nameToIdMap = useMemo(() => {
    const map = { "All Campaigns": "all" };
    campaignOptions.forEach(c => { map[c.CampaignName] = c.CampaignId; });
    return map;
  }, [campaignOptions]);

  const handleCampaignSelect = (selectedName) => {
    const id = nameToIdMap[selectedName];
    if (id === "all") {
      setSelectedCampaignId(null);
      setSelectedCampaignName("All");
    } else {
      const found = campaignOptions.find(c => c.CampaignId === id);
      setSelectedCampaignId(id);
      setSelectedCampaignName(found?.CampaignName ?? id);
    }
  };

  const clearFilter = () => handleCampaignSelect("All Campaigns");

  // Excel export
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();

    const createSheetWithTitle = (data, title, headers, sheetName) => {
      const rows = [];
      rows.push([title, ...Array(headers.length - 1).fill("")]);
      rows.push(headers);
      if (!data || data.length === 0) {
        const emptyRow = Array(headers.length).fill("");
        emptyRow[0] = "No data available";
        rows.push(emptyRow);
      } else {
        data.forEach((item) => {
          const row = headers.map((h) => item[h] ?? "");
          rows.push(row);
        });
      }
      const ws = XLSX.utils.aoa_to_sheet(rows);
      const colWidths = headers.map((h) => ({ wch: Math.max(h.length, 15) }));
      ws["!cols"] = colWidths;
      XLSX.utils.book_append_sheet(wb, ws, sheetName);
    };

    // 1. Campaign Summary
    const campaignData = campaignSummary.map((r) => ({
      "Campaign Name": r.CampaignName ?? r.campaignName ?? "-",
      "Registered": r.Registered ?? r.registered ?? 0,
      "Scheduled": r.Scheduled ?? r.scheduled ?? 0,
      "Pending Schedule": r.PendingSchedule ?? r.pendingSchedule ?? 0,
      "Interview Attend": r.InterviewAttend ?? r.interviewAttend ?? 0,
    }));
    createSheetWithTitle(campaignData, "Campaign Summary", ["Campaign Name", "Registered", "Scheduled", "Pending Schedule", "Interview Attend"], "Campaign Summary");

    // 2. Level Wise
    const levelData = levelSummary.map((r) => ({
      "Interview Level": r.InterviewLevel ?? r.interviewLevel ?? r.LevelName ?? "-",
      "Total Candidates": r.TotalCandidates ?? r.totalCandidates ?? 0,
    }));
    createSheetWithTitle(levelData, "Level Wise Report", ["Interview Level", "Total Candidates"], "Level Wise");

    // 3. Status Wise (no date filters)
    let statusData = [];
    if (dashboardData) {
      statusData = [
        { Status: "Registered", Today: dashboardData.registered.today, MonthToDate: dashboardData.registered.monthToDate },
        { Status: "Selected", Today: dashboardData.selected.today, MonthToDate: dashboardData.selected.monthToDate },
        { Status: "Scheduled", Today: dashboardData.scheduled.today, MonthToDate: dashboardData.scheduled.monthToDate },
        { Status: "Waiting list", Today: dashboardData.waitingList.today, MonthToDate: dashboardData.waitingList.monthToDate },
        { Status: "Selected - Appointed", Today: dashboardData.selectedAppointed.today, MonthToDate: dashboardData.selectedAppointed.monthToDate },
        { Status: "Not Selected", Today: dashboardData.notSelected.today, MonthToDate: dashboardData.notSelected.monthToDate },
      ];
    }
    createSheetWithTitle(statusData, "Status Wise Report (Today vs Month-to-Date)", ["Status", "Today", "MonthToDate"], "Status Wise (Today vs MTD)");

    // 4. Campaign Wise Source (without Direct Walkin column)
    const sourceData = sourceReport.map((r) => ({
      "Campaign Name": r.CampaignName ?? "-",
      "Registration Count": r.RegistrationCount ?? 0,
      "Digital Count": r.DigitalCount ?? 0,
      "Campaign Walking Count": r.CampaignWalkingCount ?? 0,
    }));
    createSheetWithTitle(sourceData, "Campaign Wise Source Report", ["Campaign Name", "Registration Count", "Digital Count", "Campaign Walking Count"], "Campaign Wise Source");

    // 5. Direct Walk-In Report (table format: #, Name, Count)
    const directData = [{ "#": 1, "Name": "Direct Walk‑In", "Count": directWalkinCount }];
    createSheetWithTitle(directData, "Direct Walk-In Report", ["#", "Name", "Count"], "Direct Walk-In");

    const fileName = `Interview_Reports_${selectedCampaignId ? selectedCampaignName : "All"}${hasValidDates ? `_${startDate}_to_${endDate}` : ""}.xlsx`;
    XLSX.writeFile(wb, fileName);
    toast.success("Excel report downloaded!");
  };

  // ----- Render functions (tables) -----
  const renderCampaignTable = () => {
    if (!hasValidDates) return <EmptyState message="Please select a date range" />;
    if (loading.campaign) return <Spinner />;
    if (!campaignSummary.length) return <EmptyState message="No campaign data for selected date range & filter" />;
    const totals = {
      registered: campaignSummary.reduce((a, r) => a + (r.Registered ?? r.registered ?? 0), 0),
      scheduled: campaignSummary.reduce((a, r) => a + (r.Scheduled ?? r.scheduled ?? 0), 0),
      attended: campaignSummary.reduce((a, r) => a + (r.InterviewAttend ?? r.interviewAttend ?? 0), 0),
    };
    return (
      <>
        <ScrollableTableWrapper maxHeight="50vh">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 600 }}>
            <thead>
              <tr>
                <Th>#</Th>
                <Th>Campaign Name</Th>
                <Th align="center">Registered</Th>
                <Th align="center">Scheduled</Th>
                <Th align="center">Pending</Th>
                <Th align="center">Attended</Th>
              </tr>
            </thead>
            <tbody>
              {campaignSummary.map((row, idx) => (
                <tr key={idx} className="rp-row" style={{ borderBottom: "1px solid #f1f5f9", background: idx % 2 === 0 ? "#fff" : "#fafcff" }}>
                  <td style={{ padding: "13px 16px", color: "#9cb2cd", fontWeight: 700, fontSize: 12 }}>{idx + 1}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 500, color: "#1e293b", maxWidth: 220 }}>{row.CampaignName ?? row.campaignName ?? "-"}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.Registered ?? row.registered ?? 0}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.Scheduled ?? row.scheduled ?? 0}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.PendingSchedule ?? row.pendingSchedule ?? 0}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.InterviewAttend ?? row.interviewAttend ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollableTableWrapper>
        <TableFooter stats={[
          { label: "Campaigns", value: campaignSummary.length, color: "#1d4ed8" },
          { label: "Registered", value: totals.registered, color: "#15803d" },
          { label: "Scheduled", value: totals.scheduled, color: "#0f766e" },
          { label: "Attended", value: totals.attended, color: "#7c3aed" },
        ]} />
      </>
    );
  };

  const renderLevelTable = () => {
    if (!hasValidDates) return <EmptyState message="Please select a date range" />;
    if (loading.level) return <Spinner />;
    if (!levelSummary.length) return <EmptyState message="No level data for selected date range & filter" />;
    const totalCandidates = levelSummary.reduce((a, r) => a + (r.TotalCandidates ?? r.totalCandidates ?? 0), 0);
    return (
      <>
        <ScrollableTableWrapper maxHeight="50vh">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr><Th>#</Th><Th>Interview Level</Th><Th align="center">Candidates</Th><Th align="center">Share</Th></tr></thead>
            <tbody>
              {levelSummary.map((row, idx) => {
                const count = row.TotalCandidates ?? row.totalCandidates ?? 0;
                const pct = totalCandidates > 0 ? Math.round((count / totalCandidates) * 100) : 0;
                return (
                  <tr key={idx} className="rp-row" style={{ borderBottom: "1px solid #f1f5f9", background: idx % 2 === 0 ? "#fff" : "#fafcff" }}>
                    <td style={{ padding: "13px 16px", color: "#cbd5e1", fontWeight: 500, fontSize: 12 }}>{idx + 1}</td>
                    <td style={{ padding: "13px 16px" }}><span style={{ fontWeight: 500, color: "#1e293b" }}>{row.InterviewLevel ?? row.interviewLevel ?? row.LevelName ?? "-"}</span></td>
                    <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{count}</td>
                    <td style={{ padding: "13px 16px", textAlign: "center" }}><Bar pct={pct} color="#0f766e" /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ScrollableTableWrapper>
        <TableFooter stats={[
          { label: "Total Levels", value: levelSummary.length, color: "#1d4ed8" },
          { label: "Total Candidates", value: totalCandidates, color: "#15803d" },
        ]} />
      </>
    );
  };

  const renderStatusTable = () => {
    if (loading.status) return <Spinner />;
    if (!dashboardData) return <EmptyState message="No status data for this filter" />;
    const statusRows = [
      { label: "Registered", today: dashboardData.registered.today, month: dashboardData.registered.monthToDate },
      { label: "Selected", today: dashboardData.selected.today, month: dashboardData.selected.monthToDate },
      { label: "Scheduled", today: dashboardData.scheduled.today, month: dashboardData.scheduled.monthToDate },
      { label: "Waiting list", today: dashboardData.waitingList.today, month: dashboardData.waitingList.monthToDate },
      { label: "Selected - Appointed", today: dashboardData.selectedAppointed.today, month: dashboardData.selectedAppointed.monthToDate },
      { label: "Not Selected", today: dashboardData.notSelected.today, month: dashboardData.notSelected.monthToDate },
    ];
    const totalToday = statusRows.reduce((sum, r) => sum + r.today, 0);
    const totalMonth = statusRows.reduce((sum, r) => sum + r.month, 0);
    return (
      <>
        <ScrollableTableWrapper maxHeight="50vh">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead><tr><Th>#</Th><Th>Status</Th><Th align="center">Today</Th><Th align="center">MTD</Th><Th align="center">Share (Month)</Th></tr></thead>
            <tbody>
              {statusRows.map((row, idx) => {
                const pct = totalMonth > 0 ? Math.round((row.month / totalMonth) * 100) : 0;
                const style = getStatusStyle(row.label);
                return (
                  <tr key={idx} className="rp-row" style={{ borderBottom: "1px solid #f1f5f9", background: idx % 2 === 0 ? "#fff" : "#fafcff" }}>
                    <td style={{ padding: "13px 16px", color: "#cbd5e1", fontWeight: 700, fontSize: 12 }}>{idx + 1}</td>
                    <td style={{ padding: "13px 16px" }}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 6, background: style.bg, color: style.color, border: `1px solid ${style.border}`, borderRadius: 20, padding: "5px 14px", fontSize: 12, fontWeight: 700 }}>
                        <span style={{ width: 6, height: 6, borderRadius: "50%", background: style.dot, flexShrink: 0 }} />
                        {row.label}
                      </span>
                    </td>
                    <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.today}</td>
                    <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.month}</td>
                    <td style={{ padding: "13px 16px", textAlign: "center" }}><Bar pct={pct} color={style.dot} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </ScrollableTableWrapper>
        <TableFooter stats={[
          { label: "Total Today", value: totalToday, color: "#1d4ed8" },
          { label: "Total Month-to-Date", value: totalMonth, color: "#15803d" },
        ]} />
      </>
    );
  };

  const renderSourceTable = () => {
    if (!hasValidDates) return <EmptyState message="Please select a date range" />;
    if (loading.source) return <Spinner />;
    if (!sourceReport.length) return <EmptyState message="No source data for selected date range & filter" />;
    const totals = sourceReport.reduce(
      (acc, r) => ({
        reg: acc.reg + (r.RegistrationCount ?? 0),
        digital: acc.digital + (r.DigitalCount ?? 0),
        campaignWalking: acc.campaignWalking + (r.CampaignWalkingCount ?? 0),
      }),
      { reg: 0, digital: 0, campaignWalking: 0 }
    );
    return (
      <>
        <ScrollableTableWrapper maxHeight="50vh">
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 650 }}>
            <thead>
              <tr>
                <Th>#</Th>
                <Th>Campaign Name</Th>
                <Th align="center">Registration/QR Count</Th>
                <Th align="center">Digital Count</Th>
                <Th align="center">Campaign Walk-In</Th>
              </tr>
            </thead>
            <tbody>
              {sourceReport.map((row, idx) => (
                <tr key={idx} className="rp-row" style={{ borderBottom: "1px solid #f1f5f9", background: idx % 2 === 0 ? "#fff" : "#fafcff" }}>
                  <td style={{ padding: "13px 16px", color: "#cbd5e1", fontWeight: 700, fontSize: 12 }}>{idx + 1}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 500, color: "#1e293b", maxWidth: 220 }}>{row.CampaignName ?? "-"}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.RegistrationCount ?? 0}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.DigitalCount ?? 0}</td>
                  <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.CampaignWalkingCount ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollableTableWrapper>
        <TableFooter stats={[
          { label: "Total Registrations", value: totals.reg, color: "#1d4ed8" },
          { label: "Total Digital", value: totals.digital, color: "#0f766e" },
          { label: "Campaign Walking", value: totals.campaignWalking, color: "#d97706" },
        ]} />
      </>
    );
  };

  const renderDirectWalkin = () => {
    if (!hasValidDates) return <EmptyState message="Please select a date range" />;
    if (loading.directWalkin) return <Spinner />;
    return (
      <ScrollableTableWrapper maxHeight="30vh">
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 300 }}>
          <thead>
            <tr>
              <Th>#</Th>
              <Th>Name</Th>
              <Th align="center">Count</Th>
            </tr>
          </thead>
          <tbody>
            <tr className="rp-row" style={{ borderBottom: "1px solid #f1f5f9" }}>
              <td style={{ padding: "13px 16px", color: "#9cb2cd", fontWeight: 700, fontSize: 12 }}>1</td>
              <td style={{ padding: "13px 16px", fontWeight: 500, color: "#1e293b" }}>Direct Walk‑In</td>
              <td style={{ padding: "13px 16px", fontWeight: 700, textAlign: "center", color: "#0f766e" }}>{directWalkinCount}</td>
            </tr>
          </tbody>
        </table>
      </ScrollableTableWrapper>
    );
  };

  return (
    <div style={{ backgroundColor: "#f4f7f9", minHeight: "100vh", fontFamily: "'DM Sans','Segoe UI',sans-serif", padding: "28px 32px" }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        .rp-row { transition: background 0.15s; }
        .rp-row:hover { background: #f0fdf4 !important; }
        .rp-btn { transition: all 0.18s ease; }
        .rp-btn:hover { opacity: 0.88; transform: translateY(-1px); box-shadow: 0 6px 20px rgba(6,78,59,0.25) !important; }
        .rp-btn:active { transform: translateY(0); }
        .rp-input:focus { border-color: #0f766e !important; box-shadow: 0 0 0 3px rgba(15,118,110,0.12) !important; outline: none; }
        .rp-select:focus { outline: none; border-color: #0f766e !important; box-shadow: 0 0 0 3px rgba(15,118,110,0.12); }
        * { box-sizing: border-box; }
      `}</style>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: "#0f1729", margin: 0, letterSpacing: "-0.5px" }}>Interview Reports</h1>
          <p style={{ color: "#94a3b8", marginTop: 4, fontSize: 13, margin: "4px 0 0", fontWeight: 500 }}>Campaign · Level · Status · Source — analytics dashboard</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="rp-btn" onClick={exportToExcel} style={{ display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg,#064e3b,#0f766e)", color: "#fff", border: "none", borderRadius: 12, padding: "10px 18px", fontSize: 13, fontWeight: 700, cursor: "pointer", boxShadow: "0 2px 12px rgba(6,78,59,0.25)" }}>
            <Download size={15} /> Export Excel
          </button>
        </div>
      </div>

      {/* Filters: Date Range + Campaign */}
      <div style={{ background: "#fff", borderRadius: 16, padding: "14px 20px", marginBottom: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
        

        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <FunnelFill size={13} color="#0f766e" />
          <span style={{ fontWeight: 700, fontSize: 13, color: "#0f766e" }}>Campaign</span>
        </div>
        <SearchableSelect
          options={campaignNameList}
          value={selectedCampaignId === null ? "All Campaigns" : campaignOptions.find(c => c.CampaignId === selectedCampaignId)?.CampaignName || ""}
          onChange={handleCampaignSelect}
          disabled={loading.campaigns}
          placeholder="Search or select campaign"
        />
        {selectedCampaignId && (
          <>
            <button onClick={clearFilter} style={{ background: "transparent", border: "1px solid #fca5a5", borderRadius: 30, padding: "5px 12px", fontSize: 12, fontWeight: 700, color: "#ef4444", cursor: "pointer", display: "flex", alignItems: "center", gap: 5 }}>
              <XCircleFill size={11} /> Clear
            </button>
            <span style={{ background: "#fef3c7", color: "#92400e", borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 600 }}>Showing: {selectedCampaignName}</span>
          </>
        )}

        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <CalendarDateFill size={14} color="#0f766e" />
          <span style={{ fontWeight: 700, fontSize: 13, color: "#0f766e" }}>Date Range:</span>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} style={{ border: "1px solid #cbd5e1", borderRadius: 30, padding: "6px 12px", fontSize: 13, fontFamily: "inherit" }} />
          <span>–</span>
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} style={{ border: "1px solid #cbd5e1", borderRadius: 30, padding: "6px 12px", fontSize: 13, fontFamily: "inherit" }} />
        </div>
        
      </div>

      {/* Report Cards */}
      <SectionCard icon={<MegaphoneFill size={16} />} title="Campaign Summary" badge={selectedCampaignId ? selectedCampaignName : (hasValidDates ? `${startDate} → ${endDate}` : "Select dates")}>
        {renderCampaignTable()}
      </SectionCard>

      <SectionCard icon={<PeopleFill size={16} />} title="Level Wise Report" badge={selectedCampaignId ? selectedCampaignName : (hasValidDates ? `${startDate} → ${endDate}` : "Select dates")}>
        {renderLevelTable()}
      </SectionCard>

   

      <SectionCard icon={<BarChartFill size={16} />} title="Campaign Wise Source Report" badge={selectedCampaignId ? selectedCampaignName : (hasValidDates ? `${startDate} → ${endDate}` : "Select dates")}>
        {renderSourceTable()}
      </SectionCard>

      <SectionCard icon={<PeopleFill size={16} />} title="Direct Walk‑In Report" badge={selectedCampaignId ? selectedCampaignName : (hasValidDates ? `${startDate} → ${endDate}` : "Select dates")}>
        {renderDirectWalkin()}
      </SectionCard>

         <SectionCard icon={<BarChartFill size={16} />} title="Status Wise Report (Today vs Month-to-Date)" badge={selectedCampaignId ? selectedCampaignName : undefined}>
        {renderStatusTable()}
      </SectionCard>

    </div>
  );
};

export default ReportsPage;