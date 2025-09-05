// client/src/api/axiosClient.js
import axios from "axios";

// Create a pre-configured axios instance
const api = axios.create({
  baseURL: "http://localhost:5000", // Backend server
  headers: {
    "Content-Type": "application/json",
  },
});

// Optional: log errors for debugging
api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error("API error:", err?.response || err);
    return Promise.reject(err);
  }
);

export default api;
