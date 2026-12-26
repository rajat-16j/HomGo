
const BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const cleanURL = BASE_URL.replace(/\/+$/, "");

const API_URL = cleanURL.endsWith("/api")
  ? cleanURL
  : `${cleanURL}/api`;

export default API_URL;
