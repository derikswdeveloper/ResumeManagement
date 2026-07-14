import { useState, useEffect } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";
import { toast } from "react-toastify";

// ── Helper to get auth token from storage ─────────────────────────────────
const getToken = () => localStorage.getItem("token") || sessionStorage.getItem("token");

// ── API client with token injection ───────────────────────────────────────
const apiClient = () => {
  const token = getToken();
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  });
};

// ── API service functions ─────────────────────────────────────────────────

const fetchRoleMaster = async () => {
  const res = await apiClient().get("/rolemaster/get_Roles");
  return res.data.content;
};

const createRoleMaster = async (roleName) => {
  const res = await apiClient().post("/rolemaster/create_Role", { RoleName: roleName });
  return res.data.content;
};

const fetchTemplates = async () => {
  const res = await apiClient().get("/whatsapp-config/get_WhatsAppTemplates");
  return res.data.content;
};

const createTemplate = async (templateData) => {
  const res = await apiClient().post("/whatsapp-config/create_WhatsAppTemplate", templateData);
  return res.data.content;
};

const updateTemplate = async (id, templateData) => {
  const res = await apiClient().put(`/whatsapp-config/update_WhatsAppTemplate/${id}`, templateData);
  return res.data.content;
};

const deleteTemplate = async (id) => {
  await apiClient().delete(`/whatsapp-config/delete_WhatsAppTemplate/${id}`);
};

const fetchAssignments = async () => {
  const res = await apiClient().get("/reportassignby/get_ReportAssign");
  return res.data.content;
};

const createAssignment = async (assignmentData) => {
  const res = await apiClient().post("/reportassignby/create_ReportAssign", assignmentData);
  return res.data.content;
};

const updateAssignment = async (id, assignmentData) => {
  const res = await apiClient().put(`/reportassignby/update_ReportAssign/${id}`, assignmentData);
  return res.data.content;
};

const deleteAssignment = async (id) => {
  await apiClient().delete(`/reportassignby/delete_ReportAssign/${id}`);
};

// Converts "3:00 PM" → "15:00" (returns empty string if invalid)
const parse12HourTo24 = (time12) => {
  if (!time12) return "";
  const match = time12.trim().match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
  if (!match) return "";
  let hour = parseInt(match[1], 10);
  const minute = match[2];
  const isPM = match[3].toUpperCase() === "PM";
  if (isPM && hour !== 12) hour += 12;
  if (!isPM && hour === 12) hour = 0;
  return `${hour.toString().padStart(2, "0")}:${minute}`;
};

// ── Design tokens ─────────────────────────────────────────────────────────
const T = {
  green: "#16a34a", greenLight: "#dcfce7", greenDark: "#14532d",
  wa: "#25D366",
  red: "#dc2626", redLight: "#fee2e2",
  blue: "#1d4ed8", blueLight: "#eff6ff",
  purple: "#7c3aed", purpleLight: "#f5f3ff",
  bg: "#f8fafc", surface: "#ffffff", surface2: "#f1f5f9",
  border: "#e2e8f0", border2: "#cbd5e1",
  text: "#0f172a", text2: "#475569", text3: "#94a3b8",
  radius: "10px", radiusLg: "14px",
  shadow: "0 1px 3px rgba(0,0,0,.07),0 1px 2px rgba(0,0,0,.04)",
};

// ── Icons (unchanged) ─────────────────────────────────────────────────────
const IPlus = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" /></svg>;
const IEdit = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>;
const ITrash = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" /></svg>;
const IClock = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>;
const IX = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>;
const ISave = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></svg>;
const IMsg = () => <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff"><path d="M12 2C6.486 2 2 6.486 2 12c0 1.863.505 3.611 1.385 5.116L2 22l4.884-1.385A9.947 9.947 0 0 0 12 22c5.514 0 10-4.486 10-10S17.514 2 12 2zm0 18a7.94 7.94 0 0 1-3.977-1.064l-.284-.169-2.942.833.833-2.942-.169-.284A7.94 7.94 0 0 1 4 12c0-4.411 3.589-8 8-8s8 3.589 8 8-3.589 8-8 8z" /></svg>;
const IPhone = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12a19.79 19.79 0 0 1-3-8.59A2 2 0 0 1 3.66 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6 6l.91-.91a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
const IUsers = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></svg>;
const IMsg2 = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>;
const ISearch = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>;

// ── Styles ────────────────────────────────────────────────────────────────
const s = {
  app: { background: T.bg, minHeight: "100vh", color: T.text, padding: "2rem 1.5rem" },
  inner: {},
  flex: (gap = 8, wrap = false, align = "center") => ({ display: "flex", alignItems: align, gap, flexWrap: wrap ? "wrap" : "nowrap" }),
  flexBetween: (gap = 8) => ({ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap, flexWrap: "wrap" }),
  grid: (cols, gap = 12) => ({ display: "grid", gridTemplateColumns: typeof cols === "number" ? `repeat(${cols},1fr)` : cols, gap }),
  pageTitle: { fontSize: "clamp(16px,2.5vw,20px)", fontWeight: 600, letterSpacing: "-0.3px" },
  pageSub: { fontSize: 13, color: T.text3 },
  secLbl: { fontSize: 10, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.8px", color: T.text3, marginBottom: "0.8rem" },
  fl: { display: "block", fontSize: 12, fontWeight: 500, color: T.text2, marginBottom: 5 },
  hint: { fontSize: 11, color: T.text3, marginTop: 3 },
  card: { background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.radiusLg, boxShadow: T.shadow, overflow: "hidden" },
  stat: (accent) => ({
    background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.radiusLg,
    padding: "1rem 1.25rem", boxShadow: T.shadow, position: "relative", overflow: "hidden",
    borderTop: `3px solid ${accent}`,
  }),
  statLbl: { fontSize: 11, color: T.text3, fontWeight: 500, textTransform: "uppercase", letterSpacing: "0.5px", marginBottom: 6 },
  statNum: (color) => ({ fontSize: "clamp(20px,3.5vw,26px)", fontWeight: 600, letterSpacing: "-0.5px", color }),
  statHint: { fontSize: 11, color: T.text3, marginTop: 2 },
  btn: (variant) => {
    const base = { display: "inline-flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 500, padding: "8px 16px", borderRadius: T.radius, border: "none", cursor: "pointer", whiteSpace: "nowrap" };
    if (variant === "green") return { ...base, background: T.green, color: "#fff", boxShadow: "0 2px 6px rgba(22,163,74,.3)" };
    if (variant === "blue") return { ...base, background: T.blue, color: "#fff", boxShadow: "0 2px 6px rgba(29,78,216,.25)" };
    if (variant === "ghost") return { ...base, background: T.surface, border: `1px solid ${T.border2}`, color: T.text2 };
    return base;
  },
  tabs: { display: "flex", gap: 2, background: T.surface2, border: `1px solid ${T.border}`, borderRadius: T.radius, padding: 3, width: "fit-content", marginBottom: "1.25rem" },
  tab: (active) => ({
    padding: "7px 18px", fontSize: 13, fontWeight: 500, border: "none",
    background: active ? T.surface : "transparent", borderRadius: 8, cursor: "pointer",
    color: active ? T.text : T.text2,
    boxShadow: active ? T.shadow : "none",
    display: "flex", alignItems: "center", gap: 6, whiteSpace: "nowrap",
  }),
  tableWrap: { overflowX: "auto", WebkitOverflowScrolling: "touch" },
  table: { width: "100%", borderCollapse: "collapse", minWidth: 580 },
  th: { fontSize: 11, fontWeight: 600, color: T.text3, textTransform: "uppercase", letterSpacing: "0.6px", padding: "11px 16px", textAlign: "left", whiteSpace: "nowrap", background: T.surface2, borderBottom: `1px solid ${T.border}` },
  td: { padding: "12px 16px", fontSize: 13, verticalAlign: "middle", borderBottom: `1px solid ${T.border}` },
  roleChip: { display: "inline-block", fontSize: 11, fontWeight: 600, padding: "3px 9px", borderRadius: 20, background: T.blueLight, color: T.blue, whiteSpace: "nowrap" },
  statusBtn: (active) => ({
    display: "inline-flex", alignItems: "center", gap: 5, fontSize: 11, fontWeight: 600,
    padding: "4px 10px", borderRadius: 20, border: "none", cursor: "pointer",
    background: active ? T.greenLight : T.redLight,
    color: active ? T.greenDark : T.red,
    whiteSpace: "nowrap",
  }),
  sDot: (active) => ({ width: 6, height: 6, borderRadius: "50%", flexShrink: 0, background: active ? T.green : T.red }),
  mono: { fontSize: 12, fontWeight: 500 },
  waDot: { width: 7, height: 7, background: T.wa, borderRadius: "50%", flexShrink: 0 },
  icoBtn: () => ({
    width: 30, height: 30,
    border: `1px solid ${T.border}`, background: T.surface, borderRadius: T.radius,
    display: "inline-flex", alignItems: "center", justifyContent: "center",
    cursor: "pointer", color: T.text3,
  }),
  overlay: { position: "fixed", inset: 0, zIndex: 999, background: "rgba(15,23,42,.45)", display: "flex", alignItems: "center", justifyContent: "center", padding: "1rem" },
  modal: (wide = false) => ({
    background: T.surface, border: `1px solid ${T.border}`, borderRadius: T.radiusLg,
    width: "100%", maxWidth: wide ? 540 : 500, maxHeight: "92vh", overflowY: "auto",
    boxShadow: "0 20px 60px rgba(0,0,0,.18)",
  }),
  mHdr: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.2rem 1.5rem 1rem", borderBottom: `1px solid ${T.border}`, position: "sticky", top: 0, background: T.surface, zIndex: 1 },
  mIcon: (color) => ({ width: 32, height: 32, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, background: color === "g" ? T.greenLight : T.blueLight }),
  mTitle: { fontSize: 15, fontWeight: 600 },
  mClose: { width: 28, height: 28, border: `1px solid ${T.border}`, background: T.surface2, borderRadius: "50%", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", color: T.text3 },
  mBody: { padding: "1.2rem 1.5rem" },
  mFtr: { display: "flex", justifyContent: "flex-end", gap: 8, padding: ".9rem 1.5rem 1.2rem", borderTop: `1px solid ${T.border}`, background: T.surface2, borderRadius: `0 0 ${T.radiusLg} ${T.radiusLg}` },
  fg: { marginBottom: "0.95rem" },
  fc: { width: "100%", fontSize: 13, color: T.text, background: T.surface2, border: `1px solid ${T.border}`, borderRadius: T.radius, padding: "8px 11px", outline: "none", boxSizing: "border-box" },
  textarea: { width: "100%", fontSize: 13, color: T.text, background: T.surface2, border: `1px solid ${T.border}`, borderRadius: T.radius, padding: "8px 11px", outline: "none", resize: "vertical", minHeight: 65, lineHeight: 1.5, boxSizing: "border-box" },
  radioRow: { display: "flex", gap: "1.5rem" },
  ro: { display: "flex", alignItems: "center", gap: 7, fontSize: 13, color: T.text2, cursor: "pointer" },
  roleSelectRow: { display: "flex", gap: 8, alignItems: "flex-start" },
  addRoleBtn: { flexShrink: 0, width: 36, height: 36, border: `1px solid ${T.border2}`, background: T.blueLight, color: T.blue, borderRadius: T.radius, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer" },
  empty: { textAlign: "center", padding: "3rem 1rem", color: T.text3 },
  waIcon: { width: 38, height: 38, background: T.wa, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },

  // Filter bar
  filterBar: {
    display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap",
    padding: "12px 16px", borderBottom: `1px solid ${T.border}`, background: T.surface,
  },
  searchWrap: {
    position: "relative", display: "flex", alignItems: "center",
    flex: "1 1 200px", minWidth: 160,
  },
  searchIcon: {
    position: "absolute", left: 10, pointerEvents: "none",
    color: T.text3, display: "flex", alignItems: "center",
  },
  searchInput: {
    width: "60%", fontSize: 13, color: T.text, background: T.surface2,
    border: `1px solid ${T.border}`, borderRadius: T.radius,
    padding: "7px 11px 7px 32px", outline: "none", boxSizing: "border-box",
  },
  filterSelect: {
    fontSize: 13, color: T.text2, background: T.surface2,
    border: `1px solid ${T.border}`, borderRadius: T.radius,
    padding: "7px 11px", outline: "none", cursor: "pointer", flex: "0 0 auto",
  },
  filterCount: { marginLeft: "auto", fontSize: 12, color: T.text3, whiteSpace: "nowrap" },
};

// ── Assignment Modal (unchanged) ──────────────────────────────────────────
function AssignmentModal({ editAssignment, form, setForm, roleMaster, onClose, onSave }) {
  const isEdit = !!editAssignment;
  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal(false)} onClick={e => e.stopPropagation()}>
        <div style={s.mHdr}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ ...s.mIcon("b"), color: T.blue }}><IUsers /></div>
            <span style={s.mTitle}>{isEdit ? "Edit assignment" : "New assignment"}</span>
          </div>
          <button style={s.mClose} onClick={onClose}><IX /></button>
        </div>
        <div style={s.mBody}>
          <div style={s.secLbl}>Assignment details</div>
          <div style={s.grid(2, 12)}>
            <div style={s.fg}>
              <label style={s.fl}>Employee ID <span style={{ color: T.red }}>*</span></label>
              <input style={s.fc} type="text" placeholder="e.g. DHOXXXX"
                value={form.EmployeeId} onChange={e => setForm(p => ({ ...p, EmployeeId: e.target.value }))} />
            </div>
            <div style={s.fg}>
              <label style={s.fl}>Phone number <span style={{ color: T.red }}>*</span></label>
              <input
                style={s.fc}
                type="text"
                inputMode="numeric"
                maxLength={10}
                placeholder="10-digit number"
                value={form.PhoneNo}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "");
                  setForm((p) => ({ ...p, PhoneNo: value }));
                }}
              />
            </div>
          </div>
          <div style={s.fg}>
            <label style={s.fl}>Role <span style={{ color: T.red }}>*</span></label>
            <select style={s.fc} value={form.RoleId} onChange={e => setForm(p => ({ ...p, RoleId: +e.target.value }))}>
              <option value="">Select role</option>
              {roleMaster.map(r => <option key={r.RoleId} value={r.RoleId}>{r.RoleName}</option>)}
            </select>
          </div>
          <div style={s.fg}>
            <label style={s.fl}>Status</label>
            <div style={s.radioRow}>
              {["Active", "Inactive"].map(st => (
                <label key={st} style={s.ro}>
                  <input type="radio" name="assign-status" value={st} checked={form.Status === st}
                    onChange={() => setForm(p => ({ ...p, Status: st }))} style={{ accentColor: T.blue }} />
                  {st}
                </label>
              ))}
            </div>
          </div>
        </div>
        <div style={s.mFtr}>
          <button style={s.btn("ghost")} onClick={onClose}>Cancel</button>
          <button style={s.btn("blue")} onClick={onSave}><ISave />{isEdit ? "Update" : "Save"}</button>
        </div>
      </div>
    </div>
  );
}

// ── Template Modal with 12‑hour time input ─────────────────────────────────
// function TemplateModal({ editId, form, setForm, roleMaster, onClose, onSave, onOpenAddRole }) {
//   const isEdit = !!editId;
//   const TEMPLATES = ["candidate_summary", "hello_world"];

//   // Local 12‑hour state (for UI selects)
//   const [hour12, setHour12] = useState("12");
//   const [minute, setMinute] = useState("00");
//   const [period, setPeriod] = useState("AM");

//   // Helper: convert 24‑hour string (HH:MM) to 12‑hour parts
//   const updateFrom24Hour = (time24) => {
//     if (!time24) {
//       setHour12("12");
//       setMinute("00");
//       setPeriod("AM");
//       return;
//     }
//     const [hour24, min] = time24.split(":");
//     let hour = parseInt(hour24, 10);
//     const newPeriod = hour >= 12 ? "PM" : "AM";
//     let hour12Val = hour % 12;
//     if (hour12Val === 0) hour12Val = 12;
//     setHour12(hour12Val.toString());
//     setMinute(min.padStart(2, "0"));
//     setPeriod(newPeriod);
//   };

//   // Sync local UI when parent form.SendingTime changes (edit, clear, etc.)
//   useEffect(() => {
//     updateFrom24Hour(form.SendingTime);
//   }, [form.SendingTime]);

//   // When any picker changes, convert to 24‑hour and update parent state
//   const updateParentTime = (h12, m, p) => {
//     let hour24 = parseInt(h12, 10);
//     if (p === "PM" && hour24 !== 12) hour24 += 12;
//     if (p === "AM" && hour24 === 12) hour24 = 0;
//     const time24 = `${hour24.toString().padStart(2, "0")}:${m.padStart(2, "0")}`;
//     setForm(prev => ({ ...prev, SendingTime: time24 }));
//   };

//   const handleHourChange = (e) => {
//     const newHour = e.target.value;
//     setHour12(newHour);
//     updateParentTime(newHour, minute, period);
//   };

//   const handleMinuteChange = (e) => {
//     const newMinute = e.target.value;
//     setMinute(newMinute);
//     updateParentTime(hour12, newMinute, period);
//   };

//   const handlePeriodChange = (e) => {
//     const newPeriod = e.target.value;
//     setPeriod(newPeriod);
//     updateParentTime(hour12, minute, newPeriod);
//   };

//   return (
//     <div style={s.overlay} onClick={onClose}>
//       <div style={s.modal(true)} onClick={e => e.stopPropagation()}>
//         <div style={s.mHdr}>
//           <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
//             <div style={{ ...s.mIcon("g"), color: T.green }}><IMsg2 /></div>
//             <span style={s.mTitle}>{isEdit ? "Edit configuration" : "New configuration"}</span>
//           </div>
//           <button style={s.mClose} onClick={onClose}><IX /></button>
//         </div>
//         <div style={s.mBody}>
//           <div style={s.secLbl}>Template details</div>
//           <div style={s.fg}>
//             <label style={s.fl}>Template name <span style={{ color: T.red }}>*</span></label>
//             <select style={s.fc} value={form.TemplateName} onChange={e => setForm(p => ({ ...p, TemplateName: e.target.value }))}>
//               <option value="">Select a template</option>
//               {TEMPLATES.map(t => <option key={t} value={t}>{t}</option>)}
//             </select>
//           </div>
//           <div style={s.fg}>
//             <label style={s.fl}>Role assignment <span style={{ color: T.red }}>*</span></label>
//             <div style={s.roleSelectRow}>
//               <select style={{ ...s.fc, flex: 1 }} value={form.RoleId} onChange={e => setForm(p => ({ ...p, RoleId: +e.target.value }))}>
//                 <option value="">Select role</option>
//                 {roleMaster.map(r => <option key={r.RoleId} value={r.RoleId}>{r.RoleName}</option>)}
//               </select>
//               <button style={s.addRoleBtn} onClick={onOpenAddRole} title="Create new role" type="button"><IPlus /></button>
//             </div>
//             <p style={s.hint}>Can't find a role? Click <strong>+</strong> to create one instantly.</p>
//           </div>
//           <div style={s.grid(2, 12)}>
//             <div style={s.fg}>
//               <label style={s.fl}>Sending time <span style={{ color: T.red }}>*</span></label>
//               {/* 12‑hour time picker using selects */}
//               <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
//                 <select style={{ ...s.fc, width: "auto", minWidth: "70px" }} value={hour12} onChange={handleHourChange}>
//                   {Array.from({ length: 12 }, (_, i) => i + 1).map(h => (
//                     <option key={h} value={h}>{h}</option>
//                   ))}
//                 </select>
//                 <span style={{ fontSize: "16px", fontWeight: 500 }}>:</span>
//                 <select style={{ ...s.fc, width: "auto", minWidth: "70px" }} value={minute} onChange={handleMinuteChange}>
//                   {Array.from({ length: 60 }, (_, i) => i.toString().padStart(2, "0")).map(m => (
//                     <option key={m} value={m}>{m}</option>
//                   ))}
//                 </select>
//                 <select style={{ ...s.fc, width: "auto", minWidth: "80px" }} value={period} onChange={handlePeriodChange}>
//                   <option value="AM">AM</option>
//                   <option value="PM">PM</option>
//                 </select>
//               </div>
//               <p style={s.hint}>Select hour, minute, and AM/PM</p>
//             </div>
//             <div style={s.fg}>
//               <label style={s.fl}>Status</label>
//               <div style={s.radioRow}>
//                 {["Active", "Inactive"].map(st => (
//                   <label key={st} style={s.ro}>
//                     <input type="radio" name="t-status" value={st} checked={form.Status === st}
//                       onChange={() => setForm(p => ({ ...p, Status: st }))} style={{ accentColor: T.green }} />
//                     {st}
//                   </label>
//                 ))}
//               </div>
//             </div>
//           </div>
//           <div style={s.fg}>
//             <label style={s.fl}>Remarks</label>
//             <textarea style={s.textarea} rows={3} placeholder="Optional notes..."
//               value={form.Remarks} onChange={e => setForm(p => ({ ...p, Remarks: e.target.value }))} />
//           </div>
//         </div>
//         <div style={s.mFtr}>
//           <button style={s.btn("ghost")} onClick={onClose}>Cancel</button>
//           <button style={s.btn("green")} onClick={onSave}><ISave />{isEdit ? "Update" : "Save configuration"}</button>
//         </div>
//       </div>
//     </div>
//   );
// }

function TemplateModal({ editId, form, setForm, roleMaster, onClose, onSave, onOpenAddRole }) {
  const isEdit = !!editId;
  const TEMPLATES = ["candidate_summary", "hello_world"];
  return (
    <div style={s.overlay} onClick={onClose}>
      <div style={s.modal(true)} onClick={e => e.stopPropagation()}>
        <div style={s.mHdr}>
          <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
            <div style={{ ...s.mIcon("g"), color: T.green }}><IMsg2 /></div>
            <span style={s.mTitle}>{isEdit ? "Edit configuration" : "New configuration"}</span>
          </div>
          <button style={s.mClose} onClick={onClose}><IX /></button>
        </div>
        <div style={s.mBody}>
          <div style={s.secLbl}>Template details</div>
          <div style={s.fg}>
            <label style={s.fl}>Template name <span style={{ color: T.red }}>*</span></label>
            <select style={s.fc} value={form.TemplateName} onChange={e => setForm(p => ({ ...p, TemplateName: e.target.value }))}>
              <option value="">Select a template</option>
              {TEMPLATES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div style={s.fg}>
            <label style={s.fl}>Role assignment <span style={{ color: T.red }}>*</span></label>
            <div style={s.roleSelectRow}>
              <select style={{ ...s.fc, flex: 1 }} value={form.RoleId} onChange={e => setForm(p => ({ ...p, RoleId: +e.target.value }))}>
                <option value="">Select role</option>
                {roleMaster.map(r => <option key={r.RoleId} value={r.RoleId}>{r.RoleName}</option>)}
              </select>
              <button style={s.addRoleBtn} onClick={onOpenAddRole} title="Create new role" type="button"><IPlus /></button>
            </div>
            <p style={s.hint}>Can't find a role? Click <strong>+</strong> to create one instantly.</p>
          </div>
          <div style={s.grid(2, 12)}>
            <div style={s.fg}>
              <label style={s.fl}>Sending time <span style={{ color: T.red }}>*</span></label>
              <input type="time" style={s.fc}
                value={form.SendingTime} onChange={e => setForm(p => ({ ...p, SendingTime: e.target.value }))} />
            </div>
            <div style={s.fg}>
              <label style={s.fl}>Status</label>
              <div style={s.radioRow}>
                {["Active", "Inactive"].map(st => (
                  <label key={st} style={s.ro}>
                    <input type="radio" name="t-status" value={st} checked={form.Status === st}
                      onChange={() => setForm(p => ({ ...p, Status: st }))} style={{ accentColor: T.green }} />
                    {st}
                  </label>
                ))}
              </div>
            </div>
          </div>
          <div style={s.fg}>
            <label style={s.fl}>Remarks</label>
            <textarea style={s.textarea} rows={3} placeholder="Optional notes..."
              value={form.Remarks} onChange={e => setForm(p => ({ ...p, Remarks: e.target.value }))} />
          </div>
        </div>
        <div style={s.mFtr}>
          <button style={s.btn("ghost")} onClick={onClose}>Cancel</button>
          <button style={s.btn("green")} onClick={onSave}><ISave />{isEdit ? "Update" : "Save configuration"}</button>
        </div>
      </div>
    </div>
  );
}


// ── Main App Component ────────────────────────────────────────────────────




export default function WhatsAppTemplateConfig() {
  const [templates, setTemplates] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [roleMaster, setRoleMaster] = useState([]);
  const [loading, setLoading] = useState(true);

  const [tab, setTab] = useState("templates");
  const [tModal, setTModal] = useState(false);
  const [tEditId, setTEditId] = useState(null);
  const [tForm, setTForm] = useState({ TemplateName: "", RoleId: "", SendingTime: "", Status: "Active", Remarks: "" });

  const [aModal, setAModal] = useState(false);
  const [aEditAssignment, setAEditAssignment] = useState(null);
  const [aForm, setAForm] = useState({ EmployeeId: "", PhoneNo: "", RoleId: "", Status: "Active" });

  const [roleCreationModal, setRoleCreationModal] = useState(false);
  const [newRoleName, setNewRoleName] = useState("");
  const [pendingTemplateRoleId, setPendingTemplateRoleId] = useState(false);

  // Filter state
  const [tSearch, setTSearch] = useState("");
  const [tRoleFilter, setTRoleFilter] = useState("");
  const [aSearch, setASearch] = useState("");
  const [aRoleFilter, setARoleFilter] = useState("");

  // ── Fetch ─────────────────────────────────────────────────────────────────
  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [tpls, assigns, roles] = await Promise.all([
        fetchTemplates(),
        fetchAssignments(),
        fetchRoleMaster(),
      ]);
      setTemplates(Array.isArray(tpls) ? tpls : []);
      setAssignments(Array.isArray(assigns) ? assigns : []);
      setRoleMaster(Array.isArray(roles) ? roles : []);
    } catch (err) {
      console.error("Failed to fetch data", err);
      toast.error("Error loading data. Check API or authentication.");
      setTemplates([]);
      setAssignments([]);
      setRoleMaster([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAllData(); }, []);

  const getCurrentUserName = () => {
    const token = getToken();
    if (!token) return "System";
    try {
      const decoded = jwtDecode(token);
      return decoded.name || decoded.unique_name || decoded.email || "Admin";
    } catch { return "Admin"; }
  };

  // Filtered lists
  const filteredTemplates = templates.filter(t => {
    const matchSearch = !tSearch ||
      t.TemplateName?.toLowerCase().includes(tSearch.toLowerCase()) ||
      t.RoleName?.toLowerCase().includes(tSearch.toLowerCase()) ||
      t.Remarks?.toLowerCase().includes(tSearch.toLowerCase());
    const matchRole = !tRoleFilter || String(t.RoleId) === String(tRoleFilter);
    return matchSearch && matchRole;
  });

  const filteredAssignments = assignments.filter(a => {
    const matchSearch = !aSearch ||
      a.EmployeeId?.toLowerCase().includes(aSearch.toLowerCase()) ||
      a.PhoneNo?.toLowerCase().includes(aSearch.toLowerCase()) ||
      a.RoleName?.toLowerCase().includes(aSearch.toLowerCase());
    const matchRole = !aRoleFilter || String(a.RoleId) === String(aRoleFilter);
    return matchSearch && matchRole;
  });

  // ── Template CRUD ─────────────────────────────────────────────────────────
  const openAddTemplate = () => {
    setTEditId(null);
    setTForm({ TemplateName: "", RoleId: "", SendingTime: "", Status: "Active", Remarks: "" });
    setTModal(true);
  };

  // const openEditTemplate = (tpl) => {
  //   setTEditId(tpl.Id);
  //   setTForm({
  //     TemplateName: tpl.TemplateName,
  //     RoleId: tpl.RoleId,
  //     SendingTime: tpl.SendingTime, // already 24‑hour HH:MM from backend
  //     Status: tpl.Status,
  //     Remarks: tpl.Remarks || "",
  //   });
  //   setTModal(true);
  // };
  const openEditTemplate = (tpl) => {
    setTEditId(tpl.Id);
    setTForm({
      TemplateName: tpl.TemplateName,
      RoleId: tpl.RoleId,
      SendingTime: tpl.SendingTime,   // 👈 keep only HH:MM
      Status: tpl.Status,
      Remarks: tpl.Remarks || "",
    });
    setTModal(true);
  };

  const saveTemplate = async () => {
    if (!tForm.TemplateName || !tForm.RoleId || !tForm.SendingTime) {
      toast.error("Template name, role, and sending time are required.");
      return;
    }
    const payload = {
      TemplateName: tForm.TemplateName,
      RoleId: tForm.RoleId,
      SendingTime: tForm.SendingTime, // already 24‑hour HH:MM
      Status: tForm.Status,
      Remarks: tForm.Remarks,
      ...(tEditId
        ? { UpdatedBy: getCurrentUserName() }
        : { CreatedBy: getCurrentUserName() }),
    };
    try {
      if (tEditId) {
        await updateTemplate(tEditId, payload);
        toast.success("Template updated successfully!");
      } else {
        await createTemplate(payload);
        toast.success("Template created successfully!");
      }
      await fetchAllData();
      setTModal(false);
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      toast.error(`Failed to save template: ${msg}`);
    }
  };

  const toggleTemplateStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Inactive" : "Active";
    try {
      await updateTemplate(id, { Status: newStatus });
      await fetchAllData();
      toast.success(`Template marked as ${newStatus}.`);
    } catch {
      toast.error("Failed to update template status.");
    }
  };

  const deleteTemplateHandler = async (id) => {
    if (!window.confirm("Delete this template configuration?")) return;
    try {
      await deleteTemplate(id);
      await fetchAllData();
      toast.success("Template deleted successfully.");
    } catch {
      toast.error("Failed to delete template.");
    }
  };

  // ── Assignment CRUD (unchanged) ──────────────────────────────────────────
  const openAddAssignment = () => {
    setAEditAssignment(null);
    setAForm({ EmployeeId: "", PhoneNo: "", RoleId: "", Status: "Active" });
    setAModal(true);
  };

  const openEditAssignment = (assign) => {
    setAEditAssignment(assign);
    setAForm({
      EmployeeId: assign.EmployeeId,
      PhoneNo: assign.PhoneNo,
      RoleId: assign.RoleId,
      Status: assign.Status,
    });
    setAModal(true);
  };

  const saveAssignment = async () => {
    if (!aForm.EmployeeId || !aForm.PhoneNo || !aForm.RoleId) {
      toast.error("Employee ID, phone number, and role are required.");
      return;
    }
    const payload = {
      EmployeeId: aForm.EmployeeId,
      PhoneNo: aForm.PhoneNo,
      RoleId: aForm.RoleId,
      Status: aForm.Status || "Active",
      AssignBy: getCurrentUserName(),
    };
    try {
      if (aEditAssignment) {
        await updateAssignment(aEditAssignment.Id, payload);
        toast.success("Assignment updated successfully!");
      } else {
        await createAssignment(payload);
        toast.success("Assignment created successfully!");
      }
      await fetchAllData();
      setAModal(false);
    } catch (err) {
      const msg = err.response?.data?.message || err.message;
      toast.error(` ${msg}`);
    }
  };

  const toggleAssignmentStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "Active" ? "Inactive" : "Active";
    try {
      await updateAssignment(id, { Status: newStatus });
      await fetchAllData();
      toast.success(`Assignment marked as ${newStatus}.`);
    } catch {
      toast.error("Failed to update assignment status.");
    }
  };

  const deleteAssignmentHandler = async (id) => {
    if (!window.confirm("Delete this assignment?")) return;
    try {
      await deleteAssignment(id);
      await fetchAllData();
      toast.success("Assignment deleted successfully.");
    } catch {
      toast.error("Failed to delete assignment.");
    }
  };

  // ── Role creation from template modal ────────────────────────────────────
  const openAddRoleFromTemplate = () => {
    setPendingTemplateRoleId(true);
    setRoleCreationModal(true);
    setTModal(false);
  };

  const saveNewRole = async () => {
    if (!newRoleName.trim()) {
      toast.error("Role name is required.");
      return;
    }
    try {
      const newRole = await createRoleMaster(newRoleName.trim());
      const updatedRoles = await fetchRoleMaster();
      setRoleMaster(updatedRoles);
      if (pendingTemplateRoleId) {
        setTForm(prev => ({ ...prev, RoleId: newRole.RoleId }));
        setTModal(true);
      }
      setRoleCreationModal(false);
      setNewRoleName("");
      setPendingTemplateRoleId(false);
      toast.success("Role created successfully!");
    } catch {
      toast.error("Failed to create role.");
    }
  };

  // Stats
  const activeCount = templates.filter(t => t.Status === "Active").length;
  const inactiveCount = templates.length - activeCount;

  if (loading) {
    return <div style={{ padding: "2rem", textAlign: "center" }}>Loading data...</div>;
  }

  return (
    <div style={s.app}>
      <div style={s.inner}>

        {/* Header */}
        <div style={{ ...s.flexBetween(16), marginBottom: "1.75rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <div style={s.waIcon}><IMsg /></div>
              <h1 style={s.pageTitle}>WhatsApp Template Config</h1>
            </div>
            <p style={{ ...s.pageSub, marginTop: 4 }}>Manage automated message schedules and role assignments</p>
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button style={s.btn("blue")} onClick={openAddAssignment}><IUsers /> Assign</button>
            <button style={s.btn("green")} onClick={openAddTemplate}><IPlus /> Add configuration</button>
          </div>
        </div>

        {/* Stats */}
        <div style={{ ...s.grid(4, 12), marginBottom: "1.5rem" }}>
          {[
            { label: "Templates", num: templates.length, hint: "total", accent: "#94a3b8", color: T.text },
            { label: "Active", num: activeCount, hint: "sending", accent: T.green, color: T.green },
            { label: "Inactive", num: inactiveCount, hint: "paused", accent: T.red, color: T.red },
          ].map(({ label, num, hint, accent, color }) => (
            <div key={label} style={s.stat(accent)}>
              <div style={s.statLbl}>{label}</div>
              <div style={s.statNum(color)}>{num}</div>
              <div style={s.statHint}>{hint}</div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={s.tabs}>
          <button style={s.tab(tab === "templates")} onClick={() => setTab("templates")}><IMsg2 /> Templates</button>
          <button style={s.tab(tab === "roles")} onClick={() => setTab("roles")}><IUsers /> Assign</button>
        </div>

        {/* ── Templates Tab ── */}
        {tab === "templates" && (
          <div style={s.card}>
            <div style={s.filterBar}>
              <div style={s.searchWrap}>
                <span style={s.searchIcon}><ISearch /></span>
                <input
                  style={s.searchInput}
                  type="text"
                  placeholder="Search template, role, remarks..."
                  value={tSearch}
                  onChange={e => setTSearch(e.target.value)}
                />
              </div>
              <select
                style={s.filterSelect}
                value={tRoleFilter}
                onChange={e => setTRoleFilter(e.target.value)}
              >
                <option value="">All roles</option>
                {roleMaster.map(r => (
                  <option key={r.RoleId} value={r.RoleId}>{r.RoleName}</option>
                ))}
              </select>
              <span style={s.filterCount}>{filteredTemplates.length} of {templates.length}</span>
            </div>

            <div style={s.tableWrap}>
              <table style={s.table}>
                <thead>
                  <tr>
                    {["#", "Template", "Role", "Send time", "Status", "Remarks", "Created", ""].map((h, i) => (
                      <th key={i} style={{ ...s.th, textAlign: i === 7 ? "right" : "left" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredTemplates.length === 0 ? (
                    <tr><td colSpan={8} style={s.td}><div style={s.empty}>No templates found.</div></td></tr>
                  ) : filteredTemplates.map(t => (
                    <tr key={t.Id}>
                      <td style={{ ...s.td, color: T.text3 }}>{t.Id}</td>
                      <td style={s.td}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <span style={s.waDot} />
                          <span style={s.mono}>{t.TemplateName}</span>
                        </div>
                      </td>
                      <td style={s.td}><span style={s.roleChip}>{t.RoleName}</span></td>
                      {/* ✅ Display 12‑hour format */}
                      <td style={s.td}>
                        <span style={{ display: "flex", alignItems: "center", gap: 5, color: T.text2 }}>
                          <IClock />
                          {t.SendingTime?.replace(":00 ", " ")}
                        </span>
                      </td>
                      <td style={s.td}>
                        <button style={s.statusBtn(t.Status === "Active")} onClick={() => toggleTemplateStatus(t.Id, t.Status)}>
                          <span style={s.sDot(t.Status === "Active")} />{t.Status}
                        </button>
                      </td>
                      <td style={{ ...s.td, color: T.text3, maxWidth: 140, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                        {t.Remarks || "—"}
                      </td>
                      <td style={{ ...s.td, color: T.text3, whiteSpace: "nowrap" }}>
                        {t.CreatedBy}<br /><span style={{ fontSize: 11 }}>{t.CreatedDate?.slice(0, 10)}</span>
                      </td>
                      <td style={s.td}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button style={s.icoBtn()} onClick={() => openEditTemplate(t)}><IEdit /></button>
                          <button style={s.icoBtn()} onClick={() => deleteTemplateHandler(t.Id)}><ITrash /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ── Assignments Tab (unchanged) ── */}
        {tab === "roles" && (
          <div style={s.card}>
            <div style={s.filterBar}>
              <div style={s.searchWrap}>
                <span style={s.searchIcon}><ISearch /></span>
                <input
                  style={s.searchInput}
                  type="text"
                  placeholder="Search employee ID, phone, role..."
                  value={aSearch}
                  onChange={e => setASearch(e.target.value)}
                />
              </div>
              <select
                style={s.filterSelect}
                value={aRoleFilter}
                onChange={e => setARoleFilter(e.target.value)}
              >
                <option value="">All roles</option>
                {roleMaster.map(r => (
                  <option key={r.RoleId} value={r.RoleId}>{r.RoleName}</option>
                ))}
              </select>
              <span style={s.filterCount}>{filteredAssignments.length} of {assignments.length}</span>
            </div>

            <div style={s.tableWrap}>
              <table style={s.table}>
                <thead>
                  <tr>
                    {["#", "Employee ID", "Role", "Phone", "Status", "Created date", ""].map((h, i) => (
                      <th key={i} style={{ ...s.th, textAlign: i === 6 ? "right" : "left" }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredAssignments.length === 0 ? (
                    <tr><td colSpan={7} style={s.td}><div style={s.empty}>No assignments found.</div></td></tr>
                  ) : filteredAssignments.map(a => (
                    <tr key={a.Id}>
                      <td style={{ ...s.td, color: T.text3 }}>{a.Id}</td>
                      <td style={s.td}><span style={s.roleChip}>{a.EmployeeId}</span></td>
                      <td style={s.td}>{a.RoleName}</td>
                      <td style={s.td}>
                        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><IPhone />{a.PhoneNo}</span>
                      </td>
                      <td style={s.td}>
                        <button style={s.statusBtn(a.Status === "Active")} onClick={() => toggleAssignmentStatus(a.Id, a.Status)}>
                          <span style={s.sDot(a.Status === "Active")} />{a.Status}
                        </button>
                      </td>
                      <td style={{ ...s.td, color: T.text3 }}>{a.CreatedDate?.slice(0, 10)}</td>
                      <td style={s.td}>
                        <div style={{ display: "flex", gap: 6, justifyContent: "flex-end" }}>
                          <button style={s.icoBtn()} onClick={() => openEditAssignment(a)}><IEdit /></button>
                          <button style={s.icoBtn()} onClick={() => deleteAssignmentHandler(a.Id)}><ITrash /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {tModal && (
        <TemplateModal
          editId={tEditId}
          form={tForm}
          setForm={setTForm}
          roleMaster={roleMaster}
          onClose={() => { setTModal(false); setTEditId(null); }}
          onSave={saveTemplate}
          onOpenAddRole={openAddRoleFromTemplate}
        />
      )}

      {aModal && (
        <AssignmentModal
          editAssignment={aEditAssignment}
          form={aForm}
          setForm={setAForm}
          roleMaster={roleMaster}
          onClose={() => { setAModal(false); setAEditAssignment(null); }}
          onSave={saveAssignment}
        />
      )}

      {roleCreationModal && (
        <div style={s.overlay} onClick={() => setRoleCreationModal(false)}>
          <div style={s.modal(false)} onClick={e => e.stopPropagation()}>
            <div style={s.mHdr}>
              <span style={s.mTitle}>Create new role</span>
              <button style={s.mClose} onClick={() => setRoleCreationModal(false)}><IX /></button>
            </div>
            <div style={s.mBody}>
              <label style={s.fl}>Role name</label>
              <input style={s.fc} type="text" value={newRoleName}
                onChange={e => setNewRoleName(e.target.value)} placeholder="e.g. Manager" />
            </div>
            <div style={s.mFtr}>
              <button style={s.btn("ghost")} onClick={() => setRoleCreationModal(false)}>Cancel</button>
              <button style={s.btn("blue")} onClick={saveNewRole}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}