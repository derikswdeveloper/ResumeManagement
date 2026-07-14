// src/pages/MultiBrandReportPage.jsx

import { useState, useEffect } from 'react';
import { Link, useLocation } from "react-router-dom";
import * as XLSX from "xlsx-js-style";
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

// --- Helper Components and Configs ---

const Loader = ({ message = "Loading..." }) => (
    <div className="d-flex justify-content-center align-items-center p-4">
        <div className="spinner-border text-primary me-3" role="status">
            <span className="visually-hidden">{message}</span>
        </div>
        <span>{message}</span>
    </div>
);

const REPORT_TYPE_CONFIG = {
    plan: { label: 'Plan', apiKey: 'TotalPlan', btnClass: 'btn-success', header: 'Plan' },
    actual: { label: 'Actual', apiKey: 'Actual', btnClass: 'btn-success', header: 'Actual' },
    vacancy: { label: 'Vacancy', apiKey: 'Vacancy', btnClass: 'btn-success', header: 'Vacancy' },
    excess: { label: 'Excess', apiKey: 'Excess', btnClass: 'btn-success', header: 'Excess' },
};

const pivotAndProcessData = (reportData, config) => {
    if (!reportData || reportData.length === 0) {
        return {
            processedRows: [],
            selectedCompanies: [],
            columnTotals: {},
            grandTotal: 0
        };
    }


    const selectedCompanies = [];
    const seenBrands = new Set();
    reportData.forEach(item => {
        if (!seenBrands.has(item.Brand)) {
            selectedCompanies.push(item.Brand);
            seenBrands.add(item.Brand);
        }
    });


    const designationOrderMap = {};
    reportData.forEach(item => {
        if (!designationOrderMap[item.Group_Name]) {
            designationOrderMap[item.Group_Name] = [];
        }
        if (!designationOrderMap[item.Group_Name].includes(item.Designation)) {
            designationOrderMap[item.Group_Name].push(item.Designation);
        }
    });

    // Group 
    const groupedData = {};
    reportData.forEach(item => {
        const key = `${item.Group_Name}|${item.Designation}`;
        if (!groupedData[key]) {
            groupedData[key] = {
                department: item.Group_Name,
                designation: item.Designation,
                counts: {}
            };
            selectedCompanies.forEach(company => { groupedData[key].counts[company] = 0; });
        }
        const count = parseInt(item[config.apiKey], 10) || 0;
        groupedData[key].counts[item.Brand] =
            (groupedData[key].counts[item.Brand] || 0) + count;
    });

    // calculate totals
    let pivotedRows = Object.values(groupedData)
        .sort((a, b) => {
            const deptCompare = a.department.localeCompare(b.department);
            if (deptCompare !== 0) return deptCompare;
            const order = designationOrderMap[a.department] || [];
            return
            order.indexOf(a.designation) - order.indexOf(b.designation);
        })
        .map(row => ({
            ...row,
            total: Object.values(row.counts).reduce((sum, count) => sum + count, 0)
        }));

    // Merge row spans for department grouping
    const processedRows = pivotedRows.map(item => ({ ...item, spans: { department: 1 } }));
    for (let i = processedRows.length - 2; i >= 0; i--) {
        if (processedRows[i].department === processedRows[i + 1].department) {
            processedRows[i].spans.department += processedRows[i + 1].spans.department;
            processedRows[i + 1].spans.department = 0;
        }
    }

    // Calculate brand-wise totals
    const columnTotals = {};
    selectedCompanies.forEach(company => { columnTotals[company] = 0; });
    processedRows.forEach(row => {
        selectedCompanies.forEach(company => {
            columnTotals[company] += row.counts[company] || 0;
        });
    });

    const grandTotal = Object.values(columnTotals).reduce((sum, val) => sum + val, 0);

    return { processedRows, selectedCompanies, columnTotals, grandTotal };
};

// --- Main Component ---

const MultiBrandReportPage = () => {
    const location = useLocation();
    const [selectedGroups, setSelectedGroups] = useState([]);
    const [selectedDivision, setSelectedDivision] = useState(null);
    const [fullReportData, setFullReportData] = useState(null);
    const [isLoadingReport, setIsLoadingReport] = useState(false);
    const [error, setError] = useState(null);
    const [activeReportType, setActiveReportType] = useState('plan');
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

        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const decoded = jwtDecode(token);
                setUserInfo({ empId: decoded.empId || 'N/A', username: decoded.name || 'User' });
            } catch (err) {
                console.error("Failed to decode JWT:", err);
            }
        }

        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const {
            selectedGroups: groupsFromState,
            division: divisionFromState
        } = location.state || {};

        if (groupsFromState && groupsFromState.length > 0 && divisionFromState) {
            setSelectedGroups(groupsFromState);
            setSelectedDivision(divisionFromState);
            fetchAllReportData(groupsFromState, divisionFromState);
        } else {
            // setError("No designation groups or division were provided. Please go back and select the required filters.");
        }
    }, [location.state]);

    const fetchAllReportData = async (groupsToFetch, divisionToFetch) => {
        setIsLoadingReport(true);
        setError(null);
        setFullReportData(null);
        setActiveReportType('plan');

        try {
            const token = localStorage.getItem('authToken');
            const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/design/all-reports`;

            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    Group_Name: groupsToFetch.join(','),
                    Division: divisionToFetch
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to fetch report: ${response.statusText} - ${errorText}`);
            }

            const result = await response.json();

            if (result.success) {
                setFullReportData(result.content || []);
            } else {
                throw new Error(result.message || "API returned success:false but no error message.");
            }

        } catch (err) {
            console.error("Error fetching report data:", err);
            setError(err.message);
            setFullReportData([]);
        } finally {
            setIsLoadingReport(false);
        }
    };

    const config = activeReportType ? REPORT_TYPE_CONFIG[activeReportType] : null;
    const {
        processedRows,
        selectedCompanies,
        columnTotals,
        grandTotal } = config ?
            pivotAndProcessData(fullReportData, config) : {
                processedRows: [],
                selectedCompanies: [],
                columnTotals: {},
                grandTotal: 0
            };
    const hasData = processedRows.length > 0;

    // == EXCEL EXPORT FUNCTION  ==

    const handleExportToExcel = () => {
        if (!hasData || !config) return;

        const reportTitle = `Multi-Brand Designation Group Summary`;
        const generatedByUser = `Generated by: ${userInfo.username} (${userInfo.empId})`;
        const generatedOnDate = `Generated on: ${new Date().toLocaleString()}`;

        const headers = ['Group Name', 'Designation', ...selectedCompanies, 'Total'];
        const data = processedRows.map(row => [
            row.spans.department > 0 ? row.department : '',
            row.designation,
            ...selectedCompanies.map(company => row.counts[company] || 0),
            row.total
        ]);
        const grandTotalRow = ['Grand Total', '', ...selectedCompanies.map(company => columnTotals[company] || 0), grandTotal];

        const worksheetData = [
            [reportTitle], [], headers, ...data, grandTotalRow, [],
            [generatedByUser], [generatedOnDate]
        ];

        const ws = XLSX.utils.aoa_to_sheet(worksheetData);

        // ===== Merge cells =====
        const merges = [];
        const tableWidth = headers.length - 1;
        merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: tableWidth } }); // Title

        const lastRow = worksheetData.length;
        merges.push({ s: { r: lastRow - 2, c: 0 }, e: { r: lastRow - 2, c: 2 } }); // Generated by
        merges.push({ s: { r: lastRow - 1, c: 0 }, e: { r: lastRow - 1, c: 2 } }); // Generated on

        let currentRowIndex = 3; // first data row index
        processedRows.forEach(row => {
            const span = row.spans.department;
            if (span > 1) {
                merges.push({
                    s: { r: currentRowIndex, c: 0 },
                    e: { r: currentRowIndex + span - 1, c: 0 }
                });
            }
            currentRowIndex++;
        });

        ws['!merges'] = merges;

        // ===== Column widths =====
        ws['!cols'] = headers.map((_, i) => (i < 2 ? { wch: 30 } : { wch: 15 }));

        // ===== Apply styles =====
        const range = XLSX.utils.decode_range(ws['!ref']);
        for (let R = range.s.r; R <= range.e.r; ++R) {
            for (let C = range.s.c; C <= range.e.c; ++C) {
                const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
                if (!ws[cellAddress]) continue;

                let style = {};

                if (R === 0) {
                    // Title row
                    style.alignment = { horizontal: 'center', vertical: 'center' };
                    style.font = { bold: true, sz: 14 };
                    style.border = {
                        top: { style: "thin", color: { auto: 1 } },
                        bottom: { style: "thin", color: { auto: 1 } },
                        left: { style: "thin", color: { auto: 1 } },
                        right: { style: "thin", color: { auto: 1 } }
                    };
                } else if (R === 2) {
                    // Header row
                    style.alignment = { horizontal: 'center', vertical: 'center' };
                    style.font = { bold: true };
                    style.fill = { fgColor: { rgb: "D9D9D9" } }; // light gray
                    style.border = {
                        top: { style: "thin", color: { auto: 1 } },
                        bottom: { style: "thin", color: { auto: 1 } },
                        left: { style: "thin", color: { auto: 1 } },
                        right: { style: "thin", color: { auto: 1 } }
                    };
                } else if (R === range.e.r - 2) {
                    // Grand Total row
                    style.alignment = { horizontal: 'center', vertical: 'center' };
                    style.font = { bold: true };
                    style.fill = { fgColor: { rgb: "D9D9D9" } };
                    style.border = {
                        top: { style: "thin", color: { auto: 1 } },
                        bottom: { style: "thin", color: { auto: 1 } },
                        left: { style: "thin", color: { auto: 1 } },
                        right: { style: "thin", color: { auto: 1 } }
                    };
                } else if (R === range.e.r - 1 || R === range.e.r) {
                    // Generated by / Generated on → no border
                    style.alignment = { horizontal: 'left', vertical: 'center' };
                } else {
                    // Data rows
                    if (C === 1) {
                        style.alignment = { horizontal: 'left', vertical: 'center' };
                    } else {
                        style.alignment = { horizontal: 'center', vertical: 'center' };
                    }
                    style.border = {
                        top: { style: "thin", color: { auto: 1 } },
                        bottom: { style: "thin", color: { auto: 1 } },
                        left: { style: "thin", color: { auto: 1 } },
                        right: { style: "thin", color: { auto: 1 } }
                    };
                }

                ws[cellAddress].s = style;
            }
        }

        // ===== Create and Save Workbook =====
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Report');
        const fileName = `Designation_${config.header}_Report.xlsx`;
        const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
        saveAs(new Blob([excelBuffer], { type: 'application/octet-stream' }), fileName);
    };

    // == PDF EXPORT DOWNLOAD  ==
    const exportToPDF = () => {
        if (!hasData || !config) return;

        // const fileName = prompt('Enter file name for PDF:', `Multi-Brand_Designation_Report`);
        // if (!fileName) 
        //     return;
        const fileName = `Multi-Brand_Designation_Report`; 

        const doc = new jsPDF({ orientation: 'landscape' });

        autoTable(doc, {
            html: '#multi-brand-report-table',
            startY: 26,
            theme: 'grid',
            styles: {
                fontSize: 7,
                cellPadding: 2,
                valign: 'middle',
                lineWidth: 0.2,
                lineColor: [0, 0, 0],
                textColor: [0, 0, 0],
            },
            headStyles: {
                fillColor: [199, 234, 216],
                textColor: [0, 0, 0],
                fontStyle: 'bold',
                lineColor: [0, 0, 0],
                lineWidth: 0.2,
            },
            bodyStyles: {
                fillColor: [255, 255, 255],
                textColor: [0, 0, 0],
                lineColor: [0, 0, 0],
                lineWidth: 0.1
            },
            footStyles: {
                fillColor: [230, 230, 230],
                textColor: [0, 0, 0],
                fontStyle: 'bold',
                lineColor: [0, 0, 0],
                lineWidth: 0.2,
            },
            alternateRowStyles: { fillColor: [248, 248, 248] },
            didDrawPage: (data) => {
                const pageWidth = doc.internal.pageSize.getWidth();
                const pageHeight = doc.internal.pageSize.getHeight();

                // === Header ===
                doc.setFontSize(15);
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(0, 0, 0);
                doc.text(`Multi-Brand Designation Group Details`, pageWidth / 2, 14, { align: 'center' });

                doc.setFontSize(11);
                doc.setFont('helvetica', 'normal');
                doc.text(`${config.header} Report`, pageWidth / 2, 21, { align: 'center' });

                // === Footer ===
                doc.setFontSize(8.5);
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(60, 60, 60);
                doc.text(`Generated by: ${userInfo.username} (${userInfo.empId})`,
                    data.settings.margin.left, pageHeight - 8);
                doc.text(new Date().toLocaleString(), pageWidth / 2, pageHeight - 8, { align: 'center' });
                doc.text(`Page ${data.pageNumber} / ${doc.internal.getNumberOfPages()}`,
                    pageWidth - data.settings.margin.right, pageHeight - 8, { align: 'right' });

                // Optional decorative line separator
                // doc.setDrawColor(150);
                // doc.setLineWidth(0.1);
                // doc.line(data.settings.margin.left, 18, pageWidth - data.settings.margin.right, 18);
            }
        });

        doc.save(`${fileName}.pdf`);
    };

    return (
        <div className="container-fluid p-1">
            <div className="my-4 mt-0 pt-10">
                <div className="sticky-page-header ">
                    <div className="sticky-page-header-content">
                        <div className="d-flex align-items-center justify-content-between gap-2">
                            <h3 className="fw-bold mb-0">
                                Multi-Brand Designation Group Summary
                            </h3>
                            <div className="text-muted fw-semibold text-end">
                                <div>{currentTime.toLocaleString()}</div>
                                <div>{userInfo.empId} - {userInfo.username}</div>
                            </div>
                        </div>
                        <nav aria-label="breadcrumb" className="mt-2">
                            <ol className="breadcrumb mb-0">
                                <li className="breadcrumb-item">
                                    <Link to="/main">
                                        Home
                                    </Link>
                                </li>
                                <li className="breadcrumb-item active" aria-current="page">
                                    Multi-Brand Designation Group Summary
                                </li>
                                {serverHost && (
                                    <li className="breadcrumb-item text-dark"
                                        style={{ fontSize: '0.85rem' }}>
                                        Server: {serverHost}
                                    </li>
                                )}
                            </ol>
                        </nav>
                    </div>
                </div>
            </div>

            {/* {error && <div className="alert alert-danger"><strong>Error:</strong> {error}</div>} */}

            <div className="card">
                <div className="p-3 border-bottom d-flex justify-content-between align-items-center bg-light">
                    <h5 className="mb-0 fw-bold">
                        {config ? `${config.header} Report` : "Select a Report Type"}
                    </h5>
                    <div className="d-flex gap-2 flex-wrap justify-content-end">
                        {Object.entries(REPORT_TYPE_CONFIG).map(([key, btnConfig]) => (
                            <button
                                key={key}
                                type="button"
                                className={`btn btn-sm ${activeReportType === key ? btnConfig.btnClass : `btn-outline-${btnConfig.btnClass.split('-')[1]}`}`}
                                onClick={() => setActiveReportType(key)}
                                disabled={isLoadingReport || !fullReportData}
                            >
                                {btnConfig.label}
                            </button>
                        ))}
                        <button className="btn btn-sm btn-outline-primary"
                            onClick={handleExportToExcel} disabled={!hasData || isLoadingReport}>
                            Download Excel
                        </button>
                        <button className="btn btn-sm btn-outline-danger"
                            onClick={exportToPDF} disabled={!hasData || isLoadingReport}>
                            Download PDF
                        </button>
                    </div>
                </div>

                {isLoadingReport && <Loader message={`Loading report data...`} />}

                {!isLoadingReport && !error && fullReportData && hasData && (
                    <div className="p-1 card-body" style={{ maxHeight: '65vh', overflowY: 'auto' }}>
                        <table id="multi-brand-report-table" className="table table-bordered table-sm">
                            {/* <thead className="table-success text-center" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                                <tr>
                                    <th>Group Name</th>
                                    <th>Designation</th>
                                    {selectedCompanies.map(company => (
                                        <th key={company} style={{ whiteSpace: "nowrap" }}>{company}</th>
                                    ))}
                                    <th>Total</th>
                                </tr>
                            </thead> */}
                            <thead className="table-success text-center" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                                <tr>
                                    <th style={{
                                        width: '250px',
                                        fontWeight: 'bold',
                                        verticalAlign: 'middle'
                                    }}>
                                        Group Name
                                    </th>
                                    <th style={{
                                        width: '300px',
                                        fontWeight: 'bold',
                                        verticalAlign: 'middle'
                                    }}>
                                        Designation
                                    </th>
                                    {selectedCompanies.map(company => (
                                        <th
                                            key={company}
                                            style={{
                                                writingMode: 'vertical-rl',
                                                transform: 'rotate(180deg)',
                                                whiteSpace: 'nowrap',
                                                verticalAlign: 'middle',
                                                textAlign: 'center',
                                                padding: '5px 2px',

                                            }}
                                        >
                                            {company}
                                        </th>
                                    ))}
                                    <th>Total</th>
                                </tr>
                            </thead>
                            <tbody className="text-center">
                                {processedRows.map((row) => (
                                    <tr key={`${row.department}-${row.designation}`}>
                                        {row.spans.department > 0 &&
                                            <td rowSpan={row.spans.department} className="align-middle fw-bold text-start ps-2">
                                                {row.department}
                                            </td>}
                                        <td className="text-start align-middle ps-2">
                                            {row.designation}
                                        </td>
                                        {selectedCompanies.map(company =>
                                            <td key={company} className="align-middle">
                                                {row.counts[company]}
                                            </td>
                                        )}
                                        <td className="align-middle fw-bold">
                                            {row.total}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot className="table-secondary fw-bold text-center">
                                <tr>
                                    <td colSpan="2" className="text-end pe-2">Grand Total</td>
                                    {selectedCompanies.map(company => <td key={company}>{columnTotals[company]}</td>)}
                                    <td>{grandTotal}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}

                {!isLoadingReport && !error && fullReportData && !hasData && (
                    <div className="alert alert-info m-3">No data available for the selected designation groups and division.</div>
                )}
            </div>
        </div>
    );
};

export default MultiBrandReportPage;