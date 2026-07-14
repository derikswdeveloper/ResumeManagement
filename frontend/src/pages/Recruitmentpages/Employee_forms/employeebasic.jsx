
import React, { useState, useRef, useEffect } from "react";
import { useLocation } from "react-router-dom";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import axios from "axios";

/* ─── API helper ─── */
const getApiClient = () => {
  const token = localStorage.getItem("token");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

/* ─── Google Font injection ─── */
const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Plus Jakarta Sans', sans-serif; }

    .ef-field { position: relative; }
    .ef-field input, .ef-field select, .ef-field textarea {
      width: 100%; font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 14px; font-weight: 500; color: #0f172a;
      background: #f8fafc; border: 1.5px solid #e2e8f0;
      border-radius: 10px; padding: 22px 14px 8px 14px;
      outline: none; transition: all .2s; resize: none;
    }
    .ef-field.has-icon input, .ef-field.has-icon select { padding-left: 40px; }
    .ef-field input:focus, .ef-field select:focus, .ef-field textarea:focus {
      border-color: #6366f1; background: #fff; box-shadow: 0 0 0 4px rgba(99,102,241,0.08);
    }
    .ef-field label {
      position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
      font-size: 13px; color: #94a3b8; pointer-events: none;
      transition: all .18s; font-weight: 500;
    }
    .ef-field.has-icon label { left: 40px; }
    .ef-field textarea ~ label { top: 14px; transform: none; }
    .ef-field input:focus ~ label,
    .ef-field input:not(:placeholder-shown) ~ label,
    .ef-field select:focus ~ label,
    .ef-field select:not([value=""]) ~ label,
    .ef-field textarea:focus ~ label,
    .ef-field textarea:not(:placeholder-shown) ~ label,
    .ef-field.has-value label {
      top: 8px; transform: none; font-size: 10px; color: #6366f1; font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
    }
    .ef-field .ef-icon {
      position: absolute; left: 13px; top: 50%; transform: translateY(-50%);
      color: #94a3b8; font-size: 15px; pointer-events: none; line-height: 1;
    }
    .ef-field textarea + .ef-icon { top: 16px; transform: none; }

    .pill-radio { display: flex; gap: 6px; flex-wrap: wrap; }
    .pill-radio label {
      display: flex; align-items: center; gap: 6px;
      padding: 7px 16px; border-radius: 100px;
      border: 1.5px solid #e2e8f0; cursor: pointer;
      font-size: 13px; font-weight: 500; color: #64748b;
      background: #f8fafc; transition: all .15s; user-select: none;
    }
    .pill-radio input { display: none; }
    .pill-radio label:has(input:checked) {
      background: #6366f1; border-color: #6366f1; color: #fff;
      box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }
    .pill-radio label:hover:not(:has(input:checked)) { border-color: #6366f1; color: #6366f1; }

    .check-pill { display: flex; align-items: center; gap: 5px; padding: 5px 12px; border-radius: 100px; border: 1.5px solid #e2e8f0; background: #f8fafc; cursor: pointer; font-size: 12px; font-weight: 500; color: #64748b; transition: all .15s; user-select: none; }
    .check-pill input { display: none; }
    .check-pill:has(input:checked) { background: #ecfdf5; border-color: #10b981; color: #059669; }

    .ef-table { width: 100%; border-collapse: collapse; }
    .ef-table th { background: #f1f5f9; font-size: 11px; font-weight: 700; color: #64748b; text-transform: uppercase; letter-spacing: .06em; padding: 10px 12px; border: 1px solid #e2e8f0; text-align: left; }
    .ef-table td { border: 1px solid #e2e8f0; padding: 0; }
    .ef-table td input { width: 100%; border: none; background: transparent; padding: 10px 12px; font-size: 13px; font-family: 'Plus Jakarta Sans', sans-serif; color: #0f172a; outline: none; }
    .ef-table td input:focus { background: #fafbff; }
    .ef-table tbody tr:hover td { background: #fafbff; }

    .ef-section { margin-bottom: 24px; }
    .ef-section-header { display: flex; align-items: center; gap: 10px; margin-bottom: 16px; padding-bottom: 10px; border-bottom: 2px solid #f1f5f9; }
    .ef-section-dot { width: 8px; height: 8px; border-radius: 50%; background: #6366f1; flex-shrink: 0; }
    .ef-section-title { font-size: 15px; font-weight: 700; color: #0f172a; }
    .ef-section-badge { font-size: 10px; font-weight: 600; color: #6366f1; background: #ede9fe; padding: 2px 8px; border-radius: 100px; }

    .ef-add-row { display: flex; align-items: center; gap: 6px; padding: 7px 16px; border-radius: 8px; border: 1.5px dashed #c7d2fe; color: #6366f1; background: #fafbff; font-size: 12px; font-weight: 600; cursor: pointer; font-family: inherit; transition: all .15s; margin-top: 8px; }
    .ef-add-row:hover { background: #ede9fe; border-color: #6366f1; }

    .ef-btn-save { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff; border: none; border-radius: 12px; padding: 12px 28px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit; box-shadow: 0 4px 14px rgba(99,102,241,.3); transition: all .2s; display: flex; align-items: center; gap: 8px; }
    .ef-btn-save:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(99,102,241,.4); }
    .ef-btn-pdf { background: linear-gradient(135deg, #10b981, #059669); color: #fff; border: none; border-radius: 12px; padding: 12px 28px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: inherit; box-shadow: 0 4px 14px rgba(16,185,129,.3); transition: all .2s; display: flex; align-items: center; gap: 8px; }
    .ef-btn-pdf:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(16,185,129,.4); }

    /* Loading overlay */
    .ef-loading-overlay {
      position: fixed; inset: 0; background: rgba(255,255,255,0.85);
      display: flex; flex-direction: column; align-items: center; justify-content: center;
      z-index: 9999; gap: 16px; backdrop-filter: blur(4px);
    }
    .ef-spinner {
      width: 44px; height: 44px; border: 4px solid #e2e8f0;
      border-top-color: #064e3b; border-radius: 50%;
      animation: ef-spin 0.75s linear infinite;
    }
    @keyframes ef-spin { to { transform: rotate(360deg); } }

    @media (max-width: 640px) {
      .ef-grid-2 { grid-template-columns: 1fr !important; }
      .ef-grid-4 { grid-template-columns: 1fr 1fr !important; }
    }

    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
  `}</style>
);

/* ─── SVG icons ─── */
const Ic = ({ d, size = 15, color }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color || "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

/* ─── Floating label field ─── */
const FloatField = ({ label, icon, children, hasValue }) => (
  <div className={`ef-field${icon ? " has-icon" : ""}${hasValue ? " has-value" : ""}`}>
    {icon && <span className="ef-icon">{icon}</span>}
    {children}
    <label>{label}</label>
  </div>
);

/* ─── Section title ─── */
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

/* ─── Pill radio group ─── */
const PillRadio = ({ name, value, onChange, options }) => (
  <div className="pill-radio">
    {options.map((opt) => (
      <label key={opt}>
        <input type="radio" name={name} value={opt}
          checked={value === opt} onChange={onChange} />
        {opt}
      </label>
    ))}
  </div>
);

/* ═══════════════════════════════════════════════
   MAIN COMPONENT
═══════════════════════════════════════════════ */
const EmployeeForm = () => {
  const location = useLocation();
  const formRef = useRef();
  const photoInputRef = useRef();

  const [photo, setPhoto] = useState(null);
  const [saving, setSaving] = useState(false);
  const [pdfing, setPdfing] = useState(false);
  const [fetchingCandidate, setFetchingCandidate] = useState(false);
  const [candidateName, setCandidateName] = useState("");

  const [form, setForm] = useState({
    empId: "", name: "", mobile: "", aadhar: "", aadharMobile: "", pan: "",
    father: "", dob: "", gender: "", pincode: "", city: "",
    permAddress: "", presAddress: "", district: "", nationality: "Indian",
    religion: "", marital: "", marriageDate: "", mail: "",
    blood: "", food: "", license: "", passport: "", passportValid: "",
    division: "", unit: "", location: "", shift: "", designation: "", department: "",
  });

  const [family, setFamily] = useState([
    { relation: "", name: "", unit: "", dob: "" },
    { relation: "", name: "", unit: "", dob: "" },
    { relation: "", name: "", unit: "", dob: "" },
    { relation: "", name: "", unit: "", dob: "" },
  ]);

  const [experience, setExperience] = useState([
    { company: "", post: "", period: "", salary: "" },
    { company: "", post: "", period: "", salary: "" },
    { company: "", post: "", period: "", salary: "" },
  ]);

  const [communication, setCommunication] = useState({
    Tamil:     { speak: false, read: false, write: false },
    English:   { speak: false, read: false, write: false },
    Malayalam: { speak: false, read: false, write: false },
    Hindi:     { speak: false, read: false, write: false },
    Others:    { label: "", speak: false, read: false, write: false },
  });

  /* ── Fetch candidate data from API on mount ── */
  useEffect(() => {
    const phone = location.state?.candidate?.phone;
    if (!phone) return;

    const api = getApiClient();

    const fetchCandidate = async () => {
      try {
        setFetchingCandidate(true);
        const res = await api.get(
          `/candidate_registration/candidate-by-phone?phone=${phone}`
        );

        // Support various response shapes
        const d =
          res?.data?.data ||
          res?.data?.content ||
          res?.data?.result ||
          res?.data ||
          {};

        // Save candidate name for header badge
        const cName = d.CandidateName || d.name || d.Name || "";
        setCandidateName(cName);

        // Helper: safely slice date to YYYY-MM-DD
        const toDate = (val) =>
          val ? String(val).slice(0, 10) : "";

        // Pre-fill form
        setForm((prev) => ({
          ...prev,
          name:          d.CandidateName    || d.name          || d.Name          || prev.name,
          mobile:        d.PhoneNo          || d.ContactNo      || d.Mobile        || prev.mobile,
          aadhar:        d.AadharNo         || d.Aadhar         || d.aadhar        || prev.aadhar,
          aadharMobile:  d.AadharMobile     || d.AadharLinkedMobile || prev.aadharMobile,
          pan:           d.PANNo            || d.PAN            || d.pan           || prev.pan,
          father:        d.FatherName       || d.Father         || d.father        || prev.father,
          dob:           toDate(d.DOB       || d.DateOfBirth    || d.dob)          || prev.dob,
          gender:        d.Gender           || d.gender         || prev.gender,
          permAddress:   d.PermanentAddress || d.PermAddress    || d.Address       || prev.permAddress,
          presAddress:   d.PresentAddress   || d.PresAddress    || prev.presAddress,
          pincode:       d.Pincode          || d.pincode        || prev.pincode,
          city:          d.City             || d.city           || prev.city,
          district:      d.District         || d.district       || prev.district,
          nationality:   d.Nationality      || d.nationality    || prev.nationality,
          religion:      d.Religion         || d.religion       || prev.religion,
          marital:       d.MaritalStatus    || d.Marital        || d.marital       || prev.marital,
          marriageDate:  toDate(d.MarriageDate || d.marriageDate)                  || prev.marriageDate,
          mail:          d.EmailId          || d.Email          || d.email         || prev.mail,
          blood:         d.BloodGroup       || d.Blood          || d.blood         || prev.blood,
          food:          d.FoodPreference   || d.Food           || d.food          || prev.food,
          license:       d.DrivingLicense   || d.LicenseNo      || d.license       || prev.license,
          passport:      d.PassportNo       || d.Passport       || d.passport      || prev.passport,
          passportValid: toDate(d.PassportValidity || d.passportValid)             || prev.passportValid,
          designation:   d.Designation      || d.designation    || prev.designation,
          department:    d.Department       || d.department     || prev.department,
          division:      d.Division         || d.division       || prev.division,
          unit:          d.BusinessUnit     || d.Unit           || d.unit          || prev.unit,
          location:      d.CurrentLocation  || d.Location       || d.location      || prev.location,
        }));

        // Pre-fill photo if available
        if (d.Photo || d.photo) {
          setPhoto(d.Photo || d.photo);
        }

        // Pre-fill family details if available
        if (Array.isArray(d.FamilyDetails) && d.FamilyDetails.length > 0) {
          setFamily(
            d.FamilyDetails.map((f) => ({
              relation: f.Relationship || f.relation || "",
              name:     f.Name         || f.name     || "",
              unit:     f.Unit         || f.unit     || "",
              dob:      toDate(f.DOB   || f.dob)     || "",
            }))
          );
        }

        // Pre-fill experience if available
        if (Array.isArray(d.WorkExperience) && d.WorkExperience.length > 0) {
          setExperience(
            d.WorkExperience.map((e) => ({
              company: e.Organisation || e.Company || e.company || "",
              post:    e.PostHeld     || e.post    || "",
              period:  e.Period       || e.period  || "",
              salary:  e.Salary      || e.salary  || "",
            }))
          );
        }
      } catch (err) {
        console.error("Failed to fetch candidate data:", err);
      } finally {
        setFetchingCandidate(false);
      }
    };

    fetchCandidate();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── Handlers ── */
  const hc = (e) => setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handlePhoto = (e) => {
    const f = e.target.files[0];
    if (f) setPhoto(URL.createObjectURL(f));
  };

  const handleFamily = (i, field, val) =>
    setFamily((p) => { const u = [...p]; u[i] = { ...u[i], [field]: val }; return u; });

  const handleExp = (i, field, val) =>
    setExperience((p) => { const u = [...p]; u[i] = { ...u[i], [field]: val }; return u; });

  const handleComm = (lang, field, val) =>
    setCommunication((p) => ({ ...p, [lang]: { ...p[lang], [field]: val } }));

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      console.log({ form, family, experience, communication });
      setSaving(false);
      alert("✅ Form saved successfully!");
    }, 800);
  };

  const handlePDF = async () => {
    setPdfing(true);
    try {
      const el = formRef.current;
      const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: "#fff" });
      const img = canvas.toDataURL("image/png");
      const pdf = new jsPDF("p", "mm", "a4");
      const pw = pdf.internal.pageSize.getWidth();
      const ph = pdf.internal.pageSize.getHeight();
      const ih = (canvas.height * pw) / canvas.width;
      let y = 0;
      while (y < ih) {
        if (y > 0) pdf.addPage();
        pdf.addImage(img, "PNG", 0, -y, pw, ih);
        y += ph;
      }
      pdf.save("Derik_Employee_Registration.pdf");
    } finally {
      setPdfing(false);
    }
  };

  /* ── Grid shorthand styles ── */
  const g2 = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 };
  const g4 = { display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 14, marginBottom: 14 };

  /* ── Divider ── */
  const Divider = () => (
    <div style={{ height: 1, background: "linear-gradient(90deg,#6366f1,#a78bfa,transparent)", marginBottom: 28, opacity: 0.3 }} />
  );

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <FontStyle />

      {/* ── Loading overlay while fetching candidate ── */}
      {fetchingCandidate && (
        <div className="ef-loading-overlay">
          <div className="ef-spinner" />
          <div style={{ fontSize: 14, fontWeight: 600, color: "#064e3b" }}>
            Loading candidate data…
          </div>
          <div style={{ fontSize: 12, color: "#94a3b8" }}>
            Fetching from server, please wait
          </div>
        </div>
      )}

      {/* ── Form body ── */}
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px 60px" }}>
        <div
          ref={formRef}
          style={{
            background: "#fff",
            borderRadius: 20,
            boxShadow: "0 4px 32px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
            overflow: "hidden",
          }}
        >
          {/* ── Form hero header ── */}
          <div
            style={{
              background: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)",
              padding: "28px 32px",
              position: "relative",
              overflow: "hidden",
            }}
          >
            {/* Decorative circles */}
            <div style={{ position: "absolute", top: -30, right: -30, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
            <div style={{ position: "absolute", bottom: -50, right: 80, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />

            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 6 }}>
              Derik Groups · HR Department
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", letterSpacing: "-.3px" }}>
              Employee Registration
            </div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", marginTop: 4 }}>
              Complete all sections accurately. Fields marked with * are mandatory.
            </div>

            {/* Candidate badge — shown when navigated from Selected-Appointed */}
            {candidateName && (
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 14,
                  background: "rgba(255,255,255,0.18)",
                  border: "1.5px solid rgba(255,255,255,0.35)",
                  borderRadius: 100,
                  padding: "6px 16px",
                }}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />
                </svg>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#fff" }}>
                  Viewing: {candidateName}
                </span>
                <span
                  style={{
                    background: "#bbf7d0",
                    color: "#064e3b",
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 8px",
                    borderRadius: 100,
                  }}
                >
                  Pre-filled
                </span>
              </div>
            )}
          </div>

          {/* ── Form content ── */}
          <div style={{ padding: "28px 32px" }}>

            {/* ══ SECTION 1 — PERSONAL DETAILS ══ */}
            <div id="anchor-0">
              <Section title="Personal Details" badge="Section 1">

                {/* Name row + Photo */}
                <div style={{ display: "flex", gap: 20, alignItems: "flex-start", marginBottom: 14 }}>
                  <div style={{ flex: 1 }}>
                    <div className="ef-grid-2" style={g2}>
                      <FloatField
                        label="Employee Full Name *"
                        icon={<Ic d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 11a4 4 0 100-8 4 4 0 000 8z" />}
                        hasValue={!!form.name}
                      >
                        <input name="name" value={form.name} onChange={hc} placeholder=" " />
                      </FloatField>
                      <FloatField
                        label="Mobile No *"
                        icon={<Ic d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81 19.79 19.79 0 01.06 2.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 14.92z" />}
                        hasValue={!!form.mobile}
                      >
                        <input name="mobile" value={form.mobile} onChange={hc} placeholder=" " maxLength={10} />
                      </FloatField>
                    </div>
                    <div className="ef-grid-2" style={g2}>
                      <FloatField
                        label="Aadhar No *"
                        icon={<Ic d="M9 11l3 3L22 4M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />}
                        hasValue={!!form.aadhar}
                      >
                        <input name="aadhar" value={form.aadhar} onChange={hc} placeholder=" " maxLength={14} />
                      </FloatField>
                      <FloatField label="Aadhar Linked Mobile No" hasValue={!!form.aadharMobile}>
                        <input name="aadharMobile" value={form.aadharMobile} onChange={hc} placeholder=" " />
                      </FloatField>
                    </div>
                  </div>

                  {/* Photo upload */}
                  <div style={{ flexShrink: 0 }}>
                    <div
                      onClick={() => photoInputRef.current?.click()}
                      style={{
                        width: 130, height: 155, borderRadius: 14,
                        border: "2px dashed #c7d2fe", background: "#fafbff",
                        display: "flex", flexDirection: "column", alignItems: "center",
                        justifyContent: "center", cursor: "pointer", overflow: "hidden",
                        transition: "all .2s", position: "relative",
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.borderColor = "#6366f1")}
                      onMouseLeave={(e) => (e.currentTarget.style.borderColor = "#c7d2fe")}
                    >
                      {photo ? (
                        <img src={photo} alt="Employee" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <>
                          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#a5b4fc" strokeWidth="1.5">
                            <path d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z" />
                            <circle cx="12" cy="13" r="4" />
                          </svg>
                          <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 8, textAlign: "center", lineHeight: 1.5 }}>
                            Click to upload<br />photo
                          </div>
                        </>
                      )}
                    </div>
                    <input ref={photoInputRef} type="file" accept="image/*" onChange={handlePhoto} style={{ display: "none" }} />
                    <div style={{ fontSize: 10, color: "#94a3b8", textAlign: "center", marginTop: 5 }}>JPG, PNG · Max 2MB</div>
                  </div>
                </div>

                {/* PAN + Father */}
                <div className="ef-grid-2" style={g2}>
                  <FloatField
                    label="PAN Card No *"
                    icon={<Ic d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />}
                    hasValue={!!form.pan}
                  >
                    <input name="pan" value={form.pan} onChange={hc} placeholder=" " style={{ textTransform: "uppercase" }} maxLength={10} />
                  </FloatField>
                  <FloatField
                    label="Father / Husband Name *"
                    icon={<Ic d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />}
                    hasValue={!!form.father}
                  >
                    <input name="father" value={form.father} onChange={hc} placeholder=" " />
                  </FloatField>
                </div>

                {/* DOB */}
                <div className="ef-grid-2" style={g2}>
                  <FloatField label="Date of Birth *" hasValue={!!form.dob}>
                    <input type="date" name="dob" value={form.dob} onChange={hc} placeholder=" " />
                  </FloatField>
                  <div />
                </div>

                {/* Gender */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 8 }}>Gender *</div>
                  <PillRadio name="gender" value={form.gender} onChange={hc} options={["Male", "Female", "Other"]} />
                </div>

                {/* Addresses */}
                <div className="ef-grid-2" style={g2}>
                  <FloatField label="Permanent Address *" hasValue={!!form.permAddress}>
                    <textarea name="permAddress" value={form.permAddress} onChange={hc} placeholder=" " rows={3} style={{ paddingTop: 22 }} />
                  </FloatField>
                  <FloatField label="Present Address *" hasValue={!!form.presAddress}>
                    <textarea name="presAddress" value={form.presAddress} onChange={hc} placeholder=" " rows={3} style={{ paddingTop: 22 }} />
                  </FloatField>
                </div>

                {/* Pincode, City, District, Nationality */}
                <div className="ef-grid-4" style={g4}>
                  <FloatField label="Pincode" hasValue={!!form.pincode}>
                    <input name="pincode" value={form.pincode} onChange={hc} placeholder=" " maxLength={6} />
                  </FloatField>
                  <FloatField label="City" hasValue={!!form.city}>
                    <input name="city" value={form.city} onChange={hc} placeholder=" " />
                  </FloatField>
                  <FloatField label="District" hasValue={!!form.district}>
                    <input name="district" value={form.district} onChange={hc} placeholder=" " />
                  </FloatField>
                  <FloatField label="Nationality" hasValue={!!form.nationality}>
                    <input name="nationality" value={form.nationality} onChange={hc} placeholder=" " />
                  </FloatField>
                </div>

                {/* Religion */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 8 }}>Religion</div>
                  <PillRadio name="religion" value={form.religion} onChange={hc} options={["Christian", "Hindu", "Muslim", "Others"]} />
                </div>

                {/* Marital Status */}
                <div style={{ marginBottom: 14 }}>
                  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 8 }}>Marital Status</div>
                  <PillRadio name="marital" value={form.marital} onChange={hc} options={["Married", "Single", "Divorced", "Widowed"]} />
                </div>

                {/* Marriage Date + Email */}
                <div className="ef-grid-2" style={g2}>
                  <FloatField label="Marriage Date" hasValue={!!form.marriageDate}>
                    <input type="date" name="marriageDate" value={form.marriageDate} onChange={hc} placeholder=" " />
                  </FloatField>
                  <FloatField
                    label="Email ID *"
                    icon={<Ic d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6" />}
                    hasValue={!!form.mail}
                  >
                    <input type="email" name="mail" value={form.mail} onChange={hc} placeholder=" " />
                  </FloatField>
                </div>

                {/* Blood Group + Food */}
                <div style={{ marginBottom: 14, display: "flex", gap: 20, alignItems: "flex-end", flexWrap: "wrap" }}>
                  <FloatField label="Blood Group" hasValue={!!form.blood}>
                    <input name="blood" value={form.blood} onChange={hc} placeholder=" " style={{ width: 130 }} />
                  </FloatField>
                  <div>
                    <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 8 }}>Food Preference</div>
                    <PillRadio name="food" value={form.food} onChange={hc} options={["Veg", "Non-Veg"]} />
                  </div>
                </div>

                {/* Driving License */}
                <div className="ef-grid-2" style={g2}>
                  <FloatField label="Driving License No" hasValue={!!form.license}>
                    <input name="license" value={form.license} onChange={hc} placeholder=" " />
                  </FloatField>
                  <div />
                </div>

                {/* Passport */}
                <div className="ef-grid-2" style={g2}>
                  <FloatField label="Passport No" hasValue={!!form.passport}>
                    <input name="passport" value={form.passport} onChange={hc} placeholder=" " />
                  </FloatField>
                  <FloatField label="Passport Validity" hasValue={!!form.passportValid}>
                    <input type="date" name="passportValid" value={form.passportValid} onChange={hc} placeholder=" " />
                  </FloatField>
                </div>
              </Section>
            </div>

            <Divider />

            {/* ══ SECTION 2 — EMPLOYMENT DETAILS ══ */}
            <div id="anchor-1">
              <Section title="Employment Details" badge="Section 2">
                <div className="ef-grid-2" style={g2}>
                  <FloatField label="Division" hasValue={!!form.division}>
                    <input name="division" value={form.division} onChange={hc} placeholder=" " />
                  </FloatField>
                  <FloatField label="Unit" hasValue={!!form.unit}>
                    <input name="unit" value={form.unit} onChange={hc} placeholder=" " />
                  </FloatField>
                </div>
                <div className="ef-grid-2" style={g2}>
                  <FloatField
                    label="Location"
                    icon={<Ic d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0zM12 13a3 3 0 100-6 3 3 0 000 6z" />}
                    hasValue={!!form.location}
                  >
                    <input name="location" value={form.location} onChange={hc} placeholder=" " />
                  </FloatField>
                  <FloatField label="Shift" hasValue={!!form.shift}>
                    <select name="shift" value={form.shift} onChange={hc}>
                      <option value=""> </option>
                      <option>General Shift</option>
                      <option>Jewellery Shift</option>
                      <option>11 PM Shift</option>
                    </select>
                  </FloatField>
                </div>
                <div className="ef-grid-2" style={g2}>
                  <FloatField label="Designation" hasValue={!!form.designation}>
                    <input name="designation" value={form.designation} onChange={hc} placeholder=" " />
                  </FloatField>
                  <FloatField label="Department" hasValue={!!form.department}>
                    <input name="department" value={form.department} onChange={hc} placeholder=" " />
                  </FloatField>
                </div>
              </Section>
            </div>

            <Divider />

            {/* ══ SECTION 3 — FAMILY DETAILS ══ */}
            <div id="anchor-2">
              <Section title="Family Details" badge="Section 3">
                <div
                  style={{
                    fontSize: 11, color: "#94a3b8", marginBottom: 10,
                    background: "#fffbeb", border: "1px solid #fde68a",
                    borderRadius: 8, padding: "7px 12px",
                    display: "inline-flex", alignItems: "center", gap: 6,
                  }}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  If working in Derik Group, mention Unit name
                </div>
                <table className="ef-table" style={{ marginTop: 8 }}>
                  <thead>
                    <tr>
                      <th style={{ width: "20%" }}>Relationship</th>
                      <th style={{ width: "35%" }}>Name</th>
                      <th style={{ width: "20%" }}>Unit</th>
                      <th style={{ width: "20%" }}>Date of Birth</th>
                      <th style={{ width: "5%" }} />
                    </tr>
                  </thead>
                  <tbody>
                    {family.map((row, i) => (
                      <tr key={i}>
                        <td><input value={row.relation} onChange={(e) => handleFamily(i, "relation", e.target.value)} placeholder="e.g. Spouse" /></td>
                        <td><input value={row.name} onChange={(e) => handleFamily(i, "name", e.target.value)} placeholder="Full name" /></td>
                        <td><input value={row.unit} onChange={(e) => handleFamily(i, "unit", e.target.value)} placeholder="Unit" /></td>
                        <td><input type="date" value={row.dob} onChange={(e) => handleFamily(i, "dob", e.target.value)} /></td>
                        <td style={{ textAlign: "center", padding: "4px" }}>
                          <button
                            onClick={() => setFamily((p) => p.filter((_, idx) => idx !== i))}
                            style={{ border: "none", background: "none", color: "#fca5a5", cursor: "pointer", fontSize: 16, lineHeight: 1 }}
                          >×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button
                  className="ef-add-row"
                  onClick={() => setFamily((p) => [...p, { relation: "", name: "", unit: "", dob: "" }])}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Add Family Member
                </button>
              </Section>
            </div>

            <Divider />

            {/* ══ SECTION 4 — COMMUNICATION DETAILS ══ */}
            <div id="anchor-3">
              <Section title="Communication Details" badge="Section 4">
                <div style={{ display: "grid", gridTemplateColumns: "140px 1fr 1fr 1fr", marginBottom: 2 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".06em", padding: "8px 12px" }}>Language</div>
                  {["Speak", "Read", "Write"].map((s) => (
                    <div key={s} style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: ".06em", padding: "8px 12px" }}>{s}</div>
                  ))}
                </div>
                {Object.entries(communication).map(([lang, vals], li) => (
                  <div
                    key={lang}
                    style={{
                      display: "grid", gridTemplateColumns: "140px 1fr 1fr 1fr",
                      background: li % 2 === 0 ? "#f8fafc" : "#fff",
                      borderRadius: 8, marginBottom: 2,
                    }}
                  >
                    <div style={{ padding: "10px 12px", display: "flex", alignItems: "center" }}>
                      {lang === "Others" ? (
                        <input
                          value={vals.label}
                          onChange={(e) => handleComm(lang, "label", e.target.value)}
                          placeholder="Others…"
                          style={{ border: "none", background: "transparent", fontSize: 14, fontWeight: 600, color: "#0f172a", fontFamily: "inherit", outline: "none", width: "100%" }}
                        />
                      ) : (
                        <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>{lang}</span>
                      )}
                    </div>
                    {["speak", "read", "write"].map((s) => (
                      <div key={s} style={{ padding: "10px 12px", display: "flex", alignItems: "center" }}>
                        <label className="check-pill">
                          <input type="checkbox" checked={vals[s]} onChange={(e) => handleComm(lang, s, e.target.checked)} />
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                          {s.charAt(0).toUpperCase() + s.slice(1)}
                        </label>
                      </div>
                    ))}
                  </div>
                ))}
              </Section>
            </div>

            <Divider />

            {/* ══ SECTION 5 — WORK EXPERIENCE ══ */}
            <div id="anchor-4">
              <Section title="Work Experience" badge="Section 5">
                <div style={{ fontSize: 11, color: "#94a3b8", marginBottom: 10, fontStyle: "italic" }}>
                  Begin with last worked organisation
                </div>
                <table className="ef-table">
                  <thead>
                    <tr>
                      <th>Organisation Name</th>
                      <th>Post Held</th>
                      <th>Period</th>
                      <th>Salary Drawn</th>
                      <th style={{ width: 40 }} />
                    </tr>
                  </thead>
                  <tbody>
                    {experience.map((row, i) => (
                      <tr key={i}>
                        <td><input value={row.company} onChange={(e) => handleExp(i, "company", e.target.value)} placeholder="Company name" /></td>
                        <td><input value={row.post} onChange={(e) => handleExp(i, "post", e.target.value)} placeholder="Designation" /></td>
                        <td><input value={row.period} onChange={(e) => handleExp(i, "period", e.target.value)} placeholder="e.g. 2020–2023" /></td>
                        <td><input value={row.salary} onChange={(e) => handleExp(i, "salary", e.target.value)} placeholder="₹ per month" /></td>
                        <td style={{ textAlign: "center", padding: "4px" }}>
                          <button
                            onClick={() => setExperience((p) => p.filter((_, idx) => idx !== i))}
                            style={{ border: "none", background: "none", color: "#fca5a5", cursor: "pointer", fontSize: 16 }}
                          >×</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <button
                  className="ef-add-row"
                  onClick={() => setExperience((p) => [...p, { company: "", post: "", period: "", salary: "" }])}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Add Experience
                </button>
              </Section>
            </div>

            {/* ── Bottom actions ── */}
            <div
              style={{
                display: "flex", justifyContent: "space-between", alignItems: "center",
                marginTop: 24, paddingTop: 20, borderTop: "1px solid #f1f5f9",
              }}
            >
              <div style={{ fontSize: 12, color: "#94a3b8" }}>All fields marked * are mandatory</div>
              <div style={{ display: "flex", gap: 12 }}>
                <button className="ef-btn-save" onClick={handleSave} disabled={saving}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  {saving ? "Saving…" : "Save Form"}
                </button>
                <button className="ef-btn-pdf" onClick={handlePDF} disabled={pdfing}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  {pdfing ? "Generating…" : "Download PDF"}
                </button>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployeeForm;