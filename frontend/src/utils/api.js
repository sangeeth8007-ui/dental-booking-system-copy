const BASE_URL = "http://localhost:5000/api";

const getToken = () => localStorage.getItem("authToken");

// Fetch wrapper that automatically attaches JWT token to every request
const api = async (endpoint, options = {}) => {
  const token = getToken();

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });

  // Auto-logout only if a token existed but was rejected (expired/invalid)
  if (res.status === 401 && token) {
    localStorage.clear();
    window.location.replace("/login");
    return;
  }

  return res.json();
};

export default api;
