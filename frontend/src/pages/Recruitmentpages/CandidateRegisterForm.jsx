import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";
import {
  PersonFill, TelephoneFill, GeoAltFill, CloudArrowUpFill,
  CalendarEventFill, BuildingFill, PatchCheckFill, BriefcaseFill,
  CurrencyRupee, EnvelopeFill, GenderAmbiguous, Diagram3Fill,
} from "react-bootstrap-icons";
import { jwtDecode } from "jwt-decode";

const getApiClient = () =>
  axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL });

const formatDateOnly = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const numberToWords = (num) => {
  if (num === "" || num === null || num === undefined) return "";
  const n = Number(num);
  if (Number.isNaN(n)) return "";
  if (n === 0) return "Zero";
  const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
  const b100 = (v) => v < 20 ? ones[v] : `${tens[Math.floor(v / 10)]}${v % 10 ? " " + ones[v % 10] : ""}`;
  const b1000 = (v) => { let r = ""; const h = Math.floor(v / 100), rem = v % 100; if (h) r += `${ones[h]} Hundred`; if (rem) r += `${r ? " " : ""}${b100(rem)}`; return r; };
  let res = "", num2 = n;
  const cr = Math.floor(num2 / 10000000); num2 %= 10000000;
  const lk = Math.floor(num2 / 100000); num2 %= 100000;
  const th = Math.floor(num2 / 1000); num2 %= 1000;
  if (cr) res += `${b1000(cr)} Crore `; if (lk) res += `${b1000(lk)} Lakh `;
  if (th) res += `${b1000(th)} Thousand `; if (num2) res += b1000(num2);
  return res.trim();
};

const inp = {
  width: "100%", padding: "11px 12px 11px 36px",
  background: "#f0fdf4", border: "1.5px solid #bbf7d0",
  borderRadius: 10, fontSize: 14, color: "#166534",
  fontWeight: 500, outline: "none", fontFamily: "inherit",
  boxSizing: "border-box", minHeight: 46,
  appearance: "none", WebkitAppearance: "none",
};
const focusOn = (e) => { e.target.style.borderColor = "#16a34a"; e.target.style.boxShadow = "0 0 0 3px rgba(22,163,74,0.12)"; };
const focusOff = (e) => { e.target.style.borderColor = "#bbf7d0"; e.target.style.boxShadow = "none"; };

const Field = ({ label, required, icon: Icon, iconColor = "#16a34a", children }) => (
  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
    <label style={{ fontSize: 11, fontWeight: 700, color: "#15803d", letterSpacing: "0.6px", textTransform: "uppercase" }}>
      {label}{required && <span style={{ color: "#ef4444", marginLeft: 3 }}>*</span>}
    </label>
    <div style={{ position: "relative" }}>
      {Icon && (
        <span style={{ position: "absolute", left: 11, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", display: "flex", alignItems: "center", zIndex: 1 }}>
          <Icon size={13} color={iconColor} />
        </span>
      )}
      {children}
    </div>
  </div>
);

const SectionHeading = ({ children }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
    <div style={{ flex: 1, height: 0, borderTop: "1px solid #bbf7d0" }} />
    <span style={{ fontSize: 11, fontWeight: 700, color: "#15803d", letterSpacing: "0.7px", textTransform: "uppercase", whiteSpace: "nowrap" }}>{children}</span>
    <div style={{ flex: 1, height: 0, borderTop: "1px solid #bbf7d0" }} />
  </div>
);

const Chevron = () => (
  <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#9ca3af", fontSize: 11 }}>▼</span>
);

const NOTICE_OPTIONS = ["Immediate", "15 Days", "30 Days"];

const CandidateRegister = () => {
  const { token } = useParams();
  const api = useMemo(() => getApiClient(), []);
  const resumeInputRef = useRef(null);
  const pincodeWrapperRef = useRef(null);

  const [pincodeSuggestions, setPincodeSuggestions] = useState([]);
  const [showPincodeSuggestions, setShowPincodeSuggestions] = useState(false);
  const [cityOptions, setCityOptions] = useState([]);
  const [cityMapping, setCityMapping] = useState({});
  const [pincodeLoading, setPincodeLoading] = useState(false);

  const [formData, setFormData] = useState({
    candidateName: "", phoneNo: "", emailId: "", gender: "",
    pincode: "", city: "", district: "", state: "",
    designation: "", department: "",
    totalYearsOfExperience: "", relevantYearsOfExperience: "",
    currentCompany: "", currentLocation: "", preferredJobLocation: "",
    noticePeriod: "", currentSalary: "", expectedSalary: "",
    resume: null,
  });

  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [alreadyRegistered, setAlreadyRegistered] = useState(false);
  const [toast, setToast] = useState({ show: false, type: "", text: "" });
  const [campaignError, setCampaignError] = useState(null);
  const [designationOptions, setDesignationOptions] = useState([]);
  const [designationLoading, setDesignationLoading] = useState(false);
  const [showOtherDesignation, setShowOtherDesignation] = useState(false);
  const [scheduleData, setScheduleData] = useState({
    CampaignId: "", campaignName: "", startDate: "", endDate: "", interviewPlace: "",
  });

  const showToast = (type, text) => {
    setToast({ show: true, type, text });
    setTimeout(() => setToast(p => ({ ...p, show: false })), 3500);
  };

  // ✅ Validate token early (before any API call)
  useEffect(() => {
    if (!token) {
      setCampaignError("invalidToken");
      setLoading(false);
      return;
    }
    try {
      const decoded = jwtDecode(token);
      // Optional: log token content to verify 'type' claim for Source
      console.log("Decoded token (for Source):", decoded);
    } catch (err) {
      setCampaignError("invalidToken");
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!token || campaignError === "invalidToken") return;

    let realCampaignId;
    try {
      const decoded = jwtDecode(token);
      realCampaignId = decoded.CampaignId;
      if (!realCampaignId) throw new Error("No CampaignId in token");
    } catch (err) {
      setCampaignError("invalidToken");
      setLoading(false);
      return;
    }

    (async () => {
      try {
        setLoading(true);
        setCampaignError(null);

        const res = await api.get(`/interview_plan/getScheduleByCampaignId/${realCampaignId}`);
        const item = res?.data?.content || res?.data?.data || res?.data || {};

        if (!item || Object.keys(item).length === 0) {
          setCampaignError("notFound");
          return;
        }

        const isActive = item.Status === true || item.Status === "true";
        if (!isActive) {
          setCampaignError("expired");
          return;
        }

        const fid = item.CampaignId || realCampaignId;
        setScheduleData({
          CampaignId: fid,
          campaignName: item.CampaignName || "",
          startDate: formatDateOnly(item.StartDate),
          endDate: formatDateOnly(item.EndDate),
          interviewPlace: item.InterviewPlace || "-",
        });

        if (fid) {
          try {
            setDesignationLoading(true);
            const dr = await api.get(`/interview_plan/campaign-designations/${fid}`);
            const rows = dr?.data?.content || dr?.data?.data || dr?.data || [];
            const names = Array.isArray(rows)
              ? rows.map(r => typeof r === "string" ? r : r?.DesignationName || r?.designationName || "").filter(Boolean)
              : [];
            setDesignationOptions([...names, "Other"]);
          } catch {
            setDesignationOptions(["Other"]);
          } finally {
            setDesignationLoading(false);
          }
        } else {
          setDesignationOptions(["Other"]);
        }

      } catch (err) {
        setCampaignError("notFound");
        if (err?.response?.status !== 404) {
          showToast("error", err?.response?.data?.message || "Failed to load interview details");
        }
      } finally {
        setLoading(false);
      }
    })();
  }, [token, api, campaignError]);

  useEffect(() => {
    const close = (e) => {
      if (pincodeWrapperRef.current && !pincodeWrapperRef.current.contains(e.target))
        setShowPincodeSuggestions(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("touchstart", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("touchstart", close);
    };
  }, []);

  const handlePincodeInput = async (e) => {
    const value = e.target.value.replace(/\D/g, "").slice(0, 6);
    setFormData(p => ({ ...p, pincode: value, city: "", district: "", state: "" }));
    setCityOptions([]); setCityMapping({});
    if (value.length < 2) { setPincodeSuggestions([]); setShowPincodeSuggestions(false); return; }
    try {
      const res = await api.get(`/enrollment/pincodes?search=${value}`);
      const sug = res?.data?.content || res?.data?.data || res?.data || [];
      if (Array.isArray(sug) && sug.length) { setPincodeSuggestions(sug); setShowPincodeSuggestions(true); }
      else { setPincodeSuggestions([]); setShowPincodeSuggestions(false); }
    } catch { setPincodeSuggestions([]); }
  };

  const loadPincodeDetails = async (pincode, silent = false) => {
    try {
      setPincodeLoading(true);
      const res = await api.get(`/enrollment/get-pincode/${pincode}`);
      const locs = res?.data?.content || res?.data?.data || res?.data || [];
      if (!Array.isArray(locs) || !locs.length) {
        if (!silent) showToast("error", "No cities found for this pincode");
        setCityOptions([]);
        return;
      }
      const cityMap = {};
      const cities = locs.map(l => { cityMap[l.City] = { district: l.DISTRICT, state: l.State }; return l.City; });
      setCityOptions(cities); setCityMapping(cityMap);
      const first = cities[0];
      setFormData(p => ({ ...p, city: first, district: cityMap[first].district, state: cityMap[first].state }));
      if (!silent) showToast("success", `Found ${cities.length} location(s) for ${pincode}`);
    } catch { if (!silent) showToast("error", "Failed to fetch city details"); }
    finally { setPincodeLoading(false); }
  };

  const selectPincode = (pincode) => {
    setPincodeSuggestions([]);
    setShowPincodeSuggestions(false);
    setFormData(p => ({ ...p, pincode, city: "", district: "", state: "" }));
    loadPincodeDetails(pincode, true);
  };

  const fetchPincodeCities = () => {
    setShowPincodeSuggestions(false);
    setPincodeSuggestions([]);
    const pin = formData.pincode?.toString().trim() || "";
    if (!pin || pin.length !== 6) { showToast("error", "Please enter a valid 6-digit pincode"); return; }
    loadPincodeDetails(pin);
  };

  const handleCitySelect = (city) => {
    if (!city || !cityMapping[city]) return;
    setFormData(p => ({ ...p, city, district: cityMapping[city].district, state: cityMapping[city].state }));
  };

  const handleChange = (e) => {
    const { name, value, files, type } = e.target;
    if (type === "file") { const f = files?.[0] || null; setFormData(p => ({ ...p, resume: f })); setFileName(f ? f.name : ""); return; }
    if (name === "designation") {
      if (value === "Other") { setShowOtherDesignation(true); setFormData(p => ({ ...p, designation: "" })); }
      else { setShowOtherDesignation(false); setFormData(p => ({ ...p, designation: value })); }
      return;
    }
    if (name === "phoneNo") { setFormData(p => ({ ...p, [name]: value.replace(/\D/g, "").slice(0, 10) })); return; }
    if (name === "totalYearsOfExperience" || name === "relevantYearsOfExperience") {
      if (value === "" || (Number(value) >= 0 && Number(value) <= 25)) setFormData(p => ({ ...p, [name]: value })); return;
    }
    if (name === "currentSalary" || name === "expectedSalary") {
      if (value === "" || Number(value) >= 0) setFormData(p => ({ ...p, [name]: value })); return;
    }
    setFormData(p => ({ ...p, [name]: value }));
  };

  const resetForm = () => {
    setFormData({
      candidateName: "", phoneNo: "", emailId: "", gender: "",
      pincode: "", city: "", district: "", state: "",
      designation: "", department: "",
      totalYearsOfExperience: "", relevantYearsOfExperience: "",
      currentCompany: "", currentLocation: "", preferredJobLocation: "",
      noticePeriod: "", currentSalary: "", expectedSalary: "", resume: null,
    });
    setFileName(""); setShowOtherDesignation(false); setCityOptions([]); setCityMapping({});
    setPincodeSuggestions([]); setShowPincodeSuggestions(false);
    if (resumeInputRef.current) resumeInputRef.current.value = "";
  };

  const validateForm = () => {
    // Convert all values to strings and trim
    const candidateName = String(formData.candidateName || "").trim();
    const phoneNo = String(formData.phoneNo || "").trim();
    const emailId = String(formData.emailId || "").trim();
    const gender = String(formData.gender || "").trim();
    const pincode = String(formData.pincode || "").trim();
    const city = String(formData.city || "").trim();
    const district = String(formData.district || "").trim();
    const state = String(formData.state || "").trim();
    const designation = String(formData.designation || "").trim();
    const preferredJobLocation = String(formData.preferredJobLocation || "").trim();
    const noticePeriod = String(formData.noticePeriod || "").trim();
    const totalYearsOfExperience = String(formData.totalYearsOfExperience || "").trim();
    const relevantYearsOfExperience = String(formData.relevantYearsOfExperience || "").trim();
    const expectedSalary = String(formData.expectedSalary || "").trim();

    if (!candidateName) { showToast("error", "Candidate Name is required."); return false; }
    if (!phoneNo || phoneNo.length !== 10) { showToast("error", "Enter a valid 10-digit phone number."); return false; }
    if (!emailId) { showToast("error", "Email Id is required."); return false; }
    if (!gender) { showToast("error", "Gender is required."); return false; }
    if (!pincode || pincode.length !== 6) { showToast("error", "Enter a valid 6-digit pincode."); return false; }
    if (!city) { showToast("error", "City is required."); return false; }
    if (!district) { showToast("error", "District is required."); return false; }
    if (!state) { showToast("error", "State is required."); return false; }
    if (!designation) { showToast("error", "Designation is required."); return false; }
    
    const totalExp = Number(totalYearsOfExperience);
    if (totalYearsOfExperience === "" || totalExp < 0 || totalExp > 25) { 
      showToast("error", "Total Experience must be 0–25."); 
      return false; 
    }
    
    if (relevantYearsOfExperience !== "" && Number(relevantYearsOfExperience) > totalExp) { 
      showToast("error", "Relevant Experience cannot exceed Total Experience."); 
      return false; 
    }
    
    if (!preferredJobLocation) { showToast("error", "Preferred Job Location is required."); return false; }
    if (!noticePeriod) { showToast("error", "Notice Period is required."); return false; }
    if (expectedSalary === "" || Number(expectedSalary) < 0) { 
      showToast("error", "Enter valid Expected Salary."); 
      return false; 
    }
    if (!formData.resume) { showToast("error", "Please upload your resume."); return false; }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Extra check: token must exist and be valid (already validated in useEffect)
    if (!token) {
      showToast("error", "Invalid registration link. Please contact HR.");
      return;
    }

    if (!validateForm()) return;

    try {
      setSaving(true);
      setAlreadyRegistered(false);

      const payload = new FormData();
      payload.append("CampaignId", scheduleData.CampaignId || "");
      payload.append("Token", token);   // token sent to backend for Source extraction
      payload.append("CandidateName", String(formData.candidateName || "").trim());
      payload.append("PhoneNo", String(formData.phoneNo || "").trim());
      payload.append("EmailId", String(formData.emailId || "").trim());
      payload.append("Gender", String(formData.gender || "").trim());
      payload.append("Pincode", String(formData.pincode || "").trim());
      payload.append("City", String(formData.city || "").trim());
      payload.append("District", String(formData.district || "").trim());
      payload.append("State", String(formData.state || "").trim());
      payload.append("Designation", String(formData.designation || "").trim());
      payload.append("Department", String(formData.department || "").trim());
      payload.append("TotalYearsOfExperience", String(formData.totalYearsOfExperience || ""));
      payload.append("RelevantYearsOfExperience", String(formData.relevantYearsOfExperience || ""));
      payload.append("CurrentCompany", String(formData.currentCompany || "").trim());
      payload.append("CurrentLocation", String(formData.currentLocation || "").trim());
      payload.append("PreferredJobLocation", String(formData.preferredJobLocation || "").trim());
      payload.append("NoticePeriod", String(formData.noticePeriod || "").trim());
      payload.append("CurrentSalary", String(formData.currentSalary || ""));
      payload.append("ExpectedSalary", String(formData.expectedSalary || ""));
      if (formData.resume) payload.append("Resume", formData.resume);

      const response = await api.post(
        "/candidate_registration/createCandidate",
        payload,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      console.log("API Response:", response.data);
      resetForm();
      setSubmitted(true);
    } catch (error) {
      console.log("Submit Error:", error);
      const status = error?.response?.status;
      const msg = error?.response?.data?.message || "Failed to submit registration";
      if (status === 409 || msg.toLowerCase().includes("already")) {
        setAlreadyRegistered(true);
        setSubmitted(false);
        showToast("warning", msg);
      } else {
        showToast("error", msg);
      }
    } finally {
      setSaving(false);
    }
  };

  const StatusScreen = ({ bg, icon: Icon, iconSize = 40, title, msg }) => (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#fff", padding: 20, fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
      <div style={{ background: "#fff", borderRadius: 24, maxWidth: 420, width: "100%", boxShadow: "0 10px 30px rgba(0,0,0,0.1)", textAlign: "center", padding: "40px 24px" }}>
        <div style={{ width: 80, height: 80, borderRadius: "50%", background: bg, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px" }}>
          <Icon size={iconSize} color="#fff" />
        </div>
        <h2 style={{ color: "#111827", fontWeight: 800, fontSize: 22, marginBottom: 10 }}>{title}</h2>
        <p style={{ color: "#6b7280", fontSize: 14, lineHeight: 1.6 }} dangerouslySetInnerHTML={{ __html: msg }} />
      </div>
    </div>
  );

  if (campaignError === "invalidToken") return <StatusScreen bg="#ef4444" icon={PatchCheckFill} title="Invalid Link" msg="This registration link is invalid or corrupted.<br/>Please contact the HR team for a valid link." />;
  if (campaignError === "notFound")    return <StatusScreen bg="#ef4444" icon={PatchCheckFill} title="Campaign Not Found" msg="This interview campaign link is no longer active.<br/>Please contact the HR team for more details." />;
  if (campaignError === "expired")     return <StatusScreen bg="#f59e0b" icon={CalendarEventFill} title="Campaign Expired" msg="This interview campaign has expired.<br/>Registration is no longer available." />;
  if (submitted)                       return <StatusScreen bg="#16a34a" icon={PatchCheckFill} title="Thank You for Registration!" msg="Your application has been submitted successfully.<br/>Our team will contact you if your profile is shortlisted." />;
  if (alreadyRegistered)               return <StatusScreen bg="#f59e0b" icon={PatchCheckFill} title="Already Registered" msg="You have already registered for this campaign.<br/>Please contact the HR team for further assistance." />;

  return (
    <div style={{ backgroundColor: "#f0fdf4", minHeight: "100vh", fontFamily: "'DM Sans','Segoe UI',sans-serif" }}>
      {toast.show && (
        <div style={{
          position: "fixed", top: 14, left: "50%", transform: "translateX(-50%)", width: "calc(100% - 32px)", maxWidth: 380, zIndex: 9999,
          background: toast.type === "error" ? "#fef2f2" : toast.type === "warning" ? "#fffbeb" : "#f0fdf4",
          border: `1.5px solid ${toast.type === "error" ? "#fca5a5" : toast.type === "warning" ? "#fde68a" : "#bbf7d0"}`,
          borderRadius: 12, padding: "12px 16px", boxShadow: "0 8px 32px rgba(0,0,0,0.14)",
          fontSize: 13, fontWeight: 600,
          color: toast.type === "error" ? "#991b1b" : toast.type === "warning" ? "#92400e" : "#065f46",
          display: "flex", alignItems: "center", gap: 9, animation: "cr-slidein 0.25s ease"
        }}>
          {toast.type === "error" ? "❌" : toast.type === "warning" ? "⚠️" : "✅"} {toast.text}
        </div>
      )}

      <div style={{ background: "linear-gradient(135deg,#064e3b 0%,#065f46 40%,#047857 100%)", padding: "28px 20px 80px", position: "relative", overflow: "hidden" }}>
        {[{ top: "-50px", right: "-40px", s: 220, o: 0.04 }, { bottom: "-70px", left: "22%", s: 300, o: 0.03 }, { top: "15px", left: "58%", s: 120, o: 0.025 }].map((b, i) => (
          <div key={i} style={{ position: "absolute", borderRadius: "50%", background: `rgba(255,255,255,${b.o})`, pointerEvents: "none", width: b.s, height: b.s, top: b.top, right: b.right, bottom: b.bottom, left: b.left }} />
        ))}
      </div>

      <div style={{ padding: "0 12px 48px", marginTop: -48, position: "relative", zIndex: 2, maxWidth: 920, margin: "-48px auto 0", boxSizing: "border-box" }}>
        <div style={{ background: "#fff", borderRadius: 20, boxShadow: "0 4px 32px rgba(6,78,59,0.12),0 1px 4px rgba(22,163,74,0.08)", overflow: "hidden" }}>
          <div style={{ background: "linear-gradient(90deg,#16a34a 0%,#15803d 100%)", padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 32, height: 32, borderRadius: 9, background: "rgba(255,255,255,0.15)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>📋</div>
              <div>
                <div style={{ color: "#fff", fontWeight: 700, fontSize: 14 }}>Candidate Registration</div>
                <div style={{ color: "rgba(255,255,255,0.6)", fontSize: 11, marginTop: 1 }}>Fields marked * are required</div>
              </div>
            </div>
            {!loading && scheduleData.CampaignId && (
              <span style={{ background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.22)", borderRadius: 20, padding: "4px 14px", fontSize: 12, fontWeight: 700, color: "#fff" }}>
                Campaign #{scheduleData.CampaignId}
              </span>
            )}
          </div>

          <div style={{ padding: "20px 16px 28px" }}>
            {loading ? (
              <div style={{ textAlign: "center", padding: "48px 20px" }}>
                <div style={{ width: 34, height: 34, border: "3px solid #dcfce7", borderTopColor: "#16a34a", borderRadius: "50%", animation: "cr-spin 0.8s linear infinite", margin: "0 auto 12px" }} />
                <div style={{ color: "#9ca3af", fontSize: 13 }}>Loading registration details…</div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <SectionHeading>Personal Information</SectionHeading>
                <div className="cr-grid">
                  <Field label="Candidate Name" required icon={PersonFill} iconColor="#16a34a">
                    <input name="candidateName" type="text" inputMode="text" autoComplete="name"
                      value={formData.candidateName} onChange={handleChange}
                      placeholder="Enter your full name" style={inp} onFocus={focusOn} onBlur={focusOff} />
                  </Field>

                  <Field label="Phone Number" required icon={TelephoneFill} iconColor="#0ea5e9">
                    <input name="phoneNo" type="tel" inputMode="numeric" autoComplete="tel"
                      value={formData.phoneNo} onChange={handleChange}
                      placeholder="10-digit mobile number" maxLength="10"
                      style={inp} onFocus={focusOn} onBlur={focusOff} />
                  </Field>

                  <Field label="Email Id" required icon={EnvelopeFill} iconColor="#f97316">
                    <input name="emailId" type="email" inputMode="email" autoComplete="email"
                      value={formData.emailId} onChange={handleChange}
                      placeholder="Enter your email" style={inp} onFocus={focusOn} onBlur={focusOff} />
                  </Field>

                  <Field label="Gender" required icon={GenderAmbiguous} iconColor="#8b5cf6">
                    <div style={{ position: "relative" }}>
                      <select name="gender" value={formData.gender} onChange={handleChange}
                        style={inp} onFocus={focusOn} onBlur={focusOff}>
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                      <Chevron />
                    </div>
                  </Field>

                  <Field label="Pincode" required icon={GeoAltFill} iconColor="#ef4444">
                    <div ref={pincodeWrapperRef} style={{ position: "relative" }}>
                      <div style={{ display: "flex", gap: 6 }}>
                        <input
                          name="pincode" type="text" inputMode="numeric"
                          value={formData.pincode} onChange={handlePincodeInput}
                          placeholder="6-digit pincode" maxLength={6} autoComplete="off"
                          style={{ ...inp, color: formData.city ? "#166534" : "#9ca3af", cursor: "default", background: "#f8fffe" }}
                          onFocus={focusOn} onBlur={focusOff}
                        />
                        <button
                          type="button" onClick={fetchPincodeCities} disabled={pincodeLoading}
                          aria-label="Search pincode"
                          style={{ padding: "0 13px", background: pincodeLoading ? "#9ca3af" : "#16a34a", border: "none", borderRadius: 10, color: "#fff", cursor: pincodeLoading ? "default" : "pointer", fontSize: 16, flexShrink: 0, minHeight: 46, minWidth: 46, display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s" }}>
                          {pincodeLoading
                            ? <span style={{ width: 14, height: 14, border: "2px solid rgba(255,255,255,0.35)", borderTopColor: "#fff", borderRadius: "50%", animation: "cr-spin 0.7s linear infinite", display: "inline-block" }} />
                            : "🔍"}
                        </button>
                      </div>

                      {showPincodeSuggestions && pincodeSuggestions.length > 0 && (
                        <div style={{ position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, background: "#fff", border: "1.5px solid #bbf7d0", borderRadius: 10, boxShadow: "0 8px 24px rgba(0,0,0,0.13)", zIndex: 300, maxHeight: 200, overflowY: "auto" }}>
                          {pincodeSuggestions.map((p, idx) => (
                            <div key={idx}
                              onMouseDown={e => { e.preventDefault(); selectPincode(p); }}
                              onTouchEnd={e => { e.preventDefault(); selectPincode(p); }}
                              style={{ padding: "10px 14px", fontSize: 14, color: "#166534", fontWeight: 500, cursor: "pointer", borderBottom: idx < pincodeSuggestions.length - 1 ? "1px solid #f0fdf4" : "none", userSelect: "none", display: "flex", alignItems: "center", gap: 6 }}
                              onMouseEnter={e => e.currentTarget.style.background = "#f0fdf4"}
                              onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
                              {p}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </Field>

                  <Field label="City" required icon={GeoAltFill} iconColor="#ef4444">
                    {cityOptions.length > 0 ? (
                      <div style={{ position: "relative" }}>
                        <select name="city" value={formData.city}
                          onChange={e => handleCitySelect(e.target.value)}
                          style={inp} onFocus={focusOn} onBlur={focusOff}>
                          <option value="">Select City</option>
                          {cityOptions.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                        <Chevron />
                      </div>
                    ) : (
                      <input name="city" type="text" value={formData.city} readOnly
                        placeholder="Auto-filled from pincode"
                        style={{ ...inp, color: formData.city ? "#166534" : "#9ca3af", cursor: "default", background: "#f8fffe" }} />
                    )}
                  </Field>

                  <Field label="District" required icon={GeoAltFill} iconColor="#ef4444">
                    <input name="district" type="text" value={formData.district} readOnly
                      placeholder="Auto-filled from pincode"
                      style={{ ...inp, color: formData.district ? "#166534" : "#9ca3af", cursor: "default", background: "#f8fffe" }} />
                  </Field>

                  <Field label="State" required icon={GeoAltFill} iconColor="#ef4444">
                    <input name="state" type="text" value={formData.state} readOnly
                      placeholder="Auto-filled from pincode"
                      style={{ ...inp, color: formData.state ? "#166534" : "#9ca3af", cursor: "default", background: "#f8fffe" }} />
                  </Field>

                  <Field label="Your Address" icon={GeoAltFill} iconColor="#0ea5e9">
                    <input name="currentLocation" type="text" value={formData.currentLocation}
                      onChange={handleChange} placeholder="Door no, Street, Area (optional)"
                      style={inp} onFocus={focusOn} onBlur={focusOff} />
                  </Field>
                </div>

                <div className="cr-grid">
                  <Field label="Designation Applying For" required icon={BriefcaseFill} iconColor="#f59e0b">
                    <>
                      <div style={{ position: "relative" }}>
                        <select name="designation"
                          value={showOtherDesignation ? "Other" : designationOptions.includes(formData.designation) ? formData.designation : ""}
                          onChange={handleChange} required={!showOtherDesignation}
                          style={inp} onFocus={focusOn} onBlur={focusOff} disabled={designationLoading}>
                          <option value="">{designationLoading ? "Loading…" : "Select Designation"}</option>
                          {designationOptions.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                        <Chevron />
                      </div>
                      {showOtherDesignation && (
                        <input name="designation" type="text" value={formData.designation}
                          onChange={e => setFormData(p => ({ ...p, designation: e.target.value }))}
                          placeholder="Enter designation" required
                          style={{ ...inp, marginTop: 8 }} onFocus={focusOn} onBlur={focusOff} />
                      )}
                    </>
                  </Field>

                  <Field label="Department" icon={Diagram3Fill} iconColor="#14b8a6">
                    <input name="department" type="text" value={formData.department} onChange={handleChange}
                      placeholder="Enter department (optional)"
                      style={inp} onFocus={focusOn} onBlur={focusOff} />
                  </Field>
                </div>

                <SectionHeading>Experience</SectionHeading>
                <div className="cr-grid">
                  <Field label="Total Years of Experience" required icon={BriefcaseFill} iconColor="#2563eb">
                    <input name="totalYearsOfExperience" type="number" inputMode="decimal"
                      min="0" max="25" step="0.1" value={formData.totalYearsOfExperience}
                      onChange={handleChange} placeholder="e.g. 3.5"
                      style={inp} onFocus={focusOn} onBlur={focusOff} />
                  </Field>

                  <Field label="Relevant Years of Experience" icon={BriefcaseFill} iconColor="#7c3aed">
                    <input name="relevantYearsOfExperience" type="number" inputMode="decimal"
                      min="0" max="25" step="0.1" value={formData.relevantYearsOfExperience}
                      onChange={handleChange} placeholder="e.g. 2"
                      style={inp} onFocus={focusOn} onBlur={focusOff} />
                  </Field>

                  <Field label="Current Company" icon={BuildingFill} iconColor="#0ea5e9">
                    <input name="currentCompany" type="text" value={formData.currentCompany}
                      onChange={handleChange} placeholder="Enter current company"
                      style={inp} onFocus={focusOn} onBlur={focusOff} />
                  </Field>
                </div>

                <SectionHeading>Location &amp; Availability</SectionHeading>
                <div className="cr-grid">
                  <Field label="Preferred Job Location" required icon={GeoAltFill} iconColor="#16a34a">
                    <div style={{ position: "relative" }}>
                      <select name="preferredJobLocation" value={formData.preferredJobLocation}
                        onChange={handleChange} style={inp} onFocus={focusOn} onBlur={focusOff}>
                        <option value="">Select Preferred Location</option>
                        <option value="Nagercoil">Nagercoil</option>
                        <option value="Thenkasi">Thenkasi</option>
                        <option value="Thoothukudi">Thoothukudi</option>
                        <option value="Marthandam">Marthandam</option>
                        <option value="Thiruvananthapuram">Thiruvananthapuram</option>
                        <option value="Tirunelveli">Tirunelveli</option>
                      </select>
                      <Chevron />
                    </div>
                  </Field>

                  <Field label="Notice Period" required icon={CalendarEventFill} iconColor="#f97316">
                    <div style={{ position: "relative" }}>
                      <select name="noticePeriod" value={formData.noticePeriod} onChange={handleChange}
                        style={inp} onFocus={focusOn} onBlur={focusOff}>
                        <option value="">Select Notice Period</option>
                        {NOTICE_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                      <Chevron />
                    </div>
                  </Field>
                </div>

                <SectionHeading>Salary Details</SectionHeading>
                <div className="cr-grid">
                  <div>
                    <Field label="Current Salary (₹)" icon={CurrencyRupee} iconColor="#64748b">
                      <input name="currentSalary" type="number" inputMode="numeric" min="0"
                        value={formData.currentSalary} onChange={handleChange}
                        placeholder="Annual CTC in ₹"
                        style={inp} onFocus={focusOn} onBlur={focusOff} />
                    </Field>
                    {formData.currentSalary && (
                      <div style={{ marginTop: 6, fontSize: 11.5, color: "#15803d", fontWeight: 600, padding: "3px 10px", background: "#f0fdf4", borderRadius: 8, border: "1px solid #bbf7d0", display: "inline-block", wordBreak: "break-word" }}>
                        ₹{Number(formData.currentSalary).toLocaleString("en-IN")} — {numberToWords(formData.currentSalary)}
                      </div>
                    )}
                  </div>

                  <div>
                    <Field label="Expected Salary (₹)" required icon={CurrencyRupee} iconColor="#2563eb">
                      <input name="expectedSalary" type="number" inputMode="numeric" min="0"
                        value={formData.expectedSalary} onChange={handleChange}
                        placeholder="Expected annual CTC in ₹"
                        style={inp} onFocus={focusOn} onBlur={focusOff} />
                    </Field>
                    {formData.expectedSalary && (
                      <div style={{ marginTop: 6, fontSize: 11.5, color: "#2563eb", fontWeight: 600, padding: "3px 10px", background: "#eff6ff", borderRadius: 8, border: "1px solid #bfdbfe", display: "inline-block", wordBreak: "break-word" }}>
                        ₹{Number(formData.expectedSalary).toLocaleString("en-IN")} — {numberToWords(formData.expectedSalary)}
                      </div>
                    )}
                  </div>
                </div>

                <SectionHeading>Resume Upload</SectionHeading>
                <label style={{ fontSize: 11, fontWeight: 700, color: "#15803d", letterSpacing: "0.6px", textTransform: "uppercase", display: "block", marginBottom: 8 }}>
                  Upload Resume <span style={{ color: "#ef4444" }}>*</span>
                </label>
                <div style={{ background: "#f0fdf4", border: `1.5px dashed ${fileName ? "#16a34a" : "#bbf7d0"}`, borderRadius: 14, padding: "22px 16px", textAlign: "center", transition: "all 0.2s", marginBottom: 24 }}>
                  <div style={{ width: 52, height: 52, borderRadius: "50%", background: fileName ? "#dcfce7" : "#fff", border: `1.5px solid ${fileName ? "#16a34a" : "#bbf7d0"}`, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 10px", transition: "all 0.2s" }}>
                    <CloudArrowUpFill size={22} color={fileName ? "#16a34a" : "#9ca3af"} />
                  </div>
                  {fileName
                    ? <div style={{ fontSize: 13, fontWeight: 600, color: "#065f46", marginBottom: 10, wordBreak: "break-all" }}>📎 {fileName}</div>
                    : <div style={{ fontSize: 13, color: "#9ca3af", marginBottom: 12 }}>PDF, DOC or DOCX — tap to browse</div>
                  }
                  <input ref={resumeInputRef} type="file" name="resume" accept=".pdf,.doc,.docx"
                    onChange={handleChange} required
                    style={{ display: "block", margin: "0 auto", fontSize: 13, color: "#374151", background: "#fff", border: "1.5px solid #bbf7d0", borderRadius: 9, padding: "9px 14px", cursor: "pointer", width: "100%", maxWidth: 320, boxSizing: "border-box" }} />
                </div>

                <button type="submit" disabled={saving}
                  style={{ width: "100%", padding: "14px 20px", background: saving ? "rgba(22,163,74,0.45)" : "linear-gradient(135deg,#16a34a 0%,#15803d 100%)", border: "none", borderRadius: 12, color: "#fff", fontWeight: 700, fontSize: 15, cursor: saving ? "not-allowed" : "pointer", boxShadow: saving ? "none" : "0 4px 18px rgba(22,163,74,0.38)", transition: "all 0.2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, fontFamily: "inherit", minHeight: 52 }}>
                  {saving
                    ? <><span style={{ width: 16, height: 16, border: "2.5px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", borderRadius: "50%", animation: "cr-spin 0.7s linear infinite", display: "inline-block" }} /> Submitting…</>
                    : "Submit Registration"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes cr-spin    { 0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)} }
        @keyframes cr-slidein { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }

        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance:none; margin:0; }
        input[type=number] { -moz-appearance:textfield; }

        .cr-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 22px;
        }
        @media (max-width: 720px) {
          .cr-grid { grid-template-columns: repeat(2, 1fr); gap: 12px; }
        }
        @media (max-width: 479px) {
          .cr-grid { grid-template-columns: 1fr; gap: 10px; }
          input, select { font-size: 15px !important; min-height: 48px !important; }
          button[type=submit] { font-size: 15px !important; min-height: 52px !important; }
        }
      `}</style>
    </div>
  );
};

export default CandidateRegister;