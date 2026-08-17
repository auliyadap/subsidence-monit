console.log("API.JS LOADED VERSION: 2025-12-25 FIX");

// ============================
// GLOBAL API HELPER
// ============================
const API_BASE = "/api";

const api = {
  // ---------- TOKEN ----------
  getToken() {
    return localStorage.getItem("token");
  },

  setToken(token) {
    localStorage.setItem("token", token);
  },

  clearToken() {
    localStorage.removeItem("token");
  },

  // ---------- REQUEST ----------
  async request(path, { method = "GET", body, headers = {} } = {}) {
    const token = this.getToken();

    const finalHeaders = { ...headers, Accept: "application/json" };
    if (token) finalHeaders["Authorization"] = `Bearer ${token}`;

    const isFormData = body instanceof FormData;

    let finalBody = body;

    // kalau bukan FormData -> JSON
    if (!isFormData) {
      finalHeaders["Content-Type"] = "application/json";

      // body object -> stringify
      if (body && typeof body === "object") {
        finalBody = JSON.stringify(body);
      }
      // body string -> biarin (jangan stringify lagi)
    }

    const res = await fetch(API_BASE + path, {
      method,
      headers: finalHeaders,
      body: finalBody ?? undefined,
    });

    const ct = res.headers.get("content-type") || "";
    const text = await res.text();

    let data = null;
    if (text) {
      if (ct.includes("application/json")) {
        data = JSON.parse(text);
      } else {
        // kalau backend balikin text, simpan sebagai string
        data = text;
      }
    }

    if (!res.ok) {
      if (res.status === 401) {
        this.clearToken();
        window.location.href = "/admin/pages/login.html";
        throw new Error("Session habis, silakan login ulang");
      }

      // kalau JSON ada message -> pakai, kalau text -> pakai text-nya
const msg =
  (data && typeof data === "object" && (data.message || data.error))
    ? (data.message || data.error)
    : (typeof data === "string" && data)
      ? data
      : `HTTP ${res.status}`;


      throw new Error(msg);
    }

    return data;
  }, // ✅ PENTING: koma ini biar gak error "Unexpected identifier login"

  // ---------- AUTH ----------
  login(username, password) {
    return this.request("/login", {
      method: "POST",
      body: { username, password }, // object aman: akan stringify di request()
    });
  },

  logout() {
    this.clearToken();
    window.location.href = "/admin/pages/login.html";
  },
};

// expose global
window.api = api;
