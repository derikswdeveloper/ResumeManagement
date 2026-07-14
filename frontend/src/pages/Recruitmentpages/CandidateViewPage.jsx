

import React from "react";
import {
  GeoAltFill,
  BriefcaseFill,
  CalendarEventFill,
  MegaphoneFill,
  TelephoneFill,
  FileEarmarkTextFill,
  PencilFill,
  ArrowLeftShort,
  CheckCircleFill,
  BarChartFill,
  PersonFill,
} from "react-bootstrap-icons";

const formatDisplayDate = (value) => {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB");
};

const CandidateViewPage = ({
  candidate,
  onBack,
  onOpenUpdate,
  interviewJourney,
  journeyLoading,
}) => {
  const initials = (name = "") =>
    name
      .split(" ")
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");

  const infoRow = (label, value) => (
    <div
      key={label}
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "10px 0",
        borderBottom: "1px solid #f0fdf4",
        gap: "12px",
      }}
    >
      <span
        style={{
          fontSize: "13px",
          color: "#6b7280",
          fontWeight: 500,
          minWidth: 120,
        }}
      >
        {label}
      </span>
      <span
        style={{
          fontSize: "13px",
          color: "#111827",
          fontWeight: 600,
          textAlign: "right",
        }}
      >
        {value || "-"}
      </span>
    </div>
  );

  // const completedStages = interviewJourney.filter(
  //   (x) =>
  //     (x.Status || "").toLowerCase() === "attended" ||
  //     (x.Result || "").toLowerCase() === "passed"
  // ).length;
  const completedStages = interviewJourney.filter((x) => {

    const status =
      (x.Status || "")
        .toLowerCase()
        .trim();

    return (
      status === "registered" ||
      status === "selected" ||
      status === "selected - appointed"
    );

  }).length;

  return (
    <div
      style={{
        backgroundColor: "#fff",
        minHeight: "100vh",
        fontFamily: "'DM Sans','Segoe UI',sans-serif",
      }}
    >
      <div
        style={{
          background:
            "linear-gradient(135deg,#064e3b 0%,#065f46 50%,#047857 100%)",
          padding: "24px 32px 32px",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {[{ t: -60, r: -60, s: 200 }, { b: -80, l: "35%", s: 260 }].map(
          (c, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                top: c.t,
                right: c.r,
                bottom: c.b,
                left: c.l,
                width: c.s,
                height: c.s,
                borderRadius: "50%",
                background: "rgba(255,255,255,0.04)",
                pointerEvents: "none",
              }}
            />
          )
        )}

        <div style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <div
              style={{
                width: 80,
                height: 80,
                borderRadius: 20,
                background: "rgba(255,255,255,0.18)",
                border: "2px solid rgba(255,255,255,0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 26,
                fontWeight: 800,
                color: "#fff",
                flexShrink: 0,
              }}
            >
              {initials(candidate.name)}
            </div>

            <div style={{ flex: 1, minWidth: 200 }}>
              <h2
                style={{
                  color: "#fff",
                  fontWeight: 800,
                  fontSize: 22,
                  margin: 0,
                }}
              >
                {candidate.name}
              </h2>

              <p
                style={{
                  color: "rgba(255,255,255,0.75)",
                  fontSize: 13,
                  margin: "4px 0 12px",
                }}
              >
                {candidate.campaignName}
              </p>

              {/* <div style={{ display: "flex", flexWrap: "wrap", gap: 8, }}>
                {[

                  {
                    icon: <GeoAltFill size={11} />,
                    label: candidate.currentLocation,
                  },

                  {
                    icon: <TelephoneFill size={11} />,
                    label: candidate.phone,
                  },
                ].map(
                  ({ icon, label }) =>
                    label &&
                    label !== "-" && (
                      <span
                        key={label}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                          background: "rgba(255,255,255,0.13)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: 20,
                          padding: "4px 12px",
                          fontSize: 12,
                          color: "#fff",
                          fontWeight: 500,
                        }}
                      >
                        {icon} {label}
                      </span>
                    )
                )}
              </div> */}



              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {[
                  {
                    icon: <GeoAltFill size={11} />,
                    label: candidate.currentLocation,
                  },

                  {
                    icon: <TelephoneFill size={11} />,
                    label: candidate.phone,
                    isPhone: true,
                  },
                ].map(
                  ({ icon, label, isPhone }) =>
                    label &&
                    label !== "-" && (
                      <span
                        key={label}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 5,
                          background: "rgba(255,255,255,0.13)",
                          border: "1px solid rgba(255,255,255,0.2)",
                          borderRadius: 20,
                          padding: "4px 12px",
                          fontSize: 12,
                          color: "#fff",
                          fontWeight: 500,
                        }}
                      >
                        {icon}

                        {isPhone ? (
                          <a
                            href={`tel:${label}`}
                            style={{
                              color: "#fff",
                              textDecoration: "none",
                            }}
                          >
                            {label}
                          </a>
                        ) : (
                          label
                        )}
                      </span>
                    )
                )}
              </div>
            </div>

            <button
              onClick={onOpenUpdate}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: 10,
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                padding: "6px 14px",
                cursor: "pointer",
                marginBottom: 20,
              }}
            >
              <PencilFill size={10} /> Update
            </button>

            <button
              onClick={onBack}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.2)",
                borderRadius: 10,
                color: "#fff",
                fontSize: 13,
                fontWeight: 600,
                padding: "6px 14px",
                cursor: "pointer",
                marginBottom: 20,
              }}
            >
              <ArrowLeftShort size={18} /> Back to List
            </button>
          </div>
        </div>
      </div>

      <div style={{ padding: "20px 32px 0" }}>
        <div
          style={{
            background: "#fff",
            borderRadius: 16,
            padding: "18px 24px",
            boxShadow: "0 2px 16px rgba(6,78,59,0.08)",
            marginBottom: 20,
            border: "1px solid #e5e7eb",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 14,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <BarChartFill color="#16a34a" size={14} />
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#111827",
                }}
              >
                Interview Progress
              </span>
            </div>

            <span
              style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}
            >
              {/* {completedStages} / {interviewJourney.length || 0} */}
              {completedStages} / {(interviewJourney || []).length} stages
              completed
            </span>
          </div>

          <div
            style={{
              height: 8,
              background: "#dcfce7",
              borderRadius: 99,
              marginBottom: 14,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: interviewJourney.length
                  ? `${(completedStages / interviewJourney.length) * 100}%`
                  : "0%",
                background: "linear-gradient(90deg,#16a34a,#22c55e)",
                borderRadius: 99,
                transition: "width 0.6s ease",
              }}
            />
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {journeyLoading ? (
              <span style={{ fontSize: 12, color: "#6b7280" }}>
                Loading interview journey...
              </span>
            ) :
              // interviewJourney.length > 0
              (interviewJourney || []).length > 0
                ? (
                  interviewJourney.map((stage, i) => (
                    <span
                      // key={`${stage.InterviewScheduleId}-${i}`}
                      key={`${stage.InterviewLevelId ?? 'reg'}-${i}`}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 5,
                        padding: "4px 12px",
                        borderRadius: 20,
                        fontSize: 12,
                        fontWeight: 600,
                        background:
                          (stage.Status || "").toLowerCase() === "attended"
                            ? "#dcfce7"
                            : "#dbeafe",
                        color:
                          (stage.Status || "").toLowerCase() === "attended"
                            ? "#166534"
                            : "#1d4ed8",
                        border: `1px solid ${(stage.Status || "").toLowerCase() === "attended"
                          ? "#bbf7d0"
                          : "#bfdbfe"
                          }`,
                      }}
                    >
                      <span
                        style={{
                          width: 7,
                          height: 7,
                          borderRadius: "50%",
                          background:
                            (stage.Status || "").toLowerCase() === "attended"
                              ? "#16a34a"
                              : "#3b82f6",
                        }}
                      />
                      {stage.InterviewLevelName ||
                        `Level ${stage.InterviewLevelId || "-"}`}
                    </span>
                  ))
                ) : (
                  <span style={{ fontSize: 12, color: "#6b7280" }}>
                    No interview stages found
                  </span>
                )}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 20,
            paddingBottom: 36,
          }}
        >
          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: "20px 24px",
              boxShadow: "0 2px 16px rgba(6,78,59,0.08)",
              border: "1px solid #e5e7eb",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 16,
                paddingBottom: 12,
                borderBottom: "2px solid #f0fdf4",
              }}
            >
              <PersonFill color="#16a34a" size={14} />
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#111827",
                }}
              >
                Personal Info
              </span>
            </div>

            {/* {infoRow("Phone", candidate.phone)} */}
            {infoRow("Email", candidate.email)}
            {infoRow("Gender", candidate.gender)}
            {/* {infoRow("Location", candidate.currentLocation)} */}
            {infoRow("District", candidate.district)}
            {/* {infoRow("Department", candidate.department)} */}
            {/* {infoRow(
              "Total Experience",
              `${candidate.totalYearsExperience || 0} Years`
            )} */}
            {/* {infoRow("Resume", candidate.resume)} */}


            {candidate.resume && (
              <div style={{ marginTop: 16 }}>
                <a
                  href={candidate.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "8px 18px",
                    borderRadius: 10,
                    background: "linear-gradient(135deg,#16a34a,#15803d)",
                    color: "#fff",
                    fontWeight: 700,
                    fontSize: 13,
                    textDecoration: "none",
                    boxShadow: "0 2px 8px rgba(22,163,74,0.3)",
                  }}
                >
                  <FileEarmarkTextFill size={13} /> View Resume
                </a>
              </div>
            )}
          </div>

          <div
            style={{
              background: "#fff",
              borderRadius: 16,
              padding: "20px 24px",
              boxShadow: "0 2px 16px rgba(6,78,59,0.08)",
              border: "1px solid #e5e7eb",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 16,
                paddingBottom: 12,
                borderBottom: "2px solid #f0fdf4",
              }}
            >
              <BriefcaseFill color="#16a34a" size={14} />
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#111827",
                }}
              >
                Job Details
              </span>
            </div>
            {infoRow("Current Company", candidate.currentCompany)}
            {infoRow(
              "Experience",
              `${candidate.totalYearsExperience || 0} Years`
            )}
            {infoRow("Designation", candidate.designation)}
            {infoRow("Department", candidate.department)}
            {infoRow("Preferred Job Location", candidate.preferredJobLocation)}
            {/* {infoRow("Current Salary", candidate.CurrentSalary)} */}
            {infoRow("Current Salary", candidate.currentSalary)}
            {infoRow("Expected Salary", candidate.expectedSalary)}
          </div>


          <div
            style={{
              background: "#fff",
              borderRadius: 12,
              padding: "14px 16px",
              boxShadow: "0 1px 10px rgba(6,78,59,0.06)",
              border: "1px solid #e5e7eb",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                marginBottom: 12,
              }}
            >
              <div
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  background: "#ecfdf5",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 13,
                }}
              >
                📊
              </div>
              <span
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#064e3b",
                }}
              >
                Interview Journey
              </span>
            </div>

            {journeyLoading ? (
              <div style={{ fontSize: 11, color: "#6b7280" }}>
                Loading interview history...
              </div>
            ) : interviewJourney.length > 0 ? (
              <div>
                {interviewJourney.map((stage, i) => {
                  const status = (stage.Status || "").toLowerCase().trim();
                  const result = (stage.Result || "").toLowerCase();

                  // const isCompleted = status === "completed";
                  const isRegistered = status === "registered";
                  const isSelected = status === "selected";
                  const isNotSelected = status === "not selected";
                  const isWaiting = status === "waiting list";
                  const isAppointed = status === "selected - appointed";


                  let circleBg = "#f3f4f6";
                  let circleColor = "#9ca3af";
                  let badgeBg = "#f3f4f6";
                  let badgeTextColor = "#374151";
                  let badgeText = stage.Status || "Waiting list";
                  let iconText = "○";


                  if (isRegistered) {
                    circleBg = "#16a34a";
                    circleColor = "#fff";
                    badgeBg = "#16a34a";
                    badgeTextColor = "#fff";
                    badgeText = "Registered";
                    iconText = "✓";
                  } else if (isSelected) {
                    circleBg = "#22c55e";
                    circleColor = "#fff";
                    badgeBg = "#22c55e";
                    badgeTextColor = "#fff";
                    badgeText = "Selected";
                    iconText = "✓";
                  } else if (isNotSelected) {
                    circleBg = "#ef4444";
                    circleColor = "#fff";
                    badgeBg = "#ef4444";
                    badgeTextColor = "#fff";
                    badgeText = "Not Selected";
                    iconText = "✕";
                  } else if (isWaiting) {
                    circleBg = "#f59e0b";
                    circleColor = "#fff";
                    badgeBg = "#f59e0b";
                    badgeTextColor = "#fff";
                    badgeText = "Waiting list";
                    iconText = "○";
                  } else if (isAppointed) {
                    circleBg = "#2563eb";
                    circleColor = "#fff";
                    badgeBg = "#2563eb";
                    badgeTextColor = "#fff";
                    badgeText = "Selected - Appointed";
                    iconText = "★";
                  }
                  return (
                    <div
                      key={stage.InterviewScheduleId || i}
                      style={{
                        display: "flex",
                        gap: 10,
                        paddingBottom: i < interviewJourney.length - 1 ? 14 : 0,
                      }}
                    >
                      <div
                        style={{
                          width: 28,
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                        }}
                      >
                        <div
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: "50%",
                            background: circleBg,
                            color: circleColor,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 11,
                            fontWeight: 700,
                          }}
                        >
                          {iconText}
                        </div>

                        {i < (interviewJourney || []).length - 1 && (
                          <div
                            style={{
                              width: 2,
                              flex: 1,
                              minHeight: 20,
                              background: "#e5e7eb",
                              marginTop: 3,
                            }}
                          />
                        )}
                      </div>

                      {/* <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 6,
                            flexWrap: "wrap",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: 600,
                              fontSize: 12,
                              color: "#111827",
                            }}
                          >
                            {stage.InterviewLevelName || stage.StageName || "-"}
                          </div>

                          <span
                            style={{
                              background: badgeBg,
                              color: badgeTextColor,
                              fontWeight: 600,
                              fontSize: 9,
                              padding: "2px 8px",
                              borderRadius: 12,
                            }}
                          >
                            {badgeText}
                          </span>
                        </div>

                        {stage.InterviewDate && (
                          <div
                            style={{
                              fontSize: 10,
                              color: "#6b7280",
                              marginTop: 2,
                            }}
                          >
                            {formatDisplayDate(stage.InterviewDate)}
                            {stage.InterviewTime ? ` · ${stage.InterviewTime}` : ""}
                          </div>
                        )}



                        {!!stage.InterviewedBy && (
                          <div
                            style={{
                              fontSize: 10,
                              color: "#6b7280",
                              marginTop: 2,
                            }}
                          >
                            {stage.InterviewedBy}
                          </div>
                        )}
                      </div> */}
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "flex-start",
                            gap: 6,
                            flexWrap: "wrap",
                          }}
                        >
                          {/* Left Content */}
                          <div>
                            <div
                              style={{
                                fontWeight: 600,
                                fontSize: 12,
                                color: "#111827",
                              }}
                            >
                              {stage.InterviewLevelName || stage.StageName || "-"}
                            </div>

                            {stage.InterviewDate && (
                              <div
                                style={{
                                  fontSize: 10,
                                  color: "#6b7280",
                                  marginTop: 2,
                                }}
                              > 
                              {/* Scheduled By:<br /> */}
                                {formatDisplayDate(stage.InterviewDate)}
                                {stage.InterviewTime
                                  ? ` · ${stage.InterviewTime}`
                                  : ""}
                                  
                              </div>
                            )}
                          </div>

                          {/* Right Content */}
                          <div
                            style={{
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "flex-end",
                              gap: 4,
                            }}
                          >
                            <span
                              style={{
                                background: badgeBg,
                                color: badgeTextColor,
                                fontWeight: 600,
                                fontSize: 9,
                                padding: "2px 8px",
                                borderRadius: 12,
                              }}
                            >
                              {badgeText}
                            </span>

                            {/* {!!stage.InterviewedBy && (
        <div
          style={{
            fontSize: 10,
            color: "#6b7280",
             textAlign: "center",
              width: "100%",
          }}
        >
          Interviewed By:<br></br> {stage.InterviewedBy}
        </div> */}
                            {!!stage.InterviewedBy && (
                              <div
                                style={{
                                  fontSize: 10,
                                  color: "#6b7280",
                                  textAlign: "center",
                                  width: "100%",
                                }}
                              >
                                Interviewed By:
                                <br />
                                {stage.InterviewedBy}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div style={{ fontSize: 11, color: "#6b7280" }}>
                No interview journey found
              </div>
            )}
          </div>


        </div>
      </div>
    </div>
  );
};

export default CandidateViewPage;