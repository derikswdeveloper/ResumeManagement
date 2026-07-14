import React, { useState } from "react";

const FontStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Plus Jakarta Sans', sans-serif; }

    .ef-field { position: relative; }
    .ef-field input, .ef-field select {
      width: 100%; font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 14px; font-weight: 500; color: #0f172a;
      background: #f8fafc; border: 1.5px solid #e2e8f0;
      border-radius: 10px; padding: 22px 14px 8px 14px;
      outline: none; transition: all .2s;
    }
    .ef-field input:focus, .ef-field select:focus {
      border-color: #6366f1; background: #fff;
      box-shadow: 0 0 0 4px rgba(99,102,241,0.08);
    }
    .ef-field label {
      position: absolute; left: 14px; top: 50%; transform: translateY(-50%);
      font-size: 13px; color: #94a3b8; pointer-events: none;
      transition: all .18s; font-weight: 500;
    }
    .ef-field input:focus ~ label,
    .ef-field input:not(:placeholder-shown) ~ label,
    .ef-field select:focus ~ label,
    .ef-field.has-value label {
      top: 8px; transform: none; font-size: 10px; color: #6366f1;
      font-weight: 600; letter-spacing: .04em; text-transform: uppercase;
    }

    .cb-pill {
      display: flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 100px;
      border: 1.5px solid #e2e8f0; cursor: pointer;
      font-size: 12px; font-weight: 500; color: #64748b;
      background: #f8fafc; transition: all .15s; user-select: none;
    }
    .cb-pill input { display: none; }
    .cb-pill.checked { background: #ede9fe; border-color: #6366f1; color: #6366f1; font-weight: 600; }
    .cb-pill:hover { border-color: #a5b4fc; color: #6366f1; }

    .rb-pill {
      display: flex; align-items: center; gap: 6px;
      padding: 6px 14px; border-radius: 100px;
      border: 1.5px solid #e2e8f0; cursor: pointer;
      font-size: 12px; font-weight: 500; color: #64748b;
      background: #f8fafc; transition: all .15s; user-select: none;
    }
    .rb-pill input { display: none; }
    .rb-pill.checked {
      background: #6366f1; border-color: #6366f1; color: #fff;
      font-weight: 600; box-shadow: 0 2px 8px rgba(99,102,241,0.25);
    }
    .rb-pill:hover { border-color: #6366f1; color: #6366f1; }
    .rb-pill.checked:hover { color: #fff; }

    .ef-section-header {
      display: flex; align-items: center; gap: 10px;
      margin-bottom: 18px; padding-bottom: 10px;
      border-bottom: 2px solid #f1f5f9;
    }
    .ef-section-dot { width: 8px; height: 8px; border-radius: 50%; background: #6366f1; flex-shrink: 0; }
    .ef-section-title { font-size: 15px; font-weight: 700; color: #0f172a; }
    .ef-section-badge {
      font-size: 10px; font-weight: 600; color: #6366f1;
      background: #ede9fe; padding: 2px 8px; border-radius: 100px;
    }

    .ef-btn-save {
      background: linear-gradient(135deg,#6366f1,#8b5cf6); color: #fff;
      border: none; border-radius: 12px; padding: 12px 28px;
      font-size: 14px; font-weight: 700; cursor: pointer;
      font-family: inherit; box-shadow: 0 4px 14px rgba(99,102,241,.3);
      transition: all .2s; display: flex; align-items: center; gap: 8px;
    }
    .ef-btn-save:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(99,102,241,.4); }
    .ef-btn-save:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }

    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-thumb { background: #e2e8f0; border-radius: 10px; }
  `}</style>
);

/* ─── Floating Label Field ─── */
const FloatField = ({ label, children, hasValue }) => (
  <div className={`ef-field${hasValue ? " has-value" : ""}`}>
    {children}
    <label>{label}</label>
  </div>
);

/* ─── Section Title ─── */
const Section = ({ title, badge, children }) => (
  <div style={{ marginBottom: 24 }}>
    <div className="ef-section-header">
      <div className="ef-section-dot" />
      <span className="ef-section-title">{title}</span>
      {badge && <span className="ef-section-badge">{badge}</span>}
    </div>
    {children}
  </div>
);

/* ─── Divider ─── */
const Divider = () => (
  <div style={{ height: 1, background: "linear-gradient(90deg,#6366f1,#a78bfa,transparent)", marginBottom: 24, opacity: 0.3 }} />
);

/* ─── Field label ─── */
const FieldLabel = ({ children }) => (
  <div style={{ fontSize: 11, color: "#94a3b8", fontWeight: 600, textTransform: "uppercase", letterSpacing: ".04em", marginBottom: 8 }}>
    {children}
  </div>
);

/* ─── Checkbox Pill Group ─── */
const CheckboxGroup = ({ name, values, onChange, options }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
    {options.map(opt => {
      const checked = values.includes(opt);
      return (
        <label
          key={opt}
          className={`cb-pill${checked ? " checked" : ""}`}
          onClick={() => {
            if (checked) onChange(values.filter(v => v !== opt));
            else onChange([...values, opt]);
          }}
        >
          {opt}
        </label>
      );
    })}
  </div>
);

/* ─── Radio Pill Group ─── */
const RadioGroup = ({ name, value, onChange, options }) => (
  <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
    {options.map(opt => (
      <label
        key={opt}
        className={`rb-pill${value === opt ? " checked" : ""}`}
        onClick={() => onChange(opt)}
      >
        {opt}
      </label>
    ))}
  </div>
);

/* ─── Main Component ─── */
const OfficialDetailsForm = () => {
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    empId: "",
    brands: [],
    locations: [],
    role: "",
    department: "",
    designation: "",
    category: "",
    subcategory: "",
    reportTo1: "",
    reportTo2: "",
    doj: "",
    payUnit: "",
    grade: "",
    referredBy: "",
  });

  const hc = (field, value) => setForm(prev => ({ ...prev, [field]: value }));
  const hInput = e => hc(e.target.name, e.target.value);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      console.log("Official Details:", form);
      setSaving(false);
      alert("✅ Official Details saved! Check browser console for data.");
    }, 800);
  };

  const g2 = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 };
  const g3 = { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14, marginBottom: 14 };

  return (
    <div style={{ fontFamily: "'Plus Jakarta Sans', sans-serif", background: "#f8fafc", minHeight: "100vh" }}>
      <FontStyle />

      <div style={{ maxWidth: 960, margin: "0 auto", padding: "28px 20px 60px" }}>
        <div style={{ background: "#fff", borderRadius: 20, boxShadow: "0 4px 32px rgba(0,0,0,0.06)", overflow: "hidden" }}>

          {/* Header */}
          <div style={{ background: "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)", padding: "28px 32px", position: "relative", overflow: "hidden" }}>
            <div style={{ position: "absolute", top: -30, right: -30, width: 180, height: 180, borderRadius: "50%", background: "rgba(255,255,255,0.08)" }} />
            <div style={{ position: "absolute", bottom: -50, right: 80, width: 120, height: 120, borderRadius: "50%", background: "rgba(255,255,255,0.05)" }} />
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.65)", fontWeight: 600, letterSpacing: ".1em", textTransform: "uppercase", marginBottom: 6 }}>
              Derik Groups · HR Department
            </div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", letterSpacing: "-.3px" }}>Official Details</div>
            <div style={{ fontSize: 13, color: "rgba(255,255,255,0.65)", marginTop: 4 }}>
              Complete all official/employment fields accurately for HR records.
            </div>
          </div>

          <div style={{ padding: "28px 32px" }}>

            {/* ── Section 1: Employee ID ── */}
            <Section title="Employee Identification" badge="Section 1">
              <div style={{ maxWidth: 320, marginBottom: 14 }}>
                <FloatField label="Employee ID *" hasValue={!!form.empId}>
                  <input name="empId" value={form.empId} onChange={hInput} placeholder=" " />
                </FloatField>
              </div>
            </Section>

            <Divider />

            {/* ── Section 2: Brand ── */}
            <Section title="Brand" badge="Section 2">
              <CheckboxGroup
                name="brands"
                values={form.brands}
                onChange={v => hc("brands", v)}
                options={[
                  "HONDA GS", "TVS", "HYUNDAI", "HONDA CARS",
                  "MAHINDRA PROS", "MAHINDRA PERS", "TATA",
                  "AUTOHUB", "MART", "MONOFIL", "TANISHQ", "HO",
                ]}
              />
            </Section>

            <Divider />

            {/* ── Section 3: Location ── */}
            <Section title="Location" badge="Section 3">
              <CheckboxGroup
                name="locations"
                values={form.locations}
                onChange={v => hc("locations", v)}
                options={[
                  "NAGERCOIL", "MARTHANDAM", "TIRUNELVELI",
                  "TUTICORIN", "TENKASI", "VALLIYUR",
                  "KARAMANA", "ATTINGAL", "PARASALA",
                  "PMG", "NEDUMANGAUD",
                ]}
              />
            </Section>

            <Divider />

            {/* ── Section 4: Role & Department ── */}
            <Section title="Role & Department" badge="Section 4">
              <div style={{ marginBottom: 16 }}>
                <FieldLabel>Role</FieldLabel>
                <RadioGroup
                  name="role"
                  value={form.role}
                  onChange={v => hc("role", v)}
                  options={["MANAGERICAL", "SUPERVISORY", "OPERATIONAL"]}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <FieldLabel>Department</FieldLabel>
                <RadioGroup
                  name="department"
                  value={form.department}
                  onChange={v => hc("department", v)}
                  options={["N/A", "OPERATION", "SALES", "SALES SUPPORT", "SERVICE", "SERVICE SUPPORT"]}
                />
              </div>

              <div style={{ marginBottom: 14 }}>
                <FloatField label="Designation *" hasValue={!!form.designation}>
                  <input name="designation" value={form.designation} onChange={hInput} placeholder=" " />
                </FloatField>
              </div>
            </Section>

            <Divider />

            {/* ── Section 5: Category & Sub-Category ── */}
            <Section title="Category & Sub-Category" badge="Section 5">
              <div style={{ marginBottom: 16 }}>
                <FieldLabel>Category</FieldLabel>
                <RadioGroup
                  name="category"
                  value={form.category}
                  onChange={v => hc("category", v)}
                  options={[
                    "N/A", "BODYSHOP", "DIRECT MARKETING",
                    "EV", "SPARE PARTS", "USED CAR",
                    "WORKSHOP", "PREMIUM SHOWROOM",
                  ]}
                />
              </div>

              <div>
                <FieldLabel>Sub-Category</FieldLabel>
                <RadioGroup
                  name="subcategory"
                  value={form.subcategory}
                  onChange={v => hc("subcategory", v)}
                  options={[
                    "N/A", "City 1", "City 2", "City 3", "City 4",
                    "Team 1", "Team 2",
                    "Denter", "Painter", "Technician",
                    "Front Office", "Floor",
                  ]}
                />
              </div>
            </Section>

            <Divider />

            {/* ── Section 6: Reporting & Admin ── */}
            <Section title="Reporting & Administrative Details" badge="Section 6">
              <div style={{ marginBottom: 14 }}>
                <FloatField label="Report to (1)" hasValue={!!form.reportTo1}>
                  <input name="reportTo1" value={form.reportTo1} onChange={hInput} placeholder=" " />
                </FloatField>
              </div>

              <div style={{ marginBottom: 14 }}>
                <FloatField label="Report to (2)" hasValue={!!form.reportTo2}>
                  <input name="reportTo2" value={form.reportTo2} onChange={hInput} placeholder=" " />
                </FloatField>
              </div>

              <div style={g3}>
                <FloatField label="Date of Joining (DOJ) *" hasValue={!!form.doj}>
                  <input type="date" name="doj" value={form.doj} onChange={hInput} placeholder=" " />
                </FloatField>
                <FloatField label="Pay Unit" hasValue={!!form.payUnit}>
                  <input name="payUnit" value={form.payUnit} onChange={hInput} placeholder=" " />
                </FloatField>
                <div />
              </div>

              <div style={{ marginBottom: 16 }}>
                <FieldLabel>Grade</FieldLabel>
                <RadioGroup
                  name="grade"
                  value={form.grade}
                  onChange={v => hc("grade", v)}
                  options={["A", "B", "C", "D"]}
                />
              </div>

              <div style={{ maxWidth: 480 }}>
                <FloatField label="Referred By" hasValue={!!form.referredBy}>
                  <input name="referredBy" value={form.referredBy} onChange={hInput} placeholder=" " />
                </FloatField>
              </div>
            </Section>

            {/* ── Bottom Actions ── */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 24, paddingTop: 20, borderTop: "1px solid #f1f5f9" }}>
              <div style={{ fontSize: 12, color: "#94a3b8" }}>All fields marked * are mandatory</div>
              <button className="ef-btn-save" onClick={handleSave} disabled={saving}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                {saving ? "Saving…" : "Update"}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default OfficialDetailsForm;