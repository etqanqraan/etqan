/* ══════════════════════════════════════════════════════════════════════
   Itqan — المصحف: فهرس السور، القراءة، التلاوة آية بآية، ومصحف الأخطاء
   النص العثماني والتلاوة من api.alquran.cloud (بدون مفتاح).
   لا يوجد هنا أي fetch للباك إند: كل نداءاته تمر من api() في js/api.js.
   ══════════════════════════════════════════════════════════════════════ */

/* ---------- بيانات السور: [الرقم، الاسم، النقل اللاتيني، المعنى، مكية/مدنية، عدد الآيات] ---------- */
const SURAHS = [
  [1,"ٱلْفَاتِحَة","Al-Faatiha","The Opening","M",7],
  [2,"البَقَرَة","Al-Baqara","The Cow","D",286],
  [3,"آلِ عِمۡرَان","Aal-i-Imraan","The Family of Imraan","D",200],
  [4,"النِّسَاء","An-Nisaa","The Women","D",176],
  [5,"المَائـِدَة","Al-Maaida","The Table","D",120],
  [6,"الأَنۡعَام","Al-An'aam","The Cattle","M",165],
  [7,"الأَعۡرَاف","Al-A'raaf","The Heights","M",206],
  [8,"الأَنفَال","Al-Anfaal","The Spoils of War","D",75],
  [9,"التَّوۡبَة","At-Tawba","The Repentance","D",129],
  [10,"يُونُس","Yunus","Jonas","M",109],
  [11,"هُود","Hud","Hud","M",123],
  [12,"يُوسُف","Yusuf","Joseph","M",111],
  [13,"الرَّعۡد","Ar-Ra'd","The Thunder","D",43],
  [14,"إِبۡرَاهِيم","Ibrahim","Abraham","M",52],
  [15,"الحِجۡر","Al-Hijr","The Rock","M",99],
  [16,"النَّحۡل","An-Nahl","The Bee","M",128],
  [17,"الإِسۡرَاء","Al-Israa","The Night Journey","M",111],
  [18,"الكَهۡف","Al-Kahf","The Cave","M",110],
  [19,"مَرۡيَم","Maryam","Mary","M",98],
  [20,"طه","Taa-Haa","Taa-Haa","M",135],
  [21,"الأَنبِيَاء","Al-Anbiyaa","The Prophets","M",112],
  [22,"الحَجّ","Al-Hajj","The Pilgrimage","D",78],
  [23,"المُؤۡمِنُون","Al-Muminoon","The Believers","M",118],
  [24,"النُّور","An-Noor","The Light","D",64],
  [25,"الفُرۡقَان","Al-Furqaan","The Criterion","M",77],
  [26,"الشُّعَرَاء","Ash-Shu'araa","The Poets","M",227],
  [27,"النَّمۡل","An-Naml","The Ant","M",93],
  [28,"القَصَص","Al-Qasas","The Stories","M",88],
  [29,"العَنكَبُوت","Al-Ankaboot","The Spider","M",69],
  [30,"الرُّوم","Ar-Room","The Romans","M",60],
  [31,"لُقۡمَان","Luqman","Luqman","M",34],
  [32,"السَّجۡدَة","As-Sajda","The Prostration","M",30],
  [33,"الأَحۡزَاب","Al-Ahzaab","The Clans","D",73],
  [34,"سَبَإ","Saba","Sheba","M",54],
  [35,"فَاطِر","Faatir","The Originator","M",45],
  [36,"يسٓ","Yaseen","Yaseen","M",83],
  [37,"الصَّافَّات","As-Saaffaat","Those drawn up in Ranks","M",182],
  [38,"صٓ","Saad","The letter Saad","M",88],
  [39,"الزُّمَر","Az-Zumar","The Groups","M",75],
  [40,"غَافِر","Ghafir","The Forgiver","M",85],
  [41,"فُصِّلَتۡ","Fussilat","Explained in detail","M",54],
  [42,"الشُّورَىٰ","Ash-Shura","Consultation","M",53],
  [43,"الزُّخۡرُف","Az-Zukhruf","Ornaments of gold","M",89],
  [44,"الدُّخَان","Ad-Dukhaan","The Smoke","M",59],
  [45,"الجَاثِيَة","Al-Jaathiya","Crouching","M",37],
  [46,"الأَحۡقَاف","Al-Ahqaf","The Dunes","M",35],
  [47,"مُحَمَّد","Muhammad","Muhammad","D",38],
  [48,"الفَتۡح","Al-Fath","The Victory","D",29],
  [49,"الحُجُرَات","Al-Hujuraat","The Inner Apartments","D",18],
  [50,"قٓ","Qaaf","The letter Qaaf","M",45],
  [51,"الذَّارِيَات","Adh-Dhaariyat","The Winnowing Winds","M",60],
  [52,"الطُّور","At-Tur","The Mount","M",49],
  [53,"النَّجۡم","An-Najm","The Star","M",62],
  [54,"القَمَر","Al-Qamar","The Moon","M",55],
  [55,"الرَّحۡمَٰن","Ar-Rahmaan","The Beneficent","D",78],
  [56,"الوَاقِعَة","Al-Waaqia","The Inevitable","M",96],
  [57,"الحَدِيد","Al-Hadid","The Iron","D",29],
  [58,"المُجَادلَة","Al-Mujaadila","The Pleading Woman","D",22],
  [59,"الحَشۡر","Al-Hashr","The Exile","D",24],
  [60,"المُمۡتَحنَة","Al-Mumtahana","She that is to be examined","D",13],
  [61,"الصَّفّ","As-Saff","The Ranks","D",14],
  [62,"الجُمُعَة","Al-Jumu'a","Friday","D",11],
  [63,"المُنَافِقُون","Al-Munaafiqoon","The Hypocrites","D",11],
  [64,"التَّغَابُن","At-Taghaabun","Mutual Disillusion","D",18],
  [65,"الطَّلَاق","At-Talaaq","Divorce","D",12],
  [66,"التَّحۡرِيم","At-Tahrim","The Prohibition","D",12],
  [67,"المُلۡك","Al-Mulk","The Sovereignty","M",30],
  [68,"القَلَم","Al-Qalam","The Pen","M",52],
  [69,"الحَاقَّة","Al-Haaqqa","The Reality","M",52],
  [70,"المَعَارِج","Al-Ma'aarij","The Ascending Stairways","M",44],
  [71,"نُوح","Nooh","Noah","M",28],
  [72,"الجِنّ","Al-Jinn","The Jinn","M",28],
  [73,"المُزَّمِّل","Al-Muzzammil","The Enshrouded One","M",20],
  [74,"المُدَّثِّر","Al-Muddaththir","The Cloaked One","M",56],
  [75,"القِيَامَة","Al-Qiyaama","The Resurrection","M",40],
  [76,"الإِنسَان","Al-Insaan","Man","D",31],
  [77,"المُرۡسَلَات","Al-Mursalaat","The Emissaries","M",50],
  [78,"النَّبَإ","An-Naba","The Announcement","M",40],
  [79,"النَّازِعَات","An-Naazi'aat","Those who drag forth","M",46],
  [80,"عَبَس","Abasa","He frowned","M",42],
  [81,"التَّكۡوِير","At-Takwir","The Overthrowing","M",29],
  [82,"الانفِطَار","Al-Infitaar","The Cleaving","M",19],
  [83,"المُطَفِّفِين","Al-Mutaffifin","Defrauding","M",36],
  [84,"الانشِقَاق","Al-Inshiqaaq","The Splitting Open","M",25],
  [85,"البُرُوج","Al-Burooj","The Constellations","M",22],
  [86,"الطَّارِق","At-Taariq","The Morning Star","M",17],
  [87,"الأَعۡلَىٰ","Al-A'laa","The Most High","M",19],
  [88,"الغَاشِيَة","Al-Ghaashiya","The Overwhelming","M",26],
  [89,"الفَجۡر","Al-Fajr","The Dawn","M",30],
  [90,"البَلَد","Al-Balad","The City","M",20],
  [91,"الشَّمۡس","Ash-Shams","The Sun","M",15],
  [92,"اللَّيۡل","Al-Lail","The Night","M",21],
  [93,"الضُّحَىٰ","Ad-Dhuhaa","The Morning Hours","M",11],
  [94,"الشَّرۡح","Ash-Sharh","The Consolation","M",8],
  [95,"التِّين","At-Tin","The Fig","M",8],
  [96,"العَلَق","Al-Alaq","The Clot","M",19],
  [97,"القَدۡر","Al-Qadr","The Power, Fate","M",5],
  [98,"البَيِّنَة","Al-Bayyina","The Evidence","D",8],
  [99,"الزَّلۡزَلَة","Az-Zalzala","The Earthquake","D",8],
  [100,"العَادِيَات","Al-Aadiyaat","The Chargers","M",11],
  [101,"القَارِعَة","Al-Qaari'a","The Calamity","M",11],
  [102,"التَّكَاثُر","At-Takaathur","Competition","M",8],
  [103,"العَصۡر","Al-Asr","The Declining Day, Epoch","M",3],
  [104,"الهُمَزَة","Al-Humaza","The Traducer","M",9],
  [105,"الفِيل","Al-Fil","The Elephant","M",5],
  [106,"قُرَيۡش","Quraish","Quraysh","M",4],
  [107,"المَاعُون","Al-Maa'un","Almsgiving","M",7],
  [108,"الكَوۡثَر","Al-Kawthar","Abundance","M",3],
  [109,"الكَافِرُون","Al-Kaafiroon","The Disbelievers","M",6],
  [110,"النَّصۡر","An-Nasr","Divine Support","D",3],
  [111,"المَسَد","Al-Masad","The Palm Fibre","M",5],
  [112,"الإِخۡلَاص","Al-Ikhlaas","Sincerity","M",4],
  [113,"الفَلَق","Al-Falaq","The Dawn","M",5],
  [114,"النَّاس","An-Naas","Mankind","M",6]
];

/* ---------- بدايات الأجزاء: [السورة، الآية] ---------- */
const JUZ = [
  [1,1],
  [2,142],
  [2,253],
  [3,93],
  [4,24],
  [4,148],
  [5,82],
  [6,111],
  [7,88],
  [8,41],
  [9,93],
  [11,6],
  [12,53],
  [15,1],
  [17,1],
  [18,75],
  [21,1],
  [23,1],
  [25,21],
  [27,56],
  [29,46],
  [33,31],
  [36,28],
  [39,32],
  [41,47],
  [46,1],
  [51,31],
  [58,1],
  [67,1],
  [78,1]
];

const BASMALA = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";

/* ---------- الثوابت ---------- */
const MF_API = "https://api.alquran.cloud/v1/surah/";
const MF_AUDIO = "https://cdn.islamic.network/quran/audio/128/ar.alafasy/";
const MF_RECITER_AR = "مشاري العفاسي";
const MF_RECITER_EN = "Mishary Alafasy";
const MF_POS_KEY = "itqan_mushaf_pos";
const MF_STUDENT_KEY = "itqan_mushaf_student";
const MF_CACHE_PREFIX = "itqan_mushaf_s";
const MF_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;
const MF_CACHE_MAX = 24;
const MF_STAFF_ROLES = ["admin", "section_manager", "applications_admin", "supervisor", "teacher", "tester", "followup", "data_manager"];
const MF_AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/* ---------- الحالة ---------- */
const MF = {
  view: "index",
  surah: 0,
  ayahs: null,
  current: 0,
  playingSurah: 0,
  playing: 0,
  continuous: true,
  audioState: "idle",
  seq: 0,
  q: "",
  pos: null,
  loading: false,
  error: "",
  session: false,
  staff: false,
  student: false,
  viewer: null,
  mistakes: null,
  mkLoading: false,
  mkError: "",
  students: null,
  studentsLoading: false,
  studentsError: ""
};

/* ---------- النصوص ---------- */
const MF_T = {
  ar: {
    brandName: "إتقان",
    brandSub: "مؤسسة تحفيظ القرآن الكريم",
    navHome: "الرئيسية",
    navGuide: "الدليل",
    navMushaf: "المصحف",
    login: "دخول",
    account: "حسابي",
    eyebrow: "قراءة وسماع",
    h1: "المصحف",
    lead: "نص عثماني، تلاوة آية بآية، وانتقال بالسورة والجزء والآية.",
    tabIndex: "السور",
    tabMistakes: "أخطائي",
    tabMistakesStaff: "مصحف الأخطاء",
    searchPh: "ابحث باسم السورة أو رقمها",
    searchEmpty: "لا توجد سورة بهذا الاسم أو الرقم.",
    surah: "السورة",
    juz: "الجزء",
    ayah: "الآية",
    meccan: "مكية",
    medinan: "مدنية",
    ayahUnit: "آية",
    resumeLbl: "متابعة القراءة",
    resumeGo: "أكمل القراءة",
    resumeMark: "متابعة",
    playSurah: "تشغيل السورة",
    play: "تشغيل",
    pause: "إيقاف مؤقت",
    stop: "إيقاف",
    continuous: "تشغيل متصل",
    continuousShort: "متصل",
    loading: "جارٍ تحميل السورة…",
    loadErr: "تعذر تحميل السورة. تأكد من اتصالك بالإنترنت ثم أعد المحاولة.",
    retry: "إعادة المحاولة",
    audioErr: "تعذر تشغيل التلاوة. تأكد من اتصالك بالإنترنت.",
    back: "رجوع",
    prevSurah: "السورة السابقة",
    nextSurah: "السورة التالية",
    endOfMushaf: "تمت آخر سورة في المصحف.",
    mkEyebrow: "متابعة الحفظ",
    mkTitle: "مصحف الأخطاء",
    mkWhoSelf: "أخطاؤك المسجلة في جلسات التسميع.",
    mkPick: "اختر طالبًا",
    mkEmpty: "لا توجد أخطاء مسجلة بعد.",
    mkEmptyHint: "ستظهر هنا الأخطاء التي يسجلها معلمك في جلسات التسميع.",
    mkErr: "تعذر تحميل الأخطاء. جرّب تاني.",
    mkTotal: "إجمالي الأخطاء",
    mkAyahs: "آية متكررة",
    mkSurahs: "سورة فيها أخطاء",
    mkTop: "الأكثر تكرارًا",
    mkJump: "اضغط على أي خطأ للانتقال إلى الآية في المصحف.",
    student: "الطالب",
    teacher: "المعلم",
    footerNote: "النص العثماني والتلاوة من api.alquran.cloud — القارئ مشاري العفاسي.",
    sev: { memory: "حفظ", tashkeel: "تشكيل", tajweed: "تجويد", hesitation: "تردد" }
  },
  en: {
    brandName: "Itqan",
    brandSub: "Qur'an memorization foundation",
    navHome: "Home",
    navGuide: "Guide",
    navMushaf: "Mushaf",
    login: "Sign in",
    account: "My account",
    eyebrow: "Reading & listening",
    h1: "Mushaf",
    lead: "Uthmani text, ayah-by-ayah recitation, and navigation by surah, juz and ayah.",
    tabIndex: "Surahs",
    tabMistakes: "My mistakes",
    tabMistakesStaff: "Mistakes mushaf",
    searchPh: "Search by surah name or number",
    searchEmpty: "No surah matches that name or number.",
    surah: "Surah",
    juz: "Juz",
    ayah: "Ayah",
    meccan: "Meccan",
    medinan: "Medinan",
    ayahUnit: "ayahs",
    resumeLbl: "Continue reading",
    resumeGo: "Resume",
    resumeMark: "Resume",
    playSurah: "Play surah",
    play: "Play",
    pause: "Pause",
    stop: "Stop",
    continuous: "Continuous",
    continuousShort: "Auto",
    loading: "Loading the surah…",
    loadErr: "The surah could not be loaded. Check your connection and try again.",
    retry: "Try again",
    audioErr: "The recitation could not play. Check your connection.",
    back: "Back",
    prevSurah: "Previous surah",
    nextSurah: "Next surah",
    endOfMushaf: "This is the last surah of the mushaf.",
    mkEyebrow: "Memorization follow-up",
    mkTitle: "Mistakes mushaf",
    mkWhoSelf: "The mistakes recorded in your recitation sessions.",
    mkPick: "Choose a student",
    mkEmpty: "No recorded mistakes yet.",
    mkEmptyHint: "Mistakes your teacher records in recitation sessions will show up here.",
    mkErr: "The mistakes could not be loaded. Try again.",
    mkTotal: "Total mistakes",
    mkAyahs: "repeated ayahs",
    mkSurahs: "surahs with mistakes",
    mkTop: "Most repeated",
    mkJump: "Tap a mistake to open that ayah in the mushaf.",
    student: "Student",
    teacher: "Teacher",
    footerNote: "Uthmani text and recitation from api.alquran.cloud — reciter Mishary Alafasy.",
    sev: { memory: "Memory", tashkeel: "Vocalisation", tajweed: "Tajweed", hesitation: "Hesitation" }
  }
};

function mfT(key) {
  const pack = isEN() ? MF_T.en : MF_T.ar;
  return pack[key] !== undefined ? pack[key] : MF_T.ar[key];
}

/* ---------- أدوات صغيرة ---------- */
function mfNum(n) { return isEN() ? String(n) : mfArNum(n); }
function mfArNum(n) {
  return String(n).split("").map(function (c) {
    const d = c.charCodeAt(0) - 48;
    return (d >= 0 && d <= 9) ? MF_AR_DIGITS.charAt(d) : c;
  }).join("");
}
function mfStripDiac(t) {
  return String(t || "").replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0610-\u061A]/g, "").replace(/ٱ/g, "ا").trim();
}
function mfSurah(n) {
  for (let i = 0; i < SURAHS.length; i++) { if (SURAHS[i][0] === n) { return SURAHS[i]; } }
  return null;
}
function mfName(n) {
  const s = mfSurah(n);
  if (!s) { return ""; }
  return isEN() ? s[2] : s[1];
}
function mfSubName(n) {
  const s = mfSurah(n);
  if (!s) { return ""; }
  return isEN() ? s[3] : s[2];
}
function mfTypeLabel(s) { return s[4] === "M" ? mfT("meccan") : mfT("medinan"); }

/* رقم الآية العام (١..٦٢٣٦) */
const MF_OFFSET = (function () {
  const out = [0];
  let acc = 0;
  for (let i = 0; i < SURAHS.length; i++) { out.push(acc); acc += SURAHS[i][5]; }
  return out;
})();
function mfGlobal(surah, ayah) { return MF_OFFSET[surah] + ayah; }

/* ---------- الكاش المحلي ---------- */
function mfCacheKey(n) { return MF_CACHE_PREFIX + n; }
function mfCacheGet(n) {
  try {
    const raw = localStorage.getItem(mfCacheKey(n));
    if (!raw) { return null; }
    const o = JSON.parse(raw);
    if (!o || !o.at || !Array.isArray(o.ayahs) || !o.ayahs.length) { return null; }
    if (Date.now() - o.at > MF_CACHE_TTL) { return null; }
    return o;
  } catch (e) { return null; }
}
function mfCachePut(n, ayahs) {
  try {
    localStorage.setItem(mfCacheKey(n), JSON.stringify({ at: Date.now(), n: n, ayahs: ayahs }));
    mfCachePrune();
  } catch (e) {
    try { mfCachePrune(true); } catch (e2) { /* تجاهل */ }
  }
}
function mfCachePrune(force) {
  const keys = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.indexOf(MF_CACHE_PREFIX) === 0) {
      let at = 0;
      try { at = JSON.parse(localStorage.getItem(k) || "{}").at || 0; } catch (e) { at = 0; }
      keys.push({ k: k, at: at });
    }
  }
  const max = force ? Math.max(4, MF_CACHE_MAX - 6) : MF_CACHE_MAX;
  if (keys.length <= max) { return; }
  keys.sort(function (a, b) { return a.at - b.at; });
  const drop = keys.length - max;
  for (let i = 0; i < drop; i++) { localStorage.removeItem(keys[i].k); }
}

/* ---------- موضع القراءة ---------- */
function mfSavePos(surah, ayah) {
  try {
    localStorage.setItem(MF_POS_KEY, JSON.stringify({ s: surah, a: ayah, t: Date.now() }));
  } catch (e) { /* تجاهل */ }
}
function mfLoadPos() {
  try {
    const o = JSON.parse(localStorage.getItem(MF_POS_KEY) || "null");
    if (o && o.s >= 1 && o.s <= 114 && o.a >= 1) { return o; }
  } catch (e) { /* تجاهل */ }
  return null;
}

/* ---------- اللغة ---------- */
function paintI18n() {
  document.querySelectorAll("[data-i18n]").forEach(function (node) {
    const key = node.getAttribute("data-i18n");
    if (MF_T.ar[key] !== undefined || MF_T.en[key] !== undefined) { node.textContent = mfT(key); }
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(function (node) {
    node.setAttribute("aria-label", mfT(node.getAttribute("data-i18n-aria")));
  });
  const search = el("searchInput");
  if (search) { search.setAttribute("placeholder", mfT("searchPh")); }
  const player = el("player");
  if (player) { player.setAttribute("aria-label", isEN() ? "Player" : "المشغّل"); }
}

function onLangChanged() {
  refreshAll();
}

function refreshAll() {
  paintI18n();
  paintAuth();
  paintTabs();
  paintFacts();
  paintJuzChips();
  paintSurahOptions();
  paintJuzOptions();
  renderView();
  paintPlayer();
}

/* ---------- الرأس: حساب / دخول ---------- */
function paintAuth() {
  const link = el("authLink");
  if (!link) { return; }
  if (MF.session && state.user) {
    link.textContent = String(state.user.name || "").trim() || mfT("account");
    link.setAttribute("href", homeForRoles());
  } else {
    link.textContent = mfT("login");
    link.setAttribute("href", "index.html");
  }
}

/* ---------- التبويبات ---------- */
function paintTabs() {
  const tab = el("tabMistakes");
  if (!tab) { return; }
  const show = MF.session && (MF.staff || MF.student);
  tab.classList.toggle("hidden", !show);
  tab.textContent = MF.staff ? mfT("tabMistakesStaff") : mfT("tabMistakes");
  const tabs = el("mfTabs");
  if (tabs) { tabs.classList.toggle("hidden", !show || MF.view === "read"); }
  document.querySelectorAll("#mfTabs [data-tab]").forEach(function (b) {
    b.classList.toggle("on", b.getAttribute("data-tab") === (MF.view === "read" ? "index" : MF.view));
  });
}

/* ---------- فهرس السور ---------- */
function mfMatches() {
  const q = MF.q.trim();
  if (!q) { return SURAHS.slice(); }
  const lower = q.toLowerCase();
  const digits = q.replace(/[٠-٩]/g, function (d) { return String(MF_AR_DIGITS.indexOf(d)); }).replace(/\s/g, "");
  const bareQ = mfStripDiac(q);
  return SURAHS.filter(function (s) {
    if (String(s[0]) === digits) { return true; }
    if (s[1].indexOf(q) !== -1) { return true; }
    if (bareQ && mfStripDiac(s[1]).indexOf(bareQ) !== -1) { return true; }
    if (s[2].toLowerCase().indexOf(lower) !== -1) { return true; }
    if (s[3].toLowerCase().indexOf(lower) !== -1) { return true; }
    return false;
  });
}

function paintFacts() {
  const box = el("mfFacts");
  if (!box) { return; }
  const ayahs = SURAHS.reduce(function (a, s) { return a + s[5]; }, 0);
  const parts = isEN()
    ? [SURAHS.length + " surahs", JUZ.length + " juz", ayahs.toLocaleString("en-US") + " ayahs"]
    : [mfNum(SURAHS.length) + " سورة", mfNum(JUZ.length) + " جزءًا", mfNum(ayahs) + " آية"];
  box.innerHTML = parts.map(function (p, i) {
    return (i ? "<i></i>" : "") + "<span>" + esc(p) + "</span>";
  }).join("");
}

function paintJuzChips() {
  const box = el("juzChips");
  if (!box) { return; }
  let h = "";
  for (let i = 0; i < JUZ.length; i++) {
    h += '<button type="button" data-juz="' + (i + 1) + '">' + mfT("juz") + " " + mfNum(i + 1) + "</button>";
  }
  box.innerHTML = h;
}

function paintIndex() {
  const box = el("surahGrid");
  if (!box) { return; }
  const list = mfMatches();
  MF.pos = mfLoadPos();
  box.innerHTML = list.map(mfCardHTML).join("");
  const empty = el("searchEmpty");
  if (empty) {
    empty.textContent = mfT("searchEmpty");
    empty.classList.toggle("hidden", list.length > 0);
  }
  const count = el("searchCount");
  if (count) {
    if (!MF.q.trim()) {
      count.textContent = "";
    } else {
      count.textContent = isEN()
        ? list.length + (list.length === 1 ? " surah" : " surahs")
        : mfNum(list.length) + " سورة";
    }
  }
  const clear = el("searchClear");
  if (clear) { clear.classList.toggle("hidden", !MF.q.trim()); }
  paintResume();
}

function mfCardHTML(s) {
  const n = s[0];
  const mk = MF.mistakes && MF.mistakes.bySurah[n] ? MF.mistakes.bySurah[n] : 0;
  const primary = isEN() ? s[2] : s[1];
  const secondary = isEN() ? s[1] : s[2];
  const meta = mfTypeLabel(s) + " • " + mfNum(s[5]) + " " + mfT("ayahUnit");
  const here = MF.pos && MF.pos.s === n;
  return '<button type="button" class="mf-card" data-surah="' + n + '">' +
    '<span class="n">' + mfNum(n) + "</span>" +
    '<span class="nm"><span class="p1"' + (isEN() ? "" : ' dir="rtl"') + ">" + esc(primary) + "</span>" +
    '<span class="p2"' + (isEN() ? ' dir="rtl"' : "") + ">" + esc(secondary) + "</span></span>" +
    '<span class="mt">' + esc(meta) +
    (mk ? '<span class="mk">' + (isEN() ? mk + " mistakes" : mfNum(mk) + " خطأ") + "</span>" : "") +
    (here ? '<span class="mk go">' + esc(mfT("resumeMark")) + "</span>" : "") +
    "</span></button>";
}

function paintResume() {
  const box = el("resumeStrip");
  if (!box) { return; }
  const pos = mfLoadPos();
  if (!pos) { box.innerHTML = ""; return; }
  const s = mfSurah(pos.s);
  if (!s) { box.innerHTML = ""; return; }
  box.innerHTML = '<div class="mf-resume">' +
    '<div><div class="lbl">' + esc(mfT("resumeLbl")) + "</div>" +
    '<div class="t">' + esc(mfName(pos.s)) + "</div>" +
    '<div class="s">' + esc(mfT("ayah")) + " " + mfNum(pos.a) + " • " + esc(mfTypeLabel(s)) + "</div></div>" +
    '<div class="go"><button type="button" class="btn-solid" data-surah="' + pos.s + '" data-ayah="' + pos.a + '">' + esc(mfT("resumeGo")) + "</button></div>" +
    "</div>";
}

/* ---------- قوائم الانتقال ---------- */
function paintSurahOptions() {
  const sel = el("navSurah");
  if (!sel) { return; }
  sel.innerHTML = SURAHS.map(function (s) {
    return '<option value="' + s[0] + '">' + mfArNum(s[0]) + " — " + esc(isEN() ? s[2] : s[1]) + "</option>";
  }).join("");
  if (MF.surah) { sel.value = String(MF.surah); }
}
function paintJuzOptions() {
  const sel = el("navJuz");
  if (!sel) { return; }
  sel.innerHTML = JUZ.map(function (j, i) {
    return '<option value="' + (i + 1) + '">' + mfNum(i + 1) + "</option>";
  }).join("");
  const j = mfJuzOf(MF.surah, MF.current);
  if (j) { sel.value = String(j); }
}
function paintAyahOptions() {
  const sel = el("navAyah");
  if (!sel) { return; }
  const count = MF.ayahs ? MF.ayahs.length : (mfSurah(MF.surah) ? mfSurah(MF.surah)[5] : 0);
  let h = "";
  for (let i = 1; i <= count; i++) { h += '<option value="' + i + '">' + mfNum(i) + "</option>"; }
  sel.innerHTML = h;
  if (MF.current) { sel.value = String(MF.current); }
}
function mfJuzOf(surah, ayah) {
  if (!surah) { return 0; }
  let out = 1;
  for (let i = 0; i < JUZ.length; i++) {
    const j = JUZ[i];
    if (surah > j[0] || (surah === j[0] && ayah >= j[1])) { out = i + 1; }
  }
  return out;
}

/* ---------- عرض السورة ---------- */
function renderView() {
  const top = el("mfTop");
  if (top) {
    top.classList.toggle("hidden", MF.view === "read");
    top.classList.toggle("compact", MF.view === "mistakes");
  }
  const hero = document.querySelector(".mf-hero");
  if (hero) { hero.classList.toggle("hidden", MF.view !== "index"); }
  el("viewIndex").classList.toggle("hidden", MF.view !== "index");
  el("viewRead").classList.toggle("hidden", MF.view !== "read");
  el("viewMistakes").classList.toggle("hidden", MF.view !== "mistakes");
  if (MF.view === "index") { paintIndex(); }
  if (MF.view === "read") { paintReadHead(); }
  if (MF.view === "mistakes") { paintMistakes(); }
}

function paintReadHead() {
  const s = mfSurah(MF.surah);
  if (!s) { return; }
  el("readTitle").textContent = mfName(MF.surah);
  el("readSub").textContent = mfSubName(MF.surah) + " • " + mfTypeLabel(s) + " • " + mfNum(s[5]) + " " + mfT("ayahUnit");
  const j = mfJuzOf(MF.surah, MF.current || 1);
  el("readEyebrow").textContent = mfT("juz") + " " + mfNum(j) + " • " + mfT("surah") + " " + mfNum(MF.surah);
  el("navSurah").value = String(MF.surah);
  const js = el("navJuz");
  if (js) { js.value = String(j); }
  paintAyahOptions();
  if (MF.ayahs) { paintAyahs(); }
}

function paintAyahs() {
  const box = el("readBody");
  if (!box) { return; }
  if (MF.loading) {
    box.innerHTML = '<div class="mf-skel">' +
      '<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>' +
      '<div class="skeleton"></div><div class="skeleton"></div></div>';
    return;
  }
  if (MF.error) {
    box.innerHTML = '<div class="mf-note card">' +
      '<div class="alert" style="margin:0 0 12px;">' + esc(MF.error) + "</div>" +
      '<button type="button" class="btn-mini" data-retry="1">' + esc(mfT("retry")) + "</button></div>";
    return;
  }
  if (!MF.ayahs) { return; }
  let h = '<div class="mf-text">';
  if (MF.surah !== 1 && MF.surah !== 9) {
    h += '<div class="mf-basmala" dir="rtl">' + esc(BASMALA) + "</div>";
  }
  h += '<div class="mf-ayahs" dir="rtl">';
  for (let i = 0; i < MF.ayahs.length; i++) { h += mfAyahHTML(MF.ayahs[i]); }
  h += "</div>";
  h += '<div class="mf-end">' + mfEndHTML() + "</div>";
  h += "</div>";
  box.innerHTML = h;
  mfMarkCurrent();
}

function mfAyahHTML(a) {
  const key = MF.surah + ":" + a.n;
  const mk = MF.mistakes && MF.mistakes.byAyah[key] ? MF.mistakes.byAyah[key] : null;
  const label = mfT("play") + " " + mfT("ayah") + " " + mfNum(a.n);
  return '<p class="mf-ayah" id="ay-' + a.n + '" data-a="' + a.n + '">' +
    '<span class="at">' + esc(a.t) + "</span>" +
    '<button type="button" class="an" data-play="' + a.n + '" aria-label="' + esc(label) + '" title="' + esc(label) + '">' + mfArNum(a.n) + "</button>" +
    (mk ? '<span class="am" title="' + esc(mfMistakeLine(mk)) + '">' + mfArNum(mk.count) + "</span>" : "") +
    "</p>";
}

function mfEndHTML() {
  const prev = MF.surah > 1 ? '<button type="button" data-surah="' + (MF.surah - 1) + '">' + esc(mfT("prevSurah")) + "</button>" : "<span></span>";
  const next = MF.surah < 114 ? '<button type="button" class="solid" data-surah="' + (MF.surah + 1) + '">' + esc(mfT("nextSurah")) + "</button>" : '<span class="tiny muted">' + esc(mfT("endOfMushaf")) + "</span>";
  return prev + next;
}

function mfMarkCurrent() {
  document.querySelectorAll("#readBody .mf-ayah").forEach(function (p) {
    const a = Number(p.getAttribute("data-a"));
    p.classList.toggle("cur", a === MF.current);
    p.classList.toggle("on", MF.playing > 0 && MF.playingSurah === MF.surah && a === MF.playing);
  });
}

function mfScrollToAyah(n, smooth, block) {
  const node = el("ay-" + n);
  if (!node) { return; }
  node.scrollIntoView({ block: block || "center", behavior: smooth ? "smooth" : "auto" });
}

/* أثناء التلاوة: نمرّر بالحد الأدنى حتى تبقى الآية ظاهرة فوق شريط المشغّل. */
function mfFollowAyah(n) {
  const node = el("ay-" + n);
  if (!node) { return; }
  const player = el("player");
  const ph = (player && !player.classList.contains("hidden")) ? player.getBoundingClientRect().height : 0;
  const topLimit = 104;
  const bottomLimit = window.innerHeight - ph - 22;
  const r = node.getBoundingClientRect();
  if (r.height > bottomLimit - topLimit) {
    if (r.top < topLimit || r.bottom > bottomLimit) {
      window.scrollBy({ top: r.top - topLimit - 8, behavior: "smooth" });
    }
    return;
  }
  if (r.top < topLimit) { window.scrollBy({ top: r.top - topLimit - 8, behavior: "smooth" }); return; }
  if (r.bottom > bottomLimit) { window.scrollBy({ top: r.bottom - bottomLimit + 14, behavior: "smooth" }); }
}

/* نمرّر للآية فقط لو مش ظاهرة، فالتمرير مش بيزحّ رأس السورة من مكانه. */
function mfEnsureVisible(n, smooth) {
  const node = el("ay-" + n);
  if (!node) { return; }
  const r = node.getBoundingClientRect();
  if (r.top >= 96 && r.bottom <= window.innerHeight - 130) { return; }
  node.scrollIntoView({ block: "center", behavior: smooth ? "smooth" : "auto" });
}

/* الموضع الصحيح للتمرير لا يتحقق قبل تحميل خط المصحف، فنعيده بعد جاهزية الخط. */
function mfScrollWhenReady(n) {
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { mfEnsureVisible(n, false); });
  }
}

/* ---------- تحميل نص السورة ---------- */
async function openSurah(surah, ayah, opts) {
  const options = opts || {};
  surah = Number(surah);
  if (!surah || surah < 1 || surah > 114) { return; }
  const info = mfSurah(surah);
  const target = Math.max(1, Math.min(Number(ayah) || 1, info[5]));
  const cached = mfCacheGet(surah);

  MF.surah = surah;
  MF.current = target;
  MF.view = "read";
  MF.error = "";
  MF.ayahs = cached ? cached.ayahs : null;
  MF.loading = !cached;
  MF.seq++;
  const seq = MF.seq;

  mfSavePos(surah, target);
  paintTabs();
  renderView();
  if (options.scroll !== false) { window.scrollTo(0, 0); }

  if (cached) {
    paintReadHead();
    if (options.scroll !== false) { mfEnsureVisible(target, false); mfScrollWhenReady(target); }
    if (options.autoplay) { playAyah(surah, target); }
    return;
  }

  paintAyahs();
  try {
    const ayahs = await mfFetchSurah(surah);
    if (seq !== MF.seq) { return; }
    MF.ayahs = ayahs;
    MF.loading = false;
    MF.error = "";
    mfCachePut(surah, ayahs);
    paintReadHead();
    if (options.scroll !== false) { mfEnsureVisible(target, false); mfScrollWhenReady(target); }
    if (options.autoplay) { playAyah(surah, target); }
  } catch (e) {
    if (seq !== MF.seq) { return; }
    MF.loading = false;
    MF.ayahs = null;
    MF.error = mfT("loadErr");
    paintAyahs();
  }
}

async function mfFetchSurah(surah) {
  const res = await fetch(MF_API + surah + "/quran-uthmani", { cache: "no-store" });
  if (!res.ok) { throw new Error("HTTP " + res.status); }
  const json = await res.json();
  if (!json || json.status !== "OK" || !json.data || !Array.isArray(json.data.ayahs) || !json.data.ayahs.length) {
    throw new Error("BAD_RESPONSE");
  }
  const out = json.data.ayahs.map(function (a, i) {
    return {
      n: Number(a.numberInSurah) || (i + 1),
      g: Number(a.number) || mfGlobal(surah, i + 1),
      t: String(a.text || "").replace(/^\uFEFF/, "").trim(),
      j: Number(a.juz) || 0,
      p: Number(a.page) || 0
    };
  });
  if (surah !== 1 && surah !== 9 && out.length) { out[0].t = mfStripBasmala(out[0].t); }
  return out;
}

/* فصل البسملة عن أول آية (واجهة alquran.cloud تلصقها بأول آية) */
function mfStripBasmala(txt) {
  const target = "بسماللهالرحمنالرحيم";
  const isDiac = function (ch) { return /[\u064B-\u065F\u0670\u06D6-\u06ED\u0610-\u061A]/.test(ch); };
  let acc = "";
  const map = [];
  for (let i = 0; i < txt.length && acc.length < target.length; i++) {
    const ch = txt[i];
    if (isDiac(ch) || ch === " " || ch === "\u00A0" || ch === "\u200F") { continue; }
    acc += ch === "ٱ" ? "ا" : ch;
    map.push(i);
  }
  if (acc !== target || !map.length) { return txt; }
  let cut = map[map.length - 1] + 1;
  while (cut < txt.length && (isDiac(txt[cut]) || txt[cut] === " ")) { cut++; }
  return txt.slice(cut).trim();
}

/* ---------- التلاوة ---------- */
function playAyah(surah, ayah) {
  const audio = el("audio");
  if (!audio) { return; }
  surah = Number(surah);
  ayah = Number(ayah);
  if (!surah || !ayah) { return; }
  MF.playingSurah = surah;
  MF.playing = ayah;
  MF.audioState = "loading";
  audio.src = MF_AUDIO + mfGlobal(surah, ayah) + ".mp3";
  const p = audio.play();
  if (p && typeof p.catch === "function") {
    p.catch(function () {
      MF.audioState = "paused";
      paintPlayer();
      mfMarkCurrent();
    });
  }
  mfShowPlayer();
  mfSavePos(surah, ayah);
  MF.current = surah === MF.surah ? ayah : MF.current;
  paintPlayer();
  mfMarkCurrent();
  if (surah === MF.surah) { mfFollowAyah(ayah); }
}

function mfTogglePlay() {
  const audio = el("audio");
  if (!audio) { return; }
  if (!MF.playing) {
    playAyah(MF.surah || 1, MF.current || 1);
    return;
  }
  if (audio.paused) {
    audio.play().catch(function () { toast(mfT("audioErr"), "err"); });
  } else {
    audio.pause();
  }
}

function mfStop() {
  const audio = el("audio");
  if (!audio) { return; }
  audio.pause();
  try { audio.removeAttribute("src"); audio.load(); } catch (e) { /* تجاهل */ }
  MF.playing = 0;
  MF.audioState = "idle";
  const bar = el("progBar");
  if (bar) { bar.style.width = "0%"; }
  paintPlayer();
  mfMarkCurrent();
}

function mfStep(dir) {
  if (!MF.playing) {
    playAyah(MF.surah || 1, MF.current || 1);
    return;
  }
  let s = MF.playingSurah;
  let a = MF.playing + dir;
  const count = mfSurah(s) ? mfSurah(s)[5] : 0;
  if (a < 1) {
    if (s <= 1) { mfStop(); return; }
    s -= 1;
    a = mfSurah(s)[5];
  } else if (a > count) {
    if (s >= 114) { mfStop(); toast(mfT("endOfMushaf")); return; }
    s += 1;
    a = 1;
  }
  if (s !== MF.surah) {
    openSurah(s, a, { autoplay: true });
  } else {
    playAyah(s, a);
  }
}

function mfShowPlayer() {
  const p = el("player");
  if (!p) { return; }
  p.classList.remove("hidden");
  document.body.classList.add("has-player");
}

function paintPlayer() {
  const p = el("player");
  if (!p || p.classList.contains("hidden")) { return; }
  const audio = el("audio");
  const playing = Boolean(MF.playing);
  const title = el("pTitle");
  const sub = el("pSub");
  if (title) {
    title.textContent = playing
      ? mfName(MF.playingSurah) + " — " + mfT("ayah") + " " + mfNum(MF.playing)
      : mfT("stop");
  }
  if (sub) {
    sub.textContent = isEN() ? MF_RECITER_EN : MF_RECITER_AR;
  }
  const btn = el("pPlay");
  if (btn) {
    const isPlaying = audio && !audio.paused && MF.playing;
    btn.innerHTML = isPlaying
      ? '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="4" height="14" rx="1"/><rect x="13.5" y="5" width="4" height="14" rx="1"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>';
    btn.setAttribute("aria-label", isPlaying ? mfT("pause") : mfT("play"));
  }
  const stop = el("pStop");
  if (stop) { stop.setAttribute("aria-label", mfT("stop")); }
  const prev = el("pPrev");
  if (prev) { prev.setAttribute("aria-label", mfT("prevSurah")); }
  const next = el("pNext");
  if (next) { next.setAttribute("aria-label", mfT("nextSurah")); }
  if (!playing) {
    const bar = el("progBar");
    if (bar) { bar.style.width = "0%"; }
  }
}

function mfBindAudio() {
  const audio = el("audio");
  if (!audio) { return; }
  audio.addEventListener("play", function () { MF.audioState = "playing"; paintPlayer(); });
  audio.addEventListener("pause", function () { if (MF.playing) { MF.audioState = "paused"; } paintPlayer(); });
  audio.addEventListener("timeupdate", function () {
    const bar = el("progBar");
    if (!bar) { return; }
    const d = audio.duration;
    bar.style.width = (d && isFinite(d)) ? Math.min(100, (audio.currentTime / d) * 100) + "%" : "0%";
  });
  audio.addEventListener("ended", function () {
    if (MF.continuous) { mfStep(1); }
    else { MF.audioState = "paused"; paintPlayer(); }
  });
  audio.addEventListener("error", function () {
    if (!MF.playing) { return; }
    toast(mfT("audioErr"), "err");
    mfStop();
  });
}

/* ---------- مصحف الأخطاء ---------- */
function mfIsStaff() { return roleList(state.user).some(function (r) { return MF_STAFF_ROLES.indexOf(r) !== -1; }); }
function mfIsStudent() { return roleList(state.user).indexOf("student") !== -1; }

function mfLoadMistakes(studentId) {
  if (!studentId) { return; }
  MF.mkLoading = true;
  MF.mkError = "";
  paintMistakes();
  api("getStudentMistakes", { studentId: studentId }).then(function (data) {
    MF.mistakes = mfBuildMistakes(data, studentId);
    MF.mkLoading = false;
    if (MF.view === "index") { paintIndex(); }
    if (MF.view === "read") { paintAyahs(); }
    paintMistakes();
  }).catch(function (e) {
    MF.mkLoading = false;
    MF.mistakes = null;
    MF.mkError = (e && e.message) ? e.message : mfT("mkErr");
    paintMistakes();
  });
}

function mfBuildMistakes(data, studentId) {
  const list = (data && Array.isArray(data.mistakes)) ? data.mistakes : [];
  const groups = {};
  const byAyah = {};
  const bySurah = {};
  list.forEach(function (m) {
    const s = Number(m.surahNumber || m.surah_number || 0);
    const a = Number(m.ayahNumber || m.ayah_number || 0);
    if (!s || !a || !mfSurah(s)) { return; }
    const key = s + ":" + a;
    if (!groups[key]) {
      groups[key] = { s: s, a: a, count: 0, sev: {}, note: "", date: "", teacher: "" };
    }
    const g = groups[key];
    g.count += 1;
    const sev = String(m.severity || "").toLowerCase();
    const sevKey = ["memory", "tashkeel", "tajweed", "hesitation"].indexOf(sev) !== -1 ? sev : "memory";
    g.sev[sevKey] = (g.sev[sevKey] || 0) + 1;
    const date = String(m.date || "");
    if (!g.date || date > g.date) {
      g.date = date;
      g.note = String(m.note || "");
      g.teacher = String(m.teacherName || "");
    }
    byAyah[key] = g;
    bySurah[s] = (bySurah[s] || 0) + 1;
  });
  const rows = Object.keys(groups).map(function (k) { return groups[k]; });
  rows.sort(function (x, y) {
    if (y.count !== x.count) { return y.count - x.count; }
    if (x.s !== y.s) { return x.s - y.s; }
    return x.a - y.a;
  });
  const total = rows.reduce(function (acc, g) { return acc + g.count; }, 0);
  return {
    studentId: (data && data.studentId) || studentId,
    total: total,
    rows: rows,
    byAyah: byAyah,
    bySurah: bySurah
  };
}

function mfMistakeLine(g) {
  const sev = mfSevLabel(g);
  return mfName(g.s) + " — " + mfT("ayah") + " " + mfNum(g.a) + " • " + sev + " • " + g.count;
}
function mfSevLabel(g) {
  const sev = mfT("sev");
  let best = "", bestN = 0;
  Object.keys(g.sev).forEach(function (k) {
    if (g.sev[k] > bestN) { bestN = g.sev[k]; best = k; }
  });
  return sev[best] || sev.memory;
}

function paintMistakes() {
  const who = el("mkWho");
  const body = el("mkBody");
  if (!body) { return; }
  const viewer = MF.viewer;
  if (who) {
    who.textContent = viewer
      ? (viewer.isSelf ? mfT("mkWhoSelf") : (isEN() ? "Mistakes of: " : "أخطاء الطالب: ") + viewer.name)
      : mfT("mkWhoSelf");
  }
  mfPaintStudentPicker();

  if (MF.staff && !viewer) {
    body.innerHTML = '<div class="mf-note"><div class="empty">' + esc(mfT("mkPick")) + "</div></div>";
    return;
  }
  if (MF.mkLoading) {
    body.innerHTML = '<div class="mf-skel"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>';
    return;
  }
  if (MF.mkError) {
    body.innerHTML = '<div class="mf-note card"><div class="alert" style="margin:0 0 12px;">' + esc(MF.mkError) + "</div>" +
      '<button type="button" class="btn-mini" data-mkretry="1">' + esc(mfT("retry")) + "</button></div>";
    return;
  }
  if (!MF.mistakes) {
    body.innerHTML = '<div class="mf-note"><div class="empty">' + esc(mfT("mkPick")) + "</div></div>";
    return;
  }
  if (!MF.mistakes.total) {
    body.innerHTML = '<div class="mf-note card"><div class="empty" style="padding:30px 12px 10px;">' +
      '<div style="font-family:var(--font-display);font-size:20px;color:var(--green);margin-bottom:8px;">' + esc(mfT("mkEmpty")) + "</div>" +
      '<div class="tiny">' + esc(mfT("mkEmptyHint")) + "</div></div></div>";
    return;
  }
  const surahsWith = Object.keys(MF.mistakes.bySurah).length;
  let h = '<div class="mf-stats">' +
    mfStat(mfNum(MF.mistakes.total), mfT("mkTotal")) +
    mfStat(mfNum(MF.mistakes.rows.length), mfT("mkAyahs")) +
    mfStat(mfNum(surahsWith), mfT("mkSurahs")) +
    mfStat(esc(mfSevLabel(MF.mistakes.rows[0])), mfT("mkTop")) +
    "</div>";
  h += '<div class="tiny muted" style="margin:10px 2px 0;">' + esc(mfT("mkJump")) + "</div>";
  h += '<div class="mf-mk-list">';
  h += MF.mistakes.rows.map(function (g) {
    const sev = mfSevLabel(g);
    const bits = [];
    if (g.note) { bits.push("<bdi>" + esc(g.note) + "</bdi>"); }
    if (g.date) { bits.push("<bdi>" + esc(g.date) + "</bdi>"); }
    if (g.teacher) { bits.push(esc(mfT("teacher")) + ": <bdi>" + esc(g.teacher) + "</bdi>"); }
    return '<button type="button" class="mf-mk-row" data-jump-s="' + g.s + '" data-jump-a="' + g.a + '">' +
      '<span class="w"><b><bdi>' + esc(mfName(g.s)) + "</bdi></b> — " + esc(mfT("ayah")) + " " + mfNum(g.a) +
      '<span class="sev">' + esc(sev) + "</span></span>" +
      '<span class="c">×' + mfNum(g.count) + "</span>" +
      '<span class="d">' + (bits.length ? bits.join(" • ") : "") + "</span></button>";
  }).join("");
  h += "</div>";
  body.innerHTML = h;
}

function mfStat(v, l) {
  return '<div class="mf-stat"><div class="v">' + v + '</div><div class="l">' + esc(l) + "</div></div>";
}

function mfPaintStudentPicker() {
  const wrap = el("mkPickWrap");
  const sel = el("mkStudent");
  if (!wrap || !sel) { return; }
  if (!MF.staff) { wrap.classList.add("hidden"); return; }
  wrap.classList.remove("hidden");
  if (MF.studentsLoading) {
    sel.innerHTML = '<option value="">…</option>';
    return;
  }
  if (!MF.students || !MF.students.length) {
    sel.innerHTML = '<option value="">' + esc(MF.studentsError || mfT("mkPick")) + "</option>";
    return;
  }
  let h = '<option value="">' + esc(mfT("mkPick")) + "</option>";
  h += MF.students.map(function (u) {
    const code = u.studentCode ? " (" + u.studentCode + ")" : "";
    return '<option value="' + esc(u.id) + '">' + esc(u.name || "") + esc(code) + "</option>";
  }).join("");
  sel.innerHTML = h;
  if (MF.viewer && !MF.viewer.isSelf) { sel.value = String(MF.viewer.id); }
}

function mfLoadStudents() {
  if (MF.students || MF.studentsLoading) { return; }
  MF.studentsLoading = true;
  MF.studentsError = "";
  mfPaintStudentPicker();
  api("bootstrap", {}).then(function (data) {
    const users = (data && Array.isArray(data.users)) ? data.users : [];
    const students = users.filter(function (u) {
      return roleList(u).indexOf("student") !== -1 && String(u.status || "active") !== "pending_approval";
    });
    students.sort(function (a, b) { return String(a.name || "").localeCompare(String(b.name || ""), "ar"); });
    MF.students = students;
    MF.studentsLoading = false;
    mfPaintStudentPicker();
    const saved = mfLoadStudentId();
    if (saved && !MF.viewer) {
      for (let i = 0; i < students.length; i++) {
        if (String(students[i].id) === String(saved)) {
          mfPickStudent(students[i]);
          break;
        }
      }
    }
  }).catch(function (e) {
    MF.studentsLoading = false;
    MF.students = null;
    MF.studentsError = (e && e.message) ? e.message : mfT("mkErr");
    mfPaintStudentPicker();
  });
}

function mfLoadStudentId() {
  try { return localStorage.getItem(MF_STUDENT_KEY) || ""; } catch (e) { return ""; }
}
function mfSaveStudentId(id) {
  try { localStorage.setItem(MF_STUDENT_KEY, String(id)); } catch (e) { /* تجاهل */ }
}

function mfPickStudent(user) {
  if (!user) { return; }
  MF.viewer = { id: user.id, name: user.name || "", isSelf: false };
  mfSaveStudentId(user.id);
  paintMistakes();
  mfLoadMistakes(user.id);
}

/* ---------- التنقّل بين العروض ---------- */
function mfGo(view) {
  if (view === "mistakes") {
    if (!MF.session || !(MF.staff || MF.student)) { return; }
    MF.view = "mistakes";
    paintTabs();
    renderView();
    if (MF.staff) {
      mfLoadStudents();
      if (MF.viewer && !MF.viewer.isSelf) { mfLoadMistakes(MF.viewer.id); }
    } else if (MF.viewer) {
      if (MF.mistakes) { paintMistakes(); } else { mfLoadMistakes(MF.viewer.id); }
    }
    return;
  }
  if (view === "index") {
    MF.view = "index";
    paintTabs();
    renderView();
    window.scrollTo(0, 0);
  }
}

/* ---------- الأحداث ---------- */
function mfBind() {
  document.addEventListener("click", function (ev) {
    const t = ev.target;
    if (!t || !t.closest) { return; }

    const tab = t.closest("#mfTabs [data-tab]");
    if (tab) { mfGo(tab.getAttribute("data-tab")); return; }

    const play = t.closest("[data-play]");
    if (play) {
      ev.preventDefault();
      playAyah(MF.surah, Number(play.getAttribute("data-play")));
      return;
    }

    const ayah = t.closest("#readBody .mf-ayah");
    if (ayah) {
      const sel = window.getSelection ? String(window.getSelection()) : "";
      if (sel) { return; }
      const n = Number(ayah.getAttribute("data-a"));
      MF.current = n;
      mfSavePos(MF.surah, n);
      const sel2 = el("navAyah");
      if (sel2) { sel2.value = String(n); }
      const j = el("navJuz");
      if (j) { j.value = String(mfJuzOf(MF.surah, n)); }
      mfMarkCurrent();
      return;
    }

    const card = t.closest("[data-surah]");
    if (card) {
      ev.preventDefault();
      const ay = card.getAttribute("data-ayah");
      openSurah(Number(card.getAttribute("data-surah")), ay ? Number(ay) : 1);
      return;
    }

    const juz = t.closest("[data-juz]");
    if (juz) {
      const i = Number(juz.getAttribute("data-juz")) - 1;
      const j = JUZ[i];
      if (j) { openSurah(j[0], j[1]); }
      return;
    }

    const jump = t.closest("[data-jump-s]");
    if (jump) {
      openSurah(Number(jump.getAttribute("data-jump-s")), Number(jump.getAttribute("data-jump-a")));
      return;
    }

    if (t.closest("[data-retry]")) {
      openSurah(MF.surah, MF.current || 1);
      return;
    }
    if (t.closest("[data-mkretry]")) {
      if (MF.viewer) { mfLoadMistakes(MF.viewer.id); }
      return;
    }
    if (t.closest("#backBtn") || t.closest("#mkBack")) { mfGo("index"); return; }
    if (t.closest("#searchClear")) {
      MF.q = "";
      el("searchInput").value = "";
      paintIndex();
      el("searchInput").focus();
      return;
    }
    if (t.closest("#playSurahBtn")) {
      playAyah(MF.surah, MF.current || 1);
      return;
    }
    if (t.closest("#pPlay")) { mfTogglePlay(); return; }
    if (t.closest("#pStop")) { mfStop(); return; }
    if (t.closest("#pPrev")) { mfStep(-1); return; }
    if (t.closest("#pNext")) { mfStep(1); return; }
  });

  const search = el("searchInput");
  if (search) {
    search.addEventListener("input", function () {
      MF.q = search.value;
      paintIndex();
    });
    search.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { MF.q = ""; search.value = ""; paintIndex(); }
    });
  }

  const navSurah = el("navSurah");
  if (navSurah) {
    navSurah.addEventListener("change", function () { openSurah(Number(navSurah.value), 1); });
  }
  const navJuz = el("navJuz");
  if (navJuz) {
    navJuz.addEventListener("change", function () {
      const j = JUZ[Number(navJuz.value) - 1];
      if (j) { openSurah(j[0], j[1]); }
    });
  }
  const navAyah = el("navAyah");
  if (navAyah) {
    navAyah.addEventListener("change", function () {
      const n = Number(navAyah.value);
      if (!n) { return; }
      MF.current = n;
      mfSavePos(MF.surah, n);
      mfMarkCurrent();
      mfScrollToAyah(n, true);
      const j = el("navJuz");
      if (j) { j.value = String(mfJuzOf(MF.surah, n)); }
    });
  }

  const cont = el("pCont");
  if (cont) {
    cont.addEventListener("change", function () { MF.continuous = Boolean(cont.checked); });
  }

  const student = el("mkStudent");
  if (student) {
    student.addEventListener("change", function () {
      const id = student.value;
      if (!id) {
        MF.viewer = null;
        MF.mistakes = null;
        mfSaveStudentId("");
        paintMistakes();
        return;
      }
      const found = (MF.students || []).filter(function (u) { return String(u.id) === String(id); })[0];
      if (found) { mfPickStudent(found); }
    });
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === " " && ev.target === document.body && MF.playing) {
      ev.preventDefault();
      mfTogglePlay();
    }
  });
}

/* ---------- الإقلاع ---------- */
function mfReadUrl() {
  const params = new URLSearchParams(location.search);
  const lang = (params.get("lang") || "").toLowerCase();
  if (lang === "en" || lang === "ar") { setLang(lang); }
  const surah = Number(params.get("surah") || 0);
  const ayah = Number(params.get("ayah") || 0);
  if (surah >= 1 && surah <= 114) { return { surah: surah, ayah: ayah || 1 }; }
  return null;
}

(function mfBoot() {
  applyLang();
  paintI18n();

  MF.session = restoreSession();
  if (MF.session && state.user) {
    MF.staff = mfIsStaff();
    MF.student = mfIsStudent();
    if (MF.staff) {
      MF.viewer = null;
    } else if (MF.student) {
      MF.viewer = { id: state.user.id, name: state.user.name || "", isSelf: true };
    }
  }
  paintAuth();
  paintTabs();
  paintFacts();
  paintJuzChips();
  paintSurahOptions();
  paintJuzOptions();
  mfBind();
  mfBindAudio();

  if (MF.viewer && MF.viewer.isSelf) { mfLoadMistakes(MF.viewer.id); }

  const target = mfReadUrl();
  if (target) {
    openSurah(target.surah, target.ayah);
  } else {
    MF.view = "index";
    renderView();
  }
})();
