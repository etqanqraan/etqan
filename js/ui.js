/* ══════════════════════════════════════════════════════════════════════
   Itqan — الهيكل المشترك: الرأس، التنقّل، حماية الصفحة بالأدوار، اللغة
   ══════════════════════════════════════════════════════════════════════ */

const PAGE_VIEWS = ["home", "prayers", "adhkar", "community", "account", "admin", "apps", "students", "circles", "staff", "reports", "ops"];

let LANG = "ar";
try { if (localStorage.getItem(STORE.lang) === "en") { LANG = "en"; } } catch (e) { /* تجاهل */ }
function isEN() { return LANG === "en"; }

function setLang(lang) {
  LANG = lang === "en" ? "en" : "ar";
  try { localStorage.setItem(STORE.lang, LANG); } catch (e) { /* تجاهل */ }
  const root = document.documentElement;
  root.setAttribute("lang", LANG);
  root.setAttribute("dir", LANG === "ar" ? "rtl" : "ltr");
  document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang-btn") === LANG ? "true" : "false");
  });
  if (typeof onLangChanged === "function") onLangChanged();
}

function applyLang() {
  const root = document.documentElement;
  root.setAttribute("lang", LANG);
  root.setAttribute("dir", LANG === "ar" ? "rtl" : "ltr");
  document.querySelectorAll("[data-lang-btn]").forEach(function (b) {
    b.setAttribute("aria-pressed", b.getAttribute("data-lang-btn") === LANG ? "true" : "false");
  });
}

function paintHeader() {
  const u = state.user || {};
  const nameEl = el("greetName");
  if (nameEl) nameEl.textContent = u.name || "—";
  const metaEl = el("greetMeta");
  if (metaEl) {
    const labels = (typeof ROLE_KEYS !== "undefined" ? ROLE_KEYS : []).reduce(function (acc, r) { acc[r.k] = r.ar; return acc; }, {});
    const mine = rolesOfMe().map(function (r) { return labels[r] || r; }).join(" • ");
    metaEl.textContent = mine + (u.student_code ? " • رقم " + u.student_code : "");
  }
  const hi = el("greetHi");
  if (hi) {
    const h = new Date().getHours();
    hi.textContent = h < 12 ? "صباح الخير" : (h < 17 ? "نهارك سعيد" : "مساء الخير");
  }
  const ava = el("avatarBtn");
  if (ava) {
    const initial = String(u.name || "إ").trim().charAt(0) || "إ";
    ava.innerHTML = "<span>" + esc(initial) + "</span>";
  }
}

function go(view) {
  state.view = view;
  PAGE_VIEWS.forEach(function (v) {
    const sec = el("view-" + v);
    if (sec) sec.classList.toggle("hidden", v !== view);
  });
  document.querySelectorAll(".nav-btn").forEach(function (b) {
    b.classList.toggle("on", b.getAttribute("data-nav") === view);
  });
  if (typeof render === "function") render(view);
  else if (typeof adminRender === "function" && ["admin", "apps", "students", "circles", "staff"].indexOf(view) !== -1) adminRender(view);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/** حماية الصفحة: أي دور مش مسموح يترمي على صفحته. */
function gatePage(allowed) {
  const mine = rolesOfMe();
  const ok = mine.some(function (r) { return allowed.indexOf(r) !== -1; });
  if (!ok) { location.replace(homeForRoles(mine)); return false; }
  return true;
}

/** شاشة الدخول لو مفيش جلسة. */
function requireSession() {
  if (restoreSession()) return true;
  const gate = el("loginGate");
  if (gate) gate.classList.remove("hidden");
  const app = el("appView");
  if (app) app.classList.add("hidden");
  return false;
}

async function doPageLogin(ev) {
  if (ev) ev.preventDefault();
  const id = el("loginId").value.trim();
  const pass = el("loginPass").value;
  const errBox = el("loginError");
  if (errBox) errBox.classList.add("hidden");
  if (!id || !pass) {
    if (errBox) { errBox.textContent = "أدخل الرقم المؤسسي وكلمة المرور."; errBox.classList.remove("hidden"); }
    return;
  }
  const btn = el("loginBtn");
  if (btn) { btn.disabled = true; btn.textContent = "جاري الدخول..."; }
  try {
    const data = await api("login", { identifier: id, password: pass });
    state.token = data.token || "";
    state.user = data.user || null;
    persistSession();
    const target = homeForRoles();
    if (target !== location.pathname.split("/").pop()) { location.href = target; return; }
    location.reload();
  } catch (e) {
    if (errBox) { errBox.textContent = e.message || "تعذر الدخول."; errBox.classList.remove("hidden"); }
  } finally {
    if (btn) { btn.disabled = false; btn.textContent = "دخول"; }
  }
}

async function pageLogout() {
  try { await api("logout", {}); } catch (e) { /* تجاهل */ }
  clearSession();
  location.href = "index.html";
}
