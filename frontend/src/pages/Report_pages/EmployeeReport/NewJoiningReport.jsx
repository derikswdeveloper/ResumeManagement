// Backend > EmployeeReportController/employeeReport

import React, { useState, useEffect, useRef, useMemo } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import * as XLSX from "xlsx-js-style";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { jwtDecode } from 'jwt-decode';
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

//  API Client
const createApiClient = () => {
  const token = localStorage.getItem("authToken");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

//  Loader Component
const Loader = ({ message = "Loading Report Data..." }) => (
  <div
    style={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: 14,
      padding: "48px 20px",
      minHeight: "200px",
    }}
  >
    <div
      style={{
        width: 28,
        height: 28,
        border: "3px solid #e0e7ff",
        borderTopColor: "#4f46e5",
        borderRadius: "50%",
        animation: "njr-spin 0.8s linear infinite",
      }}
    />
    <span
      style={{
        fontSize: 14,
        fontWeight: 600,
        color: "#6b7280",
        letterSpacing: "0.02em",
      }}
    >
      {message}
    </span>
  </div>
);


//  Style constants 
const labelStyle = {
  display: "flex",
  alignItems: "center",
  gap: 6,
  fontSize: 8,
  fontWeight: 700,
  color: "#ffffff",
  textTransform: "uppercase",
  letterSpacing: "0.5px",
  marginBottom: 7,
};

const dotStyle = (color) => ({
  width: 7,
  height: 7,
  borderRadius: "50%",
  background: color,
  flexShrink: 0,
});

const selectStyle = {
  width: "100%",
  padding: "9px 36px 9px 12px",
  border: "1.5px solid #e5e7eb",
  borderRadius: 10,
  fontSize: 13,
  color: "#111827",
  fontWeight: 500,
  background: "#fff",
  outline: "none",
  cursor: "pointer",
  transition: "border-color 0.2s, box-shadow 0.2s",
  fontFamily: "inherit",
};

const inputStyle = {
  width: "100%",
  padding: "9px 12px",
  border: "1.5px solid #e5e7eb",
  borderRadius: 10,
  fontSize: 13,
  color: "#111827",
  fontWeight: 500,
  background: "#fff",
  outline: "none",
  transition: "border-color 0.2s, box-shadow 0.2s",
  fontFamily: "inherit",
};

const pillBtnStyle = {
  fontSize: 11,
  fontWeight: 600,
  color: "#4f46e5",
  background: "#eef2ff",
  border: "1px solid #c7d2fe",
  borderRadius: 20,
  padding: "3px 10px",
  cursor: "pointer", flexShrink: 0,
};

const checkboxRowStyle = (checked) => ({
  display: "flex",
  alignItems: "center",
  gap: 9,
  padding: "7px 10px",
  borderRadius: 8,
  cursor: "pointer",
  // background: checked ? "#eef2ff" : "transparent",
  // border: checked ? "1px solid #c7d2fe" : "1px solid transparent",
  transition: "all 0.12s", userSelect: "none",
});

const checkboxBoxStyle = (checked) => ({
  width: 17,
  height: 17,
  borderRadius: 5,
  flexShrink: 0,
  border: checked ? "none" : "1.5px solid #d1d5db",
  background: checked ? "linear-gradient(135deg, #4f46e5, #6366f1)" : "#fff",
  display: "flex",
  alignItems: "center", justifyContent: "center",
  transition: "all 0.12s",
});

//  Multi-Select Dropdown Component 
const MultiSelectDropdown = ({
  label, dotColor, options, selected, onToggle, onToggleAll,
  placeholder, emptyMessage, disabled,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const allSelected = options.length > 0 && selected.length === options.length;

  const clearAll = (e) => {
    e.stopPropagation();
    // toggle all off by re-checking each selected item
    selected.slice().forEach((v) => onToggle(v));
  };

  return (
    <div
      ref={ref}
      style={{
        position: "relative"
      }}>
      <label
        style={
          labelStyle
        }>
        <span
          style=
          {dotStyle(dotColor)}
        />
        {label}
        {selected.length > 0 && (
          <span
            style={{
              marginLeft: 4,
              fontSize: 10,
              fontWeight: 700,
              color: "#4f46e5",
              background: "#eef2ff",
              padding: "1px 7px",
              borderRadius: 20,
              border: "1px solid #c7d2fe"
            }}>
            {selected.length}/{options.length}
          </span>
        )}
      </label>

      {/* Trigger */}
      <div
        onClick={() => { if (!disabled) setOpen((p) => !p); }}
        style={{
          ...selectStyle,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          borderColor: open ? "#4f46e5" : "#e5e7eb",
          boxShadow: open ? "0 0 0 3px rgba(79,70,229,0.1)" : "none",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.5 : 1,
          background: disabled ? "#f9fafb" : "#fff",
        }}
      >
        <span
          style={{
            color: selected.length > 0 ? "#111827" : "#9ca3af",
            fontWeight: selected.length > 0 ? 600 : 400,
            fontSize: 13,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            flex: 1
          }}>
          {selected.length === 0
            ? placeholder
            : selected.length === 1
              ? selected[0]
              : `${selected.length} selected`}
        </span>
        <svg
          width="13"
          height="13"
          viewBox="0 0 24 24"
          fill="none"
          stroke={disabled ? "#d1d5db" : "#6b7280"}
          strokeWidth="2.5"
          style={{
            flexShrink: 0,
            marginLeft: 6,
            transition: "transform 0.2s",
            transform: open ? "rotate(180deg)" : "rotate(0deg)"
          }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {/* Dropdown panel */}
      {open && !disabled && (
        <div style={{
          position: "absolute",
          top: "calc(100% + 4px)",
          left: 0,
          right: 0,
          zIndex: 999,
          background: "#fff",
          border: "1.5px solid #e0e7ff",
          borderRadius: 12,
          boxShadow: "0 8px 32px rgba(79,70,229,0.14), 0 2px 8px rgba(0,0,0,0.06)",
          overflow: "hidden",
          animation: "njr-dropin 0.15s ease",
        }}>

          {/* Panel header */}
          <div
            style={{
              padding: "9px 12px 7px",
              background: "linear-gradient(90deg, #f5f3ff, #eef2ff)",
              borderBottom: "1px solid #e0e7ff",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between"
            }}>
            <span
              style={{
                fontSize: 10,
                fontWeight: 700,
                color: "#4338ca",
                letterSpacing: "0.6px",
                textTransform: "uppercase"
              }}>
              {label}
            </span>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onToggleAll(); }}
              style={pillBtnStyle}>
              {allSelected ? "Deselect All" : "Select All"}
            </button>
          </div>

          {/* Options */}
          <div
            style={{
              maxHeight: 200,
              overflowY: "auto",
              padding: "6px"
            }}>
            {options.length === 0 ? (
              <div
                style={{
                  padding: "14px 10px",
                  textAlign: "center",
                  color: "#9ca3af",
                  fontSize: 12
                }}>
                {emptyMessage}
              </div>
            ) : options.map((opt, i) => {
              const isChecked = selected.includes(opt);
              return (
                <label
                  key={i}
                  style={checkboxRowStyle(isChecked)}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      e.stopPropagation();
                      onToggle(opt);
                    }}
                  />
                  <span style={{ fontSize: 13 }}>
                    {opt}
                  </span>
                </label>
              );
            })}
          </div>

          {/* Footer */}
          {selected.length > 0 && (
            <div
              style={{
                padding: "7px 12px",
                background: "#fafafa",
                borderTop: "1px solid #e0e7ff",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}>
              <span
                style={{
                  fontSize: 11,
                  color: "#6b7280"
                }}>
                <strong
                  style={{
                    color: "#4f46e5"
                  }}>
                  {selected.length}</strong> of {options.length} selected
              </span>
              <button
                type="button"
                onClick={clearAll}
                style={{
                  fontSize: 11,
                  color: "#ef4444",
                  background: "none",
                  border: "none",
                  cursor: "pointer",
                  padding: 0,
                  fontWeight: 600
                }}>
                Clear
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

//  Main Component 
const NewJoiningReport = () => {
  // api created inside component with useMemo — reads token fresh
  const api = useMemo(() => createApiClient(), []);

  const [division, setDivision] = useState("");
  const [brands, setBrands] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [businessUnits, setBusinessUnits] = useState([]);
  const [selectedBU, setSelectedBU] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [serverHost] = useState(window.location.hostname);
  const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });


  const hasData = data.length > 0;
  // Live Clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  //  Load Divisions 
  useEffect(() => {
    api.get("/employeeReport/divisions").then((res) => {
      setDivisions(res.data.content || []);
    });
  }, [api]);

  // Load Brands (by Division)
  useEffect(() => {
    if (!division) {
      setBrands([]);
      setSelectedBrands([]);
      setSelectedBU([]);
      return;
    }
    api.get(`/employeeReport/brands/${division}`).then((res) => {
      setBrands(res.data.content || []);
      setSelectedBrands([]);
      setSelectedBU([]);
    });
  }, [division, api]);

  //  Load Business Units (by Brand) 
  useEffect(() => {
    if (selectedBrands.length === 0) {
      setBusinessUnits([]);
      setSelectedBU([]);
      return;
    }
    api.get(`/employeeReport/business-units/${selectedBrands.join(",")}`).then((res) => {
      setBusinessUnits(res.data.content || []);
      setSelectedBU([]);
    });
  }, [selectedBrands, api]);


  //  Load User Info from JWT
  useEffect(() => {
    const token = localStorage.getItem('authToken');
    if (token) {
      try {
        const decoded = jwtDecode(token);
        setUserInfo({ empId: decoded.empId || 'N/A', username: decoded.name || 'User' });
      } catch (error) { console.error("Failed to decode JWT:", error); }
    }
  }, []);


  //  Toggles 
  const toggleBrand = (v) => setSelectedBrands((p) => p.includes(v) ? p.filter((x) => x !== v) : [...p, v]);
  const toggleBU = (v) => setSelectedBU((p) => p.includes(v) ? p.filter((x) => x !== v) : [...p, v]);
  const toggleAllBrands = () => setSelectedBrands(selectedBrands.length === brands.length ? [] : [...brands]);
  const toggleAllBU = () => setSelectedBU(selectedBU.length === businessUnits.length ? [] : [...businessUnits]);

  //  Fetch Report 
  // const fetchReport = async () => {
  //   if (!startDate || !endDate) {
  //     alert("Select dates");
  //     return;
  //   }
  //   if (!division || selectedBrands.length === 0 || selectedBU.length === 0) {
  //     alert("Select Division, Brand and Business Unit");
  //     return;
  //   }
  //   try {
  //     setLoading(true);
  //     const res = await api.get(
  //       `/employeeReport/new-joiners/${startDate}/${endDate}/${division}/${selectedBrands.join(",")}/${selectedBU.join(",")}`
  //     );
  //     setData(res.data.content || []);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  const fetchReport = async () => {
    if (!startDate || !endDate) {
      alert("Select dates");
      return;
    }

    if (!division || selectedBrands.length === 0 || selectedBU.length === 0) {
      alert("Select Division, Brand and Business Unit");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/employeeReport/new-joining-report", {
        startDate,
        endDate,
        division,
        brand: selectedBrands,
        BUnits: selectedBU
      });

      setData(res.data.content || []);

    } catch (error) {
      console.error("Error fetching report:", error);
      alert("Failed to fetch report");
    } finally {
      setLoading(false);
    }
  };

  // Excel Export 
  const handleExportToExcel = () => {
    if (!hasData) return;

    const worksheetData = [];
    const merges = [];

    // --- Main Title ---
    const mainTitle = `New Joining Report (${startDate} to ${endDate})`;
    worksheetData.push([mainTitle]);
    merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 7 } });
    worksheetData.push([]);

    // --- Section Title ---
    const sectionStart = worksheetData.length;
    worksheetData.push(["New Joining Details"]);
    merges.push({ s: { r: sectionStart, c: 0 }, e: { r: sectionStart, c: 6 } });

    // --- Headers ---
    const headers = [
      "Employee ID",
      "Name",
      // "Status",
      "Joining Date",
      "Brand",
      "Division",
      "Designation",
      "Business Unit"
    ];
    worksheetData.push(headers);

    // --- Data ---
    data.forEach((r) => {
      worksheetData.push([
        r.EmployeeID,
        r.Name,
        // r.Status,
        r.JoiningDate,
        r.BrandName,
        r.Divsion?.trim(),
        r.Designation,
        r.BUnit
      ]);
    });

    // --- Total Row ---
    const totalRowIndex = worksheetData.length;
    worksheetData.push(["Total Employees", "", "", "", "", "", data.length]);
    merges.push({ s: { r: totalRowIndex, c: 0 }, e: { r: totalRowIndex, c: 5 } });

    worksheetData.push([], []);

    // --- Footer ---
    const footerRow = worksheetData.length;
    worksheetData.push([]);
    worksheetData.push([]);
    worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
    worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);

    merges.push({ s: { r: footerRow + 2, c: 0 }, e: { r: footerRow + 2, c: 2 } });
    merges.push({ s: { r: footerRow + 3, c: 0 }, e: { r: footerRow + 3, c: 2 } });

    // --- Convert to Sheet ---
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    ws["!merges"] = merges;

    const maxCols = 8;
    ws["!cols"] = Array(maxCols).fill({ wch: 25 });

    // --- Apply Styles ---
    const range = XLSX.utils.decode_range(ws["!ref"]);

    for (let R = range.s.r; R <= range.e.r; R++) {
      for (let C = range.s.c; C <= range.e.c; C++) {
        const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
        if (!ws[cellAddr]) continue;

        let style = {
          alignment: { vertical: "center", horizontal: "center", wrapText: true },
          border: {
            top: { style: "thin" },
            bottom: { style: "thin" },
            left: { style: "thin" },
            right: { style: "thin" }
          }
        };

        // Main Title
        if (R === 0) {
          style.font = { bold: true, sz: 16 };
        }

        // Section Title
        if (ws[cellAddr].v === "New Joining Details") {
          style.font = { bold: true, sz: 12 };
          style.fill = { fgColor: { rgb: "BDD7EE" } };
        }

        // Header Row
        if (headers.includes(ws[cellAddr].v)) {
          style.font = { bold: true };
          style.fill = { fgColor: { rgb: "D9D9D9" } };
        }

        // Total Row
        if (typeof ws[cellAddr].v === "string" && ws[cellAddr].v.includes("Total")) {
          style.font = { bold: true };
          style.fill = { fgColor: { rgb: "D9D9D9" } };
        }

        // Footer
        if (R >= footerRow) {
          style = {
            alignment: { vertical: "center", horizontal: "left" },
            font: { italic: true },
            border: {}
          };
        }

        // Left align text columns
        const leftAlignCols = [0, 1, 2, 4, 5, 6, 7];
        if (leftAlignCols.includes(C)) {
          style.alignment.horizontal = "left";
        }

        ws[cellAddr].s = style;
      }
    }

    // --- Export ---
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "New Joining Report");

    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });

    saveAs(
      new Blob([excelBuffer]),
      `New_Joining_Report_${startDate}_${endDate}.xlsx`
    );
  };

  // PDF Export 

  const exportToPDF = () => {
    if (!hasData) return;

    const doc = new jsPDF({ orientation: "landscape" });

    // ✅ Title
    doc.setFontSize(14);
    doc.text(
      `New Joining Report (${startDate} to ${endDate})`,
      14,
      15
    );

    // ✅ Table
    autoTable(doc, {
      startY: 25,

      head: [[
        "S.No",
        "Employee ID",
        "Employee Name",
        "Joining Date",
        "Division",
        "Brand",
        "Designation",
        "Business Unit"
      ]],

      body: data.map((r, i) => [
        i + 1,
        r.EmployeeID || "-",
        r.Name || "-",
        r.JoiningDate || "-",
        r.Divsion?.trim() || "-",
        r.BrandName || "-",
        r.Designation || "-",
        r.BUnit || "-"
      ]),

      // ✅ FULL BORDERS
      styles: {
        fontSize: 9,
        cellPadding: 3,
        lineColor: [0, 0, 0],   // black border
        lineWidth: 0.2,         // border thickness
        textColor: [0, 0, 0]
      },

      headStyles: {
        fontStyle: "bold",
        lineWidth: 0.2
      },

      // ✅ Footer + Page Number
      didDrawPage: function () {
        const pageHeight = doc.internal.pageSize.height;
        const pageWidth = doc.internal.pageSize.width;

        const pageCount = doc.internal.getNumberOfPages();
        const currentPage = doc.internal.getCurrentPageInfo().pageNumber;

        doc.setFontSize(9);

        // Footer text
        doc.text(
          `Generated by: ${userInfo.username} (${userInfo.empId})`,
          14,
          pageHeight - 10
        );

        doc.text(
          `Generated on: ${new Date().toLocaleString()}`,
          14,
          pageHeight - 5
        );

        // ✅ Page number (right side)
        doc.text(
          `Page ${currentPage} of ${pageCount}`,
          pageWidth - 50,
          pageHeight - 5
        );
      }
    });

    // ✅ Save
    doc.save(`New_Joining_Report_${startDate}_${endDate}.pdf`);
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#f5f6fa",
        fontFamily: "'DM Sans', 'Segoe UI', sans-serif"
      }}>

      {/* ── Sticky Header ── */}
      <div
        style={{
          position: "sticky",
          top: 0, zIndex: 100,
          background: "linear-gradient(135deg, #064e3b 0%, #065f46 40%, #047857 100%)",
          boxShadow: "0 4px 24px rgba(67,56,202,0.25)",
          padding: "0 28px"
        }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "14px 0",
            borderBottom: "1px solid rgba(255,255,255,0.1)"
          }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14
            }}>

            {/* Icon */}
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "rgba(255,255,255,0.15)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 18
              }}
            >
              👥
            </div>

            {/* Title + Breadcrumb */}
            <div
              style={{
                display: "flex",
                flexDirection: "column"
              }}>

              {/* Title */}
              <div
                style={{
                  color: "#fff",
                  fontWeight: 700,
                  fontSize: 17,
                  letterSpacing: "-0.3px"
                }}
              >
                New Joining Report
              </div>

              {/* Breadcrumb (small below) */}
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 10,
                  color: "rgba(255,255,255,0.6)"
                }}
              >
                <Link
                  to="/main"
                  style={{
                    color: "rgba(255,255,255,0.5)",
                    textDecoration: "none"
                  }}
                  onMouseEnter={(e) => (e.target.style.color = "#fff")}
                  onMouseLeave={(e) => (e.target.style.color = "rgba(255,255,255,0.5)")}
                >
                  Home
                </Link>

                <span style={{ color: "rgba(255,255,255,0.25)" }}>›</span>

                <span style={{ fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>
                  New Joining Report
                </span>
              </div>

            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12
            }}>
            <div
              style={{
                textAlign: "right",
                background: "rgba(255,255,255,0.08)",
                border: "1px solid rgba(255,255,255,0.15)",
                borderRadius: 10,
                padding: "7px 14px"
              }}>
              <div
                style={{
                  color: "#e0e7ff",
                  fontSize: 12,
                  fontWeight: 700
                }}>
                {currentTime.toLocaleString()}
              </div>
              <div
                style={{
                  color: "rgba(255,255,255,0.5)",
                  fontSize: 10,
                  marginTop: 1
                }}>
                {userInfo.empId} · {userInfo.username}
              </div>
            </div>

            <button
              onClick={handleExportToExcel}
              disabled={!hasData}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                padding: "8px 16px",
                borderRadius: 9,
                border: "none",
                background: hasData ? "#16a34a" : "rgba(255,255,255,0.1)",
                color: hasData ? "#fff" : "rgba(255,255,255,0.35)",
                fontWeight: 700,
                fontSize: 12,
                cursor: hasData ? "pointer" : "not-allowed"
              }}
              onMouseEnter={(e) => {
                if (hasData) e.currentTarget.style.background = "#15803d";
              }}
              onMouseLeave={(e) => {
                if (hasData) e.currentTarget.style.background = "#16a34a";
              }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download Excel
            </button>

            <button
              onClick={exportToPDF}
              disabled={!hasData}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6, padding: "8px 16px",
                borderRadius: 9, border: "none",
                background: hasData ? "#dc2626" : "rgba(255,255,255,0.1)",
                color: hasData ? "#fff" : "rgba(255,255,255,0.35)",
                fontWeight: 700, fontSize: 12, cursor: hasData ? "pointer" : "not-allowed"
              }}
              onMouseEnter={(e) => {
                if (hasData) e.currentTarget.style.background = "#b91c1c";
              }}
              onMouseLeave={(e) => {
                if (hasData) e.currentTarget.style.background = "#dc2626";
              }}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download PDF
            </button>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 16,
            padding: "10px 0",
            flexWrap: "wrap"
          }}
        >

          {/* LEFT SIDE (Filters) */}
          <div
            style={{
              display: "flex",
              gap: 14,
              flexWrap: "wrap",
              flex: 1
            }}
          >

            {/* Division */}
            <div
              style={{
                minWidth: 180
              }}>
              <label
                style={labelStyle}
              >
                <span
                  style={
                    dotStyle("#4f46e5")
                  } />
                Division
                <span
                  style={{
                    color: "#ef4444", marginLeft: 2
                  }}>*
                </span>
              </label>

              <div style={{ position: "relative" }}>
                <select
                  value={division}
                  onChange={(e) => setDivision(e.target.value)}
                  style={{ ...selectStyle, height: 38 }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#4f46e5";
                    e.target.style.boxShadow = "0 0 0 3px rgba(79,70,229,0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#e5e7eb";
                    e.target.style.boxShadow = "none";
                  }}
                >
                  <option value="">Select Division</option>
                  {divisions.map((d, i) => (
                    <option key={i} value={d}>{d}</option>
                  ))}
                </select>

                {/* <svg
                  style={{
                    position: "absolute",
                    right: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    pointerEvents: "none"
                  }}
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#9ca3af"
                  strokeWidth="2.5"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg> */}
              </div>
            </div>

            {/* Brand */}
            <div style={{ minWidth: 200 }}>
              <MultiSelectDropdown
                label="Brand"
                dotColor="#f59e0b"
                options={brands}
                selected={selectedBrands}
                onToggle={toggleBrand}
                onToggleAll={toggleAllBrands}
                placeholder={!division ? "Select Division first" : "Select Brand"}
                emptyMessage={!division ? "Select a division first" : "No brands available"}
                disabled={!division || brands.length === 0}
              />
            </div>

            {/* Business Unit */}
            <div style={{ minWidth: 220 }}>
              <MultiSelectDropdown
                label="Business Unit"
                dotColor="#0ea5e9"
                options={businessUnits}
                selected={selectedBU}
                onToggle={toggleBU}
                onToggleAll={toggleAllBU}
                placeholder={selectedBrands.length === 0 ? "Select Brand first" : "Select Business Unit"}
                emptyMessage={selectedBrands.length === 0 ? "Select a brand first" : "No business units available"}
                disabled={selectedBrands.length === 0 || businessUnits.length === 0}
              />
            </div>

            {/* Start Date */}
            <div>
              <label
                style={labelStyle}
              >
                <span
                  style={
                    dotStyle("#059669")
                  } />
                Start Date
                <span
                  style={{
                    color: "#ef4444",
                    marginLeft: 2
                  }}>*
                </span>
              </label>

              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                style={{ ...inputStyle, height: 38 }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#059669";
                  e.target.style.boxShadow = "0 0 0 3px rgba(5,150,105,0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

            {/* End Date */}
            <div>
              <label
                style=
                {labelStyle}
              >
                <span
                  style={
                    dotStyle("#dc2626")} />
                End Date
                <span style={{
                  color: "#ef4444", marginLeft: 2
                }}>*
                </span>
              </label>

              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                style={{ ...inputStyle, height: 38 }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#dc2626";
                  e.target.style.boxShadow = "0 0 0 3px rgba(220,38,38,0.1)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb";
                  e.target.style.boxShadow = "none";
                }}
              />
            </div>

          </div>

          {/* RIGHT SIDE (BUTTONS) */}
          <div style={{ display: "flex", gap: 10, alignItems: "flex-end" }}>

            {/* Load Button */}
            <button
              onClick={fetchReport}
              disabled={loading}
              style={{
                height: 38,
                padding: "0 20px",
                borderRadius: 10,
                border: "none",
                background: loading
                  ? "rgba(16,185,129,0.4)"
                  : "linear-gradient(135deg, #10b981, #059669)",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
                cursor: loading ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8,
                boxShadow: loading
                  ? "none"
                  : "0 4px 14px rgba(16,185,129,0.35)"
              }}
              onMouseEnter={(e) => {
                if (!loading) e.currentTarget.style.filter = "brightness(1.08)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.filter = "none";
              }}
            >
              {loading ? (
                <>
                  <span
                    style={{
                      width: 14,
                      height: 14,
                      border: "2px solid rgba(255,255,255,0.3)",
                      borderTopColor: "#fff",
                      borderRadius: "50%",
                      animation: "njr-spin 0.7s linear infinite"
                    }}
                  />
                  Loading...
                </>
              ) : (
                <>
                  🔍 Load Report
                </>
              )}
            </button>

          </div>

        </div>

      </div>

      {/* ── Page body ── */}
      <div style={{ padding: "24px 28px 40px" }}>

        {/* ── Filter card — overflow:visible so dropdowns escape the card ── */}
        <div >

          {/* ── Report Table  ── */}
          {loading ? <Loader /> : !hasData ? (
            <div
              style={{
                textAlign: "center",
                padding: "64px 20px"
              }}>
              <div
                style={{
                  width: 72,
                  height: 72,
                  borderRadius: 20,
                  background: "linear-gradient(135deg, #eef2ff, #e0e7ff)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 32,
                  margin: "0 auto 16px"
                }}>📊
              </div>
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 16,
                  color: "#1e1b4b",
                  marginBottom: 6
                }}>
                No data loaded
              </div>
              <div
                style={{
                  color: "#9ca3af",
                  fontSize: 13
                }}>
                Configure your filters above and click "Load Report"
              </div>
            </div>
          ) : (
            <div
              style={{
                overflowX: "auto"
              }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: 13
                }}>
                <thead>
                  <tr
                    style={{
                      background: "#f5f3ff",
                      borderBottom: "2px solid #c7d2fe"
                    }}>
                    {[
                      "S.No",
                      "Division",
                      "Brand",
                      "Business Unit",
                      "Designation",
                      // "Status",
                      "Joining Date",
                      "Employee ID",
                      "Employee Name",
                    ].map((h) => (
                      <th key={h}
                        style={{
                          padding: "12px 16px",
                          textAlign: "left",
                          fontSize: 11,
                          fontWeight: 700,
                          color: "#4338ca",
                          letterSpacing: "0.6px",
                          textTransform: "uppercase",
                          whiteSpace: "nowrap"
                        }}>{h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.map((row, index) => (
                    <tr key={row.EmployeeID}
                      style={{
                        borderBottom: "1px solid #f0f0f8",
                        background: index % 2 === 0 ? "#fff" : "#fafafa",
                        transition: "background 0.12s"
                      }}
                      onMouseEnter={(e) => (
                        e.currentTarget.style.background = "#f5f3ff"
                      )}
                      onMouseLeave={(e) => (
                        e.currentTarget.style.background = index % 2 === 0 ? "#fff" : "#fafafa"
                      )}>
                      <td style={{ padding: "11px 16px" }}>
                        <div style={{
                          width: 26,
                          height: 26,
                          borderRadius: 7,
                          background: "linear-gradient(135deg, #eef2ff, #e0e7ff)",
                          border: "1px solid #c7d2fe",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          fontWeight: 700,
                          fontSize: 11,
                          color: "#4338ca"
                        }}>
                          {index + 1}</div> {/*S.No */}
                      </td>
                      <td style={{
                        padding: "11px 16px",
                        color: "#4b5563",
                        fontWeight: 500
                      }}>
                        {row.Divsion?.trim() || "-"} {/* Division */}
                      </td>
                      <td style={{
                        padding: "11px 16px",
                        color: "#4b5563"
                      }}>
                        {row.BrandName || "-"}  {/*Brand Name */}
                      </td>
                      <td style={{
                        padding: "11px 16px",
                        color: "#4b5563"
                      }}>
                        {row.BUnit || "-"}  {/*Bussiness Unit */}
                      </td>
                      <td style={{
                        padding: "11px 16px",
                        color: "#4b5563"
                      }}>
                        {row.Designation || "-"} {/* Designation */}
                      </td>
                      {/* <td style={{
                        padding: "11px 16px",
                        color: "#4b5563",
                        textAlign: "center"
                      }}>
                        {row.Status || "-"} 
                      </td> */}
                      <td style={{ padding: "11px 16px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                          <span style={{
                            color: "#374151",
                            fontWeight: 500
                          }}>
                            {row.JoiningDate || "-"} {/* Joining Date  */}
                          </span>
                        </div>
                      </td>
                      <td style={{
                        padding: "11px 16px",
                        color: "#4b5563"
                      }}>
                        {row.EmployeeID || "-"} {/* Employee ID */}
                      </td>
                      <td style={{
                        padding: "11px 16px",
                        color: "#4b5563"
                      }}>
                        {row.Name || "-"} {/* Employee Name */}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Report table Footer */}
          {hasData && (
            <div
              style={{
                padding: "12px 24px",
                borderTop: "1px solid #e8eaf6",
                background: "#fafafa",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between"
              }}>
              <span
                style={{
                  fontSize: 12,
                  color: "#6b7280"
                }}>
                Total
                <strong
                  style={{
                    color: "#111827"
                  }}>
                  {data.length}</strong> records · Period:
                <strong
                  style={{
                    color: "#4f46e5"
                  }}>
                  {startDate}</strong> to <strong
                    style={{
                      color: "#4f46e5"
                    }}>
                  {endDate}
                </strong>
              </span>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                  fontSize: 11,
                  color: "#9ca3af"
                }}>
                <div
                  style={{
                    width: 7,
                    height: 7,
                    borderRadius: "50%",
                    background: "#4ade80"
                  }}
                />
                Report loaded successfully
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewJoiningReport;