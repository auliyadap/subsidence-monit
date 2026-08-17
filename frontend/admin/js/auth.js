// ============================
// AUTH & GUARD (ADMIN)
// ============================

document.addEventListener("DOMContentLoaded", () => {
  // ---------- LOGIN PAGE ----------
  const loginForm = document.getElementById("loginForm");

  if (loginForm) {
    loginForm.addEventListener("submit", handleLogin);
    return;
  }

  // ---------- GUARD ADMIN PAGE ----------
  guardAdminPage();

  // ---------- LOGOUT ----------
  const btnLogout = document.getElementById("btnLogout");
  if (btnLogout) {
    btnLogout.addEventListener("click", (e) => {
      e.preventDefault();
      api.logout();
    });
  }
});

// ============================
// LOGIN HANDLER
// ============================
async function handleLogin(e) {
  e.preventDefault();

  const username = document.getElementById("username")?.value.trim();
  const password = document.getElementById("password")?.value.trim();

  if (!username || !password) {
    alert("Username dan password wajib diisi");
    return;
  }

  try {
    const data = await api.login(username, password);

    // simpan token (1 sumber)
    api.setToken(data.token);

    // optional: simpan info user
    if (data.user) {
      localStorage.setItem("user", JSON.stringify(data.user));
    }

    // redirect ke dashboard
    window.location.href = "/admin/pages/dashboard.html";
  } catch (err) {
    alert(err.message || "Login gagal");
  }
}

// ============================
// GUARD FUNCTION
// ============================
function guardAdminPage() {
  const token = api.getToken();

  if (!token) {
    window.location.href = "/admin/pages/login.html";
    return;
  }
}
