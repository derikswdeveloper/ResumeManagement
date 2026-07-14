
// src/pages/SingleBrandReportPage.jsx 

import React, { useState, useEffect, useMemo } from 'react';
import { Link, useLocation } from "react-router-dom";
import * as XLSX from "xlsx-js-style";
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { jwtDecode } from 'jwt-decode';
import axios from 'axios';


// --- Helper Components & Functions ---

const Loader = ({ message = "Loading..." }) => (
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
      grandTotals: { Plan: 0, Actual: 0, Vacancy: 0, Excess: 0 }
    };
  }

  const dataInBackendOrder = [...reportData];

  const grandTotals = dataInBackendOrder.reduce((acc, row) => {
    acc.Plan += parseInt(row.TotalPlan, 10) || 0;
    acc.Actual += parseInt(row.Actual, 10) || 0;
    acc.Vacancy += parseInt(row.Vacancy, 10) || 0;
    acc.Excess += parseInt(row.Excess, 10) || 0;
    return acc;
  }, { Plan: 0, Actual: 0, Vacancy: 0, Excess: 0 });

  const processedRows = dataInBackendOrder.map(item => {
    const empIds = item.EmployeeID ? item.EmployeeID.toString().split(",").filter(Boolean) : [];
    const empNames = item.EmployeeName ? item.EmployeeName.toString().split(",").filter(Boolean) : [];
    // Process SubTexts as an array
    const subTexts = item.SubTexts ? item.SubTexts.toString().split(",").map(s => s.trim()).filter(Boolean) : [];

    const trCount = Math.max(1, empIds.length);

    return {
      ...item,
      trCount: trCount,
      empIds: empIds,
      empNames: empNames,
      subTexts: subTexts,
      spans: {
        BusinessUnit: trCount,
        Group_Name: trCount,
        Department: trCount,
        Category: trCount,
        SubCategory: trCount
      }
    };
  });

  for (let i = processedRows.length - 2; i >= 0; i--) {
    const current = processedRows[i];
    const next = processedRows[i + 1];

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

  return { processedRows, grandTotals };
};

// --- Main Component ---
const SingleBrandReportPage = () => {
  const location = useLocation();
  const [selectedBrand, setSelectedBrand] = useState('');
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
        setUserInfo({
          empId: decoded.empId || 'N/A',
          username: decoded.name || 'User'
        });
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
    const { brand, groups } = location.state || {};
    if (brand && Array.isArray(groups) && groups.length > 0) {
      setSelectedBrand(brand);
      fetchReportData(brand, groups);
    } else {
      // setError("Brand and Designation Groups must be selected from the sidebar.");
      setIsLoading(false);
    }
  }, [location.state]);

  const fetchReportData = async (brand, groups) => {
    setIsLoading(true);
    setError(null);
    // Ensure you have VITE_API_BASE_URL in your .env file
    const VITE_API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://173.0.0.145:3000/api';
    const token = localStorage.getItem('authToken');

    const fetchPostData = async (endpoint) => {
      const url = `${VITE_API_BASE_URL}/design/${endpoint}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          // ✅ *** CORRECTION ***
          // The backend API expects the key `brandName` (camelCase).
          // The previous code was sending `BrandName` (PascalCase), causing an error.
          brandName: brand,
          Group_Name: groups.join(',')
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`API error for ${endpoint}: ${response.status} ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      if (result.success) {
        // Backend uses both 'content' and 'data' keys, this handles both cases.
        return result.content || result.data || [];
      } else {
        console.warn(`API call to ${endpoint} was not successful: ${result.message}`);
        return [];
      }
    };

    try {
      const [summary, excess, excessZero, excessWithout, excessTotal] = await Promise.all([
        fetchPostData('designation_summary'),
        fetchPostData('excess-plan'),
        fetchPostData('excess-zeroplan'),
        fetchPostData('excess-withoutplan'),
        fetchPostData('excess-total')
      ]);
      setReportData(summary);
      setExcessPlanData(excess);
      setExcessZeroPlanData(excessZero);
      setExcessWithoutPlanData(excessWithout);
      setExcessTotalData(excessTotal);
    } catch (err) {
      console.error("API Fetch Error:", err);
      setError(err.message || "An unknown error occurred while fetching data.");
    } finally {
      setIsLoading(false);
    }
  };

  const businessUnitSummary = useMemo(() => {
    if (!excessTotalData || excessTotalData.length === 0) return [];
    const summary = {};
    excessTotalData.forEach(item => {
      const key = `${item.BrandName}|${item.Group_Name}|${item.Designation}`;
      if (!summary[key]) {
        summary[key] = {
          BrandName: item.BrandName,
          Group_Name: item.Group_Name,
          Designation: item.Designation,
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

  const hasData = reportData && reportData.length > 0;
  const { processedRows, grandTotals } = useMemo(() => processHierarchicalData(reportData), [reportData]);


  // const handleExportToExcel = () => {
  //   if (!businessUnitSummary?.length && !processedRows?.length) return;

  //   const worksheetData = [];
  //   const merges = [];
  //   const mainReportTitle = `Single-Brand Report for ${selectedBrand}`;

  //   // --- Main Title ---
  //   worksheetData.push([mainReportTitle]);
  //   merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } });
  //   worksheetData.push([]);

  //   // --- Brand Summary Table ---
  //   const buSummaryTitle = "Brand Summary";
  //   const buSummaryHeaders = ["Brand Name", "Group Name", "Designation", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
  //   let tableStartRow = worksheetData.length;

  //   worksheetData.push([buSummaryTitle]);
  //   merges.push({ s: { r: tableStartRow, c: 0 }, e: { r: tableStartRow, c: buSummaryHeaders.length - 1 } });
  //   worksheetData.push(buSummaryHeaders);

  //   businessUnitSummary.forEach(item => {
  //     worksheetData.push([
  //       item.BrandName,
  //       item.Group_Name,
  //       item.Designation,
  //       item.TotalPlan,
  //       item.Actual,
  //       item.Matched,
  //       item.Vacancy,
  //       item.Excess
  //     ]);
  //   });

  //   // --- Totals Row ---
  //   const buTotals = businessUnitSummary.reduce(
  //     (acc, i) => ({
  //       p: acc.p + (i.TotalPlan || 0),
  //       a: acc.a + (i.Actual || 0),
  //       m: acc.m + (i.Matched || 0),
  //       v: acc.v + (i.Vacancy || 0),
  //       e: acc.e + (i.Excess || 0),
  //     }),
  //     { p: 0, a: 0, m: 0, v: 0, e: 0 }
  //   );

  //   worksheetData.push(["Total", "", "", buTotals.p, buTotals.a, buTotals.m, buTotals.v, buTotals.e]);
  //   merges.push({ s: { r: worksheetData.length - 1, c: 0 }, e: { r: worksheetData.length - 1, c: 2 } });
  //   worksheetData.push([], []);

  //   // --- Plan vs Actual Detail Table ---
  //   const detailTitle = "Plan vs Actual Detail";
  //   const detailHeaders = [
  //     "Business Unit", "Group Name", "Department", "Category", "Sub-Category",
  //     "Designation", "Plan", "Actual", "Employee ID", "Employee Name"
  //   ];

  //   tableStartRow = worksheetData.length;
  //   worksheetData.push([detailTitle]);
  //   merges.push({ s: { r: tableStartRow, c: 0 }, e: { r: tableStartRow, c: detailHeaders.length - 1 } });
  //   worksheetData.push(detailHeaders);

  //   let detailDataStartRow = worksheetData.length;

  //   processedRows.forEach(row => {
  //     const ids = (row.EmployeeID || "").toString().split(",").map(s => s.trim()).filter(Boolean);
  //     const names = (row.EmployeeName || "").toString().split(",").map(s => s.trim()).filter(Boolean);
  //     const subTexts = Array.isArray(row.subTexts) ? row.subTexts : [];

  //     for (let i = 0; i < row.trCount; i++) {
  //       const subCategoryValue = row.SubCategory || "N/A";
  //       const subText = subTexts[i] ? ` / ${subTexts[i]}` : "";

  //       if (i === 0) {
  //         worksheetData.push([
  //           row.BusinessUnit,
  //           row.Group_Name,
  //           row.Department,
  //           row.Category || "N/A",
  //           `${subCategoryValue}${subText}`,
  //           row.Designation,
  //           row.TotalPlan,
  //           row.Actual,
  //           ids[i] || "",
  //           names[i] || ""
  //         ]);
  //       } else {
  //         // Empty for merged columns
  //         worksheetData.push(Array(8).fill("").concat([ids[i] || "", names[i] || ""]));
  //       }
  //     }

  //     // Handle merges
  //     const spanCols = ["BusinessUnit", "Group_Name", "Department", "Category", "SubCategory"];
  //     spanCols.forEach((colKey, idx) => {
  //       if (row.spans && row.spans[colKey] > 1) {
  //         merges.push({
  //           s: { r: detailDataStartRow, c: idx },
  //           e: { r: detailDataStartRow + row.spans[colKey] - 1, c: idx }
  //         });
  //       }
  //     });

  //     if (row.trCount > 1) {
  //       for (let col = 5; col <= 7; col++) {
  //         merges.push({
  //           s: { r: detailDataStartRow, c: col },
  //           e: { r: detailDataStartRow + row.trCount - 1, c: col }
  //         });
  //       }
  //     }

  //     detailDataStartRow += row.trCount;
  //   });

  //   worksheetData.push(["Grand Total", "", "", "", "", "", grandTotals.Plan, grandTotals.Actual, "", ""]);
  //   merges.push({ s: { r: worksheetData.length - 1, c: 0 }, e: { r: worksheetData.length - 1, c: 5 } });
  //   worksheetData.push([], []);

  //   // --- Excess Tables ---
  //   const addSimpleTable = (title, headers, data) => {
  //     if (!data?.length) return;
  //     const startRow = worksheetData.length;
  //     worksheetData.push([title]);
  //     merges.push({ s: { r: startRow, c: 0 }, e: { r: startRow, c: headers.length - 1 } });
  //     worksheetData.push(headers);

  //     const dataStartRow = worksheetData.length;
  //     data.forEach(row => worksheetData.push(row));
  //     worksheetData.push([], []);
  //   };

  //   const excessHeaders = ["Business Unit", "Group Name", "Department", "Designation", "Employee ID", "Employee Name"];
  //   addSimpleTable("Excess Plan", excessHeaders, excessPlanData.map(i => [i.BusinessUnit, i.Group_Name, i.Department, i.Designation, i.EmployeeID, i.Name]));
  //   addSimpleTable("Excess Zero Plan", excessHeaders, excessZeroPlanData.map(i => [i.BusinessUnit, i.Group_Name, i.Department, i.Designation, i.EmployeeID, i.Name]));
  //   addSimpleTable("Excess without Plan", excessHeaders, excessWithoutPlanData.map(i => [i.BusinessUnit, i.Group_Name, i.Department, i.Designation, i.EmployeeID, i.Name]));

  //   // --- Footer ---
  //   const footerStartRow = worksheetData.length;
  //   worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
  //   worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);

  //   // --- Build Worksheet ---
  //   const ws = XLSX.utils.aoa_to_sheet(worksheetData);
  //   ws["!merges"] = merges;
  //   ws["!cols"] = Array(detailHeaders.length).fill({ wch: 25 });

  //   // --- Styling ---
  //   const range = XLSX.utils.decode_range(ws["!ref"]);
  //   for (let R = range.s.r; R <= range.e.r; R++) {
  //     for (let C = range.s.c; C <= range.e.c; C++) {
  //       const addr = XLSX.utils.encode_cell({ r: R, c: C });
  //       if (!ws[addr]) continue;

  //       let style = {};

  //       if (R >= footerStartRow) {
  //         style.font = { italic: true };
  //         style.alignment = { horizontal: "left", vertical: "center" };
  //       } else {
  //         style.border = {
  //           top: { style: "thin" },
  //           bottom: { style: "thin" },
  //           left: { style: "thin" },
  //           right: { style: "thin" }
  //         };
  //         style.alignment = { vertical: "center", horizontal: "center" };

  //         if (R === 0) style.font = { bold: true, sz: 16 };
  //         else if (["Brand Summary", "Plan vs Actual Detail", "Excess Plan", "Excess Zero Plan", "Excess without Plan"].includes(ws[addr].v)) {
  //           style.font = { bold: true, sz: 12 };
  //           style.fill = { fgColor: { rgb: "BDD7EE" } };
  //         } else if ([
  //           "Brand Name", "Business Unit", "Group Name", "Department", "Category", "Sub-Category",
  //           "Designation", "Plan", "Actual", "Matched", "Vacancy", "Excess",
  //           "Employee ID", "Employee Name"
  //         ].includes(ws[addr].v)) {
  //           style.font = { bold: true };
  //           style.fill = { fgColor: { rgb: "D9D9D9" } };
  //         } else if (typeof ws[addr].v === "string" && ws[addr].v.includes("Total")) {
  //           style.font = { bold: true };
  //           style.fill = { fgColor: { rgb: "D9D9D9" } };
  //         }

  //         if (C === detailHeaders.indexOf("Designation")) style.alignment.horizontal = "left";
  //       }

  //       ws[addr].s = style;
  //     }
  //   }

  //   const wb = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(wb, ws, "Single Brand Report");
  //   const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  //   saveAs(new Blob([excelBuffer]), `Single-Brand_Report_${selectedBrand}.xlsx`);
  // };


const handleExportToExcel = () => {
  if (!businessUnitSummary?.length && !processedRows?.length) return;

  const worksheetData = [];
  const merges = [];
  const mainReportTitle = `Single-Brand Report for ${selectedBrand}`;

  // --- Main Title ---
  worksheetData.push([mainReportTitle]);
  merges.push({ s: { r: 0, c: 0 }, e: { r: 0, c: 11 } });
  worksheetData.push([]);

  // --- Brand Summary Table ---
  const buSummaryTitle = "Brand Summary";
  const buSummaryHeaders = ["Brand Name", "Group Name", "Designation", "Plan", "Actual", "Matched", "Vacancy", "Excess"];
  let tableStartRow = worksheetData.length;

  worksheetData.push([buSummaryTitle]);
  merges.push({ s: { r: tableStartRow, c: 0 }, e: { r: tableStartRow, c: buSummaryHeaders.length - 1 } });
  worksheetData.push(buSummaryHeaders);

  const brandSummaryData = businessUnitSummary.map(item => [
    item.BrandName,
    item.Group_Name,
    item.Designation,
    item.TotalPlan,
    item.Actual,
    item.Matched,
    item.Vacancy,
    item.Excess
  ]);
  brandSummaryData.forEach(row => worksheetData.push(row));

  // --- Merge BU & Group Name visually ---
  const mergeBUSameGroup = (data, startRow, buCol = 0, groupCol = 1) => {
    for (let i = 0; i < data.length; i++) {
      const bu = data[i][buCol];
      const group = data[i][groupCol];
      let span = 1;

      for (let j = i + 1; j < data.length; j++) {
        if (data[j][buCol] === bu && data[j][groupCol] === group) span++;
        else break;
      }

      if (span > 1) {
        merges.push({
          s: { r: startRow + i, c: buCol },
          e: { r: startRow + i + span - 1, c: buCol }
        });
        merges.push({
          s: { r: startRow + i, c: groupCol },
          e: { r: startRow + i + span - 1, c: groupCol }
        });
      }
      i += span - 1;
    }
  };

  mergeBUSameGroup(brandSummaryData, tableStartRow + 2); // Data starts after title + header

  // --- Totals Row ---
  const buTotals = businessUnitSummary.reduce(
    (acc, i) => ({
      p: acc.p + (i.TotalPlan || 0),
      a: acc.a + (i.Actual || 0),
      m: acc.m + (i.Matched || 0),
      v: acc.v + (i.Vacancy || 0),
      e: acc.e + (i.Excess || 0),
    }),
    { p: 0, a: 0, m: 0, v: 0, e: 0 }
  );

  worksheetData.push(["Total", "", "", buTotals.p, buTotals.a, buTotals.m, buTotals.v, buTotals.e]);
  merges.push({ s: { r: worksheetData.length - 1, c: 0 }, e: { r: worksheetData.length - 1, c: 2 } });
  worksheetData.push([], []);

  // --- Plan vs Actual Detail Table ---
  const detailTitle = "Plan vs Actual Detail";
  const detailHeaders = [
    "Business Unit", "Group Name", "Department", "Category", "Sub-Category",
    "Designation", "Plan", "Actual", "Employee ID", "Employee Name"
  ];

  tableStartRow = worksheetData.length;
  worksheetData.push([detailTitle]);
  merges.push({ s: { r: tableStartRow, c: 0 }, e: { r: tableStartRow, c: detailHeaders.length - 1 } });
  worksheetData.push(detailHeaders);

  let detailDataStartRow = worksheetData.length;

  processedRows.forEach(row => {
    const ids = (row.EmployeeID || "").toString().split(",").map(s => s.trim()).filter(Boolean);
    const names = (row.EmployeeName || "").toString().split(",").map(s => s.trim()).filter(Boolean);
    const subTexts = Array.isArray(row.subTexts) ? row.subTexts : [];

    for (let i = 0; i < row.trCount; i++) {
      const subCategoryValue = row.SubCategory || "N/A";
      const subText = subTexts[i] ? ` / ${subTexts[i]}` : "";

      if (i === 0) {
        worksheetData.push([
          row.BusinessUnit,
          row.Group_Name,
          row.Department,
          row.Category || "N/A",
          `${subCategoryValue}${subText}`,
          row.Designation,
          row.TotalPlan,
          row.Actual,
          ids[i] || "",
          names[i] || ""
        ]);
      } else {
        worksheetData.push(Array(8).fill("").concat([ids[i] || "", names[i] || ""]));
      }
    }

    const spanCols = ["BusinessUnit", "Group_Name", "Department", "Category", "SubCategory"];
    spanCols.forEach((colKey, idx) => {
      if (row.spans && row.spans[colKey] > 1) {
        merges.push({
          s: { r: detailDataStartRow, c: idx },
          e: { r: detailDataStartRow + row.spans[colKey] - 1, c: idx }
        });
      }
    });

    if (row.trCount > 1) {
      for (let col = 5; col <= 7; col++) {
        merges.push({
          s: { r: detailDataStartRow, c: col },
          e: { r: detailDataStartRow + row.trCount - 1, c: col }
        });
      }
    }

    detailDataStartRow += row.trCount;
  });

  worksheetData.push(["Grand Total", "", "", "", "", "", grandTotals.Plan, grandTotals.Actual, "", ""]);
  merges.push({ s: { r: worksheetData.length - 1, c: 0 }, e: { r: worksheetData.length - 1, c: 5 } });
  worksheetData.push([], []);

  // --- Excess Tables ---
  const addSimpleTable = (title, headers, data) => {
    if (!data?.length) return;
    const startRow = worksheetData.length;
    worksheetData.push([title]);
    merges.push({ s: { r: startRow, c: 0 }, e: { r: startRow, c: headers.length - 1 } });
    worksheetData.push(headers);

    const dataStartRow = worksheetData.length;
    data.forEach(row => worksheetData.push(row));
    worksheetData.push([], []);

    // Merge BU & Group Name visually
    mergeBUSameGroup(data.map(i => [i[0], i[1]]), dataStartRow);
  };

  const excessHeaders = ["Business Unit", "Group Name", "Department", "Designation", "Employee ID", "Employee Name"];
  addSimpleTable("Excess Plan", excessHeaders, excessPlanData.map(i => [i.BusinessUnit, i.Group_Name, i.Department, i.Designation, i.EmployeeID, i.Name]));
  addSimpleTable("Excess Zero Plan", excessHeaders, excessZeroPlanData.map(i => [i.BusinessUnit, i.Group_Name, i.Department, i.Designation, i.EmployeeID, i.Name]));
  addSimpleTable("Excess without Plan", excessHeaders, excessWithoutPlanData.map(i => [i.BusinessUnit, i.Group_Name, i.Department, i.Designation, i.EmployeeID, i.Name]));

  // --- Footer ---
  const footerStartRow = worksheetData.length;
  worksheetData.push([`Generated by: ${userInfo.username} (${userInfo.empId})`]);
  worksheetData.push([`Generated on: ${new Date().toLocaleString()}`]);

  // --- Build Worksheet ---
  const ws = XLSX.utils.aoa_to_sheet(worksheetData);
  ws["!merges"] = merges;
  ws["!cols"] = Array(detailHeaders.length).fill({ wch: 25 });

  // --- Styling ---
  const range = XLSX.utils.decode_range(ws["!ref"]);
  for (let R = range.s.r; R <= range.e.r; R++) {
    for (let C = range.s.c; C <= range.e.c; C++) {
      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      if (!ws[addr]) continue;

      let style = {};

      if (R >= footerStartRow) {
        style.font = { italic: true };
        style.alignment = { horizontal: "left", vertical: "center" };
      } else {
        style.border = {
          top: { style: "thin" },
          bottom: { style: "thin" },
          left: { style: "thin" },
          right: { style: "thin" }
        };
        style.alignment = { vertical: "center", horizontal: "center" };

        if (R === 0) style.font = { bold: true, sz: 16 };
        else if (["Brand Summary", "Plan vs Actual Detail", "Excess Plan", "Excess Zero Plan", "Excess without Plan"].includes(ws[addr].v)) {
          style.font = { bold: true, sz: 12 };
          style.fill = { fgColor: { rgb: "BDD7EE" } };
        } else if ([
          "Brand Name", "Business Unit", "Group Name", "Department", "Category", "Sub-Category",
          "Designation", "Plan", "Actual", "Matched", "Vacancy", "Excess",
          "Employee ID", "Employee Name"
        ].includes(ws[addr].v)) {
          style.font = { bold: true };
          style.fill = { fgColor: { rgb: "D9D9D9" } };
        } else if (typeof ws[addr].v === "string" && ws[addr].v.includes("Total")) {
          style.font = { bold: true };
          style.fill = { fgColor: { rgb: "D9D9D9" } };
        }

        if (C === detailHeaders.indexOf("Designation")) style.alignment.horizontal = "left";
      }

      ws[addr].s = style;
    }
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Single Brand Report");
  const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  saveAs(new Blob([excelBuffer]), `Single-Brand_Report_${selectedBrand}.xlsx`);
};



  const exportToPDF = () => {
    if (!hasData) return;
    // const fileName = prompt('Enter file name for PDF:', `Single-Brand_Report_${selectedBrand}`);
    // if (!fileName) return;
    const fileName = `Single-Brand Designation Group`; 


    const doc = new jsPDF({ orientation: 'landscape' });
    let lastY = 22;
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text(`Single-Brand Designation Report for ${selectedBrand}`, doc.internal.pageSize.getWidth() / 2, 15, { align: 'center' });
    const addTableToPdf = (title, tableId) => {
      const tableElement = document.getElementById(tableId);
      if (!tableElement) return;
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0, 0, 0);
      if (lastY > doc.internal.pageSize.getHeight() - 60) { doc.addPage(); lastY = 22; }
      else { lastY += 10; }
      doc.text(title, doc.internal.pageSize.getWidth() / 2, lastY, { align: 'center' });
      autoTable(doc, {
        html: `#${tableId}`, startY: lastY + 5, theme: 'grid',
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
          textColor: [0, 0, 0],
        }
      });
      lastY = doc.lastAutoTable.finalY;
    };
    addTableToPdf('Brand Summary', 'bu-summary-table');
    addTableToPdf('Plan vs Actual Details', 'summary-table');
    addTableToPdf('Excess Plan', 'excess-zero-table'); // This ID might be confusing as it's for 'excess-plan-table' in MultiBrandReport
    addTableToPdf('Excess Zero Plan', 'excess-zero-plan-table-pdf'); // Added new ID for clarity if needed
    addTableToPdf('Excess without Plan', 'excess-without-table');

    const pageCount = doc.internal.getNumberOfPages();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(9);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated by: ${userInfo.username} (${userInfo.empId})`, 14, pageHeight - 10);
      doc.text(new Date().toLocaleString(), pageWidth / 2, pageHeight - 10, { align: 'center' });
      doc.text(`${i} / ${pageCount}`, pageWidth - 14, pageHeight - 10, { align: 'right' });
    }
    doc.save(`${fileName}.pdf`);
  };

  return (
    <div className="container-fluid p-1">
      <div className="sticky-page-header ">
        <div className="sticky-page-header-content">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <h3 className="fw-bold mb-0">Single-Brand Designation Group</h3>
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
                  Single-Brand Designation Group
                </li>
                {serverHost && (
                  <li className="breadcrumb-item text-dark" style={{ fontSize: '0.85rem' }}>
                    Server: {serverHost}
                  </li>
                )}
              </ol>

              <div className="ms-3">
                <button className="btn btn-sm btn-outline-success me-2" onClick={handleExportToExcel}
                // disabled={!hasData} // Re-enable if you want to prevent export without data
                >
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
            <h5 className="mb-2 fw-bold">Brand Summary</h5>
            <div className="table-responsive" style={{ maxHeight: '50vh', overflowY: 'auto' }}>
              <table id="bu-summary-table" className="table table-bordered table-sm">
                <thead className="table-light text-center">
                  <tr>
                    <th>Brand Name</th>
                    <th>Group Name</th>
                    <th>Designation</th>
                    <th>Plan</th>
                    <th>Actual</th>
                    <th>Matched</th>
                    <th>Vacancy</th>
                    <th>Excess</th>
                  </tr>
                </thead>
                {/* <tbody className="text-center align-middle">
                  {businessUnitSummary.length > 0 ? businessUnitSummary.map((item, idx) => (
                    <tr key={idx}>
                      <td>{item.BrandName}</td>
                      <td>{item.Group_Name}</td>
                      <td>{item.Designation}</td>
                      <td>{item.TotalPlan}</td>
                      <td>{item.Actual}</td>
                      <td>{item.Matched}</td>
                      <td>{item.Vacancy}</td>
                      <td>{item.Excess}</td>
                    </tr>
                  )) : (
                    <tr>
                      <td colSpan="8">No summary data.</td>
                    </tr>
                  )}
                </tbody> 
                */}

                <tbody className="text-center align-middle">
                  {businessUnitSummary.length > 0 ? (() => {
                    const brandMap = {};
                    const groupMap = {};

                    // Pre-calculate row spans
                    businessUnitSummary.forEach(item => {
                      // Brand row span
                      if (!brandMap[item.BrandName]) {
                        brandMap[item.BrandName] = businessUnitSummary.filter(i => i.BrandName === item.BrandName).length;
                      }
                      // Group row span (within brand)
                      const groupKey = `${item.BrandName}|${item.Group_Name}`;
                      if (!groupMap[groupKey]) {
                        groupMap[groupKey] = businessUnitSummary.filter(
                          i => i.BrandName === item.BrandName && i.Group_Name === item.Group_Name
                        ).length;
                      }
                    });

                    // Render rows
                    const brandRendered = {};
                    const groupRendered = {};

                    return businessUnitSummary.map((item, idx) => {
                      const groupKey = `${item.BrandName}|${item.Group_Name}`;
                      return (
                        <tr key={idx}>
                          {/* BrandName - merge across all groups */}
                          {!brandRendered[item.BrandName] && (
                            <td rowSpan={brandMap[item.BrandName]}>{item.BrandName}</td>
                          )}
                          {/* Group_Name - merge within brand */}
                          {!groupRendered[groupKey] && (
                            <td rowSpan={groupMap[groupKey]}>{item.Group_Name}</td>
                          )}
                          <td>{item.Designation}</td>
                          <td>{item.TotalPlan}</td>
                          <td>{item.Actual}</td>
                          <td>{item.Matched}</td>
                          <td>{item.Vacancy}</td>
                          <td>{item.Excess}</td>

                          {/* Mark as rendered */}
                          {brandRendered[item.BrandName] = true}
                          {groupRendered[groupKey] = true}
                        </tr>
                      );
                    });
                  })() : (
                    <tr>
                      <td colSpan="8">No summary data.</td>
                    </tr>
                  )}
                </tbody>

                {businessUnitSummary.length > 0 && (
                  <tfoot className="table-secondary fw-bold text-center">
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

          <div className="card-body border-top">
            <h5 className="mb-2 fw-bold">Plan vs Actual Details</h5>
            <div className="table-responsive" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
              <table id="summary-table" className="table table-bordered table-sm">
                <thead className="table-light text-center" style={{ position: 'sticky', top: 0 }}><tr>
                  <th>Business Unit</th>
                  <th>Group Name</th>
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
                  {hasData ? processedRows.flatMap((row, index) => {
                    // empIds, empNames, subTexts are now directly on `row`
                    const empIds = row.empIds;
                    const empNames = row.empNames;
                    const subTexts = row.subTexts;

                    return Array.from({ length: row.trCount }).map((_, empIndex) => (
                      <tr key={`${index}-${empIndex}`}>
                        {empIndex === 0 && row.spans.BusinessUnit > 0 && <td rowSpan={row.spans.BusinessUnit} className="text-start ps-2">{row.BusinessUnit}</td>}
                        {empIndex === 0 && row.spans.Group_Name > 0 && <td rowSpan={row.spans.Group_Name} className="text-start ps-2">{row.Group_Name}</td>}
                        {empIndex === 0 && row.spans.Department > 0 && <td rowSpan={row.spans.Department} className="text-start ps-2">{row.Department}</td>}
                        {empIndex === 0 && row.spans.Category > 0 && <td rowSpan={row.spans.Category} className="text-start ps-2">{row.Category || 'N/A'}</td>}
                        {empIndex === 0 && row.spans.SubCategory > 0 && (
                          <td rowSpan={row.spans.SubCategory} className="text-start ps-2 align-middle">
                            {row.SubCategory || 'N/A'}
                            {subTexts[empIndex] && subTexts[empIndex] !== '' && ( // Check if subText exists and is not empty
                              <span className="text-muted small"> / {subTexts[empIndex]}</span>
                            )}
                          </td>
                        )}
                        {empIndex === 0 && (
                          <>
                            <td rowSpan={row.trCount} className="text-start ps-2">{row.Designation}</td>
                            <td rowSpan={row.trCount} className="text-center">{row.TotalPlan}</td>
                            <td rowSpan={row.trCount} className="text-center">{row.Actual}</td>
                          </>
                        )}
                        <td className="text-start">{empIds[empIndex] ? empIds[empIndex].trim() : ""}</td>
                        <td className="text-start">{empNames[empIndex] ? empNames[empIndex].trim() : ""}</td>
                      </tr>
                    ));
                  }) : (<tr><td colSpan="10" className="text-center p-3">No details found.</td></tr>)}
                </tbody>
                {hasData && (<tfoot className="table-secondary fw-bold text-center">
                  <tr>
                    <td colSpan="6">Grand Total</td>
                    <td>{grandTotals.Plan}</td>
                    <td>{grandTotals.Actual}</td>
                    <td colSpan="2">
                    </td>
                  </tr>
                </tfoot>)}
              </table>
            </div>
          </div>

          <div className="card-body border-top">
            <h5 className="mb-2 fw-bold">Excess Plan - {excessPlanData ? excessPlanData.length : 0}</h5>
            <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
              <table id="excess-plan-table" className="table table-bordered table-sm"> {/* Changed ID to be distinct */}
                <thead className="table-light text-center">
                  <tr>
                    <th>Business Unit</th>
                    <th>Group Name</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Employee ID</th>
                    <th>Employee Name</th>
                  </tr>
                </thead>
                {/* <tbody>{excessPlanData && excessPlanData.length > 0 ? excessPlanData.map((i, idx) => (<tr key={idx}>
                  <td>{i.BusinessUnit}</td>
                  <td>{i.Group_Name}</td>
                  <td>{i.Department}</td>
                  <td>{i.Designation}</td>
                  <td>{i.EmployeeID}</td>
                  <td>{i.Name}</td>
                </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="text-center p-3">No planned excess.</td>
                  </tr>
                )}
                </tbody> */}
                <tbody>
                  {excessPlanData && excessPlanData.length > 0 ? (() => {
                    const buMap = {}; // Track Business Unit row spans
                    const groupMap = {}; // Track Group_Name row spans

                    // Pre-calculate row spans
                    excessPlanData.forEach(item => {
                      // Business Unit row span
                      if (!buMap[item.BusinessUnit]) {
                        buMap[item.BusinessUnit] = excessPlanData.filter(i => i.BusinessUnit === item.BusinessUnit).length;
                      }
                      // Group Name row span (within Business Unit)
                      const groupKey = `${item.BusinessUnit}|${item.Group_Name}`;
                      if (!groupMap[groupKey]) {
                        groupMap[groupKey] = excessPlanData.filter(
                          i => i.BusinessUnit === item.BusinessUnit && i.Group_Name === item.Group_Name
                        ).length;
                      }
                    });

                    const buRendered = {};
                    const groupRendered = {};

                    return excessPlanData.map((item, idx) => {
                      const groupKey = `${item.BusinessUnit}|${item.Group_Name}`;
                      return (
                        <tr key={idx}>
                          {/* Business Unit */}
                          {!buRendered[item.BusinessUnit] && (
                            <td rowSpan={buMap[item.BusinessUnit]}>{item.BusinessUnit}</td>
                          )}
                          {/* Group Name */}
                          {!groupRendered[groupKey] && (
                            <td rowSpan={groupMap[groupKey]}>{item.Group_Name}</td>
                          )}
                          <td>{item.Department}</td>
                          <td>{item.Designation}</td>
                          <td>{item.EmployeeID}</td>
                          <td>{item.Name}</td>

                          {/* Mark as rendered */}
                          {buRendered[item.BusinessUnit] = true}
                          {groupRendered[groupKey] = true}
                        </tr>
                      );
                    });
                  })() : (
                    <tr>
                      <td colSpan="6" className="text-center p-3">No planned excess.</td>
                    </tr>
                  )}
                </tbody>

              </table>
            </div>
          </div>


          <div className="card-body border-top">
            <h5 className="mb-2 fw-bold">Excess Zero Plan - {excessZeroPlanData ? excessZeroPlanData.length : 0}</h5>
            <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
              <table id="excess-zero-plan-table" className="table table-bordered table-sm"> {/* Changed ID to be distinct */}
                <thead className="table-light text-center">
                  <tr>
                    <th>Business Unit</th>
                    <th>Group Name</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Employee ID</th>
                    <th>Employee Name</th>
                  </tr>
                </thead>
                <tbody>{excessZeroPlanData && excessZeroPlanData.length > 0 ? excessZeroPlanData.map((i, idx) => (<tr key={idx}>
                  <td>{i.BusinessUnit}</td>
                  <td>{i.Group_Name}</td>
                  <td>{i.Department}</td>
                  <td>{i.Designation}</td>
                  <td>{i.EmployeeID}</td>
                  <td>{i.Name}</td>
                </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="text-center p-3">No zero plan excess.</td>
                  </tr>
                )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="card-body border-top">
            <h5 className="mb-2 fw-bold">Excess without Plan - {excessWithoutPlanData ? excessWithoutPlanData.length : 0}</h5>
            <div className="table-responsive" style={{ maxHeight: '40vh', overflowY: 'auto' }}>
              <table id="excess-without-table" className="table table-bordered table-sm">
                <thead className="table-light text-center">
                  <tr>
                    <th>Business Unit</th>
                    <th>Group Name</th>
                    <th>Department</th>
                    <th>Designation</th>
                    <th>Employee ID</th>
                    <th>Employee Name</th>
                  </tr>
                </thead>
                <tbody>{excessWithoutPlanData && excessWithoutPlanData.length > 0 ? excessWithoutPlanData.map((i, idx) => (
                  <tr key={idx}>
                    <td>{i.BusinessUnit}</td>
                    <td>{i.Group_Name}</td>
                    <td>{i.Department}</td>
                    <td>{i.Designation}</td>
                    <td>{i.EmployeeID}</td>
                    <td>{i.Name}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="6" className="text-center p-3">No unplanned excess.</td>
                  </tr>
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

export default SingleBrandReportPage;