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

//  Loader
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
    color: "#fefeff",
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
    cursor: "pointer",
    flexShrink: 0,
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
    transition: "all 0.12s",
    userSelect: "none",
});

const checkboxBoxStyle = (checked) => ({
    width: 17,
    height: 17,
    borderRadius: 5,
    flexShrink: 0,
    border: checked ? "none" : "1.5px solid #d1d5db",
    background: checked ? "linear-gradient(135deg, #4f46e5, #6366f1)" : "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.12s",
});

// Multi-Select Dropdown Component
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
            style={{ position: "relative" }}>
            <label
                style={labelStyle}>
                <span
                    style={dotStyle(dotColor)} />
                {label}
                {selected.length > 0 && (
                    <span
                        style={{
                            marginLeft: 4,
                            fontSize: 8,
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
                <div
                    style={{
                        position: "absolute",
                        top: "calc(100% + 4px)",
                        left: 0,
                        right: 0,
                        zIndex: 999,
                        background: "#fff",
                        border: "1.5px solid #e0e7ff",
                        borderRadius: 12,
                        boxShadow: "0 8px 32px rgba(79,70,229,0.14), 0 2px 8px rgba(0,0,0,0.06)",
                        overflow: "hidden", animation: "njr-dropin 0.15s ease",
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
                                <label key={i}
                                    style={
                                        checkboxRowStyle(isChecked)
                                    }>
                                    <input
                                        type="checkbox"
                                        checked={isChecked}
                                        onChange={(e) => {
                                            e.stopPropagation();
                                            onToggle(opt);
                                        }}
                                    />
                                    <span
                                        style={{
                                            fontSize: 13
                                        }}>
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
const CUGReport = () => {
    // ✅ api created inside component with useMemo — reads token fresh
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

    // User Info
    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUserInfo({ empId: decoded.empId || 'N/A', username: decoded.name || 'User' });
            } catch (error) { console.error("Failed to decode JWT:", error); }
        }
    }, []);

    // Divisions
    useEffect(() => {
        api.get("/employeeReport/divisions")
            .then((res) => {
                setDivisions(res.data.content || []);
            })
            .catch((err) => console.error(err));
    }, [api]);

    // Brands (by Division) 
    useEffect(() => {
        if (!division) {
            setBrands([]);
            setSelectedBrands([]);
            setSelectedBU([]);
            return;
        }

        const cleanDivision = encodeURIComponent(division.trim());

        api.get(`/employeeReport/brands/${cleanDivision}`)
            .then((res) => {
                setBrands(res.data.content || []);
                setSelectedBrands([]);
                setSelectedBU([]);
            })
            .catch((err) => console.error(err));

    }, [division, api]);

    // Business Units (by Brand) 
    useEffect(() => {
        if (selectedBrands.length === 0) {
            setBusinessUnits([]);
            setSelectedBU([]);
            return;
        }

        const cleanBrands = encodeURIComponent(
            selectedBrands.map(b => b.trim()).filter(Boolean).join(",")
        );

        api.get(`/employeeReport/business-units/${cleanBrands}`)
            .then((res) => {
                setBusinessUnits(res.data.content || []);
                setSelectedBU([]);
            })
            .catch((err) => console.error(err));

    }, [selectedBrands, api]);

    //  Toggles 
    // const toggleBrand = (v) => setSelectedBrands((p) => p.includes(v) ? p.filter((x) => x !== v) : [...p, v]);
    // const toggleBU = (v) => setSelectedBU((p) => p.includes(v) ? p.filter((x) => x !== v) : [...p, v]);
    // const toggleAllBrands = () => setSelectedBrands(selectedBrands.length === brands.length ? [] : [...brands]);
    // const toggleAllBU = () => setSelectedBU(selectedBU.length === businessUnits.length ? [] : [...businessUnits]);

    const toggleBrand = (v) =>
        setSelectedBrands((prev) =>
            prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
        );

    const toggleBU = (v) =>
        setSelectedBU((prev) =>
            prev.includes(v) ? prev.filter((x) => x !== v) : [...prev, v]
        );

    const toggleAllBrands = () =>
        setSelectedBrands(selectedBrands.length === brands.length ? [] : [...brands]);

    const toggleAllBU = () =>
        setSelectedBU(selectedBU.length === businessUnits.length ? [] : [...businessUnits]);


    // Fetch Report
    // const fetchReport = async () => {
    //     if (!division || selectedBrands.length === 0 || selectedBU.length === 0) {
    //         alert("Select Division, Brand and Business Unit");
    //         return;
    //     }

    //     try {
    //         setLoading(true);

    //         // ✅ CLEAN + ENCODE
    //         const cleanDivision = encodeURIComponent(division.trim());

    //         const cleanBrands = encodeURIComponent(
    //             selectedBrands.map(b => b.trim()).filter(Boolean).join(",")
    //         );

    //         const cleanBU = encodeURIComponent(
    //             selectedBU.map(b => b.trim()).filter(Boolean).join(",")
    //         );

    //         const res = await api.get(
    //             `/employeeReport/cugReport/${cleanDivision}/${cleanBrands}/${cleanBU}`
    //         );

    //         setData(res.data.content || []);

    //     } catch (err) {
    //         console.error(err);
    //     } finally {
    //         setLoading(false);
    //     }
    // };
    const fetchReport = async () => {
        if (!division || selectedBrands.length === 0 || selectedBU.length === 0) {
            alert("Select Division, Brand and Business Unit");
            return;
        }

        try {
            setLoading(true);

            const res = await api.post("/employeeReport/cug-report", {
                division: division.trim(),
                brand: selectedBrands.map(b => b.trim()).filter(Boolean),
                BUnits: selectedBU.map(b => b.trim()).filter(Boolean)
            });

            setData(res.data.content || []);

        } catch (err) {
            console.error("Error fetching CUG report:", err);
            alert("Failed to fetch report");
        } finally {
            setLoading(false);
        }
    };

    //  Excel Export
    const handleExportToExcel = () => {
        if (!hasData) return;

        const worksheetData = [];
        const merges = [];

        // --- Main Title ---
        const mainTitle = `CUG Report`;
        worksheetData.push([mainTitle]);
        merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } });
        worksheetData.push([]);

        // --- Section Title ---
        const sectionStart = worksheetData.length;
        worksheetData.push(["CUG Details"]);
        merges.push({ s: { r: sectionStart, c: 0 }, e: { r: sectionStart, c: 8 } });

        // --- Headers ---
        const headers = [
            "S.No",
            "Division",
            "Brand",
            "Business Unit",
            "Designation",
            "Status",
            "Mobile No",
            "Employee ID",
            "Employee Name"
        ];
        worksheetData.push(headers);

        // --- Data ---
        data.forEach((r, i) => {
            worksheetData.push([
                i + 1,
                r.Divsion?.trim() || "-",
                r.BrandName || "-",
                r.BUnit || "-",
                r.Designation || "-",
                r.Status || "-",
                r.Mobile || "-",
                r.EmployeeID || "-",
                r.Name || "-"
            ]);
        });

        // --- Total Row ---
        const totalRowIndex = worksheetData.length;
        worksheetData.push(["Total Records", "", "", "", "", "", "", "", data.length]);
        merges.push({ s: { r: totalRowIndex, c: 0 }, e: { r: totalRowIndex, c: 7 } });

        worksheetData.push([], []);

        // --- Footer ---
        const footerRow = worksheetData.length;
        worksheetData.push([]);
        worksheetData.push([]);
        worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
        worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);

        merges.push({ s: { r: footerRow + 2, c: 0 }, e: { r: footerRow + 2, c: 3 } });
        merges.push({ s: { r: footerRow + 3, c: 0 }, e: { r: footerRow + 3, c: 3 } });

        // --- Convert to Sheet ---
        const ws = XLSX.utils.aoa_to_sheet(worksheetData);
        ws["!merges"] = merges;

        ws["!cols"] = headers.map(() => ({ wch: 25 }));

        // --- Apply Styles ---
        const range = XLSX.utils.decode_range(ws["!ref"]);

        for (let R = range.s.r; R <= range.e.r; R++) {
            for (let C = range.s.c; C <= range.e.c; C++) {
                const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
                if (!ws[cellAddr]) continue;
                let style = ws[cellAddr].s || {};

                style.alignment = { vertical: "center", horizontal: "center", wrapText: true };

                style.border = {
                    top: { style: "thin", color: { rgb: "000000" } },
                    bottom: { style: "thin", color: { rgb: "000000" } },
                    left: { style: "thin", color: { rgb: "000000" } },
                    right: { style: "thin", color: { rgb: "000000" } }
                };

                // Main Title
                if (R === 0) {
                    style.font = { bold: true, sz: 16 };
                }

                // Section Title (Blue)
                if (ws[cellAddr].v === "CUG Details") {
                    style.font = { bold: true, sz: 12 };
                    style.fill = { fgColor: { rgb: "BDD7EE" } };
                }

                // Header Row (Gray)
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
                        alignment: { horizontal: "left" },
                        font: { italic: true },
                        border: {}
                    };
                }

                // Left align text columns
                if ([1, 2, 3, 4, 5, 6, 7, 8].includes(C)) {
                    style.alignment.horizontal = "left";
                }

                ws[cellAddr].s = style;
            }
        }

        // --- Export ---
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "CUG Report");

        const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });

        saveAs(new Blob([excelBuffer]), `CUG_Report.xlsx`);
    };

    //  PDF Export
    const exportToPDF = () => {
        if (!hasData) return;

        const doc = new jsPDF({ orientation: "landscape" });

        // ✅ Title
        doc.setFontSize(16);
        doc.setTextColor(0, 0, 0);
        doc.text("CUG Report", 14, 15);

        // ✅ Table
        autoTable(doc, {
            startY: 25,

            head: [[
                "S.No",
                "Division",
                "Brand",
                "Business Unit",
                "Designation",
                "Status",
                "Mobile No",
                "Employee ID",
                "Employee Name"
            ]],

            body: data.map((r, i) => [
                i + 1,
                r.Divsion?.trim() || "-",
                r.BrandName || "-",
                r.BUnit || "-",
                r.Designation || "-",
                r.Status || "-",
                r.Mobile || "-",
                r.EmployeeID || "-",
                r.Name || "-"
            ]),

            styles: {
                fontSize: 9,
                cellPadding: 3,
                halign: "left",
                valign: "middle",
                textColor: [0, 0, 0],          // ✅ all text black
                lineColor: [0, 0, 0],          // ✅ border color
                lineWidth: 0.2                 // ✅ full borders
            },

            headStyles: {
                fillColor: [189, 215, 238],   // ✅ light blue
                textColor: [0, 0, 0],         // ✅ black text (better for light bg)
                fontStyle: "bold",
                halign: "center",
                lineWidth: 0.2
            },

            bodyStyles: {
                lineWidth: 0.2                 // ✅ ensure row borders
            },

            didDrawPage: function (dataTable) {
                const pageCount = doc.internal.getNumberOfPages();
                const pageSize = doc.internal.pageSize;

                const pageHeight = pageSize.height || pageSize.getHeight();

                // ✅ Footer (last page only)
                if (doc.internal.getCurrentPageInfo().pageNumber === pageCount) {
                    doc.setFontSize(9);
                    doc.setTextColor(0, 0, 0);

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
                }

                // ✅ Page number (all pages)
                doc.setFontSize(9);
                doc.text(
                    `Page ${doc.internal.getCurrentPageInfo().pageNumber} of ${pageCount}`,
                    pageSize.width - 50,
                    pageHeight - 5
                );
            },

            margin: { left: 10, right: 10 }
        });

        // ✅ Save
        doc.save(`CUG_Report.pdf`);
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
                    top: 0,
                    zIndex: 100,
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
                        }}
                    >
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
                        <div style={{ display: "flex", flexDirection: "column" }}>

                            {/* Main Title */}
                            <div
                                style={{
                                    color: "#fff",
                                    fontWeight: 700,
                                    fontSize: 17,
                                    letterSpacing: "-0.3px"
                                }}
                            >
                                CUG Report
                            </div>

                            {/* Small breadcrumb BELOW */}
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: 6,
                                    fontSize: 10,                      // ✅ smaller text
                                    color: "rgba(255,255,255,0.6)"
                                }}
                            >
                                <Link
                                    to="/main"
                                    style={{ color: "rgba(255,255,255,0.5)", textDecoration: "none" }}
                                    onMouseEnter={(e) => (e.target.style.color = "#fff")}
                                    onMouseLeave={(e) => (e.target.style.color = "rgba(255,255,255,0.5)")}
                                >
                                    Home
                                </Link>

                                <span style={{ color: "rgba(255,255,255,0.3)" }}>›</span>

                                <span style={{ fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>
                                    CUG Report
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
                                    fontSize: 10, marginTop: 1
                                }}>
                                {userInfo.empId} · {userInfo.username}
                            </div>
                        </div>
                        {/*  Excel Button */}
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
                                fontSize: 12, cursor: hasData ? "pointer" : "not-allowed"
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
                        {/*  PDF Button */}
                        <button
                            onClick={exportToPDF}
                            disabled={!hasData}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 6,
                                padding: "8px 16px",
                                borderRadius: 9,
                                border: "none",
                                background: hasData ? "#dc2626" : "rgba(255,255,255,0.1)",
                                color: hasData ? "#fff" : "rgba(255,255,255,0.35)",
                                fontWeight: 700,
                                fontSize: 12,
                                cursor: hasData ? "pointer" : "not-allowed"
                            }}
                            onMouseEnter={(e) => {
                                if (hasData) e.currentTarget.style.background = "#b91c1c";
                            }}
                            onMouseLeave={(e) => {
                                if (hasData) e.currentTarget.style.background = "#dc2626";
                            }}>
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
                            Download PDF
                        </button>
                    </div>
                </div>


                {/* Filter Options + Load Button */}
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
                        <div style={{ minWidth: 180 }}>
                            <label style={labelStyle}>
                                <span style={dotStyle("#4f46e5")} />
                                Division
                                <span style={{ color: "#ef4444", marginLeft: 2 }}>*</span>
                            </label>

                            <select
                                value={division}
                                onChange={(e) => setDivision(e.target.value)}
                                style={{
                                    ...selectStyle,
                                    height: 38
                                }}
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

                    </div>

                    {/* RIGHT SIDE (LOAD BUTTON) */}
                    <div style={{ display: "flex", alignItems: "flex-end" }}>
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
                                transition: "all 0.2s",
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
                                            animation: "njr-spin 0.7s linear infinite",
                                            display: "inline-block"
                                        }}
                                    />
                                    Loading...
                                </>
                            ) : (
                                <>
                                    <svg
                                        width="14"
                                        height="14"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2.5"
                                    >
                                        <circle cx="11" cy="11" r="8" />
                                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                                    </svg>
                                    Load Report
                                </>
                            )}
                        </button>
                    </div>

                </div>
            </div>

            {/* ── Page body ── */}
            <div style={{ padding: "24px 28px 40px" }}>

                {/* ── Filter card — overflow:visible so dropdowns escape the card ── */}
                <div>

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
                                            "Status",
                                            "Mobile No ",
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
                                            <td style={{
                                                padding: "11px 16px",
                                                color: "#4b5563",
                                                textAlign: "center"
                                            }}>
                                                {row.Status || "-"} {/* Status */}
                                            </td>

                                            <td style={{
                                                padding: "11px 16px",
                                                color: "#4b5563"
                                            }}>
                                                {row.Mobile || "-"} {/* Mobile */}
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
                                background: "#fafafa", display: "flex",
                                alignItems: "center", justifyContent: "space-between"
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
                                    }}
                                >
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
                                    }} />
                                Report loaded successfully
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default CUGReport;