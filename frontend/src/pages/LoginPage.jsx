import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { Loader2, ShieldCheck } from "lucide-react"
import { login, getMicrosoftAuthUrl } from "../api/client"

const RAYS = Array.from({ length: 36 }, (_, i) => i * 10)

function ErmLogoIcon({ size = 36, centerFill = "#0B2318" }) {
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

function MicrosoftLogo() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="8.5" height="8.5" fill="#F25022" />
      <rect x="10.5" y="1" width="8.5" height="8.5" fill="#7FBA00" />
      <rect x="1" y="10.5" width="8.5" height="8.5" fill="#00A4EF" />
      <rect x="10.5" y="10.5" width="8.5" height="8.5" fill="#FFB900" />
    </svg>
  )
}

const INPUT_CLS =
  "bg-gray-50 border border-gray-200 text-[#0C3547] rounded-lg px-3.5 py-2.5 text-sm w-full focus:outline-none focus:border-[#00C898] focus:ring-1 focus:ring-[#00C898] placeholder:text-gray-400 transition-colors"

export default function LoginPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [msLoading, setMsLoading] = useState(false)
  const [error, setError] = useState("")
  const [showEmailLogin, setShowEmailLogin] = useState(false)

  async function handleLogin() {
    if (!email) return
    setLoading(true)
    setError("")
    try {
      const data = await login(email, password)
      localStorage.setItem("ist_token", data.token)
      localStorage.setItem("ist_user", JSON.stringify(data))
      navigate("/dashboard")
    } catch (err) {
      setError(err?.response?.data?.detail || "Sign in failed. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  async function handleMicrosoft() {
    setMsLoading(true)
    setError("")
    try {
      const data = await getMicrosoftAuthUrl()
      window.location.href = data.auth_url
    } catch (err) {
      setError("Could not reach Microsoft sign-in. Check backend configuration.")
      setMsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex">

      {/* ── Left branding panel ── */}
      <div
        className="hidden lg:flex lg:w-[46%] flex-col justify-between p-12 relative overflow-hidden"
        style={{
          background: `
            radial-gradient(ellipse 80% 60% at 20% 40%, rgba(0,200,152,0.15) 0%, transparent 65%),
            radial-gradient(ellipse 60% 80% at 80% 80%, rgba(52,122,79,0.25) 0%, transparent 55%),
            linear-gradient(155deg, #071510 0%, #0d2618 45%, #091c12 100%)
          `,
        }}
      >
        {/* Top: logo + wordmark */}
        <div className="flex items-center gap-3">
          <ErmLogoIcon size={36} centerFill="#0B2318" />
          <div>
            <span className="text-white font-bold text-lg tracking-wide">ERM</span>
            <span className="text-white/40 text-xs ml-2 uppercase tracking-widest">Environmental Resources Management</span>
          </div>
        </div>

        {/* Centre: headline */}
        <div>
          <p className="text-[#00C898] text-xs font-semibold uppercase tracking-[0.22em] mb-4">
            Impact Significance Tool
          </p>
          <h1 className="text-[2.4rem] font-bold text-white leading-tight mb-5">
            Standardise<br />
            every impact<br />
            assessment.
          </h1>
          <p className="text-white/50 text-sm leading-relaxed max-w-[300px]">
            A structured digital workflow for EIA scoping, assessment rating,
            mitigation and reporting — consistent across every ERM project.
          </p>
        </div>

        {/* Bottom: SSO badge */}
        <div className="flex items-center gap-2 text-white/40 text-xs">
          <ShieldCheck size={14} className="text-[#00C898]/70" />
          Protected by Microsoft Entra ID with MFA
        </div>

        {/* Decorative radial ring */}
        <div
          className="absolute -bottom-32 -right-32 w-[400px] h-[400px] rounded-full opacity-[0.06] pointer-events-none"
          style={{ border: "60px solid #00C898" }}
        />
        <div
          className="absolute -bottom-20 -right-20 w-[240px] h-[240px] rounded-full opacity-[0.04] pointer-events-none"
          style={{ border: "40px solid #00C898" }}
        />
      </div>

      {/* ── Right login panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center bg-white px-8 py-12">

        {/* Mobile-only logo */}
        <div className="lg:hidden flex items-center gap-2.5 mb-10">
          <ErmLogoIcon size={32} centerFill="white" />
          <span className="font-bold text-[#0C3547] text-lg">ERM IST</span>
        </div>

        <div className="w-full max-w-[380px]">
          <h2 className="text-2xl font-bold text-[#0C3547] mb-1">Sign in</h2>
          <p className="text-sm text-gray-500 mb-8">
            Use your ERM Microsoft account to continue
          </p>

          {/* Microsoft SSO — primary action */}
          <div
            onClick={handleMicrosoft}
            className="w-full flex items-center justify-center gap-3 bg-white text-gray-800 border border-gray-300 rounded-xl py-3 text-sm font-semibold cursor-pointer hover:bg-gray-50 hover:border-gray-400 hover:shadow-sm active:scale-[0.99] transition-all select-none mb-3"
          >
            {msLoading ? (
              <Loader2 size={18} className="animate-spin text-gray-500" />
            ) : (
              <MicrosoftLogo />
            )}
            Continue with Microsoft
          </div>

          <p className="text-center text-[11px] text-gray-400 mb-6">
            Your organisation enforces MFA — you'll be prompted during sign-in
          </p>

          {/* Toggle: developer / email access */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex-1 h-px bg-gray-100" />
            <button
              onClick={() => setShowEmailLogin((v) => !v)}
              className="text-[11px] text-gray-400 hover:text-gray-600 whitespace-nowrap transition-colors select-none"
            >
              {showEmailLogin ? "Hide dev login ↑" : "Dev / POC email login ↓"}
            </button>
            <div className="flex-1 h-px bg-gray-100" />
          </div>

          {/* Collapsible email login */}
          <div
            className={`overflow-hidden transition-all duration-300 ease-in-out ${
              showEmailLogin ? "max-h-72 opacity-100" : "max-h-0 opacity-0"
            }`}
          >
            <div className="space-y-3 pb-1">
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Email address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  placeholder="you@erm.com"
                  className={INPUT_CLS}
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-500 mb-1.5 block">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleLogin()}
                  placeholder="Any value (POC)"
                  className={INPUT_CLS}
                />
              </div>
              <div
                onClick={handleLogin}
                className="w-full flex items-center justify-center gap-2 bg-[#0B2318] hover:bg-[#0e2d1e] text-white rounded-xl py-2.5 text-sm font-semibold cursor-pointer transition-colors select-none"
              >
                {loading && <Loader2 size={14} className="animate-spin" />}
                Sign in with email
              </div>
            </div>
          </div>

          {error && (
            <p className="mt-3 text-xs text-red-500 text-center">{error}</p>
          )}

          <p className="mt-8 text-[11px] text-gray-400 text-center leading-relaxed">
            By signing in you agree to ERM's data handling and acceptable use policies.
          </p>
        </div>
      </div>
    </div>
  )
}
