console.log("USERS.JS LOADED");

/* =============================
   GLOBAL STATE
============================= */
let currentPage = 1;
let limit = 10;
let editingUserId = null;
let lastTotal = 0;

/* =============================
   ELEMENTS
============================= */
const el = {
  // modal add/edit
  userModal: document.getElementById("userModal"),
  modalTitle: document.getElementById("modalTitle"),
  modalHint: document.getElementById("modalHint"),
  userForm: document.getElementById("userForm"),

  uId: document.getElementById("uId"),
  uName: document.getElementById("uName"),
  uUsername: document.getElementById("uUsername"),
  uEmail: document.getElementById("uEmail"),
  uStatus: document.getElementById("uStatus"),
  uPassword: document.getElementById("uPassword"),
  passwordBlock: document.getElementById("passwordBlock"),

  tbody: document.getElementById("userTableBody"),

  // toolbar filters
  qSearch: document.getElementById("qSearch"),
  fStatus: document.getElementById("fStatus"),
  fLimit: document.getElementById("fLimit"),

  // pager
  btnPrev: document.getElementById("btnPrev"),
  btnNext: document.getElementById("btnNext"),
  pagerInfo: document.getElementById("pagerInfo"),
  pagerPage: document.getElementById("pagerPage"),

  // buttons
  btnAdd: document.getElementById("btnAdd"),
  btnCancel: document.getElementById("btnCancel"),
  btnCloseModal: document.getElementById("btnCloseModal"),

  // summary cards
  sumTotalEl: document.getElementById("sumTotal"),
  sumActiveEl: document.getElementById("sumActive"),
  sumInactiveEl: document.getElementById("sumInactive"),

  // toast
  toastEl: document.getElementById("toast"),

  // password modal
  pwModal: document.getElementById("pwModal"),
  pwValue: document.getElementById("pwValue"),
  btnClosePw: document.getElementById("btnClosePw"),
  btnOkPw: document.getElementById("btnOkPw"),
  btnCopyPw: document.getElementById("btnCopyPw"),
};

/* =============================
   HELPERS
============================= */
function safeText(node, val) {
  if (!node) return;
  node.textContent =
    val === null || val === undefined || val === "" ? "—" : String(val);
}

function showToast(msg, type = "info") {
  if (!el.toastEl) return;
  el.toastEl.className = `toast show ${type}`;
  el.toastEl.textContent = msg;
  setTimeout(() => {
    el.toastEl.className = "toast";
    el.toastEl.textContent = "";
  }, 2200);
}

function debounce(fn, ms = 300) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function buildQuery(params = {}) {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === "") return;
    sp.set(k, String(v));
  });
  return sp.toString();
}

function formatDate(v) {
  if (!v) return "-";
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) return "-";
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

function syncLimitFromSelect() {
  const newLimit = Number(el.fLimit?.value || limit);
  if (!Number.isNaN(newLimit) && newLimit > 0) limit = newLimit;
}

function setPasswordMode(isCreate) {
  // create: boleh isi / kosong (backend auto-generate)
  // edit: jangan tampilkan password block (biar gak membingungkan)
  if (!el.passwordBlock) return;
  el.passwordBlock.style.display = isCreate ? "" : "none";
  if (!isCreate && el.uPassword) el.uPassword.value = "";
}

/* =============================
   MODAL
============================= */
function openModal() {
  if (!el.userModal) return;
  el.userModal.classList.add("show");
  el.userModal.setAttribute("aria-hidden", "false");

  // fokus ke input nama biar enak
  setTimeout(() => el.uName?.focus?.(), 0);
}

function closeModal() {
  if (!el.userModal) return;
  el.userModal.classList.remove("show");
  el.userModal.setAttribute("aria-hidden", "true");

  // optional reset state (biar gak nyangkut edit mode)
  editingUserId = null;
  el.userForm?.reset?.();
  setPasswordMode(true);
}

function openPwModal(password) {
  if (!el.pwModal) return;
  safeText(el.pwValue, password || "-");
  el.pwModal.classList.add("show");
  el.pwModal.setAttribute("aria-hidden", "false");
}

function closePwModal() {
  if (!el.pwModal) return;
  el.pwModal.classList.remove("show");
  el.pwModal.setAttribute("aria-hidden", "true");
}

/* =============================
   API CALLS
============================= */
async function loadUsers() {
  if (!el.tbody) return;

  syncLimitFromSelect();
  const q = el.qSearch?.value?.trim() || "";
  const status = el.fStatus?.value || "";

  const qstring = buildQuery({
    page: currentPage,
    limit,
    q,
    status,
  });

  try {
    const res = await api.request(`/admin/users?${qstring}`);
    const items = res.items || res.data || [];
    lastTotal = Number(res.total ?? res.totalItems ?? items.length ?? 0);

    // kalau page sekarang ternyata kosong (misal habis delete item terakhir di page itu)
    // auto mundur 1 page dan reload
    if (items.length === 0 && currentPage > 1) {
      currentPage--;
      return loadUsers();
    }

    renderUsers(items);
    renderPager(items.length);
  } catch (err) {
    console.error(err);
    showToast(err?.error || err?.message || "Gagal load user", "error");
  }
}

function renderPager(currentCount) {
  if (el.pagerPage) el.pagerPage.textContent = String(currentPage);

  const start = lastTotal === 0 ? 0 : (currentPage - 1) * limit + 1;
  const end =
    lastTotal === 0
      ? 0
      : Math.min((currentPage - 1) * limit + currentCount, lastTotal);

  if (el.pagerInfo)
    el.pagerInfo.textContent = `Menampilkan ${start}–${end} dari ${lastTotal} user`;

  const canPrev = currentPage > 1;
  const canNext = end < lastTotal;

  if (el.btnPrev) el.btnPrev.disabled = !canPrev;
  if (el.btnNext) el.btnNext.disabled = !canNext;
}

function renderUsers(users) {
  el.tbody.innerHTML = "";

  if (!Array.isArray(users) || users.length === 0) {
    const tr = document.createElement("tr");
    tr.innerHTML = `<td colspan="8" style="text-align:center; padding:16px;">Tidak ada user</td>`;
    el.tbody.appendChild(tr);
    return;
  }

  users.forEach((u, idx) => {
    const tr = document.createElement("tr");
    const no = (currentPage - 1) * limit + (idx + 1);

    const statusLower = String(u.status || "").toLowerCase();
    const statusText = u.status || "-";
    const statusClass = statusLower === "active" ? "badge-active" : "badge-inactive";

    tr.innerHTML = `
      <td>${no}</td>
      <td>${u.name || "-"}</td>
      <td>${u.username || "-"}</td>
      <td>${u.email || "-"}</td>
      <td><span class="${statusClass}">${statusText}</span></td>
      <td>${formatDate(u.last_login)}</td>
      <td>${formatDate(u.created_at)}</td>
      <td class="actions"></td>
    `;

    const actionsTd = tr.querySelector(".actions");

    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.textContent = "Edit";
    btnEdit.addEventListener("click", () => openEditUser(u));

    const btnDelete = document.createElement("button");
    btnDelete.type = "button";
    btnDelete.textContent = "Hapus";
    btnDelete.addEventListener("click", () => deleteUser(u.id, u.username));

    const btnToggle = document.createElement("button");
    btnToggle.type = "button";
    btnToggle.textContent = statusLower === "active" ? "Nonaktif" : "Aktif";
    btnToggle.addEventListener("click", () => toggleStatus(u.id, u.status));

    actionsTd?.appendChild(btnEdit);
    actionsTd?.appendChild(btnDelete);
    actionsTd?.appendChild(btnToggle);

    el.tbody.appendChild(tr);
  });
}

async function loadSummary() {
  try {
    // ringan: backend balikin summary
    const res = await api.request(`/admin/users?${buildQuery({ page: 1, limit: 1 })}`);
    const sum = res.summary;

    if (sum && sum.total !== undefined) {
      safeText(el.sumTotalEl, sum.total);
      safeText(el.sumActiveEl, sum.active);
      safeText(el.sumInactiveEl, sum.inactive);
    }
  } catch (err) {
    console.error("Gagal load summary:", err);
  }
}

/* =============================
   ADD / EDIT USER
============================= */
function openAddUser() {
  editingUserId = null;

  el.modalTitle && (el.modalTitle.innerText = "Tambah User");
  el.modalHint && (el.modalHint.innerText = "Buat akun baru untuk akses dashboard admin");

  el.uId && (el.uId.value = "");
  el.uName && (el.uName.value = "");
  el.uUsername && (el.uUsername.value = "");
  el.uEmail && (el.uEmail.value = "");
  el.uStatus && (el.uStatus.value = "active");
  el.uPassword && (el.uPassword.value = "");

  setPasswordMode(true);
  openModal();
}

function openEditUser(user) {
  editingUserId = user.id;

  el.modalTitle && (el.modalTitle.innerText = "Edit User");
  el.modalHint && (el.modalHint.innerText = "Ubah data user");

  el.uId && (el.uId.value = user.id ?? "");
  el.uName && (el.uName.value = user.name || "");
  el.uUsername && (el.uUsername.value = user.username || "");
  el.uEmail && (el.uEmail.value = user.email || "");
  el.uStatus && (el.uStatus.value = user.status || "active");
  el.uPassword && (el.uPassword.value = ""); // jangan ubah pw saat edit

  setPasswordMode(false);
  openModal();
}

/* =============================
   SUBMIT FORM
============================= */
el.userForm?.addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = el.uName?.value?.trim() || "";
  const username = el.uUsername?.value?.trim() || "";
  const email = el.uEmail?.value?.trim() || "";
  const status = el.uStatus?.value || "active";
  const passwordRaw = (el.uPassword?.value || "").trim();

  const isCreate = !editingUserId;

  if (!username) {
    showToast("Username wajib diisi", "error");
    return;
  }

  const payload = { name, username, email, status };
  if (isCreate && passwordRaw) payload.password = passwordRaw;
  if (!isCreate && passwordRaw) payload.password = passwordRaw; // kalau mau allow edit password: hapus ini jika tidak diperlukan

  try {
    if (isCreate) {
      const created = await api.request(`/admin/users`, {
        method: "POST",
        body: payload,
      });

      showToast("User berhasil ditambahkan", "success");
      closeModal();
      await loadUsers();
      await loadSummary();

      const tempPw = created?.tempPassword || passwordRaw || "";
      openPwModal(tempPw || "-");
      return;
    }

    await api.request(`/admin/users/${editingUserId}`, {
      method: "PUT",
      body: payload,
    });

    showToast("User berhasil diupdate", "success");
    closeModal();
    await loadUsers();
    await loadSummary();
  } catch (err) {
    console.error(err);
    showToast(err?.error || err?.message || "Gagal simpan user", "error");
  }
});

/* =============================
   TOGGLE STATUS / DELETE
============================= */
async function toggleStatus(id, status) {
  if (!id) return;

  const cur = String(status || "").toLowerCase();
  const nextStatus = cur === "active" ? "inactive" : "active";

  try {
    await api.request(`/admin/users/${id}/status`, {
      method: "PATCH",
      body: { status: nextStatus },
    });

    showToast(`Status diubah: ${nextStatus}`, "success");
    await loadUsers();
    await loadSummary();
  } catch (err) {
    console.error(err);
    showToast(err?.error || err?.message || "Gagal ubah status", "error");
  }
}

async function deleteUser(id, label = "") {
  if (!id) return;

  const ok = confirm(`Yakin hapus user ${label || id}?`);
  if (!ok) return;

  try {
    await api.request(`/admin/users/${id}`, { method: "DELETE" });
    showToast("User berhasil dihapus", "success");
    await loadUsers();
    await loadSummary();
  } catch (err) {
    console.error(err);
    showToast(err?.error || err?.message || "Gagal hapus user", "error");
  }
}

/* =============================
   FILTERS + PAGER + MODAL BTN
============================= */
function onFilterChanged() {
  currentPage = 1;
  syncLimitFromSelect();
  loadUsers();
  loadSummary();
}

el.btnAdd?.addEventListener("click", openAddUser);
el.btnCancel?.addEventListener("click", closeModal);
el.btnCloseModal?.addEventListener("click", closeModal);

el.btnPrev?.addEventListener("click", () => {
  if (currentPage > 1) {
    currentPage--;
    loadUsers();
  }
});

el.btnNext?.addEventListener("click", () => {
  const maxPage = lastTotal ? Math.ceil(lastTotal / limit) : 1;
  if (currentPage < maxPage) {
    currentPage++;
    loadUsers();
  }
});

// filters
el.qSearch?.addEventListener("input", debounce(onFilterChanged, 350));
el.fStatus?.addEventListener("change", onFilterChanged);
el.fLimit?.addEventListener("change", onFilterChanged);

// close modal on backdrop click
el.userModal?.addEventListener("click", (e) => {
  if (e.target === el.userModal) closeModal();
});

// ESC close
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (el.userModal?.classList.contains("show")) closeModal();
    if (el.pwModal?.classList.contains("show")) closePwModal();
  }
});

// Password modal actions
el.btnClosePw?.addEventListener("click", closePwModal);
el.btnOkPw?.addEventListener("click", closePwModal);
el.pwModal?.addEventListener("click", (e) => {
  if (e.target === el.pwModal) closePwModal();
});
el.btnCopyPw?.addEventListener("click", async () => {
  try {
    const text = el.pwValue?.textContent || "";
    await navigator.clipboard.writeText(text);
    showToast("Password disalin", "success");
  } catch {
    showToast("Gagal copy", "error");
  }
});

/* =============================
   INIT
============================= */
document.addEventListener("DOMContentLoaded", async () => {
  try {
    setPasswordMode(true);
    await loadUsers();
    await loadSummary();
  } catch (e) {
    console.error(e);
  }
});
