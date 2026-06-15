import { useEffect, useState } from "react"
import { BrowserRouter, Routes, Route, Navigate, useNavigate, useSearchParams } from "react-router-dom"
import { Loader2 } from "lucide-react"
import LoginPage from "./pages/LoginPage"
import DashboardPage from "./pages/DashboardPage"
import CreateProjectPage from "./pages/CreateProjectPage"
import ProjectPage from "./pages/ProjectPage"
import Navbar from "./components/Navbar"
import { microsoftCallback } from "./api/client"

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("ist_token")
  if (!token) return <Navigate to="/" replace />
  return children
}

function AuthCallbackPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [error, setError] = useState("")

  useEffect(() => {
    const code = searchParams.get("code")
    const state = searchParams.get("state")
    if (!code || !state) {
      setError("Missing auth code or state from Microsoft.")
      return
    }
    microsoftCallback(code, state)
      .then((data) => {
        localStorage.setItem("ist_token", data.token)
        localStorage.setItem("ist_user", JSON.stringify(data))
        navigate("/dashboard", { replace: true })
      })
      .catch((err) => {
        setError(err?.response?.data?.detail || "Sign-in failed. Please try again.")
      })
  }, [])

  if (error) {
    return (
      <div className="min-h-screen bg-[#F5F7F8] flex flex-col items-center justify-center gap-4">
        <p className="text-red-500 text-sm">{error}</p>
        <span
          onClick={() => navigate("/")}
          className="text-sm text-[#00C898] hover:underline cursor-pointer"
        >
          Back to login
        </span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#F5F7F8] flex items-center justify-center gap-3">
      <Loader2 size={20} className="animate-spin text-[#00C898]" />
      <span className="text-gray-500 text-sm">Signing you in with Microsoft…</span>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-project"
          element={
            <ProtectedRoute>
              <CreateProjectPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/project/:id"
          element={
            <ProtectedRoute>
              <ProjectPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
