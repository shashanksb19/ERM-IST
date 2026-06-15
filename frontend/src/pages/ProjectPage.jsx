import { useState, useEffect, useRef } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { Pencil, Trash2, Plus, Check, ChevronDown, ChevronUp, ChevronLeft, ChevronRight, ArrowLeft, Lock } from "lucide-react"
import Navbar from "../components/Navbar"
import { getProject } from "../api/client"

// ─── Design tokens ────────────────────────────────────────────────────────────
const T = "#1D9E75"
const AMB = "#BA7517"
const RED = "#A32D2D"
const BDR = "#E2E8F0"
const BG = "#F8F9FA"
const NAVY = "#0C3547"

// ─── Workflow sidebar data ────────────────────────────────────────────────────
const STEPS = [
  { id: 1, label: "Project Setup", status: "approved" },
  { id: 2, label: "Project Activities", status: "approved" },
  { id: 3, label: "Resources", status: "approved" },
  { id: 4, label: "Interaction Matrix", status: "approved" },
  { id: 5, label: "Methodology", status: "pending" },
  { id: 6, label: "Intensity & Sensitivity", status: "not_started" },
  { id: 7, label: "Potential Impacts", status: "not_started" },
  { id: 8, label: "Baseline", status: "not_started" },
  { id: 9, label: "Assessment Rating", status: "not_started" },
  { id: 10, label: "Unplanned Events", status: "not_started" },
  { id: 11, label: "Export", status: "not_started" },
]

// ─── Activity library ─────────────────────────────────────────────────────────
const LIBRARY = [
  { id: 1,  name: "Site survey and geotechnical investigation", phase: "Pre-Construction", ai: "suggested" },
  { id: 2,  name: "Land clearing and vegetation removal",       phase: "Pre-Construction", ai: "suggested" },
  { id: 3,  name: "Access road construction",                   phase: "Pre-Construction", ai: "review" },
  { id: 4,  name: "Site establishment and laydown areas",       phase: "Pre-Construction", ai: "suggested" },
  { id: 5,  name: "Stormwater drainage installation",           phase: "Pre-Construction", ai: "suggested" },
  { id: 6,  name: "Foundation and civil works",                 phase: "Construction",     ai: "suggested" },
  { id: 7,  name: "Turbine / structure erection",               phase: "Construction",     ai: "suggested" },
  { id: 8,  name: "Electrical cabling and substation works",    phase: "Construction",     ai: "review" },
  { id: 9,  name: "Equipment transport and mobilisation",       phase: "Construction",     ai: "suggested" },
  { id: 10, name: "Commissioning and testing",                  phase: "Construction",     ai: "suggested" },
  { id: 11, name: "Power generation and grid export",           phase: "Operation",        ai: "suggested" },
  { id: 12, name: "Routine maintenance and servicing",          phase: "Operation",        ai: "suggested" },
  { id: 13, name: "Environmental monitoring",                   phase: "Operation",        ai: "review" },
  { id: 14, name: "Workforce accommodation operations",         phase: "Operation",        ai: "suggested" },
  { id: 15, name: "Uncontrolled hydrocarbon release",           phase: "Unplanned Events", ai: "suggested" },
  { id: 16, name: "Structural failure event",                   phase: "Unplanned Events", ai: "suggested" },
  { id: 17, name: "Bushfire ignition",                          phase: "Unplanned Events", ai: "suggested" },
  { id: 18, name: "Major flooding event",                       phase: "Unplanned Events", ai: "review" },
  { id: 19, name: "Hazardous materials spill",                  phase: "Unplanned Events", ai: "suggested" },
]

const ALL_PHASES = ["Pre-Construction", "Construction", "Operation", "Unplanned Events"]

// ─── Resources ────────────────────────────────────────────────────────────────
const INIT_RESOURCES = {
  Physical:   [
    { name: "Topography & landform",    ai: "suggested" },
    { name: "Geology & soils",          ai: "suggested" },
    { name: "Air quality",              ai: "suggested" },
    { name: "Noise & vibration",        ai: "suggested" },
    { name: "Surface water hydrology",  ai: "review" },
    { name: "Groundwater",              ai: "suggested" },
  ],
  Biological: [
    { name: "Terrestrial vegetation & habitat", ai: "suggested" },
    { name: "Terrestrial fauna",                ai: "suggested" },
    { name: "Aquatic ecology",                  ai: "review" },
    { name: "Threatened species",               ai: "suggested" },
  ],
  Biophysical: [],
  Social: [
    { name: "Community health & wellbeing", ai: "suggested" },
    { name: "Visual amenity & landscape",   ai: "suggested" },
    { name: "Cultural heritage",            ai: "review" },
    { name: "Land use & property",          ai: "suggested" },
    { name: "Traffic & transport",          ai: "suggested" },
  ],
}

const RES_COLORS = {
  Physical:   { header: "#0F4C29", light: "#ECFDF5" },
  Biological: { header: "#1D9E75", light: "#ECFDF5" },
  Biophysical:{ header: "#BA7517", light: "#FFFBEB" },
  Social:     { header: "#7C4B0F", light: "#FFF7ED" },
}

// ─── Matrix seed data ─────────────────────────────────────────────────────────
function buildInitialMatrix() {
  const cells = {}
  const seeded = [
    [1,"Topography & landform","ai"],[1,"Geology & soils","ai"],
    [2,"Terrestrial vegetation & habitat","ai"],[2,"Terrestrial fauna","ai"],[2,"Air quality","review"],
    [3,"Topography & landform","ai"],[3,"Noise & vibration","ai"],
    [4,"Topography & landform","manual"],[4,"Geology & soils","ai"],
    [5,"Surface water hydrology","ai"],[5,"Groundwater","review"],
    [6,"Noise & vibration","ai"],[6,"Air quality","ai"],[6,"Geology & soils","review"],
    [7,"Noise & vibration","ai"],[7,"Visual amenity & landscape","ai"],
    [8,"Topography & landform","ai"],[8,"Groundwater","review"],
    [9,"Air quality","ai"],[9,"Noise & vibration","ai"],[9,"Traffic & transport","ai"],
    [10,"Noise & vibration","ai"],[10,"Air quality","ai"],
    [11,"Noise & vibration","ai"],[11,"Community health & wellbeing","ai"],
    [12,"Noise & vibration","ai"],[12,"Aquatic ecology","review"],
    [13,"Terrestrial vegetation & habitat","ai"],[13,"Aquatic ecology","ai"],
    [14,"Community health & wellbeing","ai"],[14,"Traffic & transport","ai"],
    [15,"Groundwater","ai"],[15,"Surface water hydrology","ai"],[15,"Aquatic ecology","ai"],
    [16,"Topography & landform","ai"],[16,"Community health & wellbeing","ai"],
    [17,"Terrestrial vegetation & habitat","ai"],[17,"Air quality","review"],
    [18,"Surface water hydrology","ai"],[18,"Groundwater","ai"],[18,"Aquatic ecology","ai"],
    [19,"Groundwater","ai"],[19,"Surface water hydrology","ai"],
  ]
  LIBRARY.forEach(a => {
    cells[a.id] = {}
    Object.values(INIT_RESOURCES).flat().forEach(r => {
      cells[a.id][r.name] = { checked: false, source: "manual" }
    })
  })
  seeded.forEach(([aid, rname, src]) => {
    if (cells[aid]) cells[aid][rname] = { checked: true, source: src }
  })
  return cells
}

// ─── Methodology data ─────────────────────────────────────────────────────────
const INTENSITY_ROWS = ["Very Low", "Low", "Moderate", "High"]
const DUR_FREQ_COLS  = ["ST Episodic", "ST Continuous", "MT Episodic", "MT Continuous", "LT Episodic", "LT Continuous"]
const MAGNITUDE_GRID = [
  ["Negligible","Negligible","Negligible","Small","Negligible","Small"],
  ["Negligible","Small","Small","Small","Small","Medium"],
  ["Small","Medium","Medium","Medium","Medium","Large"],
  ["Medium","Large","Large","Large","Large","Large"],
]
const SIG_MAG_ROWS = ["Negligible","Small","Medium","Large"]
const SIG_SENS_COLS = ["Low","Medium","High"]
const SIGNIFICANCE_GRID = [
  ["Negligible","Negligible","Low"],
  ["Low","Low","Moderate"],
  ["Low","Moderate","High"],
  ["Moderate","High","High"],
]

function magColor(v) {
  if (v === "Negligible") return { bg: "#F1F5F9", color: "#64748b" }
  if (v === "Small")      return { bg: "#ECFDF5", color: T }
  if (v === "Medium")     return { bg: "#FFFBEB", color: AMB }
  return { bg: "#FEF2F2", color: RED }
}

// ─── Shared UI atoms ──────────────────────────────────────────────────────────
function AiBadge({ type }) {
  if (!type) return null
  const isReview = type === "review"
  return (
    <span style={{
      fontSize: 10, fontWeight: 600, padding: "1px 7px", borderRadius: 10,
      background: isReview ? "#FFFBEB" : "#ECFDF5",
      color: isReview ? AMB : T,
      border: `1px solid ${isReview ? "#FDE68A" : "#6EE7B7"}`,
      whiteSpace: "nowrap",
    }}>
      {isReview ? "Review" : "AI suggested"}
    </span>
  )
}

function StatusBadge({ status }) {
  const cfg = {
    approved:    { label: "Approved",        bg: "#ECFDF5", color: T,       border: "#6EE7B7" },
    pending:     { label: "Pending Approval", bg: "#FFFBEB", color: AMB,    border: "#FDE68A" },
    not_started: { label: "Not Started",      bg: "#F1F5F9", color: "#64748b", border: BDR },
  }
  const c = cfg[status] || cfg.not_started
  return (
    <span style={{
      fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 10,
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
    }}>
      {c.label}
    </span>
  )
}

// ─── Step navigation bar (top + bottom) ──────────────────────────────────────
function StepNav({ activeStep, onStep, border }) {
  const prev = STEPS.find(s => s.id === activeStep - 1)
  const next = STEPS.find(s => s.id === activeStep + 1)

  const btnBase = {
    display: "flex", alignItems: "center", gap: 6,
    padding: "7px 14px", borderRadius: 8, fontSize: 12, fontWeight: 600,
    cursor: "pointer", border: `1px solid ${BDR}`, background: "white",
    color: "#475569", transition: "all 0.15s", fontFamily: "inherit",
    lineHeight: 1,
  }
  const btnHover = { background: BG, borderColor: "#cbd5e1", color: NAVY }

  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "10px 32px", background: "white",
      borderTop: border === "top" ? "none" : `1px solid ${BDR}`,
      borderBottom: border === "top" ? `1px solid ${BDR}` : "none",
    }}>
      {prev ? (
        <button
          onClick={() => onStep(prev.id)}
          style={btnBase}
          onMouseEnter={e => Object.assign(e.currentTarget.style, btnHover)}
          onMouseLeave={e => Object.assign(e.currentTarget.style, btnBase)}
        >
          <ChevronLeft size={14} />
          <span>{prev.label}</span>
        </button>
      ) : <div />}

      <span style={{ fontSize: 11, color: "#94a3b8", fontWeight: 500 }}>
        Step {activeStep} of {STEPS.length}
      </span>

      {next ? (
        <button
          onClick={() => onStep(next.id)}
          style={{ ...btnBase, background: next.status === "not_started" ? BG : T, borderColor: next.status === "not_started" ? BDR : T, color: next.status === "not_started" ? "#475569" : "white" }}
          onMouseEnter={e => {
            if (next.status !== "not_started") return
            Object.assign(e.currentTarget.style, { background: BG, borderColor: "#cbd5e1", color: NAVY })
          }}
          onMouseLeave={e => {
            if (next.status !== "not_started") return
            Object.assign(e.currentTarget.style, { background: BG, borderColor: BDR, color: "#475569" })
          }}
        >
          <span>{next.label}</span>
          <ChevronRight size={14} />
        </button>
      ) : <div />}
    </div>
  )
}

// ─── Workflow sidebar ─────────────────────────────────────────────────────────
function Sidebar({ activeStep, onStep, project }) {
  return (
    <aside style={{
      width: 248, flexShrink: 0, background: "white", borderRight: `1px solid ${BDR}`,
      display: "flex", flexDirection: "column", overflowY: "auto",
    }}>
      {/* Project name */}
      <div style={{ padding: "16px 16px 12px", borderBottom: `1px solid ${BDR}` }}>
        <p style={{ fontSize: 11, fontWeight: 600, color: T, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 4 }}>
          Project
        </p>
        <p style={{ fontSize: 13, fontWeight: 700, color: NAVY, lineHeight: 1.3 }}>
          {project?.name || "Loading…"}
        </p>
        <p style={{ fontSize: 11, color: "#64748b", marginTop: 2 }}>
          {project?.project_number}
        </p>
      </div>

      {/* Workflow label */}
      <div style={{ padding: "12px 16px 8px" }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: "#94a3b8", textTransform: "uppercase", letterSpacing: "0.12em" }}>
          Workflow
        </p>
      </div>

      {/* Step tiles */}
      <div style={{ flex: 1 }}>
        {STEPS.map(step => {
          const isActive = activeStep === step.id
          const isLocked = step.status === "not_started"
          return (
            <div
              key={step.id}
              onClick={() => onStep(step.id)}
              style={{
                display: "flex", alignItems: "center", gap: 10,
                padding: "10px 16px", cursor: "pointer",
                borderLeft: isActive ? `3px solid ${T}` : "3px solid transparent",
                background: isActive ? "#F0FDF9" : "transparent",
                transition: "background 0.15s",
              }}
            >
              {/* Step number circle */}
              <div style={{
                width: 26, height: 26, borderRadius: "50%", flexShrink: 0,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700,
                background: isActive ? T : step.status === "approved" ? T : step.status === "pending" ? AMB : BDR,
                color: step.status === "not_started" ? "#94a3b8" : "white",
              }}>
                {isLocked ? <Lock size={11} /> : step.id}
              </div>

              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{
                  fontSize: 12, fontWeight: isActive ? 700 : 500,
                  color: isActive ? NAVY : "#475569",
                  lineHeight: 1.3, marginBottom: 2,
                }}>
                  {step.label}
                </p>
                <StatusBadge status={step.status} />
              </div>
            </div>
          )
        })}
      </div>
    </aside>
  )
}

// ─── Page 0: Project Setup overview ──────────────────────────────────────────
function ProjectSetupStep({ project }) {
  if (!project) return <div style={{ padding: 32, color: "#94a3b8" }}>Loading…</div>
  const row = (label, val) => val ? (
    <div style={{ display: "flex", gap: 12, padding: "10px 0", borderBottom: `1px solid ${BDR}` }}>
      <span style={{ fontSize: 13, color: "#64748b", width: 200, flexShrink: 0 }}>{label}</span>
      <span style={{ fontSize: 13, color: NAVY, fontWeight: 500 }}>{val}</span>
    </div>
  ) : null
  return (
    <div style={{ padding: 32, maxWidth: 680 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: NAVY, marginBottom: 4 }}>Project Setup</h2>
      <p style={{ fontSize: 13, color: "#64748b", marginBottom: 28 }}>Overview of the project configuration</p>
      <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, padding: "0 20px" }}>
        {row("Project Name", project.name)}
        {row("Project Number", project.project_number)}
        {row("Client Name", project.client_name)}
        {row("Country / Location", project.country)}
        {row("Industry", project.industry)}
        {row("Sub-Industry", project.sub_industry)}
        {row("Partner in Charge", project.pic_name)}
        {row("Project Manager", project.pm_name)}
        {row("ESIA Owner / IA Lead", project.ia_lead_name)}
        {row("Date Open", project.date_open)}
        {row("Draft Due Date", project.draft_due)}
        {row("Client Filing Date", project.filing_date)}
        {row("SharePoint URL", project.sharepoint_url)}
        {row("Phases", (project.phases || []).join(", "))}
      </div>
    </div>
  )
}

// ─── Page 1: Project Activities ───────────────────────────────────────────────
function ActivitiesStep() {
  const [search, setSearch] = useState("")
  const [confirmed, setConfirmed] = useState(new Set(LIBRARY.map(a => a.id)))
  const [collapsed, setCollapsed] = useState({})
  const [editing, setEditing] = useState(null)
  const [editVal, setEditVal] = useState("")
  const [activities, setActivities] = useState(LIBRARY.map(a => ({ ...a })))
  const [approved, setApproved] = useState(false)

  const filtered = activities.filter(a =>
    a.name.toLowerCase().includes(search.toLowerCase()) ||
    a.phase.toLowerCase().includes(search.toLowerCase())
  )

  function toggleConfirmed(id) {
    setConfirmed(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function deleteActivity(id) {
    setActivities(prev => prev.filter(a => a.id !== id))
    setConfirmed(prev => { const n = new Set(prev); n.delete(id); return n })
  }

  function startEdit(a) { setEditing(a.id); setEditVal(a.name) }
  function saveEdit(id) {
    setActivities(prev => prev.map(a => a.id === id ? { ...a, name: editVal } : a))
    setEditing(null)
  }

  function addActivity(phase) {
    const id = Date.now()
    setActivities(prev => [...prev, { id, name: "New activity", phase, ai: null }])
    setConfirmed(prev => new Set([...prev, id]))
    setEditing(id)
    setEditVal("New activity")
  }

  const confirmedByPhase = ALL_PHASES.map(phase => ({
    phase,
    items: activities.filter(a => confirmed.has(a.id) && a.phase === phase),
  }))

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: NAVY }}>Project Activities &amp; Unplanned Events</h2>
          <p style={{ fontSize: 13, color: "#64748b", marginTop: 2 }}>Select activities from the library and confirm them for this project.</p>
        </div>
        {approved && (
          <span style={{ fontSize: 12, fontWeight: 600, padding: "4px 12px", borderRadius: 20, background: "#ECFDF5", color: T, border: `1px solid #6EE7B7` }}>
            ✓ Activities Approved
          </span>
        )}
      </div>

      {/* Activity Library */}
      <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, marginBottom: 24 }}>
        <div style={{ padding: "14px 16px", borderBottom: `1px solid ${BDR}` }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: NAVY, marginBottom: 8 }}>Activity Library</p>
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search activities…"
            style={{
              width: "100%", padding: "7px 12px", borderRadius: 8, border: `1px solid ${BDR}`,
              fontSize: 13, color: NAVY, outline: "none", boxSizing: "border-box",
              fontFamily: "inherit",
            }}
          />
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: BG, borderBottom: `1px solid ${BDR}` }}>
                <th style={{ padding: "8px 16px", textAlign: "left", fontWeight: 600, color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em" }}>Activity Name</th>
                <th style={{ padding: "8px 16px", textAlign: "left", fontWeight: 600, color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", width: 160 }}>Phase</th>
                <th style={{ padding: "8px 16px", textAlign: "left", fontWeight: 600, color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", width: 120 }}>AI</th>
                <th style={{ padding: "8px 16px", textAlign: "center", fontWeight: 600, color: "#64748b", fontSize: 11, textTransform: "uppercase", letterSpacing: "0.05em", width: 80 }}>Include</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((a, i) => (
                <tr key={a.id} style={{ borderBottom: `1px solid ${BDR}`, background: i % 2 === 0 ? "white" : "#FAFBFC" }}>
                  <td style={{ padding: "9px 16px", color: NAVY }}>{a.name}</td>
                  <td style={{ padding: "9px 16px" }}>
                    <span style={{ fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 10, background: "#F1F5F9", color: "#475569" }}>
                      {a.phase}
                    </span>
                  </td>
                  <td style={{ padding: "9px 16px" }}><AiBadge type={a.ai} /></td>
                  <td style={{ padding: "9px 16px", textAlign: "center" }}>
                    <div
                      onClick={() => toggleConfirmed(a.id)}
                      style={{
                        width: 20, height: 20, borderRadius: 4, border: `2px solid ${confirmed.has(a.id) ? T : BDR}`,
                        background: confirmed.has(a.id) ? T : "white",
                        display: "inline-flex", alignItems: "center", justifyContent: "center",
                        cursor: "pointer", transition: "all 0.15s",
                      }}
                    >
                      {confirmed.has(a.id) && <Check size={11} color="white" strokeWidth={3} />}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Confirmed Activities */}
      <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12 }}>
        <div style={{ padding: "14px 20px", borderBottom: `1px solid ${BDR}`, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <p style={{ fontSize: 13, fontWeight: 700, color: NAVY }}>
            Confirmed Project Activities
            <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 500, color: "#64748b" }}>
              ({[...confirmed].length} total)
            </span>
          </p>
          <div
            onClick={() => setApproved(true)}
            style={{
              padding: "6px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
              background: approved ? "#ECFDF5" : T, color: approved ? T : "white",
              border: `1px solid ${approved ? "#6EE7B7" : T}`, transition: "all 0.2s",
            }}
          >
            {approved ? "✓ Approved" : "Approve Activities"}
          </div>
        </div>

        {confirmedByPhase.map(({ phase, items }) => {
          const isOpen = !collapsed[phase]
          return (
            <div key={phase} style={{ borderBottom: `1px solid ${BDR}` }}>
              <div
                onClick={() => setCollapsed(p => ({ ...p, [phase]: isOpen }))}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 20px", cursor: "pointer", background: "#FAFBFC",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontSize: 13, fontWeight: 600, color: NAVY }}>{phase}</span>
                  <span style={{
                    fontSize: 11, fontWeight: 600, padding: "1px 7px", borderRadius: 10,
                    background: "#F1F5F9", color: "#475569",
                  }}>
                    {items.length}
                  </span>
                </div>
                {isOpen ? <ChevronUp size={15} color="#94a3b8" /> : <ChevronDown size={15} color="#94a3b8" />}
              </div>

              {isOpen && (
                <div style={{ padding: "0 20px 8px" }}>
                  {items.map((a, i) => (
                    <div key={a.id} style={{
                      display: "flex", alignItems: "center", gap: 10, padding: "8px 0",
                      borderBottom: i < items.length - 1 ? `1px solid ${BDR}` : "none",
                    }}>
                      <span style={{ fontSize: 11, color: "#94a3b8", width: 20, textAlign: "right", flexShrink: 0 }}>
                        {i + 1}
                      </span>
                      {editing === a.id ? (
                        <input
                          autoFocus
                          value={editVal}
                          onChange={e => setEditVal(e.target.value)}
                          onBlur={() => saveEdit(a.id)}
                          onKeyDown={e => e.key === "Enter" && saveEdit(a.id)}
                          style={{
                            flex: 1, padding: "4px 8px", borderRadius: 6, border: `1.5px solid ${T}`,
                            fontSize: 13, color: NAVY, outline: "none", fontFamily: "inherit",
                          }}
                        />
                      ) : (
                        <span style={{ flex: 1, fontSize: 13, color: NAVY }}>{a.name}</span>
                      )}
                      <span style={{
                        fontSize: 10, fontWeight: 600, padding: "1px 7px", borderRadius: 10,
                        background: "#F1F5F9", color: "#64748b", flexShrink: 0,
                      }}>
                        {a.phase}
                      </span>
                      <button
                        onClick={() => startEdit(a)}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 4, color: "#94a3b8", lineHeight: 0 }}
                      >
                        <Pencil size={13} />
                      </button>
                      <button
                        onClick={() => deleteActivity(a.id)}
                        style={{ background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 4, color: RED, lineHeight: 0 }}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                  <div
                    onClick={() => addActivity(phase)}
                    style={{ display: "inline-flex", alignItems: "center", gap: 5, marginTop: 6, fontSize: 12, color: T, cursor: "pointer", fontWeight: 600 }}
                  >
                    <Plus size={13} /> Add activity
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Page 2: Resources ────────────────────────────────────────────────────────
function ResourcesStep() {
  const [resources, setResources] = useState(
    Object.fromEntries(
      Object.entries(INIT_RESOURCES).map(([cat, items]) => [cat, items.map(r => ({ ...r }))])
    )
  )
  const [newInput, setNewInput] = useState({ Physical: "", Biological: "", Biophysical: "", Social: "" })
  const [applied, setApplied] = useState({ Physical: false, Biological: false, Biophysical: false, Social: false })

  function addResource(cat) {
    const val = newInput[cat].trim()
    if (!val) return
    setResources(prev => ({ ...prev, [cat]: [...prev[cat], { name: val, ai: null }] }))
    setNewInput(prev => ({ ...prev, [cat]: "" }))
  }

  function removeResource(cat, idx) {
    setResources(prev => ({ ...prev, [cat]: prev[cat].filter((_, i) => i !== idx) }))
  }

  return (
    <div style={{ padding: 32 }}>
      <h2 style={{ fontSize: 20, fontWeight: 700, color: NAVY, marginBottom: 4 }}>Resources</h2>
      <p style={{ fontSize: 13, color: "#64748b", marginBottom: 24 }}>
        Define the environmental and social resources that will be assessed across all project activities.
      </p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        {Object.entries(resources).map(([cat, items]) => {
          const cfg = RES_COLORS[cat]
          const isApplied = applied[cat]
          return (
            <div key={cat} style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column" }}>
              {/* Column header */}
              <div style={{ background: cfg.header, padding: "12px 14px" }}>
                <p style={{ fontSize: 13, fontWeight: 700, color: "white" }}>{cat}</p>
                <p style={{ fontSize: 10, color: "rgba(255,255,255,0.7)", marginTop: 1 }}>{items.length} resources</p>
              </div>

              {/* Resource list */}
              <div style={{ flex: 1, padding: "12px 14px", minHeight: 120 }}>
                {items.length === 0 && (
                  <p style={{ fontSize: 12, color: "#94a3b8", fontStyle: "italic" }}>Optional — no resources added</p>
                )}
                {items.map((r, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 6, marginBottom: 8 }}>
                    <span style={{ color: cfg.header, marginTop: 2, flexShrink: 0 }}>•</span>
                    <div style={{ flex: 1 }}>
                      <span style={{ fontSize: 12, color: NAVY, lineHeight: 1.4 }}>{r.name}</span>
                      {r.ai && (
                        <div style={{ marginTop: 2 }}>
                          <AiBadge type={r.ai} />
                        </div>
                      )}
                    </div>
                    <button
                      onClick={() => removeResource(cat, i)}
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 2, color: "#cbd5e1", lineHeight: 0, flexShrink: 0 }}
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Add input */}
              <div style={{ padding: "0 14px 12px" }}>
                <div style={{ display: "flex", gap: 4 }}>
                  <input
                    value={newInput[cat]}
                    onChange={e => setNewInput(p => ({ ...p, [cat]: e.target.value }))}
                    onKeyDown={e => e.key === "Enter" && addResource(cat)}
                    placeholder="Add resource…"
                    style={{
                      flex: 1, padding: "5px 8px", borderRadius: 6, border: `1px solid ${BDR}`,
                      fontSize: 11, color: NAVY, outline: "none", fontFamily: "inherit",
                    }}
                  />
                  <button
                    onClick={() => addResource(cat)}
                    style={{
                      background: cfg.header, border: "none", borderRadius: 6, padding: "5px 8px",
                      cursor: "pointer", color: "white", lineHeight: 0,
                    }}
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </div>

              {/* Apply button */}
              <div style={{ padding: "0 14px 14px" }}>
                <div
                  onClick={() => setApplied(p => ({ ...p, [cat]: true }))}
                  style={{
                    width: "100%", padding: "7px 0", borderRadius: 8, fontSize: 12, fontWeight: 600,
                    textAlign: "center", cursor: "pointer", transition: "all 0.2s",
                    background: isApplied ? "#ECFDF5" : cfg.header,
                    color: isApplied ? T : "white",
                    border: `1px solid ${isApplied ? "#6EE7B7" : cfg.header}`,
                  }}
                >
                  {isApplied ? "✓ Applied" : "Apply Resources"}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Page 3: Interaction Matrix ───────────────────────────────────────────────
function MatrixStep() {
  const [filterCat, setFilterCat] = useState("Physical")
  const [matrix, setMatrix] = useState(buildInitialMatrix)
  const [groupApproved, setGroupApproved] = useState({})

  const cats = ["Physical", "Biological", "Biophysical", "Social"]
  const visibleResources = INIT_RESOURCES[filterCat] || []
  const confirmedActivities = LIBRARY

  function toggleCell(actId, resName) {
    setMatrix(prev => ({
      ...prev,
      [actId]: {
        ...prev[actId],
        [resName]: {
          ...prev[actId][resName],
          checked: !prev[actId]?.[resName]?.checked,
          source: prev[actId]?.[resName]?.checked ? "manual" : "manual",
        },
      },
    }))
  }

  const dotColor = (source) => {
    if (source === "ai") return T
    if (source === "review") return AMB
    return "#CBD5E1"
  }

  return (
    <div style={{ padding: 32 }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 20 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: NAVY, marginBottom: 4 }}>Interaction Matrix</h2>
          <p style={{ fontSize: 13, color: "#64748b" }}>Map project activities against environmental and social resources.</p>
        </div>
        {/* Legend */}
        <div style={{ display: "flex", gap: 14, fontSize: 11, color: "#64748b" }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: T, display: "inline-block" }} />
            AI-suggested
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: AMB, display: "inline-block" }} />
            Review recommended
          </span>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", border: "1.5px solid #CBD5E1", display: "inline-block" }} />
            Manual entry
          </span>
        </div>
      </div>

      {/* Filter pills + submit */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
        <div style={{ display: "flex", gap: 6 }}>
          {cats.map(cat => (
            <div
              key={cat}
              onClick={() => setFilterCat(cat)}
              style={{
                padding: "5px 14px", borderRadius: 20, fontSize: 12, fontWeight: 600, cursor: "pointer",
                background: filterCat === cat ? T : "white",
                color: filterCat === cat ? "white" : "#475569",
                border: `1px solid ${filterCat === cat ? T : BDR}`,
                transition: "all 0.15s",
              }}
            >
              {cat}
            </div>
          ))}
        </div>
        <div
          onClick={() => setGroupApproved(p => ({ ...p, [filterCat]: true }))}
          style={{
            padding: "5px 16px", borderRadius: 8, fontSize: 12, fontWeight: 600, cursor: "pointer",
            background: groupApproved[filterCat] ? "#ECFDF5" : T,
            color: groupApproved[filterCat] ? T : "white",
            border: `1px solid ${groupApproved[filterCat] ? "#6EE7B7" : T}`,
          }}
        >
          {groupApproved[filterCat] ? "✓ Approved" : `Submit ${filterCat}`}
        </div>
      </div>

      {/* Matrix table */}
      <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
          <thead>
            <tr style={{ background: BG }}>
              <th style={{
                padding: "10px 14px", textAlign: "left", fontWeight: 700, color: NAVY,
                borderBottom: `1px solid ${BDR}`, borderRight: `1px solid ${BDR}`,
                minWidth: 220, position: "sticky", left: 0, background: BG, zIndex: 2,
              }}>
                Activity
              </th>
              <th style={{
                padding: "10px 8px", textAlign: "center", fontWeight: 600, color: "#64748b",
                borderBottom: `1px solid ${BDR}`, borderRight: `1px solid ${BDR}`,
                minWidth: 70, fontSize: 10, textTransform: "uppercase",
              }}>
                Phase
              </th>
              {visibleResources.map(r => (
                <th key={r.name} style={{
                  padding: "8px 6px", textAlign: "center", fontWeight: 600, color: "#475569",
                  borderBottom: `1px solid ${BDR}`, borderRight: `1px solid ${BDR}`,
                  minWidth: 80, fontSize: 10, lineHeight: 1.3,
                }}>
                  {r.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ALL_PHASES.map(phase => {
              const phaseActivities = confirmedActivities.filter(a => a.phase === phase)
              if (phaseActivities.length === 0) return null
              return [
                <tr key={`hdr-${phase}`}>
                  <td colSpan={visibleResources.length + 2} style={{
                    padding: "6px 14px", background: "#F8FAFC", fontSize: 11, fontWeight: 700,
                    color: "#475569", textTransform: "uppercase", letterSpacing: "0.08em",
                    borderBottom: `1px solid ${BDR}`,
                  }}>
                    {phase}
                  </td>
                </tr>,
                ...phaseActivities.map((a, i) => (
                  <tr key={a.id} style={{ background: i % 2 === 0 ? "white" : "#FAFBFC" }}>
                    <td style={{
                      padding: "8px 14px", color: NAVY, fontWeight: 500,
                      borderBottom: `1px solid ${BDR}`, borderRight: `1px solid ${BDR}`,
                      position: "sticky", left: 0, background: i % 2 === 0 ? "white" : "#FAFBFC", zIndex: 1,
                    }}>
                      {a.name}
                    </td>
                    <td style={{
                      padding: "8px 6px", textAlign: "center",
                      borderBottom: `1px solid ${BDR}`, borderRight: `1px solid ${BDR}`,
                    }}>
                      <span style={{
                        fontSize: 9, fontWeight: 600, padding: "1px 5px", borderRadius: 8,
                        background: "#F1F5F9", color: "#64748b",
                      }}>
                        {phase.split(" ")[0]}
                      </span>
                    </td>
                    {visibleResources.map(r => {
                      const cell = matrix[a.id]?.[r.name] || { checked: false, source: "manual" }
                      return (
                        <td key={r.name} style={{
                          padding: "8px 6px", textAlign: "center",
                          borderBottom: `1px solid ${BDR}`, borderRight: `1px solid ${BDR}`,
                        }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                            <div
                              onClick={() => toggleCell(a.id, r.name)}
                              style={{
                                width: 16, height: 16, borderRadius: 3,
                                border: `1.5px solid ${cell.checked ? T : BDR}`,
                                background: cell.checked ? T : "white",
                                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                                transition: "all 0.1s",
                              }}
                            >
                              {cell.checked && <Check size={9} color="white" strokeWidth={3} />}
                            </div>
                            <span style={{
                              width: 6, height: 6, borderRadius: "50%",
                              background: cell.checked ? dotColor(cell.source) : "transparent",
                              border: cell.checked ? "none" : `1px solid ${BDR}`,
                              display: "inline-block",
                            }} />
                          </div>
                        </td>
                      )
                    })}
                  </tr>
                )),
              ]
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// ─── Page 4: Methodology ─────────────────────────────────────────────────────
function MethodologyStep() {
  const [viewAs, setViewAs] = useState("SME")
  const [reversibility, setReversibility] = useState(false)

  const DURATION_DEFS = [
    { category: "Short-term",  definition: "Less than 1 year, effects cease after the activity ends" },
    { category: "Medium-term", definition: "1–10 years, effects persist beyond the activity" },
    { category: "Long-term",   definition: "Greater than 10 years, potentially permanent effects" },
  ]
  const FREQ_DEFS = [
    { category: "Episodic",   definition: "Intermittent — discrete short-duration events, not continuous" },
    { category: "Continuous", definition: "Ongoing throughout the duration of a project phase" },
  ]

  function DefTable({ rows, cols }) {
    return (
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ background: BG }}>
            {cols.map(c => (
              <th key={c} style={{
                padding: "8px 14px", textAlign: "left", fontWeight: 700, color: "#475569",
                border: `1px solid ${BDR}`, fontSize: 11, textTransform: "uppercase",
              }}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              <td style={{ padding: "9px 14px", fontWeight: 600, color: NAVY, border: `1px solid ${BDR}`, width: 140 }}>{row.category}</td>
              <td style={{ padding: "9px 14px", color: "#475569", border: `1px solid ${BDR}` }}>{row.definition}</td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  return (
    <div style={{ padding: 32 }}>
      {/* Header with role picker + status badge */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 700, color: NAVY, marginBottom: 4 }}>Methodology</h2>
          <p style={{ fontSize: 13, color: "#64748b" }}>Define assessment methodology: duration, frequency, magnitude and significance.</p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ position: "relative" }}>
            <select
              value={viewAs}
              onChange={e => setViewAs(e.target.value)}
              style={{
                padding: "6px 28px 6px 10px", borderRadius: 8, border: `1px solid ${BDR}`,
                fontSize: 12, fontWeight: 600, color: NAVY, background: "white",
                appearance: "none", cursor: "pointer", fontFamily: "inherit", outline: "none",
              }}
            >
              <option>SME</option>
              <option>ESIA Owner</option>
            </select>
            <ChevronDown size={12} style={{ position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", color: "#94a3b8" }} />
          </div>
          <span style={{
            fontSize: 11, fontWeight: 600, padding: "4px 10px", borderRadius: 10,
            background: "#FFFBEB", color: AMB, border: `1px solid #FDE68A`,
          }}>
            Pending ESIA Owner approval
          </span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

        {/* Reversibility Assessment */}
        <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <p style={{ fontSize: 13, fontWeight: 700, color: NAVY }}>Reversibility Assessment</p>
              <p style={{ fontSize: 12, color: "#64748b", marginTop: 1 }}>Enable to include reversibility scoring in the significance determination.</p>
            </div>
            <div
              onClick={() => setReversibility(v => !v)}
              style={{
                width: 42, height: 22, borderRadius: 11, cursor: "pointer", transition: "background 0.2s",
                background: reversibility ? T : BDR, position: "relative",
              }}
            >
              <div style={{
                position: "absolute", top: 3, left: reversibility ? 23 : 3,
                width: 16, height: 16, borderRadius: "50%", background: "white",
                transition: "left 0.2s", boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
              }} />
            </div>
          </div>
          {reversibility && (
            <div style={{ padding: "0 20px 16px", borderTop: `1px solid ${BDR}` }}>
              <p style={{ fontSize: 12, color: "#64748b", marginTop: 12 }}>
                Reversibility will be scored as: Reversible (R) · Partially Reversible (PR) · Irreversible (IR)
              </p>
            </div>
          )}
        </div>

        {/* Duration Definitions */}
        <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${BDR}` }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: NAVY }}>Duration Definitions</p>
          </div>
          <div style={{ padding: 20 }}>
            <DefTable rows={DURATION_DEFS} cols={["Duration Category", "Definition"]} />
          </div>
        </div>

        {/* Frequency Definitions */}
        <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${BDR}` }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: NAVY }}>Frequency Definitions</p>
          </div>
          <div style={{ padding: 20 }}>
            <DefTable rows={FREQ_DEFS} cols={["Frequency Category", "Definition"]} />
          </div>
        </div>

        {/* Magnitude Matrix */}
        <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${BDR}` }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: NAVY }}>Magnitude Matrix</p>
            <p style={{ fontSize: 12, color: "#64748b", marginTop: 1 }}>Intensity × Duration/Frequency = Magnitude</p>
          </div>
          <div style={{ padding: 20, overflowX: "auto" }}>
            <table style={{ borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr>
                  <th style={{ padding: "8px 14px", border: `1px solid ${BDR}`, background: BG, color: "#475569", fontWeight: 700, textAlign: "left", fontSize: 11 }}>
                    Intensity ↓ / Duration &amp; Frequency →
                  </th>
                  {DUR_FREQ_COLS.map(c => (
                    <th key={c} style={{ padding: "8px 10px", border: `1px solid ${BDR}`, background: BG, color: "#475569", fontWeight: 600, textAlign: "center", fontSize: 11, minWidth: 100 }}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {INTENSITY_ROWS.map((row, ri) => (
                  <tr key={row}>
                    <td style={{ padding: "9px 14px", border: `1px solid ${BDR}`, background: BG, fontWeight: 700, color: NAVY, fontSize: 12 }}>
                      {row}
                    </td>
                    {MAGNITUDE_GRID[ri].map((val, ci) => {
                      const c = magColor(val)
                      return (
                        <td key={ci} style={{
                          padding: "9px 10px", border: `1px solid ${BDR}`, textAlign: "center",
                          fontSize: 12, fontWeight: 600, background: c.bg, color: c.color,
                        }}>
                          {val}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Significance Matrix */}
        <div style={{ background: "white", border: `1px solid ${BDR}`, borderRadius: 12, overflow: "hidden" }}>
          <div style={{ padding: "14px 20px", borderBottom: `1px solid ${BDR}` }}>
            <p style={{ fontSize: 13, fontWeight: 700, color: NAVY }}>Significance Matrix</p>
            <p style={{ fontSize: 12, color: "#64748b", marginTop: 1 }}>Magnitude × Receptor Sensitivity = Significance</p>
          </div>
          <div style={{ padding: 20 }}>
            <table style={{ borderCollapse: "collapse", fontSize: 12 }}>
              <thead>
                <tr>
                  <th style={{ padding: "8px 14px", border: `1px solid ${BDR}`, background: BG, color: "#475569", fontWeight: 700, textAlign: "left", fontSize: 11 }}>
                    Magnitude ↓ / Sensitivity →
                  </th>
                  {SIG_SENS_COLS.map(c => (
                    <th key={c} style={{ padding: "8px 28px", border: `1px solid ${BDR}`, background: BG, color: "#475569", fontWeight: 600, textAlign: "center", fontSize: 11 }}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SIG_MAG_ROWS.map((row, ri) => {
                  const rc = magColor(row)
                  return (
                    <tr key={row}>
                      <td style={{ padding: "9px 14px", border: `1px solid ${BDR}`, fontWeight: 700, fontSize: 12, background: rc.bg, color: rc.color }}>
                        {row}
                      </td>
                      {SIGNIFICANCE_GRID[ri].map((val, ci) => {
                        const c = magColor(val)
                        return (
                          <td key={ci} style={{
                            padding: "9px 28px", border: `1px solid ${BDR}`,
                            textAlign: "center", fontWeight: 700, fontSize: 12,
                            background: c.bg, color: c.color,
                          }}>
                            {val}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Placeholder step ─────────────────────────────────────────────────────────
function PlaceholderStep({ step }) {
  return (
    <div style={{ padding: 32, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 400 }}>
      <div style={{
        width: 48, height: 48, borderRadius: "50%", background: "#F1F5F9",
        display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 16,
      }}>
        <Lock size={20} color="#94a3b8" />
      </div>
      <h3 style={{ fontSize: 16, fontWeight: 700, color: NAVY, marginBottom: 6 }}>{step.label}</h3>
      <p style={{ fontSize: 13, color: "#94a3b8", textAlign: "center", maxWidth: 320 }}>
        This section is not yet available. Complete the earlier workflow steps to unlock it.
      </p>
    </div>
  )
}

// ─── Main ProjectPage ─────────────────────────────────────────────────────────
export default function ProjectPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [project, setProject] = useState(null)
  const [activeStep, setActiveStep] = useState(2)
  const mainRef = useRef(null)

  useEffect(() => {
    getProject(id).then(setProject).catch(() => navigate("/dashboard"))
  }, [id])

  function goToStep(stepId) {
    setActiveStep(stepId)
    if (mainRef.current) mainRef.current.scrollTop = 0
  }

  function renderStep() {
    if (activeStep === 1) return <ProjectSetupStep project={project} />
    if (activeStep === 2) return <ActivitiesStep />
    if (activeStep === 3) return <ResourcesStep />
    if (activeStep === 4) return <MatrixStep />
    if (activeStep === 5) return <MethodologyStep />
    const step = STEPS.find(s => s.id === activeStep)
    return <PlaceholderStep step={step || { label: "Coming soon" }} />
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ fontFamily: "system-ui, sans-serif", background: BG }}>
      <Navbar />

      {/* Sub-header breadcrumb */}
      <div style={{ background: "white", borderBottom: `1px solid ${BDR}`, padding: "8px 20px", display: "flex", alignItems: "center", gap: 8 }}>
        <button
          onClick={() => navigate("/dashboard")}
          style={{ background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 5, color: "#64748b", fontSize: 12, padding: 0, fontFamily: "inherit" }}
        >
          <ArrowLeft size={13} /> All Projects
        </button>
        <span style={{ color: "#CBD5E1", fontSize: 12 }}>/</span>
        <span style={{ fontSize: 12, fontWeight: 600, color: NAVY }}>{project?.name || "Loading…"}</span>
      </div>

      <div style={{ flex: 1, display: "flex", overflow: "hidden" }}>
        <Sidebar activeStep={activeStep} onStep={goToStep} project={project} />
        <main ref={mainRef} style={{ flex: 1, overflowY: "auto", minWidth: 0 }}>
          <StepNav activeStep={activeStep} onStep={goToStep} border="top" />
          {renderStep()}
          <StepNav activeStep={activeStep} onStep={goToStep} border="bottom" />
        </main>
      </div>
    </div>
  )
}
