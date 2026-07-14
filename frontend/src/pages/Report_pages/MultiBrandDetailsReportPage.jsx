// src /pages/Report_pages/MultiBrandDetailsReportpage.jsx

import { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import * as XLSX from "xlsx-js-style";
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';

import "../../style/ReportPage.css";

// --- Helper Components & Functions ---

const Loader = ({ message = "Loading Report Data..." }) => (
  <div className="d-flex justify-content-center align-items-center p-5">
    <div className="spinner-border text-primary me-3" role="status">
      <span className="visually-hidden">{message}</span>
    </div>
    <span className="fs-5">{message}</span>
  </div>
);

// --- Data Processing Functions ---

const processSummaryData = (reportData) => {
  if (!reportData || reportData.length === 0) {
    return { processedSummaryRows: [], summaryTotals: { Plan: 0, Actual: 0, Matched: 0, Vacancy: 0, Excess: 0 } };
  }

  const dataInBackendOrder = [...reportData];
  const summaryTotals = { Plan: 0, Actual: 0, Matched: 0, Vacancy: 0, Excess: 0 };

  dataInBackendOrder.forEach(row => {
    summaryTotals.Plan += Number(row.TotalPlan) || 0;
    summaryTotals.Actual += Number(row.Actual) || 0;
    summaryTotals.Matched += Number(row.Matched) || 0;
    summaryTotals.Vacancy += Number(row.Vacancy) || 0;
    summaryTotals.Excess += Number(row.Excess) || 0;
  });

  const processedSummaryRows = dataInBackendOrder.map(item => ({
    ...item,
    spans: { Brand: 1, BusinessUnit: 1, Group_Name: 1 }
  }));

  for (let i = processedSummaryRows.length - 2; i >= 0; i--) {
    const current = processedSummaryRows[i];
    const next = processedSummaryRows[i + 1];

    if (current.Brand === next.Brand) {
      current.spans.Brand += next.spans.Brand;
      next.spans.Brand = 0;
      if (current.BusinessUnit === next.BusinessUnit) {
        current.spans.BusinessUnit += next.spans.BusinessUnit;
        next.spans.BusinessUnit = 0;
        if (current.Group_Name === next.Group_Name) {
          current.spans.Group_Name += next.spans.Group_Name;
          next.spans.Group_Name = 0;
        }
      }
    }
  }

  return { processedSummaryRows, summaryTotals };
};

const processHierarchicalData = (reportData) => {
  if (!reportData || reportData.length === 0) {
    return { processedRows: [], grandTotals: { Plan: 0, Actual: 0, Vacancy: 0, Excess: 0 } };
  }

  const dataInBackendOrder = [...reportData];
  const grandTotals = { Plan: 0, Actual: 0, Vacancy: 0, Excess: 0 };

  dataInBackendOrder.forEach(row => {
    grandTotals.Plan += Number(row.TotalPlan) || 0;
    grandTotals.Actual += Number(row.Actual) || 0;
    grandTotals.Vacancy += Number(row.Vacancy) || 0;
    grandTotals.Excess += Number(row.Excess) || 0;
  });

  const processedRows = dataInBackendOrder.map(item => {
    const empIds = (item.EmployeeIDs || "").toString().split(',').map(e => e.trim()).filter(Boolean);
    const empNames = (item.EmployeeNames || "").toString().split(',').map(e => e.trim()).filter(Boolean);
    const subTexts = (item.SubTexts || "").toString().split(',').map(e => e.trim()).filter(Boolean); // Process SubTexts

    const visualRowCount = Math.max(empIds.length, 1);

    return {
      ...item,
      visualRowCount,
      empIds,
      empNames,
      subTexts, // Include subTexts in the processed item
      spans: {
        Brand: visualRowCount,
        BusinessUnit: visualRowCount,
        Group_Name: visualRowCount,
        Department: visualRowCount,
        Category: visualRowCount,
        SubCategory: visualRowCount,
      }
    };
  });

  for (let i = processedRows.length - 2; i >= 0; i--) {
    const current = processedRows[i];
    const next = processedRows[i + 1];

    if (current.Brand === next.Brand) {
      current.spans.Brand += next.spans.Brand;
      next.spans.Brand = 0;
      if (current.BusinessUnit === next.BusinessUnit) {
        current.spans.BusinessUnit += next.spans.BusinessUnit;
        next.spans.BusinessUnit = 0;
        if (current.Group_Name === next.Group_Name) {
          current.spans.Group_Name += next.spans.Group_Name;
          next.spans.Group_Name = 0;
          if (current.Department === next.Department) {
            current.spans.Department += next.spans.Department;
            next.spans.Department = 0;
            if (current.Category === next.Category) {
              current.spans.Category += next.spans.Category;
              next.spans.Category = 0;
              if (current.SubCategory === next.SubCategory) {
                current.spans.SubCategory += next.spans.SubCategory;
                next.spans.SubCategory = 0;
              }
            }
          }
        }
      }
    }
  }

  return { processedRows, grandTotals };
};

// --- MAIN COMPONENT ---
const MultiBrandDetailsReportPage = () => {
  const location = useLocation();
  const [selectedDivision, setSelectedDivision] = useState(null);
  const [detailReportData, setDetailReportData] = useState([]);
  const [summaryReportData, setSummaryReportData] = useState([]);
  const [excessPlanData, setExcessPlanData] = useState([]);
  const [excesszeroPlanData, setExcesszeroPlanData] = useState([]);
  const [excessWithoutPlanData, setExcessWithoutPlanData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userInfo, setUserInfo] = useState({ empId: 'N/A', username: 'User' });
  const [currentTime, setCurrentTime] = useState(new Date());
  const [serverHost, setServerHost] = useState('');

  const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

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
      } catch (err) {
        console.error("JWT decode failed:", err);
      }
    }
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const { selectedGroups, division } = location.state || {};
    if (selectedGroups && selectedGroups.length > 0 && division) {
      setSelectedDivision(division);
      fetchReportData(selectedGroups, division);
    } else {
      // setError("No Designation Groups or Division were provided. Please go back and select the required filters.");
      setIsLoading(false);
    }
  }, [location.state]);

  const fetchReportData = async (groups, division) => {
    setIsLoading(true);
    setError(null);
    const token = localStorage.getItem('authToken');
    if (!token) {
      setError("Authentication token not found. Please log in again.");
      setIsLoading(false);
      return;
    }

    try {
      const endpoints = {
        details: 'designation-summary',
        summary: 'designation-details',
        excessPlan: 'designationexcess-plan',
        excesszeroPlan: 'designationexcesszero-plan',
        excessWithoutPlan: 'designationexcess-without-plan'
      };

      const fetchAndParse = async (endpoint) => {
        const res = await fetch(`${VITE_API_BASE_URL}/design/${endpoint}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
          body: JSON.stringify({
            // ✅ FIXED: Convert the 'groups' array into a comma-separated string
            Group_Name: groups.join(','),
            Division: division
          })
        });

        if (!res.ok) {
          const text = await res.text();
          throw new Error(`Request to ${endpoint} failed with status ${res.status}: ${text}`);
        }

        const json = await res.json();
        return json.success ? (json.data || json.content || []) : [];
      };

      const [
        detailsData,
        summaryData,
        excessPlan,
        excesszeroPlan,
        excessWithoutPlan
      ] = await Promise.all([
        fetchAndParse(endpoints.details),
        fetchAndParse(endpoints.summary),
        fetchAndParse(endpoints.excessPlan),
        fetchAndParse(endpoints.excesszeroPlan),
        fetchAndParse(endpoints.excessWithoutPlan)
      ]);

      setDetailReportData(detailsData);
      setSummaryReportData(summaryData);
      setExcessPlanData(excessPlan);
      setExcesszeroPlanData(excesszeroPlan)
      setExcessWithoutPlanData(excessWithoutPlan);

    } catch (err) {
      console.error("Data fetch error:", err);
      setError(`Failed to load report data: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const { processedSummaryRows, summaryTotals } = useMemo(
    () => processSummaryData(summaryReportData),
    [summaryReportData]
  );
  const { processedRows, grandTotals } = useMemo(
    () => processHierarchicalData(detailReportData),
    [detailReportData]
  );
  const hasData = (detailReportData && detailReportData.length > 0) || (summaryReportData && summaryReportData.length > 0);


  // --- EXPORT FUNCTIONS ---
  const handleExportToExcel = () => {
    if (!hasData) return;

    const worksheetData = [];
    const merges = [];
    const mainReportTitle = `Multi-Brand Designation Group Details`;

    // --- Main Title ---
    worksheetData.push([mainReportTitle]);
    merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } });
    worksheetData.push([]);

    // --- Brand Summary Table ---
    if (summaryReportData.length > 0) {
      const summaryTitle = "Brand Summary";
      const summaryHeaders = ["Brand Name",
        // "Business Unit",
        "Group Name", "Plan", "Actual", "Matched", "Vacancy", "Excess"];

      let tableStartRow = worksheetData.length;
      worksheetData.push([summaryTitle]);
      merges.push({ s: { r: tableStartRow, c: 0 }, e: { r: tableStartRow, c: summaryHeaders.length - 1 } });
      worksheetData.push(summaryHeaders);

      let summaryDataStartRow = worksheetData.length;
      summaryReportData.forEach((item) => {
        worksheetData.push([
          item.Brand,
          // item.BusinessUnit,
          item.Group_Name,
          // item.Designation,
          item.TotalPlan,
          item.Actual,
          item.Matched,
          item.Vacancy,
          item.Excess
        ]);
      });

      // Merge Brand/BU/Group if repeated
      const colIndexes = {
        Brand: 0,
        //  BusinessUnit: 1,
        Group_Name: 1
      };
      Object.keys(colIndexes).forEach((colKey) => {
        const col = colIndexes[colKey];
        let start = summaryDataStartRow;
        let prev = worksheetData[start][col];
        for (let r = summaryDataStartRow + 1; r < worksheetData.length; r++) {
          const val = worksheetData[r][col];
          if (val !== prev) {
            if (r - start > 1) merges.push({ s: { r: start, c: col }, e: { r: r - 1, c: col } });
            start = r;
            prev = val;
          }
        }
        if (worksheetData.length - start > 1) merges.push({ s: { r: start, c: col }, e: { r: worksheetData.length - 1, c: col } });
      });

      // Totals row
      worksheetData.push([
        "Total", "",
        summaryTotals.Plan,
        summaryTotals.Actual,
        summaryTotals.Matched,
        summaryTotals.Vacancy,
        summaryTotals.Excess
      ]);
      merges.push({ s: { r: worksheetData.length - 1, c: 0 }, e: { r: worksheetData.length - 1, c: 1 } });

      worksheetData.push([]);
      worksheetData.push([]);
    }

    // --- Plan vs Actual Detail Table ---
    const detailHeaders = [
      "Brand",
      "Business Unit",
      "Group Name",
      "Department", "Category", "Sub-Category", "Designation", "Plan", "Actual", "Employee ID", "Employee Name"];
    if (processedRows.length > 0) {
      const detailTitle = "Plan vs Actual Detail";
      let tableStartRow = worksheetData.length;
      worksheetData.push([detailTitle]);
      merges.push({ s: { r: tableStartRow, c: 0 }, e: { r: tableStartRow, c: detailHeaders.length - 1 } });
      worksheetData.push(detailHeaders);

      let detailDataStartRow = worksheetData.length;
      processedRows.forEach((row) => {
        const ids = (row.empIds || "").toString().split(",").map(s => s.trim());
        const names = (row.empNames || "").toString().split(",").map(s => s.trim());
        const subTexts = (row.subTexts || []).map(s => s.trim()); // Get subTexts here

        for (let i = 0; i < row.visualRowCount; i++) {
          const subCategoryValue = row.SubCategory || "N/A";
          const currentSubText = subTexts[i] ? ` / ${subTexts[i]}` : ""; // Get specific subtext

          if (i === 0) {
            worksheetData.push([
              row.Brand, row.BusinessUnit, row.Group_Name, row.Department, row.Category || "N/A",
              `${subCategoryValue}${currentSubText}`, // Combine SubCategory and SubText
              row.Designation, row.TotalPlan, row.Actual,
              ids[i] || "", names[i] || ""
            ]);
          } else {
            // For merged rows, only the first row should have the combined SubCategory, subsequent are empty
            worksheetData.push(Array(5).fill("").concat([
              "", // SubCategory cell for subsequent rows in a merged block
              "", "", "", ids[i] || "", names[i] || ""
            ]));
          }
        }

        // Merge spans
        const spanCols = ["Brand", "BusinessUnit", "Group_Name", "Department", "Category", "SubCategory"];
        spanCols.forEach((colKey, idx) => {
          if (row.spans[colKey] > 1) {
            merges.push({ s: { r: detailDataStartRow, c: idx }, e: { r: detailDataStartRow + row.spans[colKey] - 1, c: idx } });
          }
        });

        // Merge Designation, Plan, Actual if visualRowCount > 1
        if (row.visualRowCount > 1) {
          // Columns for Designation, Plan, Actual are 6, 7, 8
          for (let col = 6; col <= 8; col++) {
            merges.push({ s: { r: detailDataStartRow, c: col }, e: { r: detailDataStartRow + row.visualRowCount - 1, c: col } });
          }
        }
        detailDataStartRow += row.visualRowCount;
      });

      worksheetData.push(["Grand Total", "", "", "", "", "", "", grandTotals.Plan, grandTotals.Actual, "", ""]);
      merges.push({ s: { r: worksheetData.length - 1, c: 0 }, e: { r: worksheetData.length - 1, c: 6 } });

      worksheetData.push([]);
      worksheetData.push([]);
    }

    // --- Excess Tables ---
    const addExcessTable = (title, data) => {
      if (!data || data.length === 0) return;
      const headers = ["Brand Name", "Group Name", "Department", "Designation", "Employee ID", "Employee Name"];
      const startRow = worksheetData.length;
      worksheetData.push([title]);
      merges.push({ s: { r: startRow, c: 0 }, e: { r: startRow, c: headers.length - 1 } });
      worksheetData.push(headers);

      let dataStartRow = worksheetData.length;
      data.forEach((item) => {
        worksheetData.push([item.Brand, item.Group_Name, item.Department, item.Designation, item.EmployeeID, item.Name]);
      });

      // --- Merge Business Unit and Group Name when repeated ---
      [0, 1].forEach((col) => {
        let start = dataStartRow;
        let prev = worksheetData[start][col];
        for (let r = dataStartRow + 1; r < worksheetData.length; r++) {
          const val = worksheetData[r][col];
          if (val !== prev) {
            if (r - start > 1) merges.push({ s: { r: start, c: col }, e: { r: r - 1, c: col } });
            start = r;
            prev = val;
          }
        }
        if (worksheetData.length - start > 1) merges.push({ s: { r: start, c: col }, e: { r: worksheetData.length - 1, c: col } });
      });

      worksheetData.push([]);
      worksheetData.push([]);
    };

    addExcessTable("Excess Plan", excessPlanData);
    addExcessTable("Excess zero Plan", excesszeroPlanData);
    addExcessTable("Excess without Plan", excessWithoutPlanData);

    // --- Footer ---
    const footerStartRow = worksheetData.length;
    worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
    worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);

    // --- Build Worksheet ---
    const ws = XLSX.utils.aoa_to_sheet(worksheetData);
    ws["!merges"] = merges;
    ws["!cols"] = Array(detailHeaders.length).fill({ wch: 25 });

    // --- Apply Styles ---
    const range = XLSX.utils.decode_range(ws["!ref"]);
    for (let R = range.s.r; R <= range.e.r; R++) {
      for (let C = range.s.c; C <= range.e.c; C++) {
        const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
        if (!ws[cellAddress]) continue;

        let style;

        // --- Footer rows: no border, no bold ---
        if (R >= footerStartRow) {
          style = {
            alignment: { vertical: "center", horizontal: "left" }, // plain text
            font: { italic: true }
          };
        }
        // --- All other rows: add border ---
        else {
          style = {
            border: {
              top: { style: "thin" },
              bottom: { style: "thin" },
              left: { style: "thin" },
              right: { style: "thin" }
            },
            alignment: { vertical: "center", horizontal: "center" }
          };

          // Main Title
          if (R === 0) style.font = { bold: true, sz: 16 };
          // Section Titles
          else if (["Brand Summary", "Plan vs Actual Detail", "Excess Plan", "Excess zero Plan", "Excess without Plan"].includes(ws[cellAddress].v)) {
            style.font = { bold: true, sz: 12 };
            style.fill = { fgColor: { rgb: "BDD7EE" } };
          }
          // Header Rows
          else if (["Brand Name", "Brand", "Business Unit", "Group Name", "Department", "Category", "Sub-Category", "Designation", "Plan", "Actual", "Matched", "Vacancy", "Excess", "Employee ID", "Employee Name"].includes(ws[cellAddress].v)) {
            style.font = { bold: true };
            style.fill = { fgColor: { rgb: "D9D9D9" } };
          }
          // Totals / Grand Total
          else if (typeof ws[cellAddress].v === "string" && ws[cellAddress].v.includes("Total")) {
            style.font = { bold: true };
            style.fill = { fgColor: { rgb: "D9D9D9" } };
          }
        }

        // Left-align designation (only for non-footer rows)
        if (C === detailHeaders.indexOf("Designation") && R < footerStartRow) {
          style.alignment.horizontal = "left";
        }
        // Left-align Sub-Category
        if (C === detailHeaders.indexOf("Sub-Category") && R < footerStartRow) {
          style.alignment.horizontal = "left";
        }


        ws[cellAddress].s = style;
      }
    }


    // --- Save Workbook ---
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Multi-Brand Report");
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(new Blob([excelBuffer]), `Multi-Brand_Designation_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  const exportToPDF = () => {
    if (!hasData) return;

    // const defaultFileName = `Multi-Brand_Report_${new Date().toISOString().slice(0, 10)}`;
    // const fileName = prompt('Enter file name for PDF:', defaultFileName);
    // if (!fileName) return;
     const fileName = `Multi-Brand Designation Group Details`; 
    const doc = new jsPDF({ orientation: 'landscape' });
    let lastY = 22;

    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    const title = `Multi-Brand Designation Group Detail Report`;
    doc.text(title, doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });

    const addTableToPdf = (title, tableId) => {
      const tableElement = document.getElementById(tableId);
      if (!tableElement) {
        console.warn(`PDF Export Warning: Table with ID '${tableId}' not found.`);
        return;
      };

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

      autoTable(doc, {
        html: `#${tableId}`,
        startY: lastY + 5,
        theme: 'grid',
        headStyles: {
          fillColor: [199, 234, 216],
          textColor: [0, 0, 0],
          fontStyle: 'bold',
          lineColor: [0, 0, 0],
          lineWidth: 0.2,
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
          textColor: [0, 0, 0],  // black text for all cells
        }
      });
      lastY = doc.lastAutoTable.finalY;
    };

    addTableToPdf('Brand Summary', 'brand-summary-table');
    addTableToPdf('Plan vs Actual Details', 'plan-details-table');
    addTableToPdf('Excess', 'excess-plan-table');
    addTableToPdf('Excess Zero plan', 'excess-zero-plan-table');
    addTableToPdf('Excess without Plan', 'excess-without-plan-table');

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
      <div className="sticky-page-header ">
        <div className="sticky-page-header-content">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <h3 className="fw-bold mb-0">
              Multi-Brand Designation Group Details
            </h3>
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
                  Multi-Brand Designation Group Details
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
        <div className="card mt-2">
          <div className="card-body ">
            <h5 className="mb-2 fw-bold">Brand Summary</h5>
            <div className="table-responsive" style={{ maxHeight: "50vh", overflowY: "auto" }}>
              <table id="brand-summary-table" className="table table-bordered table-sm">
                <thead className="table-light text-center" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                  <tr>
                    <th>Brand Name</th>
                    <th>Group Name</th>
                    {/* <th>Designation</th> */}
                    <th>Plan</th>
                    <th>Actual</th>
                    <th>Matched</th>
                    <th>Vacancy</th>
                    <th>Excess</th>
                  </tr>
                </thead>
                <tbody className="text-center align-middle">
                  {processedSummaryRows.length > 0 ? processedSummaryRows.map((row, idx) => (
                    <tr key={`summary-${idx}`}>
                      {row.spans.Brand > 0 && <td rowSpan={row.spans.Brand} className="text-start ps-2 align-middle">{row.Brand}</td>}
                      {row.spans.Group_Name > 0 && <td rowSpan={row.spans.Group_Name} className="text-start ps-2 align-middle">{row.Group_Name}</td>}
                      {/* <td className="text-start ps-2">{row.Designation}</td> */}
                      <td>{row.TotalPlan}</td><td>{row.Actual}</td><td>{row.Matched}</td><td>{row.Vacancy}</td><td>{row.Excess}</td>
                    </tr>
                  )) : <tr><td colSpan="7" className="text-center p-4">No summary data available.</td></tr>}
                </tbody>
                {processedSummaryRows.length > 0 && (
                  <tfoot className="table-secondary fw-bold text-center">
                    <tr>
                      <td colSpan="2">Total</td>
                      <td>{summaryTotals.Plan}</td><td>{summaryTotals.Actual}</td><td>{summaryTotals.Matched}</td><td>{summaryTotals.Vacancy}</td><td>{summaryTotals.Excess}</td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          <div className="card-body border-top">
            <h5 className="mb-2 fw-bold">Plan vs Actual Details</h5>
            <div className="table-responsive" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              <table id="plan-details-table" className="table table-bordered table-sm">
                <thead className="table-light text-center" style={{ position: 'sticky', top: 0, zIndex: 1 }}>
                  <tr>
                    <th>Brand</th><th>Business Unit</th><th>Group</th><th>Department</th><th>Category</th>
                    <th>Sub_Category</th><th>Designation</th><th>Plan</th><th>Actual</th>
                    <th>Employee ID</th><th>Employee Name</th>
                  </tr>
                </thead>
                <tbody className="align-middle">
                  {processedRows.length > 0 ? processedRows.flatMap((row, index) =>
                    Array.from({ length: row.visualRowCount }).map((_, empIndex) => (
                      <tr key={`${index}-${empIndex}`}>
                        {empIndex === 0 && row.spans.Brand > 0 && <td rowSpan={row.spans.Brand} className="text-start ps-2 align-middle">{row.Brand}</td>}
                        {empIndex === 0 && row.spans.BusinessUnit > 0 && <td rowSpan={row.spans.BusinessUnit} className="text-start ps-2 align-middle">{row.BusinessUnit}</td>}
                        {empIndex === 0 && row.spans.Group_Name > 0 && <td rowSpan={row.spans.Group_Name} className="text-start ps-2 align-middle">{row.Group_Name}</td>}
                        {empIndex === 0 && row.spans.Department > 0 && <td rowSpan={row.spans.Department} className="text-start ps-2 align-middle">{row.Department}</td>}
                        {empIndex === 0 && row.spans.Category > 0 && <td rowSpan={row.spans.Category} className="text-start ps-2 align-middle">{row.Category || 'N/A'}</td>}
                        {empIndex === 0 && row.spans.SubCategory > 0 && (
                          <td rowSpan={row.spans.SubCategory} className="text-start ps-2 align-middle">
                            {row.SubCategory || 'N/A'}
                            {row.subTexts[empIndex] && (
                              <span className="text-muted small"> / {row.subTexts[empIndex]}</span>
                            )}
                          </td>
                        )}
                        {empIndex === 0 && (
                          <>
                            <td rowSpan={row.visualRowCount} className="text-start ps-2 align-middle">{row.Designation}</td>
                            <td rowSpan={row.visualRowCount} className="text-center align-middle">{row.TotalPlan}</td>
                            <td rowSpan={row.visualRowCount} className="text-center align-middle">{row.Actual}</td>
                          </>
                        )}
                        <td className="text-start">{row.empIds[empIndex] || ""}</td>
                        <td className="text-start">{row.empNames[empIndex] || ""}</td>
                      </tr>
                    ))
                  ) : <tr><td colSpan="11" className="text-center p-4">No details available.</td></tr>}
                </tbody>
                {processedRows.length > 0 && (
                  <tfoot className="table-secondary fw-bold text-center">
                    <tr>
                      <td colSpan="7">Grand Total</td>
                      <td>{grandTotals.Plan}</td>
                      <td>{grandTotals.Actual}</td>
                      <td colSpan="2"></td>
                    </tr>
                  </tfoot>
                )}
              </table>
            </div>
          </div>

          <div className="card-body border-top">
            <h5 className="mb-2 fw-bold">Excess Plan - {excessPlanData ? excessPlanData.length : 0}</h5>
            <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
              <table id="excess-plan-table" className="table table-bordered table-sm text-center">
                <thead className="table-light">
                  <tr><th>Brand Name</th><th>Group Name</th><th>Department</th><th>Designation</th><th>Employee ID</th><th>Employee Name</th></tr>
                </thead>
                <tbody>
                  {excessPlanData && excessPlanData.length > 0 ? excessPlanData.map((i, idx) => (
                    <tr key={`excess-plan-${idx}`}><td>{i.Brand}</td><td>{i.Group_Name}</td><td>{i.Department}</td><td>{i.Designation}</td><td>{i.EmployeeID}</td><td>{i.Name}</td></tr>
                  )) : <tr><td colSpan="6">No planned excess.</td></tr>}
                </tbody>
              </table>
            </div>

            <h5 className="mb-2 mt-3 fw-bold">Excess Zero Plan - {excesszeroPlanData ? excesszeroPlanData.length : 0}</h5>
            <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
              <table id="excess-zero-plan-table" className="table table-bordered table-sm text-center">
                <thead className="table-light">
                  <tr><th>Brand Name</th><th>Group Name</th><th>Department</th><th>Designation</th><th>Employee ID</th><th>Employee Name</th></tr>
                </thead>
                <tbody>
                  {excesszeroPlanData && excesszeroPlanData.length > 0 ? excesszeroPlanData.map((i, idx) => (
                    <tr key={`excess-zero-plan-${idx}`}><td>{i.Brand}</td><td>{i.Group_Name}</td><td>{i.Department}</td><td>{i.Designation}</td><td>{i.EmployeeID}</td><td>{i.Name}</td></tr>
                  )) : <tr><td colSpan="6">No zero plan excess.</td></tr>}
                </tbody>
              </table>
            </div>

            <h5 className="mb-2 mt-3 fw-bold">Excess Without Plan - {excessWithoutPlanData ? excessWithoutPlanData.length : 0}</h5>
            <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
              <table id="excess-without-plan-table" className="table table-bordered table-sm text-center">
                <thead className="table-light">
                  <tr><th>Brand Name</th><th>Group Name</th><th>Department</th><th>Designation</th><th>Employee ID</th><th>Employee Name</th></tr>
                </thead>
                <tbody>
                  {excessWithoutPlanData && excessWithoutPlanData.length > 0 ? excessWithoutPlanData.map((i, idx) => (
                    <tr key={`excess-no-plan-${idx}`}><td>{i.Brand}</td><td>{i.Group_Name}</td><td>{i.Department}</td><td>{i.Designation}</td><td>{i.EmployeeID}</td><td>{i.Name}</td></tr>
                  )) : <tr><td colSpan="6">No excess without plan.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MultiBrandDetailsReportPage;