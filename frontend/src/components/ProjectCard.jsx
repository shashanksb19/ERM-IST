import { useNavigate } from "react-router-dom"
import { UserRoundPlus } from "lucide-react"

const STAGE_LABELS = {
  draft: "Project Setup",
  active: "Assessment Rating",
  in_review: "Scoping Review",
}

function getInitials(name) {
  if (!name) return "?"
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase()
}

export default function ProjectCard({ project }) {
  const navigate = useNavigate()

  const avatars = [
    project.pic_name && getInitials(project.pic_name),
    project.pm_name && getInitials(project.pm_name),
    project.ia_lead_name && getInitials(project.ia_lead_name),
  ].filter(Boolean)

  const stageLabel = STAGE_LABELS[project.status] || "Project Setup"

  return (
    <div className="bg-white border border-gray-200 rounded-xl p-5 flex flex-col gap-0 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-1.5">
        <h3 className="font-bold text-[#0C3547] text-[15px] leading-snug flex-1">
          {project.name}
        </h3>
        <span className="text-xs border border-gray-300 text-gray-500 px-2 py-0.5 rounded font-medium whitespace-nowrap mt-0.5">
          Standard
        </span>
      </div>

      {/* Location + industry */}
      <p className="text-sm text-gray-400 mb-5">
        {project.country} · {project.industry}
      </p>

      {/* Progress */}
      <div className="mb-5">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-sm text-gray-400">{stageLabel}</span>
          <span className="text-sm font-semibold text-[#00C898]">{project.progress_pct}%</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full"
            style={{
              width: `${project.progress_pct}%`,
              background: "linear-gradient(to right, #1B4332, #34D399)",
            }}
          />
        </div>
      </div>

      {/* Team */}
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-gray-400">Team</span>
        <UserRoundPlus size={15} className="text-gray-300" />
      </div>
      <div className="flex gap-1.5 mb-5">
        {avatars.map((initials, i) => (
          <div
            key={i}
            className="w-8 h-8 rounded-full bg-[#1B4332] flex items-center justify-center text-xs font-semibold text-white"
          >
            {initials}
          </div>
        ))}
      </div>

      {/* View project */}
      <div className="flex justify-end">
        <span
          onClick={() => navigate(`/project/${project.id}`)}
          className="text-sm text-gray-600 hover:text-[#0C3547] cursor-pointer transition-colors"
        >
          View project →
        </span>
      </div>
    </div>
  )
}
