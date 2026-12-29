/* ══════════════════ شاشة المتابعة (مشرف / متابع / مدير قسم) ══════════════════
   كل البيانات من bootstrap / getFollowUpData / getNotifications / syncFollowUp.
   مفيش أرقام من عندنا: أي حاجة مش في الشيت بتظهر كـ«—» أو حالة فاضية صريحة.
   النطاق (قسم / جنس) بيتحدد على السيرفر، والشاشة بتعرض اللي رجع بس. */

const ROLE_KEYS = [
  { k: "admin", ar: "المدير العام", en: "General manager" },
  { k: "section_manager", ar: "مدير قسم", en: "Section manager" },
  { k: "data_manager", ar: "مدير البيانات", en: "Data manager" },
  { k: "teacher", ar: "معلم", en: "Teacher" },
  { k: "tester", ar: "مختبر", en: "Examiner" },
  { k: "followup", ar: "متابع", en: "Follow-up" },
  { k: "supervisor", ar: "مشرف", en: "Supervisor" },
  { k: "applications_admin", ar: "مسؤول الطلبات", en: "Applications" },
  { k: "student", ar: "طالب", en: "Student" }
];

const SUP_ICONS = {
  ov: '<path d="M4 13h7V4H4zM13 20h7v-9h-7zM13 9h7V4h-7zM4 20h7v-5H4z"/>',
  late: '<path d="M12 3.4 21 20H3z"/><path d="M12 9.6v4.6"/><path d="M12 17.2v.4"/>',
  reports: '<path d="M7 4h10v16H7z"/><path d="M9.6 8.5h4.8"/><path d="M9.6 12h4.8"/><path d="M9.6 15.5h3"/>',
  follow: '<circle cx="9" cy="8.2" r="3.1"/><path d="M3.4 20c0-3 2.5-5 5.6-5s5.6 2 5.6 5"/><path d="M16.2 5.6a3 3 0 0 1 0 5.5"/><path d="M17.4 15.2c1.9.5 3.2 2 3.2 4.8"/>',
  notes: '<path d="M6 4.5h12v15H6z"/><path d="M9 9h6"/><path d="M9 12.5h6"/><path d="M9 16h3.5"/>',
  account: '<circle cx="12" cy="8" r="3.4"/><path d="M4.8 20c0-3.6 3.2-6 7.2-6s7.2 2.4 7.2 6"/>'
};

/* ------------------------------ اللغة ------------------------------ */
const SUP_STR = {
  appTitle: { ar: "المتابعة", en: "Follow-up" },
  ov: { ar: "نظرة عامة", en: "Overview" },
  late: { ar: "المتأخرون", en: "Falling behind" },
  reports: { ar: "تقارير المعلمين", en: "Teacher reports" },
  follow: { ar: "المتابعة", en: "Follow-up" },
  notes: { ar: "الإشعارات", en: "Notifications" },
  account: { ar: "حسابي", en: "Account" },
  refresh: { ar: "تحديث", en: "Refresh" },
  loading: { ar: "جاري تحميل البيانات…", en: "Loading data…" },
  noAccess: { ar: "هذا القسم لأدوار المتابعة والإشراف فقط.", en: "This screen is for follow-up and supervision roles only." },
  loadFail: { ar: "تعذر تحميل البيانات.", en: "Could not load data." },
  students: { ar: "الطلاب", en: "Students" },
  circles: { ar: "الحلقات", en: "Circles" },
  attendanceRate: { ar: "نسبة الحضور", en: "Attendance rate" },
  sessions: { ar: "جلسات تسميع", en: "Recitation sessions" },
  window: { ar: "المدة", en: "Period" },
  d30: { ar: "30 يوم", en: "30 days" },
  d60: { ar: "60 يوم", en: "60 days" },
  d90: { ar: "90 يوم", en: "90 days" },
  all: { ar: "الكل", en: "All" },
  circleRow: { ar: "الحلقة", en: "Circle" },
  teacher: { ar: "المعلم", en: "Teacher" },
  rate: { ar: "الحضور", en: "Attendance" },
  lastSession: { ar: "آخر تسميع", en: "Last session" },
  behind: { ar: "متأخرون", en: "Behind" },
  noCircles: { ar: "مفيش حلقات في نطاقك.", en: "No circles in your scope." },
  noStudents: { ar: "مفيش طلاب في نطاقك.", en: "No students in your scope." },
  noAttendance: { ar: "مفيش سجلات حضور في المدة دي.", en: "No attendance records in this period." },
  noRecitations: { ar: "مفيش جلسات تسميع في المدة دي.", en: "No recitation sessions in this period." },
  behindList: { ar: "أقرب 5 طلاب للمتابعة", en: "Top 5 students to follow up" },
  noBehind: { ar: "مفيش طالب متأخر بالقواعد الحالية.", en: "No student is behind by the current rules." },
  reasons: { ar: "السبب", en: "Reason" },
  reasonNone: { ar: "مفيش سبب مسجل", en: "No reason recorded" },
  weakAttendance: { ar: "حضور ضعيف", en: "Weak attendance" },
  stalled: { ar: "تسميع متوقف", en: "Stalled recitation" },
  lowScore: { ar: "درجات منخفضة", en: "Low scores" },
  noSessionsYet: { ar: "لسه مفيش تسميع", en: "No recitation yet" },
  daysAgo: { ar: "من {n} يوم", en: "{n} days ago" },
  dayUnit: { ar: "يوم", en: "d" },
  ayah: { ar: "آية", en: "Ayah" },
  mem: { ar: "حفظ", en: "Memorisation" },
  taj: { ar: "تجويد", en: "Tajweed" },
  name: { ar: "الاسم", en: "Name" },
  studentCodeLbl: { ar: "الرقم المؤسسي", en: "Institutional no." },
  emailLbl: { ar: "البريد", en: "Email" },
  logout: { ar: "تسجيل الخروج", en: "Sign out" },
  pagesInPeriod: { ar: "صفحات في المدة", en: "Pages in period" },
  today: { ar: "النهاردة", en: "Today" },
  period: { ar: "الدورية", en: "Cadence" },
  p15: { ar: "كل 15 يوم", en: "Every 15 days" },
  p30: { ar: "شهري", en: "Monthly" },
  p90: { ar: "كل 3 شهور", en: "Every 3 months" },
  p180: { ar: "كل 6 شهور", en: "Every 6 months" },
  dueTeachers: { ar: "معلمون عليهم تقرير مستحق", en: "Teachers with a report due" },
  dueStudents: { ar: "طالب مستحق", en: "students overdue" },
  reportsRule: {
    ar: "التقرير بيتحسب من آخر تسميع سجّله المعلم لطلابه: لو عدّت المدة من غير تسجيل، التقرير مستحق. المصدر تبويب Recitations.",
    en: "A report is counted from the last recitation the teacher recorded for their students: once the cadence passes with nothing recorded, the report is due. Source: the Recitations tab."
  },
  noTeachers: { ar: "مفيش معلمين مسندة لهم حلقات في نطاقك.", en: "No teachers are assigned to circles in your scope." },
  nothingDue: { ar: "مفيش تقارير مستحقة في الدورية دي.", en: "No reports are due on this cadence." },
  neverRecorded: { ar: "لم يسجّل أي تسميع", en: "No recitation recorded" },
  searchStudent: { ar: "ابحث بالاسم أو الرقم المؤسسي", en: "Search by name or code" },
  pickStudent: { ar: "اختار طالب من القائمة عشان تشوف ملف متابعته.", en: "Pick a student to open their follow-up file." },
  back: { ar: "→", en: "←" },
  attHistory: { ar: "سجل الحضور", en: "Attendance history" },
  recHistory: { ar: "سجل التسميع", en: "Recitation history" },
  mistakes: { ar: "الأخطاء", en: "Mistakes" },
  notesTitle: { ar: "ملاحظات المتابعة", en: "Follow-up notes" },
  addNote: { ar: "تسجيل ملاحظة متابعة", en: "Record a follow-up note" },
  category: { ar: "التصنيف", en: "Category" },
  catGeneral: { ar: "عام", en: "General" },
  catAttendance: { ar: "حضور", en: "Attendance" },
  catMemorization: { ar: "حفظ", en: "Memorisation" },
  catBehavior: { ar: "سلوك", en: "Behaviour" },
  catFamily: { ar: "تواصل مع الأسرة", en: "Family contact" },
  noteText: { ar: "الملاحظة", en: "Note" },
  save: { ar: "حفظ الملاحظة", en: "Save note" },
  saving: { ar: "جاري الحفظ…", en: "Saving…" },
  noteRequired: { ar: "اكتب نص الملاحظة الأول.", en: "Write the note first." },
  noteSaved: { ar: "تم تسجيل الملاحظة.", en: "Note saved." },
  noteForbidden: { ar: "دورك الحالي مالوش صلاحية تسجيل ملاحظات المتابعة (syncFollowUp).", en: "Your role cannot record follow-up notes (syncFollowUp)." },
  readOnly: { ar: "العرض فقط: دورك الحالي مش مسموح له بتسجيل الملاحظات.", en: "Read-only: your role is not allowed to record notes." },
  noNotes: { ar: "مفيش ملاحظات متابعة للطالب ده.", en: "No follow-up notes for this student." },
  noMistakes: { ar: "مفيش أخطاء مسجلة.", en: "No mistakes recorded." },
  open: { ar: "مفتوحة", en: "Open" },
  closed: { ar: "مغلقة", en: "Closed" },
  by: { ar: "بواسطة", en: "by" },
  noNotifs: { ar: "مفيش إشعارات ليك.", en: "No notifications for you." },
  unread: { ar: "غير مقروء", en: "Unread" },
  markRead: { ar: "تعليم كمقروء", en: "Mark read" },
  markAll: { ar: "تعليم الكل كمقروء", en: "Mark all read" },
  scopeNote: { ar: "النطاق اللي بتشوفه جاي من السيرفر حسب دورك وقسمك.", en: "The scope you see comes from the server, per your role and section." },
  noData: { ar: "مفيش بيانات في الشيت لسه.", en: "The sheet has no data yet." },
  blocked: { ar: "محظور", en: "Blocked" },
  code: { ar: "رقم", en: "No." },
  avgScore: { ar: "متوسط الدرجات", en: "Average score" },
  pages: { ar: "صفحات", en: "pages" },
  count: { ar: "العدد", en: "Count" },
  details: { ar: "التفاصيل", en: "Details" },
  student: { ar: "طالب", en: "Student" },
  of: { ar: "من", en: "of" },
  attend: { ar: "حضور", en: "Attended" }
};

function T(key, vars) {
  const row = SUP_STR[key];
  let s = row ? (isEN() ? row.en : row.ar) : key;
  if (vars) Object.keys(vars).forEach(function (k) { s = s.replace("{" + k + "}", vars[k]); });
  return s;
}

const ATT_LABELS = {
  present: { ar: "حاضر", en: "Present" },
  late: { ar: "متأخر", en: "Late" },
  absent_excused: { ar: "غائب بعذر", en: "Excused" },
  absent_unexcused: { ar: "غائب بدون عذر", en: "Absent" }
};
function attLabel(s) {
  const row = ATT_LABELS[String(s || "").toLowerCase()];
  return row ? (isEN() ? row.en : row.ar) : (s || "—");
}

/* ------------------------------ الأدوار والتنقّل ------------------------------ */
function supRoles() {
  const r = (state.user && state.user.roles) || [];
  return Array.isArray(r) ? r : String(r || "").split(",").map(function (x) { return x.trim(); }).filter(Boolean);
}
function supHas(k) { return supRoles().indexOf(k) !== -1; }
function canWriteNotes() { return supHas("supervisor") || supHas("followup"); }

function supNavItems() {
  const items = [
    { v: "ov", label: T("ov"), ico: SUP_ICONS.ov },
    { v: "late", label: T("late"), ico: SUP_ICONS.late },
    { v: "reports", label: T("reports"), ico: SUP_ICONS.reports },
    { v: "follow", label: T("follow"), ico: SUP_ICONS.follow },
    { v: "notes", label: T("notes"), ico: SUP_ICONS.notes },
    { v: "account", label: T("account"), ico: SUP_ICONS.account }
  ];
  return items;
}

function buildSupNav() {
  const box = el("bottomNav");
  if (!box) return;
  box.innerHTML = supNavItems().map(function (it) {
    return '<button class="nav-btn" data-nav="' + it.v + '" type="button" onclick="go(\'' + it.v + '\')">' +
      '<span class="nav-ico"><svg viewBox="0 0 24 24">' + it.ico + "</svg></span>" + it.label + "</button>";
  }).join("");
}

/** الرأس: نستخدم paintHeader من الهيكل المشترك، وبنعرّبه/ننجلزه هنا. */
function supPaintHeader() {
  paintHeader();
  if (!isEN()) return;
  const hi = el("greetHi");
  if (hi) {
    const h = new Date().getHours();
    hi.textContent = h < 12 ? "Good morning" : (h < 17 ? "Good afternoon" : "Good evening");
  }
  const meta = el("greetMeta");
  if (meta) {
    const labels = ROLE_KEYS.reduce(function (a, r) { a[r.k] = r.en; return a; }, {});
    const mine = supRoles().map(function (r) { return labels[r] || r; }).join(" • ");
    const code = (state.user && state.user.studentCode) ? " • No. " + state.user.studentCode : "";
    meta.textContent = mine + code;
  }
}

function onLangChanged() {
  buildSupNav();
  supPaintHeader();
  if (sup.loaded) supervisorRender(state.view);
}

/* ------------------------------ الحالة ------------------------------ */
const sup = {
  loaded: false, loading: false,
  data: null, notesList: [],
  win: 30, period: 15,
  selStudent: null, q: "",
  openTeacher: "", noteDraft: { category: "general", text: "" },
  saving: false
};

async function loadSupData(force) {
  if (sup.loading) return;
  if (sup.loaded && !force) return;
  sup.loading = true;
  try {
    const b = await api("bootstrap");
    sup.data = b || {};
    sup.loaded = true;
  } catch (e) {
    toast(e.message || T("loadFail"), "err");
  } finally {
    sup.loading = false;
  }
}

function supReload() {
  sup.loaded = false;
  loadSupData(true).then(function () { supervisorRender(state.view); });
}

/* ------------------------------ أدوات ------------------------------ */
function dOnly(v) { return String(v || "").slice(0, 10); }
function todayKey() { return todayISO(); }
function daysSince(dateStr) {
  const d = dOnly(dateStr);
  if (!d) return null;
  const a = new Date(d + "T00:00:00");
  const b = new Date(todayKey() + "T00:00:00");
  if (isNaN(a.getTime())) return null;
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}
function withinDays(dateStr, days) {
  const n = daysSince(dateStr);
  return n !== null && n <= days && n >= -1;
}
function pct(part, total) {
  if (!total) return null;
  return Math.round((part / total) * 100);
}
function avg(list) {
  const nums = (list || []).filter(function (x) { return typeof x === "number" && !isNaN(x); });
  if (!nums.length) return null;
  return Math.round(nums.reduce(function (a, b) { return a + b; }, 0) / nums.length);
}
function supStudents() {
  return (sup.data.users || []).filter(function (u) { return (u.roles || []).indexOf("student") !== -1; });
}
function supCircles() { return sup.data.circles || []; }
function circleById(id) {
  const key = String(id || "");
  return supCircles().filter(function (c) { return String(c.id) === key; })[0] || null;
}
function circleNames(ids) {
  const list = (ids || []).map(function (id) { const c = circleById(id); return c ? c.name : ""; }).filter(Boolean);
  return list.join(" • ");
}
function studentById(id) {
  const key = String(id || "");
  return supStudents().filter(function (u) { return String(u.id) === key; })[0] || null;
}
function circleOfStudent(st) {
  const ids = (st && st.enrolledCircleIds) || [];
  for (let i = 0; i < ids.length; i++) { const c = circleById(ids[i]); if (c) return c; }
  return null;
}
function attOf(studentId) {
  const key = String(studentId || "");
  return (sup.data.attendance || []).filter(function (a) { return String(a.studentId) === key; });
}
function recsOf(studentId) {
  const key = String(studentId || "");
  return (sup.data.recitations || []).filter(function (r) { return String(r.studentId) === key; })
    .sort(function (a, b) { return dOnly(a.date) < dOnly(b.date) ? 1 : -1; });
}
function notesOf(studentId) {
  const key = String(studentId || "");
  return (sup.data.followUpNotes || []).filter(function (n) { return String(n.studentId) === key; })
    .sort(function (a, b) { return String(a.createdAt) < String(b.createdAt) ? 1 : -1; });
}
function supNotifs() {
  const list = (sup.data.notifications || []).slice();
  list.sort(function (a, b) { return String(a.createdAt) < String(b.createdAt) ? 1 : -1; });
  return list;
}
function statCard(value, label) {
  return '<div class="stat"><div class="stat-v">' + esc(String(value)) + '</div><div class="stat-l">' + esc(label) + "</div></div>";
}
function emptyBox(msg) { return '<div class="empty">' + esc(msg) + "</div>"; }

/* ------------------------------ الحسابات ------------------------------ */

/** حضور طالب في نافذة أيام: عدّاد لكل حالة + نسبة. */
function attStats(rows, days) {
  const scoped = (rows || []).filter(function (a) { return withinDays(a.date, days); });
  const out = { total: scoped.length, present: 0, late: 0, excused: 0, absent: 0, rate: null, last: "" };
  scoped.forEach(function (a) {
    const s = String(a.status || "").toLowerCase();
    if (s === "late") out.late++;
    else if (s === "absent_excused") out.excused++;
    else if (s === "absent_unexcused") out.absent++;
    else if (s === "present") out.present++;
    if (!out.last || dOnly(a.date) > out.last) out.last = dOnly(a.date);
  });
  out.attended = out.present + out.late;
  out.rate = pct(out.attended, out.total);
  return out;
}

/** حضور حلقة: من سجلات الطلاب المسجلين فيها في النافذة. */
function circleStats(circle, days) {
  const cid = String(circle.id);
  const members = supStudents().filter(function (u) { return (u.enrolledCircleIds || []).indexOf(cid) !== -1; });
  const rows = (sup.data.attendance || []).filter(function (a) { return String(a.circleId) === cid; });
  const st = attStats(rows, days);
  const recs = (sup.data.recitations || []).filter(function (r) { return String(r.circleId) === cid && withinDays(r.date, days); });
  let lastRec = "";
  (sup.data.recitations || []).forEach(function (r) {
    if (String(r.circleId) !== cid) return;
    if (!lastRec || dOnly(r.date) > lastRec) lastRec = dOnly(r.date);
  });
  const pages = recs.reduce(function (a, r) { return a + (Number(r.pagesCount) || 0); }, 0);
  return { circle: circle, members: members, att: st, sessions: recs.length, pages: pages, lastRec: lastRec };
}

/** الطلاب المتأخرون: حضور ضعيف أو تسميع متوقف أو درجات منخفضة، مع السبب لو موجود. */
function behindStudents(days) {
  const out = [];
  supStudents().forEach(function (st) {
    const att = attStats(attOf(st.id), days);
    const recs = recsOf(st.id);
    const inWin = recs.filter(function (r) { return withinDays(r.date, days); });
    const lastRec = recs.length ? dOnly(recs[0].date) : "";
    const gap = lastRec ? daysSince(lastRec) : null;
    const avgScore = avg(inWin.map(function (r) { return Number(r.memorizationScore) || null; }).filter(function (x) { return x !== null; }));

    const flags = [];
    if (att.total >= 3 && att.rate !== null && att.rate < 70) flags.push({ k: "att", text: T("weakAttendance") + " " + att.rate + "%" });
    if (!lastRec) flags.push({ k: "rec", text: T("noSessionsYet") });
    else if (gap !== null && gap >= 14) flags.push({ k: "rec", text: T("stalled") + " — " + T("daysAgo", { n: gap }) });
    if (avgScore !== null && avgScore < 60) flags.push({ k: "score", text: T("lowScore") + " " + avgScore });

    if (!flags.length) return;

    const notes = notesOf(st.id);
    const openNote = notes.filter(function (n) { return String(n.status || "open") !== "closed"; })[0];
    let reason = "";
    if (openNote && openNote.note) reason = openNote.note;
    else {
      const attRows = attOf(st.id).filter(function (a) { return String(a.note || "").trim(); })
        .sort(function (a, b) { return dOnly(a.date) < dOnly(b.date) ? 1 : -1; });
      if (attRows.length) reason = attRows[0].note;
    }

    out.push({
      student: st, circle: circleOfStudent(st), att: att, gap: gap, lastRec: lastRec,
      avgScore: avgScore, flags: flags, reason: reason,
      weight: flags.length * 10 + (att.rate !== null ? (100 - att.rate) / 10 : 0) + (gap === null ? 15 : Math.min(gap, 60) / 10)
    });
  });
  out.sort(function (a, b) { return b.weight - a.weight; });
  return out;
}

/** معلمو الحلقات في النطاق: من teacherCircleIds + teacher_id في الحلقات. */
function supTeachers() {
  const map = {};
  supCircles().forEach(function (c) {
    const tid = String(c.teacherId || "");
    if (!tid) return;
    if (!map[tid]) map[tid] = { id: tid, name: c.teacherName || "", circles: [] };
    map[tid].circles.push(c);
    if (!map[tid].name && c.teacherName) map[tid].name = c.teacherName;
  });
  (sup.data.users || []).forEach(function (u) {
    if ((u.roles || []).indexOf("teacher") === -1) return;
    const mine = (u.teacherCircleIds || []).map(function (id) { return circleById(id); }).filter(Boolean);
    if (!mine.length) return;
    const key = String(u.id);
    if (!map[key]) map[key] = { id: key, name: u.name, circles: [] };
    mine.forEach(function (c) { if (map[key].circles.indexOf(c) === -1) map[key].circles.push(c); });
  });
  return Object.keys(map).map(function (k) {
    const t = map[k];
    if (!t.name) { const u = studentById(t.id); t.name = u ? u.name : t.id; }
    return t;
  }).sort(function (a, b) { return String(a.name) < String(b.name) ? -1 : 1; });
}

/** تقرير المعلم: آخر تسميع سجّله، والطلاب اللي عدّت عليهم الدورية من غير تسميع منه. */
function teacherReport(t, periodDays) {
  const recs = (sup.data.recitations || []).filter(function (r) { return String(r.teacherId) === String(t.id); });
  let last = "";
  recs.forEach(function (r) { if (!last || dOnly(r.date) > last) last = dOnly(r.date); });
  const gap = last ? daysSince(last) : null;

  const seen = {};
  t.circles.forEach(function (c) {
    supStudents().forEach(function (st) {
      if ((st.enrolledCircleIds || []).indexOf(String(c.id)) === -1) return;
      seen[String(st.id)] = st;
    });
  });
  const overdue = [];
  Object.keys(seen).forEach(function (sid) {
    const st = seen[sid];
    const mine = recs.filter(function (r) { return String(r.studentId) === sid; });
    let sLast = "";
    mine.forEach(function (r) { if (!sLast || dOnly(r.date) > sLast) sLast = dOnly(r.date); });
    const sGap = sLast ? daysSince(sLast) : null;
    if (!sLast || (sGap !== null && sGap >= periodDays)) overdue.push({ student: st, last: sLast, gap: sGap });
  });
  overdue.sort(function (a, b) { return (b.gap === null ? 9999 : b.gap) - (a.gap === null ? 9999 : a.gap); });
  return { teacher: t, last: last, gap: gap, students: Object.keys(seen).length, overdue: overdue, due: overdue.length > 0 };
}

/* ------------------------------ العرض ------------------------------ */
const SUP_VIEWS = ["ov", "late", "reports", "follow", "notes", "account"];

function supervisorRender(view) {
  const target = SUP_VIEWS.indexOf(view) === -1 ? "ov" : view;
  SUP_VIEWS.forEach(function (v) {
    const sec = el("view-" + v);
    if (sec) sec.classList.toggle("hidden", v !== target);
  });
  if (target === "account") return supAccountView(el("view-account"));
  if (!supRoles().some(function (r) { return ["supervisor", "followup", "section_manager"].indexOf(r) !== -1; })) {
    const box = el("view-" + target);
    if (box) box.innerHTML = emptyBox(T("noAccess"));
    return;
  }
  if (!sup.loaded) {
    const box = el("view-" + target);
    if (box) {
      box.innerHTML = '<div class="empty">' + esc(T("loading")) + "</div>" +
        '<div class="skeleton"></div><div class="skeleton"></div>';
      loadSupData().then(function () { supervisorRender(target); });
    }
    return;
  }
  const box = el("view-" + target);
  if (!box) return;
  if (target === "ov") return supOverview(box);
  if (target === "late") return supLate(box);
  if (target === "reports") return supReports(box);
  if (target === "follow") return supFollow(box);
  if (target === "notes") return supNotes(box);
}

/* ------------------------------ ١) نظرة عامة ------------------------------ */
function supOverview(box) {
  const days = sup.win;
  const students = supStudents();
  const circles = supCircles();
  const allAtt = attStats(sup.data.attendance || [], days);
  const allRecs = (sup.data.recitations || []).filter(function (r) { return withinDays(r.date, days); });
  const behind = behindStudents(days);

  let h = '<div class="ad-head"><h2>' + esc(T("ov")) + '</h2>' +
    '<button class="btn-mini" type="button" onclick="supReload()">' + esc(T("refresh")) + "</button></div>";
  h += '<div class="seg">' +
    [30, 60, 90].map(function (d) {
      const label = d === 30 ? T("d30") : (d === 60 ? T("d60") : T("d90"));
      return '<button type="button" class="' + (days === d ? "on" : "") + '" onclick="supSetWin(' + d + ')">' + esc(label) + "</button>";
    }).join("") + "</div>";

  h += '<div class="stats">' +
    statCard(students.length, T("students")) +
    statCard(circles.length, T("circles")) +
    statCard(allAtt.rate === null ? "—" : allAtt.rate + "%", T("attendanceRate")) +
    statCard(allRecs.length, T("sessions")) +
    "</div>";

  h += '<p class="prog-note">' + esc(T("scopeNote")) + "</p>";

  h += '<div class="section-title"><h2>' + esc(T("circles")) + "</h2></div>";
  if (!circles.length) {
    h += emptyBox(T("noCircles"));
  } else {
    const rows = circles.map(function (c) { return circleStats(c, days); })
      .sort(function (a, b) { return (a.att.rate === null ? 101 : a.att.rate) - (b.att.rate === null ? 101 : b.att.rate); });
    h += '<div class="ad-list">' + rows.map(function (r) {
      const rateTxt = r.att.rate === null ? "—" : r.att.rate + "%";
      const rateCls = r.att.rate === null ? "new" : (r.att.rate >= 80 ? "ok" : (r.att.rate >= 60 ? "new" : "no"));
      return '<div class="ad-row" onclick="supOpenCircle(\'' + esc(String(r.circle.id)) + '\')">' +
        '<div class="ad-main"><div class="ad-t">' + esc(r.circle.name || "—") + '</div>' +
        '<div class="ad-s">' + esc(r.circle.teacherName || (r.circle.type || "")) +
        " • " + esc(T("students")) + ": " + r.members.length +
        " • " + esc(T("sessions")) + ": " + r.sessions +
        (r.pages ? " • " + r.pages + " " + esc(T("pages")) : "") +
        " • " + esc(T("lastSession")) + ": " + esc(r.lastRec || "—") + '</div></div>' +
        '<span class="pill ' + rateCls + '">' + esc(rateTxt) + "</span></div>";
    }).join("") + "</div>";
  }

  h += '<div class="section-title"><h2>' + esc(T("behindList")) + "</h2></div>";
  if (!behind.length) {
    h += emptyBox(T("noBehind"));
  } else {
    h += '<div class="ad-list">' + behind.slice(0, 5).map(function (b) {
      return '<div class="ad-row" onclick="supOpenStudent(\'' + esc(String(b.student.id)) + '\')">' +
        '<div class="ad-main"><div class="ad-t">' + esc(b.student.name || "—") + '</div>' +
        '<div class="ad-s">' + esc((b.circle && b.circle.name) || "") +
        (b.reason ? " • " + esc(b.reason) : "") + '</div></div>' +
        '<span class="pill no">' + esc(b.flags[0].text) + "</span></div>";
    }).join("") + "</div>";
  }
  box.innerHTML = h;
}

function supSetWin(d) { sup.win = d; supervisorRender(state.view || "ov"); }
function supOpenCircle(id) {
  sup.q = "";
  sup.selStudent = null;
  sup.circleFilter = String(id);
  go("follow");
}
function supOpenStudent(id) {
  sup.selStudent = String(id);
  sup.noteDraft = { category: "general", text: "" };
  go("follow");
}

/* ------------------------------ ٢) المتأخرون ------------------------------ */
function supLate(box) {
  const days = sup.win;
  const behind = behindStudents(days);
  let h = '<div class="ad-head"><h2>' + esc(T("late")) + '</h2>' +
    '<button class="btn-mini" type="button" onclick="supReload()">' + esc(T("refresh")) + "</button></div>";
  h += '<div class="seg">' +
    [30, 60, 90].map(function (d) {
      const label = d === 30 ? T("d30") : (d === 60 ? T("d60") : T("d90"));
      return '<button type="button" class="' + (days === d ? "on" : "") + '" onclick="supSetWin(' + d + ')">' + esc(label) + "</button>";
    }).join("") + "</div>";

  if (!supStudents().length) {
    box.innerHTML = h + emptyBox(T("noStudents"));
    return;
  }
  if (!behind.length) {
    box.innerHTML = h + emptyBox(T("noBehind"));
    return;
  }
  h += '<div class="ad-list">' + behind.map(function (b) {
    const chips = b.flags.map(function (f) {
      return '<span class="pill ' + (f.k === "att" ? "no" : (f.k === "score" ? "new" : "no")) + '">' + esc(f.text) + "</span>";
    }).join(" ");
    return '<div class="ad-row" onclick="supOpenStudent(\'' + esc(String(b.student.id)) + '\')">' +
      '<div class="ad-main">' +
      '<div class="ad-t">' + esc(b.student.name || "—") +
      (b.student.studentCode ? ' <span class="muted tiny">' + esc(b.student.studentCode) + "</span>" : "") + "</div>" +
      '<div class="ad-s">' + esc((b.circle && b.circle.name) || "") + " • " + esc(T("reasons")) + ": " +
      esc(b.reason || T("reasonNone")) + "</div>" +
      '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;">' + chips + "</div>" +
      "</div></div>";
  }).join("") + "</div>";
  box.innerHTML = h;
}

/* ------------------------- ٣) تقارير المعلمين المستحقة ------------------------- */
function supReports(box) {
  const period = sup.period;
  const teachers = supTeachers().map(function (t) { return teacherReport(t, period); });
  const due = teachers.filter(function (r) { return r.due; });
  due.sort(function (a, b) {
    const ax = a.overdue.length ? a.overdue[0].gap : 0;
    const bx = b.overdue.length ? b.overdue[0].gap : 0;
    return (bx === null ? 9999 : bx) - (ax === null ? 9999 : ax);
  });

  let h = '<div class="ad-head"><h2>' + esc(T("reports")) + '</h2>' +
    '<button class="btn-mini" type="button" onclick="supReload()">' + esc(T("refresh")) + "</button></div>";
  h += '<div class="tabs">' +
    [15, 30, 90, 180].map(function (p) {
      const label = p === 15 ? T("p15") : (p === 30 ? T("p30") : (p === 90 ? T("p90") : T("p180")));
      return '<button type="button" class="tab ' + (period === p ? "on" : "") + '" onclick="supSetPeriod(' + p + ')">' + esc(label) + "</button>";
    }).join("") + "</div>";
  h += '<p class="prog-note">' + esc(T("reportsRule")) + "</p>";

  if (!teachers.length) {
    box.innerHTML = h + emptyBox(T("noTeachers"));
    return;
  }
  h += '<div class="total-bar"><span class="t">' + esc(T("dueTeachers")) + '</span><span class="v">' +
    due.length + " " + esc(T("of")) + " " + teachers.length + "</span></div>";

  if (!due.length) {
    box.innerHTML = h + emptyBox(T("nothingDue"));
    return;
  }

  h += '<div class="ad-list">' + due.map(function (r) {
    const open = sup.openTeacher === String(r.teacher.id);
    const lastTxt = r.last ? r.last + " (" + T("daysAgo", { n: r.gap }) + ")" : T("neverRecorded");
    return '<div class="ad-row" onclick="supToggleTeacher(\'' + esc(String(r.teacher.id)) + '\')">' +
      '<div class="ad-main"><div class="ad-t">' + esc(r.teacher.name || "—") + '</div>' +
      '<div class="ad-s">' + esc(r.teacher.circles.map(function (c) { return c.name; }).join(" • ")) +
      " • " + esc(T("lastSession")) + ": " + esc(lastTxt) + "</div></div>" +
      '<span class="pill no">' + r.overdue.length + " " + esc(T("dueStudents")) + "</span></div>" +
      (open ? '<div class="card" style="margin:10px 0 18px;">' +
        '<div class="q-title">' + esc(T("dueStudents")) + " (" + r.overdue.length + ")</div>" +
        (r.overdue.length ? '<div class="ad-list">' + r.overdue.map(function (o) {
          return '<div class="ad-row" onclick="event.stopPropagation();supOpenStudent(\'' + esc(String(o.student.id)) + '\')">' +
            '<div class="ad-main"><div class="ad-t">' + esc(o.student.name || "—") + '</div>' +
            '<div class="ad-s">' + esc(circleNames(o.student.enrolledCircleIds)) + " • " +
            esc(o.last ? T("lastSession") + ": " + o.last + " (" + T("daysAgo", { n: o.gap }) + ")" : T("neverRecorded")) +
            '</div></div><span class="pill new">' + esc(o.gap === null ? "—" : o.gap + " " + T("dayUnit")) + "</span></div>";
        }).join("") + "</div>" : emptyBox(T("nothingDue"))) +
        "</div>" : "");
  }).join("") + "</div>";
  box.innerHTML = h;
}

function supSetPeriod(p) { sup.period = p; sup.openTeacher = ""; supervisorRender("reports"); }
function supToggleTeacher(id) { sup.openTeacher = sup.openTeacher === id ? "" : String(id); supervisorRender("reports"); }

/* ------------------------------ ٤) المتابعة ------------------------------ */
function supFollow(box) {
  if (sup.selStudent) return supStudentFile(box);

  const q = String(sup.q || "").trim().toLowerCase();
  let list = supStudents();
  if (sup.circleFilter) {
    list = list.filter(function (u) { return (u.enrolledCircleIds || []).indexOf(String(sup.circleFilter)) !== -1; });
  }
  if (q) {
    list = list.filter(function (u) {
      return (String(u.name || "") + " " + String(u.studentCode || "") + " " + String(u.email || "")).toLowerCase().indexOf(q) !== -1;
    });
  }

  let h = '<div class="ad-head"><h2>' + esc(T("follow")) + '</h2>' +
    '<button class="btn-mini" type="button" onclick="supReload()">' + esc(T("refresh")) + "</button></div>";
  if (sup.circleFilter) {
    const c = circleById(sup.circleFilter);
    h += '<div class="total-bar"><span class="t">' + esc(c ? c.name : "") + '</span>' +
      '<button class="btn-mini" type="button" onclick="supClearCircle()">' + esc(T("all")) + "</button></div>";
  }
  h += '<input class="input" style="margin-bottom:14px;" placeholder="' + esc(T("searchStudent")) + '" value="' + esc(sup.q) + '" oninput="supSearch(this.value)" />';

  if (!supStudents().length) {
    box.innerHTML = h + emptyBox(T("noStudents"));
    return;
  }
  if (!list.length) {
    box.innerHTML = h + emptyBox(T("pickStudent"));
    return;
  }
  h += '<div class="ad-list">' + list.slice(0, 60).map(function (u) {
    const att = attStats(attOf(u.id), sup.win);
    const recs = recsOf(u.id);
    const last = recs.length ? dOnly(recs[0].date) : "";
    return '<div class="ad-row" onclick="supOpenStudent(\'' + esc(String(u.id)) + '\')">' +
      '<div class="ad-main"><div class="ad-t">' + esc(u.name || "—") +
      (u.studentCode ? ' <span class="muted tiny">' + esc(u.studentCode) + "</span>" : "") + "</div>" +
      '<div class="ad-s">' + esc(circleNames(u.enrolledCircleIds) || "—") +
      " • " + esc(T("lastSession")) + ": " + esc(last || "—") + "</div></div>" +
      '<span class="pill ' + (att.rate === null ? "new" : (att.rate >= 80 ? "ok" : (att.rate >= 60 ? "new" : "no"))) + '">' +
      esc(att.rate === null ? "—" : att.rate + "%") + "</span></div>";
  }).join("") + "</div>";
  box.innerHTML = h;
}

function supSearch(v) { sup.q = v; supervisorRender("follow"); }
function supClearCircle() { sup.circleFilter = ""; supervisorRender("follow"); }
function supBackToList() { sup.selStudent = null; supervisorRender("follow"); }

function supStudentFile(box) {
  const st = studentById(sup.selStudent);
  if (!st) { sup.selStudent = null; return supFollow(box); }
  const circle = circleOfStudent(st);
  const att = attStats(attOf(st.id), 3650);
  const attRows = attOf(st.id).sort(function (a, b) { return dOnly(a.date) < dOnly(b.date) ? 1 : -1; });
  const recs = recsOf(st.id);
  const notes = notesOf(st.id);
  const mistakes = [];
  recs.forEach(function (r) {
    (r.mistakes || []).forEach(function (m) {
      mistakes.push({ m: m, date: dOnly(m.date || r.date), teacher: m.teacherName || "", surah: m.surahName || m.surah || r.surahName || "" });
    });
  });

  let h = '<div class="ad-head"><button class="back-mini" type="button" onclick="supBackToList()">' + esc(T("back")) + "</button>" +
    '<h2>' + esc(st.name || "—") + "</h2></div>";

  h += '<div class="card">' +
    '<div class="kv"><span>' + esc(T("code")) + "</span><b>" + esc(st.studentCode || "—") + "</b></div>" +
    '<div class="kv"><span>' + esc(T("circles")) + "</span><b>" + esc(circleNames(st.enrolledCircleIds) || "—") + "</b></div>" +
    '<div class="kv"><span>' + esc(T("teacher")) + "</span><b>" + esc((circle && circle.teacherName) || "—") + "</b></div>" +
    '<div class="kv"><span>' + esc(T("attendanceRate")) + "</span><b>" + esc(att.rate === null ? "—" : att.rate + "% (" + att.attended + "/" + att.total + ")") + "</b></div>" +
    '<div class="kv"><span>' + esc(T("sessions")) + "</span><b>" + recs.length + "</b></div>" +
    '<div class="kv"><span>' + esc(T("avgScore")) + "</span><b>" +
      esc(avg(recs.map(function (r) { return Number(r.memorizationScore) || null; }).filter(function (x) { return x !== null; })) || "—") + "</b></div>" +
    "</div>";

  /* الملاحظات */
  h += '<div class="section-title"><h2>' + esc(T("notesTitle")) + "</h2></div>";
  if (!notes.length) {
    h += emptyBox(T("noNotes"));
  } else {
    h += '<div class="card">' + notes.slice(0, 8).map(function (n) {
      const closed = String(n.status || "open") === "closed";
      return '<div style="padding:9px 0;border-bottom:1px solid var(--line);">' +
        '<div style="display:flex;gap:8px;align-items:center;justify-content:space-between;">' +
        '<span class="pill ' + (closed ? "ok" : "new") + '">' + esc(closed ? T("closed") : T("open")) + "</span>" +
        '<span class="muted tiny">' + esc(dOnly(n.createdAt)) + " • " + esc(n.authorName || "") + "</span></div>" +
        '<div style="font-size:13px;margin-top:6px;">' + esc(n.note || "") + "</div></div>";
    }).join("") + "</div>";
  }

  /* تسجيل ملاحظة */
  if (canWriteNotes()) {
    h += '<div class="card" style="margin-top:14px;"><div class="q-title">' + esc(T("addNote")) + "</div>" +
      '<div class="field" style="margin-top:10px;"><label>' + esc(T("category")) + "</label>" +
      '<div class="opt-grid">' +
      [["general", T("catGeneral")], ["attendance", T("catAttendance")], ["memorization", T("catMemorization")],
       ["behavior", T("catBehavior")], ["family", T("catFamily")]].map(function (c) {
        return '<button type="button" class="opt ' + (sup.noteDraft.category === c[0] ? "on" : "") +
          '" onclick="supSetCat(\'' + c[0] + '\')">' + esc(c[1]) + "</button>";
      }).join("") + "</div></div>" +
      '<div class="field"><label for="supNoteText">' + esc(T("noteText")) + "</label>" +
      '<textarea id="supNoteText" class="input" rows="4" oninput="sup.noteDraft.text=this.value">' + esc(sup.noteDraft.text) + "</textarea></div>" +
      '<button class="btn" type="button" id="supNoteBtn" onclick="supSaveNote()">' + esc(T("save")) + "</button>" +
      "</div>";
  } else {
    h += '<p class="prog-note">' + esc(T("readOnly")) + "</p>";
  }

  /* الحضور */
  h += '<div class="section-title"><h2>' + esc(T("attHistory")) + "</h2></div>";
  if (!attRows.length) {
    h += emptyBox(T("noAttendance"));
  } else {
    h += '<div class="card">' + attRows.slice(0, 12).map(function (a) {
      return '<div class="kv"><span>' + esc(dOnly(a.date)) + "</span><b>" + esc(attLabel(a.status)) +
        (a.note ? ' <span class="muted tiny">— ' + esc(a.note) + "</span>" : "") + "</b></div>";
    }).join("") + "</div>";
  }

  /* التسميع */
  h += '<div class="section-title"><h2>' + esc(T("recHistory")) + "</h2></div>";
  if (!recs.length) {
    h += emptyBox(T("noRecitations"));
  } else {
    h += '<div class="card">' + recs.slice(0, 12).map(function (r) {
      const bits = [];
      if (r.surahName) bits.push(r.surahName + (r.fromAyah ? " " + r.fromAyah + "-" + (r.toAyah || "") : ""));
      if (r.pagesCount) bits.push(r.pagesCount + " " + T("pages"));
      if (r.memorizationScore) bits.push(T("mem") + " " + r.memorizationScore);
      if (r.tajweedScore) bits.push(T("taj") + " " + r.tajweedScore);
      return '<div class="kv"><span>' + esc(dOnly(r.date)) + "</span><b>" + esc(bits.join(" • ") || "—") + "</b></div>";
    }).join("") + "</div>";
  }

  /* الأخطاء */
  h += '<div class="section-title"><h2>' + esc(T("mistakes")) + " (" + mistakes.length + ")</h2></div>";
  if (!mistakes.length) {
    h += emptyBox(T("noMistakes"));
  } else {
    h += '<div class="card">' + mistakes.slice(0, 15).map(function (x) {
      const m = x.m || {};
      const label = [m.surahName || m.surah || "", m.ayah ? T("ayah") + " " + m.ayah : "", m.word || "", m.type || m.kind || m.note || ""]
        .filter(Boolean).join(" • ");
      return '<div class="kv"><span>' + esc(x.date) + "</span><b>" + esc(label || "—") +
        (x.teacher ? ' <span class="muted tiny">— ' + esc(x.teacher) + "</span>" : "") + "</b></div>";
    }).join("") + "</div>";
  }

  box.innerHTML = h;
}

function supSetCat(c) { sup.noteDraft.category = c; supervisorRender("follow"); }

async function supSaveNote() {
  const text = String(sup.noteDraft.text || "").trim();
  if (!text) { toast(T("noteRequired"), "err"); return; }
  const st = studentById(sup.selStudent);
  if (!st) return;
  const circle = circleOfStudent(st);
  const btn = el("supNoteBtn");
  if (sup.saving) return;
  sup.saving = true;
  if (btn) { btn.disabled = true; btn.textContent = T("saving"); }
  try {
    const existing = (sup.data.followUpNotes || []).map(function (n) {
      return {
        id: n.id, student_id: n.studentId, student_name: n.studentName, gender: n.gender,
        circle_id: n.circleId, circle_name: n.circleName, author_id: n.authorId, author_name: n.authorName,
        category: n.category, status: n.status, note: n.note, created_at: n.createdAt
      };
    });
    const fresh = {
      student_id: st.id,
      student_name: st.name,
      gender: st.gender || "male",
      circle_id: circle ? circle.id : "",
      circle_name: circle ? circle.name : "",
      author_id: (state.user && state.user.id) || "",
      author_name: (state.user && state.user.name) || "",
      category: sup.noteDraft.category || "general",
      status: "open",
      note: text
    };
    await api("syncFollowUp", { followUpNotes: existing.concat([fresh]) });
    sup.noteDraft = { category: "general", text: "" };
    sup.loaded = false;
    await loadSupData(true);
    supervisorRender("follow");
    toast(T("noteSaved"));
  } catch (e) {
    const msg = e && e.code === "FORBIDDEN" ? T("noteForbidden") : (e.message || T("loadFail"));
    toast(msg, "err");
    if (btn) { btn.disabled = false; btn.textContent = T("save"); }
  } finally {
    sup.saving = false;
  }
}

/* ------------------------------ ٥) الإشعارات ------------------------------ */
function supNotes(box) {
  const list = supNotifs();
  const unread = list.filter(function (n) { return !n.read; });
  let h = '<div class="ad-head"><h2>' + esc(T("notes")) + '</h2>' +
    (unread.length ? '<button class="btn-mini" type="button" onclick="supMarkAll()">' + esc(T("markAll")) + "</button>" : "") +
    "</div>";
  if (!list.length) {
    box.innerHTML = h + emptyBox(T("noNotifs"));
    return;
  }
  h += '<div class="ad-list">' + list.slice(0, 40).map(function (n) {
    return '<div class="ad-row" style="cursor:default;">' +
      '<div class="ad-main"><div class="ad-t">' + esc(n.title || "—") +
      (n.read ? "" : ' <span class="pill new">' + esc(T("unread")) + "</span>") + "</div>" +
      '<div class="ad-s" style="white-space:normal;">' + esc(n.message || "") + "</div>" +
      '<div class="ad-s">' + esc(dOnly(n.createdAt)) + (n.type ? " • " + esc(n.type) : "") + "</div></div>" +
      (n.read ? "" : '<button class="btn-mini" type="button" onclick="supMarkRead(\'' + esc(String(n.id)) + '\')">' + esc(T("markRead")) + "</button>") +
      "</div>";
  }).join("") + "</div>";
  box.innerHTML = h;
}

async function supMarkRead(id) {
  try {
    await api("markNotificationRead", { id: id });
    const row = (sup.data.notifications || []).filter(function (n) { return String(n.id) === String(id); })[0];
    if (row) row.read = true;
    supervisorRender("notes");
  } catch (e) { toast(e.message || T("loadFail"), "err"); }
}

async function supMarkAll() {
  try {
    await api("markAllNotificationsRead", {});
    (sup.data.notifications || []).forEach(function (n) { n.read = true; });
    supervisorRender("notes");
  } catch (e) { toast(e.message || T("loadFail"), "err"); }
}

/* ------------------------------ حسابي ------------------------------ */
function supAccountView(box) {
  if (!box) return;
  const u = state.user || {};
  box.innerHTML = '<div class="ad-head"><h2>' + esc(T("account")) + "</h2></div>" +
    '<div class="card">' +
    '<div class="kv"><span>' + esc(T("name")) + "</span><b>" + esc(u.name || "—") + "</b></div>" +
    '<div class="kv"><span>' + esc(T("studentCodeLbl")) + "</span><b>" + esc(u.studentCode || "—") + "</b></div>" +
    '<div class="kv"><span>' + esc(T("emailLbl")) + "</span><b>" + esc(u.email || "—") + "</b></div>" +
    "</div>" +
    '<button class="btn btn-danger" style="margin-top:14px;" onclick="pageLogout()">' + esc(T("logout")) + "</button>";
}
