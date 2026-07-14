
import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from "react-router-dom";
import axios from 'axios';
import * as XLSX from "xlsx-js-style";
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { jwtDecode } from 'jwt-decode';

// --- Helper Components & Functions ---

// Axios client helper to automatically include the auth token
const createApiClient = () => {
    const token = localStorage.getItem('authToken');
    const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
    return axios.create({
        baseURL: VITE_API_BASE_URL,
        headers: { Authorization: `Bearer ${token}` }
    });
};

const Loader = ({ message = "Loading Report Data..." }) => (
    <div className="d-flex justify-content-center align-items-center p-4">
        <div className="spinner-border text-primary me-3" role="status">
            <span className="visually-hidden">{message}</span>
        </div>
        <span>{message}</span>
    </div>
);

const processHierarchicalData = (reportData) => {
    if (!reportData || reportData.length === 0) {
        return {
            processedRows: [],
            grandTotals: { Plan: 0, Actual: 0, Matched: 0, Vacancy: 0, Excess: 0 }
        };
    }

    const dataInBackendOrder = [...reportData];

    const grandTotals = dataInBackendOrder.reduce((acc, row) => {
        acc.Plan += parseInt(row.TotalPlan, 10) || 0;
        acc.Actual += parseInt(row.Actual, 10) || 0;
        acc.Matched += parseInt(row.Matched, 10) || 0;
        acc.Vacancy += parseInt(row.Vacancy, 10) || 0;
        acc.Excess += parseInt(row.Excess, 10) || 0;
        return acc;
    }, { Plan: 0, Actual: 0, Matched: 0, Vacancy: 0, Excess: 0 });

    const processedRows = dataInBackendOrder.map(item => {
        const empIds = item.EmployeeIDs ? item.EmployeeIDs.toString().split(",").filter(Boolean).map(s => s.trim()) : [];
        const empNames = item.EmployeeNames ? item.EmployeeNames.toString().split(",").filter(Boolean).map(s => s.trim()) : [];

        const subTexts = item.SubTexts ? item.SubTexts.toString().split(",").filter(Boolean).map(s => s.trim()) : [];

        const trCount = Math.max(1, empIds.length, empNames.length, subTexts.length);

        return {
            ...item,
            trCount,
            empIds: empIds,
            empNames: empNames,
            subTexts: subTexts,
            spans: { BusinessUnit: trCount }
        };
    });

    for (let i = processedRows.length - 2; i >= 0; i--) {
        const current = processedRows[i];
        const next = processedRows[i + 1];
        if (current.BusinessUnit === next.BusinessUnit) {
            current.spans.BusinessUnit += next.spans.BusinessUnit;
            next.spans.BusinessUnit = 0;
        }
    }
    return { processedRows, grandTotals };
};

// --- Main Component ---
const BusinessUnitExcessReport = () => { // Renamed component
    const location = useLocation();
    const [displayTitle, setDisplayTitle] = useState('');
    const [reportData, setReportData] = useState(null);

    const [excessTotalData, setExcessTotalData] = useState(null); // Used for Business Unit Summary

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });
    const [currentTime, setCurrentTime] = useState(new Date());

    const [serverHost, setServerHost] = useState('');

    useEffect(() => {
        const fetchServerInfo = async () => {
            try {
                const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://173.0.0.145:3000/api';
                const res = await axios.get(`${apiBaseUrl}/auth/server-info`);
                setServerHost(res.data.dbHost || '');
            } catch (error) {
                console.error('Failed to get server info:', error);
            }
        };
        fetchServerInfo();
    }, []);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUserInfo({ empId: decoded.empId || 'N/A', username: decoded.name || 'User' });
            } catch (error) { console.error("Failed to decode JWT:", error); }
        }
    }, []);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const { businessUnits } = location.state || {}; // Only destructure businessUnits

        if (businessUnits && businessUnits.length > 0) {
            setDisplayTitle(businessUnits[0]);
            fetchReportData(businessUnits); // Pass only businessUnits
        } else {
            // setError("Business Units must be selected to generate a report. Please go back and select filters.");
            setIsLoading(false);
        }
    }, [location.state]); // Keep location.state as dependency if state object changes

    // fetchReportData now accepts only businessUnits and hits new endpoints
    const fetchReportData = async (businessUnits) => {
        setIsLoading(true);
        setError(null);
        const apiClient = createApiClient();

        const requestBody = {
            Bussinessunit: businessUnits, 
        };

        try {
            const [
                summaryRes,
                detailsRes
            ] = await Promise.all([
                apiClient.post('/bunit/Bunit_summary', requestBody), // New summary API endpoint
                apiClient.post('/bunit/BunitexcessReport', requestBody), // New excess report API endpoint
            ]);

            setExcessTotalData(summaryRes.data.data || summaryRes.data.content || []);
            setReportData(detailsRes.data.data || detailsRes.data.content || []);

        } catch (err) {
            console.error("API Fetch Error:", err);
            const errorMessage = err.response?.data?.message || err.message || "An unknown error occurred while fetching data.";
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const businessUnitSummary = useMemo(() => {
        if (!excessTotalData || excessTotalData.length === 0) return [];
        const summary = {};
        excessTotalData.forEach(item => {
            const key = `${item.BusinessUnit}|${item.BrandName}`; 
            if (!summary[key]) {
                summary[key] = {
                    BusinessUnit: item.BusinessUnit,
                    BrandName: item.BrandName,
                    TotalPlan: 0, Actual: 0, Matched: 0, Vacancy: 0, Excess: 0
                };
            }
            summary[key].TotalPlan += parseInt(item.TotalPlan, 10) || 0;
            summary[key].Actual += parseInt(item.Actual, 10) || 0;
            summary[key].Matched += parseInt(item.Matched, 10) || 0;
            summary[key].Vacancy += parseInt(item.Vacancy, 10) || 0;
            summary[key].Excess += parseInt(item.Excess, 10) || 0;
        });
        return Object.values(summary);
    }, [excessTotalData]);

    const { processedRows, grandTotals } = useMemo(() => processHierarchicalData(reportData), [reportData]);
    const hasData = reportData && reportData.length > 0;

    const handleExportToExcel = () => {
        if (!hasData) return;

        const worksheetData = [];
        const merges = [];

        // --- Main Title ---
        const mainReportTitle = `Business Unit Excess Report`; // Updated title
        worksheetData.push([mainReportTitle]);
        merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } }); // Assuming 12 columns for max width
        worksheetData.push([]);

        // --- BU Summary Table ---
        const buHeaders = ["Brand", "Business Unit", "Plan", "Actual", "Matched", "Vacancy", "Excess"]; // Keep full headers for Excel
        const buStartRow = worksheetData.length;
        worksheetData.push(["Business Unit Summary"]);
        merges.push({ s: { r: buStartRow, c: 0 }, e: { r: buStartRow, c: buHeaders.length - 1 } });
        worksheetData.push(buHeaders);

        businessUnitSummary.forEach(item => {
            worksheetData.push([
                item.BrandName,
                item.BusinessUnit,
                item.TotalPlan,
                item.Actual,
                item.Matched,
                item.Vacancy,
                item.Excess
            ]);
        });

        // BU Totals
        const buTotals = businessUnitSummary.reduce(
            (acc, i) => ({ p: acc.p + i.TotalPlan, a: acc.a + i.Actual, m: acc.m + i.Matched, v: acc.v + i.Vacancy, e: acc.e + i.Excess }),
            { p: 0, a: 0, m: 0, v: 0, e: 0 }
        );
        const buTotalRowIndex = worksheetData.length;
        worksheetData.push(["Total", "", buTotals.p, buTotals.a, buTotals.m, buTotals.v, buTotals.e]);
        merges.push({ s: { r: buTotalRowIndex, c: 0 }, e: { r: buTotalRowIndex, c: 1 } }); // Merge "Total" across Brand and BU columns
        worksheetData.push([], []);

        // --- Plan vs Actual Detail --- (Now "Bussiness unit Excess details")
        const detailHeaders = [
            "Business Unit", "Department", "Category", "Sub-Category",
            "Designation", "Plan","Matched","Excess", // Added Excess column
            "Employee ID", "Employee Name"
        ];
        let detailRowStart = worksheetData.length;
        worksheetData.push(["Bussiness unit Excess details"]); // Updated section title
        merges.push({ s: { r: detailRowStart, c: 0 }, e: { r: detailRowStart, c: detailHeaders.length - 1 } });
        worksheetData.push(detailHeaders);

        let detailDataRow = worksheetData.length;
        processedRows.forEach(row => {
            const ids = row.empIds;
            const names = row.empNames;
            const subTexts = row.subTexts;

            for (let i = 0; i < row.trCount; i++) {
                let subCategoryCellContent = row.SubCategory || "N/A";
                if (subTexts[i] && subTexts[i] !== '') {
                    subCategoryCellContent += ` / ${subTexts[i]}`;
                }

                worksheetData.push([
                    i === 0 ? row.BusinessUnit : "",
                    i === 0 ? row.Department : "",
                    i === 0 ? row.Category || "N/A" : "",
                    subCategoryCellContent, // Combined SubCategory and SubText
                    row.Designation,
                    i === 0 ? row.TotalPlan : "",
                    i === 0 ? row.Matched : "",
                    i === 0 ? row.Excess : "", // Excess data
                    ids[i] || "",
                    names[i] || ""
                ]);
            }

            if (row.trCount > 1) {
                // Merge all columns before 'Employee ID' and 'Employee Name'
                const colsToMerge = detailHeaders.length - 2; // -2 for Employee ID and Employee Name
                for (let col = 0; col < colsToMerge; col++) {
                    merges.push({ s: { r: detailDataRow, c: col }, e: { r: detailDataRow + row.trCount - 1, c: col } });
                }
            }
            detailDataRow += row.trCount;
        });

        // // --- Grand Total ---
        // const grandTotalRowIndex = worksheetData.length;
        // worksheetData.push(["Grand Total", "", "", "", "", grandTotals.Plan, grandTotals.Actual, grandTotals.Excess, "", ""]); // Grand Totals include Excess
        // merges.push({ s: { r: grandTotalRowIndex, c: 0 }, e: { r: grandTotalRowIndex, c: 4 } }); // Merge Grand Total label across first 5 columns
        // worksheetData.push([], []);

        // Removed excess tables from Excel export

        // --- Footer ---
        const footerRow = worksheetData.length;
        worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
        worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);
        merges.push({ s: { r: footerRow, c: 0 }, e: { r: footerRow, c: 2 } });
        merges.push({ s: { r: footerRow + 1, c: 0 }, e: { r: footerRow + 1, c: 2 } });

        // --- Convert to Sheet ---
        const ws = XLSX.utils.aoa_to_sheet(worksheetData);
        ws["!merges"] = merges;

        const maxCols = Math.max(...worksheetData.map(r => r.length));
        ws["!cols"] = Array(maxCols).fill({ wch: 25 });

        // --- Apply Styles ---
        const range = XLSX.utils.decode_range(ws["!ref"]);
        for (let R = range.s.r; R <= range.e.r; R++) {
            for (let C = range.s.c; C <= range.e.c; C++) {
                const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
                if (!ws[cellAddr]) continue;

                let style = {
                    alignment: { vertical: "center", horizontal: "center" },
                    border: {
                        top: { style: "thin" },
                        bottom: { style: "thin" },
                        left: { style: "thin" },
                        right: { style: "thin" }
                    }
                };

                // Main Title
                if (R === 0) style.font = { bold: true, sz: 16 };

                // Section Titles
                const sectionTitles = ["Business Unit Summary", "Bussiness unit Excess details"]; // Updated section titles
                if (sectionTitles.includes(ws[cellAddr].v)) {
                    style.font = { bold: true, sz: 12 };
                    style.fill = { fgColor: { rgb: "BDD7EE" } };
                }

                // Header Rows
                const allHeaders = [...buHeaders, ...detailHeaders]; // Combine all possible headers for styling
                if (allHeaders.includes(ws[cellAddr].v)) {
                    style.font = { bold: true };
                    style.fill = { fgColor: { rgb: "D9D9D9" } };
                }

                // Totals / Grand Total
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

                const designationColIndex = detailHeaders.indexOf("Designation");
                const subCategoryColIndex = detailHeaders.indexOf("Sub-Category");

                if (C === designationColIndex || C === subCategoryColIndex) {
                    style.alignment.horizontal = "left";
                }

                ws[cellAddr].s = style;
            }
        }

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Business Unit Excess Report"); // Updated sheet name
        const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), `Business_Unit_Excess_Report.xlsx`); // Updated file name
    };

  
    const exportToPDF = () => {
        if (!hasData) return;
        const fileName = prompt('Enter file name for PDF:', `Business_Unit_Excess_Report_${displayTitle}`); // Updated file name
        if (!fileName) return;

        const doc = new jsPDF({ orientation: 'landscape' });
        let lastY = 22;
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        const title = `Business Unit Excess Report for ${displayTitle}`; // Updated title
        doc.text(title, doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });

        const addTableToPdf = (tableTitle, tableHeaders, tableBodyData, colWidths = {}) => { // Removed didDrawCell as autoTable handles rowSpan directly
            if (!tableBodyData || tableBodyData.length === 0) return;

            if (lastY + 30 > doc.internal.pageSize.getHeight() - 30) { // Check for space before adding table title and table
                doc.addPage();
                lastY = 22;
            } else {
                lastY += 10; // Space between tables
            }

            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text(tableTitle, doc.internal.pageSize.getWidth() / 2, lastY, { align: 'center' });

            autoTable(doc, {
                startY: lastY + 5,
                head: [tableHeaders],
                body: tableBodyData,
                theme: 'grid',
                headStyles: {
                    fillColor: [199, 234, 216],
                    textColor: [0, 0, 0],
                    fontStyle: 'bold',
                    lineColor: [0, 0, 0],
                    lineWidth: 0.1,
                },
                footStyles: {
                    fillColor: [230, 230, 230],
                    textColor: [0, 0, 0],
                    fontStyle: 'bold',
                    lineColor: [0, 0, 0],
                    lineWidth: 0.2,
                },
                styles: {
                    fontSize: 7,
                    cellPadding: 2,
                    valign: 'middle',
                    lineWidth: 0.2,
                    lineColor: [0, 0, 0],
                    textColor: [0, 0, 0],
                },
                columnStyles: colWidths,
                // Removed didDrawCell as autoTable's cell object with rowSpan is now used
            });
            lastY = doc.lastAutoTable.finalY;
        };

        // --- Business Unit Summary Table for PDF ---
        // Headers here match the UI, which doesn't show "Brand" as a separate column anymore.
        const summaryHeaders = ["Business Unit", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
        const summaryBody = businessUnitSummary.map(item => [
            String(item.BusinessUnit || ''), String(item.TotalPlan || 0),
            String(item.Actual || 0), String(item.Matched || 0), String(item.Vacancy || 0), String(item.Excess || 0)
        ]);

        const buTotals = businessUnitSummary.reduce(
            (acc, i) => ({ p: acc.p + i.TotalPlan, a: acc.a + i.Actual, m: acc.m + i.Matched, v: acc.v + i.Vacancy, e: acc.e + i.Excess }),
            { p: 0, a: 0, m: 0, v: 0, e: 0 }
        );
        summaryBody.push([
            { content: "Total", colSpan: 1, styles: { fontStyle: 'bold', fillColor: [230, 230, 230], halign: 'center' } }, // Adjusted colSpan for 'Total'
            String(buTotals.p), String(buTotals.a), String(buTotals.m), String(buTotals.v), String(buTotals.e)
        ]);

        addTableToPdf(
            'Business Unit Summary',
            summaryHeaders,
            summaryBody,
            { 0: { halign: 'left' } } // Only BU is left-aligned, removed Brand
        );

        // --- Business unit Excess details Table for PDF ---
        const detailHeaders = [
            "Business Unit", "Department", "Category", "Sub-Category",
            "Designation", "Plan", "Actual", "Excess", // Added Excess column
            "Employee ID", "Employee Name"
        ];

        const detailBody = [];
        processedRows.forEach(row => {
            const empIds = row.empIds;
            const empNames = row.empNames;
            const subTexts = row.subTexts;

            for (let i = 0; i < row.trCount; i++) {
                let subCategoryContent = row.SubCategory || "N/A";
                if (subTexts[i] && subTexts[i] !== '') {
                    subCategoryContent += ` / ${subTexts[i]}`;
                }

                detailBody.push([
                    // Merged cells now use `rowSpan` property directly in the cell object
                    i === 0 ? { content: String(row.BusinessUnit || ''), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: String(row.Department || ''), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: String(row.Category || 'N/A'), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: subCategoryContent, rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: String(row.Designation || ''), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: String(row.TotalPlan || 0), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'center' } } : '',
                    i === 0 ? { content: String(row.Actual || 0), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'center' } } : '',
                    i === 0 ? { content: String(row.Excess || 0), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'center' } } : '', // Excess content
                    String(empIds[i] || ''),
                    String(empNames[i] || '')
                ]);
            }
        });

        // Grand Total row for details table
        detailBody.push([
            { content: "Grand Total", colSpan: 5, styles: { fontStyle: 'bold', fillColor: [230, 230, 230], halign: 'center' } },
            String(grandTotals.Plan),
            String(grandTotals.Actual),
            String(grandTotals.Excess), // Grand Total for Excess
            { content: "", colSpan: 2 } // Adjusted colSpan for remaining empty cells
        ]);

        addTableToPdf(
            'Bussiness unit Excess details', // Updated title
            detailHeaders,
            detailBody,
            {
                0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' },
                3: { halign: 'left' }, 4: { halign: 'left' }
            }
        );

        // Removed excess tables from PDF export

        // Footer for all PDF pages
        const pageCount = doc.internal.getNumberOfPages();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();
        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            const generatedByText = `Generated by: ${userInfo.username} (${userInfo.empId})`;
            doc.text(generatedByText, 14, pageHeight - 10);
            doc.text(new Date().toLocaleString(), pageWidth / 2, pageHeight - 10, { align: 'center' });
            const pageText = `${i} / ${pageCount}`;
            doc.text(pageText, pageWidth - 14, pageHeight - 10, { align: 'right' });
        }
        doc.save(`${fileName}.pdf`);
    };



    return (
        <div className="container-fluid p-1">
            <div className="sticky-page-header ">
                <div className="sticky-page-header-content">
                    <div className="d-flex align-items-center justify-content-between gap-2">
                        <h3 className="fw-bold mb-0">Business Unit Excess Report</h3> {/* Updated title */}
                        <div className="text-muted fw-semibold text-end">
                            <div>{currentTime.toLocaleString()}</div>
                            <div>{userInfo.empId} - {userInfo.username}</div>
                        </div>
                    </div>

                    <nav aria-label="breadcrumb" className="mt-2">
                        <div className="d-flex justify-content-between align-items-center">
                            <ol className="breadcrumb mb-0">
                                <li className="breadcrumb-item">
                                    <Link to="/main">Home</Link>
                                </li>
                                <li className="breadcrumb-item active" aria-current="page">
                                    Business Unit Excess Report {/* Updated breadcrumb */}
                                </li>
                                {serverHost && (
                                    <li className="breadcrumb-item text-dark" style={{ fontSize: '0.85rem' }}>
                                        Server: {serverHost}
                                    </li>
                                )}
                            </ol>
                            <div className="ms-3">
                                <button className="btn btn-sm btn-outline-success me-2" onClick={handleExportToExcel} disabled={!hasData}>
                                    Download Excel
                                </button>
                                <button className="btn btn-sm btn-outline-danger" onClick={exportToPDF} disabled={!hasData}>
                                    Download PDF
                                </button>
                            </div>
                        </div>
                    </nav>
                </div>
            </div>

            {isLoading ? <Loader /> : error ? <div className="alert alert-danger">{error}</div> : (
                <div className="card">
                    <div className="card-body">
                        <h5 className="mb-2 fw-bold">Business Unit Summary</h5>
                        <div className="table-responsive">
                            <table id="bu-summary-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center">
                                    <tr>
                                        {/* Removed Brand column header from UI display */}
                                        <th>Business Unit</th>
                                        <th>Plan</th>
                                        <th>Actual</th>
                                        <th>Matched</th>
                                        <th>Vacancy</th>
                                        <th>Excess</th>
                                    </tr>
                                </thead>
                                <tbody className="text-center align-middle">
                                    {businessUnitSummary.length > 0 ? businessUnitSummary.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="text-start">{item.BusinessUnit}</td> {/* Only BusinessUnit displayed */}
                                            <td>{item.TotalPlan}</td>
                                            <td>{item.Actual}</td>
                                            <td>{item.Matched}</td>
                                            <td>{item.Vacancy}</td>
                                            <td>{item.Excess}</td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="6">No summary data.</td></tr>
                                    )}
                                </tbody>
                                {businessUnitSummary.length > 0 && (<tfoot className="table-secondary fw-bold text-center">
                                    <tr>
                                        <td>Total</td> {/* Adjusted colspan for "Total" row */}
                                        <td>{businessUnitSummary.reduce((a, c) => a + c.TotalPlan, 0)}</td>
                                        <td>{businessUnitSummary.reduce((a, c) => a + c.Actual, 0)}</td>
                                        <td>{businessUnitSummary.reduce((a, c) => a + c.Matched, 0)}</td>
                                        <td>{businessUnitSummary.reduce((a, c) => a + c.Vacancy, 0)}</td>
                                        <td>{businessUnitSummary.reduce((a, c) => a + c.Excess, 0)}</td>
                                    </tr>
                                </tfoot>)}
                            </table>
                        </div>
                    </div>

                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Bussiness unit Excess details</h5> {/* Updated section title */}
                        <div className="table-responsive" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                            <table id="summary-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center" style={{ position: 'sticky', top: 0 }}>
                                    <tr>
                                        <th>Business Unit</th>
                                        <th>Department</th>
                                        <th>Category</th>
                                        <th>Sub-Category</th>
                                        <th>Designation</th>
                                        <th>Plan</th>
                                        <th>Matched</th>
                                        <th>Excess</th> {/* Added Excess column */}
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                    </tr>
                                </thead>
                                <tbody className="align-middle">
                                    {hasData ? processedRows.map((row, index) => {
                                        const empIds = row.empIds;
                                        const empNames = row.empNames;
                                        const subTexts = row.subTexts;

                                        return Array.from({ length: row.trCount }).map((_, empIndex) => (
                                            <tr key={`${index}-${empIndex}`}>
                                                {empIndex === 0 && row.spans.BusinessUnit > 0 && (
                                                    <td rowSpan={row.spans.BusinessUnit} className="text-start ps-2 align-middle">{row.BusinessUnit}</td>
                                                )}
                                                {empIndex === 0 && (
                                                    <>
                                                        <td rowSpan={row.trCount} className="text-start ps-2 align-middle">{row.Department}</td>
                                                        <td rowSpan={row.trCount} className="text-start ps-2 align-middle">{row.Category || 'N/A'}</td>
                                                        <td rowSpan={row.trCount} className="text-start ps-2 align-middle">
                                                            {row.SubCategory || 'N/A'}
                                                            {subTexts[empIndex] && subTexts[empIndex] !== '' && (
                                                                <span className="text-muted small d-block"> / {subTexts[empIndex]}</span>
                                                            )}
                                                        </td>
                                                        <td rowSpan={row.trCount} className="text-start ps-2 align-middle">{row.Designation}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.TotalPlan}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.Matched}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.Excess}</td> {/* Excess data */}
                                                    </>
                                                )}
                                                <td className="text-start">{empIds[empIndex] ? empIds[empIndex].trim() : ""}</td>
                                                <td className="text-start">{empNames[empIndex] ? empNames[empIndex].trim() : ""}</td>
                                            </tr>
                                        ));
                                    }) : (
                                        <tr><td colSpan="9">No details found.</td></tr>
                                    )}
                                </tbody>
                                {/* {hasData && (
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="5">Grand Total</td> 
                                            <td>{grandTotals.Plan}</td>
                                            <td>{grandTotals.Actual}</td>
                                            <td>{grandTotals.Excess}</td> 
                                            <td colSpan="2"></td> 
                                        </tr>
                                    </tfoot>
                                )} */}
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BusinessUnitExcessReport;