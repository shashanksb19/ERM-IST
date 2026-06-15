import axios from "axios"

const api = axios.create({
  baseURL: "http://localhost:8000/api",
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("ist_token")
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export function login(email, password) {
  return api.post("/auth/login", { email, password }).then((r) => r.data)
}

export function getMicrosoftAuthUrl() {
  return api.get("/auth/microsoft/url").then((r) => r.data)
}

export function microsoftCallback(code, state) {
  return api.post("/auth/microsoft/callback", { code, state }).then((r) => r.data)
}

export function getMe() {
  return api.get("/auth/me").then((r) => r.data)
}

export function getProjects() {
  return api.get("/projects").then((r) => r.data)
}

export function createProject(data) {
  return api.post("/projects", data).then((r) => r.data)
}

export function getProject(id) {
  return api.get(`/projects/${id}`).then((r) => r.data)
}
