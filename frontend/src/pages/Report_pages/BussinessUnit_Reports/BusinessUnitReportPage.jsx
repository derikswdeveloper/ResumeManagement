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

        // MODIFIED: Ensure SubTexts are split into an array, aligning with empIds/empNames count
        const subTexts = item.SubTexts ? item.SubTexts.toString().split(",").filter(Boolean).map(s => s.trim()) : [];

        const trCount = Math.max(1, empIds.length, empNames.length, subTexts.length);

        return {
            ...item,
            trCount,
            empIds: empIds, // Add to row for easier access in rendering
            empNames: empNames, // Add to row for easier access in rendering
            subTexts: subTexts, // Add to row for easier access in rendering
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
const BusinessUnitReportPage = () => {
    const location = useLocation();
    const [displayTitle, setDisplayTitle] = useState('');
    const [reportData, setReportData] = useState(null);

    const [excessPlanData, setExcessPlanData] = useState(null);
    const [excessZeroPlanData, setExcessZeroPlanData] = useState(null);
    const [excessWithoutPlanData, setExcessWithoutPlanData] = useState(null);
    const [excessTotalData, setExcessTotalData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });
    const [currentTime, setCurrentTime] = useState(new Date());

    const [serverHost, setServerHost] = useState('');

    // 🟦 1️⃣ Fetch server info
    useEffect(() => {
        const fetchServerInfo = async () => {
            try {
                const apiBaseUrl = import.meta.env.VITE_API_BASE_URL;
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
        const { businessUnits, designations } = location.state || {};

        if (businessUnits && businessUnits.length > 0 && designations && designations.length > 0) {
            setDisplayTitle(businessUnits[0]); // Assuming display title is the first BU
            fetchReportData(businessUnits, designations);
        } else {
            // setError("Business Units and Designations must be selected to generate a report. Please go back and select filters.");
            setIsLoading(false);
        }
    }, [location.state]);

    // REWRITTEN: This function now uses POST method
    const fetchReportData = async (businessUnits, designations) => {
        setIsLoading(true);
        setError(null);
        const apiClient = createApiClient();

        const requestBody = {
            Bussinessunit: businessUnits,
            Designation: designations
        };

        try {
            const [
                summaryRes,
                detailsRes,
                excessPlanRes,
                zeroPlanRes,
                withoutPlanRes
            ] = await Promise.all([
                apiClient.post('/bunit/Bunitsummary', requestBody),
                apiClient.post('/bunit/Bunitdetails', requestBody),
                apiClient.post('/bunit/Bunitexcessplan', requestBody),
                apiClient.post('/bunit/BunitexcessZeroplan', requestBody),
                apiClient.post('/bunit/Bunitexcesswithoutplan', requestBody)
            ]);

            setExcessTotalData(summaryRes.data.data || summaryRes.data.content || []);
            setReportData(detailsRes.data.data || detailsRes.data.content || []);
            setExcessPlanData(excessPlanRes.data.data || excessPlanRes.data.content || []);
            setExcessZeroPlanData(zeroPlanRes.data.data || zeroPlanRes.data.content || []);
            setExcessWithoutPlanData(withoutPlanRes.data.data || withoutPlanRes.data.content || []);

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
        const mainReportTitle = `Business Unit Report`;
        worksheetData.push([mainReportTitle]);
        merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } });
        worksheetData.push([]);

        // --- BU Summary Table ---
        const buHeaders = ["Brand", "Business Unit", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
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
        merges.push({ s: { r: buTotalRowIndex, c: 0 }, e: { r: buTotalRowIndex, c: 1 } });
        worksheetData.push([], []);

        // --- Plan vs Actual Detail ---
        const detailHeaders = [
            "Business Unit", "Department", "Category", "Sub-Category",
            "Designation", "Plan", "Actual", "Employee ID", "Employee Name"
        ];
        let detailRowStart = worksheetData.length;
        worksheetData.push(["Plan vs Actual Detail"]);
        merges.push({ s: { r: detailRowStart, c: 0 }, e: { r: detailRowStart, c: detailHeaders.length - 1 } });
        worksheetData.push(detailHeaders);

        let detailDataRow = worksheetData.length;
        processedRows.forEach(row => {
            const ids = row.empIds; // Use pre-processed ids
            const names = row.empNames; // Use pre-processed names
            const subTexts = row.subTexts; // Use pre-processed subTexts

            for (let i = 0; i < row.trCount; i++) {
                // Determine the cell value for Sub-Category
                let subCategoryCellContent = row.SubCategory || "N/A";
                if (subTexts[i] && subTexts[i] !== '') {
                    subCategoryCellContent += ` / ${subTexts[i]}`; // Append individual subtext
                }

                worksheetData.push([
                    i === 0 ? row.BusinessUnit : "",
                    i === 0 ? row.Department : "",
                    i === 0 ? row.Category || "N/A" : "",
                    subCategoryCellContent, // Use the prepared content here
                    row.Designation,
                    i === 0 ? row.TotalPlan : "",
                    i === 0 ? row.Actual : "",
                    ids[i] || "",
                    names[i] || ""
                ]);
            }

            if (row.trCount > 1) {
                for (let col = 0; col <= 6; col++) { // Merge up to Actual column
                    merges.push({ s: { r: detailDataRow, c: col }, e: { r: detailDataRow + row.trCount - 1, c: col } });
                }
            }
            detailDataRow += row.trCount;
        });

        // --- Grand Total ---
        const grandTotalRowIndex = worksheetData.length;
        worksheetData.push(["Grand Total", "", "", "", "", grandTotals.Plan, grandTotals.Actual, "", ""]);
        merges.push({ s: { r: grandTotalRowIndex, c: 0 }, e: { r: grandTotalRowIndex, c: 4 } });
        worksheetData.push([], []);

        // --- Excess Tables ---
        const addSimpleTable = (title, headers, data) => {
            if (!data || data.length === 0) return;

            const startRow = worksheetData.length;
            worksheetData.push([title]);
            merges.push({ s: { r: startRow, c: 0 }, e: { r: startRow, c: headers.length - 1 } });
            worksheetData.push(headers);

            const firstColCountToMerge = 3; // Only merge first 3 columns
            let rowIndex = worksheetData.length;

            // Store merges dynamically for this table
            const currentTableMerges = [];

            data.forEach((row, i) => {
                worksheetData.push(Object.values(row));

                if (i > 0) {
                    for (let col = 0; col < firstColCountToMerge; col++) {
                        // Check if current row's value is same as previous row's value in the same column
                        if (worksheetData[rowIndex][col] === worksheetData[rowIndex - 1][col]) {
                            // Find an existing merge for this column that ends at the previous row
                            const existingMerge = currentTableMerges.find(m =>
                                m.s.c === col && m.e.c === col && m.e.r === rowIndex - 1
                            );
                            if (existingMerge) {
                                // Extend the existing merge
                                existingMerge.e.r = rowIndex;
                            } else {
                                // Start a new merge if it's the first consecutive duplicate
                                currentTableMerges.push({ s: { r: rowIndex - 1, c: col }, e: { r: rowIndex, c: col } });
                            }
                        }
                    }
                }
                rowIndex++;
            });
            // Add all collected merges for this table to the main merges array
            merges.push(...currentTableMerges);
            worksheetData.push([], []);
        };

        addSimpleTable(
            "Excess Plan",
            ["Business Unit", "Department", "Category", "Sub-Category", "Designation", "Employee ID", "Employee Name"],
            excessPlanData.map(i => [
                i.BusinessUnit, i.Department, i.Category, i.Subcategory, i.Designation, i.EmployeeID, i.Name
            ])
        );

        addSimpleTable(
            "Excess Zero Plan",
            ["Business Unit", "Department", "Category", "Sub-Category", "Designation", "Employee ID", "Employee Name"],
            excessZeroPlanData.map(i => [
                i.BusinessUnit, i.Department, i.Category, i.Subcategory, i.Designation, i.EmployeeID, i.Name
            ])
        );

        addSimpleTable(
            "Excess without Plan",
            ["Business Unit", "Department", "Category", "Sub-Category", "Designation", "Employee ID", "Employee Name"],
            excessWithoutPlanData.map(i => [
                i.BusinessUnit, i.Department, i.Category, i.subcategory, i.Designation, i.EmployeeID, i.Name
            ])
        );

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
                const sectionTitles = ["Business Unit Summary", "Plan vs Actual Detail", "Excess Plan", "Excess Zero Plan", "Excess without Plan"];
                if (sectionTitles.includes(ws[cellAddr].v)) {
                    style.font = { bold: true, sz: 12 };
                    style.fill = { fgColor: { rgb: "BDD7EE" } };
                }

                // Header Rows
                if (detailHeaders.includes(ws[cellAddr].v) || buHeaders.includes(ws[cellAddr].v) || ["Business Unit", "Department", "Designation", "Employee ID", "Employee Name"].includes(ws[cellAddr].v)) {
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
                        border: {} // No border for footer
                    };
                }

                // Left-align Designation and Sub-Category column
                // Find column index dynamically for flexible headers
                const designationColIndex = detailHeaders.indexOf("Designation");
                const subCategoryColIndex = detailHeaders.indexOf("Sub-Category");

                if (C === designationColIndex || C === subCategoryColIndex) {
                    style.alignment.horizontal = "left";
                }

                ws[cellAddr].s = style;
            }
        }

        // --- Workbook ---
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Business Unit Report");
        const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), `Business Unit Report.xlsx`);
    };


    const exportToPDF = () => {
        if (!hasData) return;
        const fileName = `Business_Unit_Report`;

        const doc = new jsPDF({ orientation: 'landscape' });
        let lastY = 22;
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        const title = `Business Unit Report for ${displayTitle}`;
        doc.text(title, doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });

        const addTableToPdf = (title, tableId, tableHeaders, tableData, colWidths = {}) => {
            if (!tableData || tableData.length === 0) return;

            if (lastY > doc.internal.pageSize.getHeight() - 60) {
                doc.addPage();
                lastY = 22;
            } else {
                lastY += 10;
            }

            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.setTextColor(0, 0, 0);
            doc.text(title, doc.internal.pageSize.getWidth() / 2, lastY, { align: 'center' });

            // FIX: Ensure only valid data is passed
            const body = tableData.map(row =>
                row.map(cell => {
                    // If this is a valid autoTable config cell (with content), keep as is
                    if (typeof cell === 'object' && cell !== null && 'content' in cell) {
                        return cell;
                    }
                    // Otherwise, ensure it's a string or number, not a plain object
                    if (typeof cell === 'object' && cell !== null) {
                        return '';
                    }
                    return cell != null ? String(cell) : '';
                })
            );

            autoTable(doc, {
                startY: lastY + 5,
                head: [tableHeaders],
                body: body,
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
                didDrawCell: (data) => {
                    // Can keep your merge logic here if needed
                }
            });
            lastY = doc.lastAutoTable.finalY;
        };

        // Summary Table
        const summaryHeaders = ["Brand", "Business Unit", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
        const summaryBody = businessUnitSummary.map(item => [
            item.BrandName, item.BusinessUnit, item.TotalPlan, item.Actual, item.Matched, item.Vacancy, item.Excess
        ]);
        // Add total row
        const buTotals = businessUnitSummary.reduce(
            (acc, i) => ({ p: acc.p + i.TotalPlan, a: acc.a + i.Actual, m: acc.m + i.Matched, v: acc.v + i.Vacancy, e: acc.e + i.Excess }),
            { p: 0, a: 0, m: 0, v: 0, e: 0 }
        );
        summaryBody.push([
            { content: "Total", colSpan: 2, styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
            buTotals.p, buTotals.a, buTotals.m, buTotals.v, buTotals.e
        ]);

        addTableToPdf(
            'Business Unit Summary',
            'bu-summary-table-pdf',
            summaryHeaders,
            summaryBody,
            { 0: { halign: 'left' }, 1: { halign: 'left' } }
        );

        // Details Table
        const detailHeaders = [
            "Business Unit", "Department", "Category", "Sub-Category",
            "Designation", "Plan", "Actual", "Employee ID", "Employee Name"
        ];
        const detailBody = processedRows.flatMap(row => {
            const empIds = row.empIds;
            const empNames = row.empNames;
            const subTexts = row.subTexts;
            return Array.from({ length: row.trCount }).map((_, empIndex) => {
                let subCategoryContent = row.SubCategory || "N/A";
                if (subTexts[empIndex] && subTexts[empIndex] !== '') {
                    subCategoryContent += ` / ${subTexts[empIndex]}`;
                }
                return [
                    empIndex === 0 ? row.BusinessUnit : { content: row.BusinessUnit, styles: { textColor: [255, 255, 255], lineColor: [255, 255, 255] } },
                    empIndex === 0 ? row.Department : { content: row.Department, styles: { textColor: [255, 255, 255], lineColor: [255, 255, 255] } },
                    empIndex === 0 ? row.Category || 'N/A' : { content: row.Category || 'N/A', styles: { textColor: [255, 255, 255], lineColor: [255, 255, 255] } },
                    empIndex === 0 ? subCategoryContent : { content: subCategoryContent, styles: { textColor: [255, 255, 255], lineColor: [255, 255, 255] } },
                    empIndex === 0 ? row.Designation : { content: row.Designation, styles: { textColor: [255, 255, 255], lineColor: [255, 255, 255] } },
                    empIndex === 0 ? row.TotalPlan : { content: row.TotalPlan, styles: { textColor: [255, 255, 255], lineColor: [255, 255, 255] } },
                    empIndex === 0 ? row.Actual : { content: row.Actual, styles: { textColor: [255, 255, 255], lineColor: [255, 255, 255] } },
                    empIds[empIndex] ? empIds[empIndex].trim() : "",
                    empNames[empIndex] ? empNames[empIndex].trim() : ""
                ];
            });
        });
        // Add Grand Total row
        detailBody.push([
            { content: "Grand Total", colSpan: 5, styles: { fontStyle: 'bold', fillColor: [230, 230, 230] } },
            grandTotals.Plan,
            grandTotals.Actual,
            { content: "", colSpan: 2 }
        ]);

        addTableToPdf(
            'Plan vs Actual Details',
            'summary-table-pdf',
            detailHeaders,
            detailBody,
            {
                0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' },
                3: { halign: 'left' }, 4: { halign: 'left' }
            }
        );

        // Excess Tables
        const excessHeaders = ["Business Unit", "Department", "Designation", "Employee ID", "Employee Name"];
        addTableToPdf(
            'Excess Plan',
            'excess-plan-table-pdf',
            excessHeaders,
            excessPlanData.map(i => [i.BusinessUnit, i.Department, i.Designation, i.EmployeeID, i.Name]),
            { 0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' } }
        );
        addTableToPdf(
            'Excess Zero Plan',
            'excess-zero-table-pdf',
            excessHeaders,
            excessZeroPlanData.map(i => [i.BusinessUnit, i.Department, i.Designation, i.EmployeeID, i.Name]),
            { 0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' } }
        );
        addTableToPdf(
            'Excess without Plan',
            'excess-without-table-pdf',
            excessHeaders,
            excessWithoutPlanData.map(i => [i.BusinessUnit, i.Department, i.Designation, i.EmployeeID, i.Name]),
            { 0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' } }
        );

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
                        <h3 className="fw-bold mb-0">Business Unit Report</h3>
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
                                    Business Unit Report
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
                                        <th>Brand</th>
                                        <th>Business Unit</th>
                                        <th>Plan</th>
                                        <th>
                                            Actual
                                            <div style={{ fontSize: "11px", color: "#6b7280", fontWeight: "normal" }}>
                                                (Actual + Plan Excess + Zero Plan + Without Plan)
                                            </div>
                                        </th>
                                        <th>Matched</th>
                                        <th>Vacancy</th>
                                        <th>Excess</th>
                                    </tr>
                                </thead>
                                <tbody className="text-center align-middle">
                                    {businessUnitSummary.length > 0 ? businessUnitSummary.map((item, idx) => (
                                        <tr key={idx}>
                                            <td className="text-start">{item.BrandName}</td>
                                            <td className="text-start">{item.BusinessUnit}</td>
                                            <td>{item.TotalPlan}</td>
                                            {/* <td>{item.Actual}</td> */}
                                            <td>
                                                {item.Actual}
                                            </td>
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
                                        <td colSpan="2">Total</td>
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
                        <h5 className="mb-2 fw-bold">Plan vs Actual Details</h5>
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
                                        <th>Actual</th>
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                    </tr>
                                </thead>
                                <tbody className="align-middle">
                                    {hasData ? processedRows.map((row, index) => {
                                        const empIds = row.empIds;
                                        const empNames = row.empNames;
                                        const subTexts = row.subTexts; // Use the pre-processed subTexts array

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
                                                            {/* Display individual subtext if available for this employee row */}
                                                            {subTexts[empIndex] && subTexts[empIndex] !== '' && (
                                                                <span className="text-muted small d-block"> / {subTexts[empIndex]}</span>
                                                            )}
                                                        </td>
                                                        <td rowSpan={row.trCount} className="text-start ps-2 align-middle">{row.Designation}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.TotalPlan}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.Actual}</td>
                                                    </>
                                                )}
                                                <td className="text-start">{empIds[empIndex] ? empIds[empIndex].trim() : ""}</td>
                                                <td className="text-start">{empNames[empIndex] ? empNames[empIndex].trim() : ""}</td>
                                            </tr>
                                        ));
                                    }) : (
                                        <tr><td colSpan="11">No details found.</td></tr>
                                    )}
                                </tbody>
                                {hasData && (
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="5">Grand Total</td>
                                            <td>{grandTotals.Plan}</td>
                                            <td>{grandTotals.Actual}</td>
                                            <td colSpan="2"></td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>
                    {/* Excess table */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Excess Plan - {excessPlanData ? excessPlanData.length : 0}</h5>
                        <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
                            <table id="excess-plan-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center">
                                    <tr>
                                        <th>Business Unit</th>
                                        <th>Department</th>
                                        <th>Category</th>
                                        <th>Sub-Category</th>
                                        <th>Designation</th>
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {excessPlanData && excessPlanData.length > 0 ? excessPlanData.map((i, idx) => (
                                        <tr key={idx}>
                                            <td>{i.BusinessUnit}</td>
                                            <td>{i.Department}</td>
                                            <td>{i.Category}</td>
                                            <td>{i.Subcategory}</td>
                                            <td>{i.Designation}</td>
                                            <td>{i.EmployeeID}</td>
                                            <td>{i.Name}</td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="5">No planned excess.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Excess Zero Plan Table */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Excess Zero Plan - {excessZeroPlanData ? excessZeroPlanData.length : 0}</h5>
                        <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
                            <table id="excess-zero-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center">
                                    <tr>
                                        <th>Business Unit</th>
                                        <th>Department</th>
                                        <th>Category</th>
                                        <th>Sub-Category</th>
                                        <th>Designation</th>
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {excessZeroPlanData && excessZeroPlanData.length > 0 ? excessZeroPlanData.map((i, idx) => (
                                        <tr key={idx}>
                                            <td>{i.BusinessUnit}</td>
                                            <td>{i.Department}</td>
                                            <td>{i.Category}</td>
                                            <td>{i.Subcategory}</td>
                                            <td>{i.Designation}</td>
                                            <td>{i.EmployeeID}</td>
                                            <td>{i.Name}</td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="5">No zero plan excess.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    {/* Excess without Plan Table */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Excess without Plan - {excessWithoutPlanData ? excessWithoutPlanData.length : 0}</h5>
                        <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
                            <table id="excess-without-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center">
                                    <tr>
                                        <th>Business Unit</th>
                                        <th>Department</th>
                                        <th>Category</th>
                                        <th>Sub-Category</th>
                                        <th>Designation</th>
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {excessWithoutPlanData && excessWithoutPlanData.length > 0 ? excessWithoutPlanData.map((i, idx) => (
                                        <tr key={idx}>
                                            <td>{i.BusinessUnit}</td>
                                            <td>{i.Department}</td>
                                            <td>{i.Category}</td>
                                            <td>{i.subcategory}</td>
                                            <td>{i.Designation}</td>
                                            <td>{i.EmployeeID}</td>
                                            <td>{i.Name}</td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="5">No unplanned excess.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BusinessUnitReportPage;