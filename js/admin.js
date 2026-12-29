
/* ══════════════════ اللوحة الداخلية (إدارة) ══════════════════ */

const STAFF_ROLES = ["admin", "applications_admin", "supervisor", "teacher", "tester", "followup", "data_manager", "section_manager"];

const ROLE_KEYS = [
  { k: "admin", ar: "المدير العام" },
  { k: "section_manager", ar: "مدير قسم" },
  { k: "data_manager", ar: "مدير البيانات" },
  { k: "teacher", ar: "معلم" },
  { k: "tester", ar: "مختبر" },
  { k: "followup", ar: "متابع" },
  { k: "supervisor", ar: "مشرف" },
  { k: "applications_admin", ar: "مسؤول الطلبات" },
  { k: "student", ar: "طالب" }
];

const NAV_ICONS = {
  admin: '<path d="M4 13h7V4H4zM13 20h7v-9h-7zM13 9h7V4h-7zM4 20h7v-5H4z"/>',
  apps: '<path d="M7 4h10v16H7z"/><path d="M9.6 8.5h4.8"/><path d="M9.6 12h4.8"/><path d="M9.6 15.5h3"/>',
  students: '<circle cx="9" cy="8.2" r="3.1"/><path d="M3.4 20c0-3 2.5-5 5.6-5s5.6 2 5.6 5"/><path d="M16.2 5.6a3 3 0 0 1 0 5.5"/><path d="M17.4 15.2c1.9.5 3.2 2 3.2 4.8"/>',
  circles: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3.6v3"/><path d="M12 17.4v3"/>',
  staff: '<path d="M12 3.4 20 7v5.2c0 4.3-3.2 7.4-8 8.4-4.8-1-8-4.1-8-8.4V7z"/><path d="M9.4 12.2l1.9 1.9 3.4-3.6"/>',
  ops: '<path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h10"/>',
  reports: '<path d="M5 20V9"/><path d="M10 20V4"/><path d="M15 20v-7"/><path d="M20 20V7"/>',
  account: '<circle cx="12" cy="8" r="3.4"/><path d="M4.8 20c0-3.6 3.2-6 7.2-6s7.2 2.4 7.2 6"/>'
};

function myRoles() {
  const r = (state.user && state.user.roles) || [];
  return Array.isArray(r) ? r : String(r || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
}
function hasRole(k) { return myRoles().indexOf(k) !== -1; }
function isAdminLike() { return hasRole("admin") || hasRole("applications_admin") || hasRole("supervisor"); }
function isStaff() { return myRoles().some(function (r) { return STAFF_ROLES.indexOf(r) !== -1; }); }

function navItems() {
  const items = [];
  if (isAdminLike()) {
    items.push({ v: "admin", label: "اللوحة", ico: NAV_ICONS.admin });
    items.push({ v: "apps", label: "الطلبات", ico: NAV_ICONS.apps });
    items.push({ v: "students", label: "الطلاب", ico: NAV_ICONS.students });
    items.push({ v: "circles", label: "الحلقات", ico: NAV_ICONS.circles });
    items.push({ v: "ops", label: "العمليات", ico: NAV_ICONS.ops });
    items.push({ v: "reports", label: "التقارير", ico: NAV_ICONS.reports });
  } else if (hasRole("section_manager")) {
    items.push({ v: "students", label: "طلاب قسمي", ico: NAV_ICONS.students });
    items.push({ v: "circles", label: "حلقات قسمي", ico: NAV_ICONS.circles });
  }
  if (hasRole("teacher") || hasRole("tester") || hasRole("followup") || hasRole("data_manager")) {
    if (!isAdminLike() && !hasRole("section_manager")) items.push({ v: "staff", label: "لوحتي", ico: NAV_ICONS.staff });
  }
  if (hasRole("student")) {
    items.push({ v: "home", label: "الرئيسية", ico: '<path d="M3 10.6 12 3.2l9 7.4"/><path d="M5.6 9.6V20h12.8V9.6"/><path d="M10 20v-5h4v5"/>' });
    items.push({ v: "prayers", label: "الصلوات", ico: '<path d="M3.5 20.5v-8.4L12 5.2l8.5 6.9v8.4"/><path d="M9.6 20.5v-3.6a2.4 2.4 0 0 1 4.8 0v3.6"/>' });
    items.push({ v: "adhkar", label: "الأذكار", ico: '<path d="M4.5 5.6A2.4 2.4 0 0 1 6.9 3.2H20v14.6H6.9A2.4 2.4 0 0 0 4.5 20.2z"/><path d="M4.5 20.2A2.4 2.4 0 0 1 6.9 17.8H20"/>' });
    items.push({ v: "community", label: "المجتمع", ico: '<circle cx="9" cy="8.2" r="3.1"/><path d="M3.4 20c0-3 2.5-5 5.6-5s5.6 2 5.6 5"/><path d="M16.2 5.6a3 3 0 0 1 0 5.5"/><path d="M17.4 15.2c1.9.5 3.2 2 3.2 4.8"/>' });
  }
  items.push({ v: "account", label: "حسابي", ico: NAV_ICONS.account });
  return items;
}

function defaultView() {
  const items = navItems();
  return items.length ? items[0].v : "account";
}

function buildNav() {
  const box = el("bottomNav");
  if (!box) return;
  box.innerHTML = navItems().map(function (it) {
    return '<button class="nav-btn" data-nav="' + it.v + '" type="button" onclick="go(\'' + it.v + '\')">' +
      '<span class="nav-ico"><svg viewBox="0 0 24 24">' + it.ico + "</svg></span>" + it.label + "</button>";
  }).join("");
}

/* ------------------------------ البيانات ------------------------------ */

const admin = { loaded: false, loading: false, users: [], circles: [], apps: [], attendance: [], recitations: [], exams: [], followUp: [], appFilter: "جديد", q: "", selApp: null, selUser: null, flash: null, rep: "circles", repStudent: "", error: "", opsTab: "attendance", opsCircle: "", opsDate: "", opsMarks: {}, opsStudent: "" };

async function loadAdminData(force) {
  if (!isAdminLike() && !hasRole("section_manager")) return false;
  if (admin.loading) return false;
  if (admin.loaded && !force) return true;

  admin.loading = true;
  admin.error = "";
  try {
    const b = await api("bootstrap");
    admin.users = (b && b.users) || [];
    admin.circles = (b && b.circles) || [];
    admin.attendance = (b && b.attendance) || [];
    admin.recitations = (b && b.recitations) || [];
    admin.exams = (b && b.exams) || [];
    admin.followUp = (b && b.followUpNotes) || [];
    const a = await api("listApplications");
    admin.apps = (a && a.records) || [];
    admin.loaded = true;
    return true;
  } catch (e) {
    admin.loaded = false;
    admin.error = (e && e.message) ? e.message : "تعذر تحميل البيانات.";
    return false;
  } finally {
    admin.loading = false;
  }
}

function adminReload() {
  admin.loaded = false;
  admin.error = "";
  adminRender(state.view);
}

function adminErrorCard(box, view) {
  box.innerHTML = '<div class="card" style="text-align:center;">' +
    '<div style="font-weight:700;color:#14503c;margin-bottom:6px;">تعذر تحميل البيانات</div>' +
    '<div class="muted tiny" style="margin-bottom:14px;">' + esc(admin.error || "الخادم مردّش.") + "</div>" +
    '<button class="btn" type="button" onclick="adminReload()">إعادة المحاولة</button>' +
    "</div>";
}

/* ------------------------------ العرض ------------------------------ */

function adminRender(view) {
  const box = el("view-" + view);
  if (!box) return;
  if (!isStaff()) { box.innerHTML = '<div class="empty">هذا القسم للإدارة فقط.</div>'; return; }
  const needsData = isAdminLike() || hasRole("section_manager");
  if (needsData && !admin.loaded) {
    if (admin.error) { adminErrorCard(box, view); return; }
    if (admin.loading) { box.innerHTML = '<div class="empty">جاري تحميل البيانات…</div>'; return; }
    box.innerHTML = '<div class="empty">جاري تحميل البيانات…</div>';
    loadAdminData().then(function (ok) {
      if (state.view !== view) return;
      if (ok) { adminRender(view); return; }
      adminErrorCard(box, view);
    });
    return;
  }
  if (view === "admin") return adminHome(box);
  if (view === "apps") return adminApps(box);
  if (view === "students") return adminStudents(box);
  if (view === "circles") return adminCircles(box);
  if (view === "reports") return adminReports(box);
  if (view === "ops") return adminOps(box);
  if (view === "staff") return staffHome(box);
}

function statCard(label, value) {
  return '<div class="stat"><div class="stat-v">' + esc(String(value)) + '</div><div class="stat-l">' + esc(label) + "</div></div>";
}

function adminHome(box) {
  const students = admin.users.filter(function (u) { return (u.roles || []).indexOf("student") !== -1; });
  const fresh = admin.apps.filter(function (a) { return (a.status || "جديد") === "جديد"; });
  let h = '<div class="ad-head"><h2>اللوحة</h2><button class="btn-mini" type="button" onclick="adminReload()">تحديث</button></div>';
  h += '<div class="stats">' +
    statCard("طلبات جديدة", fresh.length) +
    statCard("إجمالي الطلبات", admin.apps.length) +
    statCard("الطلاب", students.length) +
    statCard("الحلقات", admin.circles.length) +
    "</div>";
  h += '<div class="section-title"><h2>أحدث الطلبات</h2></div>';
  if (!admin.apps.length) {
    h += '<div class="empty">مفيش طلبات في الشيت لسه.</div>';
  } else {
    h += '<div class="ad-list">' + admin.apps.slice(0, 5).map(function (a) {
      return '<div class="ad-row" onclick="adminOpenApp(\'' + a.id + '\')">' +
        '<div class="ad-main"><div class="ad-t">' + esc(a.fullName || "—") + '</div>' +
        '<div class="ad-s">' + esc(a.role || "") + " • " + esc(a.country || "") + '</div></div>' +
        '<span class="pill ' + statusClass(a.status) + '">' + esc(a.status || "جديد") + "</span></div>";
    }).join("") + "</div>";
  }
  box.innerHTML = h;
}

function statusClass(st) {
  const v = st || "جديد";
  if (v === "مقبول") return "ok";
  if (v === "مرفوض") return "no";
  return "new";
}

function adminApps(box) {
  if (admin.selApp) return adminAppDetail(box);
  const filters = ["جديد", "مقبول", "مرفوض", "الكل"];
  const list = admin.apps.filter(function (a) {
    return admin.appFilter === "الكل" || (a.status || "جديد") === admin.appFilter;
  });
  let h = '<div class="ad-head"><h2>طلبات الانضمام</h2><button class="btn-mini" type="button" onclick="adminReload()">تحديث</button></div>';
  h += '<div class="tabs">' + filters.map(function (f) {
    return '<button type="button" class="' + (admin.appFilter === f ? "on" : "") + '" onclick="adminSetFilter(\'' + f + '\')">' + f + "</button>";
  }).join("") + "</div>";
  if (!list.length) {
    h += '<div class="empty">' + (admin.apps.length ? "مفيش طلبات بالحالة دي." : "مفيش طلبات في الشيت لسه.") + "</div>";
  } else {
    h += '<div class="ad-list">' + list.map(function (a) {
      return '<div class="ad-row" onclick="adminOpenApp(\'' + a.id + '\')">' +
        '<div class="ad-main"><div class="ad-t">' + esc(a.fullName || "—") + '</div>' +
        '<div class="ad-s">' + esc(a.role || "") + " • " + esc(a.email || "") + '</div></div>' +
        '<span class="pill ' + statusClass(a.status) + '">' + esc(a.status || "جديد") + "</span></div>";
    }).join("") + "</div>";
  }
  box.innerHTML = h;
}

function adminSetFilter(f) { admin.appFilter = f; adminRender(state.view); }
function adminOpenApp(id) { admin.selApp = id; admin.flash = null; adminRender(state.view); }
function adminCloseApp() { admin.selApp = null; adminRender(state.view); }

function adminAppDetail(box) {
  const a = admin.apps.filter(function (x) { return x.id === admin.selApp; })[0];
  if (!a) { admin.selApp = null; return adminApps(box); }
  const row = function (k, v) {
    return '<div class="kv"><span>' + esc(k) + "</span><b>" + esc(v || "—") + "</b></div>";
  };
  let h = '<div class="ad-head"><button class="back-mini" type="button" onclick="adminCloseApp()">→</button><h2>' + esc(a.fullName || "طلب") + "</h2></div>";
  h += '<div class="card">';
  h += row("رقم الطلب", a.id);
  h += row("الحالة", a.status || "جديد");
  h += row("نوع الطلب", a.role);
  h += row("البريد", a.email);
  h += row("واتساب", a.whatsappPhone);
  h += row("تليجرام", a.telegramPhone);
  h += row("الدولة", a.country);
  h += row("النوع", a.gender);
  h += row("تاريخ الميلاد", a.birthDate);
  h += row("ولي الأمر", a.guardianPhone);
  h += row("الحفظ", a.memorization);
  h += row("التجويد", a.tajweedLevel);
  h += row("الأيام", a.days);
  h += row("الأوقات", a.times);
  h += row("ملاحظات", a.notes);
  h += row("تاريخ التقديم", String(a.createdAt || "").slice(0, 10));
  h += "</div>";

  if (admin.flash) {
    h += '<div class="flash">' + admin.flash + "</div>";
  }

  const st = a.status || "جديد";
  if (st !== "مقبول") {
    h += '<div class="card" style="margin-top:14px;"><div class="q-title">اعتماد الطلب</div>';
    h += '<label class="q-title" for="apCircleSel" style="font-weight:600;margin-top:10px;">الحلقة (اختياري)</label>';
    h += '<select id="apCircleSel" class="input"><option value="">بدون حلقة</option>' +
      admin.circles.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>"; }).join("") + "</select>";
    h += '<button class="btn" style="margin-top:12px;" onclick="adminApprove()">اعتماد وإنشاء حساب</button></div>';
  }
  if (st !== "مرفوض") {
    h += '<div class="card" style="margin-top:14px;"><div class="q-title">رفض الطلب</div>';
    h += '<input id="apRejectReason" class="input" style="margin-top:10px;" placeholder="سبب الرفض" />';
    h += '<button class="btn btn-danger" style="margin-top:12px;" onclick="adminReject()">رفض</button></div>';
  }
  box.innerHTML = h;
}

async function adminApprove() {
  const sel = el("apCircleSel");
  const circleId = sel ? sel.value : "";
  try {
    const r = await api("approveApplication", { id: admin.selApp, circleId: circleId });
    admin.flash = "تم إنشاء الحساب — الرقم المؤسسي <b>" + esc(String(r.studentCode || "")) +
      "</b> وكلمة المرور المؤقتة <b>" + esc(String(r.tempPassword || "")) + "</b> (تظهر مرة واحدة، ابعتها للطالب)";
    admin.loaded = false;
    await loadAdminData(true);
    adminRender(state.view);
    toast("تم اعتماد الطلب وإنشاء الحساب");
  } catch (e) { toast(e.message || "تعذر الاعتماد", "err"); }
}

async function adminReject() {
  const box = el("apRejectReason");
  const reason = box ? box.value.trim() : "";
  if (!reason) { toast("اكتب سبب الرفض", "err"); return; }
  try {
    await api("rejectApplication", { id: admin.selApp, reason: reason });
    admin.loaded = false;
    await loadAdminData(true);
    adminRender(state.view);
    toast("تم رفض الطلب");
  } catch (e) { toast(e.message || "تعذر الرفض", "err"); }
}

function adminStudents(box) {
  if (admin.selUser) return adminUserDetail(box);
  const q = admin.q.toLowerCase();
  const list = admin.users.filter(function (u) {
    if ((u.roles || []).indexOf("student") === -1) return false;
    if (!q) return true;
    return (String(u.name || "") + " " + String(u.email || "") + " " + String(u.studentCode || "")).toLowerCase().indexOf(q) !== -1;
  });
  let h = '<div class="ad-head"><h2>الطلاب</h2><button class="btn-mini" type="button" onclick="adminReload()">تحديث</button></div>';
  h += '<div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap;">' +
    '<button class="btn-mini" type="button" onclick="el(\'nsForm\').classList.toggle(\'hidden\')">+ طالب جديد</button>' +
    '<select id="bulkCircle" class="input" style="flex:1;min-width:150px;"><option value="">بدون حلقة</option>' +
      admin.circles.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>"; }).join("") + "</select>" +
    '<button class="btn-mini" type="button" onclick="opsBulkMove()">نقل المختارين</button>' +
    "</div>";
  h += '<div id="nsForm" class="hidden card" style="margin-bottom:14px;">' +
    '<div class="q"><label class="q-title">الاسم</label><input id="nsName" class="input" /></div>' +
    '<div class="q"><label class="q-title">البريد</label><input id="nsEmail" class="input" type="email" /></div>' +
    '<div class="q"><label class="q-title">الهاتف</label><input id="nsPhone" class="input" /></div>' +
    '<div class="q"><label class="q-title">النوع</label><select id="nsGender" class="input"><option value="male">ذكر</option><option value="female">أنثى</option></select></div>' +
    '<div class="q"><label class="q-title">الحلقة</label><select id="nsCircle" class="input"><option value="">بدون حلقة</option>' +
      admin.circles.map(function (c) { return '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>"; }).join("") + "</select></div>" +
    '<button class="btn" type="button" onclick="opsCreateStudent()">إنشاء الحساب</button>' +
    "</div>";
  h += '<input class="input" style="margin-bottom:14px;" placeholder="ابحث بالاسم أو الإيميل أو الرقم" value="' + esc(admin.q) + '" oninput="adminSearch(this.value)" />';
  if (!list.length) {
    h += '<div class="empty">' + (admin.users.length ? "مفيش طالب بالبحث ده." : "مفيش طلاب في تبويب Users لسه.") + "</div>";
  } else {
    h += '<div class="ad-list">' + list.map(function (u) {
      return '<div class="ad-row" onclick="adminOpenUser(\'' + u.id + '\')">' +
        '<button type="button" class="opt" data-pick="' + esc(u.id) + '" onclick="event.stopPropagation();this.classList.toggle(\'on\')" style="flex:0 0 auto;">✓</button>' +
        '<div class="ad-main"><div class="ad-t">' + esc(u.name || "—") + '</div>' +
        '<div class="ad-s">' + esc(u.studentCode || "") + " • " + esc(u.email || "") + '</div></div>' +
        (u.is_blocked ? '<span class="pill no">محظور</span>' : '<span class="pill ' + (u.status === "active" ? "ok" : "new") + '">' + esc(u.status || "") + "</span>") +
        "</div>";
    }).join("") + "</div>";
  }
  box.innerHTML = h;
}

function adminSearch(v) { admin.q = v; adminRender(state.view); }
function adminOpenUser(id) { admin.selUser = id; adminRender(state.view); }
function adminCloseUser() { admin.selUser = null; adminRender(state.view); }

function adminUserDetail(box) {
  const u = admin.users.filter(function (x) { return x.id === admin.selUser; })[0];
  if (!u) { admin.selUser = null; return adminStudents(box); }
  const enrolled = u.enrolledCircleIds || [];
  let h = '<div class="ad-head"><button class="back-mini" type="button" onclick="adminCloseUser()">→</button><h2>' + esc(u.name || "طالب") + "</h2></div>";
  if (admin.flash) h += '<div class="flash">' + admin.flash + "</div>";
  h += '<div class="card">';
  h += '<div class="q"><label class="q-title">الاسم</label><input id="uName" class="input" value="' + esc(u.name || "") + '" /></div>';
  h += '<div class="q"><label class="q-title">البريد</label><input id="uEmail" class="input" value="' + esc(u.email || "") + '" /></div>';
  h += '<div class="q"><label class="q-title">الهاتف</label><input id="uPhone" class="input" value="' + esc(u.phone || "") + '" /></div>';
  h += '<div class="q"><label class="q-title">الرقم المؤسسي</label><input class="input" value="' + esc(u.studentCode || "") + '" disabled /></div>';
  h += "</div>";
  h += '<div class="card" style="margin-top:14px;"><div class="q-title">الأدوار</div>' +
    '<div class="opt-grid" style="margin-top:10px;">' + ROLE_KEYS.map(function (r) {
      const on = (u.roles || []).indexOf(r.k) !== -1;
      return '<button type="button" class="opt' + (on ? " on" : "") + '" data-role="' + r.k + '" onclick="this.classList.toggle(\'on\')">' + r.ar + "</button>";
    }).join("") + "</div>" +
    '<div class="hint">ممكن يكون لنفس الشخص أكتر من دور.</div></div>';
  h += '<div class="card" style="margin-top:14px;"><div class="q-title">الحلقات</div>';
  if (!admin.circles.length) {
    h += '<div class="hint">مفيش حلقات في تبويب Circles.</div>';
  } else {
    h += '<div class="opt-grid" style="margin-top:10px;">' + admin.circles.map(function (c) {
      const on = enrolled.indexOf(String(c.id)) !== -1;
      return '<button type="button" class="opt' + (on ? " on" : "") + '" data-cid="' + esc(c.id) + '" onclick="this.classList.toggle(\'on\')">' + esc(c.name) + "</button>";
    }).join("") + "</div>";
  }
  h += "</div>";
  h += '<button class="btn" style="margin-top:14px;" onclick="adminSaveUser()">حفظ التغييرات</button>';
  h += '<button class="btn ' + (u.is_blocked ? "btn-ghost" : "btn-danger") + '" style="margin-top:10px;" onclick="adminToggleBlock()">' +
    (u.is_blocked ? "إلغاء الحجب" : "حجب الحساب") + "</button>";
  box.innerHTML = h;
}

async function adminSaveUser() {
  const ids = Array.prototype.slice.call(document.querySelectorAll("[data-cid].on")).map(function (b) { return b.getAttribute("data-cid"); });
  const roles = Array.prototype.slice.call(document.querySelectorAll("[data-role].on")).map(function (b) { return b.getAttribute("data-role"); });
  if (!roles.length) { toast("لازم دور واحد على الأقل", "err"); return; }
  try {
    await api("updateUser", {
      id: admin.selUser,
      name: el("uName").value.trim(),
      email: el("uEmail").value.trim(),
      phone: el("uPhone").value.trim(),
      enrolledCircleIds: ids,
      roles: roles
    });
    admin.loaded = false;
    await loadAdminData(true);
    adminRender(state.view);
    toast("تم الحفظ");
  } catch (e) { toast(e.message || "تعذر الحفظ", "err"); }
}

async function adminToggleBlock() {
  const u = admin.users.filter(function (x) { return x.id === admin.selUser; })[0];
  if (!u) return;
  try {
    await api("updateUser", { id: admin.selUser, isBlocked: !u.is_blocked });
    admin.loaded = false;
    await loadAdminData(true);
    adminRender(state.view);
    toast(u.is_blocked ? "تم إلغاء الحجب" : "تم الحجب");
  } catch (e) { toast(e.message || "تعذر التغيير", "err"); }
}

function adminCircles(box) {
  const byCircle = {};
  admin.users.forEach(function (u) {
    (u.enrolledCircleIds || []).forEach(function (cid) {
      byCircle[String(cid)] = (byCircle[String(cid)] || 0) + 1;
    });
  });
  let h = '<div class="ad-head"><h2>الحلقات</h2><button class="btn-mini" type="button" onclick="adminReload()">تحديث</button></div>';
  if (!admin.circles.length) {
    h += '<div class="empty">مفيش حلقات في تبويب Circles لسه.</div>';
  } else {
    h += '<div class="ad-list">' + admin.circles.map(function (c) {
      return '<div class="ad-row"><div class="ad-main"><div class="ad-t">' + esc(c.name || "—") + '</div>' +
        '<div class="ad-s">' + esc(c.type || "") + (c.teacherName ? " • " + esc(c.teacherName) : "") + (c.meetingTime ? " • " + esc(c.meetingTime) : "") + '</div></div>' +
        '<span class="pill">' + (byCircle[String(c.id)] || 0) + " طالب</span></div>";
    }).join("") + "</div>";
  }
  box.innerHTML = h;
}

function staffHome(box) {
  const names = { teacher: "معلم", tester: "مختبر", followup: "متابع", data_manager: "مدير البيانات", section_manager: "مدير قسم", supervisor: "مشرف", applications_admin: "مسؤول الطلبات" };
  const mine = myRoles().filter(function (r) { return names[r]; }).map(function (r) { return names[r]; });
  box.innerHTML = '<div class="ad-head"><h2>' + esc(mine.join(" • ") || "لوحتي") + "</h2></div>" +
    '<div class="card"><div class="q-title">قيد التجهيز</div>' +
    '<p class="muted tiny" style="margin:8px 0 0;">شاشة الدور ده لسه بتتبني. اللي شغال دلوقتي: شاشة الإدارة، الصلوات، الأذكار، المجتمع، وحسابي.</p></div>';
}

/* ══════════════════════ التقارير ══════════════════════ */

function repPct(n, d) { return d ? Math.round((n * 100) / d) + "%" : "—"; }

function repCsvCell(v) {
  let s = String(v === null || v === undefined ? "" : v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return '"' + s.replace(/"/g, '""') + '"';
}
function repDownload(name, rows) {
  const body = rows.map(function (r) { return r.map(repCsvCell).join(","); }).join("\r\n");
  const blob = new Blob(["\ufeff" + body + "\r\n"], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  toast("تم تنزيل " + name);
}

function repTable(head, rows) {
  const th = head.map(function (h) {
    return '<th style="text-align:start;padding:8px 10px;border-bottom:1px solid #E7E1D3;font-size:11.5px;color:#6E7C74;font-weight:700;white-space:nowrap;">' + esc(h) + "</th>";
  }).join("");
  const tr = rows.map(function (r) {
    return "<tr>" + r.map(function (c) {
      return '<td style="padding:8px 10px;border-bottom:1px solid #E7E1D3;font-size:12.5px;color:#16241C;">' + c + "</td>";
    }).join("") + "</tr>";
  }).join("");
  return '<div style="overflow-x:auto;"><table style="width:100%;border-collapse:collapse;min-width:560px;"><thead><tr>' + th + "</tr></thead><tbody>" + tr + "</tbody></table></div>";
}

function repEmpty(msg) { return '<div class="empty">' + esc(msg) + "</div>"; }

function repCircles() { return admin.circles; }
function repStudents() { return admin.users.filter(function (u) { return (u.roles || []).indexOf("student") !== -1; }); }
function repTeachers() { return admin.users.filter(function (u) { return (u.roles || []).indexOf("teacher") !== -1; }); }

function repStudentCircles(u) {
  const ids = u.enrolledCircleIds || [];
  const names = admin.circles.filter(function (c) { return ids.indexOf(String(c.id)) !== -1; }).map(function (c) { return c.name; });
  return names.length ? names.join("، ") : "—";
}

function repAtt(where) {
  let rows = admin.attendance;
  if (where) rows = rows.filter(where);
  const total = rows.length;
  const present = rows.filter(function (a) { return String(a.status) === "present" || String(a.status) === "حاضر"; }).length;
  return { total: total, present: present };
}

function repLastActivity(studentId) {
  const dates = [];
  admin.attendance.forEach(function (a) { if (a.studentId === studentId && a.date) dates.push(a.date); });
  admin.recitations.forEach(function (r) { if (r.studentId === studentId && r.date) dates.push(r.date); });
  admin.exams.forEach(function (e) { if (e.studentId === studentId && e.examDate) dates.push(e.examDate); });
  dates.sort();
  return dates.length ? dates[dates.length - 1] : "—";
}

function adminReports(box) {
  const tabs = [
    { k: "circles", ar: "الحلقات" },
    { k: "students", ar: "الطلاب" },
    { k: "teachers", ar: "المعلمون" },
    { k: "student", ar: "طالب" },
    { k: "testers", ar: "المختبرون" },
    { k: "followup", ar: "المتابعة" }
  ];
  let h = '<div class="ad-head"><h2>التقارير</h2><button class="btn-mini" type="button" onclick="adminReload()">تحديث</button></div>';
  h += '<div class="tabs">' + tabs.map(function (t) {
    return '<button type="button" class="' + (admin.rep === t.k ? "on" : "") + '" onclick="adminRep(\'' + t.k + '\')">' + t.ar + "</button>";
  }).join("") + "</div>";
  h += '<div id="repBody"></div>';
  box.innerHTML = h;
  adminRepRender();
}

function adminRep(k) { admin.rep = k; adminRender("reports"); }

function adminRepRender() {
  const box = el("repBody");
  if (!box) return;
  if (admin.rep === "circles") return repCirclesView(box);
  if (admin.rep === "students") return repStudentsView(box);
  if (admin.rep === "teachers") return repTeachersView(box);
  if (admin.rep === "student") return repStudentView(box);
  if (admin.rep === "testers") return repTestersView(box);
  if (admin.rep === "followup") return repFollowupView(box);
}

function repHead(title, csvName, rows) {
  return '<div style="display:flex;align-items:center;gap:10px;margin:6px 0 12px;">' +
    '<div style="flex:1;font-weight:700;color:#14503c;font-size:14px;">' + esc(title) + "</div>" +
    (rows ? '<button class="btn-mini" type="button" onclick="repExport(\'' + csvName + '\')">CSV</button>' : "") + "</div>";
}

let repCsvCache = { name: "", rows: null };
function repExport(name) {
  if (repCsvCache.name !== name || !repCsvCache.rows) { toast("مفيش بيانات للتصدير", "err"); return; }
  repDownload(name + "-" + todayISO() + ".csv", repCsvCache.rows);
}

function repCirclesView(box) {
  if (!admin.circles.length) { box.innerHTML = repEmpty("مفيش حلقات في تبويب Circles لسه."); return; }
  const rows = [];
  const data = admin.circles.map(function (c) {
    const students = repStudents().filter(function (u) { return (u.enrolledCircleIds || []).indexOf(String(c.id)) !== -1; });
    const att = repAtt(function (a) { return String(a.circleId) === String(c.id); });
    const recits = admin.recitations.filter(function (r) { return String(r.circleId) === String(c.id); }).length;
    const exams = admin.exams.filter(function (e) { return String(e.circleId) === String(c.id); });
    const passed = exams.filter(function (e) { return e.passed; }).length;
    rows.push([c.name, c.teacherName || "—", students.length, c.maxStudents || 0, repPct(att.present, att.total), att.total, recits, exams.length, repPct(passed, exams.length)]);
    return [
      "<b>" + esc(c.name) + "</b>",
      esc(c.teacherName || "—"),
      students.length + " / " + (c.maxStudents || 0),
      repPct(att.present, att.total),
      String(recits),
      repPct(passed, exams.length)
    ];
  });
  repCsvCache = { name: "circle-report", rows: [["الحلقة", "المعلم", "الطلاب", "السعة", "نسبة الحضور", "سجلات الحضور", "التسميعات", "الاختبارات", "نسبة النجاح"]].concat(rows) };
  box.innerHTML = repHead("تقرير الحلقات", "circle-report", true) + repTable(["الحلقة", "المعلم", "طلاب/سعة", "الحضور", "تسميعات", "نجاح الاختبارات"], data);
}

function repStudentsView(box) {
  const list = repStudents();
  if (!list.length) { box.innerHTML = repEmpty("مفيش طلاب في تبويب Users لسه."); return; }
  const rows = [];
  const data = list.map(function (u) {
    const att = repAtt(function (a) { return a.studentId === u.id; });
    const recits = admin.recitations.filter(function (r) { return r.studentId === u.id; }).length;
    const exams = admin.exams.filter(function (e) { return e.studentId === u.id; }).length;
    const last = repLastActivity(u.id);
    const circles = repStudentCircles(u);
    rows.push([u.name, u.studentCode || "", circles, u.status || "", u.is_blocked ? "محظور" : "نشط", repPct(att.present, att.total), recits, exams, last]);
    return [esc(u.name), esc(u.studentCode || ""), esc(circles), esc(u.status || "—"), u.is_blocked ? "محظور" : "نشط", repPct(att.present, att.total), String(recits), String(exams), esc(last)];
  });
  repCsvCache = { name: "student-report", rows: [["الطالب", "الرقم المؤسسي", "الحلقة", "الحالة", "الحجب", "نسبة الحضور", "التسميعات", "الاختبارات", "آخر نشاط"]].concat(rows) };
  box.innerHTML = repHead("تقرير الطلاب", "student-report", true) + repTable(["الطالب", "الرقم", "الحلقة", "الحالة", "الحضور", "تسميع", "اختبار", "آخر نشاط"], data);
}

function repTeachersView(box) {
  const list = repTeachers();
  if (!list.length) { box.innerHTML = repEmpty("مفيش معلمين في تبويب Users لسه."); return; }
  const rows = [];
  const data = list.map(function (u) {
    const mine = admin.circles.filter(function (c) { return String(c.teacherId) === String(u.id) || (u.teacherCircleIds || []).indexOf(String(c.id)) !== -1; });
    const ids = mine.map(function (c) { return String(c.id); });
    const att = repAtt(function (a) { return ids.indexOf(String(a.circleId)) !== -1; });
    const recits = admin.recitations.filter(function (r) { return r.teacherId === u.id; });
    const last = recits.map(function (r) { return r.date; }).sort().pop() || "—";
    rows.push([u.name, u.studentCode || "", mine.map(function (c) { return c.name; }).join("، "), att.total, recits.length, last]);
    return [esc(u.name), esc(mine.length ? mine.map(function (c) { return c.name; }).join("، ") : "—"), String(att.total), String(recits.length), esc(last)];
  });
  repCsvCache = { name: "teacher-report", rows: [["المعلم", "الرقم", "حلقاته", "سجلات حضور في حلقاته", "تسميعات سجّلها", "آخر تسميع"]].concat(rows) };
  box.innerHTML = repHead("تقرير المعلمين", "teacher-report", true) +
    repTable(["المعلم", "حلقاته", "حضور (حلقاته)", "تسميعات", "آخر تسميع"], data) +
    '<div class="hint" style="margin-top:10px;">الحضور في الشيت مش مربوط بمعلم، فعمود «حضور (حلقاته)» بيعدّ سجلات الحضور في حلقاته مش اللي سجّلها بنفسه.</div>';
}

function repStudentView(box) {
  const list = repStudents();
  if (!list.length) { box.innerHTML = repEmpty("مفيش طلاب لسه."); return; }
  const sel = admin.repStudent || list[0].id;
  let h = '<select class="input" style="margin-bottom:14px;" onchange="adminRepStudent(this.value)">' +
    list.map(function (u) { return '<option value="' + esc(u.id) + '"' + (sel === u.id ? " selected" : "") + ">" + esc(u.name) + " — " + esc(u.studentCode || "") + "</option>"; }).join("") + "</select>";
  const u = list.filter(function (x) { return x.id === sel; })[0] || list[0];
  const att = admin.attendance.filter(function (a) { return a.studentId === u.id; });
  const recits = admin.recitations.filter(function (r) { return r.studentId === u.id; });
  const exams = admin.exams.filter(function (e) { return e.studentId === u.id; });
  const notes = admin.followUp.filter(function (n) { return n.studentId === u.id; });
  const a = repAtt(function (x) { return x.studentId === u.id; });

  h += '<div class="card" style="margin-bottom:14px;">' +
    '<div class="kv"><span>الحلقة</span><b>' + esc(repStudentCircles(u)) + "</b></div>" +
    '<div class="kv"><span>الحالة</span><b>' + esc(u.status || "—") + (u.is_blocked ? " • محظور" : "") + "</b></div>" +
    '<div class="kv"><span>نسبة الحضور</span><b>' + repPct(a.present, a.total) + " (" + a.present + "/" + a.total + ")</b></div>" +
    '<div class="kv"><span>التسميعات</span><b>' + recits.length + "</b></div>" +
    '<div class="kv"><span>الاختبارات</span><b>' + exams.length + " (نجح " + exams.filter(function (e) { return e.passed; }).length + ")</b></div>" +
    '<div class="kv"><span>آخر نشاط</span><b>' + esc(repLastActivity(u.id)) + "</b></div>" +
    "</div>";

  h += '<div style="margin:16px 0 8px;font-weight:700;color:#14503c;">سجل الحضور</div>' +
    (att.length ? repTable(["التاريخ", "الحالة", "ملاحظة"], att.slice().sort(function (x, y) { return String(y.date).localeCompare(String(x.date)); }).slice(0, 30).map(function (x) {
      return [esc(x.date || "—"), esc(x.status || "—"), esc(x.note || "")];
    })) : repEmpty("مفيش سجلات حضور."));

  h += '<div style="margin:16px 0 8px;font-weight:700;color:#14503c;">التسميع</div>' +
    (recits.length ? repTable(["التاريخ", "السورة", "من/إلى", "الحفظ", "التجويد"], recits.slice(0, 30).map(function (r) {
      return [esc(r.date || "—"), esc(r.surahName || "—"), (r.fromAyah || 0) + "–" + (r.toAyah || 0), String(r.memorizationScore || 0), String(r.tajweedScore || 0)];
    })) : repEmpty("مفيش تسميعات."));

  h += '<div style="margin:16px 0 8px;font-weight:700;color:#14503c;">الاختبارات</div>' +
    (exams.length ? repTable(["التاريخ", "النطاق", "الدرجة", "النتيجة", "مراجعة تفصيلية"], exams.map(function (e) {
      return [esc(e.examDate || "—"), esc(e.scope || "—"), String(e.score || 0), e.passed ? "نجح" : "لم ينجح", e.flaggedForTeacherRevision ? "مطلوبة" : "—"];
    })) : repEmpty("مفيش اختبارات."));

  h += '<div style="margin:16px 0 8px;font-weight:700;color:#14503c;">ملاحظات المتابعة</div>' +
    (notes.length ? repTable(["التاريخ", "الكاتب", "التصنيف", "الملاحظة"], notes.map(function (n) {
      return [esc(String(n.createdAt || "").slice(0, 10)), esc(n.authorName || "—"), esc(n.category || "—"), esc(n.note || "")];
    })) : repEmpty("مفيش ملاحظات متابعة."));

  repCsvCache = { name: "student-detail", rows: [["الطالب", "التاريخ", "النوع", "التفاصيل"]]
    .concat(att.map(function (x) { return [u.name, x.date, "حضور", x.status + " " + (x.note || "")]; }))
    .concat(recits.map(function (x) { return [u.name, x.date, "تسميع", (x.surahName || "") + " حفظ " + x.memorizationScore + " تجويد " + x.tajweedScore]; }))
    .concat(exams.map(function (x) { return [u.name, x.examDate, "اختبار", (x.scope || "") + " " + x.score + " " + (x.passed ? "نجح" : "لم ينجح")]; }))
    .concat(notes.map(function (x) { return [u.name, String(x.createdAt || "").slice(0, 10), "متابعة", x.note || ""]; })) };

  box.innerHTML = h + repHead("تقرير طالب", "student-detail", true);
}

function adminRepStudent(id) { admin.repStudent = id; adminRepRender(); }

function repTestersView(box) {
  const map = {};
  admin.exams.forEach(function (e) {
    const k = e.testerId || "—";
    if (!map[k]) map[k] = { name: e.testerName || "—", total: 0, passed: 0, flagged: 0 };
    map[k].total++;
    if (e.passed) map[k].passed++;
    if (e.flaggedForTeacherRevision) map[k].flagged++;
  });
  const keys = Object.keys(map);
  if (!keys.length) { box.innerHTML = repEmpty("مفيش اختبارات مسجّلة لسه."); return; }
  const rows = keys.map(function (k) { const v = map[k]; return [v.name, v.total, v.passed, v.total - v.passed, v.flagged, repPct(v.passed, v.total)]; });
  repCsvCache = { name: "tester-report", rows: [["المختبر", "الاختبارات", "نجح", "لم ينجح", "مراجعة تفصيلية", "نسبة النجاح"]].concat(rows) };
  box.innerHTML = repHead("تقرير المختبرين", "tester-report", true) +
    repTable(["المختبر", "اختبارات", "نجح", "لم ينجح", "مراجعة تفصيلية", "نسبة النجاح"], rows.map(function (r) { return r.map(function (c) { return esc(c); }); }));
}

function repFollowupView(box) {
  if (!admin.followUp.length) { box.innerHTML = repEmpty("مفيش ملاحظات متابعة في الشيت لسه."); return; }
  const byStudent = {}, byCircle = {};
  admin.followUp.forEach(function (n) {
    byStudent[n.studentName || n.studentId] = (byStudent[n.studentName || n.studentId] || 0) + 1;
    byCircle[n.circleName || n.circleId || "—"] = (byCircle[n.circleName || n.circleId || "—"] || 0) + 1;
  });
  const rows = [];
  Object.keys(byStudent).forEach(function (k) { rows.push(["طالب", k, byStudent[k]]); });
  Object.keys(byCircle).forEach(function (k) { rows.push(["حلقة", k, byCircle[k]]); });
  repCsvCache = { name: "followup-report", rows: [["النوع", "الاسم", "عدد الملاحظات"]].concat(rows) };
  box.innerHTML = repHead("تقرير المتابعة", "followup-report", true) +
    repTable(["النوع", "الاسم", "ملاحظات"], rows.map(function (r) { return [esc(r[0]), esc(r[1]), String(r[2])]; }));
}

/* ══════════════════════ مركز العمليات ══════════════════════ */

const OPS_STATUS = [
  { k: "present", ar: "حاضر" },
  { k: "absent_excused", ar: "غايب بعذر" },
  { k: "absent_unexcused", ar: "غايب" }
];

function opsStudents() { return admin.users.filter(function (u) { return (u.roles || []).indexOf("student") !== -1; }); }
function opsTeachersList() { return admin.users.filter(function (u) { return (u.roles || []).indexOf("teacher") !== -1; }); }
function opsStudentName(id) {
  const u = admin.users.filter(function (x) { return String(x.id) === String(id); })[0];
  return u ? u.name : "";
}
function opsTempPass() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < 8; i++) out += abc.charAt(Math.floor(Math.random() * abc.length));
  return out;
}
function opsAsk(msg) { return window.confirm(msg); }

function adminOps(box) {
  const tabs = [
    { k: "attendance", ar: "الحضور" },
    { k: "recitation", ar: "التسميع" },
    { k: "exams", ar: "الاختبارات" },
    { k: "circles", ar: "الحلقات" },
    { k: "teachers", ar: "المعلمون" }
  ];
  let h = '<div class="ad-head"><h2>العمليات</h2><button class="btn-mini" type="button" onclick="adminReload()">تحديث</button></div>';
  h += '<div class="tabs">' + tabs.map(function (t) {
    return '<button type="button" class="' + (admin.opsTab === t.k ? "on" : "") + '" onclick="opsTab(\'' + t.k + '\')">' + t.ar + "</button>";
  }).join("") + "</div><div id=\"opsBody\"></div>";
  box.innerHTML = h;
  opsRender();
}
function opsTab(k) { admin.opsTab = k; adminRender("ops"); }
function opsRender() {
  const box = el("opsBody");
  if (!box) return;
  if (admin.opsTab === "attendance") return opsAttendance(box);
  if (admin.opsTab === "recitation") return opsRecitation(box);
  if (admin.opsTab === "exams") return opsExams(box);
  if (admin.opsTab === "circles") return opsCircles(box);
  if (admin.opsTab === "teachers") return opsTeachers(box);
}

/* ---------- الحضور ---------- */
function opsAttendance(box) {
  const circles = admin.circles;
  if (!circles.length) { box.innerHTML = repEmpty("مفيش حلقات لسه. اعمل حلقة من تبويب الحلقات."); return; }
  const cid = admin.opsCircle || circles[0].id;
  const date = admin.opsDate || todayISO();
  const students = opsStudents().filter(function (u) { return (u.enrolledCircleIds || []).indexOf(String(cid)) !== -1; });
  const existing = {};
  admin.attendance.forEach(function (a) {
    if (String(a.circleId) === String(cid) && String(a.date) === String(date)) existing[a.studentId] = a;
  });

  let h = '<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px;">' +
    '<select class="input" style="flex:1;min-width:180px;" onchange="opsSetCircle(this.value)">' +
    circles.map(function (c) { return '<option value="' + esc(c.id) + '"' + (String(cid) === String(c.id) ? " selected" : "") + ">" + esc(c.name) + "</option>"; }).join("") + "</select>" +
    '<input class="input" type="date" style="flex:0 0 170px;" value="' + esc(date) + '" onchange="opsSetDate(this.value)" />' +
    "</div>";

  if (!students.length) {
    box.innerHTML = h + repEmpty("مفيش طلاب في الحلقة دي.");
    return;
  }
  h += '<div class="card">' + students.map(function (u) {
    const cur = existing[u.id] ? existing[u.id].status : (admin.opsMarks[u.id] || "");
    return '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-bottom:1px solid #E7E1D3;">' +
      '<div style="flex:1;min-width:0;"><div style="font-weight:700;font-size:13.5px;">' + esc(u.name) + '</div>' +
      '<div style="font-size:11px;color:#6E7C74;">' + esc(u.studentCode || "") + "</div></div>" +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;">' + OPS_STATUS.map(function (s) {
        return '<button type="button" class="opt' + (cur === s.k ? " on" : "") + '" data-att="' + esc(u.id) + '" data-val="' + s.k + '" onclick="opsMark(\'' + esc(u.id) + '\',\'' + s.k + '\',this)">' + s.ar + "</button>";
      }).join("") + "</div></div>";
  }).join("") + "</div>";
  h += '<button class="btn" style="margin-top:14px;" onclick="opsSaveAttendance()">حفظ الحضور</button>';
  h += '<div class="hint" style="margin-top:8px;">الحفظ بيعدّل سجلات التاريخ ده بس، وبيسيب أي سجل تاني في الشيت زي ما هو.</div>';
  box.innerHTML = h;
}
function opsSetCircle(v) { admin.opsCircle = v; admin.opsMarks = {}; adminRender("ops"); }
function opsSetDate(v) { admin.opsDate = v; admin.opsMarks = {}; adminRender("ops"); }
function opsMark(id, val, btn) {
  admin.opsMarks[id] = val;
  btn.parentNode.querySelectorAll("[data-att]").forEach(function (b) { b.classList.remove("on"); });
  btn.classList.add("on");
}
async function opsSaveAttendance() {
  if (!hasRole("admin")) { toast("الحفظ هنا للأدمن فقط، لأن الخادم بيستبدل الجدول كله والأدوار التانية بتشوف جزء منه بس.", "err"); return; }
  const cid = admin.opsCircle || (admin.circles[0] && admin.circles[0].id);
  const date = admin.opsDate || todayISO();
  const students = opsStudents().filter(function (u) { return (u.enrolledCircleIds || []).indexOf(String(cid)) !== -1; });
  const rows = [];
  admin.attendance.forEach(function (a) {
    if (String(a.circleId) === String(cid) && String(a.date) === String(date)) return;
    rows.push(a);
  });
  let added = 0;
  students.forEach(function (u) {
    const st = admin.opsMarks[u.id];
    if (!st) return;
    rows.push({ circleId: cid, studentId: u.id, studentName: u.name, date: date, status: st, note: "" });
    added++;
  });
  if (!added) { toast("مفيش تغييرات تحفظها", "err"); return; }
  if (!opsAsk("حفظ حضور " + added + " طالب في " + date + "؟")) return;
  try {
    await api("syncAttendance", { attendance: rows });
    admin.loaded = false;
    const ok = await loadAdminData(true);
    adminRender(state.view);
    toast(ok ? "تم حفظ الحضور" : "اتحفظ، بس تعذر تحديث البيانات");
  } catch (e) { toast(e.message || "تعذر الحفظ", "err"); }
}

/* ---------- التسميع ---------- */
function opsRecitation(box) {
  const list = opsStudents();
  if (!list.length) { box.innerHTML = repEmpty("مفيش طلاب لسه."); return; }
  const sid = admin.opsStudent || list[0].id;
  const u = list.filter(function (x) { return String(x.id) === String(sid); })[0] || list[0];
  let h = '<select class="input" style="margin-bottom:14px;" onchange="opsSetStudent(this.value)">' +
    list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (String(sid) === String(x.id) ? " selected" : "") + ">" + esc(x.name) + " — " + esc(x.studentCode || "") + "</option>"; }).join("") + "</select>";
  h += '<div class="card">' +
    '<div class="q"><label class="q-title">السورة</label><input id="rcSurah" class="input" placeholder="مثال: البقرة" /></div>' +
    '<div class="q"><label class="q-title">من آية</label><input id="rcFrom" class="input" type="number" min="1" /></div>' +
    '<div class="q"><label class="q-title">إلى آية</label><input id="rcTo" class="input" type="number" min="1" /></div>' +
    '<div class="q"><label class="q-title">عدد الصفحات</label><input id="rcPages" class="input" type="number" min="0" /></div>' +
    '<div class="q"><label class="q-title">درجة الحفظ (من 100)</label><input id="rcMem" class="input" type="number" min="0" max="100" /></div>' +
    '<div class="q"><label class="q-title">درجة التجويد (من 100)</label><input id="rcTaj" class="input" type="number" min="0" max="100" /></div>' +
    '<div class="q"><label class="q-title">ملاحظة</label><textarea id="rcNote" class="input" rows="2"></textarea></div>' +
    "</div>";
  h += '<button class="btn" style="margin-top:14px;" onclick="opsSaveRecitation()">حفظ التسميع</button>';
  const mine = admin.recitations.filter(function (r) { return String(r.studentId) === String(u.id); }).slice(0, 5);
  h += '<div style="margin:16px 0 8px;font-weight:700;color:#14503c;">آخر تسميعات ' + esc(u.name) + "</div>" +
    (mine.length ? repTable(["التاريخ", "السورة", "الحفظ", "التجويد"], mine.map(function (r) {
      return [esc(r.date || "—"), esc(r.surahName || "—"), String(r.memorizationScore || 0), String(r.tajweedScore || 0)];
    })) : repEmpty("مفيش تسميعات مسجّلة."));
  box.innerHTML = h;
}
function opsSetStudent(v) { admin.opsStudent = v; adminRender("ops"); }
async function opsSaveRecitation() {
  if (!hasRole("admin")) { toast("الحفظ هنا للأدمن فقط، لأن الخادم بيستبدل الجدول كله والأدوار التانية بتشوف جزء منه بس.", "err"); return; }
  const sid = admin.opsStudent || (opsStudents()[0] || {}).id;
  const surah = el("rcSurah").value.trim();
  if (!sid || !surah) { toast("اختار الطالب واكتب اسم السورة", "err"); return; }
  const u = admin.users.filter(function (x) { return String(x.id) === String(sid); })[0] || {};
  const circle = (u.enrolledCircleIds || [])[0] || "";
  const row = {
    studentId: sid, studentName: u.name || "", teacherId: (state.user || {}).id || "", circleId: circle,
    date: todayISO(), surahName: surah,
    fromAyah: Number(el("rcFrom").value || 0), toAyah: Number(el("rcTo").value || 0),
    pagesCount: Number(el("rcPages").value || 0),
    memorizationScore: Number(el("rcMem").value || 0), tajweedScore: Number(el("rcTaj").value || 0),
    generalNotes: el("rcNote").value.trim(), mistakes: []
  };
  if (!opsAsk("حفظ تسميع " + (u.name || "") + " — " + surah + "؟")) return;
  try {
    await api("syncRecitations", { recitations: admin.recitations.concat([row]), newSession: { studentId: sid, surahName: surah, score: row.memorizationScore } });
    admin.loaded = false;
    const ok = await loadAdminData(true);
    adminRender(state.view);
    toast(ok ? "تم حفظ التسميع" : "اتحفظ، بس تعذر تحديث البيانات");
  } catch (e) { toast(e.message || "تعذر الحفظ", "err"); }
}

/* ---------- الاختبارات ---------- */
function opsExams(box) {
  const list = opsStudents();
  if (!list.length) { box.innerHTML = repEmpty("مفيش طلاب لسه."); return; }
  const sid = admin.opsStudent || list[0].id;
  const u = list.filter(function (x) { return String(x.id) === String(sid); })[0] || list[0];
  let h = '<select class="input" style="margin-bottom:14px;" onchange="opsSetStudent(this.value)">' +
    list.map(function (x) { return '<option value="' + esc(x.id) + '"' + (String(sid) === String(x.id) ? " selected" : "") + ">" + esc(x.name) + " — " + esc(x.studentCode || "") + "</option>"; }).join("") + "</select>";
  const prev = admin.exams.filter(function (e) { return String(e.studentId) === String(u.id); });
  h += '<div style="margin:0 0 8px;font-weight:700;color:#14503c;">محاولات سابقة</div>' +
    (prev.length ? repTable(["التاريخ", "النطاق", "الجزء", "الدرجة", "النتيجة", "مراجعة تفصيلية"], prev.map(function (e) {
      return [esc(e.examDate || "—"), esc(e.scope || "—"), String(e.juzNumber || "—"), String(e.score || 0), e.passed ? "نجح" : "لم ينجح", e.flaggedForTeacherRevision ? "مطلوبة" : "—"];
    })) : repEmpty("مفيش محاولات سابقة."));

  h += '<div class="card" style="margin-top:14px;">' +
    '<div class="q"><label class="q-title">النوع</label><select id="exType" class="input" onchange="opsExamCalc()">' +
      '<option value="juz">اختبار جزء</option><option value="stage">اختبار مرحلة (خمسة أجزاء)</option><option value="recitation">اختبار تلاوة وتجويد</option></select></div>' +
    '<div class="q"><label class="q-title">رقم الجزء / المرحلة</label><input id="exJuz" class="input" type="number" min="1" max="30" value="1" /></div>' +
    '<div class="q"><label class="q-title">عدد الأخطاء</label><input id="exErr" class="input" type="number" min="0" value="0" oninput="opsExamCalc()" /></div>' +
    '<div class="q"><label class="q-title">عدد التنبيهات</label><input id="exAlert" class="input" type="number" min="0" value="0" oninput="opsExamCalc()" /></div>' +
    '<div class="q"><label class="q-title">الدرجة (قابلة للتعديل)</label><input id="exScore" class="input" type="number" min="0" max="100" value="100" /></div>' +
    '<div id="exCalc" class="hint" style="margin-bottom:10px;"></div>' +
    '<div class="q"><label class="q-title">ملاحظات</label><textarea id="exNote" class="input" rows="2"></textarea></div>' +
    "</div>";
  h += '<button class="btn" style="margin-top:14px;" onclick="opsSaveExam()">حفظ النتيجة</button>';
  box.innerHTML = h;
  opsExamCalc();
}
function opsExamCalc() {
  const err = Number((el("exErr") || {}).value || 0);
  const al = Number((el("exAlert") || {}).value || 0);
  const eff = err + al / 2;
  const passed = eff <= 5;
  const suggested = Math.max(0, Math.round(100 - 10 * eff));
  const sc = el("exScore");
  if (sc && !sc.dataset.touched) sc.value = String(suggested);
  const box = el("exCalc");
  if (box) box.textContent = "الأخطاء الفعلية: " + eff + " • " + (passed ? "النتيجة: ناجح (٥ أخطاء أو أقل)" : "النتيجة: لم ينجح") + " • الدرجة المقترحة: " + suggested;
}
async function opsSaveExam() {
  if (!hasRole("admin")) { toast("الحفظ هنا للأدمن فقط، لأن الخادم بيستبدل الجدول كله والأدوار التانية بتشوف جزء منه بس.", "err"); return; }
  const sid = admin.opsStudent || (opsStudents()[0] || {}).id;
  if (!sid) { toast("اختار الطالب", "err"); return; }
  const u = admin.users.filter(function (x) { return String(x.id) === String(sid); })[0] || {};
  const err = Number(el("exErr").value || 0);
  const al = Number(el("exAlert").value || 0);
  const eff = err + al / 2;
  const passed = eff <= 5;
  const type = el("exType").value;
  const juz = Number(el("exJuz").value || 0);
  const prevFails = admin.exams.filter(function (e) { return String(e.studentId) === String(sid) && Number(e.juzNumber) === juz && !e.passed; }).length;
  const flagged = !passed && (prevFails + 1) >= 3;
  const row = {
    studentId: sid, studentName: u.name || "", circleId: (u.enrolledCircleIds || [])[0] || "",
    testerId: (state.user || {}).id || "", testerName: (state.user || {}).name || "",
    examDate: todayISO(), scope: type === "juz" ? ("اختبار الجزء " + juz) : (type === "stage" ? ("اختبار المرحلة " + juz) : "اختبار تلاوة وتجويد"),
    score: Number(el("exScore").value || 0), passed: passed,
    memorizationScore: 0, tajweedScore: 0, fluencyScore: 0,
    notes: el("exNote").value.trim(), flaggedForTeacherRevision: flagged,
    juzNumber: type === "recitation" ? 0 : juz, stageNumber: type === "stage" ? juz : 0
  };
  const msg = "حفظ نتيجة " + (u.name || "") + " — " + row.scope + "؟" + (flagged ? "\n\nده ثالث رسوب في نفس الجزء، فهيتعلّم «مراجعة تفصيلية»." : "");
  if (!opsAsk(msg)) return;
  try {
    await api("syncExams", { exams: admin.exams.concat([row]) });
    admin.loaded = false;
    const ok = await loadAdminData(true);
    adminRender(state.view);
    toast(ok ? "تم حفظ النتيجة" : "اتحفظت، بس تعذر تحديث البيانات");
  } catch (e) { toast(e.message || "تعذر الحفظ", "err"); }
}

/* ---------- الحلقات ---------- */
function opsCircles(box) {
  let h = '<div class="card"><div class="q"><label class="q-title">حلقة جديدة</label></div>' +
    '<div class="q"><input id="ccName" class="input" placeholder="اسم الحلقة" /></div>' +
    '<div class="q"><input id="ccType" class="input" placeholder="النوع (حفظ / تلاوة / قراءات / إناث)" /></div>' +
    '<div class="q"><select id="ccTeacher" class="input"><option value="">بدون معلم</option>' +
      opsTeachersList().map(function (t) { return '<option value="' + esc(t.id) + '">' + esc(t.name) + "</option>"; }).join("") + "</select></div>" +
    '<div class="q"><input id="ccTime" class="input" placeholder="موعد الحلقة" /></div>' +
    '<div class="q"><input id="ccMax" class="input" type="number" min="1" value="15" placeholder="السعة" /></div>' +
    '<div class="q"><select id="ccGender" class="input"><option value="male">ذكور</option><option value="female">إناث</option></select></div>' +
    "</div>";
  h += '<button class="btn" style="margin-top:14px;" onclick="opsCreateCircle()">إنشاء الحلقة</button>';
  h += '<div style="margin:18px 0 8px;font-weight:700;color:#14503c;">الحلقات الحالية</div>';
  h += admin.circles.length ? repTable(["الحلقة", "النوع", "المعلم", "الطلاب"], admin.circles.map(function (c) {
    const n = opsStudents().filter(function (u) { return (u.enrolledCircleIds || []).indexOf(String(c.id)) !== -1; }).length;
    return [esc(c.name), esc(c.type || "—"), esc(c.teacherName || "—"), n + " / " + (c.maxStudents || 0)];
  })) : repEmpty("مفيش حلقات.");
  box.innerHTML = h;
}
async function opsCreateCircle() {
  const name = el("ccName").value.trim();
  if (!name) { toast("اكتب اسم الحلقة", "err"); return; }
  const teacherId = el("ccTeacher").value;
  const teacher = admin.users.filter(function (u) { return String(u.id) === String(teacherId); })[0];
  if (!opsAsk("إنشاء حلقة «" + name + "»؟")) return;
  try {
    await api("createCircle", {
      name: name, type: el("ccType").value.trim() || "memorization",
      teacherId: teacherId, teacherName: teacher ? teacher.name : "",
      meetingTime: el("ccTime").value.trim(), maxStudents: Number(el("ccMax").value || 15),
      gender: el("ccGender").value
    });
    admin.loaded = false;
    const ok = await loadAdminData(true);
    adminRender(state.view);
    toast(ok ? "تم إنشاء الحلقة" : "اتعملت، بس تعذر تحديث البيانات");
  } catch (e) { toast(e.message || "تعذر الإنشاء", "err"); }
}

/* ---------- المعلمون ---------- */
function opsTeachers(box) {
  const list = opsTeachersList();
  if (!list.length) { box.innerHTML = repEmpty("مفيش معلمين. ضيف دور «معلم» لحد من تبويب الطلاب أو من صفحة البيانات."); return; }
  let h = "";
  h += list.map(function (t) {
    const mine = admin.circles.filter(function (c) { return String(c.teacherId) === String(t.id) || (t.teacherCircleIds || []).indexOf(String(c.id)) !== -1; });
    return '<div class="card" style="margin-bottom:12px;">' +
      '<div style="font-weight:700;color:#14503c;">' + esc(t.name) + '</div>' +
      '<div class="hint" style="margin:4px 0 10px;">' + esc(mine.length ? mine.map(function (c) { return c.name; }).join("، ") : "مش ماسك حلقات") + "</div>" +
      '<select class="input" onchange="opsAssignTeacher(\'' + esc(t.id) + '\',this.value)">' +
        '<option value="">أضف حلقة…</option>' +
        admin.circles.filter(function (c) { return mine.indexOf(c) === -1; }).map(function (c) {
          return '<option value="' + esc(c.id) + '">' + esc(c.name) + "</option>";
        }).join("") +
      "</select></div>";
  }).join("");
  box.innerHTML = h;
}
async function opsAssignTeacher(teacherId, circleId) {
  if (!circleId) return;
  const t = admin.users.filter(function (u) { return String(u.id) === String(teacherId); })[0];
  const c = admin.circles.filter(function (x) { return String(x.id) === String(circleId); })[0];
  if (!opsAsk("تعيين " + (t ? t.name : "") + " معلمًا لحلقة " + (c ? c.name : "") + "؟")) return;
  try {
    await api("updateCircle", { id: circleId, teacherId: teacherId, teacherName: t ? t.name : "" });
    admin.loaded = false;
    const ok = await loadAdminData(true);
    adminRender(state.view);
    toast(ok ? "تم التعيين" : "اتعين، بس تعذر تحديث البيانات");
  } catch (e) { toast(e.message || "تعذر التعيين", "err"); }
}

/* ---------- طالب جديد + نقل جماعي ---------- */
async function opsCreateStudent() {
  const name = el("nsName").value.trim();
  const email = el("nsEmail").value.trim().toLowerCase();
  const phone = el("nsPhone").value.trim();
  const gender = el("nsGender").value;
  const circleId = el("nsCircle").value;
  if (!name || !email) { toast("الاسم والبريد مطلوبين", "err"); return; }
  if (!opsAsk("إنشاء حساب طالب لـ " + name + "؟")) return;
  const pwd = opsTempPass();
  try {
    const r = await api("register", { name: name, email: email, password: pwd, phone: phone, gender: gender, requestedRoles: "student" });
    const uid = (r && r.user && r.user.id) || (r && r.id);
    if (!uid) throw { message: "الحساب اتعمل بس مش رجع معرّفه. راجع تبويب Users." };
    await api("approveUser", { id: uid, roles: ["student"], enrolledCircleIds: circleId ? [circleId] : [] });
    admin.flash = "تم إنشاء الطالب <b>" + esc(name) + "</b> — كلمة المرور المؤقتة <b>" + esc(pwd) + "</b> (تظهر مرة واحدة)";
    admin.loaded = false;
    const ok = await loadAdminData(true);
    admin.selUser = uid;
    go("students");
    adminOpenUser(uid);
    toast("تم إنشاء الطالب");
  } catch (e) { toast(e.message || "تعذر إنشاء الطالب", "err"); }
}

function opsBulkMove() {
  const ids = Array.prototype.slice.call(document.querySelectorAll("[data-pick].on")).map(function (b) { return b.getAttribute("data-pick"); });
  const cid = (el("bulkCircle") || {}).value || "";
  if (!ids.length) { toast("اختار طالب واحد على الأقل", "err"); return; }
  if (!opsAsk("نقل " + ids.length + " طالب للحلقة المختارة؟")) return;
  (async function () {
    try {
      for (let i = 0; i < ids.length; i++) {
        await api("updateUser", { id: ids[i], enrolledCircleIds: cid ? [cid] : [] });
      }
      admin.loaded = false;
      await loadAdminData(true);
      adminRender(state.view);
      toast("تم النقل");
    } catch (e) { toast(e.message || "تعذر النقل", "err"); }
  })();
}
