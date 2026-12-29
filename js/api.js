/* ══════════════════════════════════════════════════════════════════════
   Itqan — طبقة الاتصال الوحيدة بالباك إند (Code.gs) + الجلسة
   كل الصفحات بتستخدم الملف ده، ومفيش أي fetch بره هنا.
   ══════════════════════════════════════════════════════════════════════ */
const API_URL = "https://script.google.com/macros/s/AKfycbz_qLh5wKXeEn-HW3nlsYoBnd1VWL5UdQ_svsxTQktMOCwRu_ROx5FykK5B6NROq0Jc/exec";

const STORE = {
  token: "itqan_token",
  user: "itqan_user",
  lang: "itqan_lang",
  session: "itqan_session"
};

const state = { token: "", user: null, view: "" };

function el(id) { return document.getElementById(id); }

function esc(v) {
  return String(v === undefined || v === null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* تجاهل */ }
}
function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch (e) { return fallback; }
}
function drop(key) { try { localStorage.removeItem(key); } catch (e) { /* تجاهل */ } }

let toastTimer = null;
function toast(msg, type) {
  const t = el("toast");
  if (!t) { return; }
  t.textContent = String(msg || "");
  t.className = "toast show" + (type === "err" ? " err" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.className = "toast"; }, 3000);
}

async function api(action, payload) {
  const body = Object.assign({}, payload || {});
  body.action = action;
  if (state.token) body.token = state.token;

  let res = null;
  try {
    res = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(body)
    });
  } catch (e) {
    throw { code: "NETWORK", message: "تعذر الاتصال بالخادم. تأكد من الإنترنت وجرّب تاني." };
  }

  let json = null;
  try { json = await res.json(); } catch (e) {
    throw { code: "BAD_RESPONSE", message: "تعذر قراءة رد الخادم. جرّب تاني." };
  }
  if (json && json.ok === true) return json.data === undefined ? null : json.data;

  const err = (json && json.error) || {};
  const code = err.code || "ERROR";
  if (code === "UNAUTHORIZED" && action !== "login") { hardLogout("انتهت الجلسة. سجّل الدخول من جديد."); }
  throw { code: code, message: err.message || "حدث خطأ غير متوقع." };
}

function persistSession() {
  save(STORE.token, state.token);
  save(STORE.user, state.user);
}
function restoreSession() {
  state.token = load(STORE.token, "") || "";
  state.user = load(STORE.user, null);
  return Boolean(state.token && state.user);
}
function clearSession() {
  state.token = "";
  state.user = null;
  drop(STORE.token);
  drop(STORE.user);
}
function hardLogout(message) {
  clearSession();
  try { if (message) sessionStorage.setItem("itqan_flash", message); } catch (e) { /* تجاهل */ }
  location.href = "index.html";
}

/* الأدوار */
function roleList(user) {
  const r = (user && user.roles) || [];
  return Array.isArray(r) ? r : String(r || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
}
function rolesOfMe() { return roleList(state.user); }

const PAGE_FOR_ROLE = [
  { role: "admin", page: "admin.html" },
  { role: "section_manager", page: "admin.html" },
  { role: "applications_admin", page: "admin.html" },
  { role: "supervisor", page: "supervisor.html" },
  { role: "teacher", page: "teacher.html" },
  { role: "tester", page: "examiner.html" },
  { role: "followup", page: "supervisor.html" },
  { role: "data_manager", page: "data.html" },
  { role: "student", page: "app.html" }
];

function homeForRoles(roles) {
  const list = roles || rolesOfMe();
  for (let i = 0; i < PAGE_FOR_ROLE.length; i++) {
    if (list.indexOf(PAGE_FOR_ROLE[i].role) !== -1) return PAGE_FOR_ROLE[i].page;
  }
  return "app.html";
}

function todayISO(d) {
  const x = d ? new Date(d) : new Date();
  return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0");
}
function prettyDate(iso) {
  const s = String(iso || "").slice(0, 10);
  if (!s) return "—";
  return s;
}
