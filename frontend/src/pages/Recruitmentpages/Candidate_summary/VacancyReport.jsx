import React, { useEffect, useState, useCallback, useMemo, useRef } from "react";
import axios from "axios";
import { Download, FunnelFill } from "react-bootstrap-icons";
import { toast } from "react-toastify";
import * as XLSX from "xlsx";

// ----- Reusable helpers (copied from ReportsPage) -----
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

// SearchableSelect (exactly as in ReportsPage)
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
    <div ref={wrapRef} style={{ position: "relative", width: "280px" }}>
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

// ----- Main Component -----
const VacancyReport = () => {
  const api = useMemo(() => getApiClient(), []);
  const [designations, setDesignations] = useState([]);
  const [selectedDesignation, setSelectedDesignation] = useState("");
  const [reportData, setReportData] = useState([]);
  const [loadingDesignations, setLoadingDesignations] = useState(true);
  const [loadingReport, setLoadingReport] = useState(false);
  const [error, setError] = useState("");

  // Fetch all designations on mount
  useEffect(() => {
    const fetchDesignations = async () => {
      try {
        const res = await api.get("/vancancy/all-designations");
        const list = safeArray(res.data);
        setDesignations(list);
        if (list.length > 0) setSelectedDesignation(list[0]);
      } catch (err) {
        console.error(err);
        setError("Failed to load designations");
      } finally {
        setLoadingDesignations(false);
      }
    };
    fetchDesignations();
  }, [api]);

  // Fetch report when selected designation changes
  useEffect(() => {
    if (selectedDesignation) {
      fetchReport();
    }
  }, [selectedDesignation]);

  const fetchReport = async () => {
    if (!selectedDesignation) return;
    setLoadingReport(true);
    setError("");
    try {
      const res = await api.post("/vancancy/designation-vacancy-report", {
        Designation: selectedDesignation,
      });
      if (res.data.success) {
        setReportData(safeArray(res.data.data));
      } else {
        setError(res.data.message || "Failed to fetch report");
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Server error");
    } finally {
      setLoadingReport(false);
    }
  };

  // Totals for summary cards
  const totalPlan = reportData.reduce((sum, row) => sum + (row.TotalPlan || 0), 0);
  const totalActual = reportData.reduce((sum, row) => sum + (row.Actual || 0), 0);
  const totalVacancy = reportData.reduce((sum, row) => sum + (row.Vacancy || 0), 0);

  // Excel export
  const exportToExcel = () => {
    const wb = XLSX.utils.book_new();
    const sheetData = reportData.map((row, idx) => ({
      "#": idx + 1,
      "Business Unit": row.BusinessUnit,
      "Brand": row.BrandName,
      "Department": row.Department,
      "Category": row.Category,
      "Sub Category": row.SubCategory,
      "Designation": row.Designation,
      "Plan": row.TotalPlan,
      "Actual": row.Actual,
      "Excess": row.Excess,
      "Matched": row.Matched,
      "Vacancy": row.Vacancy,
      "SubTexts": row.SubTexts,
    }));
    const ws = XLSX.utils.json_to_sheet(sheetData);
    XLSX.utils.book_append_sheet(wb, ws, "Vacancy Report");
    XLSX.writeFile(wb, `Vacancy_Report_${selectedDesignation || "All"}.xlsx`);
    toast.success("Excel report downloaded!");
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
        * { box-sizing: border-box; }
      `}</style>

      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: "#0f1729", margin: 0, letterSpacing: "-0.5px" }}>Designation Vacancy Report</h1>
          <p style={{ color: "#94a3b8", marginTop: 4, fontSize: 13, margin: "4px 0 0", fontWeight: 500 }}>Planned vs Actual headcount · Open vacancies per business unit</p>
        </div>
        <div style={{ display: "flex", gap: 10 }}>
          <button className="rp-btn" onClick={exportToExcel} disabled={!reportData.length} style={{ display: "flex", alignItems: "center", gap: 8, background: "linear-gradient(135deg,#064e3b,#0f766e)", color: "#fff", border: "none", borderRadius: 12, padding: "10px 18px", fontSize: 13, fontWeight: 700, cursor: reportData.length ? "pointer" : "not-allowed", opacity: reportData.length ? 1 : 0.5, boxShadow: "0 2px 12px rgba(6,78,59,0.25)" }}>
            <Download size={15} /> Export Excel
          </button>
        </div>
      </div>

      {/* Filter Section with SearchableSelect */}
      <div style={{ background: "#fff", borderRadius: 16, padding: "14px 20px", marginBottom: 24, boxShadow: "0 1px 3px rgba(0,0,0,0.05)", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 20, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          <FunnelFill size={13} color="#0f766e" />
          <span style={{ fontWeight: 700, fontSize: 13, color: "#0f766e" }}>Designation</span>
        </div>
        {loadingDesignations ? (
          <span style={{ fontSize: 13, color: "#94a3b8" }}>Loading designations...</span>
        ) : (
          <SearchableSelect
            options={designations}
            value={selectedDesignation}
            onChange={setSelectedDesignation}
            placeholder="Search or select designation"
            disabled={loadingReport}
          />
        )}
        {selectedDesignation && (
          <span style={{ background: "#fef3c7", color: "#92400e", borderRadius: 20, padding: "3px 12px", fontSize: 12, fontWeight: 600 }}>
            Showing: {selectedDesignation}
          </span>
        )}
      </div>

      {/* Report Card */}
      <SectionCard icon={<FunnelFill size={16} />} title="Vacancy Breakdown" badge={selectedDesignation || "Select designation"}>
        {loadingReport ? (
          <Spinner />
        ) : error ? (
          <EmptyState message={error} />
        ) : !reportData.length ? (
          <EmptyState message="No vacancy data for this designation" />
        ) : (
          <>
            {/* Summary Cards */}
            {/* <div style={{ display: "flex", gap: 24, padding: "20px 20px 0 20px", flexWrap: "wrap" }}>
              <div style={{ flex: 1, minWidth: 150, background: "#f8fafc", borderRadius: 16, padding: "12px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#1d4ed8" }}>{totalPlan}</div>
                <div style={{ fontSize: 12, color: "#475569" }}>Total Planned</div>
              </div>
              <div style={{ flex: 1, minWidth: 150, background: "#f8fafc", borderRadius: 16, padding: "12px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#15803d" }}>{totalActual}</div>
                <div style={{ fontSize: 12, color: "#475569" }}>Actual Employees</div>
              </div>
              <div style={{ flex: 1, minWidth: 150, background: "#f8fafc", borderRadius: 16, padding: "12px 16px", textAlign: "center" }}>
                <div style={{ fontSize: 28, fontWeight: 800, color: "#d97706" }}>{totalVacancy}</div>
                <div style={{ fontSize: 12, color: "#475569" }}>Total Vacancies</div>
              </div>
            </div> */}

            {/* Table */}
            <ScrollableTableWrapper maxHeight="55vh">
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, minWidth: 1000 }}>
                <thead>
                  <tr>
                    <Th>#</Th>
                    <Th>Business Unit</Th>
                    <Th>Brand</Th>
                    <Th>Department</Th>
                    <Th>Category</Th>
                    <Th>Sub Category</Th>
                    <Th align="center">Plan</Th>
                    <Th align="center">Actual</Th>
                    <Th align="center">Excess</Th>
                    <Th align="center">Matched</Th>
                    <Th align="center">Vacancy</Th>
                    <Th>SubTexts</Th>
                  </tr>
                </thead>
                <tbody>
                  {reportData.map((row, idx) => (
                    <tr key={idx} className="rp-row" style={{ borderBottom: "1px solid #f1f5f9", background: idx % 2 === 0 ? "#fff" : "#fafcff" }}>
                      <td style={{ padding: "13px 16px", color: "#9cb2cd", fontWeight: 700, fontSize: 12 }}>{idx + 1}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 500, color: "#1e293b" }}>{row.BusinessUnit || "-"}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 500, color: "#1e293b" }}>{row.BrandName || "-"}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 500, color: "#1e293b" }}>{row.Department || "-"}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 500, color: "#1e293b" }}>{row.Category || "-"}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 500, color: "#1e293b" }}>{row.SubCategory || "-"}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.TotalPlan ?? 0}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.Actual ?? 0}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.Excess ?? 0}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 400, textAlign: "center" }}>{row.Matched ?? 0}</td>
                      <td style={{ padding: "13px 16px", fontWeight: 700, textAlign: "center", color: "#dc2626" }}>{row.Vacancy ?? 0}</td>
                      <td style={{ padding: "13px 16px", maxWidth: 200, whiteSpace: "normal", wordBreak: "break-word" }}>{row.SubTexts || "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </ScrollableTableWrapper>
            <TableFooter stats={[
              { label: "Total Business Units", value: reportData.length, color: "#1d4ed8" },
              { label: "Total Planned", value: totalPlan, color: "#15803d" },
              { label: "Total Actual", value: totalActual, color: "#0f766e" },
              { label: "Total Vacancy", value: totalVacancy, color: "#d97706" },
            ]} />
          </>
        )}
      </SectionCard>
    </div>
  );
};

export default VacancyReport;