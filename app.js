(function () {
  "use strict";

  const HQ_TEXT = "المقر (يتم التوقيع في دفتر الحضور ومطابقه التقارير والاجازات)";
  const LEAVE_TYPES = ["إجازة اعتيادية", "إجازة عارضه", "بدل راحه", "اجازة مرضي"];

  // قائمة المكاتب الفعلية لكل فني (الـ 16 موظفاً مطابقين تماماً لورقة Shares بعد التبديل) — بدون أي إيميلات أو أرقام هواتف
  const DEMO_OFFICES = {
    "احمد ابو النجا": ["دمنهور", "العباره", "شبرا الدمنهورية", "المجمع الحكومي", "منشاه افلاقه", "ابو الريش", "نقرها", "مدينة النصر", "غربال", "قراقص", "المحافظه", "مجمع افلاقه", "شرنوب", "متنقل 5", "متنقل 3", "متنقل 2", "متنقل 1", "حركه دمنهور", "مخازن", "حركه سريع دمنهور", "نجدة البحيرة", "منطقه توزيع الابعاديه", "شبابيك دمنهور"],
    "احمد اللقاني": ["الكريون", "الفاخورة", "الكنايس", "منشاة بولين", "معمل القزاز", "العكريشة", "مساكن التمليك", "نسيج كفر الدوار", "المحمودية", "المحمودية فرعي", "ديروط"],
    "ايمن الخولي": ["سيدي غازي", "كوم البركه", "البسلقون", "زهـــــره", "قوبانية لوقين", "الملقه", "ابيس(5)", "ابيس6", "الوسطانية", "مجمع سيدي غازي", "توزيع سيدي غازي", "توزيع دمنهور", "قسم تشغيل المركبات (الجراج)", "ابيس 3", "مجمع خدمات كوم البركه"],
    "محمد عبدالسلام": ["قليشان", "صفط العنب", "واقد", "منشاه ابو ريه", "الطيريه بلد", "البريجات", "مديريه التحرير", "منشاه ناصر", "منشاه عامر", "ابو الخاوى", "علقام", "دمشلي", "شابور", "توزيع مدريه التحرير"],
    "وجيه ابو زيد": ["فزارة", "منشأه اريمون", "كشك موقف", "دسونس ام دينار", "سنطيس", "الحجناية", "دنشال و العوجا", "عزب بسنتواي", "مجمع نديبه", "نديبة", "مجمع الزاويه", "زاوية غزال", "الابعادية", "مجمع الابعاديه", "توزيع المحموديه", "توزيع الحجنايه"],
    "أحمد الداهش": ["الطود", "حوش عيسى", "الكوم الاخضر", "بيبان", "بطورس", "الامام الحسين", "السوسى", "امام على بن ابى طالب", "محمد رفعت", "أبو الشقاف", "زاويه حمـــور", "حوش عيسي فرعي", "مجمع بطورس", "توزيع حوش عيسي"],
    "احمد بهجت": ["الرحمانية", "الرحمانيه فرعي", "المجد", "قرية المجد", "كفرالدفراوى", "محله بشر", "محله فرنوى", "لقانه", "سمخراط", "سرنباي", "فيشا بلخا", "سنهور", "مجمع سنهور", "بني هلال", "توزيع الرحمانيه"],
    "بهاء الدين كمال": ["شبراخيت", "شبراخيت فرعى", "متنقل 6", "كفر مستناد", "الربدان", "ابو منجوج", "جزيره نكلا", "نكلا العنب", "اشليمه", "الضهرية", "ششت الانعام", "الخوالد", "منية بنى منصور", "توزيع شبراخيت", "توزيع نكلا", "حركه سريع ايتاي", "حركه ايتاي", "توزيع ايتاي"],
    "حماده المتيني": ["كفر الدوار الرئيسي", "كفر الدوار فرعي", "كفر الدوار بلد", "سنترال كفر الدوار", "كفر سليم", "طلعت حرب", "أنطونيادس", "كنج عثمان", "مساكن البيضا", "قوبانيه ابوقير", "مجمع دفشو", "ابوالعزايم", "توزيع كفر الدوار", "حركه طرود كفر الدوار", "حركه كفر الدوار"],
    "محمد حفلش": ["رشيد", "برج رشيد", "رشيد فرعي", "محله الامير", "ادفينا", "مساكن ادفينا", "العامريه الشرقيه", "البصيلي", "منشاة الامل", "ادكو", "ادكو فرعى", "الطرح", "المعدية", "ديبونو", "قريه 7", "سيدى عقبه", "توزيع رشيد", "توزيع ادكو"],
    "كريم عاشور": ["ابوحمص بلد", "ابو حمص فرعي", "ابوحمص محطة", "بسنتواى", "ابو كباريه", "جواد حسنى", "دسونس", "سحالي", "منشاه دمسنا", "مجمع دمسنا", "بلقطرالشرقيه", "مجمع بلقطر", "كوم القناطر", "مجمع كوم القناطر", "بركة غطاس", "مجمع بركه غطاس", "النخله البحريه", "مجمع النخله", "قافله", "مجمع قافله", "توزيع كوم القناطر", "توزيع ابو حمص"],
    "ايهاب عبد الفتاح": ["ايتاى البارود", "ايتاي البارود فرعي", "امليط", "اورين", "ارمانيا", "متنقل4", "التوفقية", "جنبواى", "صفط الحرية", "شبرا فارس", "النبيره", "جبارس", "الكشك البريدي", "توزيع شبرا فارس"],
    "محمد عمران": ["كوم حمادة", "الحدين", "كوم حماده ثاني", "كفر بولين", "زاوية البحر", "النجيلة", "الصواف", "كوم شريك", "خربتا", "خنيزة", "كفر زيادة", "دست الاشراف", "توزيع كوم شريك", "توزيع كفر زيادة"],
    "ضياء السبكي": ["كوم حماده فرعي", "مركز بدر", "الفتح", "نبيل الوقاد", "عبدالمجيد مرسى", "عمر مكرم", "عمر شاهين", "صلاح الدين", "النجاح", "المعركه", "التل الكبير", "الكفاح", "شبرا اوسيم", "أبو بكر الصديق", "منطقة توزيع الفتح"],
    "احمد مهينه": ["الدلنجات", "الدلنجات فرعى", "قريه سالم", "الوفائية", "زهور الامراء", "كوم زمران", "الحجر المحروق", "المسين", "الخليلية", "طيبــــه", "معنيا", "زاويه ابو شوشه", "توزيع الدلنجات", "توزيع كوم حماده", "منطقة توزيع المسين"],
    "وائل السبكي": ["ابوالمطامير", "ابوالمطامير فرعى", "الغيته", "كوم الفرج", "زاويه صقر", "جناكليس", "رواد السلام", "الحرية", "لحوم", "نوباسيد", "المهدية", "مجمع زاويه صقر", "مجمع كوم الفرج", "توزيع ابو المطامير"]
  };

  const DEFAULT_API_URL = "https://script.google.com/macros/s/AKfycbxcmFdqftXaMY-cxaJwSptF5Ghl6uQdM5-l_tzycSwsrpMj96QukjdUIzwo2W3pQcBt/exec";

  const STORAGE_KEYS = {
    API_URL: "beheira_api_url",
    ONESIGNAL_ID: "beheira_onesignal_id",
    SESSION: "beheira_session",
    DATA_CACHE: "beheira_data_cache_v1",
    CISCO_CACHE: "beheira_cisco_cache_v1",
    CISCO_FAVS: "beheira_cisco_favs_v1"
  };

  let deferredInstallPrompt = null;
  let oneSignalReady = false;

  const state = {
    apiUrl: localStorage.getItem(STORAGE_KEYS.API_URL) || DEFAULT_API_URL,
    oneSignalAppId: localStorage.getItem(STORAGE_KEYS.ONESIGNAL_ID) || "",
    session: loadSession(),
    demoMode: false,
    activeTab: "",
    // بيانات الفني
    mySummary: null,
    checkinMode: "work", // work | hq | leave
    selectedOffices: new Set(),
    selectedLeave: LEAVE_TYPES[0],
    officeSearch: "",
    checkinReason: "",
    submitting: false,
    // بيانات المدير
    adminDash: null,
    adminUsers: null,
    teamSearch: "",
    adminFilter: "all", // all | present | leave | absent
    reportFrom: todayYmd(),
    reportTo: todayYmd(),
    reportEmp: "all",
    reportStatus: "all", // all | recorded | absent
    reportScope: "all", // all | region | external
    reportSort: "region", // region | time | alpha | location | signOffice
    reportView: "summary", // summary | days | list
    reportExpandedDay: null,
    reportLimit: 60,
    planSort: "desc", // desc | asc | alpha
    revealedPins: new Set(),
    expandedPlan: null,
    // دليل السيسكو (أوفلاين بعد أول تحميل)
    ciscoRows: null,
    ciscoUpdatedAt: "",
    ciscoLoading: false,
    ciscoSector: "غرب الدلتا",
    ciscoRegion: "البحيرة",
    ciscoQuery: "",
    ciscoFavOnly: false,
    ciscoLimit: 40,
    ciscoFavs: loadCiscoFavs(),
    ciscoGuestMode: false
  };

  // ---------- Helpers ----------
  function $(id) { return document.getElementById(id); }

  function loadSession() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveSession(s) {
    state.session = s;
    if (s) localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(s));
    else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
      localStorage.removeItem(STORAGE_KEYS.DATA_CACHE);
    }
  }

  function loadDataCache() {
    try {
      if (!state.session || state.demoMode) return;
      const raw = localStorage.getItem(STORAGE_KEYS.DATA_CACHE);
      if (!raw) return;
      const c = JSON.parse(raw);
      if (!c || c.owner !== state.session.user.name) return;
      if (state.session.user.role === "manager") {
        if (c.adminDash) state.adminDash = c.adminDash;
        if (c.adminUsers) state.adminUsers = c.adminUsers;
      } else {
        if (c.mySummary) state.mySummary = c.mySummary;
      }
    } catch (e) {}
  }

  function saveDataCache() {
    try {
      if (!state.session || state.demoMode) return;
      localStorage.setItem(STORAGE_KEYS.DATA_CACHE, JSON.stringify({
        owner: state.session.user.name,
        adminDash: state.adminDash,
        adminUsers: state.adminUsers,
        mySummary: state.mySummary,
        savedAt: Date.now()
      }));
    } catch (e) {}
  }

  function loadCiscoFavs() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CISCO_FAVS);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCiscoFavs() {
    try {
      localStorage.setItem(STORAGE_KEYS.CISCO_FAVS, JSON.stringify(state.ciscoFavs));
    } catch (e) {}
  }

  function loadCiscoCache() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CISCO_CACHE);
      if (!raw) return false;
      const c = JSON.parse(raw);
      if (c && Array.isArray(c.rows) && c.rows.length > 0) {
        state.ciscoRows = c.rows;
        state.ciscoUpdatedAt = c.updatedAt || "";
        return true;
      }
    } catch (e) {}
    return false;
  }

  async function loadCiscoDirectory(forceRefresh) {
    if (state.ciscoLoading) return;
    if (!forceRefresh && state.ciscoRows && state.ciscoRows.length > 0) return;
    if (!forceRefresh && loadCiscoCache()) {
      render();
      return;
    }
    state.ciscoLoading = true;
    render();
    try {
      const reqParams = {
        action: "ciscoDirectory",
        refresh: forceRefresh ? "1" : "0"
      };
      if (state.session && state.session.token && !state.demoMode) {
        reqParams.token = state.session.token;
      }
      const res = await apiGet(reqParams);
      if (!res.ok) throw new Error(res.error || "تعذر تحميل دليل السيسكو.");
      state.ciscoRows = res.rows || [];
      state.ciscoUpdatedAt = res.updatedAt || "";
      try {
        localStorage.setItem(STORAGE_KEYS.CISCO_CACHE, JSON.stringify({
          updatedAt: state.ciscoUpdatedAt,
          rows: state.ciscoRows
        }));
      } catch (e2) {}
      if (forceRefresh) showToast("تم تحديث دليل السيسكو (" + state.ciscoRows.length + " جهة) ✅", "ok");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      state.ciscoLoading = false;
      render();
    }
  }

  function todayYmd() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return y + "-" + m + "-" + day;
  }

  function nowTime12() {
    return new Date().toLocaleTimeString("ar-EG-u-nu-latn", { hour: "2-digit", minute: "2-digit" });
  }

  function escapeHtml(str) {
    return String(str === null || str === undefined ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function showToast(msg, type) {
    const el = $("toast");
    el.textContent = msg;
    el.className = "toast show " + (type || "");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(function () {
      el.className = "toast";
    }, 3200);
  }

  function getNotificationPermissionState() {
    if (!("Notification" in window)) return "unsupported";
    return Notification.permission;
  }

  // ---------- Demo Data Builders ----------
  function buildDemoTechSummary() {
    const name = "وائل السبكي";
    const offices = DEMO_OFFICES[name];
    const visitedNames = new Set(["ابوالمطامير", "كوم الفرج", "الغيته", "جناكليس", "الحرية", "زاويه صقر"]);
    return {
      ok: true,
      user: { name: name, role: "tech", hasPush: false },
      today: { date: todayYmd(), day: "الاثنين", record: null },
      week: [
        { day: "الأحد", date: "20-12-2026", record: { time: "08:12 ص", location: "ابوالمطامير", reason: "-", isLeave: false } },
        { day: "الاثنين", date: "21-12-2026", record: null },
        { day: "الثلاثاء", date: "22-12-2026", record: null },
        { day: "الأربعاء", date: "23-12-2026", record: null },
        { day: "الخميس", date: "24-12-2026", record: null }
      ],
      month: {
        label: "ديسمبر 2026",
        totalDays: 14,
        workDays: 12,
        leaveDays: 2,
        visitedCount: visitedNames.size,
        targetCount: offices.length,
        completionRate: Math.round((visitedNames.size / offices.length) * 100)
      },
      offices: offices.map(function (o) { return { name: o, visited: visitedNames.has(o) }; }),
      recent: [
        { date: "2026/12/20", day: "الأحد", time: "08:12 ص", location: "ابوالمطامير", reason: "-", isLeave: false },
        { date: "2026/12/17", day: "الخميس", time: "08:25 ص", location: "كوم الفرج", reason: "بلاغ عطل شبكة", isLeave: false },
        { date: "2026/12/16", day: "الأربعاء", time: "07:50 ص", location: "إجازة عارضه", reason: "-", isLeave: true },
        { date: "2026/12/15", day: "الثلاثاء", time: "08:04 ص", location: "الغيته, جناكليس", reason: "-", isLeave: false }
      ],
      hqText: HQ_TEXT
    };
  }

  function buildDemoAdminUsers() {
    const users = Object.keys(DEMO_OFFICES).map(function (nm, idx) {
      return {
        name: nm,
        email: "",
        phone: "",
        pin: String(1000 + idx),
        role: "tech",
        active: true,
        hasPush: idx % 2 === 0,
        offices: DEMO_OFFICES[nm].slice()
      };
    });
    users.push({
      name: "جهاد عبد الكريم",
      email: "",
      phone: "",
      pin: "9999",
      role: "manager",
      active: true,
      hasPush: true,
      offices: []
    });
    return users;
  }

  function buildDemoAdminDash() {
    const teamStatus = [
      { name: "ايمن الخولي", status: "present", time: "06:10 ص", location: "كوم البركه", reason: "-", hasPush: true },
      { name: "محمد عمران", status: "present", time: "07:50 ص", location: HQ_TEXT, reason: "-", hasPush: true },
      { name: "بهاء الدين كمال", status: "present", time: "08:16 ص", location: "منية بنى منصور", reason: "-", hasPush: false },
      { name: "احمد بهجت", status: "present", time: "08:40 ص", location: "المجد", reason: "بلاغ طارئ", hasPush: true },
      { name: "وجيه ابو زيد", status: "present", time: "08:50 ص", location: "الحجناية", reason: "-", hasPush: true },
      { name: "كريم عاشور", status: "present", time: "09:01 ص", location: "ابو كباريه", reason: "-", hasPush: true },
      { name: "احمد ابو النجا", status: "present", time: "08:05 ص", location: "دمنهور", reason: "-", hasPush: true },
      { name: "محمد عبدالسلام", status: "present", time: "08:22 ص", location: "قليشان", reason: "-", hasPush: false },
      { name: "أحمد الداهش", status: "present", time: "08:14 ص", location: "الطود", reason: "-", hasPush: true },
      { name: "محمد حفلش", status: "present", time: "08:30 ص", location: "رشيد", reason: "-", hasPush: false },
      { name: "ايهاب عبد الفتاح", status: "present", time: "08:19 ص", location: "ايتاى البارود", reason: "-", hasPush: true },
      { name: "ضياء السبكي", status: "leave", time: "07:55 ص", location: "بدل راحه", reason: "-", hasPush: true },
      { name: "احمد مهينه", status: "present", time: "08:33 ص", location: "الدلنجات", reason: "-", hasPush: false },
      { name: "احمد اللقاني", status: "leave", time: "07:40 ص", location: "إجازة اعتيادية", reason: "-", hasPush: false },
      { name: "وائل السبكي", status: "absent", time: "-", location: "لم يتم التسجيل", reason: "-", hasPush: false },
      { name: "حماده المتيني", status: "absent", time: "-", location: "لم يتم التسجيل", reason: "-", hasPush: false }
    ];
    const kpis = {
      total: teamStatus.length,
      present: teamStatus.filter(function (x) { return x.status === "present"; }).length,
      leave: teamStatus.filter(function (x) { return x.status === "leave"; }).length,
      absent: teamStatus.filter(function (x) { return x.status === "absent"; }).length
    };
    const movements = teamStatus.filter(function (x) { return x.status !== "absent"; }).map(function (x) {
      return {
        date: todayYmd(),
        day: "الاثنين",
        time: x.time,
        name: x.name,
        location: x.location,
        reason: x.reason,
        isLeave: x.status === "leave"
      };
    });
    const planSummary = Object.keys(DEMO_OFFICES).map(function (nm, idx) {
      const list = DEMO_OFFICES[nm];
      const count = Math.max(2, Math.min(list.length, Math.round(list.length * (0.35 + ((idx * 17) % 60) / 100))));
      return {
        name: nm,
        target: list.length,
        visitedCount: count,
        rate: Math.round((count / list.length) * 100),
        visited: list.slice(0, count),
        unvisited: list.slice(count)
      };
    }).sort(function (a, b) { return b.rate - a.rate; });

    return {
      ok: true,
      todayDate: todayYmd(),
      monthLabel: "ديسمبر 2026",
      pushConfigured: !!state.oneSignalAppId,
      kpis: kpis,
      teamStatus: teamStatus,
      movements: movements,
      planSummary: planSummary
    };
  }

  // ---------- API Layer ----------
  async function apiGet(params) {
    const qs = new URLSearchParams(params).toString();
    const res = await fetch(state.apiUrl + "?" + qs, { method: "GET" });
    return await res.json();
  }

  async function apiPost(payload) {
    // text/plain لتجنب CORS Preflight مع Google Apps Script Web App
    const res = await fetch(state.apiUrl, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(payload)
    });
    return await res.json();
  }

  async function loadCurrentData() {
    if (!state.session) return;
    if (state.demoMode) {
      if (state.session.user.role === "manager") {
        if (!state.adminDash) state.adminDash = buildDemoAdminDash();
        if (!state.adminUsers) state.adminUsers = buildDemoAdminUsers();
      } else {
        if (!state.mySummary) state.mySummary = buildDemoTechSummary();
      }
      render();
      return;
    }

    try {
      if (state.session.user.role === "manager") {
        const res = await apiGet({
          action: "adminDashboard",
          token: state.session.token,
          from: state.reportFrom,
          to: state.reportTo
        });
        if (!res.ok) throw new Error(res.error || "تعذر تحميل لوحة المدير.");
        state.adminDash = res;
        if (Array.isArray(res.users)) {
          state.adminUsers = res.users;
          saveDataCache();
          render();
        } else {
          saveDataCache();
          render();
          apiGet({ action: "adminUsers", token: state.session.token })
            .then(function (ures) {
              if (ures && ures.ok) {
                state.adminUsers = ures.users || [];
                saveDataCache();
                if (state.activeTab === "team") render();
              }
            })
            .catch(function () {});
        }
        return;
      } else {
        const res = await apiGet({ action: "mySummary", token: state.session.token });
        if (!res.ok) throw new Error(res.error || "تعذر تحميل بياناتك.");
        state.mySummary = res;
        saveDataCache();
      }
      render();
    } catch (e) {
      showToast(e.message, "error");
      if (e.message.includes("الجلسة") || e.message.includes("غير موجود أو موقوف")) {
        logout();
      }
    }
  }

  // ---------- Notifications (Local Test + OneSignal Push) ----------
  async function sendLocalTestNotification(title, body) {
    if (!("Notification" in window)) {
      showToast("متصفحك لا يدعم الإشعارات.", "error");
      return;
    }
    let perm = Notification.permission;
    if (perm === "default") {
      perm = await Notification.requestPermission();
    }
    if (perm !== "granted") {
      showToast("تم رفض إذن الإشعارات — فعّله من إعدادات المتصفح.", "error");
      render();
      return;
    }
    const t = title || "تذكير تجريبي — الدعم الفني بالبحيرة";
    const b = body || "الإشعارات شغالة على جهازك بنجاح! برجاء تسجيل تواجدك قبل 9:30 ص.";
    try {
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        const reg = await navigator.serviceWorker.ready;
        await reg.showNotification(t, {
          body: b,
          icon: "./icon-192.png",
          badge: "./icon-192.png",
          dir: "rtl",
          lang: "ar",
          vibrate: [200, 100, 200]
        });
      } else {
        new Notification(t, { body: b, icon: "./icon-192.png", dir: "rtl" });
      }
      showToast("تم إرسال الإشعار التجريبي ✅", "ok");
    } catch (err) {
      showToast("تعذر عرض الإشعار: " + err.message, "error");
    }
    render();
  }

  const DEFAULT_ONESIGNAL_APP_ID = "cb2947ae-bc69-4500-9288-1cf7b367d279";

  function loadOneSignalSdk() {
    const appId = state.oneSignalAppId || DEFAULT_ONESIGNAL_APP_ID;
    if (!appId || oneSignalReady) return Promise.resolve();
    if (loadOneSignalSdk._promise) return loadOneSignalSdk._promise;

    loadOneSignalSdk._promise = new Promise(function (resolve) {
      const s = document.createElement("script");
      s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
      s.defer = true;
      s.onload = function () {
        window.OneSignalDeferred = window.OneSignalDeferred || [];
        window.OneSignalDeferred.push(async function (OneSignal) {
          try {
            const basePath = new URL("./", window.location.href).pathname;
            await OneSignal.init({
              appId: appId,
              allowLocalhostAsSecureOrigin: true,
              serviceWorkerParam: { scope: basePath + "push/onesignal/" },
              serviceWorkerPath: basePath + "push/onesignal/OneSignalSDKWorker.js",
              notifyButton: { enable: false }
            });
            oneSignalReady = true;
            state.oneSignalError = "";
            if (OneSignal.User && OneSignal.User.PushSubscription) {
              const sub = OneSignal.User.PushSubscription;
              state.oneSignalSubId = sub.id || "";
              if ("Notification" in window && Notification.permission === "granted" && !sub.optedIn) {
                try { await sub.optIn(); } catch (optErr) {}
                state.oneSignalSubId = sub.id || state.oneSignalSubId;
              }
              sub.addEventListener("change", function (ev) {
                const newId = ev && ev.current && ev.current.id ? ev.current.id : "";
                state.oneSignalSubId = newId;
                if (newId && !state.demoMode && state.session) {
                  apiPost({ action: "registerPush", token: state.session.token, playerId: newId }).catch(function () {});
                }
                render();
              });
              render();
            }
          } catch (e) {
            state.oneSignalError = e && e.message ? e.message : "تعذر تهيئة OneSignal";
            console.error("OneSignal init error:", e);
          }
          resolve();
        });
      };
      s.onerror = function () {
        state.oneSignalError = "تعذر تحميل ملف OneSignal";
        resolve();
      };
      document.head.appendChild(s);
    });
    return loadOneSignalSdk._promise;
  }

  async function savePushIdWithRetry(OneSignal) {
    for (let i = 0; i < 8; i++) {
      const subId = OneSignal.User && OneSignal.User.PushSubscription ? OneSignal.User.PushSubscription.id : "";
      if (subId) {
        state.oneSignalSubId = subId;
        if (!state.demoMode && state.session) {
          const r = await apiPost({ action: "registerPush", token: state.session.token, playerId: subId });
          if (r.ok) showToast(r.message, "ok");
          else showToast(r.error || "تعذر حفظ معرّف الإشعارات.", "error");
        } else {
          showToast("تم ربط الجهاز بالإشعارات بنجاح ✅", "ok");
        }
        return true;
      }
      await new Promise(function (res) { setTimeout(res, 750); });
    }
    showToast("تم منح إذن المتصفح — اضغط الزر مرة أخرى أو أعد فتح الصفحة لإتمام ربط OneSignal.", "error");
    return false;
  }

  async function syncNativeApkPushId(showFeedback) {
    if (!window.BeheiraNative || typeof window.BeheiraNative.getOneSignalPushId !== "function") {
      return false;
    }
    for (let i = 0; i < 10; i++) {
      let nativeId = "";
      try { nativeId = (window.BeheiraNative.getOneSignalPushId() || "").trim(); } catch (e) {}
      if (nativeId) {
        state.oneSignalSubId = nativeId;
        if (state.session && state.session.token && !state.demoMode) {
          const syncKey = (state.session.user ? state.session.user.name : "") + "|" + nativeId;
          const prevKey = localStorage.getItem("beheira_native_push_synced") || "";
          if (showFeedback || prevKey !== syncKey) {
            try {
              const r = await apiPost({ action: "registerPush", token: state.session.token, playerId: nativeId });
              if (r && r.ok) {
                localStorage.setItem("beheira_native_push_synced", syncKey);
                if (showFeedback) showToast("تم ربط إشعارات التطبيق بحسابك بنجاح ✅", "ok");
              } else if (showFeedback) {
                showToast((r && r.error) || "تعذر ربط إشعارات التطبيق.", "error");
              }
            } catch (err) {
              if (showFeedback) showToast(err.message, "error");
            }
          }
        } else if (showFeedback) {
          showToast("إشعارات التطبيق مفعّلة على جهازك بنجاح ✅", "ok");
        }
        render();
        return true;
      }
      await new Promise(function (res) { setTimeout(res, 700); });
    }
    if (showFeedback) {
      showToast("اسمح بالإشعارات في رسالة أندرويد ثم أعد المحاولة خلال لحظات.", "error");
    }
    return false;
  }

  async function enablePushNotifications() {
    if (window.BeheiraNative && typeof window.BeheiraNative.requestNotificationPermission === "function") {
      try { window.BeheiraNative.requestNotificationPermission(); } catch (e) {}
      await syncNativeApkPushId(true);
      return;
    }
    if (!("Notification" in window)) {
      showToast("المتصفح الحالي لا يدعم إشعارات Push.", "error");
      return;
    }
    const appId = state.oneSignalAppId || DEFAULT_ONESIGNAL_APP_ID;
    if (appId) {
      await loadOneSignalSdk();
      if (window.OneSignalDeferred) {
        window.OneSignalDeferred.push(async function (OneSignal) {
          try {
            if (Notification.permission !== "granted") {
              await OneSignal.Notifications.requestPermission();
            }
            if (OneSignal.User && OneSignal.User.PushSubscription) {
              try { await OneSignal.User.PushSubscription.optIn(); } catch (optErr) {}
            }
            await savePushIdWithRetry(OneSignal);
          } catch (e) {
            showToast("تعذر تفعيل OneSignal: " + e.message, "error");
          }
          render();
        });
        return;
      }
    }
    await sendLocalTestNotification();
  }

  // ---------- Auth ----------
  function logout() {
    saveSession(null);
    state.demoMode = false;
    state.ciscoGuestMode = false;
    state.mySummary = null;
    state.adminDash = null;
    state.selectedOffices.clear();
    state.checkinReason = "";
    render();
  }

  async function handleLogin(e) {
    e.preventDefault();
    const identifier = $("loginIdentifier").value.trim();
    const pin = $("loginPin").value.trim();
    if (!state.apiUrl) {
      showToast("أضف رابط Apps Script أولاً أو استخدم الدخول التجريبي.", "error");
      return;
    }
    const btn = $("loginSubmitBtn");
    btn.disabled = true;
    btn.textContent = "جاري التحقق...";
    try {
      const res = await apiPost({ action: "login", identifier: identifier, pin: pin });
      if (!res.ok) throw new Error(res.error || "فشل تسجيل الدخول.");
      state.demoMode = false;
      saveSession({ token: res.token, user: res.user, offices: res.offices || [] });
      state.activeTab = res.user.role === "manager" ? "today" : "checkin";
      btn.disabled = false;
      btn.textContent = "تسجيل الدخول";
      showToast("أهلاً بك يا " + res.user.name, "ok");
      render();
      loadCurrentData();
      syncNativeApkPushId(false);
    } catch (err) {
      showToast(err.message, "error");
      btn.disabled = false;
      btn.textContent = "تسجيل الدخول";
    }
  }

  function enterDemo(role) {
    state.demoMode = true;
    if (role === "manager") {
      saveSession({ token: "demo", user: { name: "جهاد عبد الكريم", role: "manager" }, demo: true });
      state.activeTab = "today";
      state.adminDash = buildDemoAdminDash();
      state.adminUsers = buildDemoAdminUsers();
    } else {
      saveSession({ token: "demo", user: { name: "وائل السبكي", role: "tech" }, demo: true });
      state.activeTab = "checkin";
      state.mySummary = buildDemoTechSummary();
    }
    render();
  }

  // ---------- Render Views ----------
  function renderLoginModeHint() {
    const el = $("loginModeHint");
    if (!el) return;
    if (state.apiUrl) {
      el.innerHTML = 'أدخل رقم موبايلك المسجّل ورمز الدخول (PIN).<br />لاستعادة الرمز أو إضافة موظف، تواصل مع رئيس قسم الدعم الفني.';
    } else {
      el.innerHTML = 'الوضع الحالي غير متصل بالسيرفر — راجع رئيس القسم.';
    }
  }

  function render() {
    renderLoginModeHint();

    if (!state.session && state.ciscoGuestMode) {
      $("loginView").classList.add("hidden");
      $("mainApp").classList.remove("hidden");
      $("topbarUserName").textContent = "دليل السيسكو";
      $("topbarSubtitle").textContent = "البريد المصري — جميع الفروع";
      $("demoBar").classList.add("hidden");
      $("bottomNav").style.display = "none";
      const backBtn = $("logoutBtn");
      if (backBtn) {
        backBtn.textContent = "رجوع →";
        backBtn.title = "العودة للشاشة الرئيسية وتسجيل الدخول";
        backBtn.setAttribute("aria-label", "العودة للشاشة الرئيسية");
        backBtn.style.width = "auto";
        backBtn.style.padding = "0 12px";
        backBtn.style.fontSize = "12.5px";
        backBtn.style.fontWeight = "800";
        backBtn.style.whiteSpace = "nowrap";
      }
      $("mainContent").innerHTML = viewCiscoDirectory();
      if (!state.ciscoRows && !state.ciscoLoading) loadCiscoDirectory(false);
      bindViewEvents();
      return;
    }

    const outBtn = $("logoutBtn");
    if (outBtn) {
      outBtn.textContent = "⎋";
      outBtn.title = "تسجيل الخروج";
      outBtn.setAttribute("aria-label", "خروج");
      outBtn.style.width = "";
      outBtn.style.padding = "";
      outBtn.style.fontSize = "";
      outBtn.style.fontWeight = "";
      outBtn.style.whiteSpace = "";
    }
    $("bottomNav").style.display = "";

    if (!state.session) {
      $("loginView").classList.remove("hidden");
      $("mainApp").classList.add("hidden");
      return;
    }

    $("loginView").classList.add("hidden");
    $("mainApp").classList.remove("hidden");
    $("topbarUserName").textContent = state.session.user.name;
    $("topbarSubtitle").textContent = state.session.user.role === "manager"
      ? "لوحة الإدارة — البحيرة"
      : "دعم فني — البحيرة";
    $("demoBar").classList.toggle("hidden", !state.demoMode);

    if (!state.activeTab) {
      state.activeTab = state.session.user.role === "manager" ? "today" : "checkin";
    }

    renderNav();
    const mc = $("mainContent");
    if (state.activeTab === "cisco") {
      mc.innerHTML = viewCiscoDirectory();
      if (!state.ciscoRows && !state.ciscoLoading) loadCiscoDirectory(false);
    } else if (state.session.user.role === "manager") {
      if (state.activeTab === "today") mc.innerHTML = viewAdminToday();
      else if (state.activeTab === "reports") mc.innerHTML = viewAdminReports();
      else if (state.activeTab === "plans") mc.innerHTML = viewAdminPlans();
      else if (state.activeTab === "team") mc.innerHTML = viewAdminTeam();
      else mc.innerHTML = viewSettings();
    } else {
      if (state.activeTab === "checkin") mc.innerHTML = viewTechCheckin();
      else if (state.activeTab === "history") mc.innerHTML = viewTechHistory();
      else if (state.activeTab === "plan") mc.innerHTML = viewTechPlan();
      else mc.innerHTML = viewSettings();
    }
    bindViewEvents();
  }

  function renderNav() {
    const isMgr = state.session.user.role === "manager";
    const tabs = isMgr
      ? [
          { id: "today", ico: "📋", lbl: "اليوم" },
          { id: "reports", ico: "📊", lbl: "التقارير" },
          { id: "plans", ico: "🎯", lbl: "الخطة" },
          { id: "cisco", ico: "☎️", lbl: "سيسكو" },
          { id: "team", ico: "👥", lbl: "الفريق" },
          { id: "settings", ico: "⚙️", lbl: "الإعدادات" }
        ]
      : [
          { id: "checkin", ico: "✅", lbl: "تسجيل" },
          { id: "history", ico: "🗓️", lbl: "سجلي" },
          { id: "plan", ico: "🎯", lbl: "خطتي" },
          { id: "cisco", ico: "☎️", lbl: "سيسكو" },
          { id: "settings", ico: "⚙️", lbl: "الإعدادات" }
        ];

    $("bottomNav").innerHTML = tabs.map(function (t) {
      return '<button type="button" class="nav-btn ' + (state.activeTab === t.id ? "active" : "") + '" data-tab="' + t.id + '">'
        + '<span class="ico">' + t.ico + '</span><span>' + t.lbl + '</span></button>';
    }).join("");

    $("bottomNav").querySelectorAll(".nav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.activeTab = btn.getAttribute("data-tab");
        render();
      });
    });
  }

  // ---------- Technician Views ----------
  function viewTechCheckin() {
    const sum = state.mySummary;
    if (!sum) return '<div class="card empty-state">جاري تحميل بياناتك...</div>';

    const todayRec = sum.today && sum.today.record;
    const banner = todayRec
      ? '<div class="status-banner recorded"><span class="dot-icon">✅</span><div><strong>تم تسجيل تواجدك اليوم</strong><span>' + escapeHtml(todayRec.location) + ' — الساعة ' + escapeHtml(todayRec.time) + '</span></div></div>'
      : '<div class="status-banner pending"><span class="dot-icon">⏰</span><div><strong>لم تسجّل تواجدك اليوم بعد</strong><span>يوم ' + escapeHtml(sum.today.day) + ' (' + escapeHtml(sum.today.date) + ') — برجاء التسجيل قبل 9:30 ص.</span></div></div>';

    const offices = (sum.offices || []).map(function (o) { return o.name; });
    const q = state.officeSearch.trim();
    const filteredOffices = q ? offices.filter(function (n) { return n.includes(q); }) : offices;

    let bodyHtml = "";
    if (state.checkinMode === "work") {
      const chips = filteredOffices.map(function (name) {
        const sel = state.selectedOffices.has(name);
        return '<button type="button" class="chip ' + (sel ? "selected" : "") + '" data-office="' + escapeHtml(name) + '">' + escapeHtml(name) + '</button>';
      }).join("");
      bodyHtml = '<div class="field"><label for="officeSearchInput">ابحث واختر المكتب (يمكن اختيار أكثر من مكتب)</label>'
        + '<input id="officeSearchInput" class="input" type="search" placeholder="اكتب جزء من اسم المكتب..." value="' + escapeHtml(state.officeSearch) + '" /></div>'
        + '<div class="chips-wrap">' + (chips || '<div class="empty-state">لا توجد مكاتب مطابقة</div>') + '</div>'
        + '<div style="font-size:12px;color:var(--text-muted);margin-top:8px;">المختار: <strong>' + state.selectedOffices.size + '</strong> مكتب</div>';
    } else if (state.checkinMode === "hq") {
      bodyHtml = '<div class="hint-box" style="margin-top:0;">سيتم تسجيل: <strong>' + escapeHtml(HQ_TEXT) + '</strong></div>';
    } else {
      bodyHtml = '<div class="leave-grid">' + LEAVE_TYPES.map(function (lt) {
        return '<button type="button" class="leave-option ' + (state.selectedLeave === lt ? "selected" : "") + '" data-leave="' + escapeHtml(lt) + '">' + escapeHtml(lt) + '</button>';
      }).join("") + '</div>';
    }

    return banner
      + '<div class="card">'
      + '<h2 class="card-title">تسجيل الحركة اليومية</h2>'
      + '<div class="mode-switch">'
      + '<button type="button" class="mode-tab ' + (state.checkinMode === "work" ? "active" : "") + '" data-mode="work">🏢 مكاتب عمل</button>'
      + '<button type="button" class="mode-tab ' + (state.checkinMode === "hq" ? "active" : "") + '" data-mode="hq">🏛️ المقر</button>'
      + '<button type="button" class="mode-tab ' + (state.checkinMode === "leave" ? "active" : "") + '" data-mode="leave">🌴 إجازة</button>'
      + '</div>'
      + bodyHtml
      + '<div class="field" style="margin-top:14px;"><label for="checkinReason">سبب تغيير الخطة أو ملاحظة (اختياري)</label>'
      + '<textarea id="checkinReason" class="textarea" placeholder="مثال: بلاغ عطل طابعة أو شبكة...">' + escapeHtml(state.checkinReason) + '</textarea></div>'
      + '<button type="button" id="submitCheckinBtn" class="btn btn-primary" ' + (state.submitting ? "disabled" : "") + '>'
      + (state.submitting ? "جاري الحفظ..." : (todayRec ? "تحديث / إضافة حركة جديدة" : "تأكيد وتسجيل الآن"))
      + '</button></div>';
  }

  function viewTechHistory() {
    const sum = state.mySummary;
    if (!sum) return '<div class="card empty-state">جاري التحميل...</div>';

    const weekRows = sum.week.map(function (w) {
      if (!w.record) {
        return '<div class="list-item"><div class="list-main"><div class="title">' + escapeHtml(w.day) + '</div><div class="sub">' + escapeHtml(w.date) + '</div></div><div class="list-side"><span class="badge badge-absent">لم يسجل</span></div></div>';
      }
      const cls = w.record.isLeave ? "badge-leave" : "badge-ok";
      const lbl = w.record.isLeave ? "إجازة" : "مسجل";
      return '<div class="list-item"><div class="list-main"><div class="title">' + escapeHtml(w.day) + ' — ' + escapeHtml(w.record.location) + '</div><div class="sub">' + escapeHtml(w.date) + (w.record.reason && w.record.reason !== "-" ? " • " + escapeHtml(w.record.reason) : "") + '</div></div><div class="list-side"><span class="badge ' + cls + '">' + lbl + '</span><span class="time-txt">' + escapeHtml(w.record.time) + '</span></div></div>';
    }).join("");

    const recentRows = (sum.recent || []).map(function (r) {
      return '<div class="list-item"><div class="list-main"><div class="title">' + escapeHtml(r.location) + '</div><div class="sub">' + escapeHtml(r.day) + ' ' + escapeHtml(r.date) + (r.reason && r.reason !== "-" ? " • " + escapeHtml(r.reason) : "") + '</div></div><div class="list-side"><span class="badge ' + (r.isLeave ? "badge-leave" : "badge-ok") + '">' + (r.isLeave ? "إجازة" : "عمل") + '</span><span class="time-txt">' + escapeHtml(r.time) + '</span></div></div>';
    }).join("");

    return '<div class="kpi-grid kpi-grid-3">'
      + '<div class="kpi"><div class="num">' + sum.month.totalDays + '</div><div class="lbl">أيام مسجلة</div></div>'
      + '<div class="kpi green"><div class="num">' + sum.month.workDays + '</div><div class="lbl">عمل ومأمورية</div></div>'
      + '<div class="kpi blue"><div class="num">' + sum.month.leaveDays + '</div><div class="lbl">إجازات</div></div>'
      + '</div>'
      + '<div class="card"><h2 class="card-title">بيان الأسبوع الحالي</h2>' + weekRows + '</div>'
      + '<div class="card"><h2 class="card-title">آخر التحركات المسجلة</h2>' + (recentRows || '<div class="empty-state">لا توجد سجلات بعد</div>') + '</div>';
  }

  function viewTechPlan() {
    const sum = state.mySummary;
    if (!sum) return '<div class="card empty-state">جاري التحميل...</div>';

    const rate = sum.month.completionRate;
    const fillCls = rate < 50 ? "low" : (rate < 85 ? "mid" : "");
    const done = sum.offices.filter(function (o) { return o.visited; });
    const todo = sum.offices.filter(function (o) { return !o.visited; });

    return '<div class="card">'
      + '<h2 class="card-title">إنجاز خطة ' + escapeHtml(sum.month.label) + '<span class="badge badge-ok">' + rate + '%</span></h2>'
      + '<div style="font-size:13px;color:var(--text-muted);">تمت زيارة <strong>' + sum.month.visitedCount + '</strong> من أصل <strong>' + sum.month.targetCount + '</strong> مكتب</div>'
      + '<div class="progress-track"><div class="progress-fill ' + fillCls + '" style="width:' + rate + '%;"></div></div>'
      + '</div>'
      + '<div class="card"><h2 class="card-title">مكاتب لم تتم زيارتها (' + todo.length + ')</h2>'
      + '<div class="tag-list">' + (todo.length ? todo.map(function (o) { return '<span class="mini-tag todo">' + escapeHtml(o.name) + '</span>'; }).join("") : '<div class="empty-state">تم إنجاز جميع المكاتب! 🎉</div>') + '</div></div>'
      + '<div class="card"><h2 class="card-title">مكاتب تمت زيارتها (' + done.length + ')</h2>'
      + '<div class="tag-list">' + (done.length ? done.map(function (o) { return '<span class="mini-tag done">✓ ' + escapeHtml(o.name) + '</span>'; }).join("") : '<div class="empty-state">لم تُسجّل زيارات بعد هذا الشهر</div>') + '</div></div>';
  }

  const DEFAULT_REGION_NAMES = new Set([
    "ايمن الخولي",
    "وجيه ابو زيد",
    "كريم عاشور",
    "احمد اللقاني",
    "حماده المتيني",
    "وائل السبكي"
  ]);

  function getUserSignInfo(name) {
    const norm = normAr(name);
    const uList = state.adminUsers || [];
    const u = uList.find(function (x) { return normAr(x.name) === norm; });
    const tList = (state.adminDash && state.adminDash.teamStatus) ? state.adminDash.teamStatus : [];
    const t = tList.find(function (x) { return normAr(x.name) === norm; });

    let signOffice = (u && u.signOffice) ? u.signOffice : ((t && t.signOffice) ? t.signOffice : "");
    let isRegion;
    if (signOffice) {
      const ns = normAr(signOffice);
      isRegion = (ns === "المنطقه" || ns === "منطقه" || ns.indexOf("مقر المنطقه") !== -1);
    } else if (u && typeof u.isRegion === "boolean") {
      isRegion = u.isRegion;
      signOffice = isRegion ? "المنطقة" : "خارج المنطقة";
    } else if (t && typeof t.isRegion === "boolean") {
      isRegion = t.isRegion;
      signOffice = isRegion ? "المنطقة" : "خارج المنطقة";
    } else {
      isRegion = DEFAULT_REGION_NAMES.has(norm);
      signOffice = isRegion ? "المنطقة" : "خارج المنطقة";
    }
    return { signOffice: signOffice, isRegion: isRegion };
  }

  function formatSignTag(signInfo) {
    if (signInfo.isRegion) return '<span class="region-tag">★ المنطقة</span>';
    if (signInfo.signOffice && signInfo.signOffice !== "خارج المنطقة") {
      return '<span class="office-tag">📍 ' + escapeHtml(signInfo.signOffice) + '</span>';
    }
    return '';
  }

  // ---------- Manager Views ----------
  function formatEgyptWhatsApp(rawPhone) {
    let digits = String(rawPhone || "")
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/\D/g, "");
    if (!digits) return "";
    if (digits.startsWith("0020")) digits = digits.slice(2);
    else if (digits.startsWith("0") && digits.length === 11) digits = "2" + digits;
    else if (digits.startsWith("1") && digits.length === 10) digits = "20" + digits;
    return digits;
  }

  function getEmployeePhone(empName) {
    const target = normAr(empName);
    const list = state.adminUsers || [];
    for (let i = 0; i < list.length; i++) {
      if (normAr(list[i].name) === target && list[i].phone) {
        return formatEgyptWhatsApp(list[i].phone);
      }
    }
    return "";
  }

  function viewAdminToday() {
    const d = state.adminDash;
    if (!d) return '<div class="card empty-state">جاري تحميل التمام اليومي...</div>';

    const list = d.teamStatus.filter(function (t) {
      return state.adminFilter === "all" || t.status === state.adminFilter;
    }).slice().sort(function (a, b) {
      const sa = getUserSignInfo(a.name).isRegion;
      const sb = getUserSignInfo(b.name).isRegion;
      if (sa !== sb) return sa ? -1 : 1;
      return String(a.name).localeCompare(String(b.name), "ar");
    });

    const lateList = d.teamStatus.filter(function (t) { return t.status === "absent"; });
    const appLink = "https://jihadmohmed.github.io/beheira-tech-app/";

    const waSvgPath = '<path fill="currentColor" d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .09 5.37.09 11.97c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.62a11.94 11.94 0 0 0 5.86 1.5h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.52-8.43ZM12.06 21.85h-.01a9.9 9.9 0 0 1-5.05-1.39l-.36-.21-3.68.96.98-3.59-.23-.37a9.87 9.87 0 0 1-1.52-5.28c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.88-9.93 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/>';
    const waIconGreen = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="display:block;color:#16a34a;">' + waSvgPath + '</svg>';
    const waIconWhite = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true" style="display:block;color:#fff;flex-shrink:0;">' + waSvgPath + '</svg>';

    const groupMsgLines = [
      "⚠️ *تنبيه تسجيل التواجد اليومي*",
      "📅 التاريخ: " + (d.todayDate || ""),
      "",
      "السادة الزملاء الذين لم يقوموا بالتسجيل حتى الآن (" + lateList.length + "):"
    ];
    lateList.forEach(function (u, i) {
      groupMsgLines.push((i + 1) + ". @" + u.name);
    });
    groupMsgLines.push("");
    groupMsgLines.push("برجاء سرعة تسجيل التواجد قبل الساعة 9:30 صباحاً عبر بوابة البريد المصري:");
    groupMsgLines.push(appLink);
    const groupWaUrl = "https://wa.me/?text=" + encodeURIComponent(groupMsgLines.join("\n"));

    const rows = list.map(function (t) {
      const sign = getUserSignInfo(t.name);
      const badgeCls = t.status === "present" ? "badge-ok" : (t.status === "leave" ? "badge-leave" : "badge-absent");
      const badgeLbl = t.status === "present" ? "مسجل" : (t.status === "leave" ? "إجازة" : "لم يسجل");
      let sideActions = '<span class="time-txt">' + escapeHtml(t.time) + '</span>';
      if (t.status === "absent") {
        const waPhone = getEmployeePhone(t.name);
        const singleMsg = "السلام عليكم أ/ " + t.name + " 👋\n"
          + "تذكير سريع: لم يتم تسجيل تواجدك اليومي عن يوم (" + (d.todayDate || "") + ") حتى الآن.\n"
          + "برجاء التسجيل قبل الساعة 9:30 ص عبر بوابة البريد المصري:\n"
          + appLink;
        const waUrl = (waPhone ? ("https://wa.me/" + waPhone) : "https://wa.me/") + "?text=" + encodeURIComponent(singleMsg);
        sideActions = '<div style="display:flex;align-items:center;gap:4px;">'
          + '<a href="' + escapeHtml(waUrl) + '" target="_blank" rel="noopener" title="إرسال واتساب لـ ' + escapeHtml(t.name) + '" aria-label="إرسال واتساب لـ ' + escapeHtml(t.name) + '" style="width:28px;height:26px;display:inline-flex;align-items:center;justify-content:center;border-radius:7px;background:#e8f8ee;border:1px solid rgba(22,163,74,0.38);text-decoration:none;">' + waIconGreen + '</a>'
          + '<button type="button" class="btn btn-danger-soft btn-sm remind-one-btn" data-name="' + escapeHtml(t.name) + '" style="width:auto;height:26px;padding:0 8px;font-size:11px;display:inline-flex;align-items:center;gap:3px;">🔔 تنبيه</button>'
          + '</div>';
      }
      const hasReason = t.reason && t.reason !== "-";
      const subText = t.status === "absent"
        ? (hasReason ? cleanReason(t.reason) : "")
        : (t.location + (hasReason ? " • " + cleanReason(t.reason) : ""));
      return '<div class="list-item ' + (sign.isRegion ? "region-row" : "") + '" style="padding:7px 10px;">'
        + '<div class="list-main"><div class="title" style="font-size:13.5px;">'
        + escapeHtml(t.name) + formatSignTag(sign)
        + (t.hasPush ? ' <span title="مفعل الإشعارات" style="font-size:10.5px;">🔔</span>' : '') + '</div>'
        + (subText ? '<div class="sub">' + escapeHtml(subText) + '</div>' : '')
        + '</div>'
        + '<div class="list-side" style="gap:4px;"><span class="badge ' + badgeCls + '" style="padding:2px 7px;font-size:10.5px;">' + badgeLbl + '</span>' + sideActions + '</div></div>';
    }).join("");

    return '<div class="kpi-grid">'
      + '<div class="kpi"><div class="num">' + d.kpis.total + '</div><div class="lbl">الإجمالي</div></div>'
      + '<div class="kpi green"><div class="num">' + d.kpis.present + '</div><div class="lbl">عمل</div></div>'
      + '<div class="kpi blue"><div class="num">' + d.kpis.leave + '</div><div class="lbl">إجازة</div></div>'
      + '<div class="kpi red"><div class="num">' + d.kpis.absent + '</div><div class="lbl">لم يسجل</div></div>'
      + '</div>'
      + (lateList.length > 0
        ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:8px;">'
          + '<button type="button" id="remindAllLateBtn" class="btn btn-danger-soft btn-sm" style="width:100%;min-height:36px;font-size:12px;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;">🔔 تنبيه الكل (' + lateList.length + ')</button>'
          + '<a href="' + escapeHtml(groupWaUrl) + '" target="_blank" rel="noopener" class="btn btn-primary btn-sm" style="width:100%;min-height:36px;font-size:12px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:5px;white-space:nowrap;">' + waIconWhite + '<span>واتساب الجروب (' + lateList.length + ')</span></a>'
          + '</div>'
        : '')
      + '<div class="filter-row">'
      + '<button type="button" class="pill ' + (state.adminFilter === "all" ? "active" : "") + '" data-filter="all">الكل (' + d.kpis.total + ')</button>'
      + '<button type="button" class="pill ' + (state.adminFilter === "absent" ? "active" : "") + '" data-filter="absent">لم يسجل (' + d.kpis.absent + ')</button>'
      + '<button type="button" class="pill ' + (state.adminFilter === "present" ? "active" : "") + '" data-filter="present">مسجل (' + d.kpis.present + ')</button>'
      + '<button type="button" class="pill ' + (state.adminFilter === "leave" ? "active" : "") + '" data-filter="leave">إجازة (' + d.kpis.leave + ')</button>'
      + '</div>'
      + '<div class="card"><h2 class="card-title"><span>تمام اليوم (<span dir="ltr">' + escapeHtml(d.todayDate) + '</span>)</span><span class="region-tag">★ المنطقة أولاً</span></h2>'
      + (rows || '<div class="empty-state">لا توجد نتائج مطابقة للفلتر</div>') + '</div>';
  }

  function normAr(text) {
    const n = String(text || "")
      .trim()
      .toLowerCase()
      .replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 1632); })
      .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 1776); })
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "") // تشكيل وتطويل
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .replace(/ى/g, "ي")
      .replace(/ؤ/g, "و")
      .replace(/ئ/g, "ي")
      .replace(/\s+/g, " ");
    const map = {
      "احمد داهش": "احمد الداهش",
      "احمد مهينا": "احمد مهينه",
      "بهاء كمال": "بهاء الدين كمال",
      "محمد صابر": "محمد حفلش"
    };
    return map[n] || n;
  }

  function cleanReason(str) {
    if (!str || str === "-") return "-";
    const parts = String(str).split(/\s*[-|]\s*/).map(function (p) { return p.trim(); }).filter(function (p) {
      return p && !/\S+@\S+\.\S+/.test(p);
    });
    return parts.join(" - ") || "-";
  }

  function buildReportEntries(d) {
    const arDays = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
    const actual = (d.movements || []).map(function (m) {
      return {
        date: m.date,
        day: m.day,
        time: m.time,
        name: m.name,
        location: m.location,
        reason: cleanReason(m.reason),
        isLeave: !!m.isLeave,
        isAbsent: false
      };
    });

    // قائمة الفنيين النشطين لمتابعة من لم يسجّل
    const teamMap = {};
    (d.teamStatus || []).forEach(function (t) {
      if (t && t.name) teamMap[normAr(t.name)] = t.name;
    });
    const activeNames = Object.values(teamMap);

    // إنشاء خريطة سريعة لمن سجّل في كل يوم
    const recordedKey = new Set();
    actual.forEach(function (m) {
      recordedKey.add(m.date + "|" + normAr(m.name));
    });

    // حساب أيام العمل الرسمية (الأحد - الخميس) في الفترة المحددة (بحد أقصى 45 يوماً للأداء)
    const absentEntries = [];
    if (activeNames.length > 0 && state.reportFrom && state.reportTo && state.reportFrom <= state.reportTo) {
      const sp = state.reportFrom.split("-").map(Number);
      const ep = state.reportTo.split("-").map(Number);
      const cur = new Date(sp[0], sp[1] - 1, sp[2]);
      const end = new Date(ep[0], ep[1] - 1, ep[2]);
      let steps = 0;
      while (cur <= end && steps < 45) {
        const dow = cur.getDay(); // 0=الأحد ... 4=الخميس, 5=الجمعة, 6=السبت
        if (dow !== 5 && dow !== 6) {
          const ymd = cur.getFullYear() + "-" + String(cur.getMonth() + 1).padStart(2, "0") + "-" + String(cur.getDate()).padStart(2, "0");
          const dayName = arDays[dow];
          activeNames.forEach(function (nm) {
            const key = ymd + "|" + normAr(nm);
            if (!recordedKey.has(key)) {
              absentEntries.push({
                date: ymd,
                day: dayName,
                time: "-",
                name: nm,
                location: "لم يتم التسجيل",
                reason: "-",
                isLeave: false,
                isAbsent: true
              });
            }
          });
        }
        cur.setDate(cur.getDate() + 1);
        steps++;
      }
    }

    // إرفاق بيانات مقر التوقيع لكل صف
    const combined = actual.concat(absentEntries).map(function (m) {
      const sign = getUserSignInfo(m.name);
      return Object.assign({}, m, { signOffice: sign.signOffice, isRegion: sign.isRegion });
    });
    return combined;
  }

  function parseTimeMinutes(timeStr) {
    if (!timeStr || timeStr === "-") return 99999;
    const s = String(timeStr).trim();
    const m = s.match(/(\d{1,2}):(\d{2})/);
    if (!m) return 99999;
    let h = parseInt(m[1], 10);
    const min = parseInt(m[2], 10);
    const isPm = /PM|م/i.test(s);
    const isAm = /AM|ص/i.test(s);
    if (isPm && h < 12) h += 12;
    if (isAm && h === 12) h = 0;
    return h * 60 + min;
  }

  function sortReportEntries(list) {
    const mode = state.reportSort || "region";
    return list.slice().sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      if (mode === "region") {
        if (a.isRegion !== b.isRegion) return a.isRegion ? -1 : 1;
        if (a.isAbsent !== b.isAbsent) return a.isAbsent ? 1 : -1;
        return String(a.name).localeCompare(String(b.name), "ar");
      }
      if (mode === "time") {
        if (a.isAbsent !== b.isAbsent) return a.isAbsent ? 1 : -1;
        return parseTimeMinutes(a.time) - parseTimeMinutes(b.time);
      }
      if (mode === "alpha") {
        return String(a.name).localeCompare(String(b.name), "ar");
      }
      if (mode === "location") {
        if (a.isAbsent !== b.isAbsent) return a.isAbsent ? 1 : -1;
        return String(a.location).localeCompare(String(b.location), "ar");
      }
      if (mode === "signOffice") {
        if (a.isRegion !== b.isRegion) return a.isRegion ? -1 : 1;
        const cmp = String(a.signOffice).localeCompare(String(b.signOffice), "ar");
        if (cmp !== 0) return cmp;
        return String(a.name).localeCompare(String(b.name), "ar");
      }
      return 0;
    });
  }

  function getFilteredReportRows(d) {
    const allEntries = buildReportEntries(d);
    const empFiltered = state.reportEmp === "all"
      ? allEntries
      : allEntries.filter(function (m) { return normAr(m.name) === normAr(state.reportEmp); });
    const regionCount = empFiltered.filter(function (m) { return m.isRegion; }).length;
    const extCount = empFiltered.filter(function (m) { return !m.isRegion; }).length;
    const scopeFiltered = empFiltered.filter(function (m) {
      if (state.reportScope === "region") return m.isRegion;
      if (state.reportScope === "external") return !m.isRegion;
      return true;
    });
    const workCount = scopeFiltered.filter(function (m) { return !m.isAbsent && !m.isLeave; }).length;
    const leaveCount = scopeFiltered.filter(function (m) { return !m.isAbsent && m.isLeave; }).length;
    const absCount = scopeFiltered.filter(function (m) { return m.isAbsent; }).length;
    const recCount = workCount + leaveCount;
    const filtered = sortReportEntries(scopeFiltered.filter(function (m) {
      if (state.reportStatus === "work") return !m.isAbsent && !m.isLeave;
      if (state.reportStatus === "leave") return !m.isAbsent && m.isLeave;
      if (state.reportStatus === "recorded") return !m.isAbsent;
      if (state.reportStatus === "absent") return m.isAbsent;
      return true;
    }));
    return {
      allEntries: allEntries,
      empFiltered: empFiltered,
      scopeFiltered: scopeFiltered,
      filtered: filtered,
      regionCount: regionCount,
      extCount: extCount,
      workCount: workCount,
      leaveCount: leaveCount,
      absCount: absCount,
      recCount: recCount
    };
  }

  function computeReportEmpSummary(entries) {
    const map = {};
    (entries || []).forEach(function (m) {
      const k = normAr(m.name);
      if (!map[k]) {
        map[k] = {
          name: m.name,
          signOffice: m.signOffice,
          isRegion: m.isRegion,
          work: 0,
          leave: 0,
          absent: 0,
          total: 0,
          latestDate: "",
          latestTime: "",
          latestLocation: "",
          latestReason: "",
          latestIsLeave: false,
          locations: []
        };
      }
      const row = map[k];
      row.total++;
      if (m.isAbsent) {
        row.absent++;
      } else {
        if (m.isLeave) row.leave++;
        else row.work++;
        const loc = (m.location && String(m.location).trim() !== "-") ? String(m.location).trim() : "";
        const rsn = (m.reason && String(m.reason).trim() !== "-") ? String(m.reason).trim() : "";
        if (loc && row.locations.indexOf(loc) === -1) row.locations.push(loc);
        const dt = String(m.date || "");
        if (!row.latestDate || dt > row.latestDate || (dt === row.latestDate && parseTimeMinutes(m.time) >= parseTimeMinutes(row.latestTime))) {
          row.latestDate = dt;
          row.latestTime = m.time || "";
          row.latestLocation = loc;
          row.latestReason = rsn;
          row.latestIsLeave = !!m.isLeave;
        }
      }
    });
    return Object.values(map).map(function (r) {
      const done = r.work + r.leave;
      r.rate = r.total > 0 ? Math.round((done / r.total) * 100) : 0;
      return r;
    }).sort(function (a, b) {
      if (a.isRegion !== b.isRegion) return a.isRegion ? -1 : 1;
      if (b.absent !== a.absent) return b.absent - a.absent;
      return String(a.name).localeCompare(String(b.name), "ar");
    });
  }

  function viewAdminReports() {
    const d = state.adminDash;
    if (!d) return '<div class="card empty-state">جاري التحميل...</div>';

    const namesSet = new Set();
    (d.teamStatus || []).forEach(function (t) { if (t.name) namesSet.add(t.name); });
    (d.movements || []).forEach(function (m) { if (m.name) namesSet.add(m.name); });
    const names = Array.from(namesSet);

    const r = getFilteredReportRows(d);
    const totalScope = r.scopeFiltered.length;
    const complianceRate = totalScope > 0 ? Math.round((r.recCount / totalScope) * 100) : 0;
    const rateCls = complianceRate >= 85 ? "green" : (complianceRate >= 60 ? "blue" : "red");
    const todayStr = todayYmd();
    const isTodayPreset = state.reportFrom === todayStr && state.reportTo === todayStr;
    const viewMode = state.reportView || "summary";

    const renderEntryRow = function (m) {
      const rowCls = m.isRegion ? "list-item region-row" : "list-item";
      const tag = formatSignTag({ signOffice: m.signOffice, isRegion: m.isRegion });
      if (m.isAbsent) {
        return '<div class="' + rowCls + '" style="padding:7px 10px;"><div class="list-main"><div class="title" style="color:var(--danger);font-size:13px;">' + escapeHtml(m.name) + tag + '</div>'
          + '<div class="sub">' + escapeHtml(m.day) + '</div></div>'
          + '<div class="list-side"><span class="badge badge-absent" style="padding:2px 7px;font-size:10.5px;">لم يسجل</span><span class="time-txt">' + escapeHtml(m.date) + '</span></div></div>';
      }
      const locClean = (m.location && String(m.location).trim() !== "-") ? String(m.location).trim() : "";
      const reasonClean = (m.reason && String(m.reason).trim() !== "-") ? String(m.reason).trim() : "";
      const subText = [locClean || (m.isLeave ? "إجازة مسجلة" : "لم يُحدد المقر"), reasonClean].filter(Boolean).join(" • ");
      return '<div class="' + rowCls + '" style="padding:7px 10px;"><div class="list-main"><div class="title" style="font-size:13px;">' + escapeHtml(m.name) + tag + '</div>'
        + '<div class="sub">' + escapeHtml(subText) + '</div></div>'
        + '<div class="list-side"><span class="badge ' + (m.isLeave ? "badge-leave" : "badge-ok") + '" style="padding:2px 7px;font-size:10.5px;">' + (m.isLeave ? "إجازة" : "عمل") + '</span><span class="time-txt">' + escapeHtml(m.date) + (m.time && m.time !== "-" ? ' • ' + escapeHtml(m.time) : '') + '</span></div></div>';
    };

    const kpiStrip = totalScope > 0
      ? '<div class="kpi-grid" style="margin-bottom:5px;gap:5px;">'
        + '<div class="kpi" style="padding:4px 2px;"><div class="num" style="font-size:15px;line-height:1.15;">' + totalScope + '</div><div class="lbl" style="font-size:9.5px;">سجل</div></div>'
        + '<div class="kpi ' + rateCls + '" style="padding:4px 2px;"><div class="num" style="font-size:15px;line-height:1.15;">' + complianceRate + '%</div><div class="lbl" style="font-size:9.5px;">الالتزام</div></div>'
        + '<div class="kpi green" style="padding:4px 2px;"><div class="num" style="display:flex;justify-content:center;align-items:center;gap:4px;font-size:14px;line-height:1.15;"><span style="color:var(--brand-dark);">' + r.workCount + '</span><span style="color:var(--text-faint);font-weight:400;">/</span><span style="color:#1d4ed8;">' + r.leaveCount + '</span></div><div class="lbl" style="font-size:9.5px;">عمل / إجازة</div></div>'
        + '<div class="kpi red" style="padding:4px 2px;"><div class="num" style="font-size:15px;line-height:1.15;">' + r.absCount + '</div><div class="lbl" style="font-size:9.5px;">غياب</div></div>'
        + '</div>'
      : '';

    const filterBars = r.allEntries.length > 0
      ? '<div class="filter-row" style="margin-bottom:5px;gap:3px;flex-wrap:nowrap;overflow-x:auto;">'
        + '<button type="button" class="pill ' + (state.reportScope === "all" ? "active" : "") + '" data-rscope="all" style="padding:2px 7px;font-size:10px;white-space:nowrap;">الكل (' + r.empFiltered.length + ')</button>'
        + '<button type="button" class="pill ' + (state.reportScope === "region" ? "active" : "") + '" data-rscope="region" style="padding:2px 7px;font-size:10px;white-space:nowrap;">★ منطقة (' + r.regionCount + ')</button>'
        + '<button type="button" class="pill ' + (state.reportScope === "external" ? "active" : "") + '" data-rscope="external" style="padding:2px 7px;font-size:10px;white-space:nowrap;">خارجية (' + r.extCount + ')</button>'
        + '<button type="button" class="pill ' + (state.reportStatus === "work" ? "active" : "") + '" data-rfilter="work" style="padding:2px 7px;font-size:10px;white-space:nowrap;">عمل (' + r.workCount + ')</button>'
        + '<button type="button" class="pill ' + (state.reportStatus === "leave" ? "active" : "") + '" data-rfilter="leave" style="padding:2px 7px;font-size:10px;white-space:nowrap;">إجازة (' + r.leaveCount + ')</button>'
        + '<button type="button" class="pill ' + (state.reportStatus === "absent" ? "active" : "") + '" data-rfilter="absent" style="padding:2px 7px;font-size:10px;white-space:nowrap;">غياب (' + r.absCount + ')</button>'
        + '</div>'
      : '';

    const viewSwitcher = totalScope > 0
      ? '<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:4px;margin-bottom:5px;">'
        + '<button type="button" class="btn btn-sm ' + (viewMode === "summary" ? "btn-primary" : "btn-outline") + '" data-rview="summary" style="width:100%;min-height:28px;font-size:11px;padding:0 4px;">👤 بالموظف</button>'
        + '<button type="button" class="btn btn-sm ' + (viewMode === "days" ? "btn-primary" : "btn-outline") + '" data-rview="days" style="width:100%;min-height:28px;font-size:11px;padding:0 4px;">📅 بالأيام</button>'
        + '<button type="button" class="btn btn-sm ' + (viewMode === "list" ? "btn-primary" : "btn-outline") + '" data-rview="list" style="width:100%;min-height:28px;font-size:11px;padding:0 4px;">📋 التفاصيل</button>'
        + '</div>'
      : '';

    let bodyHtml = '';
    if (r.filtered.length === 0) {
      bodyHtml = '<div class="card empty-state" style="padding:14px 8px;">لا توجد نتائج في الفترة المحددة</div>';
    } else if (viewMode === "summary") {
      const empSum = computeReportEmpSummary(r.scopeFiltered);
      const isSingleDay = state.reportFrom === state.reportTo;
      const cards = empSum.map(function (es) {
        const tag = formatSignTag({ signOffice: es.signOffice, isRegion: es.isRegion });
        const bcls = es.rate < 60 ? "badge-absent" : (es.rate < 85 ? "badge-warn" : "badge-ok");
        const barCls = es.rate < 60 ? "low" : (es.rate < 85 ? "mid" : "");
        let locLine = '';
        if (es.work > 0 || es.leave > 0) {
          const locLabel = es.latestLocation || (es.latestIsLeave ? "إجازة مسجلة" : "لم يُحدد المقر");
          const prefix = isSingleDay ? "📍 " : "📍 آخر تواجد: ";
          const timePart = (es.latestTime && es.latestTime !== "-") ? (" • " + es.latestTime) : "";
          const rsnPart = es.latestReason ? (" • " + es.latestReason) : "";
          locLine = '<div style="font-size:10.5px;color:' + (es.latestIsLeave ? "#1d4ed8" : "var(--brand-dark)") + ';font-weight:600;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">'
            + prefix + escapeHtml(locLabel) + escapeHtml(timePart) + escapeHtml(rsnPart) + '</div>';
        }
        return '<div class="list-item report-emp-row ' + (es.isRegion ? "region-row" : "") + '" data-remp="' + escapeHtml(es.name) + '" style="cursor:pointer;padding:5px 8px;margin-bottom:4px;display:block;">'
          + '<div style="display:flex;justify-content:space-between;align-items:center;gap:4px;">'
          + '<div style="min-width:0;font-weight:700;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(es.name) + tag + '</div>'
          + '<span style="display:inline-flex;align-items:center;gap:5px;flex-shrink:0;font-size:10px;font-weight:700;">'
          + '<span style="color:var(--brand-dark);background:#eef7f1;border-radius:5px;padding:1px 4px;">ع:' + es.work + '</span>'
          + '<span style="color:#1d4ed8;background:#eff6ff;border-radius:5px;padding:1px 4px;">إ:' + es.leave + '</span>'
          + '<span style="color:var(--danger);background:#fef2f2;border-radius:5px;padding:1px 4px;">غ:' + es.absent + '</span>'
          + '<span class="badge ' + bcls + '" dir="ltr" style="padding:1px 6px;font-size:10px;">' + es.rate + '%</span>'
          + '<span style="color:var(--text-faint);font-size:13px;line-height:1;">‹</span></span>'
          + '</div>'
          + locLine
          + '<div class="progress-track" style="height:4px;margin:4px 0 0;"><div class="progress-fill ' + barCls + '" style="width:' + es.rate + '%;"></div></div>'
          + '</div>';
      }).join("");
      bodyHtml = '<div class="card" style="padding:7px 9px;">'
        + '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;">'
        + '<strong style="font-size:12.5px;color:var(--text);">ملخص الفريق (' + empSum.length + ')</strong>'
        + '<span style="font-size:10px;color:var(--text-faint);">ع = عمل • إ = إجازة • غ = غياب</span></div>'
        + cards + '</div>';
    } else if (viewMode === "days") {
      const dayGroups = {};
      r.filtered.forEach(function (m) {
        if (!dayGroups[m.date]) dayGroups[m.date] = { date: m.date, day: m.day, items: [], work: 0, leave: 0, absent: 0 };
        const g = dayGroups[m.date];
        g.items.push(m);
        if (m.isAbsent) g.absent++;
        else if (m.isLeave) g.leave++;
        else g.work++;
      });
      const sortedDates = Object.keys(dayGroups).sort(function (a, b) { return a < b ? 1 : -1; });
      const activeDay = state.reportExpandedDay || sortedDates[0];
      bodyHtml = sortedDates.map(function (dt) {
        const g = dayGroups[dt];
        const expanded = activeDay === dt;
        return '<div class="card" style="padding:0;margin-bottom:5px;overflow:hidden;">'
          + '<button type="button" class="report-day-toggle" data-rday="' + escapeHtml(dt) + '" style="width:100%;background:' + (expanded ? "var(--brand-soft)" : "#fff") + ';border:none;padding:7px 10px;display:flex;justify-content:space-between;align-items:center;gap:6px;cursor:pointer;text-align:right;">'
          + '<span style="font-weight:700;font-size:12.5px;color:var(--text);">' + escapeHtml(g.day) + ' <span dir="ltr" style="color:var(--text-muted);font-size:11px;">(' + escapeHtml(dt) + ')</span></span>'
          + '<span style="display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:700;">'
          + '<span style="color:var(--brand-dark);">عمل ' + g.work + '</span>'
          + (g.leave > 0 ? '<span style="color:#1d4ed8;">• إجازة ' + g.leave + '</span>' : '')
          + (g.absent > 0 ? '<span style="color:var(--danger);">• غياب ' + g.absent + '</span>' : '')
          + '<span style="color:var(--text-faint);font-size:13px;">' + (expanded ? "⌄" : "‹") + '</span>'
          + '</span></button>'
          + (expanded ? '<div style="padding:4px 7px 6px;">' + g.items.map(renderEntryRow).join("") + '</div>' : '')
          + '</div>';
      }).join("");
    } else {
      const limit = state.reportLimit || 60;
      const visible = r.filtered.slice(0, limit);
      const moreBtn = r.filtered.length > visible.length
        ? '<button type="button" id="reportMoreBtn" class="btn btn-soft btn-sm" style="width:100%;margin-top:5px;min-height:30px;font-size:11.5px;">عرض المزيد (' + (r.filtered.length - visible.length) + ' متبقي)</button>'
        : '';
      const backAllBtn = state.reportEmp !== "all"
        ? '<button type="button" id="reportBackAllBtn" class="btn btn-soft btn-sm" style="width:auto;min-height:24px;padding:0 9px;font-size:11px;">→ الكل</button>'
        : '';
      bodyHtml = '<div class="card" style="padding:7px 9px;"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;"><span style="font-weight:700;font-size:12.5px;">السجلات المفصلة (' + r.filtered.length + ')</span>' + backAllBtn + '</div>'
        + visible.map(renderEntryRow).join("") + moreBtn + '</div>';
    }

    return '<div class="card" style="padding:7px 9px;margin-bottom:6px;">'
      + '<div class="date-grid" style="gap:5px;margin-bottom:5px;">'
      + '<input id="reportFrom" type="date" aria-label="من تاريخ" class="input" style="padding:4px 6px;font-size:11.5px;height:31px;" value="' + escapeHtml(state.reportFrom) + '" />'
      + '<input id="reportTo" type="date" aria-label="إلى تاريخ" class="input" style="padding:4px 6px;font-size:11.5px;height:31px;" value="' + escapeHtml(state.reportTo) + '" />'
      + '</div>'
      + '<div class="date-grid" style="gap:5px;margin-bottom:5px;">'
      + '<select id="reportEmp" aria-label="الموظف" class="select" style="padding:3px 6px;font-size:11.5px;height:31px;"><option value="all">كل الموظفين (' + names.length + ')</option>'
      + names.map(function (n) { return '<option value="' + escapeHtml(n) + '" ' + (state.reportEmp === n ? "selected" : "") + '>' + escapeHtml(n) + '</option>'; }).join("")
      + '</select>'
      + '<select id="reportSort" aria-label="الترتيب" class="select" style="padding:3px 6px;font-size:11.5px;height:31px;">'
      + '<option value="region" ' + (state.reportSort === "region" ? "selected" : "") + '>★ المنطقة أولاً</option>'
      + '<option value="time" ' + (state.reportSort === "time" ? "selected" : "") + '>وقت التسجيل</option>'
      + '<option value="alpha" ' + (state.reportSort === "alpha" ? "selected" : "") + '>أبجدي (الاسم)</option>'
      + '<option value="location" ' + (state.reportSort === "location" ? "selected" : "") + '>مقر التواجد</option>'
      + '<option value="signOffice" ' + (state.reportSort === "signOffice" ? "selected" : "") + '>مقر التوقيع</option>'
      + '</select>'
      + '</div>'
      + '<div style="display:flex;align-items:center;gap:4px;">'
      + '<button type="button" class="pill ' + (isTodayPreset ? "active" : "") + '" data-rpreset="today" style="padding:3px 8px;font-size:10.5px;">اليوم</button>'
      + '<button type="button" class="pill" data-rpreset="week" style="padding:3px 8px;font-size:10.5px;">أسبوع</button>'
      + '<button type="button" class="pill" data-rpreset="month" style="padding:3px 8px;font-size:10.5px;">شهر</button>'
      + '<button type="button" id="applyReportFilter" class="btn btn-primary btn-sm" style="flex:1;min-height:29px;padding:0 8px;font-size:11.5px;">عرض</button>'
      + '<button type="button" id="printReportBtn" class="btn btn-outline btn-sm" style="width:auto;min-height:29px;padding:0 8px;font-size:11px;" title="طباعة أو حفظ PDF">🖨️</button>'
      + '<button type="button" id="exportCsvBtn" class="btn btn-soft btn-sm" style="width:auto;min-height:29px;padding:0 8px;font-size:11px;">CSV</button>'
      + '</div></div>'
      + kpiStrip
      + filterBars
      + viewSwitcher
      + bodyHtml;
  }

  function viewAdminTeam() {
    const list = (state.adminUsers || []).slice().sort(function (a, b) {
      if (a.role !== b.role) return a.role === "manager" ? 1 : -1;
      const sa = getUserSignInfo(a.name).isRegion;
      const sb = getUserSignInfo(b.name).isRegion;
      if (sa !== sb) return sa ? -1 : 1;
      return String(a.name).localeCompare(String(b.name), "ar");
    });
    const q = state.teamSearch.trim();
    const filtered = q ? list.filter(function (u) { return u.name.includes(q) || (u.email || "").includes(q) || (u.phone || "").includes(q); }) : list;

    const activeTechs = list.filter(function (u) { return u.role !== "manager" && u.active; }).length;
    const revealed = state.revealedPins || new Set();

    const cards = filtered.map(function (u) {
      const isMgr = u.role === "manager";
      const sign = getUserSignInfo(u.name);
      const isPinShown = revealed.has(u.name);
      const statusBadge = isMgr
        ? '<span class="badge badge-warn" style="padding:2px 7px;font-size:10.5px;">مدير</span>'
        : (u.active ? '<span class="badge badge-ok" style="padding:2px 7px;font-size:10.5px;">نشط</span>' : '<span class="badge badge-absent" style="padding:2px 7px;font-size:10.5px;">موقوف</span>');
      const officeCount = (u.offices || []).length;
      const pinDisplay = isPinShown ? escapeHtml(u.pin || "****") : "••••";
      const meta = isMgr
        ? 'حساب إدارة ومتابعة'
        : (escapeHtml(sign.signOffice) + ' • ' + officeCount + ' مكتب • '
          + '<button type="button" class="team-pin-eye" data-name="' + escapeHtml(u.name) + '" title="' + (isPinShown ? "إخفاء الرمز" : "إظهار الرمز") + '" style="background:none;border:none;padding:0;font-size:11.5px;color:var(--text-muted);cursor:pointer;font-weight:700;">'
          + 'PIN: <span dir="ltr" style="letter-spacing:0.5px;">' + pinDisplay + '</span> ' + (isPinShown ? "🙈" : "👁") + '</button>'
          + (u.hasPush ? ' • 🔔' : ''));
      const actions = isMgr
        ? '<div style="display:flex;gap:5px;margin-top:7px;">'
          + '<button type="button" class="btn btn-outline btn-sm team-reset-btn" data-name="' + escapeHtml(u.name) + '" style="width:auto;height:28px;padding:0 10px;font-size:11.5px;">🔑 تغيير PIN</button>'
          + '</div>'
        : '<div style="display:flex;align-items:center;gap:4px;margin-top:7px;flex-wrap:nowrap;">'
          + '<button type="button" class="btn btn-soft btn-sm team-sign-btn" data-name="' + escapeHtml(u.name) + '" style="flex:1;height:28px;padding:0 6px;font-size:11px;white-space:nowrap;">' + (sign.isRegion ? '★ المنطقة' : '📍 التوقيع') + '</button>'
          + '<button type="button" class="btn btn-soft btn-sm team-offices-btn" data-name="' + escapeHtml(u.name) + '" style="flex:1;height:28px;padding:0 6px;font-size:11px;white-space:nowrap;">🏢 المكاتب (' + officeCount + ')</button>'
          + '<button type="button" class="btn btn-outline btn-sm team-reset-btn" data-name="' + escapeHtml(u.name) + '" style="width:auto;height:28px;padding:0 8px;font-size:11px;white-space:nowrap;" title="تغيير رمز الدخول">🔑 PIN</button>'
          + '<button type="button" class="btn btn-outline btn-sm team-toggle-btn" data-name="' + escapeHtml(u.name) + '" data-active="' + (u.active ? "0" : "1") + '" style="width:30px;height:28px;padding:0;font-size:12px;" title="' + (u.active ? "إيقاف الحساب" : "تفعيل الحساب") + '" aria-label="' + (u.active ? "إيقاف" : "تفعيل") + '">' + (u.active ? "⏸" : "▶") + '</button>'
          + '<button type="button" class="btn btn-danger-soft btn-sm team-delete-btn" data-name="' + escapeHtml(u.name) + '" style="width:30px;height:28px;padding:0;font-size:12px;" title="حذف الموظف" aria-label="حذف">🗑</button>'
          + '</div>';
      return '<div class="card ' + (sign.isRegion && !isMgr ? "region-card" : "") + '" style="padding:9px 11px;margin-bottom:7px;">'
        + '<div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">'
        + '<div style="min-width:0;"><strong style="font-size:13.5px;">' + escapeHtml(u.name) + (!isMgr ? formatSignTag(sign) : '') + '</strong><div class="member-meta" style="font-size:11.5px;margin-top:2px;">' + meta + '</div></div>'
        + statusBadge
        + '</div>'
        + actions
        + '</div>';
    }).join("");

    return '<div class="card" style="background:var(--brand-soft);border-color:rgba(0,127,62,0.18);padding:9px 11px;margin-bottom:7px;">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">'
      + '<div><strong style="color:var(--brand-dark);font-size:13.5px;">إدارة الفريق والمكاتب</strong><div style="font-size:11.5px;color:var(--text-muted);">النشطون: ' + activeTechs + ' • الإجمالي: ' + list.length + '</div></div>'
      + '<button type="button" id="openAddUserBtn" class="btn btn-primary btn-sm" style="width:auto;min-height:32px;padding:0 12px;font-size:12px;">+ إضافة موظف</button>'
      + '</div></div>'
      + '<div class="field" style="margin-bottom:7px;"><input id="teamSearchInput" class="input" type="search" style="padding:7px 10px;font-size:13px;" placeholder="ابحث بالاسم أو الرقم..." value="' + escapeHtml(state.teamSearch) + '" /></div>'
      + (cards || '<div class="card empty-state">لا يوجد موظفون مطابقون للبحث</div>');
  }

  function viewAdminPlans() {
    const d = state.adminDash;
    if (!d) return '<div class="card empty-state">جاري التحميل...</div>';

    const items = (d.planSummary || []).slice();
    const totalVisited = items.reduce(function (s, p) { return s + (p.visitedCount || 0); }, 0);
    const totalTarget = items.reduce(function (s, p) { return s + (p.target || 0); }, 0);
    const totalRate = totalTarget > 0 ? Math.round((totalVisited / totalTarget) * 100) : 0;

    const sortMode = state.planSort || "desc";
    items.sort(function (a, b) {
      if (sortMode === "asc") return (a.rate - b.rate) || String(a.name).localeCompare(String(b.name), "ar");
      if (sortMode === "alpha") return String(a.name).localeCompare(String(b.name), "ar");
      return (b.rate - a.rate) || String(a.name).localeCompare(String(b.name), "ar");
    });

    return '<div class="card" style="background:var(--brand-soft);border-color:rgba(0,127,62,0.2);padding:10px 12px;margin-bottom:8px;">'
      + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">'
      + '<strong style="color:var(--brand-dark);font-size:13.5px;">خطة الزيارات — ' + escapeHtml(d.monthLabel) + '</strong>'
      + '<span class="badge ' + (totalRate < 50 ? "badge-absent" : (totalRate < 85 ? "badge-warn" : "badge-ok")) + '" dir="ltr">' + totalRate + '% (' + totalVisited + '/' + totalTarget + ')</span>'
      + '</div>'
      + '<div class="progress-track" style="margin:6px 0 4px;"><div class="progress-fill ' + (totalRate < 50 ? "low" : (totalRate < 85 ? "mid" : "")) + '" style="width:' + totalRate + '%;"></div></div>'
      + '<div style="font-size:11px;color:var(--text-muted);">إجمالي إنجاز الفريق: <strong>' + totalVisited + '</strong> من <strong>' + totalTarget + '</strong> مكتب • اضغط على أي اسم للتفاصيل</div>'
      + '</div>'
      + '<div class="filter-row" style="margin-bottom:7px;gap:5px;">'
      + '<button type="button" class="pill ' + (sortMode === "desc" ? "active" : "") + '" data-plansort="desc" style="padding:4px 10px;font-size:11.5px;">الأعلى %</button>'
      + '<button type="button" class="pill ' + (sortMode === "asc" ? "active" : "") + '" data-plansort="asc" style="padding:4px 10px;font-size:11.5px;">الأقل %</button>'
      + '<button type="button" class="pill ' + (sortMode === "alpha" ? "active" : "") + '" data-plansort="alpha" style="padding:4px 10px;font-size:11.5px;">بالاسم</button>'
      + '</div>'
      + items.map(function (p) {
        const cls = p.rate < 50 ? "low" : (p.rate < 85 ? "mid" : "");
        const bcls = p.rate < 50 ? "badge-absent" : (p.rate < 85 ? "badge-warn" : "badge-ok");
        const expanded = state.expandedPlan === p.name;
        const details = expanded
          ? '<div class="plan-details">'
            + '<strong>متبقية (' + p.unvisited.length + '):</strong>'
            + '<div class="tag-list">' + (p.unvisited.length ? p.unvisited.map(function (o) { return '<span class="mini-tag todo">' + escapeHtml(o) + '</span>'; }).join("") : '<span class="mini-tag done">تم إنجاز الكل ✅</span>') + '</div>'
            + '<strong>تمت زيارتها (' + p.visited.length + '):</strong>'
            + '<div class="tag-list">' + (p.visited.length ? p.visited.map(function (o) { return '<span class="mini-tag done">✓ ' + escapeHtml(o) + '</span>'; }).join("") : '<span style="color:var(--text-faint);">لا يوجد</span>') + '</div>'
            + '</div>'
          : "";
        return '<div class="card plan-card" data-plan-emp="' + escapeHtml(p.name) + '" style="cursor:pointer;padding:9px 11px;margin-bottom:7px;">'
          + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">'
          + '<strong style="font-size:13.5px;">' + escapeHtml(p.name) + '</strong>'
          + '<span style="display:inline-flex;align-items:center;gap:5px;"><span class="badge ' + bcls + '" dir="ltr" style="padding:2px 7px;font-size:10.5px;">' + p.rate + '% (' + p.visitedCount + '/' + p.target + ')</span><span style="color:var(--text-faint);font-size:14px;line-height:1;">' + (expanded ? "⌄" : "‹") + '</span></span>'
          + '</div>'
          + '<div class="progress-track" style="margin-top:6px;"><div class="progress-fill ' + cls + '" style="width:' + p.rate + '%;"></div></div>'
          + details + '</div>';
      }).join("");
  }

  // ---------- Cisco Directory View ----------
  function ciscoEntryKey(r) {
    return (r[0] || "") + "|" + (r[1] || "") + "|" + (r[2] || "") + "|" + (r[3] || "");
  }

  function openCiscoCorrectionModal(entry) {
    const backdrop = $("adminActionModal");
    const body = $("adminActionModalBody");
    if (!backdrop || !body) return;
    body.innerHTML = '<h2 class="card-title" style="margin-bottom:10px;"><span>✏️ بلاغ تصحيح بيانات فرع</span>'
      + '<button type="button" id="closeCiscoFixModal" class="btn btn-outline btn-sm">إغلاق</button></h2>'
      + '<div style="font-size:13px;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin-bottom:10px;line-height:1.6;">'
      + '<strong>' + escapeHtml(entry.name || "-") + '</strong><br>'
      + '<span style="color:var(--text-muted);font-size:12px;">' + escapeHtml([entry.sector, entry.region].filter(Boolean).join(" • ") || "-") + '</span>'
      + (entry.phone ? '<div style="font-size:12px;">☎️ الحالي: ' + escapeHtml(entry.phone) + '</div>' : '')
      + (entry.email ? '<div style="font-size:12px;word-break:break-all;">✉️ الحالي: ' + escapeHtml(entry.email) + '</div>' : '')
      + '</div>'
      + '<div class="field"><label for="ciscoFixNote">ما هي البيانات الصحيحة؟</label>'
      + '<textarea id="ciscoFixNote" class="textarea" rows="3" placeholder="مثال: رقم السيسكو الجديد هو ... أو الإيميل الصحيح هو ..."></textarea></div>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">'
      + '<button type="button" id="ciscoFixWaBtn" class="btn btn-primary btn-sm" style="width:100%;">📤 إرسال واتساب</button>'
      + '<button type="button" id="ciscoFixCopyBtn" class="btn btn-soft btn-sm" style="width:100%;">📋 نسخ البلاغ</button>'
      + '</div>';
    backdrop.classList.remove("hidden");
    const closeFn = function () { backdrop.classList.add("hidden"); };
    const closeBtn = $("closeCiscoFixModal");
    if (closeBtn) closeBtn.addEventListener("click", closeFn);
    const buildMsg = function () {
      const note = ($("ciscoFixNote") ? $("ciscoFixNote").value : "").trim();
      return [
        "✏️ طلب تصحيح بيانات فرع – بوابة البريد المصري",
        "📮 الفرع: " + (entry.name || "-"),
        (entry.sector || entry.region) ? ("🏢 القطاع/المنطقة: " + [entry.sector, entry.region].filter(Boolean).join(" • ")) : "",
        entry.phone ? ("☎️ الرقم الحالي: " + entry.phone) : "",
        entry.email ? ("✉️ البريد الحالي: " + entry.email) : "",
        "📝 التصحيح المطلوب: " + (note || "(يرجى كتابة التعديل)")
      ].filter(Boolean).join("\n");
    };
    const waBtn = $("ciscoFixWaBtn");
    if (waBtn) {
      waBtn.addEventListener("click", function () {
        const msg = buildMsg();
        window.open("https://wa.me/?text=" + encodeURIComponent(msg), "_blank", "noopener");
        closeFn();
      });
    }
    const copyBtn = $("ciscoFixCopyBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        const msg = buildMsg();
        if (navigator.clipboard) navigator.clipboard.writeText(msg).catch(function () {});
        showToast("تم نسخ بلاغ التصحيح ✅", "ok");
        closeFn();
      });
    }
  }

  function computeCiscoFiltered(rows, favSet) {
    const qNorm = normAr(state.ciscoQuery);
    const qTokens = qNorm ? qNorm.split(" ").filter(Boolean) : [];
    return (rows || []).filter(function (r) {
      const key = ciscoEntryKey(r);
      if (state.ciscoFavOnly && !favSet.has(key)) return false;
      if (state.ciscoSector !== "all" && normAr(r[0]) !== normAr(state.ciscoSector)) return false;
      if (state.ciscoRegion !== "all" && normAr(r[1]) !== normAr(state.ciscoRegion)) return false;
      if (qTokens.length > 0) {
        const hay = normAr((r[2] || "") + " " + (r[3] || "") + " " + (r[4] || "") + " " + (r[1] || "") + " " + (r[0] || ""));
        for (let i = 0; i < qTokens.length; i++) {
          if (!hay.includes(qTokens[i])) return false;
        }
      }
      return true;
    });
  }

  function buildCiscoResultsHtml(filtered, favSet) {
    const visible = filtered.slice(0, state.ciscoLimit || 40);
    const cardsHtml = visible.map(function (r, idx) {
      const key = ciscoEntryKey(r);
      const isFav = favSet.has(key);
      const phone = r[3] || "";
      const email = r[4] || "";
      const mapsQuery = "مكتب بريد " + (r[2] || "") + (r[1] ? " " + r[1] : "") + " مصر";
      const mapsUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapsQuery);
      const colCount = (phone ? 1 : 0) + (email ? 2 : 0) + 1;
      const gridStyle = ' style="grid-template-columns:repeat(' + colCount + ',minmax(0,1fr));"';
      const shareLines = [
        "📮 " + (r[2] || "مكتب بريد"),
        (r[0] || r[1]) ? ("🏢 " + [r[0], r[1]].filter(Boolean).join(" • ")) : "",
        phone ? ("☎️ سيسكو: " + phone) : "",
        email ? ("✉️ بريد: " + email) : "",
        "📍 الخريطة: " + mapsUrl,
        "📲 عبر بوابة البريد المصري: https://jihadmohmed.github.io/beheira-tech-app/download.html"
      ].filter(Boolean).join("\n");
      const waShareUrl = "https://wa.me/?text=" + encodeURIComponent(shareLines);
      return '<div class="card cisco-card">'
        + '<div class="cisco-top">'
        + '<div class="cisco-title-wrap"><div class="cisco-title">' + escapeHtml(r[2] || "-") + '</div>'
        + '<div class="cisco-meta">' + escapeHtml(r[0] || "-") + (r[1] ? " • " + escapeHtml(r[1]) : "") + '</div></div>'
        + '<div class="cisco-top-left">'
        + (phone ? '<span class="cisco-phone-chip">☎️ ' + escapeHtml(phone) + '</span>' : '')
        + '<button type="button" class="cisco-fav-btn ' + (isFav ? "active" : "") + '" data-cisco-fav="' + escapeHtml(key) + '" aria-label="مفضلة">' + (isFav ? "★" : "☆") + '</button>'
        + '</div></div>'
        + (email ? '<div class="cisco-email" title="' + escapeHtml(email) + '">✉️ ' + escapeHtml(email) + '</div>' : '')
        + '<div class="cisco-actions"' + gridStyle + '>'
        + (phone ? '<button type="button" class="btn btn-soft btn-sm cisco-copy-btn" data-copy="' + escapeHtml(phone) + '" data-label="الرقم">نسخ الرقم</button>' : '')
        + (email ? '<a class="btn btn-primary btn-sm" href="mailto:' + escapeHtml(email.trim()) + '">✉️ إيميل</a>' : '')
        + (email ? '<button type="button" class="btn btn-outline btn-sm cisco-copy-btn" data-copy="' + escapeHtml(email) + '" data-label="البريد">نسخ إيميل</button>' : '')
        + '<a class="btn btn-outline btn-sm" target="_blank" rel="noopener" href="' + escapeHtml(mapsUrl) + '">📍 خريطة</a>'
        + '</div>'
        + '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:6px;padding-top:6px;border-top:1px dashed var(--line);">'
        + '<a href="' + escapeHtml(waShareUrl) + '" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;color:#007F3E;text-decoration:none;"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" style="display:block;color:#16a34a;flex-shrink:0;"><path fill="currentColor" d="M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .09 5.37.09 11.97c0 2.11.55 4.17 1.6 5.99L0 24l6.2-1.62a11.94 11.94 0 0 0 5.86 1.5h.01c6.6 0 11.97-5.37 11.97-11.97 0-3.2-1.25-6.2-3.52-8.43ZM12.06 21.85h-.01a9.9 9.9 0 0 1-5.05-1.39l-.36-.21-3.68.96.98-3.59-.23-.37a9.87 9.87 0 0 1-1.52-5.28c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.83 9.83 0 0 1 2.9 7c0 5.46-4.44 9.88-9.93 9.88Zm5.43-7.41c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.62.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35Z"/></svg><span>مشاركة واتساب</span></a>'
        + '<button type="button" class="cisco-fix-btn" data-cisco-idx="' + idx + '" data-cisco-sector="' + escapeHtml(r[0] || "") + '" data-cisco-region="' + escapeHtml(r[1] || "") + '" data-cisco-name="' + escapeHtml(r[2] || "") + '" data-cisco-phone="' + escapeHtml(phone) + '" data-cisco-email="' + escapeHtml(email) + '" style="background:none;border:none;padding:0;font-size:11.5px;font-weight:700;color:var(--text-muted);cursor:pointer;">✏️ تصحيح بيانات</button>'
        + '</div></div>';
    }).join("");

    const moreBtn = filtered.length > visible.length
      ? '<button type="button" id="ciscoMoreBtn" class="btn btn-soft" style="margin-top:4px;font-size:13px;">عرض المزيد (' + (filtered.length - visible.length) + ' متبقي)</button>'
      : '';

    return (cardsHtml || '<div class="card empty-state">لا توجد نتائج مطابقة للبحث</div>') + moreBtn;
  }

  function updateCiscoResultsInPlace() {
    const wrap = $("ciscoResultsWrap");
    if (!wrap) { render(); return; }
    const favSet = new Set(state.ciscoFavs || []);
    const filtered = computeCiscoFiltered(state.ciscoRows || [], favSet);
    wrap.innerHTML = buildCiscoResultsHtml(filtered, favSet);
    const cnt = $("ciscoAllCount");
    if (cnt) cnt.textContent = String(filtered.length);
    bindCiscoCardEvents();
  }

  function bindCiscoCardEvents() {
    document.querySelectorAll(".cisco-fav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-cisco-fav");
        const idx = state.ciscoFavs.indexOf(key);
        if (idx >= 0) state.ciscoFavs.splice(idx, 1);
        else state.ciscoFavs.push(key);
        saveCiscoFavs();
        render();
      });
    });
    document.querySelectorAll(".cisco-copy-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const val = btn.getAttribute("data-copy");
        const lbl = btn.getAttribute("data-label") || "";
        if (navigator.clipboard) navigator.clipboard.writeText(val).catch(function () {});
        showToast("تم نسخ " + lbl + ": " + val, "ok");
      });
    });
    document.querySelectorAll(".cisco-fix-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openCiscoCorrectionModal({
          sector: btn.getAttribute("data-cisco-sector") || "",
          region: btn.getAttribute("data-cisco-region") || "",
          name: btn.getAttribute("data-cisco-name") || "",
          phone: btn.getAttribute("data-cisco-phone") || "",
          email: btn.getAttribute("data-cisco-email") || ""
        });
      });
    });
    const cMore = $("ciscoMoreBtn");
    if (cMore) {
      cMore.addEventListener("click", function () {
        state.ciscoLimit = (state.ciscoLimit || 40) + 40;
        updateCiscoResultsInPlace();
      });
    }
  }

  function viewCiscoDirectory() {
    if (state.ciscoLoading) {
      return '<div class="card empty-state">جاري تحميل دليل السيسكو لجميع قطاعات البريد المصري... ⏳<br><span style="font-size:11.5px;color:var(--text-faint);">(سيُحفظ على جهازك للعمل أوفلاين بسرعة فائقة بعد التحميل الأول)</span></div>';
    }
    const rows = state.ciscoRows;
    if (!rows || rows.length === 0) {
      return '<div class="card empty-state">تعذر تحميل دليل السيسكو حالياً.<div style="margin-top:10px;"><button type="button" id="ciscoRetryBtn" class="btn btn-primary btn-sm">↻ إعادة المحاولة</button></div></div>';
    }

    const favSet = new Set(state.ciscoFavs || []);
    const sectorSet = new Set();
    const regionSet = new Set();
    rows.forEach(function (r) {
      if (r[0]) sectorSet.add(r[0]);
      if (state.ciscoSector === "all" || normAr(r[0]) === normAr(state.ciscoSector)) {
        if (r[1]) regionSet.add(r[1]);
      }
    });
    const sectors = Array.from(sectorSet).sort(function (a, b) { return a.localeCompare(b, "ar"); });
    const regions = Array.from(regionSet).sort(function (a, b) { return a.localeCompare(b, "ar"); });

    if (state.ciscoRegion !== "all" && !regions.some(function (x) { return normAr(x) === normAr(state.ciscoRegion); })) {
      state.ciscoRegion = "all";
    }

    const filtered = computeCiscoFiltered(rows, favSet);
    const resultsHtml = buildCiscoResultsHtml(filtered, favSet);

    const pushChip = state.oneSignalSubId
      ? '<span title="إشعارات التحديثات مفعّلة" style="font-size:11px;font-weight:700;color:var(--brand-dark);background:var(--brand-soft);border:1px solid rgba(0,127,62,0.22);border-radius:999px;padding:4px 9px;white-space:nowrap;">🔔 مفعّل ✓</span>'
      : '<button type="button" id="ciscoEnablePushBtn" style="font-size:11px;font-weight:700;color:var(--brand-dark);background:var(--brand-soft);border:1px solid rgba(0,127,62,0.28);border-radius:999px;padding:4px 9px;cursor:pointer;white-space:nowrap;">🔔 ' + (getNotificationPermissionState() === "granted" ? 'ربط' : 'إشعارات') + '</button>';

    return '<div class="card cisco-filter-card" style="padding:10px;margin-bottom:8px;">'
      + '<input id="ciscoSearchInput" class="input" type="search" autocomplete="off" style="font-size:13.5px;padding:8px 11px;margin-bottom:7px;" placeholder="🔍 ابحث باسم المكتب أو الرقم أو الإيميل..." value="' + escapeHtml(state.ciscoQuery) + '" />'
      + '<div class="date-grid" style="gap:7px;margin-bottom:8px;">'
      + '<select id="ciscoSectorSel" class="select" aria-label="القطاع" style="font-size:13px;padding:6px 8px;">'
      + '<option value="all" ' + (state.ciscoSector === "all" ? "selected" : "") + '>كل القطاعات</option>'
      + sectors.map(function (s) { return '<option value="' + escapeHtml(s) + '" ' + (normAr(state.ciscoSector) === normAr(s) ? "selected" : "") + '>' + escapeHtml(s) + '</option>'; }).join("")
      + '</select>'
      + '<select id="ciscoRegionSel" class="select" aria-label="المنطقة" style="font-size:13px;padding:6px 8px;">'
      + '<option value="all" ' + (state.ciscoRegion === "all" ? "selected" : "") + '>كل المناطق</option>'
      + regions.map(function (rg) { return '<option value="' + escapeHtml(rg) + '" ' + (normAr(state.ciscoRegion) === normAr(rg) ? "selected" : "") + '>' + escapeHtml(rg) + '</option>'; }).join("")
      + '</select>'
      + '</div>'
      + '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;flex-wrap:wrap;">'
      + '<div style="display:flex;align-items:center;gap:5px;">'
      + '<button type="button" class="pill ' + (!state.ciscoFavOnly ? "active" : "") + '" data-ciscofavmode="0" style="padding:4px 10px;font-size:11.5px;">الكل (<span id="ciscoAllCount">' + filtered.length + '</span>)</button>'
      + '<button type="button" class="pill ' + (state.ciscoFavOnly ? "active" : "") + '" data-ciscofavmode="1" style="padding:4px 10px;font-size:11.5px;">★ (' + favSet.size + ')</button>'
      + '</div>'
      + '<div style="display:flex;align-items:center;gap:5px;">'
      + pushChip
      + '<a href="download.html" title="رابط وباركود التطبيق" style="font-size:11px;font-weight:700;color:var(--brand);background:#fff;border:1px solid var(--line-strong);border-radius:999px;padding:4px 9px;text-decoration:none;white-space:nowrap;">📲 QR</a>'
      + '</div>'
      + '</div>'
      + '</div>'
      + '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:var(--text-faint);margin:0 4px 7px;">'
      + '<span>إجمالي الدليل: ' + rows.length + ' جهة</span>'
      + (state.ciscoUpdatedAt ? '<span>آخر تحديث: <span dir="ltr">' + escapeHtml(state.ciscoUpdatedAt) + '</span></span>' : '')
      + '</div>'
      + '<div id="ciscoResultsWrap">' + resultsHtml + '</div>';
  }

  // ---------- Settings & Push Testing ----------
  function viewSettings() {
    const isManager = state.session && state.session.user && state.session.user.role === "manager";
    const isNativeApk = !!(window.BeheiraNative && typeof window.BeheiraNative.getOneSignalPushId === "function");
    const perm = getNotificationPermissionState();
    const isPushOn = perm === "granted" || isNativeApk;
    const permBadge = perm === "granted"
      ? '<span class="badge badge-ok" style="padding:2px 7px;font-size:10.5px;">مفعّلة ✅</span>'
      : (perm === "denied"
        ? '<span class="badge badge-absent" style="padding:2px 7px;font-size:10.5px;">مرفوضة</span>'
        : (perm === "unsupported"
          ? '<span class="badge badge-warn" style="padding:2px 7px;font-size:10.5px;">غير مدعومة</span>'
          : '<span class="badge badge-warn" style="padding:2px 7px;font-size:10.5px;">غير مفعّلة</span>'));

    const installBtn = (!isNativeApk && deferredInstallPrompt)
      ? '<button type="button" id="installPwaBtn" class="btn btn-soft btn-sm" style="width:100%;min-height:34px;font-size:12px;">📲 تثبيت التطبيق على الشاشة</button>'
      : '';

    const changePinCard = (!state.demoMode)
      ? '<div class="card" style="padding:10px 12px;margin-bottom:8px;"><h2 class="card-title" style="font-size:13.5px;margin-bottom:7px;">تغيير رمز الدخول (PIN)</h2>'
        + '<div class="date-grid" style="gap:7px;margin-bottom:7px;">'
        + '<input id="oldPinInput" type="password" inputmode="numeric" class="input" style="padding:6px 8px;font-size:12.5px;" placeholder="الرمز الحالي" />'
        + '<input id="newPinInput" type="password" inputmode="numeric" class="input" style="padding:6px 8px;font-size:12.5px;" placeholder="الرمز الجديد (4-6)" />'
        + '</div><button type="button" id="changePinBtn" class="btn btn-outline btn-sm" style="width:100%;min-height:34px;font-size:12.5px;">حفظ الرمز الجديد</button></div>'
      : '';

    // إعدادات الـ API و OneSignal تظهر للمدير فقط (حماية ومنع العبث بالربط)
    const apiConfigCard = isManager
      ? '<div class="card" style="padding:10px 12px;margin-bottom:8px;">'
        + '<h2 class="card-title" style="font-size:13.5px;margin-bottom:7px;">ربط Google Sheet API و OneSignal <span class="badge badge-warn" style="padding:2px 7px;font-size:10.5px;">مدير فقط</span></h2>'
        + '<div class="field" style="margin-bottom:6px;"><label for="cfgApiUrl" style="font-size:11px;margin-bottom:2px;">رابط Google Apps Script Web App (/exec)</label>'
        + '<input id="cfgApiUrl" type="url" dir="ltr" class="input" style="padding:6px 8px;font-size:12px;" placeholder="https://script.google.com/macros/s/.../exec" value="' + escapeHtml(state.apiUrl) + '" /></div>'
        + '<div class="field" style="margin-bottom:7px;"><label for="cfgOneSignal" style="font-size:11px;margin-bottom:2px;">OneSignal App ID</label>'
        + '<input id="cfgOneSignal" type="text" dir="ltr" class="input" style="padding:6px 8px;font-size:12px;" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" value="' + escapeHtml(state.oneSignalAppId) + '" /></div>'
        + '<div style="display:flex;gap:7px;">'
        + '<button type="button" id="saveSettingsBtn" class="btn btn-primary btn-sm" style="flex:1;min-height:34px;font-size:12.5px;">حفظ الإعدادات</button>'
        + '<button type="button" id="testApiBtn" class="btn btn-outline btn-sm" style="width:auto;min-height:34px;padding:0 12px;font-size:12px;">فحص الربط</button>'
        + '</div></div>'
      : '';

    const broadcastCard = (isManager && !state.demoMode)
      ? '<div class="card" style="border-top:3px solid var(--gold);padding:10px 12px;margin-bottom:8px;">'
        + '<h2 class="card-title" style="font-size:13.5px;margin-bottom:7px;">📣 إرسال إشعار فوري للجميع <span class="badge badge-ok" style="padding:2px 7px;font-size:10.5px;">مدير فقط</span></h2>'
        + '<div class="date-grid" style="gap:7px;margin-bottom:6px;">'
        + '<div class="field" style="margin:0;"><label for="bcAudience" style="font-size:11px;margin-bottom:2px;">الفئة المستهدفة</label>'
        + '<select id="bcAudience" class="select" style="padding:6px 8px;font-size:12px;">'
        + '<option value="all">الجميع (الكل)</option>'
        + '<option value="tech">فريق الدعم الفني</option>'
        + '<option value="absent">غير المسجلين اليوم</option>'
        + '</select></div>'
        + '<div class="field" style="margin:0;"><label for="bcTitle" style="font-size:11px;margin-bottom:2px;">عنوان الإشعار</label>'
        + '<input id="bcTitle" type="text" class="input" style="padding:6px 8px;font-size:12px;" placeholder="تنبيه هام..." /></div>'
        + '</div>'
        + '<div class="field" style="margin-bottom:6px;"><label for="bcBody" style="font-size:11px;margin-bottom:2px;">نص الرسالة</label>'
        + '<textarea id="bcBody" class="textarea" rows="2" style="padding:6px 8px;font-size:12.5px;min-height:54px;" placeholder="اكتب رسالة الإشعار هنا..."></textarea></div>'
        + '<div class="field" style="margin-bottom:7px;"><label for="bcImage" style="font-size:11px;margin-bottom:2px;">رابط صورة كبيرة (اختياري)</label>'
        + '<input id="bcImage" type="url" dir="ltr" class="input" style="padding:5px 8px;font-size:12px;" placeholder="https://.../image.jpg" /></div>'
        + '<button type="button" id="sendBroadcastBtn" class="btn btn-primary btn-sm" style="width:100%;min-height:36px;font-size:13px;">📣 إرسال الإشعار الآن</button>'
        + '</div>'
      : '';

    return broadcastCard
      + '<div class="card" style="padding:10px 12px;margin-bottom:8px;">'
      + '<h2 class="card-title" style="font-size:13.5px;margin-bottom:7px;">إشعارات الموبايل ' + permBadge + '</h2>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:' + (installBtn ? '6px' : '0') + ';">'
      + '<button type="button" id="enablePushBtn" class="btn ' + (isPushOn ? 'btn-soft' : 'btn-primary') + ' btn-sm" style="width:100%;min-height:34px;font-size:11.5px;white-space:nowrap;">🔔 ' + (isPushOn ? 'إعادة ربط Push' : 'تفعيل Push') + '</button>'
      + '<button type="button" id="testLocalNotifBtn" class="btn btn-outline btn-sm" style="width:100%;min-height:34px;font-size:11.5px;white-space:nowrap;">⚡ إشعار تجريبي</button>'
      + '</div>'
      + installBtn
      + '<div class="hint-box" style="margin-top:7px;padding:7px 9px;font-size:11px;">داخل تطبيق الأندرويد (APK) تصل الإشعارات تلقائياً بمجرد السماح بالإشعارات عند فتح التطبيق.</div>'
      + '</div>'
      + apiConfigCard
      + changePinCard;
  }

  // ---------- Event Binding ----------
  function bindViewEvents() {
    // Mode switch
    document.querySelectorAll(".mode-tab").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.checkinMode = btn.getAttribute("data-mode");
        render();
      });
    });

    // Office search
    const searchEl = $("officeSearchInput");
    if (searchEl) {
      searchEl.addEventListener("input", function () {
        state.officeSearch = searchEl.value;
        const pos = searchEl.selectionStart;
        render();
        const ref = $("officeSearchInput");
        if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
      });
    }

    // Office chips
    document.querySelectorAll(".chip[data-office]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        const o = chip.getAttribute("data-office");
        if (state.selectedOffices.has(o)) state.selectedOffices.delete(o);
        else state.selectedOffices.add(o);
        render();
      });
    });

    // Leave buttons
    document.querySelectorAll(".leave-option[data-leave]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.selectedLeave = btn.getAttribute("data-leave");
        render();
      });
    });

    // Reason textarea
    const reasonEl = $("checkinReason");
    if (reasonEl) {
      reasonEl.addEventListener("input", function () { state.checkinReason = reasonEl.value; });
    }

    // Submit checkin
    const subBtn = $("submitCheckinBtn");
    if (subBtn) {
      subBtn.addEventListener("click", handleSubmitCheckin);
    }

    // Admin filter pills
    document.querySelectorAll(".pill[data-filter]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        state.adminFilter = pill.getAttribute("data-filter");
        render();
      });
    });

    // Remind buttons
    const remindAll = $("remindAllLateBtn");
    if (remindAll) {
      remindAll.addEventListener("click", function () {
        const late = state.adminDash.teamStatus.filter(function (x) { return x.status === "absent"; }).map(function (x) { return x.name; });
        sendReminder(late);
      });
    }
    document.querySelectorAll(".remind-one-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        sendReminder([btn.getAttribute("data-name")]);
      });
    });

    // Reports filter & CSV
    const applyBtn = $("applyReportFilter");
    if (applyBtn) {
      applyBtn.addEventListener("click", async function () {
        state.reportFrom = $("reportFrom").value;
        state.reportTo = $("reportTo").value;
        state.reportEmp = $("reportEmp").value;
        if (!state.demoMode) {
          applyBtn.disabled = true;
          applyBtn.textContent = "جاري التحميل...";
          try {
            await loadCurrentData();
            showToast("تم تحديث التقرير ✅", "ok");
          } finally {
            const b = $("applyReportFilter");
            if (b) { b.disabled = false; b.textContent = "عرض النتائج"; }
          }
        } else {
          render();
        }
      });
    }
    const empSel = $("reportEmp");
    if (empSel) {
      empSel.addEventListener("change", function () { state.reportEmp = empSel.value; render(); });
    }
    const sortSel = $("reportSort");
    if (sortSel) {
      sortSel.addEventListener("change", function () { state.reportSort = sortSel.value; render(); });
    }
    const csvBtn = $("exportCsvBtn");
    if (csvBtn) csvBtn.addEventListener("click", exportReportsCsv);
    const printBtn = $("printReportBtn");
    if (printBtn) printBtn.addEventListener("click", printReportsPdf);
    document.querySelectorAll("[data-rview]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.reportView = btn.getAttribute("data-rview");
        state.reportLimit = 60;
        render();
      });
    });
    document.querySelectorAll(".report-emp-row[data-remp]").forEach(function (row) {
      row.addEventListener("click", function () {
        state.reportEmp = row.getAttribute("data-remp");
        state.reportView = "list";
        state.reportLimit = 60;
        render();
      });
    });
    document.querySelectorAll(".report-day-toggle[data-rday]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const dt = btn.getAttribute("data-rday");
        state.reportExpandedDay = state.reportExpandedDay === dt ? "__none__" : dt;
        render();
      });
    });
    const rMoreBtn = $("reportMoreBtn");
    if (rMoreBtn) {
      rMoreBtn.addEventListener("click", function () {
        state.reportLimit = (state.reportLimit || 60) + 60;
        render();
      });
    }
    const rBackAllBtn = $("reportBackAllBtn");
    if (rBackAllBtn) {
      rBackAllBtn.addEventListener("click", function () {
        state.reportEmp = "all";
        state.reportView = "summary";
        render();
      });
    }
    document.querySelectorAll(".pill[data-rpreset]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        const mode = pill.getAttribute("data-rpreset");
        const now = new Date();
        const fmt = function (dt) {
          return dt.getFullYear() + "-" + String(dt.getMonth() + 1).padStart(2, "0") + "-" + String(dt.getDate()).padStart(2, "0");
        };
        let fromDt = new Date(now);
        if (mode === "week") fromDt.setDate(now.getDate() - 6);
        else if (mode === "month") fromDt = new Date(now.getFullYear(), now.getMonth(), 1);
        state.reportFrom = fmt(fromDt);
        state.reportTo = fmt(now);
        const fEl = $("reportFrom");
        const tEl = $("reportTo");
        if (fEl) fEl.value = state.reportFrom;
        if (tEl) tEl.value = state.reportTo;
        if (applyBtn) applyBtn.click();
        else render();
      });
    });
    document.querySelectorAll(".pill[data-rscope]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        state.reportScope = pill.getAttribute("data-rscope");
        render();
      });
    });
    document.querySelectorAll(".pill[data-rfilter]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        const val = pill.getAttribute("data-rfilter");
        state.reportStatus = state.reportStatus === val ? "all" : val;
        render();
      });
    });

    // Plan sort & expand
    document.querySelectorAll(".pill[data-plansort]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        state.planSort = pill.getAttribute("data-plansort");
        render();
      });
    });
    document.querySelectorAll(".plan-card[data-plan-emp]").forEach(function (card) {
      card.addEventListener("click", function () {
        const nm = card.getAttribute("data-plan-emp");
        state.expandedPlan = state.expandedPlan === nm ? null : nm;
        render();
      });
    });

    // Team PIN eye toggle
    document.querySelectorAll(".team-pin-eye").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        const nm = btn.getAttribute("data-name");
        if (!state.revealedPins) state.revealedPins = new Set();
        if (state.revealedPins.has(nm)) state.revealedPins.delete(nm);
        else state.revealedPins.add(nm);
        render();
      });
    });

    // Settings
    const installBtn = $("installPwaBtn");
    if (installBtn) {
      installBtn.addEventListener("click", async function () {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
        deferredInstallPrompt = null;
        render();
      });
    }
    const enPush = $("enablePushBtn");
    if (enPush) enPush.addEventListener("click", enablePushNotifications);
    const testLocal = $("testLocalNotifBtn");
    if (testLocal) testLocal.addEventListener("click", function () { sendLocalTestNotification(); });

    const bcBtn = $("sendBroadcastBtn");
    if (bcBtn) {
      bcBtn.addEventListener("click", async function () {
        const audience = $("bcAudience") ? $("bcAudience").value : "all";
        const title = ($("bcTitle") ? $("bcTitle").value : "").trim();
        const body = ($("bcBody") ? $("bcBody").value : "").trim();
        const imageUrl = ($("bcImage") ? $("bcImage").value : "").trim();
        if (!title || !body) {
          showToast("اكتب عنوان الإشعار ونص الرسالة أولاً.", "error");
          return;
        }
        bcBtn.disabled = true;
        bcBtn.textContent = "جاري الإرسال... ⏳";
        try {
          const r = await apiPost({
            action: "adminBroadcastPush",
            token: state.session.token,
            audience: audience,
            title: title,
            body: body,
            imageUrl: imageUrl
          });
          if (r.ok) {
            showToast(r.message, "ok");
            if ($("bcTitle")) $("bcTitle").value = "";
            if ($("bcBody")) $("bcBody").value = "";
            if ($("bcImage")) $("bcImage").value = "";
          } else {
            showToast(r.error || "تعذر إرسال الإشعار.", "error");
          }
        } catch (e) {
          showToast(e.message, "error");
        } finally {
          bcBtn.disabled = false;
          bcBtn.textContent = "📣 إرسال الإشعار الآن";
        }
      });
    }
    const saveSet = $("saveSettingsBtn");
    if (saveSet) {
      saveSet.addEventListener("click", function () {
        state.apiUrl = $("cfgApiUrl").value.trim().replace(/\/$/, "");
        state.oneSignalAppId = $("cfgOneSignal").value.trim();
        localStorage.setItem(STORAGE_KEYS.API_URL, state.apiUrl);
        localStorage.setItem(STORAGE_KEYS.ONESIGNAL_ID, state.oneSignalAppId);
        showToast("تم حفظ الإعدادات ✅", "ok");
        if (state.oneSignalAppId) loadOneSignalSdk();
      });
    }
    const testApi = $("testApiBtn");
    if (testApi) {
      testApi.addEventListener("click", async function () {
        const url = $("cfgApiUrl").value.trim();
        if (!url) { showToast("أدخل رابط الـ API أولاً.", "error"); return; }
        state.apiUrl = url;
        try {
          const r = await apiGet({ action: "health" });
          if (r.ok) showToast("الاتصال ناجح ✅ | Push: " + (r.pushConfigured ? "مفعل" : "غير مضبوط"), "ok");
          else showToast("استجابة غير متوقعة من الـ API.", "error");
        } catch (e) {
          showToast("تعذر الاتصال: " + e.message, "error");
        }
      });
    }
    const chPin = $("changePinBtn");
    if (chPin) {
      chPin.addEventListener("click", async function () {
        const o = $("oldPinInput").value.trim();
        const n = $("newPinInput").value.trim();
        try {
          const r = await apiPost({ action: "changePin", token: state.session.token, oldPin: o, newPin: n });
          if (r.ok) { showToast(r.message, "ok"); $("oldPinInput").value = ""; $("newPinInput").value = ""; }
          else showToast(r.error, "error");
        } catch (e) { showToast(e.message, "error"); }
      });
    }

    // Team management
    const teamSearch = $("teamSearchInput");
    if (teamSearch) {
      teamSearch.addEventListener("input", function () {
        state.teamSearch = teamSearch.value;
        const pos = teamSearch.selectionStart;
        render();
        const ref = $("teamSearchInput");
        if (ref) { ref.focus(); ref.setSelectionRange(pos, pos); }
      });
    }
    const addBtn = $("openAddUserBtn");
    if (addBtn) addBtn.addEventListener("click", openAddUserModal);

    // Cisco Directory bindings
    const cPush = $("ciscoEnablePushBtn");
    if (cPush) {
      cPush.addEventListener("click", async function () {
        cPush.disabled = true;
        cPush.textContent = "جاري التفعيل...";
        try {
          await enablePushNotifications();
        } finally {
          render();
        }
      });
    }
    const cRetry = $("ciscoRetryBtn");
    if (cRetry) cRetry.addEventListener("click", function () { loadCiscoDirectory(true); });
    const cRef = $("ciscoRefreshBtn");
    if (cRef) cRef.addEventListener("click", function () { loadCiscoDirectory(true); });
    const cSec = $("ciscoSectorSel");
    if (cSec) {
      cSec.addEventListener("change", function () {
        state.ciscoSector = cSec.value;
        state.ciscoRegion = "all";
        state.ciscoLimit = 40;
        render();
      });
    }
    const cReg = $("ciscoRegionSel");
    if (cReg) {
      cReg.addEventListener("change", function () {
        state.ciscoRegion = cReg.value;
        state.ciscoLimit = 40;
        render();
      });
    }
    const cSearch = $("ciscoSearchInput");
    if (cSearch) {
      cSearch.addEventListener("input", function () {
        state.ciscoQuery = cSearch.value;
        state.ciscoLimit = 40;
        updateCiscoResultsInPlace();
      });
    }
    document.querySelectorAll(".pill[data-ciscofavmode]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        state.ciscoFavOnly = pill.getAttribute("data-ciscofavmode") === "1";
        state.ciscoLimit = 40;
        render();
      });
    });
    document.querySelectorAll(".cisco-fav-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const key = btn.getAttribute("data-cisco-fav");
        const idx = state.ciscoFavs.indexOf(key);
        if (idx >= 0) state.ciscoFavs.splice(idx, 1);
        else state.ciscoFavs.push(key);
        saveCiscoFavs();
        render();
      });
    });
    document.querySelectorAll(".cisco-copy-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        const val = btn.getAttribute("data-copy");
        const lbl = btn.getAttribute("data-label") || "";
        if (navigator.clipboard) navigator.clipboard.writeText(val).catch(function () {});
        showToast("تم نسخ " + lbl + ": " + val, "ok");
      });
    });
    document.querySelectorAll(".cisco-fix-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        openCiscoCorrectionModal({
          sector: btn.getAttribute("data-cisco-sector") || "",
          region: btn.getAttribute("data-cisco-region") || "",
          name: btn.getAttribute("data-cisco-name") || "",
          phone: btn.getAttribute("data-cisco-phone") || "",
          email: btn.getAttribute("data-cisco-email") || ""
        });
      });
    });
    const cMore = $("ciscoMoreBtn");
    if (cMore) {
      cMore.addEventListener("click", function () {
        state.ciscoLimit = (state.ciscoLimit || 40) + 40;
        render();
      });
    }

    document.querySelectorAll(".team-sign-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { openEditSignOfficeModal(btn.getAttribute("data-name")); });
    });
    document.querySelectorAll(".team-offices-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { openEditOfficesModal(btn.getAttribute("data-name")); });
    });
    document.querySelectorAll(".team-reset-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { handleResetPin(btn.getAttribute("data-name")); });
    });
    document.querySelectorAll(".team-toggle-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        handleToggleUser(btn.getAttribute("data-name"), btn.getAttribute("data-active") === "1");
      });
    });
    document.querySelectorAll(".team-delete-btn").forEach(function (btn) {
      btn.addEventListener("click", function () { handleDeleteUser(btn.getAttribute("data-name")); });
    });
  }

  function openEditSignOfficeModal(name) {
    const user = (state.adminUsers || []).find(function (u) { return u.name === name; });
    if (!user) return;
    const sign = getUserSignInfo(name);
    const offices = Array.isArray(user.offices) ? user.offices : [];
    const options = [
      { value: "المنطقة", label: "★ المنطقة (توقيع في مقر المنطقة)" },
      { value: "خارج المنطقة", label: "خارج المنطقة (عام)" }
    ].concat(offices.map(function (o) {
      return { value: o, label: "فرع: " + o };
    }));

    const hasCurrent = options.some(function (op) { return op.value === sign.signOffice; });
    if (sign.signOffice && !hasCurrent) {
      options.push({ value: sign.signOffice, label: sign.signOffice });
    }

    openAdminModal(
      '<h2 class="card-title">مقر التوقيع — ' + escapeHtml(name) + ' <button type="button" data-close-modal class="btn btn-outline btn-sm">إلغاء</button></h2>'
      + '<div class="hint-box" style="margin-top:0;margin-bottom:12px;">اختر <strong>★ المنطقة</strong> ليظهر الموظف في أول التقارير بتمييز ذهبي، أو اختر فرعاً من الفروع التابعة له.</div>'
      + '<div class="field"><label for="signOfficeSelect">مقر التوقيع</label>'
      + '<select id="signOfficeSelect" class="select">'
      + options.map(function (op) {
        return '<option value="' + escapeHtml(op.value) + '" ' + (op.value === sign.signOffice ? "selected" : "") + '>' + escapeHtml(op.label) + '</option>';
      }).join("")
      + '</select></div>'
      + '<button type="button" id="saveSignOfficeBtn" class="btn btn-primary">حفظ مقر التوقيع</button>'
    );

    $("saveSignOfficeBtn").addEventListener("click", async function () {
      const selected = $("signOfficeSelect").value;
      const btn = $("saveSignOfficeBtn");
      btn.disabled = true;
      btn.textContent = "جاري الحفظ...";
      try {
        if (state.demoMode) {
          user.signOffice = selected;
          user.isRegion = (normAr(selected) === "المنطقه");
          closeAdminModal();
          showToast("تم تحديث مقر التوقيع (وضع التجربة) ✅", "ok");
          render();
          return;
        }
        const r = await apiPost({
          action: "adminUpdateSignOffice",
          token: state.session.token,
          name: name,
          signOffice: selected
        });
        if (!r.ok) throw new Error(r.error || "تعذر حفظ مقر التوقيع.");
        user.signOffice = r.signOffice;
        user.isRegion = !!r.isRegion;
        if (state.adminDash && Array.isArray(state.adminDash.teamStatus)) {
          const tsItem = state.adminDash.teamStatus.find(function (t) { return normAr(t.name) === normAr(name); });
          if (tsItem) {
            tsItem.signOffice = r.signOffice;
            tsItem.isRegion = !!r.isRegion;
          }
        }
        saveDataCache();
        closeAdminModal();
        showToast(r.message, "ok");
        render();
      } catch (e) {
        showToast(e.message, "error");
        btn.disabled = false;
        btn.textContent = "حفظ مقر التوقيع";
      }
    });
  }

  function openAdminModal(html) {
    const m = $("adminActionModal");
    $("adminActionModalBody").innerHTML = html;
    m.classList.remove("hidden");
    m.querySelectorAll("[data-close-modal]").forEach(function (b) {
      b.addEventListener("click", function () { m.classList.add("hidden"); });
    });
  }

  function closeAdminModal() {
    $("adminActionModal").classList.add("hidden");
  }

  function showPinModal(name, pin) {
    const waText = "أهلاً " + name + "، بيانات دخولك لتطبيق دعم فني بريد البحيرة:\nرمز الدخول (PIN): " + pin + "\nرابط التطبيق: https://jihadmohmed.github.io/beheira-tech-app/";
    openAdminModal(
      '<h2 class="card-title">رمز الدخول الجديد <button type="button" data-close-modal class="btn btn-outline btn-sm">إغلاق</button></h2>'
      + '<div style="font-size:13px;color:var(--text-muted);">الموظف: <strong>' + escapeHtml(name) + '</strong></div>'
      + '<div class="pin-box">' + escapeHtml(pin) + '</div>'
      + '<button type="button" id="copyPinMsgBtn" class="btn btn-primary">نسخ رسالة الدخول لإرسالها للموظف</button>'
    );
    $("copyPinMsgBtn").addEventListener("click", function () {
      if (navigator.clipboard) navigator.clipboard.writeText(waText).catch(function () {});
      showToast("تم نسخ الرسالة والرمز ✅", "ok");
    });
  }

  function openAddUserModal() {
    openAdminModal(
      '<h2 class="card-title">إضافة موظف جديد <button type="button" data-close-modal class="btn btn-outline btn-sm">إلغاء</button></h2>'
      + '<div class="field"><label for="addUserName">الاسم الكامل *</label><input id="addUserName" class="input" type="text" placeholder="مثال: أحمد محمد علي" /></div>'
      + '<div class="field"><label for="addUserEmail">البريد الإلكتروني</label><input id="addUserEmail" class="input" type="email" dir="ltr" placeholder="name@gmail.com" /></div>'
      + '<div class="field"><label for="addUserPhone">رقم الموبايل</label><input id="addUserPhone" class="input" type="tel" dir="ltr" placeholder="010xxxxxxxx" /></div>'
      + '<div class="date-grid">'
      + '<div class="field" style="margin:0;"><label for="addUserPin">PIN (اختياري)</label><input id="addUserPin" class="input" type="text" inputmode="numeric" maxlength="6" placeholder="تلقائي" /></div>'
      + '<div class="field" style="margin:0;"><label for="addUserRole">الصلاحية</label><select id="addUserRole" class="select"><option value="tech">فني دعم</option><option value="manager">مدير</option></select></div>'
      + '</div>'
      + '<button type="button" id="confirmAddUserBtn" class="btn btn-primary" style="margin-top:12px;">إضافة الموظف</button>'
    );
    $("confirmAddUserBtn").addEventListener("click", async function () {
      const name = $("addUserName").value.trim();
      const email = $("addUserEmail").value.trim();
      const phone = $("addUserPhone").value.trim();
      const pin = $("addUserPin").value.trim();
      const role = $("addUserRole").value;
      if (!name) { showToast("اكتب اسم الموظف أولاً.", "error"); return; }

      if (state.demoMode) {
        const genPin = pin || String(Math.floor(1000 + Math.random() * 9000));
        state.adminUsers.unshift({ name: name, email: email, phone: phone, pin: genPin, role: role, active: true, hasPush: false, offices: [] });
        if (role !== "manager" && state.adminDash) {
          state.adminDash.teamStatus.push({ name: name, status: "absent", time: "-", location: "لم يتم التسجيل", reason: "-", hasPush: false });
          state.adminDash.kpis.total += 1;
          state.adminDash.kpis.absent += 1;
        }
        closeAdminModal();
        showToast("تمت الإضافة (وضع التجربة) ✅", "ok");
        showPinModal(name, genPin);
        render();
        return;
      }

      try {
        const r = await apiPost({ action: "adminAddUser", token: state.session.token, name: name, email: email, phone: phone, pin: pin, role: role });
        if (!r.ok) throw new Error(r.error || "تعذر إضافة الموظف.");
        closeAdminModal();
        showToast(r.message, "ok");
        await loadCurrentData();
        showPinModal(r.name, r.pin);
      } catch (e) {
        showToast(e.message, "error");
      }
    });
  }

  function openEditOfficesModal(name) {
    const user = (state.adminUsers || []).find(function (u) { return u.name === name; });
    if (!user) return;
    const currentText = (user.offices || []).join("\n");
    openAdminModal(
      '<h2 class="card-title">مكاتب: ' + escapeHtml(name) + ' <button type="button" data-close-modal class="btn btn-outline btn-sm">إلغاء</button></h2>'
      + '<div class="hint-box" style="margin:0 0 10px;">اكتب كل مكتب في سطر منفصل (أو احذف أي سطر لإزالة المكتب). التعديل بيُحدّث ورقة <strong>Shares</strong> وتطبيق الفني فوراً.</div>'
      + '<div class="field"><label for="editOfficesText">المكاتب المخصصة (' + (user.offices || []).length + ')</label>'
      + '<textarea id="editOfficesText" class="textarea" style="min-height:220px;line-height:1.7;">' + escapeHtml(currentText) + '</textarea></div>'
      + '<button type="button" id="saveOfficesBtn" class="btn btn-primary">حفظ تعديلات المكاتب</button>'
    );
    $("saveOfficesBtn").addEventListener("click", async function () {
      const offices = $("editOfficesText").value.split(/[\n,،]/).map(function (x) { return x.trim(); }).filter(Boolean);
      if (state.demoMode) {
        user.offices = offices;
        if (state.adminDash) {
          const p = state.adminDash.planSummary.find(function (x) { return x.name === name; });
          if (p) { p.target = offices.length; p.unvisited = offices.slice(p.visitedCount); }
        }
        closeAdminModal();
        showToast("تم تحديث المكاتب (" + offices.length + ") — وضع التجربة ✅", "ok");
        render();
        return;
      }
      try {
        const r = await apiPost({ action: "adminUpdateOffices", token: state.session.token, name: name, offices: offices });
        if (!r.ok) throw new Error(r.error || "تعذر حفظ المكاتب.");
        closeAdminModal();
        showToast(r.message, "ok");
        await loadCurrentData();
      } catch (e) {
        showToast(e.message, "error");
      }
    });
  }

  async function handleResetPin(name) {
    if (!confirm("إعادة تعيين رمز PIN لـ " + name + "؟")) return;
    if (state.demoMode) {
      const pin = String(Math.floor(1000 + Math.random() * 9000));
      const u = (state.adminUsers || []).find(function (x) { return x.name === name; });
      if (u) u.pin = pin;
      showPinModal(name, pin);
      render();
      return;
    }
    try {
      const r = await apiPost({ action: "adminResetPin", token: state.session.token, name: name });
      if (!r.ok) throw new Error(r.error || "تعذر إعادة التعيين.");
      await loadCurrentData();
      showPinModal(r.name, r.pin);
    } catch (e) {
      showToast(e.message, "error");
    }
  }

  async function handleToggleUser(name, active) {
    const label = active ? "تفعيل" : "إيقاف";
    if (!confirm(label + " حساب " + name + "؟")) return;
    if (state.demoMode) {
      const u = (state.adminUsers || []).find(function (x) { return x.name === name; });
      if (u) u.active = active;
      showToast("تم " + label + " " + name + " (تجريبي) ✅", "ok");
      render();
      return;
    }
    try {
      const r = await apiPost({ action: "adminToggleUser", token: state.session.token, name: name, active: active });
      if (!r.ok) throw new Error(r.error || "تعذر التحديث.");
      showToast(r.message, "ok");
      await loadCurrentData();
    } catch (e) {
      showToast(e.message, "error");
    }
  }

  async function handleDeleteUser(name) {
    if (!confirm("حذف " + name + " من المستخدمين النشطين؟ (سجلاته السابقة في ts ستبقى محفوظة)")) return;
    if (state.demoMode) {
      state.adminUsers = (state.adminUsers || []).filter(function (x) { return x.name !== name; });
      showToast("تم حذف " + name + " (تجريبي) ✅", "ok");
      render();
      return;
    }
    try {
      const r = await apiPost({ action: "adminDeleteUser", token: state.session.token, name: name });
      if (!r.ok) throw new Error(r.error || "تعذر الحذف.");
      showToast(r.message, "ok");
      await loadCurrentData();
    } catch (e) {
      showToast(e.message, "error");
    }
  }

  async function handleSubmitCheckin() {
    const payload = {
      action: "checkin",
      token: state.session.token,
      mode: state.checkinMode,
      locations: Array.from(state.selectedOffices),
      leaveType: state.selectedLeave,
      reason: state.checkinReason.trim()
    };

    if (payload.mode === "work" && payload.locations.length === 0) {
      showToast("اختر مكتباً واحداً على الأقل.", "error");
      return;
    }

    state.submitting = true;
    render();
    try {
      if (state.demoMode) {
        const loc = payload.mode === "leave" ? payload.leaveType : (payload.mode === "hq" ? HQ_TEXT : payload.locations.join(", "));
        const rec = { date: todayYmd(), day: "الاثنين", time: nowTime12(), location: loc, reason: payload.reason || "-", isLeave: payload.mode === "leave" };
        state.mySummary.today.record = rec;
        state.mySummary.recent.unshift(rec);
        state.mySummary.week[1].record = rec;
        state.mySummary.month.totalDays += 1;
        if (rec.isLeave) state.mySummary.month.leaveDays += 1;
        else {
          state.mySummary.month.workDays += 1;
          payload.locations.forEach(function (nm) {
            const item = state.mySummary.offices.find(function (o) { return o.name === nm; });
            if (item) item.visited = true;
          });
          const vc = state.mySummary.offices.filter(function (o) { return o.visited; }).length;
          state.mySummary.month.visitedCount = vc;
          state.mySummary.month.completionRate = Math.round((vc / state.mySummary.offices.length) * 100);
        }
        state.selectedOffices.clear();
        state.checkinReason = "";
        showToast("تم التسجيل (وضع التجربة) ✅", "ok");
      } else {
        const r = await apiPost(payload);
        if (!r.ok) throw new Error(r.error || "تعذر حفظ الحركة.");
        state.selectedOffices.clear();
        state.checkinReason = "";
        showToast(r.message, "ok");
        await loadCurrentData();
      }
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      state.submitting = false;
      render();
    }
  }

  async function sendReminder(names) {
    if (!names || names.length === 0) return;
    if (state.demoMode) {
      showToast("تمت محاكاة إرسال تنبيه إلى " + names.length + " موظف 🔔", "ok");
      await sendLocalTestNotification("تنبيه عاجل ⚠️", "تم إرسال تذكير إلى: " + names.join("، "));
      return;
    }
    try {
      const r = await apiPost({ action: "adminRemind", token: state.session.token, names: names });
      if (r.ok) showToast("تم الإرسال — Push: " + r.pushSent + " | Email: " + r.emailSent, "ok");
      else showToast(r.error || "تعذر إرسال التنبيه.", "error");
    } catch (e) {
      showToast(e.message, "error");
    }
  }

  function exportReportsCsv() {
    const d = state.adminDash;
    if (!d) return;
    const rows = getFilteredReportRows(d).filtered;
    const header = ["التاريخ", "اليوم", "الوقت", "الاسم", "مقر التوقيع", "الحالة", "مقر التواجد / الحالة", "ملاحظات"];
    const csvRows = [header].concat(rows.map(function (r) {
      const st = r.isAbsent ? "لم يسجل" : (r.isLeave ? "إجازة" : "عمل");
      return [r.date, r.day, r.time, r.name, r.signOffice, st, r.location, r.reason].map(function (v) {
        return '"' + String(v || "").replace(/"/g, '""') + '"';
      });
    }));
    const csv = "\uFEFF" + csvRows.map(function (r) { return r.join(","); }).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "تقرير_تحركات_" + state.reportFrom + "_" + state.reportTo + ".csv";
    a.click();
    showToast("تم تصدير ملف CSV بنجاح ✅", "ok");
  }

  function printReportsPdf() {
    const d = state.adminDash;
    if (!d) return;
    const r = getFilteredReportRows(d);
    const totalScope = r.scopeFiltered.length;
    if (totalScope === 0) {
      showToast("لا توجد بيانات للطباعة في هذه الفترة", "err");
      return;
    }
    const complianceRate = totalScope > 0 ? Math.round((r.recCount / totalScope) * 100) : 0;
    const empSum = computeReportEmpSummary(r.scopeFiltered);
    const sumRowsHtml = empSum.map(function (es, i) {
      return '<tr><td>' + (i + 1) + '</td><td style="text-align:right;font-weight:700;">' + escapeHtml(es.name)
        + '</td><td>' + escapeHtml(es.signOffice)
        + '</td><td>' + es.work
        + '</td><td>' + es.leave
        + '</td><td style="color:#b91c1c;font-weight:700;">' + es.absent
        + '</td><td style="font-weight:700;">' + es.rate + '%</td></tr>';
    }).join("");
    const detailRowsHtml = r.filtered.slice(0, 300).map(function (m) {
      const st = m.isAbsent ? "لم يسجل" : (m.isLeave ? "إجازة" : "عمل");
      const color = m.isAbsent ? "#b91c1c" : (m.isLeave ? "#1d4ed8" : "#005a2b");
      return '<tr><td>' + escapeHtml(m.date) + '</td><td>' + escapeHtml(m.day)
        + '</td><td style="text-align:right;font-weight:600;">' + escapeHtml(m.name)
        + '</td><td style="color:' + color + ';font-weight:700;">' + st
        + '</td><td style="text-align:right;">' + escapeHtml(m.location)
        + '</td><td>' + escapeHtml(m.time) + '</td></tr>';
    }).join("");

    const win = window.open("", "_blank");
    if (!win) {
      showToast("المتصفح منع فتح نافذة الطباعة — اسمح بالنوافذ المنبثقة", "err");
      return;
    }
    const html = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="UTF-8">'
      + '<title>تقرير التواجد والتحركات - بوابة البريد المصري</title>'
      + '<style>body{font-family:Cairo,Arial,sans-serif;color:#111;margin:18px;font-size:12px;}'
      + '.hdr{background:#007F3E;color:#fff;padding:12px 16px;border-bottom:4px solid #C59B27;border-radius:8px;display:flex;justify-content:space-between;align-items:center;}'
      + '.hdr h1{margin:0;font-size:16px;}.hdr p{margin:3px 0 0;font-size:11px;opacity:.92;}'
      + '.kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0;}'
      + '.kpi{border:1px solid #d1d5db;border-radius:8px;padding:8px;text-align:center;}'
      + '.kpi b{display:block;font-size:16px;color:#005a2b;}'
      + 'h2{font-size:13px;color:#005a2b;margin:14px 0 6px;border-right:4px solid #C59B27;padding-right:8px;}'
      + 'table{width:100%;border-collapse:collapse;font-size:11px;}'
      + 'th,td{border:1px solid #d1d5db;padding:5px 6px;text-align:center;}'
      + 'th{background:#eef7f1;color:#005a2b;font-weight:700;}'
      + '.sig{margin-top:20px;padding-top:10px;border-top:1px dashed #9ca3af;display:flex;justify-content:space-between;font-size:11px;color:#374151;}'
      + '@media print{button{display:none!important;}body{margin:8px;}}</style></head><body>'
      + '<div class="hdr"><div><h1>الهيئة القومية للبريد • البريد المصري</h1><p>تقرير متابعة التواجد والتحركات اليومية — منطقة بريد البحيرة</p></div>'
      + '<div style="text-align:left;font-size:11px;">من: ' + escapeHtml(state.reportFrom) + '<br>إلى: ' + escapeHtml(state.reportTo) + '</div></div>'
      + '<div class="kpis">'
      + '<div class="kpi"><b>' + totalScope + '</b>إجمالي السجلات</div>'
      + '<div class="kpi"><b>' + complianceRate + '%</b>نسبة الالتزام</div>'
      + '<div class="kpi"><b>' + r.workCount + ' / ' + r.leaveCount + '</b>عمل / إجازة</div>'
      + '<div class="kpi"><b style="color:#b91c1c;">' + r.absCount + '</b>لم يسجل</div>'
      + '</div>'
      + '<h2>ملخص التزام الفريق (' + empSum.length + ' موظف)</h2>'
      + '<table><thead><tr><th>#</th><th>الاسم</th><th>مقر التوقيع</th><th>عمل</th><th>إجازة</th><th>لم يسجل</th><th>الالتزام</th></tr></thead><tbody>' + sumRowsHtml + '</tbody></table>'
      + '<h2>السجلات التفصيلية (' + Math.min(r.filtered.length, 300) + ' من ' + r.filtered.length + ')</h2>'
      + '<table><thead><tr><th>التاريخ</th><th>اليوم</th><th>الاسم</th><th>الحالة</th><th>المقر / المكان</th><th>الوقت</th></tr></thead><tbody>' + detailRowsHtml + '</tbody></table>'
      + '<div class="sig"><div><strong>إعداد ومتابعة:</strong> جهاد عبد الكريم — رئيس قسم الدعم الفني، منطقة بريد البحيرة</div>'
      + '<div>تاريخ الاستخراج: ' + todayYmd() + '</div></div>'
      + '<div style="text-align:center;margin-top:14px;"><button onclick="window.print()" style="background:#007F3E;color:#fff;border:none;border-radius:8px;padding:8px 20px;font-size:13px;font-weight:700;cursor:pointer;">🖨️ طباعة / حفظ كـ PDF</button></div>'
      + '<script>window.onload=function(){setTimeout(function(){window.print();},250);};<\/script>'
      + '</body></html>';
    win.document.open();
    win.document.write(html);
    win.document.close();
  }

  function exitGuestCiscoMode() {
    if (window.location.hash === "#cisco") {
      history.back();
      return;
    }
    state.ciscoGuestMode = false;
    render();
  }

  // ---------- Global Wiring ----------
  function init() {
    $("loginForm").addEventListener("submit", handleLogin);
    if ($("openGuestCiscoBtn")) {
      $("openGuestCiscoBtn").addEventListener("click", function () {
        state.ciscoGuestMode = true;
        if (window.location.hash !== "#cisco") {
          history.pushState({ view: "ciscoGuest" }, "", "#cisco");
        }
        render();
      });
    }
    window.addEventListener("popstate", function () {
      if (!state.session && state.ciscoGuestMode && window.location.hash !== "#cisco") {
        state.ciscoGuestMode = false;
        render();
      } else if (!state.session && !state.ciscoGuestMode && window.location.hash === "#cisco") {
        state.ciscoGuestMode = true;
        render();
      }
    });
    if ($("demoTechBtn")) $("demoTechBtn").addEventListener("click", function () { enterDemo("tech"); });
    if ($("demoManagerBtn")) $("demoManagerBtn").addEventListener("click", function () { enterDemo("manager"); });
    $("logoutBtn").addEventListener("click", function () {
      if (!state.session && state.ciscoGuestMode) {
        exitGuestCiscoMode();
      } else {
        logout();
      }
    });
    $("refreshBtn").addEventListener("click", async function () {
      const btn = $("refreshBtn");
      btn.disabled = true;
      btn.style.opacity = "0.55";
      try {
        if (!state.session && state.ciscoGuestMode) {
          await loadCiscoDirectory(true);
        } else {
          await loadCurrentData();
          showToast("تم تحديث البيانات ✅", "ok");
        }
      } finally {
        btn.disabled = false;
        btn.style.opacity = "1";
      }
    });
    $("goSettingsFromBar").addEventListener("click", function () { state.activeTab = "settings"; render(); });

    if ($("openApiConfigFromLogin")) {
      $("openApiConfigFromLogin").addEventListener("click", function () {
        $("modalApiUrl").value = state.apiUrl;
        $("modalOneSignalId").value = state.oneSignalAppId;
        $("configModal").classList.remove("hidden");
      });
    }
    if ($("closeConfigModal")) $("closeConfigModal").addEventListener("click", function () { $("configModal").classList.add("hidden"); });
    if ($("saveModalConfig")) {
      $("saveModalConfig").addEventListener("click", function () {
        state.apiUrl = $("modalApiUrl").value.trim().replace(/\/$/, "");
        state.oneSignalAppId = $("modalOneSignalId").value.trim();
        localStorage.setItem(STORAGE_KEYS.API_URL, state.apiUrl);
        localStorage.setItem(STORAGE_KEYS.ONESIGNAL_ID, state.oneSignalAppId);
        $("configModal").classList.add("hidden");
        showToast("تم حفظ الإعدادات ✅", "ok");
        renderLoginModeHint();
      });
    }
    if ($("clearModalConfig")) {
      $("clearModalConfig").addEventListener("click", function () {
        state.apiUrl = "";
        localStorage.removeItem(STORAGE_KEYS.API_URL);
        $("modalApiUrl").value = "";
        $("configModal").classList.add("hidden");
        renderLoginModeHint();
      });
    }

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (state.activeTab === "settings") render();
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }

    if (state.oneSignalAppId || DEFAULT_ONESIGNAL_APP_ID) loadOneSignalSdk();
    syncNativeApkPushId(false);

    if (state.session) {
      state.demoMode = !!state.session.demo;
      state.activeTab = state.session.user.role === "manager" ? "today" : "checkin";
      loadDataCache();
      render();
      loadCurrentData();
    } else {
      render();
    }
  }

  init();
})();
