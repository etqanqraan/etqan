/* ══════════════════════════════════════════════════════════════════════
   إتقان — لوحة مدير البيانات (data.html)
   كل النداءات من js/api.js، وكل التنسيق من css/app.css.
   الإجراءات المستخدمة موجودة في Code.gs وبس:
   bootstrap · updateUser · createCircle · updateCircle · register ·
   approveUser · exportBackup
   ══════════════════════════════════════════════════════════════════════ */

/* ---------- اللغة ---------- */
function L(ar, en) { return isEN() ? en : ar; }

const ROLE_KEYS = [
  { k: "admin", ar: "المدير العام", en: "General manager" },
  { k: "section_manager", ar: "مدير قسم", en: "Section manager" },
  { k: "data_manager", ar: "مدير البيانات", en: "Data manager" },
  { k: "teacher", ar: "معلم", en: "Teacher" },
  { k: "tester", ar: "مختبر", en: "Tester" },
  { k: "followup", ar: "متابع", en: "Follow-up" },
  { k: "supervisor", ar: "مشرف", en: "Supervisor" },
  { k: "applications_admin", ar: "مسؤول الطلبات", en: "Applications admin" },
  { k: "student", ar: "طالب", en: "Student" }
];

function roleLabel(key) {
  const r = ROLE_KEYS.filter(function (x) { return x.k === key; })[0];
  return r ? L(r.ar, r.en) : key;
}

function paintMetaLocalized() {
  const box = el("greetMeta");
  if (!box) return;
  const u = state.user || {};
  const mine = rolesOfMe().map(roleLabel).join(" • ");
  box.textContent = mine + (u.student_code ? " • " + L("رقم ", "No. ") + u.student_code : "");
}

/* ---------- أدوات نص وتاريخ ---------- */
function val(id) { const n = el(id); return n ? String(n.value) : ""; }

function fmtDate(iso) {
  const s = String(iso || "").slice(0, 10);
  return s || "—";
}

function digitsOnly(v) { return String(v || "").replace(/[^\d]/g, ""); }

function normPhone(v) {
  const d = digitsOnly(v);
  return d.length > 9 ? d.slice(-9) : d;
}

function normName(v) {
  return String(v || "")
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/\s+/g, " ").trim().toLowerCase();
}

function normKey(v) {
  return String(v || "").toLowerCase()
    .replace(/[\u064B-\u0652\u0640]/g, "")
    .replace(/[أإآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
    .replace(/[\s_\-.:#،]/g, "")
    .trim();
}

function stamp() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

/* ---------- CSV ---------- */
function csvCell(v) {
  let s = String(v === null || v === undefined ? "" : v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;          // منع تفسير الخلية كمعادلة في Excel
  return '"' + s.replace(/"/g, '""') + '"';
}

function toCsv(rows) {
  return rows.map(function (r) { return r.map(csvCell).join(","); }).join("\r\n");
}

function downloadFile(name, text, mime) {
  const blob = new Blob([text], { type: mime || "text/plain;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a);
  a.click();
  setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 800);
}

function downloadCsv(name, rows) {
  downloadFile(name, "\uFEFF" + toCsv(rows), "text/csv;charset=utf-8;");
}

function detectDelimiter(text) {
  const first = String(text || "").split(/\r?\n/)[0] || "";
  const tabs = (first.match(/\t/g) || []).length;
  const commas = (first.match(/,/g) || []).length;
  const semis = (first.match(/;/g) || []).length;
  let best = ",", n = commas;
  if (tabs > n) { best = "\t"; n = tabs; }
  if (semis > n) { best = ";"; }
  return best;
}

function parseTable(text, delim) {
  const src = String(text || "").replace(/^\uFEFF/, "");
  const rows = [];
  let row = [], field = "", inQ = false, i = 0;
  while (i < src.length) {
    const c = src.charAt(i);
    if (inQ) {
      if (c === '"') {
        if (src.charAt(i + 1) === '"') { field += '"'; i += 2; continue; }
        inQ = false; i++; continue;
      }
      field += c; i++; continue;
    }
    if (c === '"') { inQ = true; i++; continue; }
    if (c === delim) { row.push(field); field = ""; i++; continue; }
    if (c === "\r") { i++; continue; }
    if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; i++; continue; }
    field += c; i++;
  }
  row.push(field);
  rows.push(row);
  return rows.filter(function (r) { return r.some(function (x) { return String(x).trim() !== ""; }); });
}

/* ---------- كلمة مرور مؤقتة ---------- */
function randPassword(len) {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const n = len || 8;
  const buf = new Uint32Array(n);
  if (window.crypto && crypto.getRandomValues) { crypto.getRandomValues(buf); }
  else { for (let i = 0; i < n; i++) { buf[i] = Math.floor(Math.random() * 4294967296); } }
  let out = "";
  for (let i = 0; i < n; i++) { out += alphabet.charAt(buf[i] % alphabet.length); }
  return out;
}

/* ---------- الحالة ---------- */
const D = {
  loaded: false, loading: false, error: null,
  users: [], circles: [], blacklist: [],
  view: "students",
  q: "", fStatus: "all", fCircle: "", fGender: "",
  selUser: null, editUser: false,
  selCircle: null, formCircle: null,
  csvText: "", preview: null, importing: false, importProgress: null,
  importResult: null, importCircle: "",
  keeper: {}, cleanupFlash: "",
  backup: null, backupError: null, backupLoading: false,
  confirm: null
};

const VIEWS = ["students", "circles", "import", "export", "cleanup", "backup", "account"];

/* ---------- تحميل البيانات ---------- */
async function loadData(force) {
  if (D.loading) return;
  if (D.loaded && !force) return;
  D.loading = true; D.error = null;
  try {
    const b = await api("bootstrap");
    D.users = (b && b.users) || [];
    D.circles = (b && b.circles) || [];
    D.blacklist = (b && b.blacklist) || [];
    D.loaded = true;
  } catch (e) {
    D.error = { code: (e && e.code) || "ERROR", message: (e && e.message) || "" };
  } finally {
    D.loading = false;
  }
}

function dataReload() {
  D.loaded = false; D.error = null;
  loadData(true).then(function () { dataRender(D.view); });
}

function ensureData(box) {
  if (D.loaded) return true;
  if (D.error) {
    box.innerHTML =
      '<div class="ad-head"><h2>' + esc(L("تعذر تحميل البيانات", "Could not load the data")) + "</h2>" +
      '<button class="btn-mini" type="button" onclick="dataReload()">' + esc(L("إعادة المحاولة", "Try again")) + "</button></div>" +
      '<div class="card"><div class="q-title">' + esc(D.error.code) + "</div>" +
      '<p class="tiny muted" style="margin:6px 0 0;">' + esc(D.error.message) + "</p>" +
      '<p class="tiny muted" style="margin:10px 0 0;">' +
      esc(L("الخادم بيرفض الإجراء ده لدورك. راجع صلاحيات دور مدير البيانات في تبويب Roles.",
        "The server refused this action for your role. Check the data manager permissions in the Roles tab.")) +
      "</p></div>";
    return false;
  }
  box.innerHTML = '<div class="empty">' + esc(L("جاري تحميل البيانات…", "Loading data…")) + "</div>";
  if (!D.loading) { loadData().then(function () { dataRender(D.view); }); }
  return false;
}

/* ---------- التنقل ---------- */
const NAV_ICONS = {
  students: '<circle cx="9" cy="8.2" r="3.1"/><path d="M3.4 20c0-3 2.5-5 5.6-5s5.6 2 5.6 5"/><path d="M16.2 5.6a3 3 0 0 1 0 5.5"/><path d="M17.4 15.2c1.9.5 3.2 2 3.2 4.8"/>',
  circles: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3.6v3"/><path d="M12 17.4v3"/>',
  import: '<path d="M12 16.4V4"/><path d="M7.4 8.6 12 4l4.6 4.6"/><path d="M4 15.4v4.2h16v-4.2"/>',
  export: '<path d="M12 4v12.4"/><path d="M7.4 11.8 12 16.4l4.6-4.6"/><path d="M4 15.4v4.2h16v-4.2"/>',
  cleanup: '<path d="M4.4 6.4h15.2"/><path d="M9.4 6.4V4h5.2v2.4"/><path d="M6.6 6.4 7.6 20h8.8l1-13.6"/><path d="M10.2 10v6"/><path d="M13.8 10v6"/>',
  backup: '<path d="M12 3.4 20 7v5.2c0 4.3-3.2 7.4-8 8.4-4.8-1-8-4.1-8-8.4V7z"/><path d="M9.4 12.2l1.9 1.9 3.4-3.6"/>',
  account: '<circle cx="12" cy="8" r="3.4"/><path d="M4.8 20c0-3.6 3.2-6 7.2-6s7.2 2.4 7.2 6"/>'
};

function dataNavItems() {
  return [
    { v: "students", label: L("الطلاب", "Students"), ico: NAV_ICONS.students },
    { v: "circles", label: L("الحلقات", "Circles"), ico: NAV_ICONS.circles },
    { v: "import", label: L("استيراد", "Import"), ico: NAV_ICONS.import },
    { v: "export", label: L("تصدير", "Export"), ico: NAV_ICONS.export },
    { v: "cleanup", label: L("تنظيف", "Cleanup"), ico: NAV_ICONS.cleanup },
    { v: "backup", label: L("احتياطي", "Backup"), ico: NAV_ICONS.backup },
    { v: "account", label: L("حسابي", "Account"), ico: NAV_ICONS.account }
  ];
}

function buildDataNav() {
  const box = el("bottomNav");
  if (!box) return;
  box.innerHTML = dataNavItems().map(function (it) {
    return '<button class="nav-btn" data-nav="' + it.v + '" type="button" onclick="dataGo(\'' + it.v + '\')">' +
      '<span class="nav-ico"><svg viewBox="0 0 24 24">' + it.ico + "</svg></span>" + it.label + "</button>";
  }).join("");
}

function defaultDataView() { return "students"; }

function setView(view) {
  D.view = view;
  state.view = view;
  VIEWS.forEach(function (v) {
    const sec = el("view-" + v);
    if (sec) sec.classList.toggle("hidden", v !== view);
  });
  document.querySelectorAll(".nav-btn[data-nav]").forEach(function (b) {
    b.classList.toggle("on", b.getAttribute("data-nav") === view);
  });
  dataRender(view);
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function dataGo(view) {
  if (view === "students") { D.selUser = null; D.editUser = false; }
  if (view === "circles") { D.selCircle = null; D.formCircle = null; }
  setView(view);
}

/* ---------- الراوتر ---------- */
function dataRender(view) {
  const box = el("view-" + view);
  if (!box) return;
  if (view === "account") { renderAccountPage(box); return; }
  if (!ensureData(box)) return;
  if (view === "students") { renderStudents(box); return; }
  if (view === "circles") { renderCircles(box); return; }
  if (view === "import") { renderImport(box); return; }
  if (view === "export") { renderExport(box); return; }
  if (view === "cleanup") { renderCleanup(box); return; }
  if (view === "backup") { renderBackup(box); return; }
}

function onLangChanged() {
  if (!state.user) return;
  buildDataNav();
  paintHeader();
  paintMetaLocalized();
  dataRender(D.view);
}

/* ---------- عناصر مشتركة ---------- */
function head(title, extra) {
  return '<div class="ad-head"><h2>' + esc(title) + "</h2>" + (extra || "") + "</div>";
}
function refreshBtn() {
  return '<button class="btn-mini" type="button" onclick="dataReload()">' + esc(L("تحديث", "Refresh")) + "</button>";
}
function statCard(label, value) {
  return '<div class="stat"><div class="stat-v">' + esc(String(value)) + '</div><div class="stat-l">' + esc(label) + "</div></div>";
}
function kv(k, v) {
  return '<div class="kv"><span>' + esc(k) + "</span><b>" + esc(v || "—") + "</b></div>";
}

/* ---------- الطلاب ---------- */
function isStudent(u) {
  const roles = u.roles || [];
  if (roles.indexOf("student") !== -1) return true;
  if (roles.length) return false;
  const req = u.requestedRoles || [];
  return !req.length || req.indexOf("student") !== -1;
}

function students() { return D.users.filter(isStudent); }

function statusKey(u) {
  if (u.is_blocked) return "blocked";
  const s = String(u.status || "");
  if (s === "active") return "active";
  if (s === "rejected") return "rejected";
  if (!s || s === "pending_approval") return "pending";
  return "other";
}

const STATUS_TEXT = {
  active: ["نشط", "Active"],
  pending: ["بانتظار الاعتماد", "Pending"],
  rejected: ["مرفوض", "Rejected"],
  blocked: ["محظور", "Blocked"],
  other: ["—", "—"]
};
const STATUS_CLASS = { active: "ok", pending: "new", rejected: "no", blocked: "no", other: "" };

function statusLabel(k) { const v = STATUS_TEXT[k] || STATUS_TEXT.other; return L(v[0], v[1]); }
function statusPill(u) {
  const k = statusKey(u);
  return '<span class="pill ' + (STATUS_CLASS[k] || "") + '">' + esc(statusLabel(k)) + "</span>";
}
function genderLabel(g) { return String(g || "male") === "female" ? L("أنثى", "Female") : L("ذكر", "Male"); }
function genderOptions(cur) {
  const v = String(cur || "male") === "female" ? "female" : "male";
  return '<option value="male"' + (v === "male" ? " selected" : "") + ">" + L("ذكر", "Male") + "</option>" +
    '<option value="female"' + (v === "female" ? " selected" : "") + ">" + L("أنثى", "Female") + "</option>";
}
function circleById(id) {
  return D.circles.filter(function (c) { return String(c.id) === String(id); })[0];
}
function circleNames(u) {
  return (u.enrolledCircleIds || []).map(function (id) {
    const c = circleById(id);
    return c ? c.name : null;
  }).filter(Boolean);
}
function circleNamesText(u) {
  const n = circleNames(u);
  return n.length ? n.join("، ") : L("بدون حلقة", "No circle");
}
function circleOptions(selected, emptyLabel) {
  let h = '<option value="">' + esc(emptyLabel) + "</option>";
  D.circles.forEach(function (c) {
    h += '<option value="' + esc(c.id) + '"' + (String(selected) === String(c.id) ? " selected" : "") + ">" + esc(c.name) + "</option>";
  });
  return h;
}

function filteredStudents() {
  const q = String(D.q || "").trim().toLowerCase();
  return students().filter(function (u) {
    if (D.fStatus !== "all" && statusKey(u) !== D.fStatus) return false;
    if (D.fCircle) {
      const ids = (u.enrolledCircleIds || []).map(String);
      if (D.fCircle === "none") { if (ids.length) return false; }
      else if (ids.indexOf(String(D.fCircle)) === -1) return false;
    }
    if (D.fGender && String(u.gender || "male") !== D.fGender) return false;
    if (!q) return true;
    return [u.name, u.studentCode, u.email, u.phone].join(" ").toLowerCase().indexOf(q) !== -1;
  });
}

const STATUS_TABS = ["all", "active", "pending", "rejected", "blocked"];

function renderStudents(box) {
  if (D.selUser) { renderStudentRecord(box); return; }
  const all = students();
  const counts = { all: all.length, active: 0, pending: 0, rejected: 0, blocked: 0, other: 0 };
  all.forEach(function (u) { counts[statusKey(u)] = (counts[statusKey(u)] || 0) + 1; });

  let h = head(L("الطلاب", "Students"), refreshBtn());
  h += '<div class="stats">' +
    statCard(L("إجمالي الطلاب", "Students"), all.length) +
    statCard(L("نشط", "Active"), counts.active) +
    statCard(L("بانتظار الاعتماد", "Pending"), counts.pending) +
    statCard(L("الحلقات", "Circles"), D.circles.length) +
    "</div>";

  h += '<input id="stuSearch" class="input" type="search" placeholder="' +
    esc(L("ابحث بالاسم أو الرقم المؤسسي أو البريد أو الهاتف", "Search by name, student code, email or phone")) +
    '" value="' + esc(D.q) + '" oninput="setQ(this.value)" />';

  h += '<div class="tabs" style="margin-top:12px;">' + STATUS_TABS.map(function (k) {
    const label = k === "all" ? L("الكل", "All") : statusLabel(k);
    return '<button type="button" class="tab' + (D.fStatus === k ? " on" : "") + '" onclick="setStatusFilter(\'' + k + '\')">' +
      esc(label) + " (" + (counts[k] || 0) + ")</button>";
  }).join("") + "</div>";

  h += '<div class="grid2" style="margin-bottom:10px;">' +
    '<select class="input" onchange="setCircleFilter(this.value)">' +
    '<option value="">' + esc(L("كل الحلقات", "All circles")) + "</option>" +
    '<option value="none"' + (D.fCircle === "none" ? " selected" : "") + ">" + esc(L("بدون حلقة", "No circle")) + "</option>" +
    D.circles.map(function (c) {
      return '<option value="' + esc(c.id) + '"' + (String(D.fCircle) === String(c.id) ? " selected" : "") + ">" + esc(c.name) + "</option>";
    }).join("") + "</select>" +
    '<select class="input" onchange="setGenderFilter(this.value)">' +
    '<option value="">' + esc(L("الكل (نوع)", "All (gender)")) + "</option>" +
    '<option value="male"' + (D.fGender === "male" ? " selected" : "") + ">" + L("ذكر", "Male") + "</option>" +
    '<option value="female"' + (D.fGender === "female" ? " selected" : "") + ">" + L("أنثى", "Female") + "</option>" +
    "</select></div>";

  h += '<div id="stuCount" class="tiny muted" style="margin:0 2px 8px;"></div>';
  h += '<div id="stuList"></div>';
  box.innerHTML = h;
  paintStudentList();
}

function paintStudentList() {
  const box = el("stuList");
  if (!box) return;
  const list = filteredStudents();
  const total = students().length;
  const cnt = el("stuCount");
  if (cnt) cnt.textContent = list.length + " " + L("طالب مطابق", "matching students");

  if (!list.length) {
    box.innerHTML = '<div class="empty">' + esc(total
      ? L("مفيش طالب مطابق للبحث أو الفلاتر دي.", "No student matches this search or these filters.")
      : L("مفيش طلاب في تبويب Users لسه.", "No students in the Users tab yet.")) + "</div>";
    return;
  }
  const shown = list.slice(0, 200);
  let h = '<div class="ad-list">' + shown.map(studentRow).join("") + "</div>";
  if (list.length > shown.length) {
    h += '<div class="hint tiny muted">' + esc(L("بيظهر أول ٢٠٠ سجل. استخدم البحث أو الفلاتر توصل للباقي.",
      "Showing the first 200 records. Use search or filters to reach the rest.")) + "</div>";
  }
  box.innerHTML = h;
}

function studentRow(u) {
  const sub = [u.studentCode || "—", u.phone || L("بدون هاتف", "no phone"), circleNamesText(u)].join(" • ");
  return '<div class="ad-row" onclick="openStudent(\'' + esc(u.id) + '\')">' +
    '<div class="ad-main"><div class="ad-t">' + esc(u.name || "—") + "</div>" +
    '<div class="ad-s">' + esc(sub) + "</div></div>" + statusPill(u) + "</div>";
}

function setQ(v) { D.q = v; paintStudentList(); }
function setStatusFilter(k) { D.fStatus = k; dataRender("students"); }
function setCircleFilter(v) { D.fCircle = v; dataRender("students"); }
function setGenderFilter(v) { D.fGender = v; dataRender("students"); }

function openStudent(id) { D.selUser = id; D.editUser = false; dataRender("students"); }
function closeStudent() { D.selUser = null; D.editUser = false; dataRender("students"); }
function startEditStudent() { D.editUser = true; dataRender("students"); }
function cancelEditStudent() { D.editUser = false; dataRender("students"); }

/* ---------- سجل الطالب ---------- */
function renderStudentRecord(box) {
  const u = D.users.filter(function (x) { return String(x.id) === String(D.selUser); })[0];
  if (!u) { D.selUser = null; renderStudents(box); return; }

  let h = '<div class="ad-head"><button class="back-mini" type="button" onclick="closeStudent()">→</button>' +
    "<h2>" + esc(u.name || L("طالب", "Student")) + "</h2>" + statusPill(u) + "</div>";

  h += '<div class="card">';
  h += kv(L("الرقم المؤسسي", "Student code"), u.studentCode);
  h += kv(L("الحالة", "Status"), statusLabel(statusKey(u)));
  h += kv(L("النوع", "Gender"), genderLabel(u.gender));
  h += kv(L("البريد", "Email"), u.email);
  h += kv(L("الهاتف", "Phone"), u.phone);
  h += kv(L("الحلقات", "Circles"), circleNamesText(u));
  h += kv(L("الأدوار", "Roles"), (u.roles || []).map(roleLabel).join("، "));
  h += kv(L("الأدوار المطلوبة", "Requested roles"), (u.requestedRoles || []).map(roleLabel).join("، "));
  h += kv(L("تاريخ التسجيل", "Registered"), fmtDate(u.createdAt));
  h += kv(L("آخر تحديث", "Last update"), fmtDate(u.updatedAt));
  h += "</div>";

  h += D.editUser ? studentEditForm(u)
    : '<button class="btn btn-ghost" style="margin-top:14px;" type="button" onclick="startEditStudent()">' +
      esc(L("تعديل البيانات", "Edit details")) + "</button>";

  h += '<div class="card" style="margin-top:14px;"><div class="q-title">' + esc(L("حالة الحساب", "Account status")) + "</div>";
  h += '<p class="tiny muted" style="margin:0 0 10px;">' +
    esc(L("التغيير بيتم في تبويب Users، ويمكن الرجوع عنه في أي وقت.",
      "This changes the Users tab and can be undone at any time.")) + "</p>";
  if (statusKey(u) === "rejected") {
    h += '<button class="btn btn-ghost" type="button" onclick="askStudentStatus(\'active\')">' +
      esc(L("إرجاع كنشط", "Restore as active")) + "</button>";
  } else {
    h += '<button class="btn btn-danger" type="button" onclick="askStudentStatus(\'rejected\')">' +
      esc(L("تعليم كمرفوض", "Mark as rejected")) + "</button>";
  }
  h += "</div>";

  box.innerHTML = h;
}

function studentEditForm(u) {
  let h = '<div class="card" style="margin-top:14px;">';
  h += '<div class="q"><label class="q-title" for="suName">' + esc(L("الاسم", "Name")) + "</label>" +
    '<input id="suName" class="input" value="' + esc(u.name || "") + '" /></div>';
  h += '<div class="grid2">' +
    '<div class="q"><label class="q-title" for="suPhone">' + esc(L("الهاتف", "Phone")) + "</label>" +
    '<input id="suPhone" class="input" value="' + esc(u.phone || "") + '" /></div>' +
    '<div class="q"><label class="q-title" for="suEmail">' + esc(L("البريد", "Email")) + "</label>" +
    '<input id="suEmail" class="input" value="' + esc(u.email || "") + '" /></div>' +
    "</div>";
  h += '<div class="q"><label class="q-title" for="suGender">' + esc(L("النوع", "Gender")) + "</label>" +
    '<select id="suGender" class="input">' + genderOptions(u.gender) + "</select></div>";
  h += '<div class="q"><div class="q-title">' + esc(L("الحلقات", "Circles")) + '</div><div class="opt-grid" id="stuCircles">';
  if (!D.circles.length) {
    h += '<span class="hint">' + esc(L("مفيش حلقات في تبويب Circles لسه.", "No circles in the Circles tab yet.")) + "</span>";
  }
  D.circles.forEach(function (c) {
    const on = (u.enrolledCircleIds || []).map(String).indexOf(String(c.id)) !== -1;
    h += '<button type="button" class="opt' + (on ? " on" : "") + '" data-cid="' + esc(c.id) + '" onclick="this.classList.toggle(\'on\')">' +
      esc(c.name) + "</button>";
  });
  h += "</div></div>";
  h += '<button class="btn" type="button" onclick="saveStudent()">' + esc(L("حفظ التعديلات", "Save changes")) + "</button>";
  h += '<button class="btn btn-ghost" style="margin-top:10px;" type="button" onclick="cancelEditStudent()">' +
    esc(L("إلغاء", "Cancel")) + "</button>";
  h += "</div>";
  return h;
}

async function saveStudent() {
  const name = val("suName").trim();
  const phone = val("suPhone").trim();
  const email = val("suEmail").trim();
  const gender = val("suGender") || "male";
  const ids = Array.prototype.slice.call(document.querySelectorAll("#stuCircles [data-cid].on"))
    .map(function (b) { return b.getAttribute("data-cid"); });
  if (name.length < 2) { toast(L("الاسم لازم حرفين على الأقل", "Name needs at least 2 characters"), "err"); return; }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast(L("بريد إلكتروني غير صحيح", "Invalid email"), "err"); return; }
  try {
    await api("updateUser", { id: D.selUser, name: name, phone: phone, email: email, gender: gender, enrolledCircleIds: ids });
    D.editUser = false;
    D.loaded = false;
    await loadData(true);
    dataRender("students");
    toast(L("تم الحفظ", "Saved"));
  } catch (e) {
    toast((e && e.message) || L("تعذر الحفظ", "Could not save"), "err");
  }
}

function askStudentStatus(next) {
  const u = D.users.filter(function (x) { return String(x.id) === String(D.selUser); })[0];
  if (!u) return;
  const toReject = next === "rejected";
  openConfirm({
    title: toReject ? L("تعليم الطالب كمرفوض؟", "Mark student as rejected?") : L("إرجاع الطالب كنشط؟", "Restore student as active?"),
    sub: u.name || "",
    body: '<p class="tiny muted" style="margin:0;">' + esc(toReject
      ? L("الحالة في تبويب Users هتبقى rejected والحساب مش هيفتح. الحلقات مش هتتغير، والرجوع متاح في أي وقت.",
        "Status becomes rejected in the Users tab and the account cannot sign in. Circles are unchanged and this can be undone.")
      : L("الحالة هترجع active والحساب هيفتح تاني.", "Status goes back to active and the account can sign in again.")) + "</p>",
    ok: toReject ? L("تعليم كمرفوض", "Mark as rejected") : L("إرجاع", "Restore"),
    danger: toReject,
    run: async function () {
      await api("updateUser", { id: u.id, status: next });
      D.loaded = false;
      await loadData(true);
      dataRender("students");
      toast(toReject ? L("اتعلّم كمرفوض", "Marked as rejected") : L("رجع نشط", "Restored"));
    }
  });
}

/* ---------- الحلقات ---------- */
function circleStudents(c) {
  return students().filter(function (u) {
    return (u.enrolledCircleIds || []).map(String).indexOf(String(c.id)) !== -1;
  });
}

function teachers() {
  return D.users.filter(function (u) { return (u.roles || []).indexOf("teacher") !== -1; });
}

function renderCircles(box) {
  if (D.formCircle !== null) {
    const target = D.formCircle ? circleById(D.formCircle) : null;
    if (D.formCircle && !target) { D.formCircle = null; }
    else { renderCircleForm(box, target); return; }
  }
  if (D.selCircle) { renderCircleDetail(box); return; }

  let h = head(L("الحلقات", "Circles"), refreshBtn());
  h += '<button class="btn" type="button" onclick="startNewCircle()">' + esc(L("حلقة جديدة", "New circle")) + "</button>";

  if (!D.circles.length) {
    h += '<div class="empty">' + esc(L("مفيش حلقات في تبويب Circles لسه.", "No circles in the Circles tab yet.")) + "</div>";
  } else {
    h += '<div class="ad-list" style="margin-top:14px;">' + D.circles.map(circleRow).join("") + "</div>";
  }
  box.innerHTML = h;
}

function circleRow(c) {
  const n = circleStudents(c).length;
  const max = Number(c.maxStudents || 0);
  const cap = max ? L("السعة ", "capacity ") + max : "";
  const sub = [c.type || "", c.teacherName || "", c.meetingTime || "", cap].filter(Boolean).join(" • ");
  const full = max && n >= max;
  return '<div class="ad-row" onclick="openCircle(\'' + esc(c.id) + '\')">' +
    '<div class="ad-main"><div class="ad-t">' + esc(c.name || "—") + "</div>" +
    '<div class="ad-s">' + esc(sub || "—") + "</div></div>" +
    '<span class="pill' + (full ? " new" : "") + '">' + n + " " + esc(L("طالب", "students")) + "</span></div>";
}

function openCircle(id) { D.selCircle = id; D.formCircle = null; dataRender("circles"); }
function closeCircle() { D.selCircle = null; dataRender("circles"); }
function startNewCircle() { D.formCircle = ""; D.selCircle = null; dataRender("circles"); }
function closeCircleForm() { D.formCircle = null; D.selCircle = null; dataRender("circles"); }

function renderCircleDetail(box) {
  const c = circleById(D.selCircle);
  if (!c) { D.selCircle = null; renderCircles(box); return; }
  const list = circleStudents(c);
  let h = '<div class="ad-head"><button class="back-mini" type="button" onclick="closeCircle()">→</button>' +
    "<h2>" + esc(c.name || L("حلقة", "Circle")) + "</h2>" +
    '<span class="pill">' + list.length + " " + esc(L("طالب", "students")) + "</span></div>";

  h += '<div class="card">';
  h += kv(L("الاسم", "Name"), c.name);
  h += kv(L("النوع", "Type"), c.type);
  h += kv(L("المعلم", "Teacher"), c.teacherName);
  h += kv(L("وقت اللقاء", "Meeting time"), c.meetingTime);
  h += kv(L("الجزء المستهدف", "Target juz"), c.targetJuz);
  h += kv(L("أقصى عدد", "Max students"), Number(c.maxStudents) ? String(Number(c.maxStudents)) : "—");
  h += kv(L("النوع (ذكر/أنثى)", "Gender"), genderLabel(c.gender));
  h += "</div>";

  h += '<div class="section-title"><h2>' + esc(L("طلاب الحلقة", "Students in this circle")) + "</h2></div>";
  if (!list.length) {
    h += '<div class="empty">' + esc(L("مفيش طلاب مسجلين في الحلقة دي.", "No students are enrolled in this circle.")) + "</div>";
  } else {
    h += '<div class="ad-list">' + list.map(function (u) {
      return '<div class="ad-row" onclick="openStudentFromCircle(\'' + esc(u.id) + '\')">' +
        '<div class="ad-main"><div class="ad-t">' + esc(u.name || "—") + "</div>" +
        '<div class="ad-s">' + esc([u.studentCode || "", u.phone || ""].filter(Boolean).join(" • ")) + "</div></div>" +
        statusPill(u) + "</div>";
    }).join("") + "</div>";
  }

  h += '<button class="btn btn-ghost" style="margin-top:14px;" type="button" onclick="editCircle()">' +
    esc(L("تعديل الحلقة", "Edit circle")) + "</button>";
  box.innerHTML = h;
}

function openStudentFromCircle(id) {
  D.selUser = id; D.editUser = false;
  setView("students");
}

function editCircle() { D.formCircle = D.selCircle; dataRender("circles"); }

function renderCircleForm(box, c) {
  const isNew = !c;
  const types = [];
  D.circles.forEach(function (x) { if (x.type && types.indexOf(x.type) === -1) types.push(x.type); });
  if (types.indexOf("memorization") === -1) types.push("memorization");

  let h = '<div class="ad-head"><button class="back-mini" type="button" onclick="closeCircleForm()">→</button>' +
    "<h2>" + esc(isNew ? L("حلقة جديدة", "New circle") : L("تعديل الحلقة", "Edit circle")) + "</h2></div>";

  h += '<div class="card">';
  h += '<div class="q"><label class="q-title" for="cName">' + esc(L("اسم الحلقة", "Circle name")) + "</label>" +
    '<input id="cName" class="input" value="' + esc(isNew ? "" : (c.name || "")) + '" /></div>';

  h += '<div class="q"><label class="q-title" for="cType">' + esc(L("النوع", "Type")) + "</label>" +
    '<input id="cType" class="input" list="circleTypes" value="' + esc(isNew ? "memorization" : (c.type || "")) + '" />' +
    '<datalist id="circleTypes">' + types.map(function (t) { return '<option value="' + esc(t) + '"></option>'; }).join("") + "</datalist>" +
    '<div class="hint">' + esc(L("القيمة الافتراضية memorization، ونفس القيم المستخدمة في الشيت ظاهرة للاختيار.",
      "The default is memorization; values already used in the sheet are offered too.")) + "</div></div>";

  h += '<div class="q"><label class="q-title" for="cTeacher">' + esc(L("المعلم", "Teacher")) + "</label>" +
    '<select id="cTeacher" class="input"><option value="">' + esc(L("بدون معلم", "No teacher")) + "</option>" +
    teachers().map(function (t) {
      return '<option value="' + esc(t.id) + '"' + (!isNew && String(c.teacherId) === String(t.id) ? " selected" : "") + ">" +
        esc(t.name || "—") + (t.studentCode ? " — " + esc(t.studentCode) : "") + "</option>";
    }).join("") + "</select>" +
    (teachers().length ? "" : '<div class="hint">' + esc(L("مفيش حساب بدور معلم في الشيت.", "No account with the teacher role in the sheet.")) + "</div>") +
    "</div>";

  h += '<div class="grid2">' +
    '<div class="q"><label class="q-title" for="cTime">' + esc(L("وقت اللقاء", "Meeting time")) + "</label>" +
    '<input id="cTime" class="input" placeholder="' + esc(L("يومياً عصراً", "Daily, afternoon")) + '" value="' + esc(isNew ? "" : (c.meetingTime || "")) + '" /></div>' +
    '<div class="q"><label class="q-title" for="cJuz">' + esc(L("الجزء المستهدف", "Target juz")) + "</label>" +
    '<input id="cJuz" class="input" placeholder="' + esc(L("جزء عم", "Juz Amma")) + '" value="' + esc(isNew ? "" : (c.targetJuz || "")) + '" /></div>' +
    "</div>";

  h += '<div class="grid2">' +
    '<div class="q"><label class="q-title" for="cMax">' + esc(L("أقصى عدد طلاب", "Max students")) + "</label>" +
    '<input id="cMax" class="input" type="number" min="0" value="' + esc(isNew ? "15" : String(Number(c.maxStudents) || 0)) + '" /></div>' +
    '<div class="q"><label class="q-title" for="cGender">' + esc(L("نوع الحلقة", "Circle gender")) + "</label>" +
    '<select id="cGender" class="input">' + genderOptions(isNew ? "male" : c.gender) + "</select></div>" +
    "</div>";

  h += '<button class="btn" type="button" onclick="saveCircle(' + (isNew ? "null" : "'" + esc(c.id) + "'") + ')">' +
    esc(isNew ? L("إنشاء الحلقة", "Create circle") : L("حفظ التعديلات", "Save changes")) + "</button>";
  h += '<button class="btn btn-ghost" style="margin-top:10px;" type="button" onclick="closeCircleForm()">' +
    esc(L("إلغاء", "Cancel")) + "</button>";
  h += "</div>";
  box.innerHTML = h;
}

async function saveCircle(id) {
  const name = val("cName").trim();
  if (!name) { toast(L("اسم الحلقة مطلوب", "Circle name is required"), "err"); return; }
  const payload = {
    name: name,
    type: val("cType").trim(),
    teacherId: val("cTeacher"),
    meetingTime: val("cTime").trim(),
    targetJuz: val("cJuz").trim(),
    maxStudents: Number(val("cMax")) || 0,
    gender: val("cGender") || "male"
  };
  try {
    if (id) { await api("updateCircle", { id: id, updates: payload }); }
    else { await api("createCircle", payload); }
    D.formCircle = null; D.selCircle = null;
    D.loaded = false;
    await loadData(true);
    dataRender("circles");
    toast(id ? L("تم تعديل الحلقة", "Circle updated") : L("اتعملت الحلقة", "Circle created"));
  } catch (e) {
    toast((e && e.message) || L("تعذر الحفظ", "Could not save"), "err");
  }
}

/* ---------- الاستيراد ---------- */
const HEAD_ALIASES = {
  name: ["name", "fullname", "studentname", "اسم", "الاسم", "اسمالطالب", "الاسمالكامل", "الطالب"],
  email: ["email", "mail", "emailaddress", "البريد", "البريدالالكتروني", "الايميل", "الايميلالالكتروني", "بريد"],
  phone: ["phone", "mobile", "whatsapp", "tel", "الهاتف", "الموبايل", "الجوال", "رقمالهاتف", "رقمالموبايل", "تليفون", "واتساب"],
  gender: ["gender", "sex", "النوع", "الجنس"],
  circle: ["circle", "halaqa", "الحلقه", "حلقه", "اسمالحلقه"]
};

function headerMap(firstRow) {
  const cells = (firstRow || []).map(normKey);
  const map = {};
  let hits = 0;
  Object.keys(HEAD_ALIASES).forEach(function (k) {
    const aliases = HEAD_ALIASES[k].map(normKey);
    for (let i = 0; i < cells.length; i++) {
      if (aliases.indexOf(cells[i]) !== -1) { map[k] = i; hits++; break; }
    }
  });
  return hits >= 2 ? map : null;
}

function parseGender(v) {
  const s = normKey(v);
  if (!s) return "male";
  if (["female", "f", "انثي", "انثى", "بنت", "فتاه", "طالبه", "امراه"].indexOf(s) !== -1) return "female";
  if (["male", "m", "ذكر", "ولد", "طالب", "رجل"].indexOf(s) !== -1) return "male";
  return null;
}

function findCircleByName(v) {
  const k = normName(v);
  return D.circles.filter(function (c) { return normName(c.name) === k; })[0] || null;
}

function onCsvInput(v) { D.csvText = v; }

function readCsvFile(input) {
  const f = input && input.files && input.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = function () {
    D.csvText = String(reader.result || "");
    D.preview = null;
    D.importResult = null;
    dataRender("import");
  };
  reader.readAsText(f, "utf-8");
}

function buildPreview() {
  if (!String(D.csvText || "").trim()) {
    toast(L("الصق الصفوف أو اختار ملف الأول", "Paste the rows or pick a file first"), "err");
    return;
  }
  D.preview = parsePreview(D.csvText);
  D.importResult = null;
  dataRender("import");
  scrollToPreview();
}

function scrollToPreview() {
  const sec = document.querySelector("#view-import .section-title");
  if (!sec) return;
  window.scrollTo({ top: Math.max(0, sec.getBoundingClientRect().top + window.pageYOffset - 16), behavior: "auto" });
}

function parsePreview(text) {
  const delim = detectDelimiter(text);
  const table = parseTable(text, delim);
  if (!table.length) return { rows: [], header: false, delim: delim };

  const map = headerMap(table[0]);
  const hasHeader = map !== null;
  const idx = hasHeader ? map : { name: 0, email: 1, phone: 2, gender: 3, circle: 4 };
  const body = hasHeader ? table.slice(1) : table;

  const usedEmail = {};
  D.users.forEach(function (u) {
    const e = String(u.email || "").toLowerCase().trim();
    if (e) usedEmail[e] = u.name || "";
  });
  const bannedEmail = {}, bannedPhone = {};
  D.blacklist.forEach(function (b) {
    const e = String(b.email || "").toLowerCase().trim();
    if (e) bannedEmail[e] = b.name || "";
    const p = normPhone(b.phone);
    if (p) bannedPhone[p] = b.name || "";
  });

  const seen = {};
  const rows = body.map(function (cells, i) {
    const lineNo = i + (hasHeader ? 2 : 1);
    const get = function (k) {
      const at = idx[k];
      if (at === undefined || at === null) return "";
      return String(cells[at] === undefined ? "" : cells[at]).trim();
    };
    const row = {
      line: lineNo,
      name: get("name"),
      email: get("email").toLowerCase(),
      phone: get("phone"),
      gender: "male",
      circleId: "",
      circleName: "",
      verdict: "create",
      reason: ""
    };
    const skip = function (why) { row.verdict = "skip"; row.reason = why; return row; };

    if (row.name.length < 2) return skip(L("الاسم ناقص أو أقل من حرفين", "Name missing or shorter than 2 characters"));
    if (!row.email) return skip(L("مفيش بريد — الخادم بيرفض التسجيل من غير بريد", "No email — the server refuses registration without one"));
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(row.email)) return skip(L("بريد إلكتروني غير صحيح", "Invalid email"));
    if (usedEmail[row.email]) return skip(L("البريد مستخدم بالفعل: ", "Email already used by ") + usedEmail[row.email]);
    if (bannedEmail[row.email]) return skip(L("البريد في قائمة الحظر", "Email is on the blacklist"));
    if (row.phone && bannedPhone[normPhone(row.phone)]) return skip(L("الهاتف في قائمة الحظر", "Phone is on the blacklist"));
    if (seen[row.email]) return skip(L("مكرر في نفس الملف (سطر ", "Duplicate inside this file (line ") + seen[row.email] + ")");
    seen[row.email] = lineNo;

    const g = parseGender(get("gender"));
    if (g === null) return skip(L("قيمة النوع غير مفهومة: ", "Unknown gender value: ") + get("gender"));
    row.gender = g;

    const circleRaw = get("circle");
    if (circleRaw) {
      const c = findCircleByName(circleRaw);
      if (!c) return skip(L("الحلقة غير موجودة: ", "Circle not found: ") + circleRaw);
      row.circleId = c.id;
      row.circleName = c.name;
    } else if (D.importCircle) {
      const c2 = circleById(D.importCircle);
      if (c2) { row.circleId = c2.id; row.circleName = c2.name; }
    }
    return row;
  });

  return { rows: rows, header: hasHeader, delim: delim };
}

function setImportCircle(v) {
  D.importCircle = v;
  if (D.preview) { D.preview = parsePreview(D.csvText); dataRender("import"); }
}

function renderImport(box) {
  let h = head(L("استيراد طلاب", "Import students"), refreshBtn());

  if (D.importing) { h += progressCard(); box.innerHTML = h; return; }

  h += '<div class="card">';
  h += '<div class="q"><label class="q-title" for="csvText">' + esc(L("الصق صفوف الطلاب (CSV)", "Paste student rows (CSV)")) + "</label>";
  h += '<textarea id="csvText" class="input" style="min-height:170px;direction:ltr;text-align:start;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13px;" placeholder="name,email,phone,gender,circle" oninput="onCsvInput(this.value)">' + esc(D.csvText) + "</textarea>";
  h += '<div class="hint">' + esc(L("أعمدة: الاسم، البريد، الهاتف، النوع، الحلقة — بأي ترتيب لو أول سطر عناوين. من غير عناوين بيتقرأوا بالترتيب ده. اللصق من Excel شغال كمان.",
    "Columns: name, email, phone, gender, circle — any order if the first row is a header. Without a header they are read in that order. Pasting from Excel works too.")) + "</div></div>";
  h += '<div class="file-row" style="margin-top:12px;"><input id="csvFile" type="file" accept=".csv,.txt,text/csv,text/plain" onchange="readCsvFile(this)" />' +
    '<span class="file-name">' + esc(L("أو اختار ملف CSV", "or pick a CSV file")) + "</span></div>";
  h += '<button class="btn" style="margin-top:14px;" type="button" onclick="buildPreview()">' +
    esc(L("معاينة قبل الإنشاء", "Preview before creating")) + "</button>";
  h += '<div class="hint tiny muted">' + esc(L("المعاينة مش بتكتب أي حاجة. الكتابة بتحصل بعد التأكيد بس.",
    "The preview writes nothing. Writing starts only after you confirm.")) + "</div>";
  h += "</div>";

  if (D.importResult) h += importResultCard();
  if (D.preview) h += previewCard();

  box.innerHTML = h;
}

function previewCard() {
  const p = D.preview;
  const ok = p.rows.filter(function (r) { return r.verdict === "create"; }).length;
  const bad = p.rows.length - ok;

  let h = '<div class="section-title"><h2>' + esc(L("المعاينة", "Preview")) + "</h2></div>";
  h += '<div class="stats">' + statCard(L("صفوف", "Rows"), p.rows.length) +
    statCard(L("هيتعمل", "Will create"), ok) +
    statCard(L("هيتخطى", "Skipped"), bad) + "</div>";

  if (!p.rows.length) {
    h += '<div class="empty">' + esc(L("مفيش صفوف مقروءة. تأكد إن فيه سطر بيانات تحت العناوين.",
      "No rows were read. Make sure there is a data row under the headers.")) + "</div>";
    return h;
  }

  h += '<div class="card" style="margin-bottom:12px;"><div class="q" style="margin-bottom:0;">' +
    '<label class="q-title" for="impCircle">' + esc(L("حلقة للصفوف اللي ملهاش حلقة", "Circle for rows without one")) + "</label>" +
    '<select id="impCircle" class="input" onchange="setImportCircle(this.value)">' +
    circleOptions(D.importCircle, L("بدون حلقة", "No circle")) + "</select>" +
    '<div class="hint">' + esc(L("لو الصف فيه اسم حلقة، الاسم هو اللي بيتنفذ.", "If a row names a circle, that name wins.")) + "</div></div></div>";

  h += '<div class="ad-list">' + p.rows.map(previewRow).join("") + "</div>";

  if (ok) {
    h += '<button class="btn btn-gold" style="margin-top:14px;" type="button" onclick="askImport()">' +
      esc(L("إنشاء " + ok + " حساب", "Create " + ok + " accounts")) + "</button>";
  }
  h += '<div class="hint tiny muted">' + esc(L("كل حساب بيتسجل الأول كطلب، وبعدها بيتعتمد كطالب في الحلقة. الرقم المؤسسي بيجي من الخادم.",
    "Each account is registered as a request first, then approved as a student in the circle. The student code comes from the server.")) + "</div>";
  return h;
}

function previewRow(r) {
  const sub = [r.email || L("بدون بريد", "no email"), r.phone || "", r.circleName || ""].filter(Boolean).join(" • ");
  const pill = r.verdict === "create"
    ? '<span class="pill ok">' + esc(L("هيتعمل", "Will create")) + "</span>"
    : '<span class="pill no">' + esc(L("هيتخطى", "Skipped")) + "</span>";
  return '<div class="ad-row" style="cursor:default;">' +
    '<div class="ad-main"><div class="ad-t">' + esc(r.name || "—") + "</div>" +
    '<div class="ad-s">' + esc(sub) + "</div>" +
    (r.reason ? '<div class="ad-s" style="white-space:normal;color:#B3261E;">' + esc(r.reason) + "</div>" : "") +
    "</div>" + pill + "</div>";
}

function askImport() {
  const ok = D.preview.rows.filter(function (r) { return r.verdict === "create"; });
  if (!ok.length) { toast(L("مفيش صفوف صالحة", "No valid rows"), "err"); return; }
  const skipped = D.preview.rows.length - ok.length;
  openConfirm({
    title: L("إنشاء " + ok.length + " حساب؟", "Create " + ok.length + " accounts?"),
    sub: L("الكتابة بتحصل في تبويب Users", "This writes to the Users tab"),
    body: '<p class="tiny muted" style="margin:0 0 8px;">' +
      esc(L("كل صف بيتسجل كطلب وبعدها بيتعتمد كطالب. الرقم المؤسسي وكلمة المرور المؤقتة بييجوا من الخادم وهيبانوا في التقرير.",
        "Each row is registered then approved as a student. The student code and a temporary password come from the server and appear in the report.")) + "</p>" +
      '<p class="tiny muted" style="margin:0 0 8px;">' +
      esc(L("هيتخطى " + skipped + " صف، ومش هيتكتب منهم حاجة.", skipped + " rows will be skipped and nothing is written for them.")) + "</p>" +
      '<p class="tiny muted" style="margin:0;">' +
      esc(L("ملاحظة: كل تسجيل بيبعت إشعار «طلب انضمام جديد» لدور الإدارة.",
        "Note: each registration sends a new-registration notification to the admin role.")) + "</p>",
    ok: L("ابدأ الإنشاء", "Start"),
    run: runImport
  });
}

async function runImport() {
  const rows = (D.preview ? D.preview.rows : []).filter(function (r) { return r.verdict === "create"; });
  if (!rows.length) return;

  D.importing = true;
  D.importResult = null;
  D.importProgress = { done: 0, total: rows.length };
  dataRender("import");

  const out = [];
  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const pw = randPassword(8);
    const rec = { name: r.name, email: r.email, phone: r.phone, circle: r.circleName, password: pw, code: "", state: "failed", error: "" };
    try {
      const res = await api("register", {
        name: r.name,
        email: r.email,
        password: pw,
        phone: r.phone,
        gender: r.gender,
        requestedRoles: ["student"],
        registrationNote: "استيراد دفعة — لوحة البيانات"
      });
      const u = (res && res.user) || {};
      rec.code = u.student_code || "";
      if (!u.id) { throw { message: L("رد الخادم من غير معرّف حساب", "The server reply had no account id") }; }
      try {
        await api("approveUser", {
          id: u.id,
          roles: ["student"],
          enrolledCircleIds: r.circleId ? [r.circleId] : [],
          approvalNote: "استيراد دفعة — لوحة البيانات"
        });
        rec.state = "active";
      } catch (e2) {
        rec.state = "pending";
        rec.error = (e2 && e2.message) || "";
      }
    } catch (e) {
      rec.state = "failed";
      rec.error = (e && e.message) || "";
    }
    out.push(rec);
    D.importProgress.done = i + 1;
    const p = el("importProgress");
    if (p) p.textContent = L("اتعمل ", "Created ") + (i + 1) + " / " + rows.length;
  }

  D.importing = false;
  D.importResult = out;
  D.csvText = "";
  D.preview = null;
  D.loaded = false;
  await loadData(true);
  dataRender("import");
  toast(L("خلص الاستيراد", "Import finished"));
}

function progressCard() {
  const p = D.importProgress || { done: 0, total: 0 };
  const pct = p.total ? Math.round((p.done * 100) / p.total) : 0;
  return '<div class="card"><div class="q-title">' + esc(L("جاري إنشاء الحسابات", "Creating accounts")) + "</div>" +
    '<div class="total-bar"><span class="t" id="importProgress">' + esc(L("اتعمل ", "Created ") + p.done + " / " + p.total) + "</span>" +
    '<span class="v">' + pct + "%</span></div>" +
    '<div class="hint tiny muted">' + esc(L("سيب الصفحة مفتوحة. كل حساب بياخد طلبين على الخادم.",
      "Keep this page open. Each account takes two server calls.")) + "</div></div>";
}

function statePill(state) {
  if (state === "active") return '<span class="pill ok">' + esc(L("اتعتمد", "Active")) + "</span>";
  if (state === "pending") return '<span class="pill new">' + esc(L("محتاج اعتماد", "Needs approval")) + "</span>";
  return '<span class="pill no">' + esc(L("فشل", "Failed")) + "</span>";
}

function importResultCard() {
  const list = D.importResult || [];
  const active = list.filter(function (r) { return r.state === "active"; }).length;
  const pending = list.filter(function (r) { return r.state === "pending"; }).length;
  const failed = list.filter(function (r) { return r.state === "failed"; }).length;

  let h = '<div class="section-title"><h2>' + esc(L("نتيجة الاستيراد", "Import result")) + "</h2></div>";
  h += '<div class="stats">' + statCard(L("اتعتمد", "Active"), active) +
    statCard(L("محتاج اعتماد", "Needs approval"), pending) +
    statCard(L("فشل", "Failed"), failed) + "</div>";

  if (list.some(function (r) { return r.password && r.state !== "failed"; })) {
    h += '<div class="flash">' + esc(L("الصفحة مش بتحفظ كلمات المرور. نزّل الملف دلوقتي قبل ما تسيب الصفحة.",
      "This page does not store passwords. Download the file now before you leave.")) + "</div>";
  }

  h += '<div class="ad-list" style="margin-top:14px;">' + list.map(function (r) {
    const line = [(r.code ? L("رقم ", "code ") + r.code : ""), r.password || ""].filter(Boolean).join(" · ");
    return '<div class="ad-row" style="cursor:default;">' +
      '<div class="ad-main"><div class="ad-t">' + esc(r.name) + "</div>" +
      (line ? '<div class="ad-s" style="white-space:normal;direction:ltr;text-align:start;">' + esc(line) + "</div>" : "") +
      (r.error ? '<div class="ad-s" style="white-space:normal;color:#B3261E;">' + esc(r.error) + "</div>" : "") +
      "</div>" + statePill(r.state) + "</div>";
  }).join("") + "</div>";

  if (list.some(function (r) { return r.code; })) {
    h += '<button class="btn btn-ghost" style="margin-top:14px;" type="button" onclick="downloadCredentials()">' +
      esc(L("تحميل بيانات الدخول CSV", "Download sign-in details CSV")) + "</button>";
  }
  return h;
}

function downloadCredentials() {
  const rows = [[L("الاسم", "Name"), L("الرقم المؤسسي", "Student code"), L("كلمة المرور المؤقتة", "Temporary password"), L("الحالة", "Status"), L("الحلقة", "Circle")]];
  (D.importResult || []).forEach(function (r) {
    rows.push([r.name, r.code, r.password, r.state === "active" ? L("نشط", "Active") : (r.state === "pending" ? L("محتاج اعتماد", "Needs approval") : L("فشل", "Failed")), r.circle || ""]);
  });
  downloadCsv("itqan-import-" + stamp() + ".csv", rows);
  toast(L("تم تحميل بيانات الدخول", "Sign-in details downloaded"));
}

/* ---------- التصدير ---------- */
function renderExport(box) {
  const st = students();
  let h = head(L("تصدير", "Export"), refreshBtn());

  h += '<div class="card">' +
    '<div class="q-title">' + esc(L("الطلاب", "Students")) + "</div>" +
    kv(L("عدد السجلات", "Records"), String(st.length)) +
    '<button class="btn" style="margin-top:12px;" type="button" onclick="exportStudentsCsv()">' +
    esc(L("تحميل CSV للطلاب", "Download students CSV")) + "</button></div>";

  h += '<div class="card" style="margin-top:14px;">' +
    '<div class="q-title">' + esc(L("الحلقات", "Circles")) + "</div>" +
    kv(L("عدد الحلقات", "Circles"), String(D.circles.length)) +
    '<button class="btn" style="margin-top:12px;" type="button" onclick="exportCirclesCsv()">' +
    esc(L("تحميل CSV للحلقات", "Download circles CSV")) + "</button></div>";

  h += '<div class="tiny muted" style="margin:12px 2px 0;">' +
    esc(L("الملف UTF-8 مع BOM وبفاصلة، فالعربي بيفتح صح في Excel مباشرة.",
      "The file is UTF-8 with a BOM and comma separated, so Arabic opens correctly in Excel.")) + "</div>";
  box.innerHTML = h;
}

function exportStudentsCsv() {
  const rows = [[
    L("الرقم المؤسسي", "Student code"), L("الاسم", "Name"), L("البريد", "Email"), L("الهاتف", "Phone"),
    L("النوع", "Gender"), L("الحالة", "Status"), L("الحلقات", "Circles"), L("محظور", "Blocked"),
    L("تاريخ التسجيل", "Registered"), L("آخر تحديث", "Updated")
  ]];
  students().forEach(function (u) {
    rows.push([
      u.studentCode || "", u.name || "", u.email || "", u.phone || "",
      genderLabel(u.gender), statusLabel(statusKey(u)), circleNames(u).join(" / "),
      u.is_blocked ? L("نعم", "Yes") : L("لا", "No"),
      fmtDate(u.createdAt), fmtDate(u.updatedAt)
    ]);
  });
  downloadCsv("itqan-students-" + stamp() + ".csv", rows);
  toast(L("تم تحميل ملف الطلاب", "Students file downloaded"));
}

function exportCirclesCsv() {
  const rows = [[
    L("الاسم", "Name"), L("النوع", "Type"), L("المعلم", "Teacher"), L("وقت اللقاء", "Meeting time"),
    L("الجزء المستهدف", "Target juz"), L("أقصى عدد", "Max students"), L("نوع الحلقة", "Circle gender"),
    L("عدد الطلاب", "Students")
  ]];
  D.circles.forEach(function (c) {
    rows.push([
      c.name || "", c.type || "", c.teacherName || "", c.meetingTime || "", c.targetJuz || "",
      Number(c.maxStudents) || 0, genderLabel(c.gender), circleStudents(c).length
    ]);
  });
  downloadCsv("itqan-circles-" + stamp() + ".csv", rows);
  toast(L("تم تحميل ملف الحلقات", "Circles file downloaded"));
}

/* ---------- التنظيف ---------- */
function dupGroups() {
  const list = students();
  const byPhone = {}, byName = {}, groups = [], seenSets = {};

  list.forEach(function (u) {
    const p = normPhone(u.phone);
    if (p && p.length >= 7) { (byPhone[p] = byPhone[p] || []).push(u); }
    const n = normName(u.name);
    if (n && n.length >= 3) { (byName[n] = byName[n] || []).push(u); }
  });

  const add = function (kind, key, users, label) {
    const sig = users.map(function (u) { return String(u.id); }).sort().join("|");
    if (seenSets[sig]) return;
    seenSets[sig] = true;
    groups.push({ key: kind + ":" + key, kind: kind, label: label, users: users });
  };

  Object.keys(byPhone).forEach(function (k) {
    if (byPhone[k].length > 1) {
      const shown = byPhone[k][0].phone || k;
      add("phone", k, byPhone[k], L("نفس الهاتف: ", "Same phone: ") + shown);
    }
  });
  Object.keys(byName).forEach(function (k) {
    if (byName[k].length > 1) {
      add("name", k, byName[k], L("نفس الاسم: ", "Same name: ") + byName[k][0].name);
    }
  });
  return groups;
}

function renderCleanup(box) {
  const groups = dupGroups();
  let h = head(L("تنظيف التكرار", "Clean up duplicates"), refreshBtn());

  h += '<div class="card"><div class="tiny muted" style="margin:0;">' +
    esc(L("بنقارن الطلاب بالهاتف (آخر ٩ أرقام) وبالاسم بعد توحيد الحروف. الدمج بينقل الحلقات للسجل اللي تختاره وبيعلّم الباقي كمرفوض.",
      "Students are compared by phone (last 9 digits) and by name after normalizing letters. Merging moves circles to the record you keep and marks the rest as rejected.")) + "</div></div>";

  if (D.cleanupFlash) h += '<div class="flash">' + D.cleanupFlash + "</div>";

  if (!groups.length) {
    h += '<div class="empty">' + esc(L("مفيش تكرار بالهاتف أو الاسم في الطلاب الحاليين.",
      "No phone or name duplicates among current students.")) + "</div>";
  } else {
    h += '<div class="section-title"><h2>' + esc(L(groups.length + " مجموعة مكررة", groups.length + " duplicate groups")) + "</h2></div>";
    h += groups.map(groupCard).join("");
  }
  box.innerHTML = h;
}

function groupCard(g) {
  const keeperId = String(D.keeper[g.key] || g.users[0].id);
  let h = '<div class="card" style="margin-bottom:12px;">';
  h += '<div class="q-title">' + esc(g.label) + "</div>";

  h += g.users.map(function (u) {
    const on = String(u.id) === keeperId;
    const sub = [u.studentCode || "", u.phone || "", statusLabel(statusKey(u)), circleNames(u).join("، ")]
      .filter(Boolean).join(" • ");
    return '<div class="ad-row" style="cursor:default;">' +
      '<div class="ad-main"><div class="ad-t">' + esc(u.name || "—") + "</div>" +
      '<div class="ad-s">' + esc(sub) + "</div></div>" +
      '<button type="button" class="opt' + (on ? " on" : "") + '" data-key="' + esc(g.key) + '" data-uid="' + esc(u.id) + '" onclick="pickKeeper(this)">' +
      esc(on ? L("هيفضل", "Kept") : L("خليه هو", "Keep this")) + "</button>" +
      (on ? "" : '<button type="button" class="btn-mini" data-uid="' + esc(u.id) + '" onclick="askRemove(this)">' +
        esc(L("استبعاد", "Remove")) + "</button>") +
      "</div>";
  }).join("");

  h += '<div class="tiny muted" style="margin:8px 2px 0;">' +
    esc(L("اختار السجل اللي هيفضل. الباقي هيتعلّم كمرفوض وتتشال من حلقاته، ومفيش حذف للصف من الشيت.",
      "Pick the record to keep. The rest are marked rejected and removed from their circles; no row is deleted from the sheet.")) + "</div>";
  h += '<button class="btn" style="margin-top:10px;" type="button" data-key="' + esc(g.key) + '" onclick="askMerge(this)">' +
    esc(L("دمج في السجل المختار", "Merge into the kept record")) + "</button>";
  h += "</div>";
  return h;
}

function pickKeeper(btn) {
  D.keeper[btn.getAttribute("data-key")] = btn.getAttribute("data-uid");
  dataRender("cleanup");
}

function askMerge(btn) {
  const key = btn.getAttribute("data-key");
  const g = dupGroups().filter(function (x) { return x.key === key; })[0];
  if (!g) return;
  const keeperId = String(D.keeper[key] || g.users[0].id);
  const keeper = g.users.filter(function (u) { return String(u.id) === keeperId; })[0];
  const others = g.users.filter(function (u) { return String(u.id) !== keeperId; });
  const ids = [];
  [keeper].concat(others).forEach(function (u) {
    (u.enrolledCircleIds || []).forEach(function (id) {
      if (ids.map(String).indexOf(String(id)) === -1) ids.push(id);
    });
  });

  const circleNamesAll = ids.map(function (id) { const c = circleById(id); return c ? c.name : null; }).filter(Boolean);
  const body = '<p class="tiny muted" style="margin:0 0 8px;">' +
    esc(L("هيفضل: ", "Keep: ") + (keeper.name || "—") + (keeper.studentCode ? " (" + keeper.studentCode + ")" : "")) + "</p>" +
    '<p class="tiny muted" style="margin:0 0 8px;">' +
    esc(L("هيتعلّم كمرفوض ويتشال من حلقاته: ", "Marked rejected and removed from circles: ") + others.map(function (u) { return u.name || "—"; }).join("، ")) + "</p>" +
    '<p class="tiny muted" style="margin:0;">' +
    esc(L("الحلقات بعد الدمج: ", "Circles after merging: ") + (circleNamesAll.length ? circleNamesAll.join("، ") : L("بدون حلقة", "No circle"))) + "</p>";

  openConfirm({
    title: L("دمج السجلات المكررة؟", "Merge the duplicate records?"),
    sub: g.label,
    body: body,
    ok: L("دمج", "Merge"),
    run: function () { return doMerge(g, keeper, others, ids); }
  });
}

async function doMerge(g, keeper, others, ids) {
  const payload = { id: keeper.id, enrolledCircleIds: ids };
  if (!keeper.phone) {
    const donor = others.filter(function (u) { return u.phone; })[0];
    if (donor) payload.phone = donor.phone;
  }
  await api("updateUser", payload);
  for (let i = 0; i < others.length; i++) {
    await api("updateUser", { id: others[i].id, status: "rejected", enrolledCircleIds: [] });
  }
  D.cleanupFlash = esc(L("تم الدمج في ", "Merged into ") + (keeper.name || "—") +
    L(" — اتنقلت " + ids.length + " حلقة، واتعلّم " + others.length + " سجل كمرفوض. للرجوع: افتح السجل وحوّل حالته لنشط وضيف حلقاته تاني.",
      " — " + ids.length + " circle(s) moved and " + others.length + " record(s) marked rejected. To undo: open the record, set it active and add its circles back."));
  D.loaded = false;
  await loadData(true);
  dataRender("cleanup");
  toast(L("تم الدمج", "Merged"));
}

function askRemove(btn) {
  const id = btn.getAttribute("data-uid");
  const u = D.users.filter(function (x) { return String(x.id) === String(id); })[0];
  if (!u) return;
  openConfirm({
    title: L("استبعاد السجل؟", "Remove this record?"),
    sub: u.name || "",
    body: '<p class="tiny muted" style="margin:0;">' +
      esc(L("الحالة هتبقى rejected والسجل هيتشال من حلقاته. الصف بيفضل في الشيت — مفيش حذف نهائي من هنا، والرجوع متاح.",
        "Status becomes rejected and the record is removed from its circles. The row stays in the sheet — nothing is deleted here, and this can be undone.")) + "</p>",
    ok: L("استبعاد", "Remove"),
    danger: true,
    run: async function () {
      await api("updateUser", { id: u.id, status: "rejected", enrolledCircleIds: [] });
      D.loaded = false;
      await loadData(true);
      dataRender("cleanup");
      toast(L("تم الاستبعاد", "Removed"));
    }
  });
}

/* ---------- النسخ الاحتياطي ---------- */
function renderBackup(box) {
  let h = head(L("النسخ الاحتياطي", "Backup"), refreshBtn());

  h += '<div class="card">' +
    '<div class="tiny muted" style="margin:0 0 12px;">' +
    esc(L("بيقرأ كل التبويبات من الخادم ويرجّعها في رد واحد، من غير كلمات المرور.",
      "It reads every tab from the server and returns them in one reply, without passwords.")) + "</div>" +
    '<button class="btn" type="button"' + (D.backupLoading ? " disabled" : "") + ' onclick="runBackup()">' +
    esc(D.backupLoading ? L("جاري التصدير…", "Exporting…") : L("ابدأ نسخة احتياطية", "Take a backup")) + "</button></div>";

  if (D.backupError) {
    h += '<div class="alert">' + esc(D.backupError) + "</div>";
  }

  if (D.backup) {
    const data = D.backup.data || {};
    const tabs = Object.keys(data);
    let total = 0;
    tabs.forEach(function (k) { total += (data[k] || []).length; });

    h += '<div class="stats" style="margin-top:16px;">' + statCard(L("تبويبات", "Tabs"), tabs.length) +
      statCard(L("إجمالي الصفوف", "Total rows"), total) + "</div>";

    h += '<div class="card">';
    h += kv(L("وقت التصدير", "Exported at"), D.backup.exportedAt);
    h += kv(L("المنفّذ", "Exported by"), D.backup.exportedBy);
    h += kv(L("الإصدار", "Version"), String(D.backup.version || "—"));
    h += "</div>";

    h += '<div class="section-title"><h2>' + esc(L("اللي رجع من الخادم", "What came back")) + "</h2></div>";
    h += '<div class="ad-list">' + tabs.map(function (k) {
      return '<div class="ad-row" style="cursor:default;"><div class="ad-main"><div class="ad-t">' + esc(k) + "</div></div>" +
        '<span class="pill">' + (data[k] || []).length + "</span></div>";
    }).join("") + "</div>";

    h += '<button class="btn btn-ghost" style="margin-top:14px;" type="button" onclick="downloadBackup()">' +
      esc(L("تحميل الملف JSON", "Download the JSON file")) + "</button>";
    h += '<div class="tiny muted" style="margin:12px 2px 0;">' +
      esc(L("الاسترجاع مش من الشاشة دي: إجراء الاستيراد بيستبدل محتوى كل تبويب بالكامل، فمحتاج قرار منفصل من لوحة الإدارة.",
        "Restoring is not done from this screen: the import action replaces every tab wholesale, so it needs a separate decision from the admin dashboard.")) + "</div>";
  }

  box.innerHTML = h;
}

async function runBackup() {
  D.backupLoading = true;
  D.backupError = null;
  dataRender("backup");
  try {
    D.backup = await api("exportBackup");
    toast(L("تم التصدير", "Exported"));
  } catch (e) {
    D.backupError = (e && e.message) || L("تعذر التصدير", "Export failed");
  } finally {
    D.backupLoading = false;
    dataRender("backup");
  }
}

function downloadBackup() {
  if (!D.backup) return;
  downloadFile("itqan-backup-" + stamp() + ".json", JSON.stringify(D.backup, null, 2), "application/json");
  toast(L("تم تحميل الملف", "File downloaded"));
}

/* ---------- حسابي ---------- */
function renderAccountPage(box) {
  const u = state.user || {};
  box.innerHTML = head(L("حسابي", "My account")) +
    '<div class="card">' +
    kv(L("الاسم", "Name"), u.name) +
    kv(L("الرقم المؤسسي", "Student code"), u.student_code) +
    kv(L("البريد", "Email"), u.email) +
    kv(L("الأدوار", "Roles"), rolesOfMe().map(roleLabel).join("، ")) +
    "</div>" +
    '<button class="btn btn-danger" style="margin-top:14px;" type="button" onclick="pageLogout()">' +
    esc(L("تسجيل الخروج", "Sign out")) + "</button>";
}

/* ---------- نافذة التأكيد ---------- */
function openConfirm(cfg) {
  D.confirm = cfg;
  const host = el("modalHost");
  if (host) host.innerHTML = modalHtml();
}

function closeConfirm() {
  D.confirm = null;
  const host = el("modalHost");
  if (host) host.innerHTML = "";
}

function modalHtml() {
  const c = D.confirm;
  if (!c) return "";
  return '<div class="modal"><div class="modal-bg" onclick="closeConfirm()"></div><div class="modal-card">' +
    "<h2>" + esc(c.title) + "</h2>" +
    (c.sub ? '<p class="sub">' + esc(c.sub) + "</p>" : "") +
    (c.body ? "<div>" + c.body + "</div>" : "") +
    '<button class="btn ' + (c.danger ? "btn-danger" : "") + '" type="button" style="margin-top:14px;" onclick="confirmYes()">' +
    esc(c.ok || L("تأكيد", "Confirm")) + "</button>" +
    '<button class="btn btn-ghost" type="button" style="margin-top:10px;" onclick="closeConfirm()">' +
    esc(L("إلغاء", "Cancel")) + "</button>" +
    "</div></div>";
}

async function confirmYes() {
  const c = D.confirm;
  if (!c) return;
  closeConfirm();
  try {
    await c.run();
  } catch (e) {
    toast((e && e.message) || L("تعذر التنفيذ", "The action failed"), "err");
  }
}
