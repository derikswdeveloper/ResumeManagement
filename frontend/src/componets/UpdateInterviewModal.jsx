
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { XLg } from "react-bootstrap-icons";
import { toast } from "react-toastify";

const getApiClient = () => {
  const token = localStorage.getItem("token");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

const formatDateInput = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value).slice(0, 10);
  return d.toISOString().slice(0, 10);
};

const formatTimeInput = (value) => {
  if (!value) return "";
  const str = String(value);
  return str.length >= 5 ? str.slice(0, 5) : str;
};

const UpdateInterviewModal = ({
  candidate,
  onClose,
  onSave,
  interviewLevels,
  reasons,
  existingInterview,
}) => {
  const api = useMemo(() => getApiClient(), []);

  const [locations, setLocations] = useState([]);
  const [levelLoading, setLevelLoading] = useState(false);

  const today = new Date().toISOString().slice(0, 10);


  useEffect(() => {
    const fetchLocations = async () => {
      try {
        const res = await api.get("/interview_locations/getLocations");
        setLocations(res?.data?.content || []);
      } catch (error) {
        console.error("Location fetch error:", error);
        toast.error("Failed to load locations");
      }
    };
    fetchLocations();
  }, [api]);

  const [form, setForm] = useState({
    campaignName: candidate?.campaignName || "",
    campaignId: candidate?.campaignId || "",
    interviewScheduleId: null,
    interviewLevelId: "",
    reasonId: "",
    interviewDate: "",
    interviewTime: "",
    interviewPlace: "",
    status: "",
    result: "Awaited",
    remarks: "",
    nextInterviewDate: "",
    nextInterviewTime: "",
    scheduledBy: "Admin",
    isExistingSchedule: false,
    interviewedBy: "",
    statusUpdatedAt: null,
  });

  useEffect(() => {
    setForm({
      campaignName: candidate?.campaignName || "",
      campaignId: candidate?.campaignId || "",
      interviewScheduleId: null,
      interviewLevelId: "",
      reasonId: "",
      interviewDate: "",
      interviewTime: "",
      interviewPlace: "",
      status: "",
      result: "Awaited",
      remarks: "",
      nextInterviewDate: "",
      nextInterviewTime: "",
      scheduledBy: "Admin",
      isExistingSchedule: false,
      interviewedBy: "",
      statusUpdatedAt: null,
    });
  }, [candidate, existingInterview]);

  const field = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleStatusChange = (e) => {
    const newStatus = e.target.value;
    setForm((prev) => ({
      ...prev,
      status: newStatus,
      statusUpdatedAt: newStatus ? new Date().toISOString() : null,
    }));
  };

  const resetForNewLevel = (levelId) => {
    setForm((prev) => ({
      ...prev,
      interviewScheduleId: null,
      interviewLevelId: levelId ? String(levelId) : "",
      reasonId: "",
      interviewDate: "",
      interviewTime: "",
      interviewPlace: "",
      status: "",
      result: "Awaited",
      remarks: "",
      nextInterviewDate: "",
      nextInterviewTime: "",
      isExistingSchedule: false,
      interviewedBy: "",
      statusUpdatedAt: null,
    }));
  };

  const fetchInterviewByPhoneAndLevel = async (levelId) => {
    if (!candidate?.phone || !levelId) {
      resetForNewLevel(levelId);
      return;
    }

    try {
      setLevelLoading(true);
      const res = await api.get("/interview_schedule/interview", {
        params: {
          CandidateId: candidate.id,
          PhoneNo: candidate.phone,
          CampaignId: candidate.campaignId,
          InterviewLevelId: levelId,
        },
      });

      const row = res?.data?.content;

      if (row) {
        const alreadyScheduled = !!row?.InterviewScheduleId;
        setForm((prev) => ({
          ...prev,
          interviewScheduleId: row.InterviewScheduleId || null,
          interviewLevelId: String(levelId),
          reasonId: row.ReasonId || "",
          interviewDate: formatDateInput(row.InterviewDate) || "",
          interviewTime: formatTimeInput(row.InterviewTime) || "",
          interviewPlace:
            locations.find((l) => l.LocationName === row.InterviewLocation)
              ?.LocationLink || row.InterviewLocation || "",
          status: row.Status || "",
          result: row.Result || "Awaited",
          remarks: row.Remarks || "",
          nextInterviewDate: "",
          nextInterviewTime: "",
          isExistingSchedule: alreadyScheduled,
          interviewedBy: row.InterviewedBy || "",
          statusUpdatedAt: row.StatusUpdatedAt || null,
        }));
        if (alreadyScheduled) {
          toast.info("Already scheduled for this interview level");
        }
      } else {
        resetForNewLevel(levelId);
      }
    } catch (error) {
      console.error("Error fetching interview by phone and level:", error);
      resetForNewLevel(levelId);
      toast.error("Failed to fetch interview details");
    } finally {
      setLevelLoading(false);
    }
  };

  const handleInterviewLevelChange = async (e) => {
    const levelId = e.target.value;
    await fetchInterviewByPhoneAndLevel(levelId);
  };

  const isFinalStatus = (status = "") => {
    const s = status.toLowerCase().replace(/\s+/g, " ").trim();
    return s === "selected - appointed";
  };

  const isLocked = isFinalStatus(candidate?.status);

  const labelStyle = {
    display: "block",
    fontSize: 12,
    fontWeight: 700,
    color: "#166534",
    marginBottom: 6,
    letterSpacing: "0.3px",
  };

  const inputStyle = {
    width: "100%",
    background: "#f0fdf4",
    border: "1.5px solid #bbf7d0",
    borderRadius: 10,
    padding: "9px 14px",
    fontSize: 13,
    color: "#111827",
    outline: "none",
    boxSizing: "border-box",
    fontFamily: "inherit",
  };

  const disabledInputStyle = {
    ...inputStyle,
    background: "#f3f4f6",
    border: "1.5px solid #d1d5db",
    color: "#6b7280",
    cursor: "not-allowed",
  };

  const handleSave = async () => {
    if (isLocked) {
      toast.error("Candidate already finalized. Cannot update.");
      return;
    }

    let finalForm = { ...form };
    if (form.status && !form.statusUpdatedAt) {
      finalForm.statusUpdatedAt = new Date().toISOString();
      toast.info("Status update time automatically recorded.");
    }

    await onSave(finalForm);
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(6,78,59,0.45)",
        zIndex: 1060,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 20,
          width: "100%",
          maxWidth: 560,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 20px 60px rgba(6,78,59,0.3)",
          overflow: "hidden",
          animation: "cl-fadeup 0.25s ease",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            background:
              "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)",
            padding: "18px 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <h5 style={{ color: "#fff", fontWeight: 700, fontSize: 16, margin: 0 }}>
              Update Interview
            </h5>
            <p style={{ color: "rgba(255,255,255,0.7)", fontSize: 12, margin: "3px 0 0" }}>
              {candidate?.name} · {candidate?.designation}
            </p>
          </div>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8,
              color: "#fff",
              width: 32,
              height: 32,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <XLg size={13} />
          </button>
        </div>

        {/* Form Body */}
        <div style={{ overflowY: "auto", padding: "24px", flex: 1 }}>
          {/* Scheduling Fields (always visible) */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "16px 20px",
              marginBottom: "20px",
            }}
          >
            <div>
              <label style={labelStyle}>Candidate Name</label>
              <input
                value={candidate?.name || ""}
                readOnly
                style={{ ...inputStyle, background: "#f8fafc", color: "#6b7280" }}
              />
            </div>
            <div>
              <label style={labelStyle}>Campaign Name</label>
              <input
                value={form.campaignName}
                readOnly
                style={{ ...inputStyle, background: "#f8fafc", color: "#6b7280" }}
              />
            </div>
            <div>
              <label style={labelStyle}>Interview Level</label>
              <select
                value={form.interviewLevelId}
                onChange={handleInterviewLevelChange}
                disabled={isLocked}
                style={isLocked ? disabledInputStyle : inputStyle}
              >
                <option value="">Select Interview Level</option>
                {interviewLevels.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
              {levelLoading && (
                <div style={{ fontSize: 11, color: "#6b7280", marginTop: 4 }}>
                  Loading existing interview details...
                </div>
              )}
            </div>

            {/* <div>
              <label style={labelStyle}>Interview Date</label>
              <input
                type="date"
                value={form.interviewDate}
                onChange={(e) => field("interviewDate", e.target.value)}
                disabled={form.isExistingSchedule}
                style={form.isExistingSchedule ? disabledInputStyle : inputStyle}
                 min={editFormData.startDate || today}
              />
            </div> */}
            <div>
              <label style={labelStyle}>Interview Date</label>
              <input
                type="date"
                value={form.interviewDate}
                onChange={(e) => field("interviewDate", e.target.value)}
                disabled={form.isExistingSchedule}
                style={form.isExistingSchedule ? disabledInputStyle : inputStyle}
                min={candidate?.startDate || today}
              />
            </div>
            <div>
              <label style={labelStyle}>Interview Time</label>
              <input
                type="time"
                value={form.interviewTime}
                onChange={(e) => field("interviewTime", e.target.value)}
                disabled={form.isExistingSchedule}
                style={form.isExistingSchedule ? disabledInputStyle : inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Interview Place</label>
              <select
                value={form.interviewPlace}
                onChange={(e) => field("interviewPlace", e.target.value)}
                style={inputStyle}
              >
                <option value="">Select Interview Location</option>
                {locations.map((loc) => (
                  <option key={loc.LocationID} value={loc.LocationLink}>
                    {loc.LocationName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Only when already scheduled: Reschedule + Outcome Fields */}
          {form.isExistingSchedule && (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "16px 20px",
                  marginBottom: "24px",
                }}
              >
                {/* <div>
                  <label style={labelStyle}>Reschedule Date</label>
                  <input
                    type="date"
                    value={form.nextInterviewDate}
                    onChange={(e) => field("nextInterviewDate", e.target.value)}
                    style={inputStyle}
                  />
                </div> */}
                <div>
                  <label style={labelStyle}>Reschedule Date</label>
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="date"
                      value={form.nextInterviewDate}
                      onChange={(e) => field("nextInterviewDate", e.target.value)}
                      style={inputStyle}
                      min={new Date().toISOString().slice(0, 10)} // prevents past dates
                    />
                    <button
                      type="button"
                      onClick={() => field("nextInterviewDate", new Date().toISOString().slice(0, 10))}
                      style={{
                        background: "#e5e7eb",
                        border: "none",
                        borderRadius: 8,
                        padding: "0 12px",
                        fontWeight: 600,
                        fontSize: 12,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      Today
                    </button>
                  </div>
                </div>
                <div>
                  <label style={labelStyle}>Reschedule Time</label>
                  <input
                    type="time"
                    value={form.nextInterviewTime}
                    onChange={(e) => field("nextInterviewTime", e.target.value)}
                    style={inputStyle}
                  />
                </div>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "16px 20px",
                  borderTop: "1px solid #e5e7eb",
                  paddingTop: "24px",
                }}
              >
                <div>
                  <label style={labelStyle}>Status</label>
                  <select
                    value={form.status || ""}
                    onChange={handleStatusChange}
                    style={inputStyle}
                  >
                    <option value="">-- Select Status --</option>
                    {["Waiting list", "Selected", "Not Selected", "Selected - Appointed"].map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                </div>

                {/* InterviewedBy */}
                <div>
                  <label style={labelStyle}>Interviewed By</label>
                  <input
                    type="text"
                    value={form.interviewedBy}
                    onChange={(e) => field("interviewedBy", e.target.value)}
                    style={inputStyle}
                    placeholder="Name of interviewer"
                  />
                </div>

                <div>
                  <label style={labelStyle}>Status Update Time *</label>
                  <input
                    type="text"
                    value={form.statusUpdatedAt ? new Date(form.statusUpdatedAt).toLocaleString() : ""}
                    readOnly
                    style={{ ...disabledInputStyle, background: "#f9fafb" }}
                    placeholder="Auto-filled when status changes"
                  />
                </div>

                <div>
                  <label style={labelStyle}>Reason</label>
                  <select
                    value={form.reasonId}
                    onChange={(e) => field("reasonId", e.target.value)}
                    style={inputStyle}
                  >
                    <option value="">Select Reason</option>
                    {reasons.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={labelStyle}>Remarks</label>
                  <textarea
                    rows={3}
                    value={form.remarks}
                    onChange={(e) => field("remarks", e.target.value)}
                    style={{ ...inputStyle, resize: "vertical", minHeight: 80 }}
                    placeholder="Enter remarks..."
                  />
                </div>
              </div>
            </>
          )}

          {/* Buttons */}
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 10,
              marginTop: 24,
            }}
          >
            <button
              onClick={onClose}
              style={{
                padding: "9px 22px",
                borderRadius: 10,
                border: "1.5px solid #d1d5db",
                background: "#fff",
                color: "#374151",
                fontWeight: 600,
                fontSize: 13,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={isLocked}
              style={{
                padding: "9px 26px",
                borderRadius: 10,
                background: isLocked
                  ? "#9ca3af"
                  : "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)",
                border: "none",
                color: "#fff",
                fontWeight: 700,
                fontSize: 13,
                cursor: isLocked ? "not-allowed" : "pointer",
              }}
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
      <style>{`
  input[type="date"]::-webkit-calendar-picker-indicator {
    display: block !important;
    opacity: 1 !important;
    cursor: pointer;
  }
  input[type="date"] {
    appearance: auto !important;
    -webkit-appearance: auto !important;
  }
`}</style>
    </div>
  );
};


export default UpdateInterviewModal; 