const STATUS_STYLES = {
  draft: "bg-[#1C2128] text-[#8B949E] border-[#30363D]",
  active: "bg-[#052e16] text-[#22C55E] border-[#166534]",
  in_review: "bg-[#451a03] text-[#F59E0B] border-[#92400e]",
}

const STATUS_LABELS = {
  draft: "Draft",
  active: "Active",
  in_review: "In Review",
}

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.draft
  const label = STATUS_LABELS[status] || "Draft"
  return (
    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${style}`}>
      {label}
    </span>
  )
}
