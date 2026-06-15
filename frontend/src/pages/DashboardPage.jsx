import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { Plus, Clock, Check } from "lucide-react"
import Navbar from "../components/Navbar"
import ProjectCard from "../components/ProjectCard"
import { getProjects } from "../api/client"

const INITIAL_APPROVALS = [
  {
    id: 1,
    title: "Methodology — Water Resources",
    project: "Coastal Wind Farm Development",
    author: "Sarah Miller",
    time: "2 hours ago",
    status: "pending",   // 'pending' | 'approved' | 'changes_suggested'
    commentOpen: false,
    comment: "",
  },
  {
    id: 2,
    title: "Intensity rating — Air Quality",
    project: "Mining Operations EIA",
    author: "Nina Kumar",
    time: "1 day ago",
    status: "pending",
    commentOpen: false,
    comment: "",
  },
  {
    id: 3,
    title: "Mitigation measure — Noise",
    project: "Highway Infrastructure Expansion",
    author: "Robert Williams",
    time: "3 hours ago",
    status: "pending",
    commentOpen: false,
    comment: "",
  },
]

const INITIAL_AUDIT_LOG = [
  { action: "Niki Paille approved Methodology", project: "Coastal Wind Farm", time: "10:22 AM" },
  { action: "John edited Intensity rating", project: "Mining Operations EIA", time: "Yesterday" },
  { action: "Colin Miller created project", project: "Leaf River Wind Farm EIA", time: "2 days ago" },
]

function getCurrentUser() {
  try {
    const u = JSON.parse(localStorage.getItem("ist_user") || "{}")
    return u.full_name || "You"
  } catch {
    return "You"
  }
}

function PendingApprovals({ approvals, onApprove, onToggleComment, onUpdateComment, onSubmitComment, onCancelComment }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center gap-2 mb-4">
        <Clock size={16} className="text-gray-400" />
        <h3 className="font-semibold text-[#0C3547] text-sm">Pending Approvals</h3>
      </div>

      <div>
        {approvals.map((item, i) => (
          <div key={item.id}>
            <div className="py-4">
              <p className="text-sm font-semibold text-gray-800 mb-0.5">{item.title}</p>
              <p className="text-xs text-gray-500 mb-0.5">{item.project}</p>
              <p className="text-xs text-gray-400 mb-3">
                {item.author} · {item.time}
              </p>

              {/* Status or action buttons */}
              {item.status === "approved" && (
                <div className="flex items-center gap-1.5 text-sm text-[#00C898] font-medium">
                  <Check size={14} strokeWidth={2.5} />
                  Approved
                </div>
              )}

              {item.status === "changes_suggested" && (
                <p className="text-sm text-gray-400">Changes suggested</p>
              )}

              {item.status === "pending" && !item.commentOpen && (
                <div className="flex gap-2">
                  <button
                    onClick={() => onApprove(item.id)}
                    className="text-xs border border-gray-300 text-gray-700 px-3 py-1.5 rounded hover:bg-gray-50 hover:border-[#00C898] hover:text-[#00C898] transition-colors"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => onToggleComment(item.id)}
                    className="text-xs border border-gray-300 text-gray-700 px-3 py-1.5 rounded hover:bg-gray-50 transition-colors"
                  >
                    Suggest Changes
                  </button>
                </div>
              )}

              {/* Animated comment section */}
              <div
                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                  item.commentOpen ? "max-h-48 opacity-100 mt-3" : "max-h-0 opacity-0"
                }`}
              >
                <textarea
                  value={item.comment}
                  onChange={(e) => onUpdateComment(item.id, e.target.value)}
                  placeholder="Describe the changes needed…"
                  rows={3}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-[#0C3547] placeholder:text-gray-400 focus:outline-none focus:border-[#00C898] focus:ring-1 focus:ring-[#00C898] resize-none"
                />
                <div className="flex items-center gap-3 mt-2">
                  <button
                    onClick={() => onSubmitComment(item.id)}
                    className="text-xs bg-[#00C898] hover:bg-[#00b386] text-white px-3 py-1.5 rounded font-semibold transition-colors"
                  >
                    Submit
                  </button>
                  <span
                    onClick={() => onCancelComment(item.id)}
                    className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer transition-colors"
                  >
                    Cancel
                  </span>
                </div>
              </div>
            </div>

            {i < approvals.length - 1 && <div className="border-t border-gray-100" />}
          </div>
        ))}
      </div>

      <div className="mt-2 pt-4 border-t border-gray-100">
        <span className="text-sm text-[#00C898] hover:underline cursor-pointer font-medium">
          See more →
        </span>
      </div>
    </div>
  )
}

function AuditLog({ entries }) {
  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 shadow-sm mt-4">
      <h3 className="font-bold text-[#0C3547] text-sm mb-4">Audit Log</h3>
      <div className="space-y-4">
        {entries.map((item, i) => (
          <div key={i} className={i === 0 && item._new ? "animate-pulse-once" : ""}>
            <p className="text-sm text-gray-800 font-medium">{item.action}</p>
            <p className="text-xs text-gray-400 mt-0.5">
              {item.project} · {item.time}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const navigate = useNavigate()
  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [approvals, setApprovals] = useState(INITIAL_APPROVALS)
  const [auditLog, setAuditLog] = useState(INITIAL_AUDIT_LOG)

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .finally(() => setLoading(false))
  }, [])

  function handleApprove(id) {
    const item = approvals.find((a) => a.id === id)
    if (!item) return
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "approved" } : a))
    )
    setAuditLog((prev) => [
      {
        action: `${getCurrentUser()} approved ${item.title}`,
        project: item.project,
        time: "Just now",
        _new: true,
      },
      ...prev,
    ])
  }

  function handleToggleComment(id) {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, commentOpen: !a.commentOpen } : a))
    )
  }

  function handleUpdateComment(id, text) {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, comment: text } : a))
    )
  }

  function handleSubmitComment(id) {
    const item = approvals.find((a) => a.id === id)
    if (!item) return
    setApprovals((prev) =>
      prev.map((a) =>
        a.id === id
          ? { ...a, status: "changes_suggested", commentOpen: false, comment: "" }
          : a
      )
    )
    setAuditLog((prev) => [
      {
        action: `${getCurrentUser()} suggested changes on ${item.title}`,
        project: item.project,
        time: "Just now",
        _new: true,
      },
      ...prev,
    ])
  }

  function handleCancelComment(id) {
    setApprovals((prev) =>
      prev.map((a) => (a.id === id ? { ...a, commentOpen: false, comment: "" } : a))
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F7F8] flex flex-col">
      <Navbar />

      {/* Hero */}
      <div
        className="w-full py-16 flex-shrink-0"
        style={{
          background: `
            radial-gradient(ellipse 90% 70% at 20% 50%, rgba(52,122,79,0.45) 0%, transparent 60%),
            radial-gradient(ellipse 60% 80% at 75% 25%, rgba(40,100,65,0.3) 0%, transparent 55%),
            radial-gradient(ellipse 50% 60% at 50% 90%, rgba(20,60,35,0.6) 0%, transparent 50%),
            linear-gradient(155deg, #071510 0%, #0e2d1a 50%, #081c11 100%)
          `,
        }}
      >
        <div className="text-center max-w-2xl mx-auto px-6">
          <p className="text-[#00C898] text-xs font-semibold uppercase tracking-[0.2em] mb-3">
            Impact Significance Tool
          </p>
          <h1 className="text-3xl font-bold text-white mb-3 leading-tight">
            ERM IST (Impact Significance Tool)
          </h1>
          <p className="text-white/60 text-sm leading-relaxed">
            A structured digital tool for Environmental Impact Assessment — standardising
            how ERM teams scope, assess, mitigate and report across every project.
          </p>
        </div>
      </div>

      {/* Body */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-8 pb-12">
        <div className="flex gap-6 items-start">
          {/* Main column */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-[#0C3547]">Projects</h2>
              <div
                onClick={() => navigate("/create-project")}
                className="flex items-center gap-2 bg-[#00C898] hover:bg-[#00b386] text-white text-sm font-semibold px-4 py-2 rounded-lg cursor-pointer transition-colors select-none shadow-sm"
              >
                <Plus size={16} />
                New Project
              </div>
            </div>

            {loading ? (
              <div className="text-gray-400 text-sm text-center py-16">Loading projects…</div>
            ) : projects.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16">
                <p className="text-gray-400 text-sm">No projects yet.</p>
                <span
                  onClick={() => navigate("/create-project")}
                  className="text-sm text-[#00C898] hover:underline cursor-pointer"
                >
                  Create your first project
                </span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="w-[300px] flex-shrink-0">
            <PendingApprovals
              approvals={approvals}
              onApprove={handleApprove}
              onToggleComment={handleToggleComment}
              onUpdateComment={handleUpdateComment}
              onSubmitComment={handleSubmitComment}
              onCancelComment={handleCancelComment}
            />
            <AuditLog entries={auditLog} />
          </div>
        </div>
      </main>
    </div>
  )
}
