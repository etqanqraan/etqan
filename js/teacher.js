/* ══════════════════════════════════════════════════════════════════════
   إتقان — لوحة المعلم
   حلقات المعلم وطلابها، رصد الحضور، وتسجيل التسميع مع الأخطاء المتكررة.

   كل القراءة والكتابة من خلال js/api.js فقط، وبإجراءات موجودة في Code.gs:
     bootstrap · syncAttendance · syncRecitations · getStudentMistakes
   كل الشاشات محصورة في الحلقات المسجّلة باسم المعلم؛ أي معرّف حلقة تانية
   بيترفض في العميل قبل أي قراءة أو كتابة.
   ══════════════════════════════════════════════════════════════════════ */

const TEACHER_ROLES = ["teacher"];
const TEACHER_VIEWS = ["my", "circle", "attendance", "tasmee3", "account"];

/* أسماء الأدوار لعرضها في الرأس (ui.js بيقراها لو موجودة) */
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

/* حالات الحضور = نفس قيم الباك إند (Attendance.status) */
const ATT_STATES = [
  { k: "present", ar: "حاضر", en: "Present" },
  { k: "late", ar: "متأخر", en: "Late" },
  { k: "absent_excused", ar: "مستأذن", en: "Excused" },
  { k: "absent_unexcused", ar: "غائب", en: "Absent" }
];

const T_ICONS = {
  my: '<circle cx="12" cy="12" r="8.4"/><circle cx="12" cy="12" r="3.2"/><path d="M12 3.6v3"/><path d="M12 17.4v3"/>',
  attendance: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3.4v3"/><path d="M16 3.4v3"/><path d="M8.4 12.4l2.1 2.1 3.6-3.9"/>',
  tasmee3: '<path d="M4.5 5.6A2.4 2.4 0 0 1 6.9 3.2H20v14.6H6.9A2.4 2.4 0 0 0 4.5 20.2z"/><path d="M4.5 20.2A2.4 2.4 0 0 1 6.9 17.8H20"/>',
  account: '<circle cx="12" cy="8" r="3.4"/><path d="M4.8 20c0-3.6 3.2-6 7.2-6s7.2 2.4 7.2 6"/>'
};

function t(ar, en) { return isEN() ? en : ar; }
function numOr0(v) { const n = Number(String(v === undefined || v === null ? "" : v).replace(/[^\d.-]/g, "")); return isNaN(n) ? 0 : n; }

/* ─────────────────────────── الحالة ─────────────────────────── */

const T = {
  loaded: false,
  loading: false,
  error: "",
  saving: "",
  scope: "",

  users: [],
  circles: [],
  attendance: [],
  recitations: [],

  view: "my",
  circleId: "",
  q: "",

  attDate: todayISO(),
  draft: {},
  draftCircle: "",
  draftDate: "",

  rec: { studentId: "", date: todayISO(), surahName: "", fromAyah: "", toAyah: "", near: "", far: "", errors: "", grade: "", note: "" },
  recDetail: [],

  mistakes: null,
  mistakesFor: "",
  mistakesErr: ""
};

/* ─────────────────── الهوية والحلقات المسموحة ─────────────────── */

function meId() { return String((state.user && state.user.id) || ""); }

/** معرّفات الحلقات اللي المعلم مسؤول عنها: Circles.teacher_id أو Users.teacher_circle_ids */
function myCircleIds() {
  const me = T.users.filter(function (u) { return String(u.id) === meId(); })[0];
  const assigned = ((me && me.teacherCircleIds) || []).map(String);
  return T.circles.filter(function (c) {
    return String(c.teacherId) === meId() || assigned.indexOf(String(c.id)) !== -1;
  }).map(function (c) { return String(c.id); });
}

function myCircles() {
  const ids = myCircleIds();
  return T.circles.filter(function (c) { return ids.indexOf(String(c.id)) !== -1; });
}

/** الحلقة لو هي من حلقات المعلم، وإلا null — ده الحاجز اللي بيمنع أي حلقة غريبة. */
function circleOf(id) {
  const cid = String(id || "");
  if (!cid) return null;
  if (myCircleIds().indexOf(cid) === -1) return null;
  return T.circles.filter(function (c) { return String(c.id) === cid; })[0] || null;
}

function circleStudents(circleId) {
  const cid = String(circleId || "");
  if (!cid) return [];
  return T.users.filter(function (u) {
    return (u.enrolledCircleIds || []).map(String).indexOf(cid) !== -1;
  });
}

function myStudentIds() {
  const set = {};
  myCircleIds().forEach(function (cid) {
    circleStudents(cid).forEach(function (s) { set[String(s.id)] = true; });
  });
  return Object.keys(set);
}

function myRecitations() {
  const ids = myCircleIds();
  return T.recitations.filter(function (r) { return ids.indexOf(String(r.circleId)) !== -1; });
}

function findAtt(circleId, studentId, date) {
  return T.attendance.filter(function (a) {
    return String(a.circleId) === String(circleId) &&
      String(a.studentId) === String(studentId) &&
      String(a.date) === String(date);
  })[0] || null;
}

function refuseCircle(msg) {
  T.circleId = "";
  toast(msg || t("الحلقة دي مش من حلقاتك — العملية اتلغت.", "That circle is not yours — the action was refused."), "err");
  teacherGo("my");
}

/* ─────────────────────────── التنقّل ─────────────────────────── */

function tNavItems() {
  return [
    { v: "my", ar: "حلقاتي", en: "My circles", ico: T_ICONS.my },
    { v: "attendance", ar: "الحضور", en: "Attendance", ico: T_ICONS.attendance },
    { v: "tasmee3", ar: "التسميع", en: "Recitation", ico: T_ICONS.tasmee3 },
    { v: "account", ar: "حسابي", en: "Account", ico: T_ICONS.account }
  ];
}

function buildNav() {
  const box = el("bottomNav");
  if (!box) return;
  box.innerHTML = tNavItems().map(function (it) {
    return '<button class="nav-btn" data-nav="' + it.v + '" type="button" onclick="teacherGo(\'' + it.v + '\')">' +
      '<span class="nav-ico"><svg viewBox="0 0 24 24">' + it.ico + "</svg></span>" + esc(t(it.ar, it.en)) + "</button>";
  }).join("");
}

function teacherGo(view) {
  if (TEACHER_VIEWS.indexOf(view) === -1) view = "my";
  T.view = view;
  TEACHER_VIEWS.forEach(function (v) {
    const sec = el("view-" + v);
    if (sec) sec.classList.toggle("hidden", v !== view);
  });
  const navKey = view === "circle" ? "my" : view;
  document.querySelectorAll(".nav-btn").forEach(function (b) {
    b.classList.toggle("on", b.getAttribute("data-nav") === navKey);
  });
  renderTeacher();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* ─────────────────────────── التحميل ─────────────────────────── */

async function loadTeacherData(force) {
  if (T.loading) return;
  if (T.loaded && !force) return;
  T.loading = true;
  T.error = "";
  try {
    const b = await api("bootstrap");
    T.scope = (b && b.scope) || "";
    T.users = (b && b.users) || [];
    T.circles = (b && b.circles) || [];
    T.attendance = (b && b.attendance) || [];
    T.recitations = (b && b.recitations) || [];
    T.loaded = true;
    syncDraft(true);
  } catch (e) {
    T.error = e.message || t("تعذر تحميل بيانات الحلقات.", "Could not load circle data.");
    toast(T.error, "err");
  } finally {
    T.loading = false;
  }
}

function teacherReload() {
  T.loaded = false;
  T.mistakes = null;
  T.mistakesFor = "";
  T.mistakesErr = "";
  loadTeacherData(true).then(function () {
    if (T.circleId && !circleOf(T.circleId)) { T.circleId = ""; }
    syncDraft(true);
    renderTeacher();
  });
}

async function teacherBoot() {
  await loadTeacherData();
  renderTeacher();
  const want = deepCircleParam();
  if (!want) return;
  const c = circleOf(want);
  if (!c) {
    toast(t("الحلقة المطلوبة مش من حلقاتك — الفتح اتلغى.", "The requested circle is not yours — opening was refused."), "err");
    return;
  }
  T.circleId = String(c.id);
  teacherGo("circle");
}

function deepCircleParam() {
  try {
    return new URLSearchParams(location.search).get("circle") || "";
  } catch (e) { return ""; }
}

/* ─────────────────────────── أدوات عرض ─────────────────────────── */

function adHead(title, extra) {
  return '<div class="ad-head"><h2>' + esc(title) + "</h2>" + (extra || "") +
    '<button class="btn-mini" type="button" onclick="teacherReload()">' + esc(t("تحديث", "Refresh")) + "</button></div>";
}

function statCard(label, value) {
  return '<div class="stat"><div class="stat-v">' + esc(String(value)) + '</div><div class="stat-l">' + esc(label) + "</div></div>";
}

function kv(k, v) {
  return '<div class="kv"><span>' + esc(k) + "</span><b>" + esc(v || "—") + "</b></div>";
}

function typeLabel(v) {
  const k = String(v || "").toLowerCase();
  if (k === "memorization" || k === "تحفيظ") return t("تحفيظ", "Memorization");
  if (k === "revision" || k === "مراجعة") return t("مراجعة", "Revision");
  if (k === "tajweed" || k === "تجويد") return t("تجويد", "Tajweed");
  return v || "—";
}

function attLabel(k) {
  const s = ATT_STATES.filter(function (x) { return x.k === k; })[0];
  return s ? t(s.ar, s.en) : (k || "—");
}

function attPillClass(k) {
  if (k === "present") return "ok";
  if (k === "late") return "new";
  if (k === "absent_unexcused") return "no";
  return "off";
}

function circleTabs(currentId) {
  const circles = myCircles();
  if (circles.length < 2) return "";
  return '<div class="tabs">' + circles.map(function (c) {
    return '<button type="button" class="tab' + (String(c.id) === String(currentId) ? " on" : "") +
      '" onclick="pickCircle(\'' + esc(c.id) + '\')">' + esc(c.name || "—") + "</button>";
  }).join("") + "</div>";
}

function scopeBanner() {
  if (T.scope === "all") return "";
  return '<div class="flash">' + esc(t(
    "نطاق بيانات دورك على الخادم مش «all»، فالحفظ متوقف هنا عشان ما نمسحش سجلات تانية. اطلب من الإدارة تضبط data_scope لدور المعلم في تبويب Roles.",
    "Your role's server data scope is not \"all\", so saving is disabled here to avoid wiping other records. Ask the admin to set the teacher role's data_scope in the Roles tab."
  )) + "</div>";
}

function guardWritable() {
  if (T.scope === "all") return true;
  toast(t("الحفظ متوقف: نطاق بيانات دورك على الخادم مش «all».", "Saving is off: your role's server data scope is not \"all\"."), "err");
  return false;
}

/* ─────────────────────────── الرسم ─────────────────────────── */

function renderTeacher() {
  const view = T.view;
  const box = el("view-" + view);
  if (!box) return;

  if (rolesOfMe().indexOf("teacher") === -1) {
    box.innerHTML = '<div class="empty">' + esc(t("هذه الشاشة لدور المعلم فقط.", "This screen belongs to the teacher role only.")) + "</div>";
    return;
  }
  if (!T.loaded) {
    box.innerHTML = T.error
      ? '<div class="empty">' + esc(T.error) + '</div><button class="btn btn-ghost" type="button" onclick="teacherReload()">' + esc(t("إعادة المحاولة", "Try again")) + "</button>"
      : '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>';
    return;
  }
  if (view === "my") return renderMyCircles(box);
  if (view === "circle") return renderCircle(box);
  if (view === "attendance") return renderAttendance(box);
  if (view === "tasmee3") return renderTasmee3(box);
  if (view === "account") return renderAccount(box);
}

/* ── 1) حلقاتي ── */
function renderMyCircles(box) {
  const circles = myCircles();
  const today = todayISO();
  const marked = T.attendance.filter(function (a) {
    return String(a.date) === today && myCircleIds().indexOf(String(a.circleId)) !== -1;
  });

  let h = adHead(t("حلقاتي", "My circles"));
  h += '<div class="stats">' +
    statCard(t("حلقاتي", "Circles"), circles.length) +
    statCard(t("طلابي", "Students"), myStudentIds().length) +
    statCard(t("مرصود النهارده", "Marked today"), marked.length) +
    statCard(t("جلسات تسميع", "Recitations"), myRecitations().length) +
    "</div>";

  h += '<div class="section-title"><h2>' + esc(t("الحلقات المسجّلة باسمك", "Circles assigned to you")) + "</h2></div>";

  if (!circles.length) {
    h += '<div class="empty">' + esc(t(
      "مفيش حلقات مسجّلة باسمك في تبويب Circles. اطلب من الإدارة تربط الحلقة باسمك (Circles.teacher_id).",
      "No circles are registered under your name in the Circles tab. Ask the admin to assign a circle to you (Circles.teacher_id)."
    )) + "</div>";
  } else {
    h += '<div class="ad-list">' + circles.map(function (c) {
      const n = circleStudents(c.id).length;
      const sub = [c.meetingTime, typeLabel(c.type), c.targetJuz].filter(Boolean).join(" • ");
      return '<div class="ad-row" onclick="openCircle(\'' + esc(c.id) + '\')">' +
        '<div class="ad-main"><div class="ad-t">' + esc(c.name || "—") + "</div>" +
        '<div class="ad-s">' + esc(sub || "—") + "</div></div>" +
        '<span class="pill">' + n + " " + esc(t("طالب", "students")) + "</span></div>";
    }).join("") + "</div>";
  }
  box.innerHTML = h;
}

/* ── 2) داخل الحلقة ── */
function renderCircle(box) {
  const c = circleOf(T.circleId);
  if (!c) {
    box.innerHTML = '<div class="empty">' + esc(t("الحلقة دي مش من حلقاتك.", "This circle is not yours.")) + "</div>";
    return;
  }
  const students = circleStudents(c.id);

  let h = '<div class="ad-head"><button class="back-mini" type="button" onclick="teacherGo(\'my\')">→</button>' +
    "<h2>" + esc(c.name || "—") + "</h2>" +
    '<button class="btn-mini" type="button" onclick="teacherReload()">' + esc(t("تحديث", "Refresh")) + "</button></div>";

  h += '<div class="card">' +
    kv(t("وقت اللقاء", "Meeting time"), c.meetingTime) +
    kv(t("النوع", "Type"), typeLabel(c.type)) +
    kv(t("الهدف", "Target"), c.targetJuz) +
    kv(t("عدد الطلاب", "Students"), String(students.length)) +
    (c.teacherName ? kv(t("المعلم", "Teacher"), c.teacherName) : "") +
    "</div>";

  h += '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0;">' +
    '<button class="btn-mini" type="button" onclick="openAttendance(\'' + esc(c.id) + '\')">' + esc(t("رصد الحضور", "Take attendance")) + "</button>" +
    '<button class="btn-mini" type="button" onclick="openTasmee3(\'' + esc(c.id) + '\',\'\')">' + esc(t("تسجيل تسميع", "Record recitation")) + "</button>" +
    "</div>";

  h += '<input class="input" style="margin-bottom:12px;" placeholder="' +
    esc(t("ابحث بالاسم أو الرقم المؤسسي أو الهاتف", "Search by name, code or phone")) +
    '" value="' + esc(T.q) + '" oninput="circleSearch(this.value)" />';

  h += '<div id="tCircleList">' + circleListHtml(c.id, T.q) + "</div>";
  box.innerHTML = h;
}

function circleListHtml(circleId, q) {
  const students = circleStudents(circleId);
  const needle = String(q || "").trim().toLowerCase();
  const list = needle
    ? students.filter(function (s) {
      return (String(s.name || "") + " " + String(s.studentCode || "") + " " + String(s.phone || "")).toLowerCase().indexOf(needle) !== -1;
    })
    : students;

  if (!students.length) {
    return '<div class="empty">' + esc(t("مفيش طلاب مسجّلين في الحلقة دي.", "No students are enrolled in this circle.")) + "</div>";
  }
  if (!list.length) {
    return '<div class="empty">' + esc(t("مفيش طالب بالبحث ده.", "No student matches that search.")) + "</div>";
  }
  return '<div class="ad-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr));column-gap:26px;">' + list.map(function (s) {
    const att = findAtt(circleId, s.id, todayISO());
    const sub = [s.studentCode, s.phone].filter(Boolean).join(" • ");
    return '<div onclick="openTasmee3(\'' + esc(circleId) + '\',\'' + esc(s.id) + '\')" style="cursor:pointer;padding:11px 2px;border-bottom:1px solid var(--line);">' +
      '<div style="display:flex;align-items:center;gap:8px;">' +
      '<div class="ad-t">' + esc(s.name || "—") + "</div>" +
      (att
        ? '<span class="pill ' + attPillClass(att.status) + '">' + esc(attLabel(att.status)) + "</span>"
        : '<span class="pill off">' + esc(t("لسه", "Not yet")) + "</span>") +
      "</div>" +
      '<div class="ad-s">' + esc(sub || "—") + "</div></div>";
  }).join("") + "</div>";
}

function circleSearch(v) {
  T.q = v;
  const box = el("tCircleList");
  if (box) box.innerHTML = circleListHtml(T.circleId, v);
}

/* ── 3) الحضور ── */
function renderAttendance(box) {
  let h = adHead(t("الحضور", "Attendance"));
  const circles = myCircles();
  if (!circles.length) {
    box.innerHTML = h + '<div class="empty">' + esc(t("مفيش حلقات باسمك.", "No circles under your name.")) + "</div>";
    return;
  }
  if (T.circleId && !circleOf(T.circleId)) { refuseCircle(); return; }
  if (!circleOf(T.circleId)) { T.circleId = String(circles[0].id); syncDraft(true); }
  const c = circleOf(T.circleId);
  h += circleTabs(c ? c.id : "");
  if (!c) {
    box.innerHTML = h + '<div class="empty">' + esc(t("اختار الحلقة الأول من التبويبات فوق.", "Pick a circle from the tabs above first.")) + "</div>";
    return;
  }
  /* الرصد المعروض لازم يطابق الحلقة والتاريخ الحاليين دايمًا */
  if (T.draftCircle !== String(c.id) || T.draftDate !== T.attDate) syncDraft(true);
  h += scopeBanner();

  h += '<div class="card">' +
    '<div class="field"><label for="attDate">' + esc(t("تاريخ الجلسة", "Session date")) + "</label>" +
    '<input id="attDate" class="input" type="date" value="' + esc(T.attDate) + '" onchange="setAttDate(this.value)" /></div>' +
    '<div class="hint">' + esc(t(
      "افتراضيًا النهارده. أي رصد محفوظ لنفس الحلقة واليوم بيظهر جاهز للتعديل.",
      "Defaults to today. Marks already saved for this circle and date load ready to edit."
    )) + "</div></div>";

  const students = circleStudents(c.id);
  if (!students.length) {
    box.innerHTML = h + '<div class="empty">' + esc(t("مفيش طلاب في الحلقة دي.", "This circle has no students.")) + "</div>";
    return;
  }

  const counts = { present: 0, late: 0, absent_excused: 0, absent_unexcused: 0 };
  students.forEach(function (s) {
    const v = T.draft[String(s.id)];
    if (v && counts[v] !== undefined) counts[v]++;
  });
  const markedCount = counts.present + counts.late + counts.absent_excused + counts.absent_unexcused;

  h += '<div class="total-bar"><div style="min-width:0;"><div class="t">' +
    esc(t("مرصود", "Marked")) + " " + markedCount + " / " + students.length +
    '</div><div class="muted tiny">' + esc(attLabel("present")) + " " + counts.present +
    " · " + esc(attLabel("late")) + " " + counts.late +
    " · " + esc(attLabel("absent_excused")) + " " + counts.absent_excused +
    " · " + esc(attLabel("absent_unexcused")) + " " + counts.absent_unexcused +
    "</div></div>" +
    '<button class="btn-mini" type="button" style="flex:0 0 auto;" onclick="markAllPresent()">' + esc(t("الكل حاضر", "All present")) + "</button></div>";

  h += '<div class="ad-list" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(460px,100%),1fr));column-gap:26px;">' + students.map(function (s) {
    return '<div style="padding:12px 2px;border-bottom:1px solid var(--line);">' +
      '<div style="display:flex;align-items:baseline;gap:8px;margin-bottom:8px;">' +
      '<div class="ad-t">' + esc(s.name || "—") + "</div>" +
      '<div class="ad-s" style="margin-top:0;">' + esc(s.studentCode || "—") + "</div></div>" +
      '<div class="states" style="grid-template-columns:repeat(4,1fr);gap:6px;">' +
      ATT_STATES.map(function (st) { return stateBtn(s.id, st); }).join("") +
      "</div></div>";
  }).join("") + "</div>";

  h += '<button class="btn" style="margin-top:16px;" type="button" onclick="saveAttendance()"' +
    (T.saving === "att" ? " disabled" : "") + ">" +
    esc(T.saving === "att" ? t("جاري الحفظ…", "Saving…") : t("حفظ الحضور", "Save attendance")) + "</button>";

  box.innerHTML = h;
}

function stateBtn(studentId, st) {
  const on = T.draft[String(studentId)] === st.k;
  const cls = "state-btn" + (on ? " on" : "") + (on && st.k === "absent_unexcused" ? " zero" : "");
  return '<button type="button" class="' + cls + '" onclick="setMark(\'' + esc(studentId) + '\',\'' + st.k + '\')">' +
    esc(t(st.ar, st.en)) + "</button>";
}

function setMark(studentId, status) {
  if (!circleOf(T.circleId)) { refuseCircle(); return; }
  const sid = String(studentId);
  if (T.draft[sid] === status) delete T.draft[sid];
  else T.draft[sid] = status;
  renderTeacher();
}

function markAllPresent() {
  const c = circleOf(T.circleId);
  if (!c) { refuseCircle(); return; }
  circleStudents(c.id).forEach(function (s) {
    if (!T.draft[String(s.id)]) T.draft[String(s.id)] = "present";
  });
  renderTeacher();
}

function setAttDate(v) {
  const date = String(v || "").slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { renderTeacher(); return; }
  if (date === T.attDate) return;
  if (attDirty() && !window.confirm(t("فيه تغييرات حضور مش محفوظة. تتجاهلها؟", "You have unsaved attendance changes. Discard them?"))) {
    renderTeacher();
    return;
  }
  T.attDate = date;
  syncDraft(true);
  renderTeacher();
}

function attDirty() {
  const cid = T.draftCircle;
  const date = T.draftDate;
  if (!cid) return false;
  const students = circleStudents(cid);
  for (let i = 0; i < students.length; i++) {
    const sid = String(students[i].id);
    const rec = findAtt(cid, sid, date);
    if ((T.draft[sid] || "") !== (rec ? rec.status : "")) return true;
  }
  return false;
}

function syncDraft(force) {
  const cid = T.circleId;
  if (!cid) { T.draft = {}; T.draftCircle = ""; T.draftDate = ""; return; }
  if (!force && T.draftCircle === String(cid) && T.draftDate === T.attDate) return;
  T.draftCircle = String(cid);
  T.draftDate = T.attDate;
  const d = {};
  circleStudents(cid).forEach(function (s) {
    const rec = findAtt(cid, s.id, T.attDate);
    if (rec) d[String(s.id)] = rec.status;
  });
  T.draft = d;
}

async function saveAttendance() {
  if (T.saving) return;
  if (!guardWritable()) return;
  const c = circleOf(T.circleId);
  if (!c) { refuseCircle(); return; }
  const cid = String(c.id);
  const date = T.attDate;
  const students = circleStudents(cid);

  const marked = students.filter(function (s) { return Boolean(T.draft[String(s.id)]); });
  if (!marked.length) {
    toast(t("حدّد حالة طالب واحد على الأقل قبل الحفظ.", "Mark at least one student before saving."), "err");
    return;
  }

  /* الباك إند بيستبدل تبويب Attendance بالكامل (replaceTable_)،
     فبنبعت الجدول كله بعد دمج رصد الحلقة واليوم ده جواه. */
  const full = T.attendance.filter(function (a) {
    return !(String(a.circleId) === cid && String(a.date) === date);
  }).map(function (a) {
    return {
      id: a.id, circleId: a.circleId, studentId: a.studentId, studentName: a.studentName,
      date: a.date, status: a.status, note: a.note, behaviorRating: a.behaviorRating
    };
  });

  marked.forEach(function (s) {
    const sid = String(s.id);
    const prev = findAtt(cid, sid, date);
    full.push({
      id: prev ? prev.id : "",
      circleId: cid,
      studentId: sid,
      studentName: s.name || "",
      date: date,
      status: T.draft[sid],
      note: prev ? prev.note : "",
      behaviorRating: prev ? prev.behaviorRating : ""
    });
  });

  T.saving = "att";
  renderTeacher();
  try {
    const res = await api("syncAttendance", { attendance: full });
    T.attendance = (res && res.attendance) || full;
    syncDraft(true);
    toast(t("تم حفظ حضور " + marked.length + " طالب.", "Attendance saved for " + marked.length + " students."));
  } catch (e) {
    toast(e.message || t("تعذر حفظ الحضور.", "Could not save attendance."), "err");
  } finally {
    T.saving = "";
    renderTeacher();
  }
}

/* ── 4) التسميع ── */
function renderTasmee3(box) {
  let h = adHead(t("التسميع", "Recitation"));
  const circles = myCircles();
  if (!circles.length) {
    box.innerHTML = h + '<div class="empty">' + esc(t("مفيش حلقات باسمك.", "No circles under your name.")) + "</div>";
    return;
  }
  if (T.circleId && !circleOf(T.circleId)) { refuseCircle(); return; }
  if (!circleOf(T.circleId)) { T.circleId = String(circles[0].id); syncDraft(true); }
  const c = circleOf(T.circleId);
  h += circleTabs(c ? c.id : "");
  if (!c) {
    box.innerHTML = h + '<div class="empty">' + esc(t("اختار الحلقة الأول من التبويبات فوق.", "Pick a circle from the tabs above first.")) + "</div>";
    return;
  }
  h += scopeBanner();

  const students = circleStudents(c.id);
  if (!students.length) {
    box.innerHTML = h + '<div class="empty">' + esc(t("مفيش طلاب في الحلقة دي.", "This circle has no students.")) + "</div>";
    return;
  }

  if (T.rec.studentId && !students.some(function (s) { return String(s.id) === T.rec.studentId; })) {
    T.rec.studentId = "";
    T.mistakes = null;
    T.mistakesFor = "";
  }

  h += '<div class="card"><div class="grid2">';
  h += '<div class="q" style="margin-bottom:0;"><label class="q-title" for="recStudent">' + esc(t("الطالب", "Student")) + "</label>" +
    '<select id="recStudent" class="input" onchange="setRecStudent(this.value)">' +
    '<option value="">' + esc(t("— اختار طالب —", "— pick a student —")) + "</option>" +
    students.map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (String(s.id) === T.rec.studentId ? " selected" : "") + ">" +
        esc((s.name || "—") + (s.studentCode ? " — " + s.studentCode : "")) + "</option>";
    }).join("") + "</select></div>";
  h += '<div class="q" style="margin-bottom:0;"><label class="q-title" for="recDate">' + esc(t("تاريخ الجلسة", "Session date")) + "</label>" +
    '<input id="recDate" class="input" type="date" value="' + esc(T.rec.date) + '" onchange="recSet(\'date\', this.value)" /></div>';
  h += "</div></div>";

  if (!T.rec.studentId) {
    box.innerHTML = h + '<div class="empty">' + esc(t("اختار الطالب عشان تسجّل تسميعه وتشوف سجله وأخطاءه.", "Pick a student to record their recitation and see their history and mistakes.")) + "</div>";
    return;
  }

  let form = '<div class="card">';
  form += '<div class="q"><label class="q-title" for="recSurah">' + esc(t("الجديد — السورة", "New — surah")) + "</label>" +
    '<input id="recSurah" class="input" value="' + esc(T.rec.surahName) + '" placeholder="' + esc(t("مثال: البقرة", "e.g. Al-Baqarah")) +
    '" oninput="recSet(\'surahName\', this.value)" /></div>';
  form += '<div class="grid2">' +
    numField("recFrom", t("من آية", "From ayah"), T.rec.fromAyah, "fromAyah") +
    numField("recTo", t("إلى آية", "To ayah"), T.rec.toAyah, "toAyah") +
    "</div>";
  form += '<div class="grid2">' +
    textField("recNear", t("المراجعة القريبة", "Near revision"), T.rec.near, "near", t("مثال: من أول البقرة لآية 20", "e.g. Al-Baqarah 1–20")) +
    textField("recFar", t("المراجعة البعيدة", "Far revision"), T.rec.far, "far", t("مثال: جزء عمّ", "e.g. Juz Amma")) +
    "</div>";
  form += '<div class="grid2">' +
    numField("recErrors", t("عدد الأخطاء", "Mistakes"), T.rec.errors, "errors") +
    numField("recGrade", t("الدرجة (0–100)", "Grade (0–100)"), T.rec.grade, "grade") +
    "</div>";
  form += '<div class="q" style="margin-bottom:0;"><label class="q-title" for="recNote">' + esc(t("ملاحظة", "Note")) + "</label>" +
    '<textarea id="recNote" class="input" rows="2" oninput="recSet(\'note\', this.value)">' + esc(T.rec.note) + "</textarea></div>";
  form += "</div>";
  form += '<div class="card" style="margin-top:14px;">' + mistakesEditor() + "</div>";
  form += '<button class="btn" style="margin-top:14px;" type="button" onclick="saveRecitation()"' +
    (T.saving === "rec" ? " disabled" : "") + ">" +
    esc(T.saving === "rec" ? t("جاري الحفظ…", "Saving…") : t("حفظ التسميع", "Save recitation")) + "</button>";

  let side = '<div class="section-title" style="margin-top:0;"><h2>' + esc(t("سجل الطالب", "Student history")) + "</h2></div>";
  side += historyHtml(T.rec.studentId);
  side += '<div class="section-title"><h2>' + esc(t("أخطاؤه المتكررة", "Recurring mistakes")) + "</h2></div>";
  side += mistakesSummaryHtml();

  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(400px,100%),1fr));gap:16px;align-items:start;margin-top:14px;">' +
    "<div>" + form + "</div><div>" + side + "</div></div>";

  box.innerHTML = h;
}

function textField(id, label, value, field, placeholder) {
  return '<div class="q"><label class="q-title" for="' + id + '">' + esc(label) + "</label>" +
    '<input id="' + id + '" class="input" value="' + esc(value) + '" placeholder="' + esc(placeholder || "") +
    '" oninput="recSet(\'' + field + '\', this.value)" /></div>';
}

function numField(id, label, value, field) {
  return '<div class="q"><label class="q-title" for="' + id + '">' + esc(label) + "</label>" +
    '<input id="' + id + '" class="input" type="number" inputmode="numeric" min="0" value="' + esc(String(value === "" || value === null || value === undefined ? "" : value)) +
    '" oninput="recSet(\'' + field + '\', this.value)" /></div>';
}

function mistakesEditor() {
  let h = '<div class="q" style="margin-bottom:0;"><div class="q-title">' + esc(t("تفاصيل الأخطاء (اختياري)", "Mistake details (optional)")) + "</div>";
  h += '<div class="hint" style="margin-bottom:8px;">' + esc(t(
    "كل خطأ تسجّله هنا بيدخل في «أخطاؤه المتكررة». العدد اللي فوق لازم يساوي عدد الصفوف دي.",
    "Each mistake logged here feeds the recurring-mistakes list. The count above must match these rows."
  )) + "</div>";

  if (T.recDetail.length) {
    h += T.recDetail.map(function (m, i) {
      const sub = [m.ayah, m.type].filter(Boolean).join(" • ");
      return '<div class="ad-row" style="cursor:default;">' +
        '<div class="ad-main"><div class="ad-t">' + esc(m.surah || t("بدون سورة", "No surah")) + "</div>" +
        '<div class="ad-s">' + esc(sub || "—") + "</div></div>" +
        '<button class="btn-mini" type="button" onclick="removeMistake(' + i + ')">' + esc(t("حذف", "Remove")) + "</button></div>";
    }).join("");
  }

  h += '<div class="grid2" style="margin-top:10px;">' +
    '<input id="mSurah" class="input" placeholder="' + esc(t("السورة", "Surah")) + '" />' +
    '<input id="mAyah" class="input" placeholder="' + esc(t("الآية أو الموضع", "Ayah or place")) + '" />' +
    "</div>";
  h += '<div class="grid2" style="margin-top:10px;">' +
    '<select id="mType" class="input">' +
    '<option value="">' + esc(t("نوع الخطأ", "Mistake type")) + "</option>" +
    '<option value="حفظ">' + esc(t("حفظ", "Memorization")) + "</option>" +
    '<option value="تجويد">' + esc(t("تجويد", "Tajweed")) + "</option>" +
    '<option value="تشابه">' + esc(t("تشابه", "Similar verses")) + "</option>" +
    "</select>" +
    '<button class="btn btn-ghost" type="button" onclick="addMistake()">' + esc(t("إضافة خطأ", "Add mistake")) + "</button>" +
    "</div></div>";
  return h;
}

function addMistake() {
  if (!T.rec.studentId) return;
  const surahEl = el("mSurah");
  const ayahEl = el("mAyah");
  const typeEl = el("mType");
  const surah = surahEl ? surahEl.value.trim() : "";
  const ayah = ayahEl ? ayahEl.value.trim() : "";
  const type = typeEl ? typeEl.value : "";
  if (!surah && !ayah) {
    toast(t("اكتب السورة أو الموضع الأول.", "Type the surah or the place first."), "err");
    return;
  }
  T.recDetail.push({ surah: surah, ayah: ayah, type: type });
  const n = String(T.recDetail.length);
  if (!T.rec.errors || numOr0(T.rec.errors) < T.recDetail.length) T.rec.errors = n;
  renderTeacher();
}

function removeMistake(i) {
  T.recDetail.splice(i, 1);
  if (numOr0(T.rec.errors) > T.recDetail.length) T.rec.errors = String(T.recDetail.length);
  renderTeacher();
}

function recSet(field, value) {
  T.rec[field] = value;
}

function setRecStudent(id) {
  const c = circleOf(T.circleId);
  if (!c) { refuseCircle(); return; }
  const sid = String(id || "");
  if (!sid) {
    T.rec.studentId = "";
    T.mistakes = null;
    T.mistakesFor = "";
    T.mistakesErr = "";
    renderTeacher();
    return;
  }
  const ok = circleStudents(c.id).some(function (s) { return String(s.id) === sid; });
  if (!ok) {
    toast(t("الطالب ده مش في الحلقة دي.", "That student is not in this circle."), "err");
    renderTeacher();
    return;
  }
  if (T.rec.studentId !== sid) resetRecFields();
  T.rec.studentId = sid;
  T.mistakes = null;
  T.mistakesFor = "";
  T.mistakesErr = "";
  renderTeacher();
  loadMistakes(sid);
}

/** تفريغ خانات التسميع عند تغيير الطالب — عشان بيانات طالب ما تتسجّلش على طالب تاني */
function resetRecFields() {
  T.rec.surahName = "";
  T.rec.fromAyah = "";
  T.rec.toAyah = "";
  T.rec.near = "";
  T.rec.far = "";
  T.rec.errors = "";
  T.rec.grade = "";
  T.rec.note = "";
  T.recDetail = [];
}

function historyHtml(studentId) {
  const ids = myCircleIds();
  const list = T.recitations.filter(function (r) {
    return String(r.studentId) === String(studentId) &&
      (ids.indexOf(String(r.circleId)) !== -1 || !r.circleId);
  }).sort(function (a, b) {
    return String(b.date).localeCompare(String(a.date));
  }).slice(0, 6);

  if (!list.length) {
    return '<div class="empty">' + esc(t("مفيش جلسات تسميع مسجّلة للطالب ده في حلقاتك.", "No recitation sessions recorded for this student in your circles.")) + "</div>";
  }
  return '<div class="card">' + list.map(function (r) {
    const newPart = [r.surahName, (r.fromAyah || r.toAyah) ? (r.fromAyah || "؟") + "–" + (r.toAyah || "؟") : ""]
      .filter(Boolean).join(" · ");
    const bits = [];
    if (newPart) bits.push(t("جديد", "new") + ": " + newPart);
    if (r.revisionScope) bits.push(r.revisionScope);
    if (r.generalNotes) bits.push(r.generalNotes);
    const errs = Array.isArray(r.mistakes) ? r.mistakes.length : 0;
    return '<div style="padding:10px 0;border-bottom:1px solid var(--line);">' +
      '<div style="display:flex;align-items:center;gap:8px;justify-content:space-between;">' +
      '<div class="ad-t">' + esc(r.date || "—") + "</div>" +
      '<div style="display:flex;gap:6px;">' +
      (r.rating ? '<span class="pill gold">' + esc(String(r.rating)) + "/100</span>" : "") +
      (errs ? '<span class="pill ' + (errs > 0 ? "no" : "ok") + '">' + errs + " " + esc(t("خطأ", "mistakes")) + "</span>" : "") +
      "</div></div>" +
      '<div class="ad-s" style="white-space:normal;">' + esc(bits.join(" • ") || "—") + "</div>" +
      "</div>";
  }).join("") + "</div>";
}

function mistakesSummaryHtml() {
  if (T.mistakesErr) {
    return '<div class="card"><div class="empty">' + esc(T.mistakesErr) + "</div>" +
      '<button class="btn btn-ghost" type="button" onclick="retryMistakes()">' + esc(t("إعادة المحاولة", "Try again")) + "</button></div>";
  }
  if (T.mistakes === null) {
    return '<div class="skeleton"></div>';
  }
  const summary = mistakeSummary(T.mistakes);
  if (!T.mistakes.length) {
    return '<div class="empty">' + esc(t("مفيش أخطاء مسجّلة للطالب ده لسه.", "No mistakes recorded for this student yet.")) + "</div>";
  }

  let h = '<div class="card">';
  if (summary.rows.length) {
    h += '<div class="opt-grid">' + summary.rows.map(function (r) {
      return '<span class="pill ' + (r.n > 1 ? "no" : "") + '">' + esc(r.k) + " × " + r.n + "</span>";
    }).join("") + "</div>";
  } else {
    h += '<div class="hint">' + esc(t("مفيش أخطاء متكررة بسورة محددة.", "No recurring mistakes tied to a specific surah.")) + "</div>";
  }
  if (summary.unspecified) {
    h += '<div class="hint" style="margin-top:8px;">' + esc(t(
      summary.unspecified + " خطأ مسجّل من غير تحديد موضع.",
      summary.unspecified + " mistakes were logged without a place."
    )) + "</div>";
  }
  h += "</div>";

  const recent = T.mistakes.slice(0, 8);
  h += '<div class="card" style="margin-top:10px;"><div class="ad-list" style="border-top:0;">' + recent.map(function (m) {
    const sub = [m.ayah || m.word || "", m.type || ""].filter(Boolean).join(" • ");
    return '<div class="ad-row" style="cursor:default;">' +
      '<div class="ad-main"><div class="ad-t">' + esc(m.surah || m.surahName || t("بدون سورة", "No surah")) + "</div>" +
      '<div class="ad-s">' + esc(sub || "—") + "</div></div>" +
      '<span class="pill off">' + esc(String(m.date || "—")) + "</span></div>";
  }).join("") + "</div></div>";
  return h;
}

function mistakeSummary(list) {
  const bySurah = {};
  let unspecified = 0;
  (list || []).forEach(function (m) {
    const key = String((m && (m.surah || m.surahName)) || "").trim();
    if (!key) { unspecified++; return; }
    bySurah[key] = (bySurah[key] || 0) + 1;
  });
  const rows = Object.keys(bySurah).map(function (k) { return { k: k, n: bySurah[k] }; })
    .sort(function (a, b) { return b.n - a.n; });
  return { rows: rows, unspecified: unspecified };
}

async function loadMistakes(studentId) {
  if (!studentId) return;
  if (T.mistakesFor === String(studentId)) return;
  T.mistakesFor = String(studentId);
  T.mistakes = null;
  T.mistakesErr = "";
  if (T.view === "tasmee3") renderTeacher();
  try {
    const r = await api("getStudentMistakes", { studentId: String(studentId) });
    if (T.mistakesFor !== String(studentId)) return;
    T.mistakes = (r && r.mistakes) || [];
  } catch (e) {
    if (T.mistakesFor !== String(studentId)) return;
    T.mistakes = [];
    T.mistakesErr = e.message || t("تعذر تحميل الأخطاء.", "Could not load mistakes.");
  }
  if (T.view === "tasmee3") renderTeacher();
}

function retryMistakes() {
  const sid = T.rec.studentId;
  T.mistakesFor = "";
  T.mistakesErr = "";
  T.mistakes = null;
  loadMistakes(sid);
}

async function saveRecitation() {
  if (T.saving) return;
  if (!guardWritable()) return;
  const c = circleOf(T.circleId);
  if (!c) { refuseCircle(); return; }
  const sid = T.rec.studentId;
  if (!sid) {
    toast(t("اختار الطالب الأول.", "Pick the student first."), "err");
    return;
  }
  const student = circleStudents(c.id).filter(function (s) { return String(s.id) === sid; })[0];
  if (!student) {
    toast(t("الطالب ده مش في الحلقة دي.", "That student is not in this circle."), "err");
    return;
  }

  const date = String(T.rec.date || "").slice(0, 10) || todayISO();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    toast(t("تاريخ الجلسة غير صحيح.", "The session date is not valid."), "err");
    return;
  }

  const surahName = String(T.rec.surahName || "").trim();
  const near = String(T.rec.near || "").trim();
  const far = String(T.rec.far || "").trim();
  const note = String(T.rec.note || "").trim();
  const gradeRaw = String(T.rec.grade === "" || T.rec.grade === undefined ? "" : T.rec.grade).trim();
  const errors = numOr0(T.rec.errors);

  if (!surahName && !near && !far && !note && gradeRaw === "" && !T.recDetail.length) {
    toast(t("مفيش بيانات لتسجيلها. اكتب الجديد أو المراجعة أو الدرجة.", "Nothing to record yet. Add the new part, revision or a grade."), "err");
    return;
  }
  if (gradeRaw !== "" && (isNaN(Number(gradeRaw)) || Number(gradeRaw) < 0 || Number(gradeRaw) > 100)) {
    toast(t("الدرجة لازم تكون من 0 لـ 100.", "The grade must be between 0 and 100."), "err");
    return;
  }
  if (errors < 0 || errors > 100) {
    toast(t("عدد الأخطاء لازم يكون من 0 لـ 100.", "Mistakes must be between 0 and 100."), "err");
    return;
  }
  if (errors < T.recDetail.length) {
    toast(t("عدد الأخطاء أقل من صفوف التفاصيل. ظبّط العدد أو احذف صف.", "The mistake count is lower than the detail rows. Fix the count or remove a row."), "err");
    return;
  }

  const scopeBits = [];
  if (near) scopeBits.push("قريبة: " + near);
  if (far) scopeBits.push("بعيدة: " + far);

  const mistakes = T.recDetail.map(function (m) {
    return { surah: m.surah || "", ayah: m.ayah || "", type: m.type || "" };
  });
  for (let i = mistakes.length; i < errors; i++) {
    mistakes.push({ surah: "", ayah: "", type: "", unspecified: true });
  }

  const record = {
    studentId: sid,
    studentName: student.name || "",
    teacherId: meId(),
    circleId: String(c.id),
    date: date,
    surahName: surahName,
    surahNumber: 0,
    fromAyah: numOr0(T.rec.fromAyah),
    toAyah: numOr0(T.rec.toAyah),
    pagesCount: 0,
    memorizationScore: 0,
    tajweedScore: 0,
    revisionScope: scopeBits.join(" • "),
    revisionScore: 0,
    behaviorRating: "",
    rating: gradeRaw === "" ? 0 : Number(gradeRaw),
    generalNotes: note,
    mistakes: mistakes
  };

  /* نفس سبب الحضور: syncRecitations بيستبدل التبويب بالكامل، فبنبعت الجدول كله */
  const full = T.recitations.map(function (r) {
    return {
      id: r.id, studentId: r.studentId, studentName: r.studentName, teacherId: r.teacherId,
      circleId: r.circleId, date: r.date, surahNumber: r.surahNumber, surahName: r.surahName,
      fromAyah: r.fromAyah, toAyah: r.toAyah, pagesCount: r.pagesCount,
      memorizationScore: r.memorizationScore, tajweedScore: r.tajweedScore,
      revisionScope: r.revisionScope, revisionScore: r.revisionScore,
      behaviorRating: r.behaviorRating, rating: r.rating, generalNotes: r.generalNotes,
      mistakes: Array.isArray(r.mistakes) ? r.mistakes : []
    };
  });
  full.push(record);

  const payload = { recitations: full };
  if (gradeRaw !== "") {
    payload.newSession = { studentId: sid, surahName: surahName || "-", score: Number(gradeRaw) };
  }

  T.saving = "rec";
  renderTeacher();
  try {
    const res = await api("syncRecitations", payload);
    T.recitations = (res && res.recitations) || full;
    T.rec.surahName = "";
    T.rec.fromAyah = "";
    T.rec.toAyah = "";
    T.rec.near = "";
    T.rec.far = "";
    T.rec.errors = "";
    T.rec.grade = "";
    T.rec.note = "";
    T.recDetail = [];
    T.mistakesFor = "";
    T.mistakes = null;
    toast(t("تم حفظ التسميع.", "Recitation saved."));
    T.saving = "";
    renderTeacher();
    loadMistakes(sid);
  } catch (e) {
    toast(e.message || t("تعذر حفظ التسميع.", "Could not save the recitation."), "err");
    T.saving = "";
    renderTeacher();
  }
}

/* ── 5) حسابي ── */
function renderAccount(box) {
  const u = state.user || {};
  box.innerHTML = '<div class="ad-head"><h2>' + esc(t("حسابي", "Account")) + "</h2></div>" +
    '<div class="card">' +
    kv(t("الاسم", "Name"), u.name) +
    kv(t("الرقم المؤسسي", "Staff code"), u.student_code) +
    kv(t("البريد", "Email"), u.email) +
    "</div>" +
    '<button class="btn btn-danger" style="margin-top:14px;" type="button" onclick="pageLogout()">' + esc(t("تسجيل الخروج", "Sign out")) + "</button>";
}

/* ─────────────────────────── التنقّل بين الشاشات ─────────────────────────── */

function pickCircle(id) {
  const c = circleOf(id);
  if (!c) { refuseCircle(); return; }
  const cid = String(c.id);
  if (cid !== String(T.circleId)) {
    if (T.view === "attendance" && attDirty() && !window.confirm(t("فيه تغييرات حضور مش محفوظة. تتجاهلها؟", "You have unsaved attendance changes. Discard them?"))) {
      return;
    }
    T.circleId = cid;
    T.q = "";
    syncDraft(true);
  }
  renderTeacher();
}

function openCircle(id) {
  const c = circleOf(id);
  if (!c) { refuseCircle(); return; }
  T.circleId = String(c.id);
  T.q = "";
  teacherGo("circle");
}

function openAttendance(id) {
  const c = circleOf(id || T.circleId);
  if (!c) { refuseCircle(); return; }
  T.circleId = String(c.id);
  syncDraft(true);
  teacherGo("attendance");
}

function openTasmee3(circleId, studentId) {
  const c = circleOf(circleId || T.circleId);
  if (!c) { refuseCircle(); return; }
  T.circleId = String(c.id);
  if (studentId) {
    const ok = circleStudents(c.id).some(function (s) { return String(s.id) === String(studentId); });
    if (!ok) {
      toast(t("الطالب ده مش في الحلقة دي.", "That student is not in this circle."), "err");
      teacherGo("tasmee3");
      return;
    }
    T.rec.studentId = String(studentId);
    T.mistakes = null;
    T.mistakesFor = "";
    T.mistakesErr = "";
  }
  teacherGo("tasmee3");
  if (T.rec.studentId) loadMistakes(T.rec.studentId);
}

/* ─────────────────────────── اللغة ─────────────────────────── */

const LOGIN_I18N = {
  loginTitle: ["دخول المعلم", "Teacher sign-in"],
  loginId: ["الرقم المؤسسي أو البريد أو الهاتف", "Staff code, email or phone"],
  loginPass: ["كلمة المرور", "Password"],
  loginBtn: ["دخول", "Sign in"]
};

function applyLoginI18n() {
  document.querySelectorAll("[data-i18n]").forEach(function (node) {
    const pair = LOGIN_I18N[node.getAttribute("data-i18n")];
    if (pair) node.textContent = t(pair[0], pair[1]);
  });
}

function onLangChanged() {
  applyLoginI18n();
  buildNav();
  if (T.view) renderTeacher();
}

applyLoginI18n();
