import axios from "axios";

const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const apiBaseURL = (
  configuredApiUrl ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "")
).replace(/\/+$/, "");

if (!apiBaseURL) {
  throw new Error("VITE_API_URL must be set for production builds.");
}

const api = axios.create({ baseURL: apiBaseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("edu_tribe_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export default api;
