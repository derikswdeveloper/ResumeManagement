
// src/pages/Recruitmentpages/CaptureImage.jsx

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import { CameraFill, CheckCircleFill, XCircleFill, ArrowRepeat } from "react-bootstrap-icons";

//  API client
const getApiClient = () =>
  axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL });


const initialForm = {
  PhoneNo: "",
  CandidateName: "",
  EmailId: "",
  Designation: "",
  TotalYearsOfExperience: "",
  RelevantYearsOfExperience: "",
  CurrentCompany: "",
  CurrentLocation: "",
  PreferredJobLocation: "",
  NoticePeriod: "",
  CurrentSalary: "",
  ExpectedSalary: "",
  District: "",
  Gender: "",
  Department: "",
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const S = {
  page: {
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    background: "linear-gradient(135deg,#f0fdf4 0%,#ecfdf5 50%,#f0f9ff 100%)",
    minHeight: "100vh",
    padding: "28px 16px",
    color: "#111827",
  },
  pageHeader: { textAlign: "center", marginBottom: 28 },
  pageTitle: {
    fontSize: 26,
    fontWeight: 800,
    color: "#064e3b",
    margin: 0,
    letterSpacing: "-0.3px",
  },
  pageSubtitle: { color: "#6b7280", fontSize: 13, marginTop: 5 },
  card: {
    maxWidth: 800,
    margin: "0 auto",
    background: "#fff",
    borderRadius: 20,
    boxShadow: "0 8px 40px rgba(6,78,59,0.1)",
    overflow: "hidden",
  },
  sectionHeader: {
    background: "linear-gradient(135deg,#064e3b,#047857)",
    padding: "14px 24px",
    color: "#fff",
    fontWeight: 700,
    fontSize: 13,
    letterSpacing: "0.8px",
    textTransform: "uppercase",
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  dot: { width: 8, height: 8, background: "#10b981", borderRadius: "50%", flexShrink: 0 },
  formBody: { padding: "28px 28px 0" },

  // Photo section
  photoSection: {
    display: "flex",
    gap: 20,
    alignItems: "flex-start",
    marginBottom: 28,
    paddingBottom: 24,
    borderBottom: "1.5px dashed #e5e7eb",
    flexWrap: "wrap",
  },
  photoBox: { flexShrink: 0, width: 140 },
  photoLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: "#374151",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
    marginBottom: 8,
  },
  photoPreview: (hasPhoto, error) => ({
    width: 140,
    height: 140,
    borderRadius: 14,
    border: `2px dashed ${error ? "#ef4444" : hasPhoto ? "#10b981" : "#d1d5db"}`,
    background: "#f9fafb",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    cursor: "pointer",
    transition: "border-color 0.2s",
  }),
  photoImg: { width: "100%", height: "100%", objectFit: "cover" },
  photoPlaceholderIcon: { fontSize: 30, marginBottom: 6, opacity: 0.4 },
  photoPlaceholderText: { fontSize: 10, color: "#6b7280", textAlign: "center", lineHeight: 1.5 },
  photoWarning: { fontSize: 11, color: "#ef4444", marginTop: 5, fontWeight: 600 },
  photoActions: { display: "flex", flexDirection: "column", gap: 7, marginTop: 10 },
  photoNote: {
    flex: 1,
    background: "#ecfdf5",
    borderRadius: 12,
    padding: 16,
    border: "1px solid #d1fae5",
    minWidth: 180,
  },
  photoNoteTitle: { fontSize: 12, fontWeight: 700, color: "#064e3b", marginBottom: 8 },
  photoNoteList: { listStyle: "none", fontSize: 11.5, color: "#047857", lineHeight: 1.9, padding: 0 },

  // Camera Modal
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.72)",
    zIndex: 1000,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modalBox: {
    background: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    width: "100%",
    maxWidth: 480,
    boxShadow: "0 20px 60px rgba(0,0,0,0.4)",
  },
  modalHeader: {
    background: "linear-gradient(135deg,#064e3b,#047857)",
    padding: "14px 20px",
    color: "#fff",
    fontWeight: 700,
    fontSize: 14,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalClose: {
    background: "none",
    border: "none",
    color: "#fff",
    fontSize: 22,
    cursor: "pointer",
    lineHeight: 1,
    padding: 0,
    display: "flex",
    alignItems: "center",
  },
  modalBody: { padding: 20 },
  video: { width: "100%", borderRadius: 12, background: "#000", display: "block" },
  capturedImg: { width: "100%", borderRadius: 12, display: "block" },
  modalBtns: { display: "flex", gap: 10, justifyContent: "center", marginTop: 14 },

  // Buttons
  btnGreen: {
    padding: "9px 20px",
    borderRadius: 9,
    border: "none",
    background: "linear-gradient(135deg,#10b981,#047857)",
    color: "#fff",
    fontWeight: 700,
    fontSize: 12,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    fontFamily: "inherit",
  },
  btnOutline: {
    padding: "9px 18px",
    borderRadius: 9,
    border: "1.5px solid #d1d5db",
    background: "#fff",
    color: "#374151",
    fontWeight: 600,
    fontSize: 12,
    cursor: "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 6,
    fontFamily: "inherit",
  },
  btnBlue: (disabled) => ({
    padding: "11px 32px",
    borderRadius: 10,
    border: "none",
    background: disabled
      ? "rgba(37,99,235,0.4)"
      : "linear-gradient(135deg,#2563eb,#1d4ed8)",
    color: "#fff",
    fontWeight: 700,
    fontSize: 13,
    cursor: disabled ? "not-allowed" : "pointer",
    display: "inline-flex",
    alignItems: "center",
    gap: 7,
    fontFamily: "inherit",
  }),
  btnReset: {
    padding: "11px 24px",
    borderRadius: 10,
    border: "1.5px solid #d1d5db",
    background: "#fff",
    color: "#374151",
    fontWeight: 600,
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "inherit",
  },

  // Form Grid
  divider: {
    margin: "4px 0 18px",
    fontSize: 11,
    fontWeight: 700,
    color: "#047857",
    textTransform: "uppercase",
    letterSpacing: 1,
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  dividerLine: { flex: 1, height: 1, background: "#d1fae5" },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
    gap: "16px 20px",
    marginBottom: 20,
  },
  fieldGroup: { display: "flex", flexDirection: "column", gap: 5 },
  label: {
    fontSize: 11,
    fontWeight: 700,
    color: "#374151",
    textTransform: "uppercase",
    letterSpacing: "0.5px",
  },
  req: { color: "#ef4444" },
  input: (err, readOnly) => ({
    padding: "9px 12px",
    border: `1.5px solid ${err ? "#ef4444" : readOnly ? "#e5e7eb" : "#d1d5db"}`,
    borderRadius: 9,
    fontSize: 13,
    fontFamily: "inherit",
    color: readOnly ? "#6b7280" : "#111827",
    background: readOnly ? "#f3f4f6" : "#f9fafb",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    transition: "border-color 0.2s",
    cursor: readOnly ? "not-allowed" : "text",
  }),
  select: (err) => ({
    padding: "9px 32px 9px 12px",
    border: `1.5px solid ${err ? "#ef4444" : "#d1d5db"}`,
    borderRadius: 9,
    fontSize: 13,
    fontFamily: "inherit",
    color: "#111827",
    background: "#f9fafb",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
    appearance: "none",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='7'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236b7280' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 12px center",
    cursor: "pointer",
  }),
  fieldErr: { fontSize: 10.5, color: "#ef4444", marginTop: 2 },

  // Footer
  footer: {
    padding: "20px 28px 24px",
    display: "flex",
    gap: 12,
    justifyContent: "flex-end",
    borderTop: "1px solid #f3f4f6",
    marginTop: 8,
    alignItems: "center",
    flexWrap: "wrap",
  },
  requiredNote: { fontSize: 11, color: "#6b7280", marginRight: "auto" },

  // Success
  successScreen: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    padding: "60px 28px",
    textAlign: "center",
  },
  successIcon: { marginBottom: 16 },
  successTitle: { fontSize: 22, fontWeight: 800, color: "#064e3b", margin: 0 },
  successSub: { color: "#6b7280", fontSize: 13, marginTop: 8 },
};

// --- Field Components (defined OUTSIDE the main component) ----

const Field = ({ label, name, required, type = "text", placeholder, readOnly = false, form, errors, handleChange }) => (
  <div style={S.fieldGroup}>
    <label style={S.label}>
      {label} {required && <span style={S.req}></span>}
    </label>
    <input
      type={type}
      name={name}
      value={form[name] || ""}
      onChange={readOnly ? undefined : handleChange}
      placeholder={placeholder}
      readOnly={readOnly}
      style={S.input(errors[name], readOnly)}
    />
    {errors[name] && <span style={S.fieldErr}>{errors[name]}</span>}
  </div>
);

const SelectField = ({ label, name, required, options, form, errors, handleChange }) => (
  <div style={S.fieldGroup}>
    <label style={S.label}>
      {label} {required && <span style={S.req}></span>}
    </label>
    <select
      name={name}
      value={form[name] || ""}
      onChange={handleChange}
      style={S.select(errors[name])}
    >
      <option value="">— Select —</option>
      {options.map((opt) => (
        <option key={opt}>{opt}</option>
      ))}
    </select>
    {errors[name] && <span style={S.fieldErr}>{errors[name]}</span>}
  </div>
);

// ─── Main Component ───────────────────────────────────────────────────────────

const CaptureImage = () => {
  const [searchParams] = useSearchParams();
  const phone = searchParams.get("phone");
  const navigate = useNavigate();
  const api = getApiClient();

  // State
  const [loading, setLoading] = useState(true);
  const [candidateId, setCandidateId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [photoDataUrl, setPhotoDataUrl] = useState(null);
  const [hasNewPhoto, setHasNewPhoto] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [originalForm, setOriginalForm] = useState(initialForm);

  // Camera state
  const [cameraOpen, setCameraOpen] = useState(false);
  const [liveMode, setLiveMode] = useState(true);
  const [capturedDataUrl, setCapturedDataUrl] = useState(null);
  const [facingMode, setFacingMode] = useState("user");
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // --- Fetch candidate by phone ---
  useEffect(() => {
    if (!phone) {
      toast.error("Invalid link: no phone number provided");
      navigate("/");
      return;
    }
    const fetchCandidate = async () => {
      try {
        const res = await api.get(`/candidate_registration/candidate-by-phone?phone=${phone}`);
        if (res.data.success && res.data.content?.length > 0) {
          const c = res.data.content[0];
          setCandidateId(c._id || c.id);
          const populated = {
            PhoneNo: c.PhoneNo || "",
            CandidateName: c.CandidateName || "",
            EmailId: c.EmailId || "",
            Designation: c.Designation || "",
            TotalYearsOfExperience: c.TotalYearsOfExperience || "",
            RelevantYearsOfExperience: c.RelevantYearsOfExperience || "",
            CurrentCompany: c.CurrentCompany || "",
            CurrentLocation: c.CurrentLocation || "",
            PreferredJobLocation: c.PreferredJobLocation || "",
            NoticePeriod: c.NoticePeriod || "",
            CurrentSalary: c.CurrentSalary || "",
            ExpectedSalary: c.ExpectedSalary || "",
            District: c.District || "",
            Gender: c.Gender || "",
            Department: c.Department || "",
          };
          setForm(populated);
          setOriginalForm(populated);
          if (c.Photo) setPhotoDataUrl(c.Photo);
        } else {
          toast.error("Candidate not found");
          navigate("/");
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to load candidate details");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    fetchCandidate();
  }, [phone]);

  // --- Camera logic ---
  const startCamera = useCallback(async () => {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Camera not supported or permission denied");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch (err) {
      console.error(err);
      setCameraError("Unable to access camera. Please check permissions.");
    }
  }, [facingMode]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const openCamera = () => {
    setCapturedDataUrl(null);
    setLiveMode(true);
    setCameraOpen(true);
    setCameraError("");
  };

  const closeCamera = () => {
    stopCamera();
    setCameraOpen(false);
  };

  useEffect(() => {
    if (cameraOpen && liveMode) startCamera();
    if (!liveMode) stopCamera();
  }, [cameraOpen, liveMode, facingMode, startCamera, stopCamera]);

  useEffect(() => () => stopCamera(), [stopCamera]);

  const switchCamera = () => {
    stopCamera();
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    const ctx = canvas.getContext("2d");
    if (facingMode === "user") {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    setCapturedDataUrl(canvas.toDataURL("image/jpeg", 0.92));
    setLiveMode(false);
  };

  const retakePhoto = () => {
    setCapturedDataUrl(null);
    setLiveMode(true);
  };

  const usePhoto = () => {
    if (capturedDataUrl) {
      setPhotoDataUrl(capturedDataUrl);
      setHasNewPhoto(true);
      setErrors((prev) => ({ ...prev, photo: undefined }));
      closeCamera();
      toast.success("Photo captured successfully!");
    }
  };

  // --- Form handlers ---
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validateForm = () => {
    const newErrors = {};
    Object.keys(initialForm).forEach((field) => {
      if (!form[field] || form[field].toString().trim() === "") {
        newErrors[field] = "This field is required";
      }
    });
    if (form.EmailId && !/\S+@\S+\.\S+/.test(form.EmailId)) {
      newErrors.EmailId = "Valid email is required";
    }
    const numericFields = ["TotalYearsOfExperience", "RelevantYearsOfExperience", "CurrentSalary", "ExpectedSalary"];
    numericFields.forEach((field) => {
      if (form[field] && isNaN(Number(form[field]))) {
        newErrors[field] = "Must be a number";
      }
      if (form[field] && Number(form[field]) < 0) {
        newErrors[field] = "Cannot be negative";
      }
    });
    if (!photoDataUrl) {
      newErrors.photo = "Photo is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // --- Submit ---
  const handleSubmit = async () => {
    if (!validateForm()) {
      toast.error("Please fill all required fields correctly");
      return;
    }
    setSubmitting(true);
    try {
      const isFormChanged = JSON.stringify(form) !== JSON.stringify(originalForm);
      if (isFormChanged) {
        const updatePayload = {
          ...form,
          TotalYearsOfExperience: Number(form.TotalYearsOfExperience) || 0,
          RelevantYearsOfExperience: Number(form.RelevantYearsOfExperience) || 0,
          CurrentSalary: Number(form.CurrentSalary) || 0,
          ExpectedSalary: Number(form.ExpectedSalary) || 0,
        };
        await api.put(`/candidate_registration/candidate/${candidateId}`, updatePayload);
      }
      if (hasNewPhoto && photoDataUrl) {
        const blob = await (await fetch(photoDataUrl)).blob();
        const photoFile = new File([blob], `photo_${form.PhoneNo}.jpg`, { type: "image/jpeg" });
        const photoFormData = new FormData();
        photoFormData.append("phoneNo", form.PhoneNo);
        photoFormData.append("photo", photoFile);
        await api.post("/interview_schedule/capture-image", photoFormData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }
      if (!isFormChanged && !hasNewPhoto) {
        toast.info("No changes detected");
        return;
      }
      setSubmitted(true);
      toast.success("Updated successfully!");
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || "Submission failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm(initialForm);
    setErrors({});
    setPhotoDataUrl(null);
    setHasNewPhoto(false);
    setSubmitted(false);
  };

  // Shared props passed to Field and SelectField
  const fieldProps = { form, errors, handleChange };

  // ── Loading ─────────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={S.page}>
        <div style={S.card}>
          <div style={S.sectionHeader}>Loading candidate...</div>
          <div style={{ padding: 40, textAlign: "center" }}>Please wait</div>
        </div>
      </div>
    );
  }

  // ── Success ─────────────────────────────────────────────────────────────────
  if (submitted) {
    return (
      <div style={S.page}>
        <div style={S.card}>
          <div style={S.sectionHeader}><div style={S.dot} /> Photo Capture & Update</div>
          <div style={S.successScreen}>
            <div style={S.successIcon}><CheckCircleFill size={56} color="#16a34a" /></div>
            <h2 style={S.successTitle}>Update Successful!</h2>
            <p style={S.successSub}>Candidate details and photo have been saved.</p>
            <div style={{ display: "flex", gap: 12, marginTop: 24 }}>
              <button style={S.btnOutline} onClick={resetForm}>Reset</button>
              <button style={S.btnBlue(false)} onClick={() => window.close()}>Close</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Main Form ───────────────────────────────────────────────────────────────
  return (
    <div style={S.page}>
      <div style={S.pageHeader}>
        <h1 style={S.pageTitle}>Candidate Registration</h1>
        <p style={S.pageSubtitle}>Update candidate photo and details (all fields required)</p>
      </div>

      <div style={S.card}>
        <div style={S.sectionHeader}>
          <div style={S.dot} /> Candidate Information
        </div>

        <div style={S.formBody}>
          {/* ── Photo Section ── */}
          <div style={S.photoSection}>
            <div style={S.photoBox}>
              <div style={S.photoLabel}>Photo <span style={S.req}>*</span></div>
              <div style={S.photoPreview(!!photoDataUrl, !!errors.photo)} onClick={openCamera}>
                {photoDataUrl ? (
                  <img src={photoDataUrl} alt="Candidate" style={S.photoImg} />
                ) : (
                  <>
                    <div style={S.photoPlaceholderIcon}>📷</div>
                    <div style={S.photoPlaceholderText}>Click to<br />capture photo</div>
                  </>
                )}
              </div>
              {errors.photo && <div style={S.photoWarning}>{errors.photo}</div>}
              {photoDataUrl && (
                <div style={S.photoActions}>
                  <button style={S.btnGreen} onClick={openCamera}>
                    <ArrowRepeat size={13} /> Retake Photo
                  </button>
                </div>
              )}
            </div>
            <div style={S.photoNote}>
              <div style={S.photoNoteTitle}>📋 Photo Guidelines</div>
              <ul style={S.photoNoteList}>
                <li>✓ Face clearly visible &amp; centred</li>
                <li>✓ Good lighting, no shadows</li>
                <li>✓ Plain or neutral background</li>
                <li>✓ No sunglasses or hat</li>
              </ul>
            </div>
          </div>

          {/* ── Personal Information ── */}
          <div style={S.divider}>
            Personal Information <div style={S.dividerLine} />
          </div>
          <div style={S.grid}>
            {/* PhoneNo is read-only */}
            <Field
              label="Phone Number"
              name="PhoneNo"
              required
              type="tel"
              placeholder="e.g. 9876543210"
              readOnly={true}
              {...fieldProps}
            />
            <Field
              label="Candidate Name"
              name="CandidateName"
              required
              placeholder="Full name"
              {...fieldProps}
            />
            <Field
              label="Email ID"
              name="EmailId"
              required
              type="email"
              placeholder="email@example.com"
              {...fieldProps}
            />
            <SelectField
              label="Gender"
              name="Gender"
              required
              options={["Male", "Female", "Other"]}
              {...fieldProps}
            />
            <Field
              label="District"
              name="District"
              required
              placeholder="e.g. Chennai"
              {...fieldProps}
            />
            <Field
              label="Current Location"
              name="CurrentLocation"
              required
              placeholder="City / State"
              {...fieldProps}
            />
            <Field
              label="Preferred Job Location"
              name="PreferredJobLocation"
              required
              placeholder="City / State"
              {...fieldProps}
            />
          </div>
        </div>

        {/* Footer */}
        <div style={S.footer}>
          <span style={S.requiredNote}><span style={S.req}>*</span> All fields are mandatory</span>
          <button style={S.btnReset} onClick={resetForm}>Reset</button>
          <button style={S.btnBlue(submitting)} onClick={handleSubmit} disabled={submitting}>
            {submitting ? "Submitting…" : "Update Profile →"}
          </button>
        </div>
      </div>

      {/* Camera Modal */}
      {cameraOpen && (
        <div style={S.overlay}>
          <div style={S.modalBox}>
            <div style={S.modalHeader}>
              <span><CameraFill size={16} style={{ marginRight: 8 }} /> Capture Photo</span>
              <button style={S.modalClose} onClick={closeCamera}>
                <XCircleFill size={22} />
              </button>
            </div>
            <div style={S.modalBody}>
              {cameraError ? (
                <div style={{ textAlign: "center", color: "#dc2626", padding: 20 }}>{cameraError}</div>
              ) : liveMode ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    style={{ ...S.video, transform: facingMode === "user" ? "scaleX(-1)" : "none" }}
                  />
                  <div style={S.modalBtns}>
                    <button style={S.btnOutline} onClick={switchCamera}>
                      <ArrowRepeat size={13} /> Flip
                    </button>
                    <button style={S.btnGreen} onClick={capturePhoto}>
                      <CameraFill size={15} /> Capture
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <img src={capturedDataUrl} alt="Captured" style={S.capturedImg} />
                  <div style={S.modalBtns}>
                    <button style={S.btnOutline} onClick={retakePhoto}>
                      <ArrowRepeat size={14} /> Retake
                    </button>
                    <button style={S.btnGreen} onClick={usePhoto}>
                      <CheckCircleFill size={14} /> Use This Photo
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
};

export default CaptureImage;