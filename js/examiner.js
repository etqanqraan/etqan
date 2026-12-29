/* ══════════════════════════════════════════════════════════════════════
   إتقان — لجنة الاختبارات (examiner)
   شاشة المختبر: قائمة المطلوب اختبارهم، اختبار الجزء، اختبار المرحلة،
   اختبارات التلاوة والتجويد، وسجل النتائج.
   كل النداءات من js/api.js، وكل الأنماط من css/app.css.
   ══════════════════════════════════════════════════════════════════════ */

const ROLE_AR = {
  admin: "المدير العام", section_manager: "مدير قسم", data_manager: "مدير البيانات",
  teacher: "معلم", tester: "مختبر", followup: "متابع", supervisor: "مشرف",
  applications_admin: "مسؤول الطلبات", student: "طالب"
};
const ROLE_EN = {
  admin: "Admin", section_manager: "Section manager", data_manager: "Data manager",
  teacher: "Teacher", tester: "Examiner", followup: "Follow-up", supervisor: "Supervisor",
  applications_admin: "Applications admin", student: "Student"
};

/* ui.js بيقرأ اسم الدور من الحقل ar، فبنبدّله حسب اللغة */
const ROLE_KEYS = Object.keys(ROLE_AR).map(function (k) { return { k: k, ar: ROLE_AR[k] }; });

function syncRoleLabels() {
  ROLE_KEYS.forEach(function (r) {
    const label = LANG === "en" ? ROLE_EN[r.k] : ROLE_AR[r.k];
    if (label) r.ar = label;
  });
}

/* ------------------------------ اللغة ------------------------------ */

const TXT = {
  ar: {
    navStaff: "لوحتي",
    navAccount: "حسابي",
    gateTitle: "دخول لجنة الاختبارات",
    gateSub: "مؤسسة إتقان لتحفيظ القرآن الكريم",
    gateId: "الرقم المؤسسي أو البريد أو الهاتف",
    gatePass: "كلمة المرور",
    gateBtn: "دخول",
    gateBack: "رجوع للموقع",
    dash: "لجنة الاختبارات",
    dashSub: "قاعدة الدليل: خمسة أخطاء مسموحة، كل تنبيهين خطأ، وثلاث محاولات فاشلة ← مراجعة تفصيلية.",
    tabPending: "المطلوب",
    tabJuz: "اختبار الجزء",
    tabStage: "اختبار المرحلة",
    tabTajweed: "التلاوة والتجويد",
    tabHistory: "سجل النتائج",
    statStudents: "طلاب مسجّلون",
    statJuz: "اختبارات جزء مطلوبة",
    statStage: "اختبارات مرحلة مطلوبة",
    statDetail: "قريبون من المراجعة التفصيلية",
    ruleTitle: "قاعدة الدليل",
    rule1: "خمسة أخطاء مسموحة في الاختبار الواحد.",
    rule2: "كل تنبيهين يُحسبان خطأً واحداً.",
    rule3: "ثلاث محاولات فاشلة ← تحويل الطالب إلى المراجعة التفصيلية مع المعلم.",
    howTitle: "كيف تُبنى القائمة",
    howBody: "المطلوب للاختبار: كل طالب نشط لم يُختبر في الجزء بعد، أو لم ينجح في آخر محاولة له فيه. والمرحلة تُطلب لما يُتمّ الطالب خمسة أجزاء ناجحة ولم يؤدِّ اختبارها. عدد المحاولات محسوب من سجل الاختبارات نفسه.",
    pendingJuz: "اختبارات الجزء المطلوبة",
    pendingStage: "اختبارات المرحلة المطلوبة",
    candidatesTajweed: "مرشّحون لاختبار التلاوة والتجويد",
    candidatesHint: "طلاب عندهم تسميع مسجّل ومفيش لهم اختبار تلاوة وتجويد ناجح.",
    colStudent: "الطالب",
    colCircle: "الحلقة",
    colOn: "المطلوب فيه",
    colAttempts: "المحاولات",
    colLast: "آخر نتيجة",
    emptyPending: "مفيش اختبارات مطلوبة حالياً.",
    emptyStudents: "مفيش طلاب في تبويب Users لسه.",
    emptyHistory: "مفيش نتائج مسجّلة لسه.",
    untested: "لم يُختبر",
    passedPill: "ناجح",
    failedPill: "لم ينجح",
    detailPill: "مراجعة تفصيلية",
    attemptWord: "محاولة",
    attemptsLabel: "المحاولات",
    lastRec: "آخر تسميع",
    pages: "صفحة",
    ayah: "آية",
    juzWord: "الجزء",
    surah: "سورة",
    passedParts: "الأجزاء الناجحة",
    stageWord: "المرحلة",
    markJuz: "اختبار الجزء",
    markStage: "اختبار المرحلة",
    markTajweed: "اختبار التلاوة والتجويد",
    pickStudent: "الطالب",
    pickHint: "اختر طالباً",
    juzNo: "رقم الجزء",
    stageNo: "رقم المرحلة",
    stageCovers: "المرحلة تغطي الأجزاء {from}–{to}",
    errors: "عدد الأخطاء",
    prompts: "عدد التنبيهات",
    effective: "الأخطاء الفعلية",
    budget: "الميزانية: 5 أخطاء",
    score: "الدرجة (0–100)",
    scoreHint: "مقترح من قاعدة الأخطاء: {n} — عدّله لو حابب.",
    notes: "ملاحظات",
    memScore: "درجة الحفظ",
    tajScore: "درجة التجويد",
    prevReviewed: "راجعت أخطاء الطالب السابقة",
    prevCount: "عند الطالب {n} خطأ مسجّل من التسميع.",
    prevNone: "مفيش أخطاء مسجّلة من التسميع لهذا الطالب.",
    sendReport: "أرسل تقريراً للإدارة بعد التسجيل",
    save: "تسجيل النتيجة",
    saving: "جاري الحفظ…",
    verdict: "النتيجة",
    passText: "ناجح",
    failText: "لم ينجح — محاولة أخرى",
    detailText: "مراجعة تفصيلية مع المعلم",
    attemptNext: "المحاولة القادمة: {n} من 3",
    attemptFirst: "دي أول محاولة له في النطاق ده.",
    attemptHistory: "سجل النطاق: {n} محاولة، فشل {f}.",
    saved: "تم تسجيل النتيجة.",
    savedReport: "تم تسجيل النتيجة وإرسال التقرير للإدارة.",
    needStudent: "اختر الطالب الأول.",
    needErrors: "اكتب عدد الأخطاء (0 لو مفيش).",
    badJuz: "رقم الجزء لازم يكون من 1 إلى 30.",
    badStage: "رقم المرحلة لازم يكون من 1 إلى 6.",
    badScore: "الدرجة لازم تكون من 0 إلى 100.",
    historyTitle: "سجل النتائج",
    search: "ابحث بالاسم أو الرقم المؤسسي",
    total: "إجمالي",
    passedN: "ناجح",
    failedN: "لم ينجح",
    lastExam: "آخر اختبار",
    studentLog: "سجل الطالب",
    noExams: "مفيش اختبارات لهذا الطالب لسه.",
    kindJuz: "اختبار جزء",
    kindStage: "اختبار مرحلة",
    kindTajweed: "تلاوة وتجويد",
    by: "المختبر",
    dateL: "التاريخ",
    scoreL: "الدرجة",
    resultL: "النتيجة",
    notesL: "الملاحظات",
    refresh: "تحديث",
    loading: "جاري تحميل البيانات…",
    roleOnly: "هذه الصفحة للجنة الاختبارات فقط.",
    loadFail: "تعذر تحميل البيانات",
    accName: "الاسم",
    accCode: "الرقم المؤسسي",
    accEmail: "البريد",
    logout: "تسجيل الخروج",
    dashNone: "—"
  },
  en: {
    navStaff: "My dashboard",
    navAccount: "My account",
    gateTitle: "Examiner sign in",
    gateSub: "Itqan Foundation for Quran memorization",
    gateId: "Staff number, email or phone",
    gatePass: "Password",
    gateBtn: "Sign in",
    gateBack: "Back to site",
    dash: "Examination committee",
    dashSub: "Guide rule: five errors allowed, every two prompts count as one error, and three failed attempts move the student to detailed revision.",
    tabPending: "Pending",
    tabJuz: "Part exam",
    tabStage: "Stage exam",
    tabTajweed: "Recitation & tajweed",
    tabHistory: "Results log",
    statStudents: "Registered students",
    statJuz: "Part exams pending",
    statStage: "Stage exams pending",
    statDetail: "Near detailed revision",
    ruleTitle: "Guide rule",
    rule1: "Five errors are allowed in one exam.",
    rule2: "Every two prompts count as one error.",
    rule3: "Three failed attempts move the student to detailed revision with the teacher.",
    howTitle: "How this list is built",
    howBody: "Pending for a part exam: every active student not yet tested on the part, or who did not pass their latest attempt at it. A stage exam is due once the student has passed five parts and has not sat it. Attempt counts come from the exam records themselves.",
    pendingJuz: "Part exams pending",
    pendingStage: "Stage exams pending",
    candidatesTajweed: "Candidates for recitation & tajweed",
    candidatesHint: "Students with a recorded recitation and no passed recitation & tajweed exam.",
    colStudent: "Student",
    colCircle: "Circle",
    colOn: "Tested on",
    colAttempts: "Attempts",
    colLast: "Last result",
    emptyPending: "Nothing is pending right now.",
    emptyStudents: "No students in the Users tab yet.",
    emptyHistory: "No results recorded yet.",
    untested: "Not tested",
    passedPill: "Passed",
    failedPill: "Failed",
    detailPill: "Detailed revision",
    attemptWord: "attempt",
    attemptsLabel: "Attempts",
    lastRec: "Last recitation",
    pages: "pages",
    ayah: "ayah",
    juzWord: "Part",
    surah: "Surah",
    passedParts: "Passed parts",
    stageWord: "Stage",
    markJuz: "Part exam",
    markStage: "Stage exam",
    markTajweed: "Recitation & tajweed exam",
    pickStudent: "Student",
    pickHint: "Choose a student",
    juzNo: "Part number",
    stageNo: "Stage number",
    stageCovers: "This stage covers parts {from}–{to}",
    errors: "Errors",
    prompts: "Prompts",
    effective: "Effective errors",
    budget: "Budget: 5 errors",
    score: "Mark (0–100)",
    scoreHint: "Suggested from the error rule: {n} — edit it if you want.",
    notes: "Notes",
    memScore: "Memorization mark",
    tajScore: "Tajweed mark",
    prevReviewed: "Reviewed the student's earlier errors",
    prevCount: "{n} errors recorded from recitations.",
    prevNone: "No errors recorded from recitations for this student.",
    sendReport: "Send a report to admin after saving",
    save: "Save result",
    saving: "Saving…",
    verdict: "Result",
    passText: "Passed",
    failText: "Failed — another attempt",
    detailText: "Detailed revision with the teacher",
    attemptNext: "Next attempt: {n} of 3",
    attemptFirst: "This is the first attempt in this scope.",
    attemptHistory: "Scope record: {n} attempts, {f} failed.",
    saved: "Result saved.",
    savedReport: "Result saved and reported to admin.",
    needStudent: "Choose the student first.",
    needErrors: "Enter the error count (0 if none).",
    badJuz: "The part number must be 1–30.",
    badStage: "The stage number must be 1–6.",
    badScore: "The mark must be 0–100.",
    historyTitle: "Results log",
    search: "Search by name or staff number",
    total: "Total",
    passedN: "Passed",
    failedN: "Failed",
    lastExam: "Last exam",
    studentLog: "Student record",
    noExams: "No exams for this student yet.",
    kindJuz: "Part exam",
    kindStage: "Stage exam",
    kindTajweed: "Recitation & tajweed",
    by: "Examiner",
    dateL: "Date",
    scoreL: "Mark",
    resultL: "Result",
    notesL: "Notes",
    refresh: "Refresh",
    loading: "Loading data…",
    roleOnly: "This page is for the examination committee only.",
    loadFail: "Could not load data",
    accName: "Name",
    accCode: "Staff number",
    accEmail: "Email",
    logout: "Sign out",
    dashNone: "—"
  }
};

function t(key) {
  const pack = TXT[LANG] || TXT.ar;
  if (pack[key] !== undefined) return pack[key];
  if (TXT.ar[key] !== undefined) return TXT.ar[key];
  return key;
}

function tf(key, vars) {
  let s = t(key);
  const v = vars || {};
  Object.keys(v).forEach(function (k) {
    s = s.split("{" + k + "}").join(String(v[k]));
  });
  return s;
}

function isExaminer() {
  const mine = rolesOfMe();
  return mine.indexOf("tester") !== -1 || mine.indexOf("admin") !== -1;
}

/* --------------------------- التنقّل والرأس --------------------------- */

const NAV_ICONS = {
  staff: '<path d="M8.2 4.2h7.6v3.2H8.2z"/><path d="M6.4 5.8H4.8v14.4h14.4V5.8h-1.6"/><path d="M8.6 12.2h6.8"/><path d="M8.6 16h4.2"/>',
  account: '<circle cx="12" cy="8" r="3.4"/><path d="M4.8 20c0-3.6 3.2-6 7.2-6s7.2 2.4 7.2 6"/>'
};

function navItems() {
  return [
    { v: "staff", label: t("navStaff"), ico: NAV_ICONS.staff },
    { v: "account", label: t("navAccount"), ico: NAV_ICONS.account }
  ];
}

function defaultView() { return "staff"; }

function buildNav() {
  const box = el("bottomNav");
  if (!box) return;
  box.innerHTML = navItems().map(function (it) {
    return '<button class="nav-btn" data-nav="' + it.v + '" type="button" onclick="go(\'' + it.v + '\')">' +
      '<span class="nav-ico"><svg viewBox="0 0 24 24">' + it.ico + "</svg></span>" + esc(it.label) + "</button>";
  }).join("");
}

function onLangChanged() {
  syncRoleLabels();
  paintGateTexts();
  buildNav();
  paintHeader();
  if (state.view === "account") { examinerAccountPage(); return; }
  if (state.view === "staff") { examinerRender("staff"); }
}

function paintGateTexts() {
  const set = function (id, txt) { const n = el(id); if (n) n.textContent = txt; };
  set("gateTitle", t("gateTitle"));
  set("gateSub", t("gateSub"));
  set("gateIdLabel", t("gateId"));
  set("gatePassLabel", t("gatePass"));
  set("gateBack", t("gateBack"));
  const btn = el("loginBtn");
  if (btn) btn.textContent = t("gateBtn");
  const root = document.documentElement;
  root.setAttribute("dir", LANG === "ar" ? "rtl" : "ltr");
}

/* ------------------------------ البيانات ------------------------------ */

const EX = {
  loaded: false, loading: false, failed: false,
  users: [], circles: [], recitations: [], exams: [],
  tab: "pending", mark: null, selStudent: null, q: "", flash: ""
};

async function loadData(force) {
  if (EX.loading) return;
  if (EX.loaded && !force) return;
  EX.loading = true;
  try {
    const b = await api("bootstrap");
    EX.users = (b && b.users) || [];
    EX.circles = (b && b.circles) || [];
    EX.recitations = (b && b.recitations) || [];
    EX.exams = (b && b.exams) || [];
    EX.loaded = true;
    EX.failed = false;
  } catch (e) {
    EX.failed = true;
    toast(e.message || t("loadFail"), "err");
  } finally {
    EX.loading = false;
  }
}

function examinerRefresh() {
  EX.loaded = false;
  EX.failed = false;
  loadData(true).then(function () { examinerRender("staff"); });
}

function examinerRender(view) {
  const box = el("view-" + (view || "staff"));
  if (!box) return;
  if (!isExaminer()) { box.innerHTML = '<div class="empty">' + esc(t("roleOnly")) + "</div>"; return; }
  if (!EX.loaded) {
    if (EX.failed) {
      box.innerHTML = '<div class="empty">' + esc(t("loadFail")) +
        '<br><br><button class="btn-mini" type="button" onclick="examinerRefresh()">' + esc(t("refresh")) + "</button></div>";
      return;
    }
    box.innerHTML = '<div class="empty">' + esc(t("loading")) + "</div>";
    loadData().then(function () { examinerRender("staff"); });
    return;
  }
  if (EX.selStudent) { renderStudentLog(box); return; }
  renderDashboard(box);
}

function examinerAccountPage() {
  const u = state.user || {};
  const box = el("view-account");
  if (!box) return;
  box.innerHTML = '<div class="ad-head"><h2>' + esc(t("navAccount")) + "</h2></div>" +
    '<div class="card">' +
      '<div class="kv"><span>' + esc(t("accName")) + "</span><b>" + esc(u.name || "—") + "</b></div>" +
      '<div class="kv"><span>' + esc(t("accCode")) + "</span><b>" + esc(u.student_code || "—") + "</b></div>" +
      '<div class="kv"><span>' + esc(t("accEmail")) + "</span><b>" + esc(u.email || "—") + "</b></div>" +
    "</div>" +
    '<button class="btn btn-danger" style="margin-top:14px;" onclick="pageLogout()">' + esc(t("logout")) + "</button>";
}

/* --------------------------- اشتقاق القوائم --------------------------- */

function students() {
  return EX.users.filter(function (u) {
    const roles = u.roles || [];
    if (roles.indexOf("student") === -1) return false;
    if (u.is_blocked) return false;
    return String(u.status || "") !== "pending_approval";
  }).sort(function (a, b) { return String(a.name || "").localeCompare(String(b.name || ""), "ar"); });
}

function studentById(id) {
  return EX.users.filter(function (u) { return String(u.id) === String(id); })[0] || null;
}

function circleOf(u) {
  const ids = (u && u.enrolledCircleIds) || [];
  for (let i = 0; i < ids.length; i++) {
    const c = EX.circles.filter(function (x) { return String(x.id) === String(ids[i]); })[0];
    if (c) return c;
  }
  return null;
}

function circleNameOf(u) {
  const c = circleOf(u);
  return c ? (c.name || "—") : t("dashNone");
}

function cmpExamDesc(a, b) {
  const x = String(a.examDate || "");
  const y = String(b.examDate || "");
  if (x === y) return String(a.id || "") < String(b.id || "") ? 1 : -1;
  return x < y ? 1 : -1;
}

function examsOf(id) {
  return EX.exams.filter(function (e) { return String(e.studentId) === String(id); }).sort(cmpExamDesc);
}

function kindOf(e) {
  if (Number(e.stageNumber) > 0) return "stage";
  if (Number(e.juzNumber) > 0) return "juz";
  return "tajweed";
}

function passedJuz(id) {
  const seen = {};
  examsOf(id).forEach(function (e) {
    if (e.passed && kindOf(e) === "juz" && Number(e.juzNumber) > 0) seen[Number(e.juzNumber)] = true;
  });
  return Object.keys(seen).map(Number).sort(function (a, b) { return a - b; });
}

function nextJuz(id) {
  const p = passedJuz(id);
  if (!p.length) return 1;
  return Math.min(30, Math.max.apply(null, p) + 1);
}

function lastRecitation(id) {
  const list = EX.recitations.filter(function (r) { return String(r.studentId) === String(id); });
  list.sort(function (a, b) {
    const x = String(a.date || ""), y = String(b.date || "");
    if (x === y) return 0;
    return x < y ? 1 : -1;
  });
  return list[0] || null;
}

function scopeExams(id, kind, n) {
  return examsOf(id).filter(function (e) {
    if (kindOf(e) !== kind) return false;
    if (kind === "juz") return Number(e.juzNumber) === Number(n);
    if (kind === "stage") return Number(e.stageNumber) === Number(n);
    return true;
  });
}

function attemptsText(list) {
  const n = (list || []).length;
  const f = failsIn(list);
  return String(n) + (n ? " • " + t("failedN") + ": " + f : "");
}

function failsIn(list) {
  return list.filter(function (e) { return !e.passed; }).length;
}

function pendingJuzList() {
  const out = [];
  students().forEach(function (u) {
    const list = examsOf(u.id).filter(function (e) { return kindOf(e) === "juz"; });
    const last = list[0] || null;
    if (last && last.passed) return;
    const juz = last && Number(last.juzNumber) ? Number(last.juzNumber) : nextJuz(u.id);
    const attempts = list.filter(function (e) { return Number(e.juzNumber) === Number(juz); });
    out.push({ student: u, circle: circleOf(u), juz: juz, attempts: attempts, fails: failsIn(attempts), last: last, rec: lastRecitation(u.id) });
  });
  out.sort(function (a, b) {
    if (b.fails !== a.fails) return b.fails - a.fails;
    return String(a.student.name || "").localeCompare(String(b.student.name || ""), "ar");
  });
  return out;
}

function pendingStageList() {
  const out = [];
  students().forEach(function (u) {
    const passed = passedJuz(u.id);
    const stageN = Math.floor(passed.length / 5);
    if (stageN < 1) return;
    const attempts = scopeExams(u.id, "stage", stageN);
    if (attempts.some(function (e) { return e.passed; })) return;
    out.push({ student: u, circle: circleOf(u), stage: stageN, attempts: attempts, fails: failsIn(attempts), passed: passed, rec: lastRecitation(u.id) });
  });
  out.sort(function (a, b) {
    if (b.fails !== a.fails) return b.fails - a.fails;
    return String(a.student.name || "").localeCompare(String(b.student.name || ""), "ar");
  });
  return out;
}

function tajweedCandidates() {
  const out = [];
  students().forEach(function (u) {
    const rec = lastRecitation(u.id);
    if (!rec) return;
    const attempts = examsOf(u.id).filter(function (e) { return kindOf(e) === "tajweed"; });
    if (attempts.some(function (e) { return e.passed; })) return;
    out.push({ student: u, circle: circleOf(u), attempts: attempts, fails: failsIn(attempts), rec: rec });
  });
  out.sort(function (a, b) {
    const x = String((a.rec && a.rec.date) || ""), y = String((b.rec && b.rec.date) || "");
    if (x === y) return String(a.student.name || "").localeCompare(String(b.student.name || ""), "ar");
    return x < y ? 1 : -1;
  });
  return out;
}

function recitationLabel(rec) {
  if (!rec) return t("dashNone");
  const bits = [];
  if (rec.surahName) bits.push(rec.surahName);
  else if (rec.surahNumber) bits.push(t("surah") + " " + rec.surahNumber);
  if (rec.fromAyah || rec.toAyah) bits.push(t("ayah") + " " + (rec.fromAyah || "?") + "–" + (rec.toAyah || "?"));
  if (rec.pagesCount) bits.push(rec.pagesCount + " " + t("pages"));
  return bits.join(" • ") || t("dashNone");
}

/* ------------------------------ اللوحة ------------------------------ */

const TABS = [
  ["pending", "tabPending"],
  ["juz", "tabJuz"],
  ["stage", "tabStage"],
  ["tajweed", "tabTajweed"],
  ["history", "tabHistory"]
];

function statCard(label, value) {
  return '<div class="stat"><div class="stat-v">' + esc(String(value)) + '</div><div class="stat-l">' + esc(label) + "</div></div>";
}

function renderDashboard(box) {
  const all = students();
  const pj = pendingJuzList();
  const ps = pendingStageList();
  const near = pj.filter(function (x) { return x.fails >= 2; }).length + ps.filter(function (x) { return x.fails >= 2; }).length;

  let h = '<div class="ad-head"><h2>' + esc(t("dash")) + "</h2>" +
    '<button class="btn-mini" type="button" onclick="examinerRefresh()">' + esc(t("refresh")) + "</button></div>";
  if (EX.tab === "pending") {
    h += '<div class="stats">' +
      statCard(t("statStudents"), all.length) +
      statCard(t("statJuz"), pj.length) +
      statCard(t("statStage"), ps.length) +
      statCard(t("statDetail"), near) +
      "</div>";
  }
  h += '<div class="tabs">' + TABS.map(function (tb) {
    return '<button type="button" class="tab' + (EX.tab === tb[0] ? " on" : "") + '" onclick="exTab(\'' + tb[0] + '\')">' + esc(t(tb[1])) + "</button>";
  }).join("") + "</div>";
  h += tabBody(pj, ps);
  box.innerHTML = h;
  if (EX.tab !== "pending" && EX.tab !== "history") markRecalc();
}

function exTab(tab) { EX.tab = tab; EX.flash = ""; examinerRender("staff"); }

function tabBody(pj, ps) {
  if (EX.tab === "pending") return pendingBody(pj, ps);
  if (EX.tab === "juz") return markSection("juz", pj);
  if (EX.tab === "stage") return markSection("stage", ps);
  if (EX.tab === "tajweed") return markSection("tajweed", tajweedCandidates());
  return historyBody();
}

function pillFor(fails, attempts) {
  if (!attempts) return '<span class="pill new">' + esc(t("untested")) + "</span>";
  if (fails >= 2) return '<span class="pill no">' + esc(t("detailPill")) + "</span>";
  return '<span class="pill no">' + esc(t("failedPill")) + "</span>";
}

function pendingRow(item, kind) {
  const sub = [];
  sub.push(circleNameOf(item.student));
  if (kind === "juz") sub.push(t("juzWord") + " " + item.juz);
  if (kind === "stage") sub.push(t("stageWord") + " " + item.stage);
  sub.push(t("attemptsLabel") + ": " + attemptsText(item.attempts));
  if (item.rec) sub.push(t("lastRec") + ": " + recitationLabel(item.rec));
  return '<div class="ad-row" onclick="openMark(\'' + kind + '\',\'' + esc(item.student.id) + '\')">' +
    '<div class="ad-main"><div class="ad-t">' + esc(item.student.name || "—") + "</div>" +
    '<div class="ad-s">' + esc(sub.join(" • ")) + "</div></div>" +
    pillFor(item.fails, item.attempts.length) +
    "</div>";
}

function pendingBody(pj, ps) {
  const cands = tajweedCandidates();
  let h = '<div class="section-title"><h2>' + esc(t("pendingJuz")) + '</h2><span class="link">' + pj.length + "</span></div>";
  h += pj.length
    ? '<div class="ad-list">' + pj.map(function (x) { return pendingRow(x, "juz"); }).join("") + "</div>"
    : '<div class="empty">' + esc(t("emptyPending")) + "</div>";

  h += '<div class="section-title"><h2>' + esc(t("pendingStage")) + '</h2><span class="link">' + ps.length + "</span></div>";
  h += ps.length
    ? '<div class="ad-list">' + ps.map(function (x) { return pendingRow(x, "stage"); }).join("") + "</div>"
    : '<div class="empty">' + esc(t("emptyPending")) + "</div>";

  if (!students().length) h = '<div class="empty">' + esc(t("emptyStudents")) + "</div>";

  h += '<div class="card" style="margin-top:16px;">' +
    '<div class="q-title">' + esc(t("ruleTitle")) + "</div>" +
    '<div class="tiny muted" style="line-height:1.9;">' + esc(t("rule1")) + " • " + esc(t("rule2")) + " • " + esc(t("rule3")) + "</div>" +
    '<div class="q-title" style="margin-top:12px;">' + esc(t("howTitle")) + "</div>" +
    '<div class="tiny muted" style="line-height:1.9;">' + esc(t("howBody")) + "</div></div>";
  if (cands.length) {
    h += '<div class="section-title"><h2>' + esc(t("candidatesTajweed")) + '</h2><span class="link">' + cands.length + "</span></div>";
    h += '<div class="ad-list">' + cands.slice(0, 5).map(function (x) { return pendingRow(x, "tajweed"); }).join("") + "</div>";
  }
  return h;
}

function historyBody() {
  const q = String(EX.q || "").toLowerCase();
  const list = students().filter(function (u) { return examsOf(u.id).length > 0; }).filter(function (u) {
    if (!q) return true;
    return (String(u.name || "") + " " + String(u.studentCode || "")).toLowerCase().indexOf(q) !== -1;
  });
  let h = '<div class="section-title"><h2>' + esc(t("historyTitle")) + '</h2><span class="link">' + list.length + "</span></div>";
  h += '<input class="input" style="margin-bottom:14px;" placeholder="' + esc(t("search")) + '" value="' + esc(EX.q) + '" oninput="exSearch(this.value)" />';
  if (!list.length) {
    h += '<div class="empty">' + esc(t("emptyHistory")) + "</div>";
  } else {
    h += '<div class="ad-list">' + list.map(function (u) {
      const ex = examsOf(u.id);
      const passed = ex.filter(function (e) { return e.passed; }).length;
      const failed = ex.length - passed;
      const last = ex[0];
      return '<div class="ad-row" onclick="openStudent(\'' + esc(u.id) + '\')">' +
        '<div class="ad-main"><div class="ad-t">' + esc(u.name || "—") + "</div>" +
        '<div class="ad-s">' + esc(circleNameOf(u) + " • " + t("total") + ": " + ex.length + " • " + t("passedN") + ": " + passed + " • " + t("failedN") + ": " + failed) + "</div></div>" +
        '<span class="pill ' + (last && last.passed ? "ok" : "no") + '">' + esc(last && last.passed ? t("passedPill") : t("failedPill")) + "</span>" +
        "</div>";
    }).join("") + "</div>";
  }
  return h;
}

function exSearch(v) {
  EX.q = v;
  const box = el("view-staff");
  if (box) {
    const scroll = window.scrollY;
    examinerRender("staff");
    window.scrollTo(0, scroll);
    const inp = box.querySelector("input.input");
    if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
  }
}

function openStudent(id) { EX.selStudent = id; EX.mark = null; examinerRender("staff"); }
function closeStudent() { EX.selStudent = null; examinerRender("staff"); }

function renderStudentLog(box) {
  const u = studentById(EX.selStudent);
  if (!u) { EX.selStudent = null; renderDashboard(box); return; }
  const ex = examsOf(u.id);
  const passed = ex.filter(function (e) { return e.passed; }).length;
  let h = '<div class="ad-head"><button class="back-mini" type="button" onclick="closeStudent()">' + (LANG === "ar" ? "→" : "←") + '</button><h2>' + esc(u.name || "—") + "</h2></div>";
  h += '<div class="card">' +
    '<div class="kv"><span>' + esc(t("colCircle")) + "</span><b>" + esc(circleNameOf(u)) + "</b></div>" +
    '<div class="kv"><span>' + esc(t("accCode")) + "</span><b>" + esc(u.studentCode || "—") + "</b></div>" +
    '<div class="kv"><span>' + esc(t("passedParts")) + "</span><b>" + esc(passedJuz(u.id).join("، ") || t("dashNone")) + "</b></div>" +
    '<div class="kv"><span>' + esc(t("total")) + "</span><b>" + esc(String(ex.length)) + "</b></div>" +
    '<div class="kv"><span>' + esc(t("passedN")) + " / " + esc(t("failedN")) + "</span><b>" + esc(passed + " / " + (ex.length - passed)) + "</b></div>" +
    "</div>";
  h += '<div class="section-title"><h2>' + esc(t("studentLog")) + "</h2></div>";
  if (!ex.length) {
    h += '<div class="empty">' + esc(t("noExams")) + "</div>";
  } else {
    h += ex.map(function (e) {
      const kind = kindOf(e);
      const kindLabel = kind === "juz" ? (t("kindJuz") + " " + (e.juzNumber || "")) : (kind === "stage" ? (t("kindStage") + " " + (e.stageNumber || "")) : t("kindTajweed"));
      return '<div class="card" style="margin-bottom:10px;">' +
        '<div style="display:flex;align-items:center;gap:10px;">' +
          '<div style="flex:1;min-width:0;"><div class="ad-t">' + esc(kindLabel) + "</div>" +
          '<div class="ad-s">' + esc(String(e.examDate || "") + " • " + t("scoreL") + ": " + e.score) + "</div></div>" +
          '<span class="pill ' + (e.passed ? "ok" : "no") + '">' + esc(e.passed ? t("passedPill") : t("failedPill")) + "</span>" +
        "</div>" +
        (e.notes ? '<div class="tiny muted" style="margin-top:8px;line-height:1.9;">' + esc(e.notes) + "</div>" : "") +
        "</div>";
    }).join("");
  }
  box.innerHTML = h;
}

/* --------------------------- تسجيل النتيجة --------------------------- */

const MAX_ERRORS = 5;      /* قاعدة الدليل: خمسة أخطاء مسموحة */
const PROMPTS_PER_ERROR = 2; /* كل تنبيهين يُحسبان خطأً واحداً */
const MAX_ATTEMPTS = 3;    /* ثلاث محاولات فاشلة ← مراجعة تفصيلية */

function blankMark(kind) {
  return { kind: kind, studentId: "", juz: "", stage: "", errors: "", prompts: "", score: "", notes: "", mem: "", taj: "", prev: false, send: true, mistakes: null };
}

function openMark(kind, studentId) {
  EX.selStudent = null;
  EX.tab = kind;
  EX.mark = blankMark(kind);
  EX.mark.studentId = String(studentId || "");
  if (EX.mark.studentId) markDefaults();
  examinerRender("staff");
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (EX.mark.studentId) markLoadMistakes(EX.mark.studentId);
}

function markDefaults() {
  const m = EX.mark;
  const id = m.studentId;
  if (!id) return;
  if (m.kind === "juz") {
    const list = examsOf(id).filter(function (e) { return kindOf(e) === "juz"; });
    const last = list[0];
    if (last && !last.passed && Number(last.juzNumber)) m.juz = Number(last.juzNumber);
    else m.juz = nextJuz(id);
  }
  if (m.kind === "stage") {
    const passed = passedJuz(id);
    const stageN = Math.floor(passed.length / 5);
    const list = stageN >= 1 ? scopeExams(id, "stage", stageN) : [];
    m.stage = stageN >= 1 && !list.some(function (e) { return e.passed; }) ? stageN : Math.max(1, stageN + 1);
  }
}

function markPickStudent(id) {
  EX.mark.studentId = String(id || "");
  EX.mark.mistakes = null;
  markDefaults();
  examinerRender("staff");
  if (EX.mark.studentId) markLoadMistakes(EX.mark.studentId);
}

function markLoadMistakes(id) {
  api("getStudentMistakes", { studentId: id }).then(function (r) {
    if (!EX.mark || String(EX.mark.studentId) !== String(id)) return;
    EX.mark.mistakes = r || { count: 0, mistakes: [] };
    const box = el("mkMistakes");
    if (box) box.textContent = markMistakesText();
  }).catch(function () {
    if (!EX.mark) return;
    EX.mark.mistakes = { count: 0, mistakes: [], failed: true };
    const box = el("mkMistakes");
    if (box) box.textContent = markMistakesText();
  });
}

function markMistakesText() {
  const mk = EX.mark && EX.mark.mistakes;
  if (!mk) return "…";
  if (mk.failed) return t("prevNone");
  const n = Number(mk.count || 0);
  return n ? tf("prevCount", { n: n }) : t("prevNone");
}

function markSet(field, value) {
  if (!EX.mark) return;
  EX.mark[field] = value;
  markRecalc();
}

function markEff() {
  const m = EX.mark || {};
  const err = Number(m.errors === "" ? 0 : m.errors);
  const pr = Number(m.prompts === "" ? 0 : m.prompts);
  const e = isNaN(err) ? 0 : err;
  const p = isNaN(pr) ? 0 : pr;
  return { errors: e, prompts: p, eff: e + Math.floor(p / PROMPTS_PER_ERROR) };
}

function markScopeNo() {
  const m = EX.mark || {};
  if (m.kind === "juz") return Number(m.juz);
  if (m.kind === "stage") return Number(m.stage);
  return 0;
}

function markAttempts() {
  const m = EX.mark || {};
  if (!m.studentId) return [];
  return scopeExams(m.studentId, m.kind, markScopeNo());
}

function suggestScore(eff) {
  return Math.max(0, Math.min(100, 100 - eff * 10));
}

function markRecalc() {
  if (!EX.mark) return;
  const c = markEff();
  const passed = c.eff <= MAX_ERRORS;
  const list = markAttempts();
  const fails = failsIn(list);
  const nextAttempt = list.length + 1;
  const willDetail = !passed && (fails + 1) >= MAX_ATTEMPTS;

  const ready = Boolean(EX.mark.studentId) && String(EX.mark.errors).trim() !== "";
  const v = el("mkVerdict");
  if (v && !ready) {
    v.innerHTML = '<div class="total-bar" style="margin:0;">' +
      '<div class="t">' + esc(t("effective")) + ": — / " + esc(String(MAX_ERRORS)) + "</div>" +
      '<div class="v">' + esc(t("verdict")) + ": " + esc(t("dashNone")) + "</div></div>";
  } else if (v) {
    let label = passed ? t("passText") : t("failText");
    if (willDetail) label = t("detailText");
    v.innerHTML = '<div class="total-bar" style="margin:0;' + (passed ? "" : "background:#FBEDEC;border-color:#F2D3D0;") + '">' +
      '<div class="t">' + esc(t("effective")) + ": " + esc(String(c.eff)) + " / " + esc(String(MAX_ERRORS)) + "</div>" +
      '<div class="v" style="' + (passed ? "" : "color:var(--danger);") + '">' + esc(label) + "</div></div>";
  }
  const att = el("mkAttempt");
  if (att) {
    const lines = [];
    if (!EX.mark.studentId) lines.push(t("pickHint"));
    else {
      lines.push(tf("attemptNext", { n: Math.min(nextAttempt, MAX_ATTEMPTS) }) + " — " + tf("attemptHistory", { n: list.length, f: fails }));
      if (!list.length) lines.push(t("attemptFirst"));
      list.slice(0, 2).forEach(function (e) {
        lines.push("• " + String(e.examDate || "") + " — " + (e.passed ? t("passedPill") : t("failedPill")) + " (" + t("scoreL") + ": " + e.score + ")");
      });
      if (fails >= 2) lines.push("⚠ " + t("rule3"));
    }
    att.innerHTML = lines.map(function (x) { return "<div>" + esc(x) + "</div>"; }).join("");
  }
  const scoreBox = el("mkScore");
  if (scoreBox && !String(scoreBox.value || "").trim()) scoreBox.placeholder = String(suggestScore(c.eff));
  const hint = el("mkScoreHint");
  if (hint) hint.textContent = tf("scoreHint", { n: suggestScore(c.eff) });
  const effBox = el("mkEff");
  if (effBox) effBox.textContent = String(c.eff);
}

function markSection(kind, list) {
  if (!EX.mark || EX.mark.kind !== kind) EX.mark = blankMark(kind);
  const m = EX.mark;
  const u = m.studentId ? studentById(m.studentId) : null;
  const title = kind === "juz" ? t("markJuz") : (kind === "stage" ? t("markStage") : t("markTajweed"));

  let h = "";
  if (EX.flash) h += '<div class="flash">' + EX.flash + "</div>";

  h += '<div class="card" style="margin-top:14px;">';
  h += '<div class="q-title">' + esc(title) + "</div>";
  h += '<div class="q" style="margin-bottom:' + (u ? "6px" : "0") + ';">' +
    '<select id="mkStudent" class="input" aria-label="' + esc(t("pickStudent")) + '" onchange="markPickStudent(this.value)">' +
    '<option value="">' + esc(t("pickHint")) + "</option>" +
    students().map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (String(s.id) === String(m.studentId) ? " selected" : "") + ">" +
        esc(s.name || "—") + " — " + esc(circleNameOf(s)) + "</option>";
    }).join("") + "</select></div>";
  if (u) {
    const list2 = markAttempts();
    const info = [circleNameOf(u), t("lastRec") + ": " + recitationLabel(lastRecitation(u.id)), t("attemptsLabel") + ": " + attemptsText(list2)];
    h += '<div class="tiny muted" style="line-height:1.9;">' + esc(info.join(" • ")) + "</div>";
  }

  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:0 20px;margin-top:14px;align-items:start;">';

  /* عمود البيانات والنتيجة */
  h += "<div>";
  h += '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:0 12px;">';
  if (kind === "juz") {
    h += '<div class="q"><label class="q-title" for="mkJuz">' + esc(t("juzNo")) + "</label>" +
      '<input id="mkJuz" class="input" type="number" min="1" max="30" value="' + esc(m.juz) + '" oninput="markSet(\'juz\',this.value)" /></div>';
  }
  if (kind === "stage") {
    h += '<div class="q"><label class="q-title" for="mkStage">' + esc(t("stageNo")) + "</label>" +
      '<input id="mkStage" class="input" type="number" min="1" max="6" value="' + esc(m.stage) + '" oninput="markSet(\'stage\',this.value)" /></div>';
  }
  h += '<div class="q"><label class="q-title" for="mkErr">' + esc(t("errors")) + "</label>" +
    '<input id="mkErr" class="input" type="number" min="0" value="' + esc(m.errors) + '" oninput="markSet(\'errors\',this.value)" /></div>';
  h += '<div class="q"><label class="q-title" for="mkPr">' + esc(t("prompts")) + "</label>" +
    '<input id="mkPr" class="input" type="number" min="0" value="' + esc(m.prompts) + '" oninput="markSet(\'prompts\',this.value)" /></div>';
  if (kind === "tajweed") {
    h += '<div class="q"><label class="q-title" for="mkMem">' + esc(t("memScore")) + "</label>" +
      '<input id="mkMem" class="input" type="number" min="0" max="100" value="' + esc(m.mem) + '" oninput="markSet(\'mem\',this.value)" /></div>';
    h += '<div class="q"><label class="q-title" for="mkTaj">' + esc(t("tajScore")) + "</label>" +
      '<input id="mkTaj" class="input" type="number" min="0" max="100" value="' + esc(m.taj) + '" oninput="markSet(\'taj\',this.value)" /></div>';
  }
  h += '<div class="q"><label class="q-title" for="mkScore">' + esc(t("score")) + "</label>" +
    '<input id="mkScore" class="input" type="number" min="0" max="100" value="' + esc(m.score) + '" placeholder="' + esc(String(suggestScore(markEff().eff))) + '" oninput="markSet(\'score\',this.value)" /></div>';
  h += "</div>";
  h += '<div id="mkVerdict"></div>';
  h += '<div class="tiny muted" style="margin-top:10px;line-height:2;" id="mkAttempt"></div>';
  h += "</div>";

  /* عمود الملاحظات والتسجيل */
  h += "<div>";
  h += '<div class="q"><label class="q-title" for="mkNotes">' + esc(t("notes")) + "</label>" +
    '<textarea id="mkNotes" class="input" rows="1" oninput="markSet(\'notes\',this.value)">' + esc(m.notes) + "</textarea></div>";
  h += '<div class="q" style="margin-bottom:8px;"><button type="button" class="opt' + (m.prev ? " on" : "") + '" id="mkPrev" onclick="markToggle(\'prev\')">' + esc(t("prevReviewed")) + "</button>" +
    '<div class="hint" id="mkMistakes">' + esc(markMistakesText()) + "</div></div>";
  h += '<div class="q" style="margin-bottom:0;"><button type="button" class="opt' + (m.send ? " on" : "") + '" id="mkSend" onclick="markToggle(\'send\')">' + esc(t("sendReport")) + "</button></div>";
  h += '<button class="btn" style="margin-top:14px;" id="mkSave" type="button" onclick="markSubmit()">' + esc(t("save")) + "</button>";
  h += "</div>";

  h += "</div></div>";

  /* قائمة المطلوب اختبارهم */
  const listTitle = kind === "juz" ? t("pendingJuz") : (kind === "stage" ? t("pendingStage") : t("candidatesTajweed"));
  h += '<div class="section-title"><h2>' + esc(listTitle) + '</h2><span class="link">' + (list || []).length + "</span></div>";
  if (list && list.length) {
    h += '<div class="ad-list">' + list.slice(0, 10).map(function (x) { return pendingRow(x, kind); }).join("") + "</div>";
  } else {
    h += '<div class="empty">' + esc(kind === "tajweed" ? t("candidatesHint") : t("emptyPending")) + "</div>";
  }

  return h;
}

function markToggle(field) {
  if (!EX.mark) return;
  EX.mark[field] = !EX.mark[field];
  const b = el(field === "prev" ? "mkPrev" : "mkSend");
  if (b) b.classList.toggle("on", Boolean(EX.mark[field]));
}

function examToWrite(e) {
  return {
    id: e.id, studentId: e.studentId, studentName: e.studentName, circleId: e.circleId,
    testerId: e.testerId, testerName: e.testerName, examDate: e.examDate, scope: e.scope,
    score: e.score, passed: e.passed, memorizationScore: e.memorizationScore,
    tajweedScore: e.tajweedScore, fluencyScore: e.fluencyScore, notes: e.notes,
    flaggedForTeacherRevision: e.flaggedForTeacherRevision, juzNumber: e.juzNumber,
    stageNumber: e.stageNumber, previousMistakesReviewed: e.previousMistakesReviewed,
    sentToAdmin: e.sentToAdmin, reportedAt: e.reportedAt
  };
}

function newExamId() {
  return "EXM-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 5);
}

async function markSubmit() {
  const m = EX.mark;
  if (!m) return;
  if (!m.studentId) { toast(t("needStudent"), "err"); return; }
  if (String(m.errors).trim() === "") { toast(t("needErrors"), "err"); return; }
  const c = markEff();
  const u = studentById(m.studentId);
  if (!u) { toast(t("needStudent"), "err"); return; }

  const n = markScopeNo();
  if (m.kind === "juz" && (!(n >= 1) || n > 30)) { toast(t("badJuz"), "err"); return; }
  if (m.kind === "stage" && (!(n >= 1) || n > 6)) { toast(t("badStage"), "err"); return; }
  let score = String(m.score).trim() === "" ? suggestScore(c.eff) : Number(m.score);
  if (isNaN(score) || score < 0 || score > 100) { toast(t("badScore"), "err"); return; }

  const passed = c.eff <= MAX_ERRORS;
  const list = markAttempts();
  const fails = failsIn(list);
  const willDetail = !passed && (fails + 1) >= MAX_ATTEMPTS;

  const scopeText = m.kind === "juz" ? "اختبار جزء" : (m.kind === "stage" ? "اختبار مرحلة" : "تلاوة وتجويد");
  const ruleLine = LANG === "ar"
    ? "أخطاء: " + c.errors + " • تنبيهات: " + c.prompts + " (الفعلية " + c.eff + ")"
    : "errors: " + c.errors + " • prompts: " + c.prompts + " (effective " + c.eff + ")";
  const free = String(m.notes || "").trim();
  const notes = free ? ruleLine + " — " + free : ruleLine;

  const me = state.user || {};
  const circle = circleOf(u);
  const record = {
    id: newExamId(),
    studentId: u.id,
    studentName: u.name || "",
    circleId: circle ? circle.id : "",
    testerId: me.id || "",
    testerName: me.name || "",
    examDate: todayISO(),
    scope: scopeText,
    score: score,
    passed: passed,
    memorizationScore: m.kind === "tajweed" ? Number(m.mem || 0) : 0,
    tajweedScore: m.kind === "tajweed" ? Number(m.taj || 0) : 0,
    fluencyScore: 0,
    notes: notes,
    flaggedForTeacherRevision: willDetail,
    juzNumber: m.kind === "juz" ? n : 0,
    stageNumber: m.kind === "stage" ? n : 0,
    previousMistakesReviewed: Boolean(m.prev),
    sentToAdmin: false,
    reportedAt: ""
  };

  const btn = el("mkSave");
  if (btn) { btn.disabled = true; btn.textContent = t("saving"); }

  try {
    const payload = EX.exams.map(examToWrite);
    payload.push(record);
    const res = await api("syncExams", { exams: payload });
    EX.exams = (res && res.exams) || payload;

    let reported = false;
    if (m.send) {
      try {
        await api("reportExamToAdmin", {
          examId: record.id, studentName: record.studentName, scope: record.scope,
          score: record.score, passed: record.passed
        });
        reported = true;
      } catch (e2) {
        toast(e2.message || t("loadFail"), "err");
      }
    }

    const label = willDetail ? t("detailText") : (passed ? t("passText") : t("failText"));
    EX.flash = '<b>' + esc(u.name || "") + "</b> — " + esc(label) + " • " + esc(t("scoreL")) + ": " + esc(String(score)) + ". " +
      esc(reported ? t("savedReport") : t("saved"));
    EX.mark = blankMark(m.kind);
    EX.mark.studentId = String(u.id);
    markDefaults();
    examinerRender("staff");
    toast(t("saved"));
  } catch (e) {
    toast(e.message || t("loadFail"), "err");
    if (btn) { btn.disabled = false; btn.textContent = t("save"); }
  }
}

/* نصوص شاشة الدخول وأسماء الأدوار حسب اللغة المحفوظة */
try { syncRoleLabels(); paintGateTexts(); } catch (e) { /* تجاهل */ }
