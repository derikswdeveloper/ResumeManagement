
// src/pages/Recruitmentpages/OnboardingPage.jsx

import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import axios from "axios";

import { FaUser, FaPhoneAlt, FaEnvelope, FaSearch } from "react-icons/fa";

/* ─── Google Font + design system ─────────────────────────────────────────── */
const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Plus Jakarta Sans', sans-serif; }

    .ef-field { position: relative; margin-bottom: 14px; }
    .ef-field input, .ef-field select, .ef-field textarea {
      width: 100%; font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 14px; font-weight: 500; color: #0f172a;
      background: #f8fafc; border: 1.5px solid #e2e8f0;
      border-radius: 10px; padding: 22px 14px 8px 14px;
      outline: none; transition: all .2s; resize: none;
    }
    .ef-field.has-icon input,
    .ef-field.has-icon select { padding-left: 40px; }
    .ef-field input:focus,
    .ef-field select:focus,
    .ef-field textarea:focus {
      border-color: #6366f1; background: #fff;
      box-shadow: 0 0 0 4px rgba(99,102,241,0.08);
    }
    .ef-field label {
      position: absolute; left: 14px; top: 50%;
      transform: translateY(-50%);
      font-size: 13px; color: #94a3b8; pointer-events: none;
      transition: all .18s; font-weight: 500;
    }
    .ef-field.has-icon label { left: 40px; }
    .ef-field textarea ~ label { top: 14px; transform: none; }
    .ef-field input:focus ~ label,
    .ef-field input:not(:placeholder-shown) ~ label,
    .ef-field select:focus ~ label,
    .ef-field textarea:focus ~ label,
    .ef-field textarea:not(:placeholder-shown) ~ label,
    .ef-field.has-value label {
      top: 8px; transform: none; font-size: 10px; color: #6366f1;
      font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
    }
    .ef-field .ef-icon {
      position: absolute; left: 13px; top: 50%;
      transform: translateY(-50%);
      color: #94a3b8; pointer-events: none; line-height: 1;
      display: flex; align-items: center;
    }
    .ef-field textarea ~ .ef-icon { top: 20px; transform: none; }

    /* Pill radio */
    .rb-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 100px;
      border: 1.5px solid #e2e8f0; cursor: pointer;
      font-size: 12px; font-weight: 500; color: #64748b;
      background: #f8fafc; transition: all .15s; user-select: none;
    }
    .rb-pill.checked {
      background: #6366f1; border-color: #6366f1; color: #fff;
      font-weight: 600; box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }
    .rb-pill:hover:not(.checked) { border-color: #a5b4fc; color: #6366f1; }

    /* Checkbox pill for location */
    .ck-pill {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 5px 14px; border-radius: 100px;
      border: 1.5px solid #e2e8f0; background: #f8fafc;
      cursor: pointer; font-size: 12px; font-weight: 500;
      color: #64748b; transition: all .15s; user-select: none;
    }
    .ck-pill.checked { background: #ecfdf5; border-color: #10b981; color: #059669; }
    .ck-pill:hover:not(.checked) { border-color: #6ee7b7; color: #059669; }

    /* Communication checkbox pill */
    .comm-pill {
      display: inline-flex; align-items: center; gap: 5px;
      padding: 5px 12px; border-radius: 100px;
      border: 1.5px solid #e2e8f0; background: #f8fafc;
      cursor: pointer; font-size: 12px; font-weight: 500;
      color: #64748b; transition: all .15s; user-select: none;
    }
    .comm-pill.checked { background: #ede9fe; border-color: #a78bfa; color: #6366f1; }
    .comm-pill:hover:not(.checked) { border-color: #a78bfa; color: #6366f1; }

    /* Table */
    .ef-table { width: 100%; border-collapse: collapse; }
    .ef-table th {
      background: #f1f5f9; font-size: 11px; font-weight: 700;
      color: #64748b; text-transform: uppercase; letter-spacing: .06em;
      padding: 10px 12px; border: 1px solid #e2e8f0; text-align: left;
    }
    .ef-table td { border: 1px solid #e2e8f0; padding: 0; }
    .ef-table td input, .ef-table td select {
      width: 100%; border: none; background: transparent;
      padding: 10px 12px; font-size: 13px;
      font-family: 'Plus Jakarta Sans', sans-serif;
      color: #0f172a; outline: none;
    }
    .ef-table td input:focus, .ef-table td select:focus { background: #fafbff; }
    .ef-table tbody tr:hover td { background: #fafbff; }

    .ef-section { margin-bottom: 24px; }
    .ef-section-header {
      display: flex; align-items: center; gap: 10px;
      margin-bottom: 16px; padding-bottom: 10px;
      border-bottom: 2px solid #f1f5f9;
    }
    .ef-section-dot {
      width: 8px; height: 8px; border-radius: 50%;
      background: #6366f1; flex-shrink: 0;
    }
    .ef-section-title { font-size: 15px; font-weight: 700; color: #0f172a; }
    .ef-section-badge {
      font-size: 10px; font-weight: 600; color: #6366f1;
      background: #ede9fe; padding: 2px 8px; border-radius: 100px;
    }

    .ef-add-row {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 7px 16px; border-radius: 8px;
      border: 1.5px dashed #c7d2fe; color: #6366f1;
      background: #fafbff; font-size: 12px; font-weight: 600;
      cursor: pointer; font-family: inherit; transition: all .15s; margin-top: 8px;
    }
    .ef-add-row:hover { background: #ede9fe; border-color: #6366f1; }

    .ef-btn-green {
      background: linear-gradient(135deg,#16a34a,#15803d); color: #fff;
      border: none; border-radius: 12px; padding: 12px 28px;
      font-size: 14px; font-weight: 700; cursor: pointer;
      font-family: inherit; box-shadow: 0 4px 14px rgba(22,163,74,.3);
      transition: all .2s; display: inline-flex; align-items: center; gap: 8px;
    }
    .ef-btn-green:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(22,163,74,.4); }
    .ef-btn-green:disabled { background: #d1d5db; box-shadow: none; cursor: not-allowed; transform: none; }

    .ef-btn-outline {
      background: #fff; color: #374151;
      border: 1.5px solid #e2e8f0; border-radius: 12px; padding: 11px 22px;
      font-size: 14px; font-weight: 600; cursor: pointer;
      font-family: inherit; transition: all .2s;
      display: inline-flex; align-items: center; gap: 8px;
    }
    .ef-btn-outline:hover { border-color: #6366f1; color: #6366f1; }

    .divider {
      height: 1px;
      background: linear-gradient(90deg,#6366f1,#a78bfa,transparent);
      margin: 20px 0 24px; opacity: 0.25;
    }

    /* Pincode autocomplete styles */
    .pincode-wrapper { position: relative; }
    .pincode-suggestions {
      position: absolute; top: 100%; left: 0; right: 0;
      background: #fff; border: 1px solid #e2e8f0;
      border-radius: 10px; max-height: 200px; overflow-y: auto;
      z-index: 100; box-shadow: 0 4px 12px rgba(0,0,0,0.1); margin-top: 4px;
    }
    .pincode-suggestion-item {
      padding: 8px 14px; font-size: 13px; cursor: pointer; transition: background 0.1s;
    }
    .pincode-suggestion-item:hover { background: #f1f5f9; }
    .pincode-button {
      position: absolute; right: 8px; top: 50%; transform: translateY(-50%);
      background: transparent; border: none; cursor: pointer; color: #6366f1;
      padding: 6px; border-radius: 8px; display: flex; align-items: center;
      justify-content: center; z-index: 2;
    }
    .pincode-button:hover { background: #ede9fe; }

    @media (max-width:640px) {
      .g2 { grid-template-columns: 1fr !important; }
      .g3 { grid-template-columns: 1fr 1fr !important; }
      .g4 { grid-template-columns: 1fr 1fr !important; }
    }
  `}</style>
);

/* ─── API client ─────────────────────────────────────────────────────────── */
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
});

const api = {
  getCandidateByPhone: (phone) =>
    apiClient.get("/candidate_registration/candidate-by-phone", { params: { phone } }).then(r => r.data),
  createEmployee: (payload) =>
    apiClient.post("/employees", payload).then(r => r.data),
  updateOfficialDetails: (empId, payload) =>
    apiClient.put(`/employees/${empId}/official`, payload).then(r => r.data),
  updateSalaryDetails: (empId, payload) =>
    apiClient.put(`/employees/${empId}/salary`, payload).then(r => r.data),
  getPincodeDetails: (pincode) =>
    apiClient.get(`/enrollment/get-pincode/${pincode}`).then(r => r.data),
  getBloodGroups: () =>
    apiClient.get("/enrollment/bloodgroups").then((r) => r.data),
  getDivisions: () =>
    apiClient.get("/enrollment/division").then(r => r.data),
  getBrandsByDivision: (division) =>
    apiClient.get(`/enrollment/brand/${division}`).then(r => r.data),
  getBusinessUnitsByBrand: (brandName) =>
    apiClient.get(`/enrollment/businessunits/${brandName}`).then(r => r.data),
  getDepartments: (division) =>
    apiClient.get(`/enrollment/departments/${division}`).then((r) => r.data),
  getgetBunitDesignation: (department) =>
    apiClient.get(`/enrollment/designation/${department}`).then((r) => r.data),
  getCategories: (department) =>
    apiClient.get(`/enrollment/categories/${department}`).then((r) => r.data),
  getSubCategoriesByCategory: (category) =>
    apiClient.get(`/enrollment/subcategories/${category}`).then(r => r.data),
  getPincodeSuggestions: (query) =>
    apiClient.get("/enrollment/pincodes", { params: { search: query } }).then(r => r.data),
  createEmployee: (payload) =>
    apiClient.post("/Enrollment/employees", payload).then(r => r.data),

  // ── CHANGE 1: Units now loaded from dedicated endpoint GET /enrollment/units ──
  getUnits: () =>
    apiClient.get("/enrollment/units").then((r) => r.data),

  // ── CHANGE 2: Locations scoped by unit — GET /enrollment/locations/:unit (unchanged endpoint, now triggered by unit dropdown) ──
  getLocationsByUnit: (unit) =>
    apiClient.get(`/enrollment/locations/${unit}`).then((r) => r.data),

  // ── CHANGE 3: Vacancy now GET /vacancy with query params: businessUnit, designation, category, subCategory ──
  // getVacancyDetails: (businessUnit, designation, category, subCategory) =>
  //   apiClient.get("/enrollment/vacancy", {
  //     params: { businessUnit, designation, category, subCategory },
  //   }).then((r) => r.data),
  // ── Vacancy API ──
getVacancyDetails: (
  businessUnit,
  designation,
  category,
  subCategory
) =>

  apiClient.post(
    "/enrollment/vacancy",
    {
      businessUnit,
      designation,
      category,
      subCategory
    }
  ).then((r) => r.data),



  getShifts: (division) =>
    apiClient.get(`/enrollment/shifts/${division}`).then((r) => r.data),
};

/* ─── Small helpers ──────────────────────────────────────────────────────── */
const Ic = ({ d, size = 15 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const FloatField = ({ label, icon, children, hasValue }) => (
  <div className={`ef-field${icon ? " has-icon" : ""}${hasValue ? " has-value" : ""}`}>
    {icon && <span className="ef-icon">{icon}</span>}
    {children}
    <label>{label}</label>
  </div>
);

const Section = ({ title, badge, children }) => (
  <div className="ef-section">
    <div className="ef-section-header">
      <div className="ef-section-dot" />
      <span className="ef-section-title">{title}</span>
      {badge && <span className="ef-section-badge">{badge}</span>}
    </div>
    {children}
  </div>
);

const PillRadio = ({ value, onChange, options }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
    {options.map((opt) => (
      <button key={opt} type="button" onClick={() => onChange(opt)}
        className={`rb-pill${value === opt ? " checked" : ""}`}>
        {opt}
      </button>
    ))}
  </div>
);

const CheckboxGroup = ({ values = [], onChange, options }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
    {options.map((opt) => {
      const checked = values.includes(opt);
      return (
        <button key={opt} type="button"
          onClick={() => onChange(checked ? values.filter(v => v !== opt) : [...values, opt])}
          className={`ck-pill${checked ? " checked" : ""}`}>
          {checked && (
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          )}
          {opt}
        </button>
      );
    })}
  </div>
);

const FieldLabel = ({ children }) => (
  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 8 }}>
    {children}
  </div>
);

const Divider = () => <div className="divider" />;

/* ═══════════════════════════════════════════════════════════════════════════
   ONBOARDING PAGE
═══════════════════════════════════════════════════════════════════════════ */
const OnboardingPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const candidateProp = location.state?.candidate || {};

  /* ── Tab state ── */
  const [activeTab, setActiveTab] = useState(1);
  const [tab1Done, setTab1Done] = useState(false);
  const [tab2Done, setTab2Done] = useState(false);
  const [employeeId, setEmployeeId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  /* ── Tab 1 state ── */
  const photoInputRef = useRef(null);
  const [photo, setPhoto] = useState(null);
  const [form, setForm] = useState({
    empId: "", name: "", mobile: "", aadhar: "", aadharMobile: "", pan: "",
    father: "", dob: "", gender: "", pincode: "", city: "", state: "",
    permAddress: "", presAddress: "", district: "", nationality: "Indian",
    religion: "", marital: "", marriageDate: "", mail: "",
    blood: "", food: "", license: "", passport: "", passportValid: "",
    division: "", brand: "", businessUnit: "", unit: "", location: "", shift: "",
    designation: "", department: "", category: "", subcategory: "",
    excessMark: false,
  });

  const [family, setFamily] = useState([{ relation: "", name: "", dob: "" }]);
  const [experience, setExperience] = useState([
    { company: "", post: "", period: "", salary: "" },
    { company: "", post: "", period: "", salary: "" },
  ]);
  const [communication, setCommunication] = useState({
    Tamil: { speak: false, read: false, write: false },
    English: { speak: false, read: false, write: false },
    Malayalam: { speak: false, read: false, write: false },
    Hindi: { speak: false, read: false, write: false },
    Others: { label: "", speak: false, read: false, write: false },
  });

  /* ── Tab 2 state ── */
  const [officialForm, setOfficialForm] = useState({
    brands: [], locations: [], role: "", department: "", designation: "",
    category: "", subcategory: "", reportTo1: "", reportTo2: "",
    doj: "", payUnit: "", grade: "", referredBy: "",
  });

  /* ── Tab 3 state ── */
  const [salaryForm, setSalaryForm] = useState({
    basicSalary: "", hra: "", allowance: "", totalSalary: "",
    bankName: "", accountNo: "", ifscCode: "",
    pfUanNo: "", esicNo: "", pfEsiNominee: "", dispensaryLocation: "",
  });

  /* ── Dropdown options state ── */
  const [bloodGroupList, setBloodGroupList] = useState([]);
  const [divisionsList, setDivisionsList] = useState([]);
  const [brandsList, setBrandsList] = useState([]);
  const [businessUnitsList, setBusinessUnitsList] = useState([]);
  const [unitsList, setUnitsList] = useState([]);       // CHANGE 1: populated from GET /enrollment/units
  const [designationList, setDesignationList] = useState([]);
  const [categoriesList, setCategoriesList] = useState([]);
  const [subCategoriesList, setSubCategoriesList] = useState([]);
  const [departmentList, setDepartmentList] = useState([]);
  const [locationList, setLocationList] = useState([]);
  const [vacancyList, setVacancyList] = useState([]);
  const [shiftList, setShiftList] = useState([]);

  /* ── Pincode autocomplete state ── */
  const [pincodeSuggestions, setPincodeSuggestions] = useState([]);
  const [showPincodeSuggestions, setShowPincodeSuggestions] = useState(false);
  const [cityOptions, setCityOptions] = useState([]);
  const [cityMapping, setCityMapping] = useState({});

  /* ── Pre-fill from API ── */
  useEffect(() => {
    const loadData = async () => {
      const phone = candidateProp?.phone || location.state?.phone;
      if (!phone) { setLoadingData(false); return; }
      try {
        const res = await api.getCandidateByPhone(phone);
        if (res.success && res.content?.length > 0) {
          const c = res.content[0];
          setForm(prev => ({
            ...prev,
            name: c.CandidateName || prev.name,
            mobile: c.PhoneNo || prev.mobile,
            mail: c.EmailId || prev.mail,
            designation: c.Designation || prev.designation,
            department: c.Department || prev.department,
            location: c.CurrentLocation || prev.location,
            district: c.District || prev.district,
            gender: c.Gender || prev.gender,
          }));
          if (c.Photo) setPhoto(c.Photo);
          if (c.ExpectedSalary) setSalaryForm(p => ({ ...p, totalSalary: String(c.ExpectedSalary) }));
          if (c.TotalYearsOfExperience || c.CurrentCompany) {
            setExperience(prev => {
              const u = [...prev];
              if (c.CurrentCompany) u[0] = { ...u[0], company: c.CurrentCompany };
              if (c.TotalYearsOfExperience) u[0] = { ...u[0], period: `${c.TotalYearsOfExperience} yrs` };
              if (c.CurrentSalary) u[0] = { ...u[0], salary: String(c.CurrentSalary) };
              return u;
            });
          }
        }
      } catch (err) {
        console.error("Error fetching candidate:", err);
      } finally {
        setLoadingData(false);
      }
    };
    loadData();
  }, []);

  /* ── Load divisions on mount ── */
  useEffect(() => {
    api.getDivisions()
      .then(res => { if (res.success) setDivisionsList(res.content || []); })
      .catch(err => console.error("Error loading divisions:", err));
  }, []);

  /* ── CHANGE 1: Load units on mount from GET /enrollment/units ── */
  useEffect(() => {
    api.getUnits()
      .then(res => { if (res.success) setUnitsList(res.content || []); })
      .catch(err => console.error("Error loading units:", err));
  }, []);

  /* ── Load blood groups on mount ── */
  useEffect(() => {
    api.getBloodGroups()
      .then(res => { if (res.success && res.content) setBloodGroupList(res.content); })
      .catch(err => console.error("Blood group fetch error:", err));
  }, []);

  /* ── Division change: loads brands + departments + shifts ── */
  const handleDivisionChange = async (division) => {
    setForm(prev => ({
      ...prev, division,
      brand: "", businessUnit: "", unit: "", department: "",
      designation: "", category: "", subcategory: "", shift: "", location: "",
      excessMark: false,
    }));
    setBrandsList([]); setBusinessUnitsList([]); setDepartmentList([]);
    setDesignationList([]); setCategoriesList([]); setSubCategoriesList([]);
    setShiftList([]); setVacancyList([]); setLocationList([]);

    if (!division) return;
    try {
      const [brandsRes, departmentsRes, shiftsRes] = await Promise.all([
        api.getBrandsByDivision(division),
        api.getDepartments(division),
        api.getShifts(division),
      ]);
      if (brandsRes.success) setBrandsList(brandsRes.content || []);
      if (departmentsRes.success) setDepartmentList(departmentsRes.content || []);
      if (shiftsRes.success) setShiftList(shiftsRes.content || []);
    } catch (err) {
      console.error("Error loading division data:", err);
      toast.error("Failed to load division data");
    }
  };

  /* ── Brand change: loads business units ── */
  const handleBrandChange = async (brand) => {
    setForm(prev => ({ ...prev, brand, businessUnit: "", unit: "", location: "" }));
    setBusinessUnitsList([]); setLocationList([]);

    if (!brand) return;
    try {
      const res = await api.getBusinessUnitsByBrand(brand);
      if (res.success && res.content) setBusinessUnitsList(res.content);
    } catch (err) {
      console.error("Error loading business units:", err);
      toast.error("Failed to load business units");
    }
  };

  /* ── Department change: loads designations + categories ── */
  const handleDepartmentChange = async (department) => {
    setForm(prev => ({ ...prev, department, designation: "", category: "", subcategory: "", excessMark: false }));
    setDesignationList([]); setCategoriesList([]); setSubCategoriesList([]); setVacancyList([]);

    if (!department) return;
    try {
      const [designationRes, categoriesRes] = await Promise.all([
        api.getgetBunitDesignation(department),
        api.getCategories(department),
      ]);
      if (designationRes.success && designationRes.content) setDesignationList(designationRes.content);
      if (categoriesRes.success && categoriesRes.content) setCategoriesList(categoriesRes.content);
    } catch (err) {
      console.error("Department data fetch error:", err);
      toast.error("Failed to load department data");
    }
  };

  /* ── Business Unit change: auto-fills unit field from selected BU data ── */
  const handleBunitChange = (businessUnit) => {
    const selectedBU = businessUnitsList.find((item) => item.Business_unit === businessUnit);
    setForm((prev) => ({
      ...prev, businessUnit,
      unit: selectedBU?.Unit || "",
      designation: "", location: "",
    }));
    setVacancyList([]);
    // NOTE: Location is now loaded by the Unit dropdown (handleUnitChange), not here.
    // If BU auto-fills a unit, also load locations for that unit.
    const autoUnit = selectedBU?.Unit;
    if (autoUnit) {
      api.getLocationsByUnit(autoUnit)
        .then(res => { if (res.success && res.content) setLocationList(res.content); })
        .catch(err => { console.error("Location fetch error:", err); setLocationList([]); });
    } else {
      setLocationList([]);
    }
  };

  /* ── CHANGE 2: Unit dropdown change — loads locations via GET /enrollment/locations/:unit ── */
  const handleUnitChange = async (unit) => {
    setForm((prev) => ({ ...prev, unit, location: "" }));
    setLocationList([]);

    if (!unit) return;
    try {
      const res = await api.getLocationsByUnit(unit);
      if (res.success && res.content) setLocationList(res.content);
    } catch (err) {
      console.error("Location fetch error for unit:", err);
      toast.error("Failed to load location data");
    }
  };

  /* ── CHANGE 3 (helper): central vacancy fetch using GET /vacancy with all 4 params ── */
  // const fetchVacancy = async ({ businessUnit, designation, category, subCategory }) => {
  //   if (!businessUnit || !designation) { setVacancyList([]); return; }
  //   try {
  //     const res = await api.getVacancyDetails(businessUnit, designation, category, subCategory);
  //     setVacancyList(res.success && res.content ? res.content : []);
  //   } catch (err) {
  //     console.error("Vacancy fetch error:", err);
  //     setVacancyList([]);
  //     toast.error("Failed to load vacancy details");
  //   }
  // };
  /* ── Vacancy Fetch ── */
const fetchVacancy = async ({
  businessUnit,
  designation,
  category,
  subCategory
}) => {

  // 🔹 Validation
  if (
    !businessUnit ||
    !designation ||
    !category ||
    !subCategory
  ) {

    setVacancyList([]);

    return;
  }

  try {

    const res =
      await api.getVacancyDetails(
        businessUnit,
        designation,
        category,
        subCategory
      );

    if (
      res.success &&
      Array.isArray(res.content)
    ) {

      setVacancyList(
        res.content
      );

    } else {

      setVacancyList([]);
    }

  } catch (err) {

    console.error(
      "Vacancy fetch error:",
      err
    );

    setVacancyList([]);

    toast.error(
      "Failed to load vacancy details"
    );
  }
};




// ── Auto fetch vacancy ──
useEffect(() => {

  fetchVacancy({

    businessUnit:
      form.businessUnit,

    designation:
      form.designation,

    category:
      form.category,

    subCategory:
      form.subCategory

  });

}, [

  form.businessUnit,
  form.designation,
  form.category,
  form.subCategory

]);



  /* ── Designation change: triggers vacancy fetch ── */
  const handleDesignationChange = async (designation) => {
    setForm((prev) => ({ ...prev, designation, excessMark: false }));
    await fetchVacancy({
      businessUnit: form.businessUnit,
      designation,
      category: form.category,
      subCategory: form.subcategory,
    });
  };

  /* ── Category change: loads subcategories + refreshes vacancy ── */
  const handleCategoryChange = async (category) => {
    setForm(prev => ({ ...prev, category, subcategory: "" }));
    setSubCategoriesList([]); setVacancyList([]);

    if (category) {
      try {
        const res = await api.getSubCategoriesByCategory(category);
        if (res.success) setSubCategoriesList(res.content || []);
      } catch (err) {
        console.error("Error loading subcategories:", err);
      }
    }
    // Refresh vacancy; subcategory reset to ""
    await fetchVacancy({
      businessUnit: form.businessUnit,
      designation: form.designation,
      category,
      subCategory: "",
    });
  };

  /* ── CHANGE 3: Subcategory change now refreshes vacancy with all 4 params ── */
  const handleSubcategoryChange = async (subcategory) => {
    setForm(prev => ({ ...prev, subcategory }));
    await fetchVacancy({
      businessUnit: form.businessUnit,
      designation: form.designation,
      category: form.category,
      subCategory: subcategory,
    });
  };

  /* ── Pincode autocomplete ── */
  const handlePincodeInput = async (e) => {
    const value = e.target.value;
    setForm(prev => ({ ...prev, pincode: value, city: "", district: "", state: "" }));
    setCityOptions([]); setCityMapping({});
    if (value.length < 2) { setPincodeSuggestions([]); setShowPincodeSuggestions(false); return; }
    try {
      const res = await api.getPincodeSuggestions(value);
      if (res.success && res.content) { setPincodeSuggestions(res.content); setShowPincodeSuggestions(true); }
      else setPincodeSuggestions([]);
    } catch (err) { console.error("Pincode suggestions error:", err); setPincodeSuggestions([]); }
  };

  const selectPincode = async (pincode) => {
    setForm(prev => ({ ...prev, pincode, city: "", district: "", state: "" }));
    setPincodeSuggestions([]); setShowPincodeSuggestions(false);
    try {
      const res = await api.getPincodeDetails(pincode);
      if (res.success && res.content) {
        const locations = res.content;
        if (!Array.isArray(locations) || locations.length === 0) { setCityOptions([]); return; }
        const cityMap = {};
        const cities = locations.map((loc) => { cityMap[loc.City] = { district: loc.DISTRICT, state: loc.State }; return loc.City; });
        setCityOptions(cities); setCityMapping(cityMap);
        if (cities.length > 0) {
          const firstCity = cities[0];
          setForm(prev => ({ ...prev, city: firstCity, district: cityMap[firstCity].district, state: cityMap[firstCity].state }));
        }
      }
    } catch (err) { console.error("City fetch error:", err); }
  };

  const fetchPincodeCities = async () => {
    const pincode = form.pincode.trim();
    if (!pincode || pincode.length !== 6) { toast.warning("Please enter a valid 6-digit pincode"); return; }
    try {
      const res = await api.getPincodeDetails(pincode);
      if (res.success && res.content) {
        const locations = res.content;
        if (!Array.isArray(locations) || locations.length === 0) { toast.warning("No cities found for this pincode"); setCityOptions([]); return; }
        const cityMap = {};
        const cities = locations.map((loc) => { cityMap[loc.City] = { district: loc.DISTRICT, state: loc.State }; return loc.City; });
        setCityOptions(cities); setCityMapping(cityMap);
        toast.success(`Found ${cities.length} city(s) for pincode ${pincode}`);
        if (cities.length > 0) {
          const firstCity = cities[0];
          setForm(prev => ({ ...prev, city: firstCity, district: cityMap[firstCity].district, state: cityMap[firstCity].state }));
        }
      } else { toast.warning("No location data found for this pincode"); setCityOptions([]); }
    } catch (err) { console.error("Pincode fetch error:", err); toast.error("Failed to fetch city details"); }
  };

  const handleCitySelect = (city) => {
    const loc = cityMapping[city];
    setForm(prev => ({ ...prev, city, district: loc?.district || "", state: loc?.state || "" }));
  };

  const validateAge = (dob) => {
    if (!dob) return true;
    const birthDate = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) age--;
    return age >= 16;
  };

  /* ── Form handlers ── */
  const hc = e => { const { name, value } = e.target; setForm(p => ({ ...p, [name]: value })); };
  const handlePhoto = e => { const f = e.target.files[0]; if (f) setPhoto(URL.createObjectURL(f)); };
  const handleFamily = (i, field, val) => setFamily(p => { const u = [...p]; u[i] = { ...u[i], [field]: val }; return u; });
  const handleExp = (i, field, val) => setExperience(p => { const u = [...p]; u[i] = { ...u[i], [field]: val }; return u; });
  const handleComm = (lang, field, val) => setCommunication(p => ({ ...p, [lang]: { ...p[lang], [field]: val } }));
  const hof = e => setOfficialForm(p => ({ ...p, [e.target.name]: e.target.value }));
  const hofV = (k, v) => setOfficialForm(p => ({ ...p, [k]: v }));
  const hsal = e => setSalaryForm(p => ({ ...p, [e.target.name]: e.target.value }));

  /* ── Save handlers ── */
  // const handleTab1Save = async () => {
  //   if (!form.name || !form.mobile) { toast.error("Name and Mobile are required"); return; }
  //   if (!validateAge(form.dob)) { toast.error("Employee age must be 17 years or above."); return; }
  //   try {
  //     setSaving(true);
  //     const res = await api.createEmployee({
  //       EmployeeName: form.name, PhoneNo: form.mobile,
  //       Aadhar: form.aadhar, Pan: form.pan, FatherName: form.father,
  //       DateOfBirth: form.dob, Gender: form.gender,
  //       PermanentAddress: form.permAddress, PresentAddress: form.presAddress,
  //       Pincode: form.pincode, City: form.city, District: form.district, State: form.state,
  //       Nationality: form.nationality, Religion: form.religion,
  //       MaritalStatus: form.marital, MarriageDate: form.marriageDate,
  //       Email: form.mail, BloodGroup: form.blood, FoodPreference: form.food,
  //       DrivingLicense: form.license, PassportNo: form.passport, PassportValidity: form.passportValid,
  //       Division: form.division, Brand: form.brand, BusinessUnit: form.businessUnit, Unit: form.unit,
  //       Location: form.location, Shift: form.shift, Designation: form.designation, Department: form.department,
  //       Category: form.category, Subcategory: form.subcategory,
  //       ExcessMark: form.excessMark,
  //       FamilyDetails: family, WorkExperience: experience,
  //       CommunicationSkills: communication, Photo: photo,
  //     });
  //     setEmployeeId(res.data?.employeeId || res.employeeId);
  //     setTab1Done(true); setActiveTab(2);
  //     toast.success("Employee created! Moving to Official Details");
  //   } catch (err) {
  //     toast.error("Failed: " + (err.response?.data?.message || err.message));
  //   } finally { setSaving(false); }
  // };
const handleTab1Save = async () => {
  if (!form.name || !form.mobile) { toast.error("Name and Mobile are required"); return; }
  if (!validateAge(form.dob)) { toast.error("Employee age must be 17 years or above."); return; }
  try {
    setSaving(true);
    const res = await api.createEmployee({
      EmployeeName: form.name, PhoneNo: form.mobile,
      Aadhar: form.aadhar, Pan: form.pan, FatherName: form.father,
      DateOfBirth: form.dob, Gender: form.gender,
      PermanentAddress: form.permAddress, PresentAddress: form.presAddress,
      Pincode: form.pincode, City: form.city, District: form.district, State: form.state,
      Nationality: form.nationality, Religion: form.religion,
      MaritalStatus: form.marital, MarriageDate: form.marriageDate,
      Email: form.mail, BloodGroup: form.blood, FoodPreference: form.food,
      DrivingLicense: form.license, PassportNo: form.passport, PassportValidity: form.passportValid,
      Division: form.division, Brand: form.brand, BusinessUnit: form.businessUnit, Unit: form.unit,
      Location: form.location, Shift: form.shift, Designation: form.designation, Department: form.department,
      Category: form.category, Subcategory: form.subcategory,
      ExcessMark: form.excessMark,
      // These fields are ignored by backend but can stay
      FamilyDetails: family, WorkExperience: experience,
      CommunicationSkills: communication, Photo: photo,
    });
    
    // ✅ Correct way to extract employeeId and employeemasterid
    const employeeId = res.content?.employeeId;
    const employeemasterid = res.content?.employeemasterid;
    
    if (!employeeId) throw new Error("No employeeId returned");
    
    setEmployeeId(employeeId);
    setTab1Done(true);
    setActiveTab(2);
    toast.success("Employee created! Moving to Official Details");
  } catch (err) {
    toast.error("Failed: " + (err.response?.data?.message || err.message));
  } finally { setSaving(false); }
};





  const handleTab2Save = async () => {
    if (!employeeId) { toast.error("Complete Tab 1 first"); return; }
    try {
      setSaving(true);
      await api.updateOfficialDetails(employeeId, { ...officialForm, employeeId });
      setTab2Done(true); setActiveTab(3);
      toast.success("Official details saved");
    } catch (err) {
      toast.error("Failed: " + (err.response?.data?.message || err.message));
    } finally { setSaving(false); }
  };

  const handleTab3Save = async () => {
    if (!employeeId) { toast.error("Employee ID missing"); return; }
    try {
      setSaving(true);
      await api.updateSalaryDetails(employeeId, salaryForm);
      toast.success("Onboarding complete! 🎉");
      navigate("/selectedCandidates");
    } catch (err) {
      toast.error("Failed: " + (err.response?.data?.message || err.message));
    } finally { setSaving(false); }
  };

  /* ── Grid styles ── */
  const g2 = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 };
  const g3 = { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 14 };
  const g4 = { display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 14, marginBottom: 14 };

  if (loadingData) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc" }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ width: 40, height: 40, border: "4px solid #e0e7ff", borderTopColor: "#6366f1", borderRadius: "50%", animation: "spin 0.8s linear infinite", margin: "0 auto 12px" }} />
          <div style={{ color: "#6b7280", fontSize: 14 }}>Loading candidate data…</div>
        </div>
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  const TabBtn = ({ num, label, icon, done }) => {
    const isActive = activeTab === num;
    return (
      <button type="button" onClick={() => setActiveTab(num)}
        style={{
          flex: 1, padding: "14px 8px",
          background: isActive ? "#f0fdf4" : "#fff",
          border: "none",
          borderBottom: isActive ? "3px solid #16a34a" : "3px solid transparent",
          fontWeight: isActive ? 700 : 500, fontSize: 13,
          color: isActive ? "#065f46" : "#6b7280",
          cursor: "pointer", fontFamily: "inherit",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          transition: "all 0.15s",
        }}>
        <span style={{ fontSize: 16 }}>{icon}</span>
        {label}
        {done && (
          <span style={{ width: 18, height: 18, borderRadius: "50%", background: "#16a34a", color: "#fff", fontSize: 10, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, flexShrink: 0 }}>✓</span>
        )}
      </button>
    );
  };

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <FontStyle />

      <div style={{ width: "100%", padding: "28px 32px 60px" }}>
        <div style={{ background: "#fff", borderRadius: 20, boxShadow: "0 4px 32px rgba(0,0,0,0.07)", overflow: "hidden" }}>

          {/* Header */}
          <div style={{ background: "linear-gradient(135deg,#064e3b,#047857)", padding: "20px 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(255,255,255,0.18)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>🧑‍💼</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 800, fontSize: 17 }}>Employee Onboarding</div>
                <div style={{ color: "rgba(255,255,255,0.65)", fontSize: 12, marginTop: 2 }}>
                  {candidateProp.name || form.name || "New Employee"}
                  {employeeId && <span style={{ marginLeft: 8, background: "rgba(255,255,255,0.2)", borderRadius: 20, padding: "1px 10px", fontSize: 11 }}>ID: {employeeId}</span>}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {[1, 2, 3].map(n => (
                <div key={n} style={{ width: n === activeTab ? 24 : 8, height: 8, borderRadius: 4, background: n === activeTab ? "#fff" : tab1Done && n <= 2 || tab2Done && n <= 3 ? "rgba(255,255,255,0.5)" : "rgba(255,255,255,0.2)", transition: "all 0.2s" }} />
              ))}
            </div>
          </div>

          {/* Tab bar */}
          <div style={{ display: "flex", borderBottom: "1px solid #f1f5f9" }}>
            <TabBtn num={1} label="Personal & Employment" icon="📋" done={tab1Done} />
            <TabBtn num={2} label="Official Details" icon="🏢" done={tab2Done} />
            <TabBtn num={3} label="Salary Details" icon="💰" done={false} />
          </div>

          {/* Tab content */}
          <div style={{ padding: "28px 28px 20px" }}>

            {/* ── TAB 1 ── */}
            {activeTab === 1 && (
              <>
                <Section title="Personal Details" badge="Section 1">

                  <div style={{ display: "flex", gap: 20, alignItems: "flex-start", marginBottom: 14 }}>
                    <div style={{ flex: 1 }}>

                      <div className="g4" style={g4}>
                        <FloatField label="Employee Full Name *" icon={<FaUser size={16} />} hasValue={!!form.name}>
                          <input name="name" value={form.name} onChange={hc} placeholder=" " />
                        </FloatField>
                        <FloatField label="Mobile No *" icon={<FaPhoneAlt size={14} />} hasValue={!!form.mobile}>
                          <input name="mobile" value={form.mobile} onChange={hc} placeholder=" " maxLength={10} />
                        </FloatField>
                        <FloatField label="Email ID" icon={<FaEnvelope size={14} />} hasValue={!!form.mail}>
                          <input type="email" name="mail" value={form.mail} onChange={hc} placeholder=" " />
                        </FloatField>
                        <FloatField label="Date of Birth *" hasValue={!!form.dob}>
                          <input type="date" name="dob" value={form.dob} onChange={hc} placeholder=" "
                            max={new Date(new Date().setFullYear(new Date().getFullYear() - 17)).toISOString().split("T")[0]} />
                        </FloatField>
                      </div>

                      <div className="g3" style={g3}>
                        <FloatField label="Father / Husband Name" hasValue={!!form.father}>
                          <input name="father" value={form.father} onChange={hc} placeholder=" " />
                        </FloatField>
                        <FloatField label="Blood Group" hasValue={!!form.blood}>
                          <select name="blood" value={form.blood} onChange={hc}>
                            <option value=""></option>
                            {bloodGroupList.map((blood) => (<option key={blood} value={blood}>{blood}</option>))}
                          </select>
                        </FloatField>
                        <div style={{ marginBottom: 16 }}>
                          <FieldLabel>Gender *</FieldLabel>
                          <PillRadio value={form.gender} onChange={v => setForm(p => ({ ...p, gender: v }))} options={["Male", "Female", "Other"]} />
                        </div>
                      </div>
                    </div>

                    {/* Photo upload */}
                    <div style={{ flexShrink: 0 }}>
                      <div onClick={() => photoInputRef.current?.click()}
                        style={{ width: 130, height: 155, borderRadius: 14, border: `2px dashed ${photo ? "#10b981" : "#c7d2fe"}`, background: photo ? "#f0fdf4" : "#fafbff", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", cursor: "pointer", overflow: "hidden", transition: "all 0.2s" }}>
                        {photo
                          ? <img src={photo} alt="Employee" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          : <>
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="1.5"><path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" /><circle cx="12" cy="13" r="4" /></svg>
                            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 8, textAlign: "center", lineHeight: 1.5 }}>Click to<br />upload photo</div>
                          </>
                        }
                      </div>
                      <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
                      {photo && (
                        <button type="button" onClick={() => setPhoto(null)} style={{ marginTop: 6, width: "100%", fontSize: 11, color: "#ef4444", background: "none", border: "none", cursor: "pointer", textAlign: "center" }}>Remove</button>
                      )}
                    </div>
                  </div>

                  <div className="g3" style={g3}>
                    <FloatField label="PAN Card No" icon={<Ic d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />} hasValue={!!form.pan}>
                      <input name="pan" value={form.pan} onChange={hc} placeholder=" " style={{ textTransform: "uppercase" }} maxLength={10} />
                    </FloatField>
                    <FloatField label="Aadhar No" hasValue={!!form.aadhar}>
                      <input name="aadhar" value={form.aadhar} onChange={hc} placeholder=" " maxLength={14} />
                    </FloatField>
                    <FloatField label="Aadhar Linked Mobile No" hasValue={!!form.aadharMobile}>
                      <input name="aadharMobile" value={form.aadharMobile} onChange={hc} placeholder=" " />
                    </FloatField>
                  </div>

                  <div className="g2" style={g2}>
                    <FloatField label="Permanent Address *" hasValue={!!form.permAddress}>
                      <textarea name="permAddress" value={form.permAddress} onChange={hc} placeholder=" " rows={3} style={{ paddingTop: 22 }} />
                    </FloatField>
                    <FloatField label="Present Address" hasValue={!!form.presAddress}>
                      <textarea name="presAddress" value={form.presAddress} onChange={hc} placeholder=" " rows={3} style={{ paddingTop: 22 }} />
                    </FloatField>
                  </div>

                  {/* Pincode with autocomplete */}
                  <div className="g4" style={g4}>
                    <div className="pincode-wrapper">
                      <FloatField label="Pincode" hasValue={!!form.pincode}>
                        <input name="pincode" value={form.pincode} onChange={handlePincodeInput} placeholder=" " maxLength={6} autoComplete="off" />
                      </FloatField>
                      <button type="button" className="pincode-button" onClick={fetchPincodeCities}><FaSearch size={14} /></button>
                      {showPincodeSuggestions && pincodeSuggestions.length > 0 && (
                        <div className="pincode-suggestions">
                          {pincodeSuggestions.map((p, idx) => (
                            <div key={idx} className="pincode-suggestion-item" onClick={() => selectPincode(p)}>{p}</div>
                          ))}
                        </div>
                      )}
                    </div>
                    <FloatField label="City" hasValue={!!form.city}>
                      <select name="city" value={form.city} onChange={(e) => handleCitySelect(e.target.value)}>
                        <option value=""></option>
                        {cityOptions.map(city => (<option key={city} value={city}>{city}</option>))}
                      </select>
                    </FloatField>
                    <FloatField label="District" hasValue={!!form.district}>
                      <input name="district" value={form.district} readOnly />
                    </FloatField>
                    <FloatField label="State" hasValue={!!form.state}>
                      <input name="state" value={form.state} readOnly />
                    </FloatField>
                  </div>

                  <div className="g4" style={g4}>
                    <div style={{ marginBottom: 14 }}>
                      <FieldLabel>Religion</FieldLabel>
                      <PillRadio value={form.religion} onChange={v => setForm(p => ({ ...p, religion: v }))} options={["Christian", "Hindu", "Muslim", "Others"]} />
                    </div>
                    <div style={{ marginBottom: 14, display: "flex", flexDirection: "column", alignItems: "center" }}>
                      <FieldLabel>Food Preference</FieldLabel>
                      <PillRadio value={form.food} onChange={v => setForm(p => ({ ...p, food: v }))} options={["Veg", "Non-Veg"]} />
                    </div>
                    <div style={{ marginBottom: 10 }}>
                      <FieldLabel>Marital Status</FieldLabel>
                      <PillRadio value={form.marital} onChange={v => setForm(p => ({ ...p, marital: v }))} options={["Married", "Single", "Divorced", "Widowed"]} />
                    </div>
                    <FloatField label="Marriage Date" hasValue={!!form.marriageDate}>
                      <input type="date" name="marriageDate" value={form.marriageDate} onChange={hc} placeholder=" " />
                    </FloatField>
                  </div>

                  <div className="g3" style={g3}>
                    <FloatField label="Driving License No" hasValue={!!form.license}>
                      <input name="license" value={form.license} onChange={hc} placeholder=" " />
                    </FloatField>
                    <FloatField label="Passport No" hasValue={!!form.passport}>
                      <input name="passport" value={form.passport} onChange={hc} placeholder=" " />
                    </FloatField>
                    <FloatField label="Passport Validity" hasValue={!!form.passportValid}>
                      <input type="date" name="passportValid" value={form.passportValid} onChange={hc} placeholder=" " />
                    </FloatField>
                    <div />
                  </div>

                </Section>

                <Divider />

                <Section
                  title={
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <span>Employment Details</span>
                      <span style={{ fontSize: 10, fontWeight: 600, color: "#6366f1", background: "#ede9fe", padding: "2px 8px", borderRadius: "100px" }}>Section 2</span>
                      <span style={{ fontSize: 11, fontWeight: 600, color: "#64748b" }}>Candidate Name :</span>
                      <span style={{ fontSize: 14, fontWeight: 600 }}>{form.name || "Candidate"}</span>
                    </div>
                  }
                >
                  <div className="g4" style={g4}>
                    {/* Division */}
                    <FloatField label="Division" hasValue={!!form.division}>
                      <select name="division" value={form.division} onChange={(e) => handleDivisionChange(e.target.value)}>
                        <option value=""></option>
                        {divisionsList.map(div => (<option key={div} value={div}>{div}</option>))}
                      </select>
                    </FloatField>

                    {/* Brand */}
                    <FloatField label="Brand" hasValue={!!form.brand}>
                      <select name="brand" value={form.brand} onChange={(e) => handleBrandChange(e.target.value)} disabled={!form.division}>
                        <option value=""></option>
                        {brandsList.map(brand => (<option key={brand} value={brand}>{brand}</option>))}
                      </select>
                    </FloatField>

                    {/* Business Unit */}
                    <FloatField label="Business Unit" hasValue={!!form.businessUnit}>
                      <select name="businessUnit" value={form.businessUnit} onChange={(e) => handleBunitChange(e.target.value)} disabled={!form.brand}>
                        <option value=""></option>
                        {businessUnitsList.map((bu) => (<option key={bu.Business_unit} value={bu.Business_unit}>{bu.Business_unit}</option>))}
                      </select>
                    </FloatField>

                    {/* CHANGE 1: Unit — now a dynamic dropdown from GET /enrollment/units
                        onChange triggers GET /enrollment/locations/:unit */}
                    <FloatField label="Unit" hasValue={!!form.unit}>
                      <select name="unit" value={form.unit} onChange={(e) => handleUnitChange(e.target.value)}>
                        <option value=""></option>
                        {unitsList.map((unit) => (<option key={unit} value={unit}>{unit}</option>))}
                      </select>
                    </FloatField>
                  </div>

                  <div className="g4" style={g4}>
                    {/* Department */}
                    <FloatField label="Department" hasValue={!!form.department}>
                      <select name="department" value={form.department} onChange={(e) => handleDepartmentChange(e.target.value)} disabled={!form.division}>
                        <option value=""></option>
                        {departmentList.map((department) => (<option key={department} value={department}>{department}</option>))}
                      </select>
                    </FloatField>

                    {/* Category */}
                    <FloatField label="Category" hasValue={!!form.category}>
                      <select name="category" value={form.category} onChange={(e) => handleCategoryChange(e.target.value)} disabled={!form.department}>
                        <option value=""></option>
                        {categoriesList.map(cat => (<option key={cat} value={cat}>{cat}</option>))}
                      </select>
                    </FloatField>

                    {/* CHANGE 3: Sub-Category onChange now calls handleSubcategoryChange to refresh vacancy */}
                    <FloatField label="Sub-Category" hasValue={!!form.subcategory}>
                      <select name="subcategory" value={form.subcategory} onChange={(e) => handleSubcategoryChange(e.target.value)} disabled={!form.category}>
                        <option value=""></option>
                        {subCategoriesList.map(sub => (<option key={sub} value={sub}>{sub}</option>))}
                      </select>
                    </FloatField>

                    {/* Designation */}
                    <FloatField label="Designation" hasValue={!!form.designation}>
                      <select name="designation" value={form.designation} onChange={(e) => handleDesignationChange(e.target.value)} disabled={!form.department}>
                        <option value=""></option>
                        {/* {designationList.map((designation) => (<option key={designation} value={designation}>{designation}</option>))} */}
                        {designationList.map((item, index) => (

  <option
    key={`${item}-${index}`}
    value={item}
  >
    {item}
  </option>

))}
                      </select>
                    </FloatField>

                    {/* CHANGE 2: Location — loaded by unit via GET /enrollment/locations/:unit, disabled until unit is selected */}
                    <FloatField label="Location-(Geo Fence)" hasValue={!!form.location}>
                      <select name="location" value={form.location} onChange={hc} disabled={!form.unit}>
                        <option value=""></option>
                        {locationList.map((loc) => (<option key={loc} value={loc}>{loc}</option>))}
                      </select>
                    </FloatField>

                    {/* Shift */}
                    <FloatField label="Shift" hasValue={!!form.shift}>
                      <select name="shift" value={form.shift} onChange={hc} disabled={!form.division}>
                        <option value=""></option>
                        {shiftList.map((shift) => (<option key={shift} value={shift}>{shift}</option>))}
                      </select>
                    </FloatField>
                  </div>
                </Section>

                {/* Vacancy Details Table */}
                <div style={{ marginTop: "20px", border: "1px solid #e2e8f0", borderRadius: "12px", overflow: "hidden", background: "#fff" }}>
                  <div style={{ padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0", fontSize: "13px", fontWeight: 700, color: "#334155" }}>
                    Vacancy Details
                  </div>
                  <table className="ef-table">
                    <thead>
                      <tr>
                        <th>Business Unit</th>
                        <th>Department</th>
                        <th>Category</th>
                        <th>SubCategory</th>
                        <th>Designation</th>
                        <th>Plan</th>
                        <th>Actual</th>
                        <th>Matched</th>
                        <th>Vacancy</th>
                      </tr>
                    </thead>
                    <tbody>
                      {vacancyList.length > 0 ? (
                        vacancyList.map((item, index) => (
                          <tr key={index}>
                            <td>{item.BusinessUnit || "-"}</td>
                            <td>{item.Department || "-"}</td>
                            <td>{item.Category || "-"}</td>
                            <td>{item.SubCategory || "-"}</td>
                            <td>{item.Designation || "-"}</td>
                            <td>{item.TotalPlan || 0}</td>
                            <td>{item.Actual || 0}</td>
                            <td>{item.Matched || 0}</td>
                            <td style={{ color: item.Vacancy > 0 ? "#dc2626" : "#16a34a", fontWeight: 700 }}>
                              {item.Vacancy || 0}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="9" style={{ textAlign: "center", padding: "18px", color: "#94a3b8" }}>
                            No vacancy data available
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {/* Excess Mark */}
                {form.businessUnit && form.designation && vacancyList.length === 0 && (
                  <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 10 }}>
                    <label style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#dc2626" }}>
                      <input type="checkbox" name="excessMark" checked={!!form.excessMark}
                        onChange={(e) => setForm(prev => ({ ...prev, excessMark: e.target.checked }))}
                        style={{ width: 16, height: 16, accentColor: "#dc2626", cursor: "pointer" }} />
                      Mark as Excess
                    </label>
                    <span style={{ fontSize: 12, color: "#94a3b8" }}>No vacancy available for selected business unit &amp; designation</span>
                  </div>
                )}

                <Divider />

                <Section title="Family Details" badge="Section 3">
                  <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 10, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 8, padding: "6px 12px", display: "inline-flex", alignItems: "center", gap: 6 }}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>
                    If working in Derik Group, mention Unit name
                  </div>
                  <table className="ef-table" style={{ marginTop: 8 }}>
                    <thead>
                      <tr>
                        <th>Relationship</th><th>Name</th><th>Date of Birth</th><th style={{ width: 36 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {family.map((row, i) => (
                        <tr key={i}>
                          <td><input value={row.relation} onChange={e => handleFamily(i, "relation", e.target.value)} placeholder="eg:Father Name" /></td>
                          <td><input value={row.name} onChange={e => handleFamily(i, "name", e.target.value)} placeholder="Full name" /></td>
                          <td><input type="date" value={row.dob} onChange={e => handleFamily(i, "dob", e.target.value)} /></td>
                          <td style={{ textAlign: "center", padding: 4 }}>
                            <button type="button" onClick={() => setFamily(p => p.filter((_, idx) => idx !== i))}
                              style={{ border: "none", background: "none", color: "#fca5a5", cursor: "pointer", fontSize: 18, lineHeight: 1 }}>×</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="ef-add-row" onClick={() => setFamily(p => [...p, { relation: "", name: "", unit: "", dob: "" }])}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    Add Family Member
                  </button>
                </Section>

                <Divider />

                <Section title="Communication Details" badge="Section 4">
                  <div style={{ border: "1px solid #e2e8f0", borderRadius: 12, overflow: "hidden" }}>
                    <div style={{ display: "grid", gridTemplateColumns: "160px 1fr 1fr 1fr", background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
                      {["Language", "Speak", "Read", "Write"].map(h => (
                        <div key={h} style={{ padding: "10px 16px", fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: ".06em" }}>{h}</div>
                      ))}
                    </div>
                    {Object.entries(communication).map(([lang, vals], li) => (
                      <div key={lang} style={{ display: "grid", gridTemplateColumns: "160px 1fr 1fr 1fr", background: li % 2 === 0 ? "#fff" : "#f8fafc", borderBottom: li < Object.keys(communication).length - 1 ? "1px solid #f1f5f9" : "none" }}>
                        <div style={{ padding: "12px 16px", display: "flex", alignItems: "center" }}>
                          {lang === "Others"
                            ? <input value={vals.label} onChange={e => handleComm(lang, "label", e.target.value)} placeholder="Others…" style={{ border: "none", background: "transparent", fontSize: 14, fontWeight: 600, color: "#0f172a", fontFamily: "inherit", outline: "none", width: "100%" }} />
                            : <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>{lang}</span>
                          }
                        </div>
                        {["speak", "read", "write"].map(s => (
                          <div key={s} style={{ padding: "12px 16px", display: "flex", alignItems: "center" }}>
                            <button type="button" onClick={() => handleComm(lang, s, !vals[s])} className={`comm-pill${vals[s] ? " checked" : ""}`}>
                              {vals[s] && (<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>)}
                              {s.charAt(0).toUpperCase() + s.slice(1)}
                            </button>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </Section>

                <Divider />

                <Section title="Work Experience" badge="Section 5">
                  <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 10, fontStyle: "italic" }}>Begin with last worked organisation</div>
                  <table className="ef-table">
                    <thead>
                      <tr>
                        <th>Organisation Name</th><th>Post Held</th><th>Period</th><th>Salary Drawn (₹)</th><th style={{ width: 36 }} />
                      </tr>
                    </thead>
                    <tbody>
                      {experience.map((row, i) => (
                        <tr key={i}>
                          <td><input value={row.company} onChange={e => handleExp(i, "company", e.target.value)} placeholder="Company name" /></td>
                          <td><input value={row.post} onChange={e => handleExp(i, "post", e.target.value)} placeholder="Designation" /></td>
                          <td><input value={row.period} onChange={e => handleExp(i, "period", e.target.value)} placeholder="e.g. 2020–2023" /></td>
                          <td><input value={row.salary} onChange={e => handleExp(i, "salary", e.target.value)} placeholder="₹ per month" /></td>
                          <td style={{ textAlign: "center", padding: 4 }}>
                            <button type="button" onClick={() => setExperience(p => p.filter((_, idx) => idx !== i))}
                              style={{ border: "none", background: "none", color: "#fca5a5", cursor: "pointer", fontSize: 18, lineHeight: 1 }}>×</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <button type="button" className="ef-add-row" onClick={() => setExperience(p => [...p, { company: "", post: "", period: "", salary: "" }])}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>
                    Add Row
                  </button>
                </Section>

                <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20, paddingTop: 16, borderTop: "1px solid #f1f5f9" }}>
                  <button type="button" className="ef-btn-outline" onClick={() => navigate(-1)}>Cancel</button>
                  <button type="button" className="ef-btn-green" onClick={handleTab1Save} disabled={saving}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                    {saving ? "Creating…" : "Create Employee & Next"}
                  </button>
                </div>
              </>
            )}

            {/* ── TAB 2 — Official Details ── */}
            {activeTab === 2 && (
              <>
                <Section title="Employee Identification" badge="Section 1">
                  <div style={{ maxWidth: 340 }}>
                    <FloatField label="Employee ID" hasValue={!!employeeId}>
                      <input value={employeeId || ""} readOnly placeholder=" " style={{ cursor: "default", background: "#f1f5f9" }} />
                    </FloatField>
                    {!employeeId && (
                      <div style={{ fontSize: 12, color: "#f59e0b", background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 8, padding: "8px 12px", marginTop: -8 }}>
                        ⚠ Complete Tab 1 first to generate Employee ID
                      </div>
                    )}
                  </div>
                </Section>

                <Divider />

                <Section title="Role " badge="Section 4">
                  <div style={{ marginBottom: 14 }}>
                    <FieldLabel>Role</FieldLabel>
                    <PillRadio value={officialForm.role} onChange={v => hofV("role", v)} options={["MANAGERICAL", "SUPERVISORY", "OPERATIONAL"]} />
                  </div>
                </Section>

                <Divider />

                <Section title="Reporting & Admin" badge="Section 6">
                  <div className="g2" style={g2}>
                    <FloatField label="Report to (1)" hasValue={!!officialForm.reportTo1}>
                      <input name="reportTo1" value={officialForm.reportTo1} onChange={hof} placeholder=" " />
                    </FloatField>
                    <FloatField label="Report to (2)" hasValue={!!officialForm.reportTo2}>
                      <input name="reportTo2" value={officialForm.reportTo2} onChange={hof} placeholder=" " />
                    </FloatField>
                  </div>
                  <div className="g3" style={g3}>
                    <FloatField label="Date of Joining (DOJ) *" hasValue={!!officialForm.doj}>
                      <input type="date" name="doj" value={officialForm.doj} onChange={hof} placeholder=" " />
                    </FloatField>
                    <FloatField label="Pay Unit" hasValue={!!officialForm.payUnit}>
                      <input name="payUnit" value={officialForm.payUnit} onChange={hof} placeholder=" " />
                    </FloatField>
                    <FloatField label="Referred By" hasValue={!!officialForm.referredBy}>
                      <input name="referredBy" value={officialForm.referredBy} onChange={hof} placeholder=" " />
                    </FloatField>
                  </div>
                  <div style={{ marginBottom: 14 }}>
                    <FieldLabel>Grade</FieldLabel>
                    <PillRadio value={officialForm.grade} onChange={v => hofV("grade", v)} options={["A", "B", "C", "D"]} />
                  </div>
                </Section>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, paddingTop: 16, borderTop: "1px solid #f1f5f9" }}>
                  <button type="button" className="ef-btn-outline" onClick={() => setActiveTab(1)}>← Back</button>
                  <button type="button" className="ef-btn-green" onClick={handleTab2Save} disabled={saving}>
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12" /></svg>
                    {saving ? "Saving…" : "Save & Next"}
                  </button>
                </div>
              </>
            )}

            {/* ── TAB 3 — Salary Details ── */}
            {activeTab === 3 && (
              <>
                <Section title="Salary Details" badge="Final Step">
                  <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 12, padding: "14px 18px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
                    <span style={{ fontSize: 13, color: "#065f46" }}>Enter the salary components for <strong>{form.name || "this employee"}</strong></span>
                  </div>

                  <div className="g2" style={g2}>
                    <FloatField label="Basic Salary (₹)" hasValue={!!salaryForm.basicSalary}>
                      <input type="number" name="basicSalary" value={salaryForm.basicSalary} onChange={e => {
                        const basic = Number(e.target.value) || 0;
                        const hra = Number(salaryForm.hra) || 0;
                        const allow = Number(salaryForm.allowance) || 0;
                        setSalaryForm(p => ({ ...p, basicSalary: e.target.value, totalSalary: String(basic + hra + allow) }));
                      }} placeholder=" " min="0" />
                    </FloatField>
                    <FloatField label="PF (₹)" hasValue={!!salaryForm.hra}>
                      <input type="number" name="hra" value={salaryForm.hra} onChange={e => {
                        const basic = Number(salaryForm.basicSalary) || 0;
                        const hra = Number(e.target.value) || 0;
                        const allow = Number(salaryForm.allowance) || 0;
                        setSalaryForm(p => ({ ...p, hra: e.target.value, totalSalary: String(basic + hra + allow) }));
                      }} placeholder=" " min="0" />
                    </FloatField>
                  </div>

                  <div className="g2" style={g2}>
                    <FloatField label="Other Allowance (₹)" hasValue={!!salaryForm.allowance}>
                      <input type="number" name="allowance" value={salaryForm.allowance} onChange={e => {
                        const basic = Number(salaryForm.basicSalary) || 0;
                        const hra = Number(salaryForm.hra) || 0;
                        const allow = Number(e.target.value) || 0;
                        setSalaryForm(p => ({ ...p, allowance: e.target.value, totalSalary: String(basic + hra + allow) }));
                      }} placeholder=" " min="0" />
                    </FloatField>
                    <FloatField label="Total Salary (₹) — Auto calculated" hasValue={!!salaryForm.totalSalary}>
                      <input type="number" name="totalSalary" value={salaryForm.totalSalary} onChange={hsal} placeholder=" " style={{ background: "#f0fdf4", fontWeight: 700, color: "#065f46" }} />
                    </FloatField>
                  </div>

                  <div style={{ marginTop: 24 }}>
                    <FieldLabel>Bank Details</FieldLabel>
                    <div className="g3" style={g3}>
                      <FloatField label="Bank Name" hasValue={!!salaryForm.bankName}>
                        <input name="bankName" value={salaryForm.bankName} onChange={hsal} placeholder=" " />
                      </FloatField>
                      <FloatField label="Account No." hasValue={!!salaryForm.accountNo}>
                        <input name="accountNo" value={salaryForm.accountNo} onChange={hsal} placeholder=" " />
                      </FloatField>
                      <FloatField label="IFSC Code" hasValue={!!salaryForm.ifscCode}>
                        <input name="ifscCode" value={salaryForm.ifscCode} onChange={hsal} placeholder=" " style={{ textTransform: "uppercase" }} />
                      </FloatField>
                    </div>
                  </div>

                  <div style={{ marginTop: 24 }}>
                    <FieldLabel>PF / ESIC Details</FieldLabel>
                    <div className="g3" style={g3}>
                      <FloatField label="PF / UAN No." hasValue={!!salaryForm.pfUanNo}>
                        <input name="pfUanNo" value={salaryForm.pfUanNo} onChange={hsal} placeholder=" " />
                      </FloatField>
                      <FloatField label="ESIC No." hasValue={!!salaryForm.esicNo}>
                        <input name="esicNo" value={salaryForm.esicNo} onChange={hsal} placeholder=" " />
                      </FloatField>
                      <FloatField label="PF/ESI Nominee Name" hasValue={!!salaryForm.pfEsiNominee}>
                        <input name="pfEsiNominee" value={salaryForm.pfEsiNominee} onChange={hsal} placeholder=" " />
                      </FloatField>
                    </div>
                    <div className="g2" style={g2}>
                      <FloatField label="Dispensary Location" hasValue={!!salaryForm.dispensaryLocation}>
                        <input name="dispensaryLocation" value={salaryForm.dispensaryLocation} onChange={hsal} placeholder=" " />
                      </FloatField>
                      <div />
                    </div>
                  </div>

                  {(salaryForm.basicSalary || salaryForm.hra || salaryForm.allowance) && (
                    <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 12, padding: "16px 20px", marginTop: 16 }}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: ".06em", marginBottom: 12 }}>Breakdown</div>
                      {[
                        ["Basic Salary", salaryForm.basicSalary],
                        ["PF", salaryForm.hra],
                        ["Allowance", salaryForm.allowance],
                      ].map(([label, val]) => val ? (
                        <div key={label} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#374151", marginBottom: 6 }}>
                          <span>{label}</span>
                          <span style={{ fontWeight: 600 }}>₹{Number(val).toLocaleString("en-IN")}</span>
                        </div>
                      ) : null)}
                      <div style={{ borderTop: "1px solid #e2e8f0", marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between", fontSize: 14, fontWeight: 700, color: "#065f46" }}>
                        <span>Total CTC</span>
                        <span>₹{Number(salaryForm.totalSalary || 0).toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  )}
                </Section>

                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 20, paddingTop: 16, borderTop: "1px solid #f1f5f9" }}>
                  <button type="button" className="ef-btn-outline" onClick={() => setActiveTab(2)}>← Back</button>
                  <button type="button" className="ef-btn-green" onClick={handleTab3Save} disabled={saving}>
                    🎉 {saving ? "Completing…" : "Complete Onboarding"}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingPage;