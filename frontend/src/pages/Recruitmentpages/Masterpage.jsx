


import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";

const getApiClient = () => {
  const token = localStorage.getItem("token");
  return axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers: { Authorization: `Bearer ${token}` },
  });
};

const getStatusLabel = (status) => (status ? "Active" : "Inactive");

const statusColor = (status) => {
  if (status === true) return "success";
  return "secondary";
};

const lbl = {
  display: "block",
  fontSize: 12,
  fontWeight: 600,
  color: "#374151",
  marginBottom: 5,
};

const inp = {
  borderRadius: 8,
  border: "1px solid #d1d5db",
  fontSize: 13,
};

const cardStyle = {
  background: "#fff",
  borderRadius: 14,
  boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
  border: "1px solid #e5e7eb",
  overflow: "hidden",
  height: "100%",
};

const MiniModal = ({ title, show, onClose, onSave, children }) => {
  if (!show) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        zIndex: 2000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: 14,
          width: 420,
          maxWidth: "95%",
          boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg,#064e3b,#065f46)",
            padding: "18px 22px",
            borderRadius: "14px 14px 0 0",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>
            {title}
          </span>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.15)",
              border: "none",
              color: "#fff",
              borderRadius: 7,
              width: 30,
              height: 30,
              cursor: "pointer",
              fontSize: 17,
            }}
          >
            ×
          </button>
        </div>

        <div style={{ padding: 24 }}>
          {children}
          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "flex-end",
              marginTop: 20,
            }}
          >
            <button
              onClick={onClose}
              style={{
                padding: "8px 18px",
                borderRadius: 8,
                border: "1px solid #d1d5db",
                background: "#fff",
                color: "#374151",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={onSave}
              style={{
                padding: "8px 20px",
                borderRadius: 8,
                border: "none",
                background: "linear-gradient(135deg,#064e3b,#10b981)",
                color: "#fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// === InterviewLevelMaster ===//
const InterviewLevelMaster = () => {
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    LevelName: "",
    LevelOrder: "",
    Status: true,
  });

  const api = useMemo(() => getApiClient(), []);

  const normalizeLevel = (item) => ({
    InterviewLevelId:
      item?.InterviewLevelId ?? item?.InterviewLevelID ?? item?.id ?? "",
    LevelName: item?.LevelName ?? "",
    LevelOrder: item?.LevelOrder ?? "",
    Status:
      typeof item?.Status === "boolean"
        ? item.Status
        : item?.Status === 1
          ? true
          : false,
  });

  const fetchLevels = async () => {
    try {
      setLoading(true);
      const res = await api.get("/interview_level/getInterviewLevelList");
      const rows =
        res?.data?.content ||
        res?.data?.data ||
        res?.data?.interviewLevels ||
        res?.data ||
        [];

      setLevels(Array.isArray(rows) ? rows.map(normalizeLevel) : []);
    } catch (err) {
      console.error("Fetch interview levels error:", err);
      toast.error(
        err?.response?.data?.message || "Failed to fetch interview levels"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLevels();
  }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({
      LevelName: "",
      LevelOrder: "",
      Status: true,
    });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      LevelName: item.LevelName || "",
      LevelOrder: item.LevelOrder || "",
      Status: item.Status,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.LevelName.trim()) {
      toast.error("Level name is required");
      return;
    }

    try {
      const payload = {
        LevelName: form.LevelName.trim(),
        LevelOrder: form.LevelOrder === "" ? null : Number(form.LevelOrder),
        Status: form.Status,
      };

      // if (editItem) {
      //   const res = await api.put(
      //     `/interview_level/updateInterviewLevel/${editItem.InterviewLevelId}`,
      //     payload
      //   );

      //   const updated = res?.data?.content || res?.data?.data || payload;

      //   setLevels((prev) =>
      //     prev.map((item) =>
      //       item.InterviewLevelId === editItem.InterviewLevelId
      //         ? normalizeLevel({ ...item, ...updated })
      //         : item
      //     )
      //   );

      //   toast.success("Interview level updated successfully");
      // } else {
      //   const res = await api.post(
      //     "/interview_level/createInterviewLevel",
      //     payload
      //   );

      //   const created = res?.data?.content || res?.data?.data || {};
      //   // setLevels((prev) => [...prev, normalizeLevel(created)]);
      //   await fetchLevels();
      //   toast.success("Interview level created successfully");
      // }

if (editItem) {

  await api.put(
    `/interview_level/updateInterviewLevel/${editItem.InterviewLevelId}`,
    payload
  );

  await fetchLevels();

  toast.success("Interview level updated successfully");

} else {

  await api.post(
    "/interview_level/createInterviewLevel",
    payload
  );

  await fetchLevels();

  toast.success("Interview level created successfully");
}





      setShowModal(false);
    } catch (err) {
      console.error("Save interview level error:", err);
      toast.error(
        err?.response?.data?.message || "Failed to save interview level"
      );
    }
  };

  const toggleStatus = async (item) => {
    try {
      const payload = {
        LevelName: item.LevelName,
        LevelOrder: item.LevelOrder,
        Status: !item.Status,
      };

      await api.put(
        `/interview_level/updateInterviewLevel/${item.InterviewLevelId}`,
        payload
      );

      // setLevels((prev) =>
      //   prev.map((level) =>
      //     level.InterviewLevelId === item.InterviewLevelId
      //       ? { ...level, Status: !level.Status }
      //       : level
      //   )
      // );
      await fetchLevels();

      toast.success(
        `Status changed to ${!item.Status ? "Active" : "Inactive"}`
      );
    } catch (err) {
      console.error("Toggle status error:", err);
      toast.error(err?.response?.data?.message || "Failed to update status");
    }
  };

  const handleDelete = async (item) => {
    // if (!window.confirm(`Delete "${item.LevelName}"?`)) return;
    try {
      await api.delete(
        `/interview_level/deleteInterviewLevel/${item.InterviewLevelId}`
      );

      setLevels((prev) =>
        prev.filter(
          (level) => level.InterviewLevelId !== item.InterviewLevelId
        )
      );

      toast.success("Interview level deleted successfully");
    } catch (err) {
      console.error("Delete interview level error:", err);
      toast.error(
        err?.response?.data?.message || "Failed to delete interview level"
      );
    }
  };

  return (
    <div style={cardStyle}>
      <div
        style={{
          padding: "16px 22px",
          borderBottom: "1px solid #f0fdf4",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(90deg,#f0fdf4,#fff)",
        }}
      >
        <div style={{ fontWeight: 700, color: "#064e3b", fontSize: 15 }}>
          🎯 Interview Level Master
        </div>
        <button
          onClick={openAdd}
          style={{
            padding: "7px 16px",
            borderRadius: 8,
            border: "none",
            background: "linear-gradient(135deg,#064e3b,#10b981)",
            color: "#fff",
            fontWeight: 700,
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          + Add Level
        </button>
      </div>

      <div className="table-responsive">
        <table
          className="table mb-0"
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ background: "#f0fdf4" }}>
              {["S.No", "Level Name", "Order", "Status", "Actions"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "11px 16px",
                    textAlign: "left",
                    fontWeight: 700,
                    color: "#064e3b",
                    fontSize: 12,
                    borderBottom: "2px solid #d1fae5",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={5}
                  style={{
                    padding: 40,
                    textAlign: "center",
                    color: "#6b7280",
                    fontSize: 13,
                  }}
                >
                  Loading...
                </td>
              </tr>
            ) : levels.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  style={{
                    padding: 40,
                    textAlign: "center",
                    color: "#6b7280",
                    fontSize: 13,
                  }}
                >
                  No levels added yet.
                </td>
              </tr>
            ) : (
              levels.map((item, index) => (
                <tr key={item.InterviewLevelId}>
                  <td style={{ padding: "11px 16px" }}>{index + 1}</td>
                  <td style={{ padding: "11px 16px", fontWeight: 600 }}>
                    {item.LevelName}
                  </td>
                  <td style={{ padding: "11px 16px" }}>{item.LevelOrder}</td>
                  <td style={{ padding: "11px 16px" }}>
                    <span
                      className={`badge bg-${statusColor(item.Status)}`}
                      style={{ fontSize: 11, borderRadius: 20 }}
                    >
                      {getStatusLabel(item.Status)}
                    </span>
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <div className="d-flex gap-2 flex-wrap">
                      <button
                        onClick={() => openEdit(item)}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          border: "1px solid #bfdbfe",
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          fontSize: 11,
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => toggleStatus(item)}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          border: "1px solid #d1d5db",
                          background: "#f3f4f6",
                          color: "#374151",
                          fontSize: 11,
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        {item.Status ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          border: "1px solid #fca5a5",
                          background: "#fef2f2",
                          color: "#991b1b",
                          fontSize: 11,
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <MiniModal
        title={editItem ? "Edit Interview Level" : "Add Interview Level"}
        show={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSave}
      >
        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>Level Name</label>
          <input
            className="form-control"
            value={form.LevelName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, LevelName: e.target.value }))
            }
            placeholder="e.g. Technical Round"
            style={inp}
          />
        </div>

        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>Level Order</label>
          <input
            className="form-control"
            type="number"
            value={form.LevelOrder}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, LevelOrder: e.target.value }))
            }
            placeholder="e.g. 1"
            style={inp}
          />
        </div>

        <div>
          <label style={lbl}>Status</label>
          <select
            className="form-select"
            value={String(form.Status)}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                Status: e.target.value === "true",
              }))
            }
            style={inp}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </MiniModal>
    </div>
  );
};

// === ReasonMaster ===//
const ReasonMaster = () => {
  const [reasons, setReasons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    ReasonName: "",
    Status: true,
  });

  const api = useMemo(() => getApiClient(), []);

  const normalizeReason = (item) => ({
    ReasonId: item?.ReasonId ?? item?.ReasonID ?? item?.id ?? "",
    ReasonName: item?.ReasonName ?? "",
    Status:
      typeof item?.Status === "boolean"
        ? item.Status
        : item?.Status === 1
          ? true
          : false,
  });

  const fetchReasons = async () => {
    try {
      setLoading(true);
      const res = await api.get("/reason_master/getReasonList");
      const rows =
        res?.data?.content ||
        res?.data?.data ||
        res?.data?.reasons ||
        res?.data ||
        [];

      setReasons(Array.isArray(rows) ? rows.map(normalizeReason) : []);
    } catch (err) {
      console.error("Fetch reasons error:", err);
      toast.error(err?.response?.data?.message || "Failed to fetch reasons");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReasons();
  }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({
      ReasonName: "",
      Status: true,
    });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      ReasonName: item.ReasonName || "",
      Status: item.Status,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.ReasonName.trim()) {
      toast.error("Reason name is required");
      return;
    }

    try {
      const payload = {
        ReasonName: form.ReasonName.trim(),
        Status: form.Status,
      };

      if (editItem) {
        const res = await api.put(
          `/reason_master/updateReason/${editItem.ReasonId}`,
          payload
        );

        const updated = res?.data?.content || res?.data?.data || payload;

        setReasons((prev) =>
          prev.map((item) =>
            item.ReasonId === editItem.ReasonId
              ? normalizeReason({ ...item, ...updated })
              : item
          )
        );

        toast.success("Reason updated successfully");
      } else {
        const res = await api.post("/reason_master/createReason", payload);
        const created = res?.data?.content || res?.data?.data || {};
        setReasons((prev) => [...prev, normalizeReason(created)]);
        toast.success("Reason created successfully");
      }

      setShowModal(false);
    } catch (err) {
      console.error("Save reason error:", err);
      toast.error(err?.response?.data?.message || "Failed to save reason");
    }
  };

  const toggleStatus = async (item) => {
    try {
      const payload = {
        ReasonName: item.ReasonName,
        Status: !item.Status,
      };

      await api.put(`/reason_master/updateReason/${item.ReasonId}`, payload);

      setReasons((prev) =>
        prev.map((reason) =>
          reason.ReasonId === item.ReasonId
            ? { ...reason, Status: !reason.Status }
            : reason
        )
      );

      toast.success(
        `Status changed to ${!item.Status ? "Active" : "Inactive"}`
      );
    } catch (err) {
      console.error("Toggle reason status error:", err);
      toast.error(
        err?.response?.data?.message || "Failed to update reason status"
      );
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.ReasonName}"?`)) return;

    try {
      await api.delete(`/reason_master/deleteReason/${item.ReasonId}`);

      setReasons((prev) =>
        prev.filter((reason) => reason.ReasonId !== item.ReasonId)
      );

      toast.success("Reason deleted successfully");
    } catch (err) {
      console.error("Delete reason error:", err);
      toast.error(err?.response?.data?.message || "Failed to delete reason");
    }
  };

  return (
    <div style={cardStyle}>
      <div
        style={{
          padding: "16px 22px",
          borderBottom: "1px solid #f0fdf4",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(90deg,#f0fdf4,#fff)",
        }}
      >
        <div style={{ fontWeight: 700, color: "#064e3b", fontSize: 15 }}>
          📌 Reason Master
        </div>
        <button
          onClick={openAdd}
          style={{
            padding: "7px 16px",
            borderRadius: 8,
            border: "none",
            background: "linear-gradient(135deg,#064e3b,#10b981)",
            color: "#fff",
            fontWeight: 700,
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          + Add Reason
        </button>
      </div>

      <div className="table-responsive">
        <table
          className="table mb-0"
          style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
        >
          <thead>
            <tr style={{ background: "#f0fdf4" }}>
              {["S.No", "Reason Name", "Status", "Actions"].map((h) => (
                <th
                  key={h}
                  style={{
                    padding: "11px 16px",
                    textAlign: "left",
                    fontWeight: 700,
                    color: "#064e3b",
                    fontSize: 12,
                    borderBottom: "2px solid #d1fae5",
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    padding: 40,
                    textAlign: "center",
                    color: "#6b7280",
                    fontSize: 13,
                  }}
                >
                  Loading...
                </td>
              </tr>
            ) : reasons.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  style={{
                    padding: 40,
                    textAlign: "center",
                    color: "#6b7280",
                    fontSize: 13,
                  }}
                >
                  No reasons added yet.
                </td>
              </tr>
            ) : (
              reasons.map((item, index) => (
                <tr key={item.ReasonId}>
                  <td style={{ padding: "11px 16px" }}>{index + 1}</td>
                  <td style={{ padding: "11px 16px", fontWeight: 600 }}>
                    {item.ReasonName}
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <span
                      className={`badge bg-${statusColor(item.Status)}`}
                      style={{ fontSize: 11, borderRadius: 20 }}
                    >
                      {getStatusLabel(item.Status)}
                    </span>
                  </td>
                  <td style={{ padding: "11px 16px" }}>
                    <div className="d-flex gap-2 flex-wrap">
                      <button
                        onClick={() => openEdit(item)}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          border: "1px solid #bfdbfe",
                          background: "#eff6ff",
                          color: "#1d4ed8",
                          fontSize: 11,
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => toggleStatus(item)}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          border: "1px solid #d1d5db",
                          background: "#f3f4f6",
                          color: "#374151",
                          fontSize: 11,
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        {item.Status ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        onClick={() => handleDelete(item)}
                        style={{
                          padding: "4px 10px",
                          borderRadius: 6,
                          border: "1px solid #fca5a5",
                          background: "#fef2f2",
                          color: "#991b1b",
                          fontSize: 11,
                          cursor: "pointer",
                          fontWeight: 600,
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <MiniModal
        title={editItem ? "Edit Reason" : "Add Reason"}
        show={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSave}
      >
        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>Reason Name</label>
          <input
            className="form-control"
            value={form.ReasonName}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, ReasonName: e.target.value }))
            }
            placeholder="e.g. Candidate Not Interested"
            style={inp}
          />
        </div>

        <div>
          <label style={lbl}>Status</label>
          <select
            className="form-select"
            value={String(form.Status)}
            onChange={(e) =>
              setForm((prev) => ({
                ...prev,
                Status: e.target.value === "true",
              }))
            }
            style={inp}
          >
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </div>
      </MiniModal>
    </div>
  );
};

// === InterviewLocationMaster ===//
const InterviewLocationMaster = () => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);

  const [form, setForm] = useState({
    LocationName: "",
    LocationLink: "",
  });

  const api = useMemo(() => getApiClient(), []);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const res = await api.get("/interview_locations/getLocations");
      setLocations(res?.data?.content || []);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch locations");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLocations();
  }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({ LocationName: "", LocationLink: "" });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      LocationName: item.LocationName || "",
      LocationLink: item.LocationLink || "",
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.LocationName.trim()) {
      toast.error("Location name required");
      return;
    }

    try {
      const payload = {
        LocationName: form.LocationName.trim(),
        LocationLink: form.LocationLink.trim(),
      };

      if (editItem) {
        await api.put(
          `/interview_locations/updateLocation/${editItem.LocationID}`,
          payload
        );
        toast.success("Location updated");
      } else {
        await api.post("/interview_locations/createLocation", payload);
        toast.success("Location created");
      }

      setShowModal(false);
      fetchLocations();
    } catch (err) {
      console.error(err);
      toast.error("Save failed");
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.LocationName}"?`)) return;

    try {
      await api.delete(
        `/interview_locations/deleteLocation/${item.LocationID}`
      );
      toast.success("Deleted");
      fetchLocations();
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  return (
    <div style={cardStyle}>
      <div
        style={{
          padding: "16px 22px",
          borderBottom: "1px solid #f0fdf4",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "linear-gradient(90deg,#f0fdf4,#fff)",
        }}
      >
        <div style={{ fontWeight: 700, color: "#064e3b", fontSize: 15 }}>
          📍 Interview Location Master
        </div>
        <button
          onClick={openAdd}
          style={{
            padding: "7px 16px",
            borderRadius: 8,
            border: "none",
            background: "linear-gradient(135deg,#064e3b,#10b981)",
            color: "#fff",
            fontWeight: 700,
            fontSize: 12,
            cursor: "pointer",
          }}
        >
          + Add Location
        </button>
      </div>

      <table className="table mb-0">
        <thead>
          <tr style={{ background: "#f0fdf4" }}>
            <th>S.No</th>
            <th>Location Name</th>
            <th>Link</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan="4">Loading...</td></tr>
          ) : locations.length === 0 ? (
            <tr><td colSpan="4">No data</td></tr>
          ) : (
            locations.map((item, i) => (
              <tr key={item.LocationID}>
                <td>{i + 1}</td>
                <td>{item.LocationName}</td>
                <td>
                  <a href={item.LocationLink} target="_blank">
                    View Map
                  </a>
                </td>


                <td style={{ textAlign: "center" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "center",
                      gap: 8,
                    }}
                  >
                    <button
                      onClick={() => openEdit(item)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: 6,
                        border: "1px solid #bfdbfe",
                        background: "#eff6ff",
                        color: "#1d4ed8",
                        fontSize: 11,
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      Edit
                    </button>

                    <button
                      onClick={() => handleDelete(item)}
                      style={{
                        padding: "4px 10px",
                        borderRadius: 6,
                        border: "1px solid #fca5a5",
                        background: "#fef2f2",
                        color: "#991b1b",
                        fontSize: 11,
                        cursor: "pointer",
                        fontWeight: 600,
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </td>




              </tr>
            ))
          )}
        </tbody>
      </table>

      <MiniModal
        title={editItem ? "Edit Location" : "Add Location"}
        show={showModal}
        onClose={() => setShowModal(false)}
        onSave={handleSave}
      >
        <div style={{ marginBottom: 14 }}>
          <label style={lbl}>Location Name</label>
          <input
            className="form-control"
            value={form.LocationName}
            onChange={(e) =>
              setForm((p) => ({ ...p, LocationName: e.target.value }))
            }
          />
        </div>

        <div>
          <label style={lbl}>Google Map Link</label>
          <input
            className="form-control"
            value={form.LocationLink}
            onChange={(e) =>
              setForm((p) => ({ ...p, LocationLink: e.target.value }))
            }
          />
        </div>
      </MiniModal>
    </div>
  );
};



const MasterSettingsPage = () => {
  return (
    <div
      className="container-fluid"
      style={{
        fontFamily: "'Segoe UI', system-ui, sans-serif",
        background: "#f4f6f9",
        minHeight: "100vh",
        padding: 28,
      }}
    >
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontWeight: 800, fontSize: 20, color: "#064e3b" }}>
          ⚙️ Master Settings
        </div>
        <div style={{ fontSize: 13, color: "#6b7280", marginTop: 4 }}>
          Manage interview levels and shortlisting reasons
        </div>
      </div>

      <div className="row g-4">
        <div className="col-12 col-xl-6">
          <InterviewLevelMaster />
        </div>

        <div className="col-12 col-xl-6">
          <ReasonMaster />
        </div>

        <div className="col-12 col-xl-6">
          <InterviewLocationMaster />
        </div>

      </div>
    </div>
  );
};

export default MasterSettingsPage;