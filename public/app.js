const API_BASE = "/api";
const ROLE_KEY = "geovend_role";
const VENDOR_ID_KEY = "geovend_vendor_id";
const CUSTOMER_SESSION_KEY = "geovend_customer_session";
const LOCATION_KEY = "geovend_location";

const getRole = () => localStorage.getItem(ROLE_KEY);

const setRole = (role) => {
  localStorage.setItem(ROLE_KEY, role);
};

const clearRole = () => {
  localStorage.removeItem(ROLE_KEY);
};

const getVendorId = () => localStorage.getItem(VENDOR_ID_KEY);

const setVendorId = (vendorId) => {
  if (vendorId) {
    localStorage.setItem(VENDOR_ID_KEY, vendorId);
  }
};

const getCustomerSessionId = () => {
  let sessionId = localStorage.getItem(CUSTOMER_SESSION_KEY);
  if (!sessionId) {
    sessionId = `cust_${Date.now()}_${Math.round(Math.random() * 1e6)}`;
    localStorage.setItem(CUSTOMER_SESSION_KEY, sessionId);
  }
  return sessionId;
};

const setStoredLocation = (coords) => {
  localStorage.setItem(LOCATION_KEY, JSON.stringify(coords));
};

const getStoredLocation = () => {
  const raw = localStorage.getItem(LOCATION_KEY);
  return raw ? JSON.parse(raw) : null;
};

const toJsonBody = (body) => {
  if (!body || body instanceof FormData) {
    return body;
  }
  return JSON.stringify(body);
};

const apiFetch = async (path, options = {}) => {
  const opts = { ...options };
  opts.headers = opts.headers || {};

  if (opts.body && !(opts.body instanceof FormData)) {
    opts.headers["Content-Type"] = "application/json";
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...opts,
    body: toJsonBody(opts.body)
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    throw new Error(data?.message || "Request failed.");
  }

  return data;
};

const showMessage = (target, message, type = "info") => {
  const el = typeof target === "string" ? document.getElementById(target) : target;
  if (!el) return;
  el.textContent = message;
  el.className = `message ${type}`;
};

const clearMessage = (target) => {
  const el = typeof target === "string" ? document.getElementById(target) : target;
  if (el) {
    el.textContent = "";
    el.className = "";
  }
};

const requireRole = (role) => {
  const currentRole = getRole();
  if (!currentRole || currentRole !== role) {
    window.location.href = "index.html#choose-role";
  }
};

const distanceKm = (a, b) => {
  if (!a || !b) return null;
  const toRad = (value) => (value * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const haversine =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLng / 2) * Math.sin(dLng / 2) * Math.cos(lat1) * Math.cos(lat2);
  const c = 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
  return R * c;
};

const formatCurrency = (value) => `Rs ${Number(value || 0).toFixed(0)}`;

const setupNav = () => {
  const role = getRole();

  document.querySelectorAll("[data-guest]").forEach((el) => {
    el.style.display = role ? "none" : "";
  });

  document.querySelectorAll("[data-auth]").forEach((el) => {
    el.style.display = role ? "" : "none";
  });

  document.querySelectorAll("[data-role]").forEach((el) => {
    const match = el.getAttribute("data-role");
    el.style.display = role === match ? "" : "none";
  });

  document.querySelectorAll("[data-role-switch]").forEach((el) => {
    el.addEventListener("click", () => {
      const nextRole = el.getAttribute("data-role-switch");
      if (nextRole) {
        setRole(nextRole);
        window.location.href = nextRole === "vendor" ? "vendor.html" : "customer.html";
      }
    });
  });

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
      clearRole();
      window.location.href = "index.html";
    });
  }
};

document.addEventListener("DOMContentLoaded", setupNav);

window.GeoVend = {
  apiFetch,
  getRole,
  setRole,
  clearRole,
  getVendorId,
  setVendorId,
  getCustomerSessionId,
  showMessage,
  clearMessage,
  requireRole,
  setStoredLocation,
  getStoredLocation,
  distanceKm,
  formatCurrency
};
