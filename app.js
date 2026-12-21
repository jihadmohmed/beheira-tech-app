(function () {
  "use strict";

  const HQ_TEXT = "المقر (يتم التوقيع في دفتر الحضور ومطابقه التقارير والاجازات)";
  const LEAVE_TYPES = ["إجازة اعتيادية", "إجازة عارضه", "بدل راحه", "اجازة مرضي"];

  // قائمة المكاتب الفعلية لكل فني (مطابقة تماماً لورقة Shares بعد التبديل) — بدون أي إيميلات أو أرقام هواتف
  const DEMO_OFFICES = {
    "وائل السبكي": ["ابوالمطامير", "ابوالمطامير فرعى", "الغيته", "كوم الفرج", "زاويه صقر", "جناكليس", "رواد السلام", "الحرية", "لحوم", "نوباسيد", "المهدية", "مجمع زاويه صقر", "مجمع كوم الفرج", "توزيع ابو المطامير"],
    "احمد اللقاني": ["الكريون", "الفاخورة", "الكنايس", "منشاة بولين", "معمل القزاز", "العكريشة", "مساكن التمليك", "نسيج كفر الدوار", "المحمودية", "المحمودية فرعي", "ديروط"],
    "ايمن الخولي": ["سيدي غازي", "كوم البركه", "البسلقون", "زهـــــره", "قوبانية لوقين", "الملقه", "ابيس(5)", "ابيس6", "الوسطانية", "مجمع سيدي غازي", "توزيع سيدي غازي", "توزيع دمنهور", "قسم تشغيل المركبات (الجراج)", "ابيس 3", "مجمع خدمات كوم البركه"],
    "وجيه ابو زيد": ["فزارة", "منشأه اريمون", "كشك موقف", "دسونس ام دينار", "سنطيس", "الحجناية", "دنشال و العوجا", "عزب بسنتواي", "مجمع نديبه", "نديبة", "مجمع الزاويه", "زاوية غزال", "الابعادية", "مجمع الابعاديه", "توزيع المحموديه", "توزيع الحجنايه"],
    "كريم عاشور": ["ابوحمص بلد", "ابو حمص فرعي", "ابوحمص محطة", "بسنتواى", "ابو كباريه", "جواد حسنى", "دسونس", "سحالي", "منشاه دمسنا", "مجمع دمسنا", "بلقطرالشرقيه", "مجمع بلقطر", "كوم القناطر", "مجمع كوم القناطر", "بركة غطاس", "مجمع بركه غطاس", "النخله البحريه", "مجمع النخله", "قافله", "مجمع قافله", "توزيع كوم القناطر", "توزيع ابو حمص"],
    "حماده المتيني": ["كفر الدوار الرئيسي", "كفر الدوار فرعي", "كفر الدوار بلد", "سنترال كفر الدوار", "كفر سليم", "طلعت حرب", "أنطونيادس", "كنج عثمان", "مساكن البيضا", "قوبانيه ابوقير", "مجمع دفشو", "ابوالعزايم", "توزيع كفر الدوار", "حركه طرود كفر الدوار", "حركه كفر الدوار"],
    "محمد عمران": ["كوم حمادة", "الحدين", "كوم حماده ثاني", "كفر بولين", "زاوية البحر", "النجيلة", "الصواف", "كوم شريك", "خربتا", "خنيزة", "كفر زيادة", "دست الاشراف", "توزيع كوم شريك", "توزيع كفر زيادة"],
    "بهاء الدين كمال": ["شبراخيت", "شبراخيت فرعى", "متنقل 6", "كفر مستناد", "الربدان", "ابو منجوج", "جزيره نكلا", "نكلا العنب", "اشليمه", "الضهرية", "ششت الانعام", "الخوالد", "منية بنى منصور", "توزيع شبراخيت", "توزيع نكلا", "حركه سريع ايتاي", "حركه ايتاي", "توزيع ايتاي"],
    "احمد بهجت": ["الرحمانية", "الرحمانيه فرعي", "المجد", "قرية المجد", "كفرالدفراوى", "محله بشر", "محله فرنوى", "لقانه", "سمخراط", "سرنباي", "فيشا بلخا", "سنهور", "مجمع سنهور", "بني هلال", "توزيع الرحمانيه"]
  };

  const STORAGE_KEYS = {
    API_URL: "beheira_api_url",
    ONESIGNAL_ID: "beheira_onesignal_id",
    SESSION: "beheira_session"
  };

  let deferredInstallPrompt = null;
  let oneSignalReady = false;

  const state = {
    apiUrl: localStorage.getItem(STORAGE_KEYS.API_URL) || "",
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
    adminFilter: "all", // all | present | leave | absent
    reportFrom: todayYmd(),
    reportTo: todayYmd(),
    reportEmp: "all",
    expandedPlan: null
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
    else localStorage.removeItem(STORAGE_KEYS.SESSION);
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

  function buildDemoAdminDash() {
    const teamStatus = [
      { name: "ايمن الخولي", status: "present", time: "06:10 ص", location: "كوم البركه", reason: "-", hasPush: true },
      { name: "محمد عمران", status: "present", time: "07:50 ص", location: HQ_TEXT, reason: "-", hasPush: true },
      { name: "بهاء الدين كمال", status: "present", time: "08:16 ص", location: "منية بنى منصور", reason: "-", hasPush: false },
      { name: "احمد بهجت", status: "present", time: "08:40 ص", location: "المجد", reason: "بلاغ طارئ", hasPush: true },
      { name: "وجيه ابو زيد", status: "present", time: "08:50 ص", location: "الحجناية", reason: "-", hasPush: true },
      { name: "كريم عاشور", status: "present", time: "09:01 ص", location: "ابو كباريه", reason: "-", hasPush: true },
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
      } else {
        const res = await apiGet({ action: "mySummary", token: state.session.token });
        if (!res.ok) throw new Error(res.error || "تعذر تحميل بياناتك.");
        state.mySummary = res;
      }
      render();
    } catch (e) {
      showToast(e.message, "error");
      if (e.message.includes("الجلسة")) {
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

  function loadOneSignalSdk() {
    if (!state.oneSignalAppId || oneSignalReady) return Promise.resolve();
    return new Promise(function (resolve) {
      const s = document.createElement("script");
      s.src = "https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js";
      s.defer = true;
      s.onload = function () {
        window.OneSignalDeferred = window.OneSignalDeferred || [];
        window.OneSignalDeferred.push(async function (OneSignal) {
          try {
            await OneSignal.init({
              appId: state.oneSignalAppId,
              allowLocalhostAsSecureOrigin: true,
              notifyButton: { enable: false }
            });
            oneSignalReady = true;
          } catch (e) {}
          resolve();
        });
      };
      s.onerror = function () { resolve(); };
      document.head.appendChild(s);
    });
  }

  async function enablePushNotifications() {
    if (!("Notification" in window)) {
      showToast("المتصفح الحالي لا يدعم إشعارات Push.", "error");
      return;
    }
    if (state.oneSignalAppId) {
      await loadOneSignalSdk();
      if (window.OneSignalDeferred) {
        window.OneSignalDeferred.push(async function (OneSignal) {
          try {
            await OneSignal.Notifications.requestPermission();
            const subId = OneSignal.User && OneSignal.User.PushSubscription ? OneSignal.User.PushSubscription.id : "";
            if (subId && !state.demoMode && state.session) {
              const r = await apiPost({ action: "registerPush", token: state.session.token, playerId: subId });
              if (r.ok) showToast(r.message, "ok");
              else showToast(r.error || "تعذر حفظ معرّف الإشعارات.", "error");
            } else if (subId) {
              showToast("تم تفعيل OneSignal بنجاح (معرّف مسجل).", "ok");
            } else {
              showToast("تم تفعيل إذن الإشعارات بنجاح.", "ok");
            }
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
      showToast("أهلاً بك يا " + res.user.name, "ok");
      await loadCurrentData();
    } catch (err) {
      showToast(err.message, "error");
    } finally {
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
    if (state.apiUrl) {
      el.innerHTML = 'الوضع الحالي: <strong>متصل بالشيت الحقيقي</strong> — أدخل بريدك أو رقم موبايلك + رمز PIN.';
    } else {
      el.innerHTML = 'الوضع الحالي: <strong>تجريبي</strong> — لتشغيله على الشيت الحقيقي أضف رابط Apps Script من زر الإعدادات بالأسفل.';
    }
  }

  function render() {
    renderLoginModeHint();

    if (!state.session) {
      $("loginView").classList.remove("hidden");
      $("mainApp").classList.add("hidden");
      return;
    }

    $("loginView").classList.add("hidden");
    $("mainApp").classList.remove("hidden");
    $("topbarUserName").textContent = state.session.user.name;
    $("topbarSubtitle").textContent = state.session.user.role === "manager"
      ? "البريد المصري • لوحة المتابعة والإدارة"
      : "البريد المصري • دعم فني البحيرة";
    $("demoBar").classList.toggle("hidden", !state.demoMode);

    if (!state.activeTab) {
      state.activeTab = state.session.user.role === "manager" ? "today" : "checkin";
    }

    renderNav();
    const mc = $("mainContent");
    if (state.session.user.role === "manager") {
      if (state.activeTab === "today") mc.innerHTML = viewAdminToday();
      else if (state.activeTab === "reports") mc.innerHTML = viewAdminReports();
      else if (state.activeTab === "plans") mc.innerHTML = viewAdminPlans();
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
          { id: "settings", ico: "⚙️", lbl: "الإعدادات" }
        ]
      : [
          { id: "checkin", ico: "✅", lbl: "تسجيل" },
          { id: "history", ico: "🗓️", lbl: "سجلي" },
          { id: "plan", ico: "🎯", lbl: "خطتي" },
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

  // ---------- Manager Views ----------
  function viewAdminToday() {
    const d = state.adminDash;
    if (!d) return '<div class="card empty-state">جاري تحميل التمام اليومي...</div>';

    const list = d.teamStatus.filter(function (t) {
      return state.adminFilter === "all" || t.status === state.adminFilter;
    });

    const lateList = d.teamStatus.filter(function (t) { return t.status === "absent"; });

    const rows = list.map(function (t) {
      const badgeCls = t.status === "present" ? "badge-ok" : (t.status === "leave" ? "badge-leave" : "badge-absent");
      const badgeLbl = t.status === "present" ? "مسجل" : (t.status === "leave" ? "إجازة" : "لم يسجل");
      const remindBtn = t.status === "absent"
        ? '<button type="button" class="btn btn-danger-soft btn-sm remind-one-btn" data-name="' + escapeHtml(t.name) + '">🔔 تنبيه</button>'
        : '<span class="time-txt">' + escapeHtml(t.time) + '</span>';
      return '<div class="list-item"><div class="list-main"><div class="title">' + escapeHtml(t.name) + (t.hasPush ? ' <span title="مفعل الإشعارات" style="font-size:11px;">🔔</span>' : '') + '</div>'
        + '<div class="sub">' + escapeHtml(t.location) + (t.reason && t.reason !== "-" ? " • " + escapeHtml(t.reason) : "") + '</div></div>'
        + '<div class="list-side"><span class="badge ' + badgeCls + '">' + badgeLbl + '</span>' + remindBtn + '</div></div>';
    }).join("");

    return '<div class="kpi-grid">'
      + '<div class="kpi"><div class="num">' + d.kpis.total + '</div><div class="lbl">الإجمالي</div></div>'
      + '<div class="kpi green"><div class="num">' + d.kpis.present + '</div><div class="lbl">عمل</div></div>'
      + '<div class="kpi blue"><div class="num">' + d.kpis.leave + '</div><div class="lbl">إجازة</div></div>'
      + '<div class="kpi red"><div class="num">' + d.kpis.absent + '</div><div class="lbl">لم يسجل</div></div>'
      + '</div>'
      + (lateList.length > 0
        ? '<button type="button" id="remindAllLateBtn" class="btn btn-danger-soft" style="margin-bottom:12px;">🔔 إرسال تنبيه عاجل لكل غير المسجلين (' + lateList.length + ')</button>'
        : '')
      + '<div class="filter-row">'
      + '<button type="button" class="pill ' + (state.adminFilter === "all" ? "active" : "") + '" data-filter="all">الكل (' + d.kpis.total + ')</button>'
      + '<button type="button" class="pill ' + (state.adminFilter === "absent" ? "active" : "") + '" data-filter="absent">لم يسجل (' + d.kpis.absent + ')</button>'
      + '<button type="button" class="pill ' + (state.adminFilter === "present" ? "active" : "") + '" data-filter="present">مسجل (' + d.kpis.present + ')</button>'
      + '<button type="button" class="pill ' + (state.adminFilter === "leave" ? "active" : "") + '" data-filter="leave">إجازة (' + d.kpis.leave + ')</button>'
      + '</div>'
      + '<div class="card"><h2 class="card-title"><span>تمام اليوم (<span dir="ltr">' + escapeHtml(d.todayDate) + '</span>)</span></h2>'
      + (rows || '<div class="empty-state">لا توجد نتائج مطابقة للفلتر</div>') + '</div>';
  }

  function viewAdminReports() {
    const d = state.adminDash;
    if (!d) return '<div class="card empty-state">جاري التحميل...</div>';

    const names = Array.from(new Set(d.movements.map(function (m) { return m.name; })));
    const filtered = state.reportEmp === "all"
      ? d.movements
      : d.movements.filter(function (m) { return m.name === state.reportEmp; });

    const rows = filtered.map(function (m) {
      return '<div class="list-item"><div class="list-main"><div class="title">' + escapeHtml(m.name) + '</div>'
        + '<div class="sub">' + escapeHtml(m.location) + (m.reason && m.reason !== "-" ? " • " + escapeHtml(m.reason) : "") + '</div></div>'
        + '<div class="list-side"><span class="badge ' + (m.isLeave ? "badge-leave" : "badge-ok") + '">' + (m.isLeave ? "إجازة" : "عمل") + '</span><span class="time-txt">' + escapeHtml(m.date) + ' ' + escapeHtml(m.time) + '</span></div></div>';
    }).join("");

    return '<div class="card">'
      + '<h2 class="card-title">تصفية وتصدير التقارير</h2>'
      + '<div class="date-grid">'
      + '<div class="field" style="margin:0;"><label for="reportFrom">من تاريخ</label><input id="reportFrom" type="date" class="input" value="' + escapeHtml(state.reportFrom) + '" /></div>'
      + '<div class="field" style="margin:0;"><label for="reportTo">إلى تاريخ</label><input id="reportTo" type="date" class="input" value="' + escapeHtml(state.reportTo) + '" /></div>'
      + '</div>'
      + '<div class="field"><label for="reportEmp">الموظف</label><select id="reportEmp" class="select"><option value="all">جميع الموظفين</option>'
      + names.map(function (n) { return '<option value="' + escapeHtml(n) + '" ' + (state.reportEmp === n ? "selected" : "") + '>' + escapeHtml(n) + '</option>'; }).join("")
      + '</select></div>'
      + '<div style="display:flex;gap:8px;">'
      + '<button type="button" id="applyReportFilter" class="btn btn-primary" style="flex:1;width:auto;">عرض النتائج</button>'
      + '<button type="button" id="exportCsvBtn" class="btn btn-soft" style="width:auto;">تصدير CSV</button>'
      + '</div></div>'
      + '<div class="card"><h2 class="card-title">النتائج (' + filtered.length + ' حركة)</h2>'
      + (rows || '<div class="empty-state">لا توجد حركات في الفترة المحددة</div>') + '</div>';
  }

  function viewAdminPlans() {
    const d = state.adminDash;
    if (!d) return '<div class="card empty-state">جاري التحميل...</div>';

    return '<div class="card" style="background:var(--brand-soft);border-color:rgba(0,99,65,0.16);"><strong style="color:var(--brand-dark);font-size:13.5px;">نسب إنجاز خطة الزيارات — ' + escapeHtml(d.monthLabel) + '</strong><div style="font-size:12px;color:var(--text-muted);">اضغط على أي اسم لعرض المكاتب المزارة والمتبقية</div></div>'
      + d.planSummary.map(function (p) {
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
        return '<div class="card plan-card" data-plan-emp="' + escapeHtml(p.name) + '" style="cursor:pointer;">'
          + '<div style="display:flex;justify-content:space-between;align-items:center;"><strong>' + escapeHtml(p.name) + '</strong><span class="badge ' + bcls + '">' + p.rate + '% (' + p.visitedCount + '/' + p.target + ')</span></div>'
          + '<div class="progress-track"><div class="progress-fill ' + cls + '" style="width:' + p.rate + '%;"></div></div>'
          + details + '</div>';
      }).join("");
  }

  // ---------- Settings & Push Testing ----------
  function viewSettings() {
    const perm = getNotificationPermissionState();
    const permBadge = perm === "granted"
      ? '<span class="badge badge-ok">مفعّلة على هذا الجهاز ✅</span>'
      : (perm === "denied"
        ? '<span class="badge badge-absent">مرفوضة من المتصفح</span>'
        : (perm === "unsupported"
          ? '<span class="badge badge-warn">غير مدعومة بهذا المتصفح</span>'
          : '<span class="badge badge-warn">لم تُفعّل بعد</span>'));

    const installBtn = deferredInstallPrompt
      ? '<button type="button" id="installPwaBtn" class="btn btn-primary">📲 تثبيت التطبيق على الشاشة الرئيسية</button>'
      : '';

    const changePinCard = (!state.demoMode)
      ? '<div class="card"><h2 class="card-title">تغيير رمز الدخول (PIN)</h2>'
        + '<div class="date-grid">'
        + '<input id="oldPinInput" type="password" inputmode="numeric" class="input" placeholder="الرمز الحالي" />'
        + '<input id="newPinInput" type="password" inputmode="numeric" class="input" placeholder="الرمز الجديد (4-6)" />'
        + '</div><button type="button" id="changePinBtn" class="btn btn-outline">حفظ الرمز الجديد</button></div>'
      : '';

    return '<div class="card">'
      + '<h2 class="card-title">اختبار إشعارات الموبايل ' + permBadge + '</h2>'
      + '<div class="setting-actions">'
      + installBtn
      + '<button type="button" id="enablePushBtn" class="btn btn-primary">🔔 تفعيل إشعارات Push لهذا الجهاز</button>'
      + '<button type="button" id="testLocalNotifBtn" class="btn btn-soft">⚡ إرسال إشعار تجريبي فوري الآن</button>'
      + '</div>'
      + '<div class="hint-box">ملاحظة مهمة: عشان إشعارات Push توصل حتى والتطبيق مقفول على أندرويد، ثبّت التطبيق من Chrome ← «إضافة إلى الشاشة الرئيسية»، وبعدها اضغط زر التفعيل.</div>'
      + '</div>'
      + '<div class="card">'
      + '<h2 class="card-title">ربط Google Sheet API و OneSignal</h2>'
      + '<div class="field"><label for="cfgApiUrl">رابط Google Apps Script Web App (/exec)</label>'
      + '<input id="cfgApiUrl" type="url" dir="ltr" class="input" placeholder="https://script.google.com/macros/s/.../exec" value="' + escapeHtml(state.apiUrl) + '" /></div>'
      + '<div class="field"><label for="cfgOneSignal">OneSignal App ID (اختياري للإشعارات عن بُعد)</label>'
      + '<input id="cfgOneSignal" type="text" dir="ltr" class="input" placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" value="' + escapeHtml(state.oneSignalAppId) + '" /></div>'
      + '<div style="display:flex;gap:8px;">'
      + '<button type="button" id="saveSettingsBtn" class="btn btn-primary" style="flex:1;width:auto;">حفظ الإعدادات</button>'
      + '<button type="button" id="testApiBtn" class="btn btn-outline" style="width:auto;">فحص الربط</button>'
      + '</div></div>'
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
        if (!state.demoMode) await loadCurrentData();
        else render();
      });
    }
    const empSel = $("reportEmp");
    if (empSel) {
      empSel.addEventListener("change", function () { state.reportEmp = empSel.value; render(); });
    }
    const csvBtn = $("exportCsvBtn");
    if (csvBtn) csvBtn.addEventListener("click", exportReportsCsv);

    // Plan expand
    document.querySelectorAll(".plan-card[data-plan-emp]").forEach(function (card) {
      card.addEventListener("click", function () {
        const nm = card.getAttribute("data-plan-emp");
        state.expandedPlan = state.expandedPlan === nm ? null : nm;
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
    const rows = state.reportEmp === "all" ? d.movements : d.movements.filter(function (m) { return m.name === state.reportEmp; });
    const header = ["التاريخ", "اليوم", "الوقت", "الاسم", "مقر التواجد / الحالة", "ملاحظات"];
    const csvRows = [header].concat(rows.map(function (r) {
      return [r.date, r.day, r.time, r.name, r.location, r.reason].map(function (v) {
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

  // ---------- Global Wiring ----------
  function init() {
    $("loginForm").addEventListener("submit", handleLogin);
    $("demoTechBtn").addEventListener("click", function () { enterDemo("tech"); });
    $("demoManagerBtn").addEventListener("click", function () { enterDemo("manager"); });
    $("logoutBtn").addEventListener("click", logout);
    $("refreshBtn").addEventListener("click", loadCurrentData);
    $("goSettingsFromBar").addEventListener("click", function () { state.activeTab = "settings"; render(); });

    $("openApiConfigFromLogin").addEventListener("click", function () {
      $("modalApiUrl").value = state.apiUrl;
      $("modalOneSignalId").value = state.oneSignalAppId;
      $("configModal").classList.remove("hidden");
    });
    $("closeConfigModal").addEventListener("click", function () { $("configModal").classList.add("hidden"); });
    $("saveModalConfig").addEventListener("click", function () {
      state.apiUrl = $("modalApiUrl").value.trim().replace(/\/$/, "");
      state.oneSignalAppId = $("modalOneSignalId").value.trim();
      localStorage.setItem(STORAGE_KEYS.API_URL, state.apiUrl);
      localStorage.setItem(STORAGE_KEYS.ONESIGNAL_ID, state.oneSignalAppId);
      $("configModal").classList.add("hidden");
      showToast("تم حفظ الإعدادات ✅", "ok");
      renderLoginModeHint();
    });
    $("clearModalConfig").addEventListener("click", function () {
      state.apiUrl = "";
      localStorage.removeItem(STORAGE_KEYS.API_URL);
      $("modalApiUrl").value = "";
      $("configModal").classList.add("hidden");
      renderLoginModeHint();
    });

    window.addEventListener("beforeinstallprompt", function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      if (state.activeTab === "settings") render();
    });

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("./sw.js").catch(function () {});
    }

    if (state.oneSignalAppId) loadOneSignalSdk();

    if (state.session) {
      state.demoMode = !!state.session.demo;
      state.activeTab = state.session.user.role === "manager" ? "today" : "checkin";
      loadCurrentData();
    } else {
      render();
    }
  }

  init();
})();
