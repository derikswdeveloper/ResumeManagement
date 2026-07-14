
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
    const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://173.0.0.145:3000/api';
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
const BusinessUnitReportPage = () => {
    const location = useLocation();
    const [displayTitle, setDisplayTitle] = useState('');
    const [reportData, setReportData] = useState(null);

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
        const { businessUnits } = location.state || {};

        if (businessUnits && businessUnits.length > 0) {
            setDisplayTitle(businessUnits[0]);
            fetchReportData(businessUnits);
        } else {
            setIsLoading(false);
        }
    }, [location.state]);

    const fetchReportData = async (businessUnits) => {
        setIsLoading(true);
        setError(null);
        const apiClient = createApiClient();

        const requestBody = {
            Bussinessunit: businessUnits,
        };

        try {
            const detailsRes = await apiClient.post('/bunit/BUVacancyDesigReport', requestBody);
            setReportData(detailsRes.data.data || detailsRes.data.content || []);
        } catch (err) {
            console.error("API Fetch Error:", err);
            const errorMessage = err.response?.data?.message || err.message || "An unknown error occurred while fetching data.";
            setError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const { processedRows, grandTotals } = useMemo(() => processHierarchicalData(reportData), [reportData]);
    const hasData = reportData && reportData.length > 0;



// const handleExportToExcel = () => {
//   if (!hasData) return;

//   const worksheetData = [];
//   const merges = [];

//   // --- Main Title ---
//   const mainReportTitle = "Business Unit Vacancy Designation-wise Report";
//   worksheetData.push([mainReportTitle]);
//   merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } });
//   worksheetData.push([]); // Blank line after title

//   // --- Table Headers ---
//   const detailHeaders = [
//     "Business Unit", "Department", "Designation",
//     "Plan", "Actual", "Vacancy", "Total"
//   ];
//   worksheetData.push(detailHeaders);

//   // --- Data Rows ---
//   processedRows.forEach(row => {
//     const total =
//       (parseInt(row.TotalPlan || 0) || 0) +
//       (parseInt(row.Actual || 0) || 0) +
//       (parseInt(row.Vacancy || 0) || 0);

//     worksheetData.push([
//       row.BusinessUnit || "",
//       row.Department || "",
//       row.Designation || "",
//       row.TotalPlan || 0,
//       row.Actual || 0,
//       row.Vacancy || 0,
//       total
//     ]);
//   });

//   // --- Grand Total Row ---
//   const grandTotalRowIndex = worksheetData.length;
//   worksheetData.push([
//     "Grand Total", "", "", "", "","",
//      grandTotals.Vacancy
//   ]);
//   merges.push({ s: { r: grandTotalRowIndex, c: 0 }, e: { r: grandTotalRowIndex, c: 5 } });

//   // --- Add spacing before footer (3 blank lines) ---
//   worksheetData.push([]);
//   worksheetData.push([]);
//   worksheetData.push([]);

//   // --- Footer ---
//   const footerStart = worksheetData.length;
//   worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
//   worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);
//   merges.push({ s: { r: footerStart, c: 0 }, e: { r: footerStart, c: 1 } });
//   merges.push({ s: { r: footerStart + 1, c: 0 }, e: { r: footerStart + 1, c: 1 } });

//   // --- Convert Data to Sheet ---
//   const ws = XLSX.utils.aoa_to_sheet(worksheetData);
//   ws["!merges"] = merges;

//   // --- Set Column Widths ---
//   const maxCols = Math.max(...worksheetData.map(r => r.length));
//   ws["!cols"] = Array(maxCols).fill({ wch: 25 });

//   // --- Apply Styling ---
//   const range = XLSX.utils.decode_range(ws["!ref"]);
//   for (let R = range.s.r; R <= range.e.r; R++) {
//     for (let C = range.s.c; C <= range.e.c; C++) {
//       const cellAddr = XLSX.utils.encode_cell({ r: R, c: C });
//       if (!ws[cellAddr]) continue;

//       let style = {
//         alignment: { vertical: "center", horizontal: "center" },
//         border: {
//           top: { style: "thin" },
//           bottom: { style: "thin" },
//           left: { style: "thin" },
//           right: { style: "thin" }
//         }
//       };

//       // --- Main Title ---
//       if (R === 0) {
//         style.font = { bold: true, sz: 16 };
//         style.alignment = { horizontal: "center", vertical: "center" };
//       }

//       // --- Header Row ---
//       if (detailHeaders.includes(ws[cellAddr].v)) {
//         style.font = { bold: true, color: { rgb: "000000" } };
//         style.fill = { fgColor: { rgb: "D9D9D9" } };
//       }

//       // --- Grand Total ---
//       if (typeof ws[cellAddr].v === "string" && ws[cellAddr].v.includes("Total")) {
//         style.font = { bold: true };
//         style.fill = { fgColor: { rgb: "E6E6E6" } };
//       }

//       // --- Footer ---
//       if (R >= footerStart) {
//         style = {
//           alignment: { vertical: "center", horizontal: "left" },
//           font: { italic: true, color: { rgb: "555555" }, sz: 11 },
//           border: {}
//         };
//       }

//       ws[cellAddr].s = style;
//     }
//   }

//   // --- Create Workbook and Save File ---
//   const wb = XLSX.utils.book_new();
//   XLSX.utils.book_append_sheet(wb, ws, "Business Unit Report");

//   const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
//   saveAs(
//     new Blob([excelBuffer]),
//     `Business_Unit_Report_${new Date().toISOString().slice(0, 10)}.xlsx`
//   );
// };

const handleExportToExcel = () => {
  if (!hasData) return;

  const worksheetData = [];
  const merges = [];

  // --- Main Title ---
  const mainReportTitle = "Business Unit Vacancy Designation-wise Report";
  worksheetData.push([mainReportTitle]);
  merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 6 } });
  worksheetData.push([]); // Blank line after title

  // --- Table Headers ---
  const detailHeaders = [
    "Business Unit", "Department", "Designation",
    "Plan", "Actual", "Vacancy", "Total"
  ];
  worksheetData.push(detailHeaders);

  // --- Data Rows ---
  processedRows.forEach(row => {
    const total =
      (parseInt(row.TotalPlan || 0) || 0) +
      (parseInt(row.Actual || 0) || 0) +
      (parseInt(row.Vacancy || 0) || 0);

    worksheetData.push([
      row.BusinessUnit || "",
      row.Department || "",
      row.Designation || "",
      row.TotalPlan || 0,
      row.Actual || 0,
      row.Vacancy || 0,
      total
    ]);
  });

  // --- Merge logic for Business Unit & Department columns ---
  const dataStartRow = 3; // because title + blank + header rows
  const dataEndRow = worksheetData.length - 1;

  // Helper to merge consecutive same values in one column
  const mergeSameCells = (colIndex) => {
    let start = dataStartRow;
    for (let r = dataStartRow + 1; r <= dataEndRow; r++) {
      const current = worksheetData[r][colIndex];
      const previous = worksheetData[r - 1][colIndex];

      if (current !== previous) {
        if (r - 1 > start) {
          merges.push({ s: { r: start, c: colIndex }, e: { r: r - 1, c: colIndex } });
        }
        start = r;
      } else if (r === dataEndRow) {
        // handle last group
        if (r > start) {
          merges.push({ s: { r: start, c: colIndex }, e: { r: r, c: colIndex } });
        }
      }
    }
  };

  // Apply merging for Business Unit (col 0) and Department (col 1)
  mergeSameCells(0);
  mergeSameCells(1);

  // --- Grand Total Row ---
  const grandTotalRowIndex = worksheetData.length;
  worksheetData.push([
    "Grand Total", "", "", "", "", "",
    grandTotals.Vacancy
  ]);
  merges.push({ s: { r: grandTotalRowIndex, c: 0 }, e: { r: grandTotalRowIndex, c: 5 } });

  // --- Add spacing before footer ---
  worksheetData.push([]);
  worksheetData.push([]);
  worksheetData.push([]);

  // --- Footer ---
  const footerStart = worksheetData.length;
  worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
  worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);
  merges.push({ s: { r: footerStart, c: 0 }, e: { r: footerStart, c: 1 } });
  merges.push({ s: { r: footerStart + 1, c: 0 }, e: { r: footerStart + 1, c: 1 } });

  // --- Convert Data to Sheet ---
  const ws = XLSX.utils.aoa_to_sheet(worksheetData);
  ws["!merges"] = merges;

  // --- Set Column Widths ---
  const maxCols = Math.max(...worksheetData.map(r => r.length));
  ws["!cols"] = Array(maxCols).fill({ wch: 25 });

  // --- Apply Styling ---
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

      // --- Main Title ---
      if (R === 0) {
        style.font = { bold: true, sz: 16 };
        style.alignment = { horizontal: "center", vertical: "center" };
      }

      // --- Header Row ---
      if (detailHeaders.includes(ws[cellAddr].v)) {
        style.font = { bold: true, color: { rgb: "000000" } };
        style.fill = { fgColor: { rgb: "D9D9D9" } };
      }

      // --- Grand Total ---
      if (typeof ws[cellAddr].v === "string" && ws[cellAddr].v.includes("Total")) {
        style.font = { bold: true };
        style.fill = { fgColor: { rgb: "E6E6E6" } };
      }

      // --- Footer ---
      if (R >= footerStart) {
        style = {
          alignment: { vertical: "center", horizontal: "left" },
          font: { italic: true, color: { rgb: "555555" }, sz: 11 },
          border: {}
        };
      }

      ws[cellAddr].s = style;
    }
  }

  // --- Create Workbook and Save File ---
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Business Unit Report");

  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  saveAs(
    new Blob([excelBuffer]),
    `Business_Unit_Report_${new Date().toISOString().slice(0, 10)}.xlsx`
  );
};


 








    const exportToPDF = () => {
        if (!hasData) return;
        const fileName = prompt('Enter file name for PDF:', `Business_Unit_Report_${displayTitle}`);
        if (!fileName) return;

        const doc = new jsPDF({ orientation: 'landscape' });
        let lastY = 22;
        doc.setFontSize(14);
        doc.setFont('helvetica', 'bold');
        const title = `Business Unit Report for ${displayTitle}`;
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

        // --- Plan vs Actual Details Table for PDF ---
        const detailHeaders = [
            "Business Unit", "Department", "Category", "Sub-Category",
            "Designation", "Plan", "Actual", "Employee ID", "Employee Name"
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
                    i === 0 ? { content: String(row.BusinessUnit || ''), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: String(row.Department || ''), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: String(row.Category || 'N/A'), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: subCategoryContent, rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: String(row.Designation || ''), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'left' } } : '',
                    i === 0 ? { content: String(row.TotalPlan || 0), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'center' } } : '',
                    i === 0 ? { content: String(row.Actual || 0), rowSpan: row.trCount, styles: { valign: 'middle', halign: 'center' } } : '',
                    String(empIds[i] || ''),
                    String(empNames[i] || '')
                ]);
            }
        });

        detailBody.push([
            { content: "Grand Total", colSpan: 5, styles: { fontStyle: 'bold', fillColor: [230, 230, 230], halign: 'center' } },
            String(grandTotals.Plan),
            String(grandTotals.Actual),
            { content: "", colSpan: 2 }
        ]);

        addTableToPdf(
            'Plan vs Actual Details',
            detailHeaders,
            detailBody,
            {
                0: { halign: 'left' }, 1: { halign: 'left' }, 2: { halign: 'left' },
                3: { halign: 'left' }, 4: { halign: 'left' }
            }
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
                        <h3 className="fw-bold mb-0">Business Unit Vacancy designation-wise Report</h3>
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
                                    Business Unit Vacancy designation-wise Report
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
                    <div className="card-body border-top">
                        <h5 className="mb-2 fw-bold">Bussiness Unit Vacancy Details</h5>
                        <div className="table-responsive" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                            <table id="summary-table" className="table table-bordered table-sm">
                                <thead className="table-light text-center" style={{ position: 'sticky', top: 0 }}>
                                    <tr>
                                        <th>Business Unit</th>
                                        <th>Department</th>
                                        <th>Designation</th>
                                        <th>Plan</th>
                                        <th>Actual</th>
                                        <th>Matched</th>
                                        <th>Excess</th>
                                        <th>Vacancy</th>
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
                                                    <td rowSpan={row.spans.BusinessUnit} className="text-start ps-2 align-middle">
                                                        {row.BusinessUnit}
                                                    </td>
                                                )}

                                                {empIndex === 0 && (
                                                    <>
                                                        <td rowSpan={row.trCount} className="text-start ps-2 align-middle">{row.Department}</td>
                                                        <td rowSpan={row.trCount} className="text-start ps-2 align-middle">{row.Designation}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.TotalPlan}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.Actual}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.Matched || '0'}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.Excess || '0'}</td>
                                                        <td rowSpan={row.trCount} className="text-center align-middle">{row.Vacancy || '0'}</td>
                                                    </>
                                                )}
                                            </tr>
                                        ));
                                    }) : (
                                        <tr><td colSpan="8">No details found.</td></tr>
                                    )}
                                </tbody>

                                {hasData && (
                                    <tfoot className="table-secondary fw-bold text-center">
                                        <tr>
                                            <td colSpan="7">Grand Total</td>
                                            <td>{grandTotals.Vacancy}</td>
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

export default BusinessUnitReportPage;