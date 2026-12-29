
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

const admin = { loaded: false, loading: false, users: [], circles: [], apps: [], appFilter: "جديد", q: "", selApp: null, selUser: null, flash: null };

async function loadAdminData(force) {
  if (!isAdminLike() && !hasRole("section_manager")) return;
  if (admin.loading) return;
  if (admin.loaded && !force) return;
  admin.loading = true;
  try {
    const b = await api("bootstrap");
    admin.users = (b && b.users) || [];
    admin.circles = (b && b.circles) || [];
    const a = await api("listApplications");
    admin.apps = (a && a.records) || [];
    admin.loaded = true;
  } catch (e) {
    toast(e.message || "تعذر تحميل البيانات", "err");
  } finally {
    admin.loading = false;
  }
}

function adminReload() {
  admin.loaded = false;
  loadAdminData(true).then(function () { adminRender(state.view); });
}

/* ------------------------------ العرض ------------------------------ */

function adminRender(view) {
  const box = el("view-" + view);
  if (!box) return;
  if (!isStaff()) { box.innerHTML = '<div class="empty">هذا القسم للإدارة فقط.</div>'; return; }
  if ((isAdminLike() || hasRole("section_manager")) && !admin.loaded) {
    box.innerHTML = '<div class="empty">جاري تحميل البيانات…</div>';
    loadAdminData().then(function () { adminRender(view); });
    return;
  }
  if (view === "admin") return adminHome(box);
  if (view === "apps") return adminApps(box);
  if (view === "students") return adminStudents(box);
  if (view === "circles") return adminCircles(box);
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
  h += '<input class="input" style="margin-bottom:14px;" placeholder="ابحث بالاسم أو الإيميل أو الرقم" value="' + esc(admin.q) + '" oninput="adminSearch(this.value)" />';
  if (!list.length) {
    h += '<div class="empty">' + (admin.users.length ? "مفيش طالب بالبحث ده." : "مفيش طلاب في تبويب Users لسه.") + "</div>";
  } else {
    h += '<div class="ad-list">' + list.map(function (u) {
      return '<div class="ad-row" onclick="adminOpenUser(\'' + u.id + '\')">' +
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
