import axios from "axios";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "/api",
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Automatically attach CSRF token to mutating requests.
const CSRF_METHODS = ["post", "put", "patch", "delete"];

client.interceptors.request.use((config) => {
  if (CSRF_METHODS.includes(config.method?.toLowerCase())) {
    const match = document.cookie.match(/csrftoken=([^;]+)/);
    if (match) {
      config.headers["X-CSRFTOKEN"] = match[1];
    }
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
    }
    return Promise.reject(error);
  }
);

export default client;
