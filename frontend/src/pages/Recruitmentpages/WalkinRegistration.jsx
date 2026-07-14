//  WalkinRegistration;

import React, { useState, useEffect, useRef, useCallback } from "react";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

const getApiClient = () =>
  axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL });

const NOTICE = ["Immediate", "15 Days", "30 Days"];
const STATUS_OPTIONS = ["Non Selected", "Selected", "Waiting List", "Selected - Appointed"];
const PREFERRED_LOCATIONS = [
  "Nagercoil", "Tenkasi", "Thoothukudi", "Marathandam",
  "Thiruvananthapuram", "ThiruvelVeli",
];

const todayStr = () => new Date().toISOString().slice(0, 10);
const nowTimeStr = () => new Date().toTimeString().slice(0, 5);

const EMPTY_FORM = {
  InterviewDate: todayStr(),
  InterviewTime: nowTimeStr(),
  referredBy: "",
  interviewBy: "",
  candidateName: "",
  phoneNo: "",
  emailId: "",
  gender: "",
  pincode: "",
  city: "",
  district: "",
  state: "",
  currentLocation: "",
  preferredJobLocation: "",
  division: "",
  designation: "",
  department: "",
  totalYearsOfExperience: "",
  relevantYearsOfExperience: "",
  currentCompany: "",
  noticePeriod: "",
  currentSalary: "",
  expectedSalary: "",
  status: "",
  resume: null,
};

const numberToWords = (num) => {
  if (num === "" || num === null || num === undefined) return "";
  const n = Number(num);
  if (isNaN(n) || n === 0) return n === 0 ? "Zero" : "";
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

/* ─── Searchable Select with Clear Button ─── */
const SearchableSelect = ({ options, value, onChange, placeholder = "Search or select…", disabled }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const wrapRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const filtered = options.filter(o => o.toLowerCase().includes(query.toLowerCase()));

  const handleClear = (e) => {
    e.stopPropagation();
    onChange(null);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <div
        onClick={() => { if (!disabled) { setOpen(o => !o); setTimeout(() => inputRef.current?.focus(), 50); } }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 38, padding: "0 10px",
          background: disabled ? "#f8fafc" : "#fff",
          border: "1.5px solid", borderColor: open ? "#2563EB" : "#e2e8f0",
          borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 13, color: value ? "#0f172a" : "#94a3b8",
          boxShadow: open ? "0 0 0 3px rgba(37,99,235,0.08)" : "none",
          transition: "all .15s",
        }}
      >
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {value || placeholder}
        </span>
        {value && !disabled && (
          <span
            onClick={handleClear}
            style={{
              cursor: "pointer",
              marginRight: 6,
              display: "flex",
              alignItems: "center",
              color: "#94a3b8",
              fontSize: 14,
              fontWeight: "bold",
              padding: "0 3px",
            }}
            title="Clear selection"
          >
            ✕
          </span>
        )}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"
          style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>

      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 300,
          background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 10,
          boxShadow: "0 8px 24px rgba(0,0,0,0.10)", overflow: "hidden",
        }}>
          <div style={{ padding: "6px 8px", borderBottom: "1px solid #f1f5f9" }}>
            <input ref={inputRef} value={query} onChange={e => setQuery(e.target.value)}
              placeholder="Type to search…"
              style={{ width: "100%", border: "none", outline: "none", fontSize: 13, padding: "4px 6px", background: "#f8fafc", borderRadius: 6, color: "#0f172a" }}
            />
          </div>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            {filtered.length === 0
              ? <div style={{ padding: "10px 14px", fontSize: 12, color: "#94a3b8", textAlign: "center" }}>No results</div>
              : filtered.map((o, i) => (
                <div key={i}
                  onMouseDown={e => { e.preventDefault(); onChange(o); setOpen(false); setQuery(""); }}
                  style={{
                    padding: "9px 14px", fontSize: 13, cursor: "pointer",
                    background: value === o ? "#f0fdf4" : "transparent",
                    color: value === o ? "#0f766e" : "#0f172a",
                    fontWeight: value === o ? 600 : 400,
                    borderLeft: value === o ? "3px solid #0f766e" : "3px solid transparent",
                  }}
                  onMouseEnter={e => { if (value !== o) e.target.style.background = "#f8fafc"; }}
                  onMouseLeave={e => { if (value !== o) e.target.style.background = "transparent"; }}
                >{o}</div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Custom Select (no search, dropdown only) ─── */
const CustomSelect = ({ options = [], value, onChange, placeholder = "Select option", disabled }) => {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <div
        onClick={() => { if (!disabled) setOpen(o => !o); }}
        style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          height: 38, padding: "0 10px", background: disabled ? "#f8fafc" : "#fff",
          border: "1.5px solid", borderColor: open ? "#2563EB" : "#e2e8f0",
          borderRadius: 8, cursor: disabled ? "not-allowed" : "pointer",
          fontSize: 13, color: value ? "#0f172a" : "#94a3b8",
          boxShadow: open ? "0 0 0 3px rgba(37,99,235,0.08)" : "none",
          transition: "all .15s",
        }}
      >
        <span style={{ flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {value || placeholder}
        </span>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2"
          style={{ flexShrink: 0, transform: open ? "rotate(180deg)" : "none", transition: "transform .15s" }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </div>
      {open && (
        <div style={{
          position: "absolute", top: "calc(100% + 4px)", left: 0, right: 0, zIndex: 300,
          background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 10,
          boxShadow: "0 8px 24px rgba(0,0,0,0.10)", overflow: "hidden",
        }}>
          <div style={{ maxHeight: 180, overflowY: "auto" }}>
            {options.length === 0
              ? <div style={{ padding: "10px 14px", fontSize: 12, color: "#94a3b8", textAlign: "center" }}>No results</div>
              : options.map((o, i) => (
                <div key={i}
                  onMouseDown={e => { e.preventDefault(); onChange(o); setOpen(false); }}
                  style={{
                    padding: "9px 14px", fontSize: 13, cursor: "pointer",
                    background: value === o ? "#eff6ff" : "transparent",
                    color: value === o ? "#2563EB" : "#0f172a",
                    fontWeight: value === o ? 600 : 400,
                    borderLeft: value === o ? "3px solid #2563EB" : "3px solid transparent",
                  }}
                  onMouseEnter={e => { if (value !== o) e.target.style.background = "#f8fafc"; }}
                  onMouseLeave={e => { if (value !== o) e.target.style.background = "transparent"; }}
                >{o}</div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
};

/* ─── Primitives ─── */
const Label = ({ children, required }) => (
  <label style={{ display: "block", fontSize: 11, fontWeight: 600, color: "#64748b", letterSpacing: "0.5px", textTransform: "uppercase", marginBottom: 5 }}>
    {children}{required && <span style={{ color: "#ef4444", marginLeft: 2 }}>*</span>}
  </label>
);

const TextInput = ({ icon, ...props }) => {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ position: "relative" }}>
      {icon && <span style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", fontSize: 13, pointerEvents: "none", zIndex: 1, color: "#94a3b8" }}>{icon}</span>}
      <input {...props}
        onFocus={e => { setFocused(true); props.onFocus?.(e); }}
        onBlur={e => { setFocused(false); props.onBlur?.(e); }}
        style={{
          width: "100%", height: 38, padding: icon ? "0 10px 0 32px" : "0 10px",
          background: props.readOnly ? "#f8fafc" : "#fff",
          border: "1.5px solid", borderColor: focused ? "#2563EB" : "#e2e8f0",
          borderRadius: 8, fontSize: 13, color: props.readOnly ? "#64748b" : "#0f172a",
          outline: "none", fontFamily: "inherit", boxSizing: "border-box",
          boxShadow: focused ? "0 0 0 3px rgba(37,99,235,0.08)" : "none",
          cursor: props.readOnly ? "default" : "text",
          transition: "all .15s", ...props.style,
        }}
      />
    </div>
  );
};

const FieldGroup = ({ label, required, children, span }) => (
  <div style={span ? { gridColumn: `span ${span}` } : {}}>
    <Label required={required}>{label}</Label>
    {children}
  </div>
);

const Spinner = ({ size = 14, color = "#fff" }) => (
  <span style={{ width: size, height: size, border: `2px solid rgba(255,255,255,.25)`, borderTopColor: color, borderRadius: "50%", animation: "hrSpin .7s linear infinite", display: "inline-block", flexShrink: 0 }} />
);

/* ─── Section ─── */
const SectionHeader = ({ icon, title, subtitle }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14, paddingBottom: 10, borderBottom: "1.5px solid #f1f5f9" }}>
    <div style={{ width: 32, height: 32, borderRadius: 9, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15, flexShrink: 0 }}>{icon}</div>
    <div>
      <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{title}</div>
      {subtitle && <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>{subtitle}</div>}
    </div>
  </div>
);

const Section = ({ icon, title, subtitle, children }) => (
  <div style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 14, padding: "18px 20px", boxShadow: "0 1px 4px rgba(0,0,0,0.03)" }}>
    <SectionHeader icon={icon} title={title} subtitle={subtitle} />
    {children}
  </div>
);

/* ─── Toasts ─── */
const useToasts = () => {
  const [toasts, setToasts] = useState([]);
  const push = useCallback((msg, type = "success") => {
    const id = Date.now();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3500);
  }, []);
  return { toasts, push };
};

const ToastList = ({ toasts }) => {
  const styles = {
    success: { bg: "#f0fdf4", border: "#bbf7d0", icon: "✓", iconColor: "#16a34a" },
    warning: { bg: "#fffbeb", border: "#fde68a", icon: "!", iconColor: "#d97706" },
    error: { bg: "#fef2f2", border: "#fecaca", icon: "✕", iconColor: "#dc2626" },
  };
  return (
    <div style={{ position: "fixed", bottom: 24, right: 24, zIndex: 9999, display: "flex", flexDirection: "column", gap: 8, pointerEvents: "none" }}>
      {toasts.map(t => {
        const s = styles[t.type] || styles.success;
        return (
          <div key={t.id} style={{ background: s.bg, border: `1px solid ${s.border}`, borderRadius: 10, padding: "10px 14px", fontSize: 13, display: "flex", alignItems: "center", gap: 10, boxShadow: "0 4px 20px rgba(0,0,0,0.08)", animation: "hrSlideIn .25s ease", pointerEvents: "auto", maxWidth: 320 }}>
            <span style={{ width: 20, height: 20, borderRadius: "50%", background: s.iconColor, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, flexShrink: 0 }}>{s.icon}</span>
            <span style={{ color: "#0f172a", fontWeight: 500 }}>{t.msg}</span>
          </div>
        );
      })}
    </div>
  );
};

/* ─── Campaign Selector ─── */
const CampaignSelector = ({ campaigns, campaignsLoading, activeCampaign, onCampaignChange }) => {
  const isDirectWalkin = activeCampaign === null;

  return (
    <div style={{ padding: "12px 20px", background: "#f8fafc", borderBottom: "1px solid #f1f5f9" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flex: 1, minWidth: 0 }}>
          <span style={{ fontSize: 11, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.5px", flexShrink: 0 }}>
            Campaign
          </span>
          {campaignsLoading ? (
            <span style={{ fontSize: 12, color: "#94a3b8" }}>Loading…</span>
          ) : (
            <div style={{ flex: 1, maxWidth: 320 }}>
              <SearchableSelect
                options={campaigns.map(c => c.name)}
                value={activeCampaign ? activeCampaign.name : ""}
                onChange={(selectedName) => {
                  if (!selectedName) {
                    onCampaignChange(null);
                  } else {
                    const found = campaigns.find(c => c.name === selectedName);
                    if (found) onCampaignChange(found);
                  }
                }}
                placeholder="— Select campaign —"
                disabled={false}
              />
            </div>
          )}
        </div>
        <div style={{ width: 1, height: 28, background: "#e2e8f0", flexShrink: 0 }} />
        <label
          onClick={() => onCampaignChange(null)}
          style={{
            display: "flex", alignItems: "center", gap: 7,
            padding: "6px 14px", borderRadius: 20, cursor: "pointer",
            border: "1.5px solid",
            borderColor: isDirectWalkin ? "#2563EB" : "#e2e8f0",
            background: isDirectWalkin ? "#eff6ff" : "#fff",
            transition: "all .15s", userSelect: "none", flexShrink: 0,
          }}
        >
          <span style={{
            width: 14, height: 14, borderRadius: "50%", flexShrink: 0,
            border: `2px solid ${isDirectWalkin ? "#2563EB" : "#cbd5e1"}`,
            background: isDirectWalkin ? "#2563EB" : "#fff",
            display: "flex", alignItems: "center", justifyContent: "center",
            transition: "all .15s",
          }}>
            {isDirectWalkin && (
              <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#fff" }} />
            )}
          </span>
          <span style={{ fontSize: 12, fontWeight: 600, color: isDirectWalkin ? "#1d4ed8" : "#475569" }}>
            Direct Walk-in
          </span>
        </label>
      </div>
      <div style={{ marginTop: 7, fontSize: 11, display: "flex", alignItems: "center", gap: 5 }}>
        <span style={{ width: 6, height: 6, borderRadius: "50%", background: isDirectWalkin ? "#f59e0b" : "#22c55e", flexShrink: 0 }} />
        {isDirectWalkin
          ? <span style={{ color: "#92400e", fontWeight: 600 }}>Direct Walk-in — source saved as "Direct Walk-in"</span>
          : <span style={{ color: "#14532d", fontWeight: 600 }}>Campaign: {activeCampaign.name} — source from campaign token</span>
        }
      </div>
    </div>
  );
};

/* ─── QR Section ─── */
const QRSection = ({ campaign }) => {
  const url = campaign ? `${window.location.origin}/register/${campaign.id}` : "";
  const [copied, setCopied] = useState(false);
  const copy = () => { navigator.clipboard?.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2500); };
  const downloadQR = () => {
    const svg = document.getElementById("hr-qr-svg");
    if (!svg) return;
    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], { type: "image/svg+xml" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = `qr-${campaign?.name || "walkin"}.svg`; a.click();
  };

  if (!campaign) return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "60px 20px", gap: 12 }}>
      <div style={{ width: 56, height: 56, background: "#f1f5f9", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>📱</div>
      <p style={{ fontSize: 14, fontWeight: 600, color: "#0f172a", margin: 0 }}>No campaign selected</p>
      <p style={{ fontSize: 13, color: "#94a3b8", margin: 0, textAlign: "center" }}>Select a campaign to generate the registration link and QR code.</p>
    </div>
  );

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 4, alignItems: "center", marginBottom: 20 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e" }} />
        <span style={{ fontSize: 12, fontWeight: 600, color: "#16a34a" }}>Active Campaign</span>
        <span style={{ fontSize: 12, color: "#64748b", marginLeft: 4 }}>— {campaign.name}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <div style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 14, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "#64748b", letterSpacing: "0.5px", textTransform: "uppercase", margin: 0 }}>QR Code</p>
          <div style={{ background: "#fff", padding: 12, borderRadius: 10, border: "1px solid #f1f5f9" }}>
            <svg id="hr-qr-svg" width="160" height="160" viewBox="0 0 21 21" shapeRendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
              {[0, 1, 2, 3, 4, 5, 6].flatMap(r => [0, 1, 2, 3, 4, 5, 6].map(c => ((r === 0 || r === 6 || c === 0 || c === 6) || (r >= 2 && r <= 4 && c >= 2 && c <= 4)) ? <rect key={`tl-${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1e3a5f" /> : null))}
              {[0, 1, 2, 3, 4, 5, 6].flatMap(r => [14, 15, 16, 17, 18, 19, 20].map(c => ((r === 0 || r === 6 || c === 14 || c === 20) || (r >= 2 && r <= 4 && c >= 16 && c <= 18)) ? <rect key={`tr-${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1e3a5f" /> : null))}
              {[14, 15, 16, 17, 18, 19, 20].flatMap(r => [0, 1, 2, 3, 4, 5, 6].map(c => ((r === 14 || r === 20 || c === 0 || c === 6) || (r >= 16 && r <= 18 && c >= 2 && c <= 4)) ? <rect key={`bl-${r}-${c}`} x={c} y={r} width={1} height={1} fill="#1e3a5f" /> : null))}
              {[8, 9, 10, 11, 12, 8, 9, 10, 12, 8, 10, 11, 12].map((r, i) => { const c = [8, 8, 8, 8, 8, 10, 10, 10, 10, 12, 12, 12, 12][i]; return <rect key={`d-${i}`} x={c} y={r} width={1} height={1} fill="#1e3a5f" />; })}
              {[8, 10, 12, 14, 16, 18, 20].map(x => <rect key={`ht-${x}`} x={x} y={6} width={1} height={1} fill="#1e3a5f" />)}
              {[8, 10, 12, 14, 16, 18, 20].map(y => <rect key={`vt-${y}`} x={6} y={y} width={1} height={1} fill="#1e3a5f" />)}
            </svg>
          </div>
          <button onClick={downloadQR} style={{ height: 32, padding: "0 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", background: "#f8fafc", color: "#475569", fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6, fontFamily: "inherit" }}>
            ⬇ Download QR
          </button>
        </div>
        <div style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 14, padding: 20, display: "flex", flexDirection: "column", gap: 12 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: "#64748b", letterSpacing: "0.5px", textTransform: "uppercase", margin: 0 }}>Registration Link</p>
          <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, padding: "10px 12px", fontSize: 12, color: "#2563EB", wordBreak: "break-all", lineHeight: 1.5, flex: 1 }}>{url}</div>
          <button onClick={copy} style={{ height: 36, borderRadius: 8, border: "none", background: copied ? "#16a34a" : "#2563EB", color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "background .2s", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            {copied ? "✓ Link Copied!" : "📋 Copy Link"}
          </button>
          <div style={{ fontSize: 11, color: "#94a3b8", lineHeight: 1.5, padding: "8px 10px", background: "#f0fdf4", borderRadius: 8, border: "1px solid #bbf7d0" }}>
            🔒 This link never expires. Candidates can self-register from any device.
          </div>
        </div>
      </div>
      <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "12px 16px" }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: "#1d4ed8", margin: "0 0 6px" }}>How to use</p>
        <ul style={{ margin: 0, padding: "0 0 0 16px", fontSize: 12, color: "#3730a3", lineHeight: 2 }}>
          <li>Share the link via WhatsApp, Email, or SMS</li>
          <li>Candidates fill in their own details digitally</li>
          <li>Display QR code at venue for on-spot scanning</li>
          <li>All entries appear instantly in the candidates list</li>
        </ul>
      </div>
    </div>
  );
};

/* ─── ManualForm ─── */
const ManualForm = ({
  form, setForm,
  campaigns, campaignsLoading,
  activeCampaign, onCampaignChange,
  onSave, saving, onReset,
  designations, designationsLoading,
  divisions, departments,
  interviewLevels,
  interviewLocations,
  nextRound,
  setNextRound,
}) => {
  const api = getApiClient();
  const resumeRef = useRef(null);

  const [pinSuggestions, setPinSuggestions] = useState([]);
  const [showPinDrop, setShowPinDrop] = useState(false);
  const [cityOptions, setCityOptions] = useState([]);
  const [cityMapping, setCityMapping] = useState({});
  const [pinLoading, setPinLoading] = useState(false);
  const pinWrapRef = useRef(null);

  useEffect(() => {
    const close = (e) => { if (pinWrapRef.current && !pinWrapRef.current.contains(e.target)) setShowPinDrop(false); };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const set = (name, value) => setForm(p => ({ ...p, [name]: value }));

  const handlePincodeInput = async (e) => {
    const v = e.target.value.replace(/\D/g, "").slice(0, 6);
    set("pincode", v);
    set("city", "");
    set("district", "");
    set("state", "");
    setCityOptions([]);
    if (v.length < 2) {
      setPinSuggestions([]);
      setShowPinDrop(false);
      return;
    }
    try {
      const res = await api.get(`/enrollment/pincodes?search=${v}`);
      const sug = res?.data?.content || [];
      if (Array.isArray(sug) && sug.length) {
        setPinSuggestions(sug);
        setShowPinDrop(true);
      } else {
        setPinSuggestions([]);
        setShowPinDrop(false);
      }
    } catch {
      setPinSuggestions([]);
    }
  };

  const loadPincodeDetails = async (pincode) => {
    try {
      setPinLoading(true);
      const res = await api.get(`/enrollment/get-pincode/${pincode}`);
      const locs = res?.data?.content || [];
      if (!Array.isArray(locs) || !locs.length) return;
      const map = {};
      const cities = locs.map(l => {
        map[l.City] = { district: l.DISTRICT, state: l.State };
        return l.City;
      });
      setCityOptions(cities);
      setCityMapping(map);
      const firstCity = cities[0];
      set("city", firstCity);
      set("district", map[firstCity].district);
      set("state", map[firstCity].state);
    } catch (err) {
      console.error("Pincode details error:", err);
    } finally {
      setPinLoading(false);
    }
  };

  const selectPincode = (pin) => {
    setPinSuggestions([]);
    setShowPinDrop(false);
    set("pincode", pin);
    set("city", "");
    set("district", "");
    set("state", "");
    loadPincodeDetails(pin);
  };

  const handlePincodeKeyPress = (e) => {
    if (e.key === "Enter" && form.pincode.length === 6) {
      e.preventDefault();
      loadPincodeDetails(form.pincode);
      setShowPinDrop(false);
    }
  };

  const handleCitySelect = (city) => {
    if (!city || !cityMapping[city]) return;
    set("city", city); set("district", cityMapping[city].district); set("state", cityMapping[city].state);
  };

  const handleResume = (e) => set("resume", e.target.files?.[0] || null);
  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    const allowed = ["application/pdf", "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"];
    if (f && allowed.includes(f.type)) set("resume", f);
  };

  const G2 = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 };
  const G3 = { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 };
  const G4 = { display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 14 };

  return (
    <div>
      <CampaignSelector
        campaigns={campaigns}
        campaignsLoading={campaignsLoading}
        activeCampaign={activeCampaign}
        onCampaignChange={onCampaignChange}
      />

      <div style={{ padding: "20px", display: "flex", flexDirection: "column", gap: 16 }}>

        {/* Section 1: Interview Details */}
        <Section icon="📅" title="Interview Details" subtitle="When & who conducted the interview">
          <div style={G2}>
            <FieldGroup label="Interview Date" required>
              <TextInput type="date" value={form.InterviewDate} onChange={e => set("InterviewDate", e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Interview Time" required>
              <TextInput type="time" value={form.InterviewTime} onChange={e => set("InterviewTime", e.target.value)} />
            </FieldGroup>
          </div>
          <div style={{ ...G2, marginTop: 14 }}>
            <FieldGroup label="Referred By">
              <TextInput placeholder="Name / Source / Portal" value={form.referredBy} onChange={e => set("referredBy", e.target.value)} />
            </FieldGroup>
            <FieldGroup label="Interviewed By">
              <TextInput placeholder="Interviewer name" value={form.interviewBy} onChange={e => set("interviewBy", e.target.value)} />
            </FieldGroup>
          </div>
        </Section>

        {/* Section 2: Personal Info */}
        <Section icon="👤" title="Personal Information" subtitle="Candidate's basic details">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <FieldGroup label="Full Name" required>
              <TextInput icon="👤" placeholder="e.g. name" value={form.candidateName} onChange={e => set("candidateName", e.target.value)} />
            </FieldGroup>
            <div style={G3}>
              <FieldGroup label="Phone Number" required>
                <TextInput icon="📞" placeholder="10-digit mobile" maxLength={10} value={form.phoneNo} onChange={e => set("phoneNo", e.target.value.replace(/\D/g, "").slice(0, 10))} />
              </FieldGroup>
              <FieldGroup label="Email Address">
                <TextInput icon="✉️" type="email" placeholder="candidate@email.com" value={form.emailId} onChange={e => set("emailId", e.target.value)} />
              </FieldGroup>
              <FieldGroup label="Gender">
                <CustomSelect
                  options={["Male", "Female", "Other"]}
                  value={form.gender}
                  onChange={(selected) => set("gender", selected)}
                  placeholder="Select gender"
                />
              </FieldGroup>
            </div>
          </div>
        </Section>

        {/* Section 3: Location */}
        <Section icon="📍" title="Location" subtitle="Address & preferred posting location">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <FieldGroup label="Pincode">
              <div ref={pinWrapRef} style={{ position: "relative" }}>
                <div style={{ display: "flex", gap: 8 }}>
                  <div style={{ flex: 1 }}>
                    <TextInput
                      icon="📍"
                      placeholder="6-digit pincode"
                      maxLength={6}
                      value={form.pincode}
                      onChange={handlePincodeInput}
                      onKeyPress={handlePincodeKeyPress}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (form.pincode.length === 6) {
                        loadPincodeDetails(form.pincode);
                        setShowPinDrop(false);
                      }
                    }}
                    disabled={pinLoading}
                    style={{
                      width: 38, height: 38, borderRadius: 8,
                      border: "1.5px solid #e2e8f0",
                      background: pinLoading ? "#e2e8f0" : "#2563EB",
                      color: "#fff",
                      cursor: pinLoading ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {pinLoading ? <Spinner size={12} /> : (
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5">
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      </svg>
                    )}
                  </button>
                </div>
                {showPinDrop && pinSuggestions.length > 0 && (
                  <div style={{
                    position: "absolute",
                    top: "calc(100% + 4px)",
                    left: 0,
                    right: 46,
                    background: "#fff",
                    border: "1.5px solid #e2e8f0",
                    borderRadius: 10,
                    zIndex: 200,
                    maxHeight: 160,
                    overflowY: "auto",
                    boxShadow: "0 8px 24px rgba(0,0,0,.1)",
                  }}>
                    {pinSuggestions.map((p, i) => (
                      <div
                        key={i}
                        onMouseDown={e => { e.preventDefault(); selectPincode(p); }}
                        style={{
                          padding: "9px 14px",
                          fontSize: 12,
                          cursor: "pointer",
                          borderBottom: i < pinSuggestions.length - 1 ? "1px solid #f1f5f9" : "none",
                          color: "#0f172a",
                          transition: "background 0.1s",
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                        onMouseLeave={e => e.currentTarget.style.background = "transparent"}
                      >
                        📍 {p}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </FieldGroup>

            <div style={G3}>
              <FieldGroup label="City" required>
                {cityOptions.length > 1
                  ? <CustomSelect options={cityOptions} value={form.city} onChange={(selected) => handleCitySelect(selected)} placeholder="Select city" />
                  : <TextInput readOnly value={form.city} placeholder="Auto-filled" />}
              </FieldGroup>
              <FieldGroup label="District">
                <TextInput readOnly value={form.district} placeholder="Auto-filled" />
              </FieldGroup>
              <FieldGroup label="State">
                <TextInput readOnly value={form.state} placeholder="Auto-filled" />
              </FieldGroup>
            </div>

            <FieldGroup label="Current Address">
              <TextInput placeholder="Door no, Street (optional)" value={form.currentLocation} onChange={e => set("currentLocation", e.target.value)} />
            </FieldGroup>
          </div>
        </Section>

        {/* Section 4: Role & Experience */}
        <Section icon="💼" title="Role & Experience" subtitle="Job role, company, and experience details">
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={G4}>
              <FieldGroup label="Division">
                <SearchableSelect options={divisions} value={form.division} onChange={v => { set("division", v); set("designation", ""); }} placeholder="Select division…" />
              </FieldGroup>
              <FieldGroup label="Designation" required>
                <SearchableSelect options={designations} value={form.designation} onChange={v => set("designation", v)}
                  placeholder={designationsLoading ? "Loading…" : form.division ? "Select designation…" : "Select division first"}
                  disabled={!form.division || designationsLoading} />
              </FieldGroup>
              <FieldGroup label="Department">
                <SearchableSelect options={departments} value={form.department} onChange={v => set("department", v)} placeholder="Select department…" />
              </FieldGroup>
               <FieldGroup label="Preferred Job Location" required>
                <SearchableSelect options={PREFERRED_LOCATIONS} value={form.preferredJobLocation} onChange={v => set("preferredJobLocation", v)} placeholder="Search…" />
              </FieldGroup>
            </div>

            <div style={G4}>
              <FieldGroup label="Total Exp (yrs)">
                <TextInput type="number" min={0} max={50} placeholder="0" value={form.totalYearsOfExperience} onChange={e => set("totalYearsOfExperience", e.target.value)} />
              </FieldGroup>
              <FieldGroup label="Relevant Exp (yrs)">
                <TextInput type="number" min={0} max={50} placeholder="0" value={form.relevantYearsOfExperience} onChange={e => set("relevantYearsOfExperience", e.target.value)} />
              </FieldGroup>
              <FieldGroup label="Current Company">
                <TextInput placeholder="Optional" value={form.currentCompany} onChange={e => set("currentCompany", e.target.value)} />
              </FieldGroup>
              <FieldGroup label="Notice Period">
                <CustomSelect
                  options={NOTICE}
                  value={form.noticePeriod}
                  onChange={(selected) => set("noticePeriod", selected)}
                  placeholder="Select"
                />
              </FieldGroup>
            </div>

            <FieldGroup label="Interview Status" required>
              <div style={{ width: "100%", maxWidth: 300 }}>
                <CustomSelect
                  options={STATUS_OPTIONS}
                  value={form.status}
                  onChange={(selected) => set("status", selected)}
                  placeholder="Select Status"
                />
              </div>
            </FieldGroup>

            {/* Next Round Scheduling (only when status = "Selected") */}
            {form.status === "Selected" && (
              <div style={{ marginTop: 16, borderTop: "1px dashed #e2e8f0", paddingTop: 16 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: "#0f172a", marginBottom: 12 }}>
                  ➕ Schedule Next Round (Optional)
                </div>
                <div style={G3}>
                  <FieldGroup label="Next Interview Level">
                    <SearchableSelect
                      options={interviewLevels.map(l => l.name)}
                      value={nextRound.levelName}
                      onChange={(selectedName) => {
                        const level = interviewLevels.find(l => l.name === selectedName);
                        setNextRound(prev => ({ ...prev, levelId: level?.id || "", levelName: selectedName || "" }));
                      }}
                      placeholder="Select round"
                    />
                  </FieldGroup>
                  <FieldGroup label="Next Interview Date">
                    <TextInput type="date" value={nextRound.date} onChange={e => setNextRound(prev => ({ ...prev, date: e.target.value }))} />
                  </FieldGroup>
                  <FieldGroup label="Next Interview Time">
                    <TextInput type="time" value={nextRound.time} onChange={e => setNextRound(prev => ({ ...prev, time: e.target.value }))} />
                  </FieldGroup>
                </div>
                <div style={{ width: "100%", marginTop: 8 }}>
                  <FieldGroup label="Next Interview Place">
                    <SearchableSelect
                      options={interviewLocations.map(l => l.name)}
                      value={nextRound.locationName}
                      onChange={(selectedName) => {
                        const loc = interviewLocations.find(l => l.name === selectedName);
                        setNextRound(prev => ({ ...prev, locationName: selectedName || "", locationLink: loc?.link || "" }));
                      }}
                      placeholder="Select location"
                    />
                  </FieldGroup>
                </div>
              </div>
            )}
          </div>
        </Section>

        {/* Section 5: Salary */}
        <Section icon="💰" title="Salary Details" subtitle="Current and expected compensation">
          <div style={G2}>
            {[["currentSalary", "Current Salary (₹)", "#0f172a"], ["expectedSalary", "Expected Salary (₹)", "#16a34a"]].map(([field, label, color]) => (
              <div key={field} style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 12, padding: 16 }}>
                <FieldGroup label={label}>
                  <TextInput icon="₹" type="number" min={0} placeholder="Annual CTC" value={form[field]} onChange={e => set(field, e.target.value)} />
                </FieldGroup>
                {form[field] && (
                  <div style={{ marginTop: 8, padding: "8px 10px", background: "#fff", borderRadius: 8, border: "1px solid #e2e8f0" }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color }}>₹{Number(form[field]).toLocaleString("en-IN")}</span>
                    <span style={{ fontSize: 12, color: "#64748b" }}> — {numberToWords(form[field])}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </Section>

        {/* Section 6: Resume */}
        <Section icon="📄" title="Resume" subtitle="Upload candidate's CV (optional)">
          <div
            onDragOver={e => e.preventDefault()} onDrop={handleDrop}
            onClick={() => resumeRef.current?.click()}
            style={{
              border: `2px dashed ${form.resume ? "#16a34a" : "#cbd5e1"}`,
              borderRadius: 12, padding: 28, textAlign: "center",
              cursor: "pointer", background: form.resume ? "#f0fdf4" : "#f8fafc",
              transition: "all .15s",
            }}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>{form.resume ? "📎" : "☁️"}</div>
            <p style={{ fontSize: 14, fontWeight: 600, color: form.resume ? "#16a34a" : "#475569", margin: "0 0 4px" }}>
              {form.resume ? form.resume.name : "Drop resume here or click to browse"}
            </p>
            <p style={{ fontSize: 12, color: "#94a3b8", margin: 0 }}>PDF, DOC, DOCX supported</p>
            {form.resume && (
              <button type="button" onClick={e => { e.stopPropagation(); set("resume", null); }}
                style={{ marginTop: 10, padding: "4px 12px", borderRadius: 6, border: "1px solid #fecaca", background: "#fef2f2", color: "#dc2626", fontSize: 12, cursor: "pointer", fontFamily: "inherit" }}>
                ✕ Remove
              </button>
            )}
            <input ref={resumeRef} type="file" accept=".pdf,.doc,.docx" style={{ display: "none" }} onChange={handleResume} />
          </div>
        </Section>

        {/* Action Bar */}
        <div style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, flexWrap: "wrap", boxShadow: "0 1px 4px rgba(0,0,0,0.03)" }}>
          <div style={{ display: "flex", gap: 16, flexWrap: "wrap" }}>
            {form.candidateName && <span style={{ fontSize: 12, color: "#0f172a", fontWeight: 600 }}>👤 {form.candidateName}</span>}
            {form.phoneNo && <span style={{ fontSize: 12, color: "#64748b" }}>📞 {form.phoneNo}</span>}
            {form.designation && <span style={{ fontSize: 12, color: "#2563EB" }}>💼 {form.designation}</span>}
            {form.status && (
              <span style={{ fontSize: 11, padding: "2px 10px", borderRadius: 20, background: "#eff6ff", color: "#2563EB", fontWeight: 600, border: "1px solid #bfdbfe" }}>
                {form.status}
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
            <button type="button" onClick={onReset}
              style={{ height: 38, padding: "0 16px", borderRadius: 8, border: "1.5px solid #e2e8f0", background: "#fff", color: "#94a3b8", fontSize: 13, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>
              Reset
            </button>
            <button type="button" onClick={() => onSave(true)} disabled={saving}
              style={{ height: 38, padding: "0 18px", borderRadius: 8, border: "1.5px solid #2563EB", background: "#eff6ff", color: "#2563EB", fontSize: 13, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit", opacity: saving ? 0.6 : 1 }}>
              + Save & Next
            </button>
            <button type="button" onClick={() => onSave(false)} disabled={saving}
              style={{ height: 38, padding: "0 22px", borderRadius: 8, border: "none", background: saving ? "#94a3b8" : "#2563EB", color: "#fff", fontSize: 13, fontWeight: 600, cursor: saving ? "not-allowed" : "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 8, opacity: saving ? 0.8 : 1 }}>
              {saving ? <><Spinner size={13} /> Saving…</> : "💾 Save Candidate"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

/* ─── Status Badge ─── */
const StatusBadge = ({ status }) => {
  const map = {
    "Selected": { bg: "#dcfce7", color: "#14532d", dot: "#16a34a" },
    "Non Selected": { bg: "#fee2e2", color: "#7f1d1d", dot: "#dc2626" },
    "Waiting List": { bg: "#fef9c3", color: "#713f12", dot: "#ca8a04" },
    "Selected - Appointed": { bg: "#dbeafe", color: "#1e3a8a", dot: "#2563eb" },
  };
  const s = map[status] || map["Non Selected"];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 8px", borderRadius: 20, fontSize: 10, fontWeight: 600, background: s.bg, color: s.color }}>
      <span style={{ width: 5, height: 5, borderRadius: "50%", background: s.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
};

/* ─── Right Panel ─── */
const RightPanel = ({ campaigns, activeCampaign, campaignCandidates }) => {
  const [search, setSearch] = useState("");
  const candidates = activeCampaign ? (campaignCandidates[activeCampaign.id] || []) : (campaignCandidates["direct"] || []);
  const allCandidates = Object.values(campaignCandidates).flat();
  const filtered = search ? candidates.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search)) : candidates;
  const initials = (name) => name.trim().split(" ").slice(0, 2).map(w => w[0] || "").join("").toUpperCase();

  const stats = [
    { label: "This session", value: candidates.length, color: "#2563EB" },
    { label: "All campaigns", value: allCandidates.length, color: "#7c3aed" },
    { label: "Walk-ins", value: candidates.filter(c => c.type === "walkin").length, color: "#0891b2" },
    { label: "Campaigns", value: campaigns.length, color: "#059669" },
  ];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ padding: "14px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 36, height: 36, borderRadius: 10, background: activeCampaign ? "#eff6ff" : "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
            {activeCampaign ? "🏢" : "🚶"}
          </div>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>{activeCampaign ? activeCampaign.name : "Direct Walk-in"}</div>
            <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>{activeCampaign ? `Source: ${activeCampaign.source}` : "Source: Direct Walk-in"}</div>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1, background: "#f1f5f9" }}>
          {stats.map(s => (
            <div key={s.label} style={{ background: "#fff", padding: "12px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: s.color, lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 10, color: "#94a3b8", marginTop: 3, fontWeight: 500 }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#0f172a", flex: 1 }}>Candidates</span>
          <div style={{ position: "relative" }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" style={{ position: "absolute", left: 8, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
              <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input placeholder="Search…" value={search} onChange={e => setSearch(e.target.value)}
              style={{ height: 30, border: "1.5px solid #e2e8f0", borderRadius: 8, padding: "0 8px 0 26px", fontSize: 12, width: 130, outline: "none", fontFamily: "inherit", color: "#0f172a" }} />
          </div>
        </div>
        <div style={{ maxHeight: 420, overflowY: "auto" }}>
          {filtered.length === 0
            ? <div style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "28px 16px", gap: 8 }}>
              <div style={{ fontSize: 28, opacity: 0.2 }}>👤</div>
              <p style={{ fontSize: 12, color: "#94a3b8", margin: 0, textAlign: "center" }}>{candidates.length === 0 ? "No candidates registered yet" : "No matching results"}</p>
            </div>
            : filtered.slice(0, 50).map(c => (
              <div key={c.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderBottom: "1px solid #f8fafc", transition: "background .1s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f8fafc"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}
              >
                <div style={{ width: 32, height: 32, borderRadius: 10, background: "#eff6ff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 700, color: "#2563EB", flexShrink: 0 }}>
                  {initials(c.name)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.name}</div>
                  <div style={{ fontSize: 11, color: "#94a3b8", marginTop: 1 }}>{c.phone}{c.interviewBy && <span> · {c.interviewBy}</span>}</div>
                </div>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 3, flexShrink: 0 }}>
                  <StatusBadge status={c.status || "Non Selected"} />
                  <span style={{ fontSize: 10, color: "#cbd5e1" }}>{c.entryTime}</span>
                </div>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
};

/* ─── Tab Bar ─── */
const TabBar = ({ active, onChange }) => {
  const tabs = [
    { key: "walkin", label: "Manual Entry", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" /></svg> },
    { key: "digital", label: "Digital / QR", icon: <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="3" height="3" /></svg> },
  ];
  return (
    <div style={{ display: "flex", gap: 2, background: "#f1f5f9", borderRadius: 10, padding: 3 }}>
      {tabs.map(t => (
        <button key={t.key} onClick={() => onChange(t.key)} style={{
          flex: 1, height: 34, borderRadius: 8, border: "none",
          background: active === t.key ? "#fff" : "transparent",
          color: active === t.key ? "#2563EB" : "#64748b",
          fontSize: 13, fontWeight: 600, cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
          transition: "all .15s", fontFamily: "inherit",
          boxShadow: active === t.key ? "0 1px 4px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)" : "none",
        }}>{t.icon} {t.label}</button>
      ))}
    </div>
  );
};

/* ─── WhatsApp Helper ─── */
const sendWhatsAppReminder = async (appointment) => {
  try {
    const accessToken = import.meta.env.VITE_WHATSAPP_ACCESS_TOKEN;
    const phoneNumberId = import.meta.env.VITE_WHATSAPP_PHONE_NUMBER_ID;
    let phone = String(appointment.contactNo).replace(/\D/g, "");
    if (!phone || phone.length < 10) return false;
    const finalPhone = phone.length === 10 ? `91${phone}` : phone;
    await axios.post(
      `https://graph.facebook.com/v19.0/${phoneNumberId}/messages`,
      {
        messaging_product: "whatsapp",
        to: finalPhone,
        type: "template",
        template: {
          name: "candidate_interview_scheduled",
          language: { code: "en" },
          components: [
            {
              type: "body",
              parameters: [
                { type: "text", text: appointment.CandidateName || "-" },
                { type: "text", text: appointment.NewInterviewDate || "-" },
                { type: "text", text: appointment.InterviewTime || "-" },
                { type: "text", text: appointment.InterviewLocation || "-" },
              ],
            },
          ],
        },
      },
      { headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" } }
    );
    return true;
  } catch (error) {
    console.error("WhatsApp error:", error?.response?.data || error);
    return false;
  }
};

/* ─── Main Component ─── */
const WalkinRegistration = () => {
  const api = getApiClient();
  const [campaigns, setCampaigns] = useState([]);
  const [campaignsLoading, setCampaignsLoading] = useState(true);
  const [activeCampaign, setActiveCampaign] = useState(null);
  const [campaignCandidates, setCampaignCandidates] = useState({});
  const [designations, setDesignations] = useState([]);
  const [designationsLoading, setDesignationsLoading] = useState(false);
  const [divisions, setDivisions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [tab, setTab] = useState("walkin");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const { toasts, push: toast } = useToasts();

  const [interviewLevels, setInterviewLevels] = useState([]);
  const [interviewLocations, setInterviewLocations] = useState([]);
  const [nextRound, setNextRound] = useState({
    levelId: "",
    levelName: "",
    date: "",
    time: "",
    locationName: "",
    locationLink: "",
  });

  useEffect(() => {
    const fetchLevels = async () => {
      try {
        const res = await api.get("/WalkinReg/interview-levels");
        const levels = (res?.data?.content || []).map(l => ({
          id: l.InterviewLevelId,
          name: l.LevelName,
        }));
        setInterviewLevels(levels);
      } catch (err) {
        console.error("Failed to fetch interview levels", err);
      }
    };
    const fetchLocations = async () => {
      try {
        const res = await api.get("/interview_locations/getLocations");
        const locs = (res?.data?.content || []).map(l => ({
          id: l.LocationID,
          name: l.LocationName,
          link: l.LocationLink,
        }));
        setInterviewLocations(locs);
      } catch (err) {
        console.error("Failed to fetch interview locations", err);
      }
    };
    fetchLevels();
    fetchLocations();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        setCampaignsLoading(true);
        const res = await api.get("/WalkinReg/interview-campaigns");
        const list = res?.data?.content || [];
        const enriched = list.map(c => {
          let token = null, source = "walkin";
          if (c.WalkInLink) {
            const parts = c.WalkInLink.split("/");
            token = parts[parts.length - 1];
            try {
              const decoded = jwtDecode(token);
              source = decoded.type || "Campaign Walking";
            } catch {
              source = "Campaign Walking";
            }
          }
          return { id: c.CampaignId, name: c.CampaignName, token, source };
        });
        setCampaigns(enriched);
      } catch { toast("Failed to load campaigns", "error"); }
      finally { setCampaignsLoading(false); }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try { const res = await api.get("/WalkinReg/division"); setDivisions((res?.data?.content || []).map(d => d.trim())); } catch { }
    })();
  }, []);

  useEffect(() => {
    (async () => {
      try { const res = await api.get("/WalkinReg/departments"); setDepartments(res?.data?.content || []); } catch { }
    })();
  }, []);

  useEffect(() => {
    if (!form.division) { setDesignations([]); return; }
    (async () => {
      try {
        setDesignationsLoading(true);
        const res = await api.get("/WalkinReg/designations", { params: { division: form.division } });
        setDesignations(res?.data?.content || []);
      } catch { setDesignations([]); }
      finally { setDesignationsLoading(false); }
    })();
  }, [form.division]);

  const selectCampaign = (c) => {
    setActiveCampaign(c);
    if (c) toast(`Campaign: ${c.name}`);
    else toast("Switched to Direct Walk-in", "warning");
  };

  const saveCandidate = async (andNext) => {
    if (!form.candidateName.trim() || form.phoneNo.length !== 10) { toast("Enter valid name and 10-digit phone", "error"); return; }
    if (!form.designation) { toast("Designation is required", "error"); return; }
    if (!form.preferredJobLocation.trim()) { toast("Preferred location is required", "error"); return; }
    if (!form.status) { toast("Please select interview status", "error"); return; }

    let campaignId, source;

    if (!activeCampaign) {
      try {
        const directRes = await api.get("/WalkinReg/directwalkin");
        const directCampaign = directRes?.data?.content;
        if (!directCampaign?.CampaignId) { toast("Direct walk-in campaign not configured", "error"); return; }
        campaignId = directCampaign.CampaignId;
        source = "Direct Walk-in";
      } catch { toast("Failed to fetch direct walk-in campaign", "error"); return; }
    } else {
      campaignId = activeCampaign.id;
      source = activeCampaign.source || "Campaign Walking";
    }

    const payload = new FormData();

    const baseFields = {
      CampaignId: campaignId,
      PhoneNo: form.phoneNo,
      CandidateName: form.candidateName,
      EmailId: form.emailId || "",
      Gender: form.gender || "",
      Pincode: form.pincode || "",
      City: form.city || "",
      District: form.district || "",
      State: form.state || "",
      CurrentLocation: form.currentLocation || "",
      PreferredJobLocation: form.preferredJobLocation,
      Designation: form.designation,
      Department: form.department || "",
      TotalYearsOfExperience: form.totalYearsOfExperience || 0,
      RelevantYearsOfExperience: form.relevantYearsOfExperience || 0,
      CurrentCompany: form.currentCompany || "",
      NoticePeriod: form.noticePeriod || "",
      CurrentSalary: form.currentSalary || 0,
      ExpectedSalary: form.expectedSalary || 0,
      Status: form.status,
      Source: source,
      InterviewDate: form.InterviewDate,
      InterviewTime: form.InterviewTime,
      InterviewLocation: "HR Department",
      InterviewedBy: form.interviewBy || "Admin",
      ReferredBy: form.referredBy || "",
    };

    Object.entries(baseFields).forEach(([k, v]) => payload.append(k, v));

    if (form.status === "Selected" && nextRound.levelId && nextRound.date && nextRound.time && nextRound.locationLink) {
      payload.append("NextInterviewLevelId", nextRound.levelId);
      payload.append("NextInterviewDate", nextRound.date);
      payload.append("NextInterviewTime", nextRound.time);
      payload.append("NextInterviewLocation", nextRound.locationLink);
      payload.append("NextInterviewedBy", form.interviewBy || "Admin");
    }

    if (form.resume) payload.append("Resume", form.resume);

    try {
      setSaving(true);
      const response = await api.post("/WalkinReg/createCandidateProfile", payload, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const { candidate, hrSchedule, nextRoundSchedule } = response.data.content;
      toast(`✓ ${form.candidateName} registered successfully!`);

      const ts = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
      const newCandidate = {
        id: candidate.CandidateId,
        name: form.candidateName,
        phone: form.phoneNo,
        referredBy: form.referredBy,
        interviewBy: form.interviewBy,
        entryTime: form.InterviewTime || ts,
        type: "walkin",
        status: form.status,
      };
      const key = activeCampaign ? activeCampaign.id : "direct";
      setCampaignCandidates(prev => ({ ...prev, [key]: [newCandidate, ...(prev[key] || [])] }));

      const keep = andNext
        ? { InterviewDate: form.InterviewDate, InterviewTime: nowTimeStr(), interviewBy: form.interviewBy, preferredJobLocation: form.preferredJobLocation, division: form.division, designation: form.designation, department: form.department, noticePeriod: form.noticePeriod, status: form.status }
        : { InterviewDate: form.InterviewDate, InterviewTime: nowTimeStr(), interviewBy: form.interviewBy };
      setForm({ ...EMPTY_FORM, ...keep });
      setNextRound({
        levelId: "", levelName: "", date: "", time: "", locationName: "", locationLink: "",
      });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      toast(err?.response?.data?.message || "Failed to save candidate", "error");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setForm({ ...EMPTY_FORM, InterviewDate: todayStr(), InterviewTime: nowTimeStr() });
    setNextRound({
      levelId: "", levelName: "", date: "", time: "", locationName: "", locationLink: "",
    });
    toast("Form cleared", "warning");
  };

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes hrSpin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes hrSlideIn { from{opacity:0;transform:translateX(12px)} to{opacity:1;transform:translateX(0)} }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 4px; }
        input[type=number]::-webkit-inner-spin-button,
        input[type=number]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        input[type=date]::-webkit-calendar-picker-indicator { opacity: 0.4; cursor: pointer; }
        input[type=time]::-webkit-calendar-picker-indicator { opacity: 0.4; cursor: pointer; }
      `}</style>

      <div style={{ background: "#fff", borderBottom: "1px solid #f1f5f9", position: "sticky", top: 0, zIndex: 100, padding: "0 24px" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", height: 56, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 9, background: "linear-gradient(135deg,#1d4ed8,#2563EB)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🏢</div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700, color: "#0f172a", lineHeight: 1.2 }}>Walk-in Registration</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>HR Management Portal</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ display: "flex", gap: 4 }}>
              <span style={{ fontSize: 11, color: "#94a3b8" }}>{campaignsLoading ? "…" : campaigns.length} campaigns</span>
              <span style={{ color: "#e2e8f0" }}>·</span>
              <span style={{ fontSize: 11, color: "#2563EB", fontWeight: 600 }}>{Object.values(campaignCandidates).flat().length} registered today</span>
            </div>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#22c55e", boxShadow: "0 0 0 3px rgba(34,197,94,0.2)" }} />
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: "20px", display: "grid", gridTemplateColumns: "1fr 300px", gap: 16, alignItems: "start" }}>
        <div style={{ background: "#f8fafc", border: "1.5px solid #e2e8f0", borderRadius: 16, overflow: "hidden", boxShadow: "0 1px 6px rgba(0,0,0,0.04)" }}>
          <div style={{ padding: "12px 16px", borderBottom: "1px solid #f1f5f9", background: "#fff" }}>
            <TabBar active={tab} onChange={setTab} />
          </div>
          {tab === "walkin"
            ? <ManualForm
                form={form} setForm={setForm}
                campaigns={campaigns} campaignsLoading={campaignsLoading}
                activeCampaign={activeCampaign} onCampaignChange={selectCampaign}
                onSave={saveCandidate} saving={saving} onReset={resetForm}
                designations={designations} designationsLoading={designationsLoading}
                divisions={divisions} departments={departments}
                interviewLevels={interviewLevels}
                interviewLocations={interviewLocations}
                nextRound={nextRound}
                setNextRound={setNextRound}
              />
            : <QRSection campaign={activeCampaign} />}
        </div>

        <RightPanel campaigns={campaigns} activeCampaign={activeCampaign} campaignCandidates={campaignCandidates} />
      </div>

      <ToastList toasts={toasts} />
    </div>
  );
};

export default WalkinRegistration;