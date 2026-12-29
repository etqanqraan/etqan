/* ══════════════════════════════════════════════════════════════════════════
   ملف بيانات المصحف — ده الملف الوحيد اللي بيتغيّر لو البيانات اتحدّثت.
   البيانات نفسها في quran-uthmani-madani.json (نص عثماني، صفحات مصحف المدينة،
   604 صفحة، 6236 آية). الملف ده محمّل فقط: بيقرأ الـ JSON عند الحاجة الأولى
   (شاشة الأخطاء أو شاشة المصحف) ومش بيتحمّل مع الصفحة.

   المصدر: Tanzil Project — https://tanzil.net — رخصة CC BY 3.0.
   النص ما بيتغيّرش ولا بيتطبّع؛ بيتعرض زي ما هو.
   ══════════════════════════════════════════════════════════════════════════ */
window.QURAN = {
  ready: false,
  loading: null,
  data: null,
  pages: null,
  surahsList: [],
  credit: { text: "نص المصحف: مشروع تنزيل (Tanzil Project)", url: "https://tanzil.net" },
  src: "quran-uthmani-madani.json",
  linesSrc: "quran-ayah-lines.json",
  lines: null,

  load: function () {
    const self = this;
    if (this.ready) return Promise.resolve(this);
    if (this.loading) return this.loading;
    this.loading = fetch(this.src, { cache: "force-cache" })
      .then(function (r) { if (!r.ok) throw new Error("تعذر تحميل بيانات المصحف"); return r.json(); })
      .then(function (d) {
        self.data = d;
        self.surahsList = d.surahs || [];
        const pages = {};
        (d.ayahs || []).forEach(function (a) { pages[a.s + ":" + a.a] = a.p; });
        self.pages = pages;
        self.ready = true;
        return self;
      })
      .catch(function (e) { self.loading = null; throw e; });
    return this.loading;
  },

  /* خرطوشة السطر: "سورة:آية" → [صفحة، أول سطر، آخر سطر] في مصحف المدينة 15 سطر. */
  loadLines: function () {
    const self = this;
    if (this.lines) return Promise.resolve(this.lines);
    return fetch(this.linesSrc, { cache: "force-cache" })
      .then(function (r) { if (!r.ok) throw new Error("تعذر تحميل أسطر المصحف"); return r.json(); })
      .then(function (d) { self.lines = d; return d; });
  },
  linesOf: function (s, a) { return this.lines ? this.lines[s + ":" + a] : null; },
  /* عدد الصفحات بين آيتين بالسطر (مصحف المدينة 15 سطر) — نفس الحساب في التطبيق ولوحة الإدارة. */
  pagesBetween: function (s, f, t) {
    if (!this.lines) return null;
    const a = this.lines[s + ":" + f], b = this.lines[s + ":" + t];
    if (!a || !b) return null;
    const abs = function (x) { return (Number(x[0]) - 1) * 15 + (Number(x[1]) - 1); };
    const sa = abs(a), ea = abs([b[0], b[2]]);
    if (ea < sa) return null;
    return Math.round(((ea - sa + 1) / 15) * 100) / 100;
  },
  /* رقم السورة من اسمها، مع تجاهل الهمزات والتشكيل (السجلات القديمة «النبأ» والبيانات «النبإ»). */
  surahNoByName: function (name) {
    const norm = function (x) {
      return String(x || "")
        .replace(/[\u064B-\u0652\u0670\u0640]/g, "")
        .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627")
        .replace(/\u0649/g, "\u064A")
        .replace(/\u0629/g, "\u0647")
        .trim();
    };
    /* بعض السجلات القديمة مكتوب فيها «سورة البقرة» — البادئة بتتشال قبل المطابقة */
    const want = norm(String(name || "").replace(/^\s*سورة\s+/, ""));
    if (!want) return 0;
    const hit = (this.surahsList || []).filter(function (x) { return norm(x.name) === want; })[0];
    return hit ? Number(hit.n) : 0;
  },
  page: function (s, a) {
    if (!this.pages) return 0;
    return Number(this.pages[s + ":" + a] || 0);
  },
  surahs: function () { return this.surahsList; },
  /* رقم الآية في المصحف كله (1..6236) — ده اللي مصادر الصوت بتستخدمه */
  ayahNo: function (s, a) {
    if (!this.data || !this.data.ayahs) return 0;
    if (!this._idx) {
      this._idx = {};
      this.data.ayahs.forEach(function (x, i) { this._idx[Number(x.s) + ':' + Number(x.a)] = i + 1; }, this);
    }
    return this._idx[Number(s) + ':' + Number(a)] || 0;
  },
  /* القرّاء الخمسة: كل واحد بمصدره ومعدل البت اللي بيفتح فعلاً عنده.
     الحصري والمنشاوي والعفاسي 128، عبدالباسط وأيمن سويد 64. */
  reciters: [
    { key: 'husary',     ar: 'محمود خليل الحصري',   ed: 'ar.husary',              br: 128, ey: 'Husary_128kbps' },
    { key: 'minshawi',   ar: 'محمد صديق المنشاوي',  ed: 'ar.minshawi',            br: 128, ey: 'Minshawy_Murattal_128kbps' },
    { key: 'alafasy',    ar: 'مشاري العفاسي',        ed: 'ar.alafasy',             br: 128, ey: 'Alafasy_128kbps' },
    { key: 'abdulbasit', ar: 'عبدالباسط عبدالصمد',   ed: 'ar.abdulbasitmurattal',  br: 64,  ey: 'Abdul_Basit_Murattal_192kbps' },
    { key: 'suwaid',     ar: 'أيمن سويد',            ed: 'ar.aymanswoaid',         br: 64,  ey: 'Ayman_Sowaid_64kbps' }
  ],
  reciter: function (key) {
    return (this.reciters || []).filter(function (x) { return x.key === key; })[0] || this.reciters[0];
  },
  audioUrl: function (key, s, a) {
    const r = this.reciter(key);
    const n = this.ayahNo(s, a);
    if (!r || !n) return '';
    return 'https://cdn.islamic.network/quran/audio/' + r.br + '/' + r.ed + '/' + n + '.mp3';
  },
  audioFallbackUrl: function (key, s, a) {
    const r = this.reciter(key);
    if (!r) return '';
    const p3 = function (n) { n = String(Number(n) || 0); while (n.length < 3) n = '0' + n; return n; };
    return 'https://everyayah.com/data/' + r.ey + '/' + p3(s) + p3(a) + '.mp3';
  },
  /* الأجزاء الثلاثون وأول صفحة في كل جزء — من نفس ملف البيانات */
  juzs: function () { return (this.data && this.data.meta && this.data.meta.juzs) || []; },
  juzStartPage: function (j) {
    const hit = this.juzs().filter(function (x) { return Number(x.j) === Number(j); })[0];
    return hit ? Number(hit.page) : 0;
  },
  juzOfPage: function (p) {
    let juz = 0, at = 0;
    this.juzs().forEach(function (x) {
      const pg = Number(x.page);
      if (pg <= Number(p) && pg >= at) { at = pg; juz = Number(x.j); }
    });
    return juz;
  },
  /* البسملة بقت محفوظة على سجل السورة نفسها، بره نص الآية — بترجع فاضية للفاتحة (آيتها الأولى هي البسملة) والتوبة (مفيش). */
  basmalaOf: function (n) {
    const hit = (this.surahsList || []).filter(function (x) { return Number(x.n) === Number(n); })[0];
    return hit ? String(hit.basmalaText || "") : "";
  },
  surahName: function (n) {
    const hit = this.surahsList.filter(function (x) { return Number(x.n) === Number(n); })[0];
    return hit ? hit.name : ("سورة " + n);
  },
  ayah: function (s, a) {
    if (!this.data) return null;
    return (this.data.ayahs || []).filter(function (x) { return Number(x.s) === Number(s) && Number(x.a) === Number(a); })[0] || null;
  },
  pageAyahs: function (p) {
    if (!this.data) return [];
    return (this.data.ayahs || []).filter(function (x) { return Number(x.p) === Number(p); });
  }
};
