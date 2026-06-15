import { useNavigate, useLocation } from "react-router-dom"
import { History, Bell } from "lucide-react"

const RAYS = Array.from({ length: 36 }, (_, i) => i * 10)

function ErmLogoIcon({ size = 30, centerFill = "#0B2318" }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
      <g stroke="#00C898" strokeWidth="1.05" strokeLinecap="round">
        {RAYS.map((deg) => (
          <line key={deg} x1="16" y1="2.6" x2="16" y2="10.2" transform={`rotate(${deg} 16 16)`} />
        ))}
      </g>
      <circle cx="16" cy="16" r="4" fill={centerFill} />
      <circle cx="16" cy="16" r="4" stroke="#00C898" strokeWidth="0.9" fill="none" />
    </svg>
  )
}

function getInitials(fullName) {
  if (!fullName) return "?"
  return fullName.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()
}

export default function Navbar() {
  const navigate = useNavigate()
  const location = useLocation()
  const user = (() => {
    try { return JSON.parse(localStorage.getItem("ist_user") || "{}") }
    catch { return {} }
  })()

  function signOut() {
    localStorage.removeItem("ist_token")
    localStorage.removeItem("ist_user")
    navigate("/")
  }

  const isHome = location.pathname === "/dashboard"

  return (
    <nav className="w-full bg-[#0B2318] px-6 h-14 flex items-center justify-between flex-shrink-0">
      <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => navigate("/dashboard")}>
        <ErmLogoIcon size={30} centerFill="#0B2318" />
        <span className="font-bold text-white text-base tracking-wide">ERM</span>
      </div>

      <div className="flex items-center gap-1">
        <button
          onClick={() => navigate("/dashboard")}
          className={`text-sm px-3 py-1 rounded transition-colors ${
            isHome ? "border border-[#00C898]/60 text-white font-medium" : "text-white/70 hover:text-white"
          }`}
        >
          Home
        </button>
        <button
          onClick={() => navigate("/dashboard")}
          className="text-sm px-3 py-1 rounded transition-colors text-white/70 hover:text-white"
        >
          My Projects
        </button>
        <span className="text-sm text-white/40 px-3 py-1 cursor-not-allowed select-none" title="Coming soon">Reference Library</span>
      </div>

      <div className="flex items-center gap-4">
        <History size={18} className="text-white/60 cursor-pointer hover:text-white transition-colors" />
        <Bell size={18} className="text-white/60 cursor-pointer hover:text-white transition-colors" />
        <div
          onClick={signOut}
          title={`${user.full_name || "User"} — click to sign out`}
          className="w-8 h-8 rounded-full bg-[#00C898] flex items-center justify-center text-[#0B2318] text-xs font-bold cursor-pointer hover:opacity-90 transition-opacity select-none"
        >
          {getInitials(user.full_name)}
        </div>
      </div>
    </nav>
  )
}
