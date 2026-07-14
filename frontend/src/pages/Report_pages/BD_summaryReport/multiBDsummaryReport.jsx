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

const processPivotedDataForMerging = (data) => {
    if (!data || data.length === 0) return [];
    const processed = JSON.parse(JSON.stringify(data));

    // Initialize spans
    processed.forEach(item => {
        item.departmentSpan = 1;
        item.categorySpan = 1;
        item.subCategorySpan = 1;
    });

    // Calculate spans by iterating backwards
    for (let i = processed.length - 2; i >= 0; i--) {
        const current = processed[i];
        const next = processed[i + 1];

        if (current.Department === next.Department) {
            current.departmentSpan += next.departmentSpan;
            next.departmentSpan = 0;

            if (current.Category === next.Category) {
                current.categorySpan += next.categorySpan;
                next.categorySpan = 0;

                if (current.SubCategory === next.SubCategory) {
                    current.subCategorySpan += next.subCategorySpan;
                    next.subCategorySpan = 0;
                }
            }
        }
    }
    return processed;
};


// --- Main Component ---
const MultiBDSummaryReportPage = () => {
    const location = useLocation();
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });
    const [currentTime, setCurrentTime] = useState(new Date());

    const [planData, setPlanData] = useState([]);
    const [actualData, setActualData] = useState([]);
    const [vacancyData, setVacancyData] = useState([]);
    const [excessData, setExcessData] = useState([]);

    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUserInfo({ empId: decoded.empId || 'N/A', username: decoded.name || 'User' });
            } catch (error) {
                console.error("Failed to decode JWT:", error);
            }
        }
    }, []);

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const { brands, designations } = location.state || {};

        if (Array.isArray(brands) && brands.length > 0 &&
            Array.isArray(designations) && designations.length > 0) {

            fetchReportData(brands.join(','), designations.join(','));
        } else {
            // setError("Brands, Business Units, and Designations must be selected to generate a report.");
            setIsLoading(false);
        }
    }, [location.state]);

    const fetchReportData = async (brandString, desigString) => {
        setIsLoading(true);
        setError(null);
        const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
        const token = localStorage.getItem('authToken');

        const fetchDataForEndpoint = async (endpoint) => {
            const url = `${VITE_API_BASE_URL}/BDsummary/${endpoint}`;
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    BrandName: brandString,
                    Designation: desigString
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`API error for ${endpoint}: ${response.status} - ${errorText}`);
            }
            const result = await response.json();
            if (result.success) {
                return result.content || result.data || [];
            }
            throw new Error(`Failed to fetch data for ${endpoint}: ${result.message}`);
        };

        try {
            const [planRes, actualRes, vacancyRes, excessRes] = await Promise.all([
                fetchDataForEndpoint('multi-BDsummaryplan'),
                fetchDataForEndpoint('multi-BDsummaryactual'),
                fetchDataForEndpoint('multi-BDsummaryvacancy'),
                fetchDataForEndpoint('multi-BDsummaryexcess')
            ]);
            setPlanData(planRes);
            setActualData(actualRes);
            setVacancyData(vacancyRes);
            setExcessData(excessRes);
        } catch (err) {
            console.error("API Fetch Error:", err);
            setError(err.message || "An unknown error occurred while fetching data.");
        } finally {
            setIsLoading(false);
        }
    };

    const processedReportData = useMemo(() => {
        const mergedData = new Map();
        const createKey = (item) => [
            item.Brand,
            item.Department,
            item.Category,
            item.SubCategory,
            item.Designation
        ].join('|');

        const processData = (data, metricName, valueField) => {
            if (!Array.isArray(data)) return;
            data.forEach(item => {
                const key = createKey(item);
                if (!mergedData.has(key)) {
                    mergedData.set(key, {
                        BrandName: item.Brand,
                        Department: item.Department,
                        Category: item.Category || 'N/A',
                        SubCategory: item.SubCategory || 'N/A',
                        Designation: item.Designation,
                        Plan: 0, Actual: 0, Vacancy: 0, Excess: 0,
                    });
                }
                const existing = mergedData.get(key);
                existing[metricName] += parseInt(item[valueField], 10) || 0;
            });
        };

        processData(planData, 'Plan', 'TotalPlan');
        processData(actualData, 'Actual', 'Actual');
        processData(vacancyData, 'Vacancy', 'Vacancy');
        processData(excessData, 'Excess', 'Excess');

        const sortedData = Array.from(mergedData.values()).sort((a, b) => {
            return (a.BrandName || '').localeCompare(b.BrandName || '') ||
                (a.Department || '').localeCompare(b.Department || '') ||
                (a.Category || '').localeCompare(b.Category || '') ||
                (a.SubCategory || '').localeCompare(b.SubCategory || '') ||
                (a.Designation || '').localeCompare(b.Designation || '');
        });

        return sortedData;
    }, [planData, actualData, vacancyData, excessData]);

    const hasData = processedReportData && processedReportData.length > 0;

const brandOrder = [
  'HONDA-GENSET',
  'TVS',
  'HYUNDAI',
  'HONDA-CARS',
  'MAHINDRA-PERSONAL',
  'MAHINDRA-PROSPER',
  'TATA-TVL',
  'TATA-TVM'
];

const uniqueBrandNames = useMemo(() => {
    if (!hasData) return [];
    const brandsInData = processedReportData
        .map(item => item.BrandName)
        .filter((value, index, self) => self.indexOf(value) === index); // remove duplicates

    // keep only brands present in data, in the backend order
    return brandOrder.filter(b => brandsInData.includes(b));
}, [processedReportData, hasData]);

    // const uniqueBrandNames = useMemo(() => {
    //     if (!hasData) return [];
    //     const brands = new Set(processedReportData.map(item => item.BrandName));
    //     return Array.from(brands);
    // }, [processedReportData, hasData]);

    // --- Data processing for each separate table ---
    const createTableData = (metric) => useMemo(() => {
        const filteredData = processedReportData.filter(row => row[metric] !== 0);
        const grouped = {};
        filteredData.forEach(row => {
            const key = [row.Department, row.Category, row.SubCategory, row.Designation].join("|");
            if (!grouped[key]) {
                grouped[key] = {
                    Department: row.Department, Category: row.Category, SubCategory: row.SubCategory, Designation: row.Designation,
                    brands: {}
                };
            }
            grouped[key].brands[row.BrandName] = row[metric] || 0;
        });
        const pivotedData = Object.values(grouped);

        // const brandTotals = {};
        // uniqueBrandNames.forEach(b => {
        //     totals[b] = pivotedData.reduce((sum, r) => sum + (r.brands[b] || 0), 0);
        // });

        return {
            pivotedData,
            tableDataForRender: processPivotedDataForMerging(pivotedData),
            brandTotals: uniqueBrandNames.reduce((totals, brand) => {
                totals[brand] = pivotedData.reduce((sum, r) => sum + (r.brands[brand] || 0), 0);
                return totals;
            }, {}),
            hasMetricData: pivotedData.length > 0
        };
    }, [processedReportData, uniqueBrandNames]);

    const planTable = createTableData('Plan');
    const actualTable = createTableData('Actual');
    const vacancyTable = createTableData('Vacancy');
    const excessTable = createTableData('Excess');

    // ==== Excel Download ==== //
    const handleExportToExcel = () => {
        if (!hasData) return;
        const worksheetData = [];
        const merges = [];
        const reportTitle = "Multi Brand-wise Designation-wise Summary Report";

        // --- Main Title ---
        worksheetData.push([reportTitle]);
        merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 4 + uniqueBrandNames.length - 1 } });
        worksheetData.push([]);

        // --- Function to Add Tables ---
        const addTableToSheet = (title, metric, data, brandNames) => {
            const filteredData = data.filter(row => row[metric] !== 0);
            if (filteredData.length === 0) return;

            // Group by Dept|Category|SubCategory|Designation
            const grouped = {};
            filteredData.forEach(row => {
                const key = [row.Department, row.Category, row.SubCategory, row.Designation].join("|");
                if (!grouped[key]) {
                    grouped[key] = {
                        Department: row.Department,
                        Category: row.Category,
                        SubCategory: row.SubCategory,
                        Designation: row.Designation,
                        brands: {}
                    };
                }
                grouped[key].brands[row.BrandName] = row[metric] || 0;
            });

            const pivotedData = Object.values(grouped);
            const dataToExport = processPivotedDataForMerging(pivotedData);

            const headers = ["Department", "Category", "Sub-Category", "Designation", ...brandNames];
            const tableStartRow = worksheetData.length;

            // Table Title
            worksheetData.push([title]);
            merges.push({ s: { r: tableStartRow, c: 0 }, e: { r: tableStartRow, c: headers.length - 1 } });

            // Headers
            worksheetData.push(headers);

            const dataStartRowForMerges = worksheetData.length;

            // Data rows with merges for first 3 columns
            dataToExport.forEach((row, index) => {
                const brandValues = brandNames.map(brand => row.brands[brand] || 0);
                const rowData = [
                    row.departmentSpan > 0 ? row.Department : "",
                    row.categorySpan > 0 ? row.Category : "",
                    row.subCategorySpan > 0 ? row.SubCategory : "",
                    row.Designation,
                    ...brandValues
                ];
                worksheetData.push(rowData);

                if (row.departmentSpan > 1) merges.push({ s: { r: dataStartRowForMerges + index, c: 0 }, e: { r: dataStartRowForMerges + index + row.departmentSpan - 1, c: 0 } });
                if (row.categorySpan > 1) merges.push({ s: { r: dataStartRowForMerges + index, c: 1 }, e: { r: dataStartRowForMerges + index + row.categorySpan - 1, c: 1 } });
                if (row.subCategorySpan > 1) merges.push({ s: { r: dataStartRowForMerges + index, c: 2 }, e: { r: dataStartRowForMerges + index + row.subCategorySpan - 1, c: 2 } });
            });

            // Grand Total row
            const totals = brandNames.map(brand => pivotedData.reduce((sum, r) => sum + (r.brands[brand] || 0), 0));
            const totalRowIndex = worksheetData.length;
            worksheetData.push(["Grand Total", "", "", "", ...totals]);
            merges.push({ s: { r: totalRowIndex, c: 0 }, e: { r: totalRowIndex, c: 3 } });
            worksheetData.push([]);
        };

        // --- Add Tables for Plan, Actual, Vacancy, Excess ---
        addTableToSheet("Plan Summary", "Plan", processedReportData, uniqueBrandNames);
        addTableToSheet("Actual Summary", "Actual", processedReportData, uniqueBrandNames);
        addTableToSheet("Vacancy Summary", "Vacancy", processedReportData, uniqueBrandNames);
        addTableToSheet("Excess Summary", "Excess", processedReportData, uniqueBrandNames);

        // --- Footer ---
        const footerRow = worksheetData.length;
        worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
        worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);
        merges.push({ s: { r: footerRow, c: 0 }, e: { r: footerRow, c: 2 } });
        merges.push({ s: { r: footerRow + 1, c: 0 }, e: { r: footerRow + 1, c: 2 } });

        // --- Convert to Sheet ---
        const ws = XLSX.utils.aoa_to_sheet(worksheetData);
        ws["!merges"] = merges;
        ws["!cols"] = Array(4 + uniqueBrandNames.length).fill({ wch: 25 });

        // --- Apply Styles ---

        const range = XLSX.utils.decode_range(ws["!ref"]);

        // Identify header rows (immediately after each table title)
        const tableTitles = ["Plan Summary", "Actual Summary", "Vacancy Summary", "Excess Summary"];
        const tableHeaderRows = [];
        worksheetData.forEach((row, idx) => {
            if (row && row.length && typeof row[0] === "string") {
                if (tableTitles.includes(row[0])) {
                    tableHeaderRows.push(idx + 1); // header row is next row after title
                }
            }
        });

        for (let R = range.s.r; R <= range.e.r; R++) {
            for (let C = range.s.c; C <= range.e.c; C++) {
                const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
                if (!ws[cellAddr]) continue;

                let style = {
                    alignment: {
                        vertical: "center",
                        horizontal: "center"
                    },
                    border: {
                        top: {
                            style: "thin"
                        },
                        bottom: { style: "thin" },
                        left: { style: "thin" },
                        right: { style: "thin" }
                    }
                };

                // Main title (first row)
                if (R === 0) {
                    style.font = { bold: true, sz: 16 };
                    style.alignment = {
                        vertical: "center",
                        horizontal: "center"
                    };
                }

                // Table titles
                if (tableTitles.includes(ws[cellAddr].v)) {
                    style.font = {
                        bold: true,
                        sz: 12
                    };
                    style.fill = {
                        fgColor: { rgb: "BDD7EE" }
                    };
                }

                // Table headers
                if (tableHeaderRows.includes(R)) {
                    style.font = { bold: true };
                    style.fill = { fgColor: { rgb: "D9D9D9" } };
                }

                // Grand Total / Total rows
                if (typeof ws[cellAddr].v === "string" && ws[cellAddr].v.includes("Total")) {
                    style.font = { bold: true };
                    style.fill = { fgColor: { rgb: "D9D9D9" } };
                }

                // Footer rows (Generated by / Generated on)
                if (R >= footerRow) {
                    style.alignment = {
                        vertical: "center",
                        horizontal: "left"
                    };
                    style.font = { italic: true };
                    style.border = {};
                }

                // Left-align Designation column (column 3)
                if (C === 3 && R < footerRow) {
                    style.alignment.horizontal = "left";
                }

                ws[cellAddr].s = style;
            }
        }

        // --- Workbook ---
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Multi BD Summary");
        const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
        saveAs(new Blob([excelBuffer]), `Multi_BD_Summary_Report.xlsx`);
    };

    // ==== PDF Download ==== //
    const exportToPDF = () => {
        if (!hasData) return;
        const doc = new jsPDF({ orientation: 'landscape' });
        const reportTitle = "Multi Brand-wise Designation-wise Summary Report";
        const addTableToPdf = (title, metric, data, brandNames, startY) => {
            const filteredData = data.filter(row => row[metric] !== 0);
            if (filteredData.length === 0) {
                doc.setFontSize(12);
                doc.setFont('helvetica', 'bold');
                doc.text(title, 14, startY);
                autoTable(doc, { startY: startY + 5, head: [[]], body: [["No data available for this section."]] });
                return doc.lastAutoTable.finalY + 10;
            }
            const grouped = {};
            filteredData.forEach(row => {
                const key = [row.Department, row.Category, row.SubCategory, row.Designation].join("|");
                if (!grouped[key]) {
                    grouped[key] = { ...row, brands: {} };
                }
                grouped[key].brands[row.BrandName] = row[metric] || 0;
            });
            const pivotedData = Object.values(grouped);
            const dataToExport = processPivotedDataForMerging(pivotedData);
            const headers = [
                ['Department',
                    'Category',
                    'Sub-Category',
                    'Designation',
                    ...brandNames]
            ];
            const body = [];
            dataToExport.forEach(row => {
                const rowData = [];
                if (row.departmentSpan > 0) rowData.push({ content: row.Department, rowSpan: row.departmentSpan, styles: { valign: 'middle' } });
                if (row.categorySpan > 0) rowData.push({ content: row.Category, rowSpan: row.categorySpan, styles: { valign: 'middle' } });
                if (row.subCategorySpan > 0) rowData.push({ content: row.SubCategory, rowSpan: row.subCategorySpan, styles: { valign: 'middle' } });
                rowData.push(row.Designation);
                brandNames.forEach(brand => rowData.push(row.brands[brand] || 0));
                body.push(rowData);
            });
            const totals = brandNames.map(brand => pivotedData.reduce((sum, r) => sum + (r.brands[brand] || 0), 0));
            const foot = [[{
                content: 'Grand Total',
                colSpan: 4,
                styles: {
                    fontStyle: 'bold',
                    halign: 'right'
                }
            }, ...totals.map(t => ({ content: t, styles: { fontStyle: 'bold' } }))]];
            doc.setFontSize(12);
            doc.setFont('helvetica', 'bold');
            doc.text(title, 14, startY);
            autoTable(doc, {
                startY: startY + 5,
                head: headers,
                body: body,
                foot: foot,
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
                columnStyles: { 0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' }, 3: { halign: 'left' } },
                didParseCell: (data) => {
                    if (data.cell.raw && data.cell.raw.rowSpan) {
                        if (data.cell.raw.styles && data.cell.raw.styles.valign) {
                            data.cell.styles.valign = data.cell.raw.styles.valign;
                        }
                    }
                }
            });
            return doc.lastAutoTable.finalY + 10;
        };
        const generateAndSave = () => {
            doc.setFontSize(16);
            doc.setFont('helvetica', 'bold');
            doc.text(reportTitle, doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });
            let currentY = 25;
            currentY = addTableToPdf("Plan Summary", "Plan", processedReportData, uniqueBrandNames, currentY);
            if (currentY > doc.internal.pageSize.getHeight() - 60) { doc.addPage(); currentY = 25; }
            currentY = addTableToPdf("Actual Summary", "Actual", processedReportData, uniqueBrandNames, currentY);
            if (currentY > doc.internal.pageSize.getHeight() - 60) { doc.addPage(); currentY = 25; }
            currentY = addTableToPdf("Vacancy Summary", "Vacancy", processedReportData, uniqueBrandNames, currentY);
            if (currentY > doc.internal.pageSize.getHeight() - 60) { doc.addPage(); currentY = 25; }
            addTableToPdf("Excess Summary", "Excess", processedReportData, uniqueBrandNames, currentY);
            const pageCount = doc.internal.getNumberOfPages();
            for (let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(9);
                const pageHeight = doc.internal.pageSize.height || doc.internal.pageSize.getHeight();
                const pageWidth = doc.internal.pageSize.width || doc.internal.pageSize.getWidth();
                doc.text(`Generated by: ${userInfo.username} (${userInfo.empId})`, 14, pageHeight - 10);
                doc.text(new Date().toLocaleString(), pageWidth / 2, pageHeight - 10, { align: 'center' });
                doc.text(`${i} / ${pageCount}`, pageWidth - 14, pageHeight - 10, { align: 'right' });
            }
            doc.save(`Multi_BD_Summary_Report.pdf`);
        };
        generateAndSave();
    };

    return (
        <div className="container-fluid p-2">
            <div className="sticky-page-header">
                <div className="sticky-page-header-content">
                    <div className="d-flex align-items-center justify-content-between gap-2">
                        <h3 className="fw-bold mb-0">Multi Brand Designation Summary</h3>
                        <div className="text-muted fw-semibold text-end">
                            <div>{currentTime.toLocaleString()}</div>
                            <div>{userInfo.empId} - {userInfo.username}</div>
                        </div>
                    </div>
                    <nav aria-label="breadcrumb" className="mt-2">
                        <div className="d-flex justify-content-between align-items-center">
                            <ol className="breadcrumb mb-0">
                                <li className="breadcrumb-item"><Link to="/main">Home</Link></li>
                                <li className="breadcrumb-item active" aria-current="page">
                                    Multi Brand Designation Summary
                                </li>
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
                <div className="card mt-2">
                    {/* --- Plan Table --- */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Plan</h5>
                        <div className="table-responsive" style={{ maxHeight: '50vh', overflowY: "auto" }}>
                            <table id="plan-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center" style={{ position: "sticky", top: 0 }}>
                                    <tr>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Department</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Category</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Sub-Category</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Designation</th>
                                        {uniqueBrandNames.map((brandName) => (
                                            <th
                                                key={brandName}
                                                className={uniqueBrandNames.length >= 5 ? "vertical-header" : ""}
                                                style={uniqueBrandNames.length >= 5 ? {} : { whiteSpace: "nowrap" }}
                                            >
                                                {brandName}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {planTable.hasMetricData ? (
                                        planTable.tableDataForRender.map((row, index) => (
                                            <tr key={index}>
                                                {row.departmentSpan > 0 && <td className="align-middle" rowSpan={row.departmentSpan}>{row.Department}</td>}
                                                {row.categorySpan > 0 && <td className="align-middle" rowSpan={row.categorySpan}>{row.Category}</td>}
                                                {row.subCategorySpan > 0 && <td className="align-middle" rowSpan={row.subCategorySpan}>{row.SubCategory}</td>}
                                                <td>{row.Designation}</td>
                                                {uniqueBrandNames.map((brandName) => (
                                                    <td key={brandName} className="text-center ">{row.brands[brandName] || 0}</td>
                                                ))}
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4 + uniqueBrandNames.length} className="text-center fst-italic">
                                                No Plan data available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                {planTable.hasMetricData && (
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="4">Grand Total</td>
                                            {uniqueBrandNames.map((brandName) => (
                                                <td key={brandName}>{planTable.brandTotals[brandName] || 0}</td>
                                            ))}
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>

                    {/* --- Actual Table --- */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Actual</h5>
                        <div className="table-responsive" style={{ maxHeight: '50vh', overflowY: "auto" }}>
                            <table id="actual-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center" style={{ position: "sticky", top: 0 }}>
                                    <tr>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Department</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Category</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Sub-Category</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Designation</th>
                                        {uniqueBrandNames.map((brandName) => (
                                            <th
                                                key={brandName}
                                                className={uniqueBrandNames.length >= 5 ? "vertical-header" : ""}
                                                style={uniqueBrandNames.length >= 5 ? {} : { whiteSpace: "nowrap" }}
                                            >
                                                {brandName}
                                            </th>
                                            //   <th key={brandName} className="vertical-header">{brandName}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {actualTable.hasMetricData ? (
                                        actualTable.tableDataForRender.map((row, index) => (
                                            <tr key={index}>
                                                {row.departmentSpan > 0 && <td className="align-middle" rowSpan={row.departmentSpan}>{row.Department}</td>}
                                                {row.categorySpan > 0 && <td className="align-middle" rowSpan={row.categorySpan}>{row.Category}</td>}
                                                {row.subCategorySpan > 0 && <td className="align-middle" rowSpan={row.subCategorySpan}>{row.SubCategory}</td>}
                                                <td>{row.Designation}</td>
                                                {uniqueBrandNames.map((brandName) => (
                                                    <td key={brandName} className="text-center">{row.brands[brandName] || 0}</td>
                                                ))}
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4 + uniqueBrandNames.length} className="text-center fst-italic">
                                                No Actual data available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                {actualTable.hasMetricData && (
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="4">Grand Total</td>
                                            {uniqueBrandNames.map((brandName) => (
                                                <td key={brandName}>{actualTable.brandTotals[brandName] || 0}</td>
                                            ))}
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>

                    {/* --- Vacancy Table --- */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Vacancy</h5>
                        <div className="table-responsive" style={{ maxHeight: '50vh', overflowY: "auto" }}>
                            <table id="vacancy-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center" style={{ position: "sticky", top: 0 }}>
                                    <tr>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Department</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Category</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Sub-Category</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Designation</th>
                                        {uniqueBrandNames.map((brandName) => (

                                            <th
                                                key={brandName}
                                                className={uniqueBrandNames.length >= 5 ? "vertical-header" : ""}
                                                style={uniqueBrandNames.length >= 5 ? {} : { whiteSpace: "nowrap" }}
                                            >
                                                {brandName}
                                            </th>
                                            //   <th key={brandName} className="vertical-header">{brandName}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {vacancyTable.hasMetricData ? (
                                        vacancyTable.tableDataForRender.map((row, index) => (
                                            <tr key={index}>
                                                {row.departmentSpan > 0 && <td className="align-middle" rowSpan={row.departmentSpan}>{row.Department}</td>}
                                                {row.categorySpan > 0 && <td className="align-middle" rowSpan={row.categorySpan}>{row.Category}</td>}
                                                {row.subCategorySpan > 0 && <td className="align-middle" rowSpan={row.subCategorySpan}>{row.SubCategory}</td>}
                                                <td>{row.Designation}</td>
                                                {uniqueBrandNames.map((brandName) => (
                                                    <td key={brandName} className="text-center">{row.brands[brandName] || 0}</td>
                                                ))}
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4 + uniqueBrandNames.length} className="text-center fst-italic">
                                                No Vacancy data available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                {vacancyTable.hasMetricData && (
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="4">Grand Total</td>
                                            {uniqueBrandNames.map((brandName) => (
                                                <td key={brandName}>{vacancyTable.brandTotals[brandName] || 0}</td>
                                            ))}
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>

                    {/* --- Excess Table --- */}
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Excess</h5>
                        <div className="table-responsive" style={{ maxHeight: '50vh', overflowY: "auto" }}>
                            <table id="excess-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center" style={{ position: "sticky", top: 0 }}>
                                    <tr>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Department</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Category</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Sub-Category</th>
                                        <th style={{ width: '200px', fontWeight: 'bold',}}>Designation</th>
                                        {uniqueBrandNames.map((brandName) => (
                                            <th
                                                key={brandName}
                                                className={uniqueBrandNames.length >= 5 ? "vertical-header" : ""}
                                                style={uniqueBrandNames.length >= 5 ? {} : { whiteSpace: "nowrap" }}
                                            >
                                                {brandName}
                                            </th>
                                            //   <th key={brandName} className="vertical-header">{brandName}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {excessTable.hasMetricData ? (
                                        excessTable.tableDataForRender.map((row, index) => (
                                            <tr key={index}>
                                                {row.departmentSpan > 0 && <td className="align-middle" rowSpan={row.departmentSpan}>{row.Department}</td>}
                                                {row.categorySpan > 0 && <td className="align-middle" rowSpan={row.categorySpan}>{row.Category}</td>}
                                                {row.subCategorySpan > 0 && <td className="align-middle" rowSpan={row.subCategorySpan}>{row.SubCategory}</td>}
                                                <td>{row.Designation}</td>
                                                {uniqueBrandNames.map((brandName) => (
                                                    <td key={brandName} className="text-center">{row.brands[brandName] || 0}</td>
                                                ))}
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4 + uniqueBrandNames.length} className="text-center fst-italic">
                                                No Excess data available.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                                {excessTable.hasMetricData && (
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="4">Grand Total</td>
                                            {uniqueBrandNames.map((brandName) => (
                                                <td key={brandName}>{excessTable.brandTotals[brandName] || 0}</td>
                                            ))}
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default MultiBDSummaryReportPage;