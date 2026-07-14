// src/pages/Report_pages/BD_summaryReport/BD_summaryReportpage.jsx

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from "react-router-dom";
import * as XLSX from "xlsx-js-style";
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { jwtDecode } from 'jwt-decode';

// --- Helper Components & Functions ---
const Loader = ({ message = "Loading..." }) => (
    <div className="d-flex justify-content-center align-items-center p-4">
        <div className="spinner-border text-primary me-3" role="status">
            <span className="visually-hidden">{message}</span>
        </div>
        <span>{message}</span>
    </div>
);

// Merging logic for the DETAILED table
const processDetailedDataForMerging = (data) => {
    if (!data || data.length === 0) return [];

    const processed = data.map(item => ({
        ...item,
        businessUnitSpan: 1, departmentSpan: 1, categorySpan: 1, subCategorySpan: 1
    }));

    for (let i = processed.length - 2; i >= 0; i--) {
        const [current, next] = [processed[i], processed[i + 1]];
        if (current.BusinessUnit === next.BusinessUnit) {
            current.businessUnitSpan += next.businessUnitSpan; next.businessUnitSpan = 0;
            if (current.Department === next.Department) {
                current.departmentSpan += next.departmentSpan; next.departmentSpan = 0;
                if (current.Category === next.Category) {
                    current.categorySpan += next.categorySpan; next.categorySpan = 0;
                    if (current.SubCategory === next.SubCategory) {
                        current.subCategorySpan += next.subCategorySpan; next.subCategorySpan = 0;
                    }
                }
            }
        }
    }
    return processed;
};

// Merging logic for the SUMMARY table
const processSummaryDataForMerging = (data) => {
    if (!data || data.length === 0) return [];

    const processed = data.map(item => ({ ...item, businessUnitSpan: 1 }));

    for (let i = processed.length - 2; i >= 0; i--) {
        const [current, next] = [processed[i], processed[i + 1]];
        if (current.BusinessUnit === next.BusinessUnit) {
            current.businessUnitSpan += next.businessUnitSpan; next.businessUnitSpan = 0;
        }
    }
    return processed;
};


// --- Main Component ---
const BDSummaryReportPage = () => {
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });
    const [currentTime, setCurrentTime] = useState(new Date());

    // State for each table's data
    const [summaryData, setSummaryData] = useState([]);
    const [detailedData, setDetailedData] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                setUserInfo({ empId: jwtDecode(token).empId || 'N/A', username: jwtDecode(token).name || 'User' });
            } catch (error) { console.error("Failed to decode JWT:", error); }
        }
    }, []);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const { businessUnits, designations } = location.state || {};
        if (Array.isArray(businessUnits) && businessUnits.length > 0 && Array.isArray(designations) && designations.length > 0) {
            fetchReportData(businessUnits.join(','), designations.join(','));
        } else {
            setIsLoading(false);
        }
    }, [location.state]);

    const fetchReportData = async (buString, desigString) => {
        setIsLoading(true);
        setError(null);
        setSummaryData([]);
        setDetailedData([]);

        const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const token = localStorage.getItem('authToken');

        // Define API endpoints
        const summaryUrl = `${VITE_API_BASE_URL}/BDsummary/BDsummaryreport`;
        const detailsUrl = `${VITE_API_BASE_URL}/BDsummary/BDsummaryreportdetails`;

        const requestBody = {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ Bussinessunit: buString, Designation: desigString })
        };

        try {
            // Fetch both endpoints in parallel for better performance
            const [summaryResponse, detailsResponse] = await Promise.all([
                fetch(summaryUrl, requestBody),
                fetch(detailsUrl, requestBody)
            ]);

            if (!summaryResponse.ok || !detailsResponse.ok) {
                throw new Error('One or more API requests failed.');
            }

            const [summaryResult, detailsResult] = await Promise.all([
                summaryResponse.json(),
                detailsResponse.json()
            ]);

            // Process and set summary data
            if (summaryResult.success && Array.isArray(summaryResult.content)) {
                setSummaryData(summaryResult.content.map(item => ({
                    ...item,
                    Plan: parseInt(item.TotalPlan, 10) || 0,
                    Actual: parseInt(item.Actual, 10) || 0,
                    Matched: parseInt(item.Matched, 10) || 0,
                    Vacancy: parseInt(item.Vacancy, 10) || 0,
                    Excess: parseInt(item.Excess, 10) || 0,
                })));
            } else {
                throw new Error(summaryResult.message || 'Failed to fetch summary data.');
            }

            // Process and set detailed data
            if (detailsResult.success && Array.isArray(detailsResult.content)) {
                setDetailedData(detailsResult.content.map(item => ({
                    ...item,
                    Category: item.Category || 'N/A',
                    SubCategory: item.SubCategory || 'N/A',
                    Plan: parseInt(item.TotalPlan, 10) || 0,
                    Actual: parseInt(item.Actual, 10) || 0,
                    Matched: parseInt(item.Matched, 10) || 0,
                    Vacancy: parseInt(item.Vacancy, 10) || 0,
                    Excess: parseInt(item.Excess, 10) || 0,
                })));
            } else {
                throw new Error(detailsResult.message || 'Failed to fetch detailed data.');
            }

        } catch (err) {
            console.error("API Fetch Error:", err);
            setError(err.message || "An unknown error occurred while fetching data.");
        } finally {
            setIsLoading(false);
        }
    };

    // --- Data Processing for Rendering ---
    const detailedTableDataForRender = useMemo(() => processDetailedDataForMerging(detailedData), [detailedData]);
    const summaryTableDataForRender = useMemo(() => processSummaryDataForMerging(summaryData), [summaryData]);

    // Grand Totals are calculated from the detailed data to ensure accuracy
    const grandTotals = useMemo(() => {
        return detailedData.reduce((totals, row) => {
            totals.Plan += row.Plan || 0;
            totals.Actual += row.Actual || 0;
            totals.Matched += row.Matched || 0;
            totals.Vacancy += row.Vacancy || 0;
            totals.Excess += row.Excess || 0;
            return totals;
        }, { Plan: 0, Actual: 0, Matched: 0, Vacancy: 0, Excess: 0 });
    }, [detailedData]);

    const hasData = detailedData && detailedData.length > 0;

    // --- Export Functions ---

const handleExportToExcel = () => {
    if (!hasData) return;

    const worksheetData = [];
    const merges = [];
    let currentRowIndex = 0; // Use a dynamic counter for rows

    // --- 0. Report Title Section ---
    const reportTitle = `Brand-wise Designation-wise Summary Report`;
    const reportTitleRow = currentRowIndex;
    worksheetData.push([reportTitle]);
    merges.push({ s: { r: reportTitleRow, c: 0 }, e: { r: reportTitleRow, c: 9 } }); // Merge across the widest table
    currentRowIndex++;
    worksheetData.push([]); // Spacer
    currentRowIndex++;

    // --- 1. Summary Table Section ---
    const summaryTitleRow = currentRowIndex;
    worksheetData.push(["Summary Report"]);
    merges.push({ s: { r: summaryTitleRow, c: 0 }, e: { r: summaryTitleRow, c: 6 } }); // Merge across summary table width
    currentRowIndex++;
    worksheetData.push([]); // Spacer
    currentRowIndex++;

    const summaryHeaders = ["Business Unit", "Designation", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
    const summaryHeaderRow = currentRowIndex;
    worksheetData.push(summaryHeaders);
    currentRowIndex++;

    const summaryDataStartRow = currentRowIndex;
    summaryTableDataForRender.forEach((row) => {
        const excelRow = [row.BusinessUnit, row.Designation, row.Plan, row.Actual, row.Matched, row.Vacancy, row.Excess];
        if (row.businessUnitSpan === 0) excelRow[0] = "";

        if (row.businessUnitSpan > 1) {
            merges.push({ s: { r: currentRowIndex, c: 0 }, e: { r: currentRowIndex + row.businessUnitSpan - 1, c: 0 } });
        }
        worksheetData.push(excelRow);
        currentRowIndex++;
    });

    // --- Summary Total Row ---
    const summaryTotalRowIndex = currentRowIndex;
    worksheetData.push([
        "Total", "",
        grandTotals.Plan, grandTotals.Actual, grandTotals.Matched, grandTotals.Vacancy, grandTotals.Excess
    ]);
    merges.push({ s: { r: summaryTotalRowIndex, c: 0 }, e: { r: summaryTotalRowIndex, c: 1 } });
    currentRowIndex++;
    
    // Add spacers before the next table
    worksheetData.push([]); currentRowIndex++;
    worksheetData.push([]); currentRowIndex++;

    // --- 2. Detailed Table Section ---
    const detailTitleRow = currentRowIndex;
    worksheetData.push(["Detailed Report"]);
    merges.push({ s: { r: detailTitleRow, c: 0 }, e: { r: detailTitleRow, c: 9 } }); // Merge across detailed table width
    currentRowIndex++;
    worksheetData.push([]); // Spacer
    currentRowIndex++;

    const detailHeaders = ["Business Unit", "Department", "Category", "Sub-Category", "Designation", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
    const detailHeaderRow = currentRowIndex;
    worksheetData.push(detailHeaders);
    currentRowIndex++;

    const detailDataStartRow = currentRowIndex;
    detailedTableDataForRender.forEach((row) => {
        const excelRow = [row.BusinessUnit, row.Department, row.Category, row.SubCategory, row.Designation, row.Plan, row.Actual, row.Matched, row.Vacancy, row.Excess];

        if (row.businessUnitSpan === 0) excelRow[0] = "";
        if (row.departmentSpan === 0) excelRow[1] = "";
        if (row.categorySpan === 0) excelRow[2] = "";
        if (row.subCategorySpan === 0) excelRow[3] = "";

        if (row.businessUnitSpan > 1) merges.push({ s: { r: currentRowIndex, c: 0 }, e: { r: currentRowIndex + row.businessUnitSpan - 1, c: 0 } });
        if (row.departmentSpan > 1) merges.push({ s: { r: currentRowIndex, c: 1 }, e: { r: currentRowIndex + row.departmentSpan - 1, c: 1 } });
        if (row.categorySpan > 1) merges.push({ s: { r: currentRowIndex, c: 2 }, e: { r: currentRowIndex + row.categorySpan - 1, c: 2 } });
        if (row.subCategorySpan > 1) merges.push({ s: { r: currentRowIndex, c: 3 }, e: { r: currentRowIndex + row.subCategorySpan - 1, c: 3 } });

        worksheetData.push(excelRow);
        currentRowIndex++;
    });

    // --- 3. Grand Total and Footer Section ---
    const totalRowIndex = currentRowIndex;
    worksheetData.push(["Grand Total", "", "", "", "", grandTotals.Plan, grandTotals.Actual, grandTotals.Matched, grandTotals.Vacancy, grandTotals.Excess]);
    merges.push({ s: { r: totalRowIndex, c: 0 }, e: { r: totalRowIndex, c: 4 } });
    currentRowIndex++;

    worksheetData.push([]); currentRowIndex++;
    const footerRow = currentRowIndex;
    worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
    worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);
    merges.push({ s: { r: footerRow, c: 0 }, e: { r: footerRow, c: 4 } });
    merges.push({ s: { r: footerRow + 1, c: 0 }, e: { r: footerRow + 1, c: 4 } });

    // --- 4. Final Sheet Creation and Styling ---
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    ws["!merges"] = merges;
    ws["!cols"] = Array(10).fill({ wch: 25 });

    const range = XLSX.utils.decode_range(ws["!ref"]);
    for (let R = range.s.r; R <= range.e.r; R++) {
        for (let C = range.s.c; C <= range.e.c; C++) {
            const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
            if (!ws[cellAddr]) continue;

            let style = { alignment: { vertical: "center", horizontal: "center" }, border: { top: { style: "thin" }, bottom: { style: "thin" }, left: { style: "thin" }, right: { style: "thin" } } };

            if (R === reportTitleRow) {
                style.font = { bold: true, sz: 18 };
                style.alignment = { vertical: "center", horizontal: "center" };
                style.border = {};
            } else if (R === summaryTitleRow || R === detailTitleRow) {
                style.font = { bold: true, sz: 14 };
                style.border = {};
                style.alignment = { vertical: "center", horizontal: "left" };
            } else if (R === summaryHeaderRow || R === detailHeaderRow) {
                style.font = { bold: true };
                style.fill = { fgColor: { rgb: "D9D9D9" } };
            } else if (R === summaryTotalRowIndex || R === totalRowIndex) {
                style.font = { bold: true };
                style.fill = { fgColor: { rgb: "D9D9D9" } };
            } else if (R >= footerRow) {
                style.alignment = { vertical: "center", horizontal: "left" };
                style.font = { italic: true };
                style.border = {};
            } else {
                if (R >= summaryDataStartRow && R < summaryTotalRowIndex && C === summaryHeaders.indexOf("Designation")) {
                    style.alignment.horizontal = "left";
                }
                if (R >= detailDataStartRow && R < totalRowIndex && C === detailHeaders.indexOf("Designation")) {
                    style.alignment.horizontal = "left";
                }
            }
            ws[cellAddr].s = style;
        }
    }

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "BD Summary Report");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([excelBuffer]), `BD_Summary_Report.xlsx`);
};

    const exportToPDF = () => {
        // PDF will export the detailed table
        if (!hasData) return;
        const fileName = prompt('Enter file name for PDF:', `BD_Detailed_Report`);
        if (!fileName) return;

        const doc = new jsPDF({ orientation: 'landscape' });
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        doc.text("Brand-wise Designation-wise Detailed Report", doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });

        autoTable(doc, {
            html: '#details-table', // Target the details table
            startY: 22,
            theme: 'grid',
            headStyles: { fillColor: [211, 211, 211], textColor: [0, 0, 0], fontStyle: 'bold' },
            footStyles: { fillColor: [211, 211, 211], textColor: [0, 0, 0], fontStyle: 'bold' },
            styles: { fontSize: 7, cellPadding: 2, valign: 'middle' },
            didDrawCell: (data) => {
                if (data.cell.raw.nodeName === 'TD' && data.cell.raw.rowSpan > 1) {
                    data.cell.styles.valign = 'middle';
                }
            }
        });

        const pageCount = doc.internal.getNumberOfPages();
        const pageWidth = doc.internal.pageSize.getWidth();
        const pageHeight = doc.internal.pageSize.getHeight();

        for (let i = 1; i <= pageCount; i++) {
            doc.setPage(i);
            doc.setFontSize(9);
            doc.setFont('helvetica', 'normal');
            doc.text(`Generated by: ${userInfo.username} (${userInfo.empId})`, 14, pageHeight - 10);
            doc.text(currentTime.toLocaleString(), pageWidth / 2, pageHeight - 10, { align: 'center' });
            doc.text(`Page ${i} of ${pageCount}`, pageWidth - 14, pageHeight - 10, { align: 'right' });
        }
        doc.save(`${fileName}.pdf`);
    };

    return (
        <div className="container-fluid p-1">
            <div className="sticky-page-header">
                <div className="sticky-page-header-content">
                    <div className="d-flex align-items-center justify-content-between gap-2">
                        <h3 className="fw-bold mb-0">Single Brand Designation Summary</h3>
                        <div className="text-muted fw-semibold text-end">
                            <div>{currentTime.toLocaleString()}</div>
                            <div>{userInfo.empId} - {userInfo.username}</div>
                        </div>
                    </div>
                    <nav aria-label="breadcrumb" className="mt-2">
                        <div className="d-flex justify-content-between align-items-center">
                            <ol className="breadcrumb mb-0">
                                <li className="breadcrumb-item"><Link to="/main">Home</Link></li>
                                <li className="breadcrumb-item active" aria-current="page">Single Brand Designation Summary</li>
                            </ol>
                            <div className="ms-3">
                                <button className="btn btn-sm btn-outline-success me-2" onClick={handleExportToExcel} disabled={!hasData}>Download Excel</button>
                                <button className="btn btn-sm btn-outline-danger" onClick={exportToPDF} disabled={!hasData}>Download PDF</button>
                            </div>
                        </div>
                    </nav>
                </div>
            </div>

            {isLoading ? (
                <Loader />
            ) : error ? (
                <div className="alert alert-danger">{error}</div>
            // ) : !hasData ? (
            //     <div className="card"><div className="card-body text-center">No data found for the selected criteria.</div></div>
            ) : (
                <>
                    {/* --- SUMMARY TABLE --- */}
                    <div className="card mb-4">
                        <div className="card-header"><h5 className="card-title mb-0">Summary Report</h5></div>
                        <div className="card-body">
                            <div className="table-responsive" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                                <table id="summary-table" className="table table-bordered table-sm">
                                    <thead className="table-light text-center">
                                        <tr>
                                            <th>Business Unit</th><th>Designation</th><th>Plan</th><th>Actual</th><th>Matched</th><th>Vacancy</th><th>Excess</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {summaryTableDataForRender.map((row, index) => (
                                            <tr key={`summary-${index}`}>
                                                {row.businessUnitSpan > 0 && (<td rowSpan={row.businessUnitSpan} className="text-start align-middle">{row.BusinessUnit}</td>)}
                                                <td className="text-start ps-2">{row.Designation}</td>
                                                <td className="text-center">{row.Plan}</td>
                                                <td className="text-center">{row.Actual}</td>
                                                <td className="text-center">{row.Matched}</td>
                                                <td className="text-center">{row.Vacancy}</td>
                                                <td className="text-center">{row.Excess}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="2">Grand Total</td>
                                            <td>{grandTotals.Plan}</td><td>{grandTotals.Actual}</td><td>{grandTotals.Matched}</td><td>{grandTotals.Vacancy}</td><td>{grandTotals.Excess}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>

                    {/* --- DETAILS TABLE --- */}
                    <div className="card">
                        <div className="card-header"><h5 className="card-title mb-0">Detailed Report</h5></div>
                        <div className="card-body">
                            <div className="table-responsive">
                                <table id="details-table" className="table table-bordered table-sm">
                                    <thead className="table-light text-center">
                                        <tr>
                                            <th>Business Unit</th><th>Department</th><th>Category</th><th>Sub-Category</th><th>Designation</th><th>Plan</th><th>Actual</th><th>Matched</th><th>Vacancy</th><th>Excess</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {detailedTableDataForRender.map((row, index) => (
                                            <tr key={`detail-${index}`}>
                                                {row.businessUnitSpan > 0 && (<td rowSpan={row.businessUnitSpan} className="text-start align-middle">{row.BusinessUnit}</td>)}
                                                {row.departmentSpan > 0 && (<td rowSpan={row.departmentSpan} className="text-start align-middle">{row.Department}</td>)}
                                                {row.categorySpan > 0 && (<td rowSpan={row.categorySpan} className="text-start align-middle">{row.Category}</td>)}
                                                {row.subCategorySpan > 0 && (<td rowSpan={row.subCategorySpan} className="text-start align-middle ps-2">{row.SubCategory}</td>)}
                                                <td className="text-start ps-2">{row.Designation}</td>
                                                <td className="text-center">{row.Plan}</td><td className="text-center">{row.Actual}</td><td className="text-center">{row.Matched}</td><td className="text-center">{row.Vacancy}</td><td className="text-center">{row.Excess}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="5">Grand Total</td>
                                            <td>{grandTotals.Plan}</td><td>{grandTotals.Actual}</td><td>{grandTotals.Matched}</td><td>{grandTotals.Vacancy}</td><td>{grandTotals.Excess}</td>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default BDSummaryReportPage;