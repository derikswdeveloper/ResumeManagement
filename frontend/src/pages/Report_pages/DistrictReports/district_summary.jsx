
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

const processHierarchicalData = (data, isSummary = true) => {
    if (!data || data.length === 0) {
        return {
            processedRows: [],
            grandTotals: { Plan: 0, Actual: 0, Matched: 0, Vacancy: 0, Excess: 0 }
        };
    }

    const dataInBackendOrder = [...data];

    const grandTotals = isSummary ? dataInBackendOrder.reduce((acc, row) => {
        acc.Plan += parseInt(row.TotalPlan, 10) || 0;
        acc.Actual += parseInt(row.Actual, 10) || 0;
        acc.Matched += parseInt(row.Matched, 10) || 0;
        acc.Vacancy += parseInt(row.Vacancy, 10) || 0;
        acc.Excess += parseInt(row.Excess, 10) || 0;
        return acc;
    }, { Plan: 0, Actual: 0, Matched: 0, Vacancy: 0, Excess: 0 }) : null;

    const processedRows = dataInBackendOrder.map(item => {
        const empIds = item.EmployeeIDs
            ? item.EmployeeIDs.toString().split(",").filter(Boolean).map(s => s.trim())
            : [];

        const empNames = item.EmployeeNames
            ? item.EmployeeNames.toString().split(",").filter(Boolean).map(s => s.trim())
            : [];

        const subTexts = item.SubTexts
            ? item.SubTexts.toString().split(",").filter(Boolean).map(s => s.trim())
            : [];

        const trCount = Math.max(1, empIds.length, empNames.length, subTexts.length);

        return {
            ...item,
            trCount,
            empIds,
            empNames,
            subTexts,
            spans: { BusinessUnit: trCount }
        };
    });

    if (isSummary) {
        for (let i = processedRows.length - 2; i >= 0; i--) {
            const current = processedRows[i];
            const next = processedRows[i + 1];

            if (
                current.BusinessUnit === next.BusinessUnit &&
                current.Designation === next.Designation
            ) {
                current.spans.BusinessUnit += next.spans.BusinessUnit;
                next.spans.BusinessUnit = 0;
            }
        }
    }

    return { processedRows, grandTotals };
};

const DistrictSummary = () => {
    const location = useLocation();
    const [displayTitle, setDisplayTitle] = useState('');
    const [reportData, setReportData] = useState(null);

    const [excessPlanData, setExcessPlanData] = useState(null);
    const [excessZeroPlanData, setExcessZeroPlanData] = useState(null);
    const [excessWithoutPlanData, setExcessWithoutPlanData] = useState(null);
    const [excessTotalData, setExcessTotalData] = useState(null);
    const [planActualData, setPlanActualData] = useState(null); // New state for plan-actual details

    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });
    const [currentTime, setCurrentTime] = useState(new Date());

    const [serverHost, setServerHost] = useState('');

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
        const { district, businessUnits, designations } = location.state || {};

        if (district && businessUnits && businessUnits.length > 0 && designations && designations.length > 0) {
            setDisplayTitle(district);
            fetchReportData(district, businessUnits, designations);
        } else {
            setIsLoading(false);
        }
    }, [location.state]);

    const fetchReportData = async (district, businessUnits, designations) => {
        setIsLoading(true);
        setError(null);
        const apiClient = createApiClient();

        const requestBody = {
            District: district,
            Bussinessunit: businessUnits,
            Designation: designations
        };

        try {
            const summaryRes = await apiClient.post('/distwise/district-summary', requestBody);
            const detailsRes = await apiClient.post('/distwise/district-plan-actual', requestBody);
            const excessPlanRes = await apiClient.post('/distwise/district-excess-plan', requestBody);
            const excessZeroRes = await apiClient.post('/distwise/district-excess-zero-plan', requestBody);
            const excessWithoutRes = await apiClient.post('/distwise/district-excess-without-plan', requestBody);

            if (summaryRes.data.success) {
                setReportData(summaryRes.data.content || []);
                setExcessTotalData(summaryRes.data.content || []);
            }
            if (detailsRes.data.success) {
                setPlanActualData(detailsRes.data.content || []);
            }
            if (excessPlanRes.data.success) {
                setExcessPlanData(excessPlanRes.data.content || []);
            }
            if (excessZeroRes.data.success) {
                setExcessZeroPlanData(excessZeroRes.data.content || []);
            }
            if (excessWithoutRes.data.success) {
                setExcessWithoutPlanData(excessWithoutRes.data.content || []);
            }
        } catch (err) {
            console.error("API Error:", err);
            setError(err.response?.data?.message || err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const businessUnitSummary = useMemo(() => {
        if (!excessTotalData || excessTotalData.length === 0) return [];
        const summary = {};
        excessTotalData.forEach(item => {
            const key = `${item.District}|${item.BusinessUnit}|${item.BrandName}`;
            if (!summary[key]) {
                summary[key] = {
                    District: item.District,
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

    const { processedRows, grandTotals } = useMemo(
        () => processHierarchicalData(reportData, true),
        [reportData]
    );

    const { processedRows: processedPlanActual, grandTotals: planActualTotals } = useMemo(
        () => processHierarchicalData(planActualData, true),
        [planActualData]
    );

    const { processedRows: processedExcessPlan } = useMemo(
        () => processHierarchicalData(excessPlanData, false),
        [excessPlanData]
    );
    const { processedRows: processedExcessZero } = useMemo(
        () => processHierarchicalData(excessZeroPlanData, false),
        [excessZeroPlanData]
    );
    const { processedRows: processedExcessWithout } = useMemo(
        () => processHierarchicalData(excessWithoutPlanData, false),
        [excessWithoutPlanData]
    );

    const hasData = reportData && reportData.length > 0;

    const handleExportToExcel = () => {
        if (!hasData) return;

        const worksheetData = [];
        const merges = [];

        // Main Title
        const mainReportTitle = `District Report - ${displayTitle}`;
        worksheetData.push([mainReportTitle]);
        merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } });
        worksheetData.push([]);

        // District Summary Table (unchanged – uses businessUnitSummary)
        const buHeaders = ["District", "Business Unit", "Brand", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
        const buStartRow = worksheetData.length;
        worksheetData.push(["District Summary"]);
        merges.push({ s: { r: buStartRow, c: 0 }, e: { r: buStartRow, c: buHeaders.length - 1 } });
        worksheetData.push(buHeaders);

        businessUnitSummary.forEach(item => {
            worksheetData.push([
                item.District,
                item.BusinessUnit,
                item.BrandName,
                item.TotalPlan,
                item.Actual,
                item.Matched,
                item.Vacancy,
                item.Excess
            ]);
        });

        const buTotals = businessUnitSummary.reduce(
            (acc, i) => ({ p: acc.p + i.TotalPlan, a: acc.a + i.Actual, m: acc.m + i.Matched, v: acc.v + i.Vacancy, e: acc.e + i.Excess }),
            { p: 0, a: 0, m: 0, v: 0, e: 0 }
        );
        const buTotalRowIndex = worksheetData.length;
        worksheetData.push(["Total", "", "", buTotals.p, buTotals.a, buTotals.m, buTotals.v, buTotals.e]);
        merges.push({ s: { r: buTotalRowIndex, c: 0 }, e: { r: buTotalRowIndex, c: 2 } });
        worksheetData.push([], []);

        // District Plan vs Actual Details – NOW USING planActualData (processedPlanActual)
        const detailHeaders = [
            "District", "Business Unit", "Department", "Category", "Sub-Category",
            "Designation", "Plan", "Actual", "Vacancy", "Employee ID", "Employee Name"
        ];
        let detailRowStart = worksheetData.length;
        worksheetData.push(["District Plan vs Actual Details"]);
        merges.push({ s: { r: detailRowStart, c: 0 }, e: { r: detailRowStart, c: detailHeaders.length - 1 } });
        worksheetData.push(detailHeaders);

        let detailDataRow = worksheetData.length;
        // Use processedPlanActual (from planActualData) instead of processedRows
        processedPlanActual.forEach(row => {
            const ids = row.empIds || [];
            const names = row.empNames || [];
            const subTexts = row.subTexts || [];

            const baseRowData = [
                row.District, row.BusinessUnit, row.Department, row.Category || "N/A",
                row.SubCategory || "N/A", row.Designation, row.TotalPlan, row.Actual, row.Vacancy
            ];

            if (row.trCount > 0 && (ids.length > 0 || names.length > 0)) {
                for (let i = 0; i < row.trCount; i++) {
                    const currentRow = [...baseRowData];
                    let subCategoryCellContent = row.SubCategory || "N/A";
                    if (subTexts[i] && subTexts[i] !== '') {
                        subCategoryCellContent += ` / ${subTexts[i]}`;
                    }
                    currentRow[4] = subCategoryCellContent;

                    worksheetData.push([
                        i === 0 ? currentRow[0] : "",
                        i === 0 ? currentRow[1] : "",
                        i === 0 ? currentRow[2] : "",
                        i === 0 ? currentRow[3] : "",
                        i === 0 ? currentRow[4] : "",
                        i === 0 ? currentRow[5] : "",
                        i === 0 ? currentRow[6] : "",
                        i === 0 ? currentRow[7] : "",
                        i === 0 ? currentRow[8] : "",
                        ids[i] || "",
                        names[i] || ""
                    ]);
                }
                for (let col = 0; col < 9; col++) {
                    merges.push({ s: { r: detailDataRow, c: col }, e: { r: detailDataRow + row.trCount - 1, c: col } });
                }
            } else {
                let subCategoryCellContent = row.SubCategory || "N/A";
                if (subTexts.length > 0 && subTexts[0] !== '') {
                    subCategoryCellContent += ` / ${subTexts[0]}`;
                }
                worksheetData.push([
                    baseRowData[0], baseRowData[1], baseRowData[2], baseRowData[3],
                    subCategoryCellContent, baseRowData[5], baseRowData[6], baseRowData[7], baseRowData[8],
                    null, null
                ]);
            }
            detailDataRow += Math.max(1, row.trCount);
        });

        // Grand Total using planActualTotals (from plan-actual API)
        const grandTotalRowIndex = worksheetData.length;
        worksheetData.push(["Grand Total", "", "", "", "", "", planActualTotals.Plan, planActualTotals.Actual, planActualTotals.Vacancy, "", ""]);
        merges.push({ s: { r: grandTotalRowIndex, c: 0 }, e: { r: grandTotalRowIndex, c: 5 } });
        merges.push({ s: { r: grandTotalRowIndex, c: 9 }, e: { r: grandTotalRowIndex, c: 10 } });
        worksheetData.push([], []);

        // Excess tables (unchanged – still use processedExcessPlan, processedExcessZero, processedExcessWithout)
        const excessHeaders = ["Business Unit", "Department", "Category", "Sub-Category", "Designation", "Employee ID", "Employee Name"];

        let excessPlanStart = worksheetData.length;
        worksheetData.push(["Excess Plan"]);
        merges.push({ s: { r: excessPlanStart, c: 0 }, e: { r: excessPlanStart, c: excessHeaders.length - 1 } });
        worksheetData.push(excessHeaders);
        processedExcessPlan.forEach(row => {
            const ids = row.empIds;
            const names = row.empNames;
            for (let i = 0; i < row.trCount; i++) {
                worksheetData.push([
                    i === 0 ? row.BusinessUnit : "",
                    i === 0 ? row.Department : "",
                    i === 0 ? row.Category : "",
                    i === 0 ? row.SubCategory : "",
                    i === 0 ? row.Designation : "",
                    ids[i] || "",
                    names[i] || ""
                ]);
            }
        });
        worksheetData.push([], []);

        let excessZeroStart = worksheetData.length;
        worksheetData.push(["Excess Zero Plan"]);
        merges.push({ s: { r: excessZeroStart, c: 0 }, e: { r: excessZeroStart, c: excessHeaders.length - 1 } });
        worksheetData.push(excessHeaders);
        processedExcessZero.forEach(row => {
            const ids = row.empIds;
            const names = row.empNames;
            for (let i = 0; i < row.trCount; i++) {
                worksheetData.push([
                    i === 0 ? row.BusinessUnit : "",
                    i === 0 ? row.Department : "",
                    i === 0 ? row.Category : "",
                    i === 0 ? row.SubCategory : "",
                    i === 0 ? row.Designation : "",
                    ids[i] || "",
                    names[i] || ""
                ]);
            }
        });
        worksheetData.push([], []);

        let excessWithoutStart = worksheetData.length;
        worksheetData.push(["Excess Without Plan"]);
        merges.push({ s: { r: excessWithoutStart, c: 0 }, e: { r: excessWithoutStart, c: excessHeaders.length - 1 } });
        worksheetData.push(excessHeaders);
        processedExcessWithout.forEach(row => {
            const ids = row.empIds;
            const names = row.empNames;
            for (let i = 0; i < row.trCount; i++) {
                worksheetData.push([
                    i === 0 ? row.BusinessUnit : "",
                    i === 0 ? row.Department : "",
                    i === 0 ? row.Category : "",
                    i === 0 ? row.SubCategory : "",
                    i === 0 ? row.Designation : "",
                    ids[i] || "",
                    names[i] || ""
                ]);
            }
        });
        worksheetData.push([], []);

        // Footer
        const footerRow = worksheetData.length;
        worksheetData.push([]);
        worksheetData.push([]);
        worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
        worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);
        merges.push({ s: { r: footerRow + 2, c: 0 }, e: { r: footerRow + 2, c: 1 } });
        merges.push({ s: { r: footerRow + 3, c: 0 }, e: { r: footerRow + 3, c: 1 } });

        const ws = XLSX.utils.aoa_to_sheet(worksheetData);
        ws["!merges"] = merges;
        const maxCols = Math.max(...worksheetData.map(r => r.length));
        ws["!cols"] = Array(maxCols).fill({ wch: 25 });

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

                if (R === 0) style.font = { bold: true, sz: 16 };

                const sectionTitles = [
                    "District Summary",
                    "District Plan vs Actual Details",
                    "Excess Plan",
                    "Excess Zero Plan",
                    "Excess Without Plan"
                ];
                if (sectionTitles.includes(ws[cellAddr].v)) {
                    style.font = { bold: true, sz: 12 };
                    style.fill = { fgColor: { rgb: "BDD7EE" } };
                }

                if (detailHeaders.includes(ws[cellAddr].v) || buHeaders.includes(ws[cellAddr].v)) {
                    style.font = { bold: true };
                    style.fill = { fgColor: { rgb: "D9D9D9" } };
                }

                if (typeof ws[cellAddr].v === "string" && ws[cellAddr].v.includes("Total")) {
                    style.font = { bold: true };
                    style.fill = { fgColor: { rgb: "D9D9D9" } };
                }

                if (R >= footerRow) {
                    style = {
                        alignment: { vertical: "center", horizontal: "left" },
                        font: { italic: true },
                        border: {}
                    };
                }

                const leftAlignCols = [
                    detailHeaders.indexOf("District"),
                    detailHeaders.indexOf("Business Unit"),
                    detailHeaders.indexOf("Department"),
                    detailHeaders.indexOf("Category"),
                    detailHeaders.indexOf("Sub-Category"),
                    detailHeaders.indexOf("Designation"),
                    detailHeaders.indexOf("Employee ID"),
                    detailHeaders.indexOf("Employee Name")
                ];
                if (leftAlignCols.includes(C)) {
                    style.alignment.horizontal = "left";
                }

                ws[cellAddr].s = style;
            }
        }

        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "District Report");
        const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), `District_Report_${displayTitle}.xlsx`);
    };

    const exportToPDF = () => {
        if (!hasData) return;
        const fileName = prompt('Enter file name for PDF:', `District_Report_${displayTitle}`);
        if (!fileName) return;

        const doc = new jsPDF({ orientation: 'landscape' });
        let lastY = 22;
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        const title = `District Report for ${displayTitle}`;
        doc.text(title, doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });

        const addTableToPdf = (tableTitle, tableHeaders, tableBodyData, colWidths = {}, didDrawCell = null) => {
            if (!tableBodyData || tableBodyData.length === 0) return;

            if (lastY + 30 > doc.internal.pageSize.getHeight() - 30) {
                doc.addPage();
                lastY = 22;
            } else {
                lastY += 10;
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
                didDrawCell: didDrawCell
            });
            lastY = doc.lastAutoTable.finalY;
        };

        // Business Unit Summary Table (unchanged – uses businessUnitSummary)
        const summaryHeaders = ["District", "Business Unit", "Brand", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
        const summaryBody = businessUnitSummary.map(item => [
            String(item.District || ''), String(item.BusinessUnit || ''), String(item.BrandName || ''), String(item.TotalPlan || 0),
            String(item.Actual || 0), String(item.Matched || 0), String(item.Vacancy || 0), String(item.Excess || 0)
        ]);

        const buTotals = businessUnitSummary.reduce(
            (acc, i) => ({ p: acc.p + i.TotalPlan, a: acc.a + i.Actual, m: acc.m + i.Matched, v: acc.v + i.Vacancy, e: acc.e + i.Excess }),
            { p: 0, a: 0, m: 0, v: 0, e: 0 }
        );
        summaryBody.push([
            { content: "Total", colSpan: 3, styles: { fontStyle: 'bold', fillColor: [230, 230, 230], halign: 'center' } },
            String(buTotals.p), String(buTotals.a), String(buTotals.m), String(buTotals.v), String(buTotals.e)
        ]);

        addTableToPdf(
            'Business Unit Summary',
            summaryHeaders,
            summaryBody,
            { 0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' } }
        );

        // Plan vs Actual Details – NOW USING planActualData (processedPlanActual and planActualTotals)
        const detailHeaders = [
            "District", "Business Unit", "Department", "Category", "Sub-Category",
            "Designation", "Plan", "Actual", "Vacancy", "Employee ID", "Employee Name"
        ];

        const detailBody = [];
        // Use processedPlanActual (from plan-actual API)
        processedPlanActual.forEach(row => {
            const empIds = row.empIds || [];
            const empNames = row.empNames || [];
            const subTexts = row.subTexts || [];

            const baseCellStyles = { valign: 'middle', halign: 'left' };
            const numberCellStyles = { valign: 'middle', halign: 'center' };

            if (row.trCount > 0 && (empIds.length > 0 || empNames.length > 0 || subTexts.length > 0)) {
                for (let i = 0; i < row.trCount; i++) {
                    let subCategoryContent = row.SubCategory || "N/A";
                    if (subTexts[i] && subTexts[i] !== '') {
                        subCategoryContent += ` / ${subTexts[i]}`;
                    }

                    detailBody.push([
                        i === 0 ? { content: String(row.District || ''), rowSpan: row.trCount, styles: baseCellStyles } : '',
                        i === 0 ? { content: String(row.BusinessUnit || ''), rowSpan: row.trCount, styles: baseCellStyles } : '',
                        i === 0 ? { content: String(row.Department || ''), rowSpan: row.trCount, styles: baseCellStyles } : '',
                        i === 0 ? { content: String(row.Category || 'N/A'), rowSpan: row.trCount, styles: baseCellStyles } : '',
                        i === 0 ? { content: subCategoryContent, rowSpan: row.trCount, styles: baseCellStyles } : '',
                        i === 0 ? { content: String(row.Designation || ''), rowSpan: row.trCount, styles: baseCellStyles } : '',
                        i === 0 ? { content: String(row.TotalPlan || 0), rowSpan: row.trCount, styles: numberCellStyles } : '',
                        i === 0 ? { content: String(row.Actual || 0), rowSpan: row.trCount, styles: numberCellStyles } : '',
                        i === 0 ? { content: String(row.Vacancy || 0), rowSpan: row.trCount, styles: numberCellStyles } : '',
                        String(empIds[i] || ''),
                        String(empNames[i] || '')
                    ]);
                }
            } else {
                let subCategoryContent = row.SubCategory || "N/A";
                if (subTexts.length > 0 && subTexts[0] !== '') {
                    subCategoryContent += ` / ${subTexts[0]}`;
                }
                detailBody.push([
                    String(row.District || ''),
                    String(row.BusinessUnit || ''),
                    String(row.Department || ''),
                    String(row.Category || 'N/A'),
                    subCategoryContent,
                    String(row.Designation || ''),
                    String(row.TotalPlan || 0),
                    String(row.Actual || 0),
                    String(row.Vacancy || 0),
                    '',
                    ''
                ]);
            }
        });

        // Grand Total using planActualTotals (from plan-actual API)
        detailBody.push([
            { content: "Grand Total", colSpan: 6, styles: { fontStyle: 'bold', fillColor: [230, 230, 230], halign: 'center' } },
            String(planActualTotals.Plan || 0),
            String(planActualTotals.Actual || 0),
            String(planActualTotals.Vacancy || 0),
            { content: "", colSpan: 2 }
        ]);

        addTableToPdf(
            'Plan vs Actual Details',
            detailHeaders,
            detailBody,
            {
                0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' },
                3: { halign: 'left' }, 4: { halign: 'left' }, 5: { halign: 'left' },
                9: { halign: 'left' }, 10: { halign: 'left' }
            }
        );

        // Excess tables (unchanged – use processedExcessPlan, processedExcessZero, processedExcessWithout)
        const excessHeaders = [
            "Business Unit", "Department", "Category",
            "Sub-Category", "Designation", "Employee ID", "Employee Name"
        ];

        const excessPlanBody = [];
        processedExcessPlan.forEach(row => {
            for (let i = 0; i < row.trCount; i++) {
                excessPlanBody.push([
                    i === 0 ? row.BusinessUnit : "",
                    i === 0 ? row.Department : "",
                    i === 0 ? row.Category : "",
                    i === 0 ? row.SubCategory : "",
                    i === 0 ? row.Designation : "",
                    row.empIds[i] || "",
                    row.empNames[i] || ""
                ]);
            }
        });
        addTableToPdf("Excess Plan", excessHeaders, excessPlanBody);

        const excessZeroBody = [];
        processedExcessZero.forEach(row => {
            for (let i = 0; i < row.trCount; i++) {
                excessZeroBody.push([
                    i === 0 ? row.BusinessUnit : "",
                    i === 0 ? row.Department : "",
                    i === 0 ? row.Category : "",
                    i === 0 ? row.SubCategory : "",
                    i === 0 ? row.Designation : "",
                    row.empIds[i] || "",
                    row.empNames[i] || ""
                ]);
            }
        });
        addTableToPdf("Excess Zero Plan", excessHeaders, excessZeroBody);

        const excessWithoutBody = [];
        processedExcessWithout.forEach(row => {
            for (let i = 0; i < row.trCount; i++) {
                excessWithoutBody.push([
                    i === 0 ? row.BusinessUnit : "",
                    i === 0 ? row.Department : "",
                    i === 0 ? row.Category : "",
                    i === 0 ? row.SubCategory : "",
                    i === 0 ? row.Designation : "",
                    row.empIds[i] || "",
                    row.empNames[i] || ""
                ]);
            }
        });
        addTableToPdf("Excess Without Plan", excessHeaders, excessWithoutBody);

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
                        <h3 className="fw-bold mb-0">District Reports</h3>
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
                                    District Reports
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
                    {/* District Summary Table */}
                    <div className="card-body">
                        <h5 className="mb-2 fw-bold">District Summary</h5>
                        <div className="table-responsive">
                            <table id="bu-summary-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center">
                                    <tr>
                                        <th>District</th>
                                        <th>Business Unit</th>
                                        <th>Brand</th>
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
                                            <td className="text-start">{item.District}</td>
                                            <td className="text-start">{item.BusinessUnit}</td>
                                            <td className="text-start">{item.BrandName}</td>
                                            <td>{item.TotalPlan}</td>
                                            <td>{item.Actual}</td>
                                            <td>{item.Matched}</td>
                                            <td>{item.Vacancy}</td>
                                            <td>{item.Excess}</td>
                                        </tr>
                                    )) : (
                                        <tr><td colSpan="8">No summary data.</td></tr>
                                    )}
                                </tbody>
                                {businessUnitSummary.length > 0 && (<tfoot className="table-secondary fw-bold text-center">
                                    <tr>
                                        <td colSpan="3">Total</td>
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

                    {/* District Plan vs Actual Details - Now using planActualData */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">District Plan vs Actual Details</h5>
                        <div className="table-responsive" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                            <table id="summary-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center" style={{ position: 'sticky', top: 0 }}>
                                    <tr>
                                        <th>District</th>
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
                                    {planActualData && planActualData.length > 0 ? processedPlanActual.map((row, index) => {
                                        const empIds = row.empIds || [];
                                        const empNames = row.empNames || [];
                                        const subTexts = row.subTexts || [];
                                        const effectiveTrCount = Math.max(1, empIds.length, empNames.length, subTexts.length);
                                        return Array.from({ length: effectiveTrCount }).map((_, empIndex) => (
                                            <tr key={`${index}-${empIndex}`}>
                                                {empIndex === 0 && (
                                                    <>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.District}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.BusinessUnit}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Department}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Category || 'N/A'}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">
                                                            {row.SubCategory || 'N/A'}
                                                            {subTexts[empIndex] && subTexts[empIndex] !== '' && (
                                                                <span className="text-muted small d-block"> / {subTexts[empIndex]}</span>
                                                            )}
                                                        </td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Designation}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-center align-middle">{row.TotalPlan}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-center align-middle">{row.Actual}</td>
                                                    </>
                                                )}
                                                <td className="text-start">{empIds[empIndex]?.trim() || ""}</td>
                                                <td className="text-start">{empNames[empIndex]?.trim() || ""}</td>
                                            </tr>
                                        ));
                                    }) : (
                                        <tr><td colSpan="10">No details found.</td></tr>
                                    )}
                                </tbody>
                                {planActualData && planActualData.length > 0 && (
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="6">Grand Total</td>
                                            <td>{planActualTotals?.Plan || 0}</td>
                                            <td>{planActualTotals?.Actual || 0}</td>
                                            <td colSpan="2"></td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>

                    {/* Excess Plan Table */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Excess Plan - {excessPlanData ? excessPlanData.length : 0}</h5>
                        <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
                            <table id="excess-plan-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center">
                                    <tr>
                                        <th>District</th>
                                        <th>Business Unit</th>
                                        <th>Department</th>
                                        <th>Category</th>
                                        <th>Sub-Category</th>
                                        <th>Designation</th>
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                    </tr>
                                </thead>
                                <tbody className="align-middle">
                                    {processedExcessPlan.length > 0 ? processedExcessPlan.map((row, index) => {
                                        return Array.from({ length: row.trCount }).map((_, empIndex) => (
                                            <tr key={`${index}-${empIndex}`}>
                                                {empIndex === 0 && (
                                                    <>
                                                        <td rowSpan={row.trCount}>{row.District}</td>
                                                        <td rowSpan={row.trCount}>{row.BusinessUnit}</td>
                                                        <td rowSpan={row.trCount}>{row.Department}</td>
                                                        <td rowSpan={row.trCount}>{row.Category}</td>
                                                        <td rowSpan={row.trCount}>{row.SubCategory}</td>
                                                        <td rowSpan={row.trCount}>{row.Designation}</td>
                                                    </>
                                                )}
                                                <td>{row.empIds[empIndex] || ""}</td>
                                                <td>{row.empNames[empIndex] || ""}</td>
                                            </tr>
                                        ));
                                    }) : (
                                        <tr><td colSpan="7">No planned excess.</td></tr>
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
                                        <th>District</th>
                                        <th>Business Unit</th>
                                        <th>Department</th>
                                        <th>Category</th>
                                        <th>Sub-Category</th>
                                        <th>Designation</th>
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                    </tr>
                                </thead>
                                <tbody className="align-middle">
                                    {excessZeroPlanData && excessZeroPlanData.length > 0 ? processedExcessZero.map((row, index) => {
                                        const empIds = row.empIds;
                                        const empNames = row.empNames;
                                        const subTexts = row.subTexts;
                                        const effectiveTrCount = Math.max(1, empIds.length, empNames.length, subTexts.length);
                                        return Array.from({ length: effectiveTrCount }).map((_, empIndex) => (
                                            <tr key={`${index}-${empIndex}`}>
                                                {empIndex === 0 && (
                                                    <>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.District}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.BusinessUnit}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Department}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Category || 'N/A'}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">
                                                            {row.SubCategory || 'N/A'}
                                                            {subTexts[empIndex] && subTexts[empIndex] !== '' && (
                                                                <span className="text-muted small d-block"> / {subTexts[empIndex]}</span>
                                                            )}
                                                        </td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Designation}</td>
                                                    </>
                                                )}
                                                <td className="text-start">{empIds[empIndex]?.trim() || ""}</td>
                                                <td className="text-start">{empNames[empIndex]?.trim() || ""}</td>
                                            </tr>
                                        ));
                                    }) : (
                                        <tr><td colSpan="8">No details found.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Excess Without Plan Table */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Excess without Plan - {excessWithoutPlanData ? excessWithoutPlanData.length : 0}</h5>
                        <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
                            <table id="excess-without-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center">
                                    <tr>
                                        <th>District</th>
                                        <th>Business Unit</th>
                                        <th>Department</th>
                                        <th>Category</th>
                                        <th>Sub-Category</th>
                                        <th>Designation</th>
                                        <th>Employee ID</th>
                                        <th>Employee Name</th>
                                    </tr>
                                </thead>
                                <tbody className="align-middle">
                                    {excessWithoutPlanData && excessWithoutPlanData.length > 0 ? processedExcessWithout.map((row, index) => {
                                        const empIds = row.empIds;
                                        const empNames = row.empNames;
                                        const subTexts = row.subTexts;
                                        const effectiveTrCount = Math.max(1, empIds.length, empNames.length, subTexts.length);
                                        return Array.from({ length: effectiveTrCount }).map((_, empIndex) => (
                                            <tr key={`${index}-${empIndex}`}>
                                                {empIndex === 0 && (
                                                    <>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.District}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.BusinessUnit}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Department}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Category || 'N/A'}</td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">
                                                            {row.SubCategory || 'N/A'}
                                                            {subTexts[empIndex] && subTexts[empIndex] !== '' && (
                                                                <span className="text-muted small d-block"> / {subTexts[empIndex]}</span>
                                                            )}
                                                        </td>
                                                        <td rowSpan={effectiveTrCount} className="text-start ps-2 align-middle">{row.Designation}</td>
                                                    </>
                                                )}
                                                <td className="text-start">{empIds[empIndex]?.trim() || ""}</td>
                                                <td className="text-start">{empNames[empIndex]?.trim() || ""}</td>
                                            </tr>
                                        ));
                                    }) : (
                                        <tr><td colSpan="8">No details found.</td></tr>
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

export default DistrictSummary;