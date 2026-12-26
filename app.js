(() => {
  const STORAGE_KEY = "h2_daily_math_v1";
  const LAUNCH_DAY_KEY = "2026-11-25";
  const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/2076cdb9647f5a023dd03868c1b25f8a";
  const ANALYTICS_ENDPOINT = "https://api.h2mathle.com/v1/e";
  const SYNC_ENDPOINT = "https://api.h2mathle.com/v1/sync";
  const SYNC_META_KEY = "h2_owner_sync_v1";
  let analyticsBooted = false;
  let activeSolveToastTimer = null;

  function isLocalAnalyticsHost() {
    return (
      location.protocol === "file:" ||
      location.hostname === "localhost" ||
      location.hostname === "127.0.0.1" ||
      location.hostname === "tauri.localhost"
    );
  }

  function analyticsBody(payload) {
    const day = getStudyDayKey();
    let visitorId;
    try {
      const key = "h2_daily_visitor";
      const saved = localStorage.getItem(key);
      if (saved?.startsWith(day + ":")) visitorId = saved.slice(11);
      else {
        visitorId = crypto.randomUUID();
        localStorage.setItem(key, day + ":" + visitorId);
      }
    } catch (_) {
      // Older clients and browsers blocking storage use the Worker's daily fallback.
      visitorId = undefined;
    }
    return JSON.stringify({ ...payload, visitorId });
  }

  function trackEvent(payload) {
    try {
      if (isLocalAnalyticsHost()) return;
      const body = analyticsBody(payload);
      if (navigator.sendBeacon) {
        const sent = navigator.sendBeacon(
          ANALYTICS_ENDPOINT,
          new Blob([body], { type: "text/plain" })
        );
        if (sent) return;
      }
      fetch(ANALYTICS_ENDPOINT, {
        method: "POST",
        mode: "cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain" },
        body
      }).catch(() => {});
    } catch (_) {}
  }

  async function trackEventWithResponse(payload) {
    try {
      if (isLocalAnalyticsHost()) return null;
      const res = await fetch(ANALYTICS_ENDPOINT, {
        method: "POST",
        mode: "cors",
        keepalive: true,
        headers: { "Content-Type": "text/plain" },
        body: analyticsBody(payload)
      });
      if (res.ok && res.status === 200) {
        return await res.json();
      }
    } catch (_) {}
    return null;
  }

  function formatOrdinal(n) {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    const mod10 = n % 10;
    if (mod10 === 1) return `${n}st`;
    if (mod10 === 2) return `${n}nd`;
    if (mod10 === 3) return `${n}rd`;
    return `${n}th`;
  }

  function launchFirstSolverConfetti() {
    try {
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
      }
      const canvas = document.createElement("canvas");
      canvas.className = "confetti-canvas";
      canvas.setAttribute("aria-hidden", "true");
      document.body.appendChild(canvas);

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        canvas.remove();
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      let vw = window.innerWidth;
      let vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const palette = ["#1e3a5f", "#d49b38", "#2c6e4f", "#b84a4a", "#4f709c", "#e6c27a"];
      const particles = [];
      const origins = [
        { x: vw * 0.38, y: vh * 0.84, baseAngle: -Math.PI * 0.60 },
        { x: vw * 0.62, y: vh * 0.84, baseAngle: -Math.PI * 0.40 }
      ];

      for (let i = 0; i < 76; i++) {
        const origin = origins[i % 2];
        const angle = origin.baseAngle + (Math.random() - 0.5) * 0.85;
        const speed = 420 + Math.random() * 440;
        particles.push({
          x: origin.x + (Math.random() - 0.5) * 24,
          y: origin.y + (Math.random() - 0.5) * 14,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          w: 6 + Math.random() * 5,
          h: 4 + Math.random() * 4,
          color: palette[i % palette.length],
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 10,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 4 + Math.random() * 6
        });
      }

      const durationMs = 2200;
      const fadeStartMs = 1600;
      const startTime = performance.now();
      let lastTime = startTime;

      const frame = (now) => {
        const elapsed = now - startTime;
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        ctx.clearRect(0, 0, vw, vh);
        const alpha = elapsed > fadeStartMs ? Math.max(0, 1 - (elapsed - fadeStartMs) / (durationMs - fadeStartMs)) : 1;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          p.vx *= Math.pow(0.28, dt);
          p.vy = p.vy * Math.pow(0.42, dt) + 680 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rot += p.vRot * dt;
          p.tilt += p.vTilt * dt;

          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
          ctx.restore();
        }

        if (elapsed < durationMs) {
          requestAnimationFrame(frame);
        } else {
          canvas.remove();
        }
      };

      requestAnimationFrame(frame);
    } catch (_) {}
  }

  function flagIconSvg(filled = false) {
    return `<svg class="flag-icon" viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M3.5 2.5v11M3.5 3h8l-1.8 3 1.8 3h-8" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function snapIconSvg() {
    return `<svg class="snap-icon" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4.5 1.5v11a1 1 0 0 0 1 1h9M1.5 4.5h10a1 1 0 0 1 1 1v9" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function bookmarkIconSvg(filled = false) {
    return `<svg class="bookmark-icon" viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M4 2.5h8a.5.5 0 0 1 .5.5v10.5L8 10.6 3.5 13.5V3a.5.5 0 0 1 .5-.5z" fill="${filled ? "currentColor" : "none"}" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }

  function showSolverRankToast(rank, mode) {
    try {
      if (activeSolveToastTimer) {
        clearTimeout(activeSolveToastTimer);
        activeSolveToastTimer = null;
      }
      document.querySelectorAll(".solve-rank-toast").forEach(el => el.remove());

      const section = mode === "daily_stats" ? "Statistics" : "Pure";
      const isFirst = rank === 1;
      const toast = document.createElement("div");
      toast.className = "solve-rank-toast" + (isFirst ? " is-first" : "");
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      toast.textContent = isFirst
        ? `First solver of today's ${section}`
        : `${formatOrdinal(rank)} solver today · ${section}`;

      const dismiss = (immediate = false) => {
        if (activeSolveToastTimer) {
          clearTimeout(activeSolveToastTimer);
          activeSolveToastTimer = null;
        }
        toast.classList.remove("visible");
        if (immediate) toast.remove();
        else setTimeout(() => toast.remove(), 260);
      };

      toast.onclick = () => dismiss(true);
      document.body.appendChild(toast);
      requestAnimationFrame(() => toast.classList.add("visible"));

      if (isFirst) launchFirstSolverConfetti();
      activeSolveToastTimer = setTimeout(() => dismiss(false), isFirst ? 5200 : 4000);
    } catch (_) {}
  }

  function getReferrerHost() {
    try {
      if (!document.referrer) return "";
      const host = new URL(document.referrer).hostname.toLowerCase();
      if (!host || host === "h2mathle.com" || host === "www.h2mathle.com") return "";
      return host;
    } catch (_) {
      return "";
    }
  }

  function resolveQuestionMode(q, isRandom, dayKey) {
    if (isRandom) return "practice";
    if (dayKey && dayKey !== getStudyDayKey()) return "past_day";
    return q && q.category === "stats" ? "daily_stats" : "daily_pure";
  }

  function trackQuestionProgress(q, record, mode, action, prevQStatus = null) {
    if (!q || !record || !record.parts) return;
    const st = getQuestionStatus(q, record);
    const qStatus = st === "ok" ? "ok" : st === "bad" ? "bad" : "attempted";
    const partsTotal = q.parts.length;
    let partsDone = 0;
    let partsOk = 0;
    q.parts.forEach((_, i) => {
      const p = record.parts[i];
      if (p && (p.status === "ok" || p.status === "bad")) {
        partsDone++;
        if (p.status === "ok") partsOk++;
      }
    });
    const elapsedSec = qTimer.questionId === q.id ? qTimer.elapsedSec : 0;
    const payload = {
      type: "progress",
      qId: q.id,
      mode,
      category: q.category || "",
      action,
      qStatus,
      partsDone,
      partsTotal,
      partsOk,
      elapsedSec
    };

    const isFreshDailySolve =
      (mode === "daily_pure" || mode === "daily_stats") &&
      qStatus === "ok" &&
      prevQStatus !== "ok" &&
      !record.solveCelebrated;

    if (isFreshDailySolve) {
      trackEventWithResponse(payload).then((data) => {
        if (!record.solveCelebrated && data && Number.isInteger(data.rank) && data.rank >= 1) {
          record.solveCelebrated = true;
          record.solveRank = data.rank;
          saveState();
          showSolverRankToast(data.rank, mode);
        }
      });
    } else {
      trackEvent(payload);
    }
  }
  const BASE_TITLE = document.title || "H2 Mathle";
  const TAB_LABELS = {
    pure: "Pure",
    stats: "Statistics",
    random: "Practice",
    calendar: "Calendar",
    mistakes: "Study Log"
  };
  function getFeedbackContext() {
    return { qId: activeQuestionId, tab: currentTab, url: window.location.href };
  }
  function syncFeedbackContext() {
    const badge = document.getElementById("feedback-context");
    if (!badge) return;
    const { qId, tab } = getFeedbackContext();
    if (tab === "random" && practiceSubMode === "labs") {
      badge.textContent = "Tab: Practice (Visual labs)";
      return;
    }
    if (tab === "random" && practiceSubMode === "mastery") {
      badge.textContent = "Tab: Practice (Mastery)";
      return;
    }
    badge.textContent = qId ? `Attached: ${qId}` : `Tab: ${TAB_LABELS[tab] || tab}`;
  }
  function setPageTitle(label, { prefixBrand = true } = {}) {
    if (!label) {
      document.title = BASE_TITLE;
      return;
    }
    document.title = prefixBrand ? `${BASE_TITLE} - ${label}` : `${label} - ${BASE_TITLE}`;
  }
  const TAB_TO_HASH = {
    pure: "pure",
    stats: "statistics",
    random: "practice",
    calendar: "calendar",
    mistakes: "studylog"
  };
  const HASH_TO_TAB = {
    pure: "pure",
    stats: "stats",
    statistics: "stats",
    random: "random",
    practice: "random",
    calendar: "calendar",
    mistakes: "mistakes",
    studylog: "mistakes"
  };
  function getTabFromHash() {
    const slug = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
    if (slug === "labs" || slug.startsWith("labs/") || slug === "mastery") return "random";
    return HASH_TO_TAB[slug] || null;
  }
  function applyHashLabRoute() {
    const slug = window.location.hash.replace(/^#\/?/, "").trim().toLowerCase();
    if (slug === "labs" || slug.startsWith("labs/")) {
      practiceSubMode = "labs";
      const subId = slug.slice(5);
      if (VISUAL_LABS.some(l => l.id === subId)) activeLabId = subId;
      return true;
    }
    if (slug === "mastery") {
      practiceSubMode = "mastery";
      return true;
    }
    return false;
  }
  function syncUrlQuestion(qId, tab = currentTab) {
    try {
      const url = new URL(window.location.href);
      if (tab === "random" && practiceSubMode === "labs") {
        url.searchParams.delete("q");
        url.hash = `#labs/${activeLabId}`;
        window.history.replaceState(null, "", url.toString());
        return;
      }
      if (tab === "random" && practiceSubMode === "mastery") {
        url.searchParams.delete("q");
        url.hash = "#mastery";
        window.history.replaceState(null, "", url.toString());
        return;
      }
      if (qId) url.searchParams.set("q", qId);
      else url.searchParams.delete("q");
      url.hash = TAB_TO_HASH[tab] ? `#${TAB_TO_HASH[tab]}` : "";
      window.history.replaceState(null, "", url.toString());
    } catch (_) {}
  }
  const ERROR_TAGS = [
    "Careless / Arithmetic",
    "Algebra Slip",
    "GC Error",
    "Conceptual Gap",
    "Misread Question",
    "Forgot +c / Modulus",
    "Accuracy (3sf / Exact)"
  ];

  // -------------------- 1. SINGAPORE TIME (6 AM RESET) --------------------
  function getSGTNow(nowMs = Date.now()) {
    return new Date(nowMs + 8 * 3600000);
  }

  function getStudyDayKey(sgtDate = getSGTNow()) {
    const shifted = new Date(sgtDate.getTime() - 6 * 3600000);
    const y = shifted.getUTCFullYear();
    const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
    const d = String(shifted.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getMsUntilNext6AM(nowMs = Date.now()) {
    const sgt = getSGTNow(nowMs);
    const next = new Date(sgt.getTime());
    next.setUTCHours(6, 0, 0, 0);
    if (sgt >= next) next.setUTCDate(next.getUTCDate() + 1);
    return next.getTime() - sgt.getTime();
  }

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  // -------------------- 2. STORAGE --------------------
  let savedSnapshot = null;
  let unsaved = false;
  let revision = 0;
  let pendingAnswer = false;

  function storageWarning(message) {
    const banner = document.getElementById("storage-warning");
    if (!banner) return;
    banner.hidden = !message;
    if (message) {
      banner.querySelector("span").textContent = message;
      banner.querySelector("button").onclick = exportProgress;
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          savedSnapshot = raw;
          if (!parsed.days || typeof parsed.days !== "object") parsed.days = {};
          if (!parsed.notes || typeof parsed.notes !== "object") parsed.notes = {};
          if (!parsed.practiceSolved || typeof parsed.practiceSolved !== "object") parsed.practiceSolved = {};
          if (!parsed.bookmarks || typeof parsed.bookmarks !== "object") parsed.bookmarks = {};
          return parsed;
        }
      }
    } catch (_) {
      storageWarning("Could not read saved progress. Check browser storage before continuing.");
    }
    return { days: {}, notes: {}, practiceSolved: {}, bookmarks: {} };
  }

  let db;
  let dbVersion = 0;
  let saving = Promise.resolve();
  let cloud = null;
  let legacyServer = false;
  let channel;

  function transactionDone(tx) {
    return new Promise((resolve, reject) => {
      tx.oncomplete = resolve;
      tx.onabort = () => reject(tx.error || new Error("Stale progress"));
    });
  }

  async function readProgress() {
    const tx = db.transaction("progress");
    const store = tx.objectStore("progress");
    const current = store.get("state");
    const version = store.get("version");
    const baseline = store.get("cloud");
    await transactionDone(tx);
    if (!current.result?.days || !Number.isSafeInteger(version.result)) throw new Error("Missing stored progress");
    return { state: current.result, version: version.result, cloud: baseline.result };
  }

  async function openProgress() {
    if (!window.indexedDB) return;
    const request = indexedDB.open("h2mathle", 1);
    request.onupgradeneeded = () => {
      // Keep the original localStorage backup. Never seed an empty DB over unreadable data.
      if (localStorage.getItem(STORAGE_KEY) !== savedSnapshot) {
        request.transaction.abort();
        return;
      }
      const store = request.result.createObjectStore("progress");
      store.add(state, "state");
      store.add(1, "version");
    };
    db = await new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
      request.onblocked = () => storageWarning("Close other H2 Mathle tabs to finish opening progress.");
    });
    const current = await readProgress();
    if (current.version === 1 && JSON.stringify(current.state) !== JSON.stringify(state)) {
      throw new Error("Stored progress differs from original backup");
    }
    state = current.state;
    dbVersion = current.version;
    cloud = current.cloud;
    if (cloud && loadSyncMeta()?.token && changedRecords(cloud.state, sanitizeBackupState(state)).length) {
      const meta = loadSyncMeta();
      meta.dirty = true;
      saveSyncMeta(meta);
    }
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel("h2mathle-progress");
      channel.onmessage = reloadProgress;
    }
  }

  async function reloadProgress() {
    if (!db) return;
    try {
      await saving;
      const before = dbVersion;
      const edits = revision;
      const current = await readProgress();
      if (before !== dbVersion || edits !== revision || current.version === before) return;
      if (unsaved || pendingAnswer || isEditableTarget(document.activeElement)) {
        storageWarning("Another tab saved progress. Back up any edits here before reloading.");
        return;
      }
      state = current.state;
      dbVersion = current.version;
      cloud = current.cloud;
      revision++;
      if (syncBanksReady) {
        updateMetaBar();
        if (currentTab !== "random") renderCurrent();
      }
    } catch (_) {
      storageWarning("Could not refresh progress. Back up any edits before reloading.");
    }
  }

  function saveState(markSyncDirty = true, next = state) {
    if (db) {
      const replace = next !== state;
      if (markSyncDirty) revision++;
      const edit = revision;
      pendingAnswer = false;
      const write = async () => {
        try {
          const tx = db.transaction("progress", "readwrite");
          const store = tx.objectStore("progress");
          const version = store.get("version");
          version.onsuccess = () => {
            if (version.result !== dbVersion || (replace && revision !== edit)) {
              tx.abort();
              return;
            }
            store.put(next, "state");
            store.put(dbVersion + 1, "version");
          };
          await transactionDone(tx);
          dbVersion++;
          if (replace) state = next;
          unsaved = false;
          storageWarning("");
          if (markSyncDirty) noteLocalStateChange();
          channel?.postMessage(dbVersion);
          return true;
        } catch (error) {
          unsaved = true;
          renderOwnerSyncBar();
          storageWarning(error.message === "Stale progress"
            ? "Another edit changed progress. Back up this tab before reloading."
            : "Could not save progress. Download a backup before closing this tab.");
          return false;
        }
      };
      saving = saving.then(write);
      return saving;
    }
    try {
      if (localStorage.getItem(STORAGE_KEY) !== savedSnapshot) {
        unsaved = true;
        renderOwnerSyncBar();
        storageWarning("Another tab changed your progress. This tab cannot save. Back up any edits here before reloading.");
        return false;
      }
      const raw = JSON.stringify(next);
      localStorage.setItem(STORAGE_KEY, raw);
      savedSnapshot = raw;
    } catch (_) {
      unsaved = true;
      renderOwnerSyncBar();
      storageWarning("Progress could not be saved. Download a backup before closing this tab, then check your browser storage.");
      return false;
    }
    state = next;
    pendingAnswer = false;
    unsaved = false;
    storageWarning("");
    if (markSyncDirty) {
      revision++;
      noteLocalStateChange();
    }
    return true;
  }

  let state = loadState();

  window.addEventListener("storage", event => {
    if (db) {
      if (event.key === STORAGE_KEY && event.newValue !== savedSnapshot) {
        unsaved = true;
        storageWarning("An older tab changed the original backup. Export both copies before restoring progress.");
      }
      return;
    }
    if (event.key !== STORAGE_KEY && event.key !== null) return;
    if (event.newValue === savedSnapshot) return;
    if (unsaved || pendingAnswer || !event.newValue || isEditableTarget(document.activeElement)) {
      storageWarning("Progress changed in another tab. Back up any edits here before reloading.");
      return;
    }
    state = loadState();
    revision++;
    storageWarning("");
    if (syncBanksReady) {
      updateMetaBar();
      if (currentTab !== "random") renderCurrent();
    }
  });
  let currentTab = "pure";
  let selectedCalendarDay = null;
  let calendarYear = null;
  let calendarMonth = null;
  let randomQuestion = null;
  let randomState = {};
  let randomFilters = { topic: "all", school: "all", status: "all" };
  let practiceFiltersOpen = false;
  let practiceSubMode = "questions";
  let activeLabId = "int";
  let labsLoadPromise = null;
  let labsResizeObserver = null;

  const LAB_FILES = [
    "labs/shared.js",
    "labs/integration.js",
    "labs/vectors.js",
    "labs/complex.js",
    "labs/graphs.js",
    "labs/functions.js",
    "labs/stats.js"
  ];

  const VISUAL_LABS = [
    { id: "int", label: "1. Integration", topic: "Integration" },
    { id: "vec", label: "2. 3D vectors", topic: "Vectors" },
    { id: "complex", label: "3. Argand diagram", topic: "Complex Numbers" },
    { id: "graphs", label: "4. Graphs", topic: "Graphs & Transformations" },
    { id: "functions", label: "5. Functions", topic: "Functions" },
    { id: "stats", label: "6. Normal and hypothesis tests", topic: "Hypothesis Testing", topics: ["Normal Distribution", "Sampling & CLT", "Hypothesis Testing"] }
  ];

  function findLabForTopic(topic) {
    if (!topic || topic === "all") return null;
    return VISUAL_LABS.find(l => l.topic === topic || (Array.isArray(l.topics) && l.topics.includes(topic))) || null;
  }

  function ensureLabsLoaded() {
    if (window.H2Labs && window.H2Labs.labs && window.H2Labs.labs.size >= VISUAL_LABS.length) {
      return Promise.resolve(window.H2Labs);
    }
    if (!labsLoadPromise) {
      labsLoadPromise = (async () => {
        for (const src of LAB_FILES) {
          await new Promise((resolve, reject) => {
            const s = document.createElement("script");
            s.src = src;
            s.async = false;
            s.onload = resolve;
            s.onerror = () => reject(new Error(`Failed to load ${src}`));
            document.body.appendChild(s);
          });
        }
        return window.H2Labs;
      })().catch((err) => {
        labsLoadPromise = null;
        throw err;
      });
    }
    return labsLoadPromise;
  }
  let mistakeTagFilter = "all";
  let logQuery = "";
  let logTopic = "";
  let studyLogMode = "mistakes";
  let flaggedSort = "date-desc";
  let flaggedPanelOpen = true;
  let bookmarksPanelOpen = null;
  let activeMathField = null;
  let activeQuestionId = null;
  let activeQuestionRecord = null;
  let qTimer = { questionId: null, elapsedSec: 0, running: false, intervalId: null };

  function isEditableTarget(el) {
    const tag = el && el.tagName ? el.tagName.toLowerCase() : "";
    return tag === "input" || tag === "textarea" || tag === "select" || !!(el && el.isContentEditable);
  }

  function syncOpenDrawers() {
    const sm = document.getElementById("whiteboard-modal");
    if (sm && sm.classList.contains("open") && sm._syncWhiteboard) sm._syncWhiteboard();
    const am = document.getElementById("ask-modal");
    if (am && am.classList.contains("open") && am._syncAsk) am._syncAsk();
  }

  function ensurePracticeSolved() {
    if (!state.practiceSolved || typeof state.practiceSolved !== "object") {
      state.practiceSolved = {};
    }
    return state.practiceSolved;
  }

  function isPracticeSolved(qId) {
    const entry = state.practiceSolved && state.practiceSolved[qId];
    return Boolean(entry && !entry.unsolved);
  }

  function isPracticeUnsolved(qId) {
    const entry = state.practiceSolved && state.practiceSolved[qId];
    return Boolean(entry && entry.unsolved === true);
  }

  function hasDailySolved(qId) {
    const q = window.H2_QUESTIONS.find(x => x.id === qId);
    if (!q) return false;
    for (const dayRec of Object.values(state.days || {})) {
      for (const cat of ["pure", "stats"]) {
        const rec = dayRec?.[cat];
        if (rec && rec.questionId === qId && getQuestionStatus(q, rec) === "ok") return true;
      }
    }
    return false;
  }

  function setPracticeSolved(qId, done) {
    const map = ensurePracticeSolved();
    if (done) map[qId] = { solvedAt: getStudyDayKey() };
    else if (hasDailySolved(qId)) map[qId] = { unsolved: true };
    else delete map[qId];
    saveState();
    trackEvent({ type: "event", name: done ? "practice_mark_solved" : "practice_unmark" });
  }

  function cloneParts(parts) {
    if (!parts || typeof parts !== "object" || Array.isArray(parts)) return {};
    try { return JSON.parse(JSON.stringify(parts)); } catch (_) { return {}; }
  }

  function ensureBookmarks() {
    if (!state.bookmarks || typeof state.bookmarks !== "object" || Array.isArray(state.bookmarks)) {
      state.bookmarks = {};
    }
    return state.bookmarks;
  }

  function isBookmarked(qId) {
    return Boolean(state.bookmarks && state.bookmarks[qId]);
  }

  function setBookmark(qId, record, dayKey = null) {
    const cleanDayKey = (dayKey && DAY_KEY_RE.test(dayKey)) ? dayKey : null;
    ensureBookmarks()[qId] = {
      savedAt: Date.now(),
      dayKey: cleanDayKey,
      parts: cleanDayKey ? {} : cloneParts(record && record.parts)
    };
    saveState();
    trackEvent({ type: "event", name: "question_bookmark" });
  }

  function removeBookmark(qId) {
    if (state.bookmarks && state.bookmarks[qId]) {
      delete state.bookmarks[qId];
      saveState();
    }
  }

  function syncBookmarkProgress(qId, record) {
    const bm = state.bookmarks && state.bookmarks[qId];
    if (!bm || bm.dayKey || !record || record.questionId !== qId) return;
    const nextParts = cloneParts(record.parts);
    if (JSON.stringify(bm.parts || {}) !== JSON.stringify(nextParts)) {
      bm.parts = nextParts;
      saveState();
    }
  }

  function makePracticeState(qId, focusFlaggedParts = null) {
    const hasFocus = Array.isArray(focusFlaggedParts) && focusFlaggedParts.length > 0;
    const bm = !hasFocus ? (state.bookmarks && state.bookmarks[qId]) : null;
    const parts = bm && !bm.dayKey && bm.parts ? cloneParts(bm.parts) : {};
    const rec = { questionId: qId, parts };
    if (hasFocus) rec.focusFlaggedParts = focusFlaggedParts.slice();
    return rec;
  }

  const DAY_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;
  function formatShortDate(dayKey) {
    if (!dayKey) return "";
    const raw = String(dayKey);
    if (!DAY_KEY_RE.test(raw)) return escapeHtml(raw);
    const [y, m, d] = raw.split("-").map(Number);
    if (!y || m < 1 || m > 12 || d < 1 || d > 31) return escapeHtml(raw);
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${d} ${months[m - 1]} ${y}`;
  }

  function getQuestionHistoryStatus(qId) {
    const unmarkedFromDaily = isPracticeUnsolved(qId);
    let seenOk = isPracticeSolved(qId), seenBad = false, seenPartial = false;
    for (const dayRec of Object.values(state.days)) {
      for (const cat of ["pure", "stats"]) {
        const rec = dayRec?.[cat];
        if (!rec || rec.questionId !== qId) continue;
        const q = window.H2_QUESTIONS.find(x => x.id === qId);
        if (!q) continue;
        const st = getQuestionStatus(q, rec);
        if (st === "ok") { if (!unmarkedFromDaily) seenOk = true; }
        else if (st === "bad") seenBad = true;
        else if (st === "partial") seenPartial = true;
      }
    }
    if (seenOk) return "solved";
    if (seenBad) return "missed";
    if (seenPartial) return "attempted";
    return "unseen";
  }

  function getScopedPracticePool() {
    return window.H2_QUESTIONS.filter(q => {
      if (randomFilters.topic !== "all" && !(q.topics || []).includes(randomFilters.topic)) return false;
      if (randomFilters.school !== "all" && q.school !== randomFilters.school) return false;
      return true;
    });
  }

  function buildQuestionHistoryMap() {
    const byId = new Map();
    for (const q of window.H2_QUESTIONS) byId.set(q.id, q);
    const flags = new Map();
    const ensure = (qId) => {
      let f = flags.get(qId);
      if (!f) {
        f = { seenOk: isPracticeSolved(qId), seenBad: false, seenPartial: false };
        flags.set(qId, f);
      }
      return f;
    };
    for (const [qId, entry] of Object.entries(state.practiceSolved || {})) {
      if (entry && !entry.unsolved) ensure(qId);
    }
    for (const dayRec of Object.values(state.days || {})) {
      for (const cat of ["pure", "stats"]) {
        const rec = dayRec?.[cat];
        if (!rec || !rec.questionId) continue;
        const q = byId.get(rec.questionId);
        if (!q) continue;
        const st = getQuestionStatus(q, rec);
        const f = ensure(rec.questionId);
        if (st === "ok") { if (!isPracticeUnsolved(rec.questionId)) f.seenOk = true; }
        else if (st === "bad") f.seenBad = true;
        else if (st === "partial") f.seenPartial = true;
      }
    }
    const out = new Map();
    for (const [qId, f] of flags.entries()) {
      if (f.seenOk) out.set(qId, "solved");
      else if (f.seenBad) out.set(qId, "missed");
      else if (f.seenPartial) out.set(qId, "attempted");
    }
    return out;
  }

  const PURE_TOPIC_ORDER = [
    "Functions",
    "Graphs & Transformations",
    "Equations & Inequalities",
    "Sequences & Series",
    "Vectors",
    "Complex Numbers",
    "Differentiation",
    "Maclaurin Series",
    "Integration",
    "Differential Equations"
  ];
  const STATS_TOPIC_ORDER = [
    "Permutations & Combinations",
    "Probability",
    "Discrete Random Variables",
    "Binomial Distribution",
    "Normal Distribution",
    "Sampling & CLT",
    "Hypothesis Testing",
    "Correlation & Regression"
  ];

  function getOrderedTopicsByCategory() {
    const sortByOrder = (set, order) => [...set].sort((a, b) => {
      const ia = order.indexOf(a);
      const ib = order.indexOf(b);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.localeCompare(b);
    });
    const pureTopicSet = new Set();
    const statsTopicSet = new Set();
    for (const item of window.H2_QUESTIONS) {
      const target = item.category === "stats" ? statsTopicSet : pureTopicSet;
      for (const t of (item.topics || [])) target.add(t);
    }
    return {
      pureTopics: sortByOrder(pureTopicSet, PURE_TOPIC_ORDER),
      statsTopics: sortByOrder(statsTopicSet, STATS_TOPIC_ORDER)
    };
  }

  function computeTopicMasteryData() {
    const byId = new Map();
    for (const q of window.H2_QUESTIONS) byId.set(q.id, q);
    const dailySolvedSet = new Set();
    for (const dayRec of Object.values(state.days || {})) {
      for (const cat of ["pure", "stats"]) {
        const rec = dayRec?.[cat];
        if (!rec || !rec.questionId) continue;
        const q = byId.get(rec.questionId);
        if (q && getQuestionStatus(q, rec) === "ok") dailySolvedSet.add(rec.questionId);
      }
    }
    const overall = { total: 0, daily: 0, practice: 0 };
    const pure = { total: 0, daily: 0, practice: 0 };
    const stats = { total: 0, daily: 0, practice: 0 };
    const byTopic = new Map();
    const bump = (bucket, source) => {
      bucket.total += 1;
      if (source === "practice") bucket.practice += 1;
      else if (source === "daily") bucket.daily += 1;
    };
    for (const q of window.H2_QUESTIONS) {
      let source = "unsolved";
      if (isPracticeSolved(q.id)) source = "practice";
      else if (!isPracticeUnsolved(q.id) && dailySolvedSet.has(q.id)) source = "daily";
      bump(overall, source);
      bump(q.category === "stats" ? stats : pure, source);
      for (const t of (q.topics || [])) {
        let entry = byTopic.get(t);
        if (!entry) {
          entry = { topic: t, category: q.category, total: 0, daily: 0, practice: 0 };
          byTopic.set(t, entry);
        }
        bump(entry, source);
      }
    }
    return { overall, pure, stats, byTopic };
  }

  function practiceSubSwitchHtml(activeMode) {
    const modes = [
      { id: "questions", label: "Questions" },
      { id: "mastery", label: "Mastery" },
      { id: "labs", label: "Visual labs" }
    ];
    return `
      <div class="practice-sub-switch" role="tablist" aria-label="Practice mode">
        ${modes.map(m => `<button type="button" class="practice-sub-btn${activeMode === m.id ? " active" : ""}" id="practice-sub-${m.id}" role="tab" aria-selected="${activeMode === m.id ? "true" : "false"}">${m.label}</button>`).join("")}
      </div>
    `;
  }

  function wirePracticeSubSwitch(container) {
    const qBtn = container.querySelector("#practice-sub-questions");
    const mBtn = container.querySelector("#practice-sub-mastery");
    const lBtn = container.querySelector("#practice-sub-labs");
    if (qBtn) {
      qBtn.onclick = () => {
        practiceSubMode = "questions";
        if (!randomQuestion) pickRandom(null);
        else renderCurrent();
      };
    }
    if (mBtn) {
      mBtn.onclick = () => {
        practiceSubMode = "mastery";
        renderCurrent();
      };
    }
    if (lBtn) {
      lBtn.onclick = () => {
        const matched = findLabForTopic(randomFilters.topic);
        if (matched) activeLabId = matched.id;
        practiceSubMode = "labs";
        renderCurrent();
      };
    }
  }

  function getFilteredRandomPool(cat = null, historyMap = null) {
    const getStatus = historyMap ? (qId) => historyMap.get(qId) || "unseen" : getQuestionHistoryStatus;
    return window.H2_QUESTIONS.filter(q => {
      if (cat && q.category !== cat) return false;
      if (randomFilters.topic !== "all" && !(q.topics || []).includes(randomFilters.topic)) return false;
      if (randomFilters.school !== "all" && q.school !== randomFilters.school) return false;
      if (randomFilters.status !== "all" && getStatus(q.id) !== randomFilters.status) return false;
      return true;
    });
  }

  function formatMMSS(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function stopQuestionTimer() {
    if (qTimer.intervalId) {
      clearInterval(qTimer.intervalId);
      qTimer.intervalId = null;
    }
    qTimer.running = false;
  }

  function ensureQuestionTimer(qId) {
    if (qTimer.questionId !== qId) {
      stopQuestionTimer();
      qTimer.questionId = qId;
      qTimer.elapsedSec = 0;
    }
  }

  function getDayRecord(dayKey) {
    if (!state.days[dayKey]) state.days[dayKey] = { pure: null, stats: null };
    return state.days[dayKey];
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function getCategoryPool(category) {
    return window.H2_QUESTIONS
      .filter(q => q.category === category)
      .slice()
      .sort((a, b) => a.id.localeCompare(b.id));
  }

  const eraScheduleCache = new Map();

  function dayKeyToIndex(dayKey) {
    const [y, m, d] = dayKey.split("-").map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  }

  function shuffleDeterministic(list, seedStr) {
    const rand = mulberry32(hashSeed(seedStr));
    const shuffled = list.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  function getQuestionDailyFrom(q, releases = window.H2_DAILY_RELEASES) {
    if (!q || !Array.isArray(releases)) return LAUNCH_DAY_KEY;
    let earliest = null;
    for (const rel of releases) {
      if (!rel || typeof rel.from !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(rel.from)) continue;
      const hasYear = rel.year != null;
      const hasSchools = Array.isArray(rel.schools) && rel.schools.length > 0;
      const hasIds = Array.isArray(rel.ids) && rel.ids.length > 0;
      if (!hasYear && !hasSchools && !hasIds) continue;
      if (hasYear && q.year !== rel.year) continue;
      if (hasSchools && !rel.schools.includes(q.school)) continue;
      if (hasIds && !rel.ids.includes(q.id)) continue;
      if (!earliest || rel.from < earliest) earliest = rel.from;
    }
    return earliest || LAUNCH_DAY_KEY;
  }

  function computeLegacyScheduledQuestion(dayIndex, category, pool, cycleCache) {
    if (!pool.length) return null;
    const cycle = Math.floor(dayIndex / pool.length);
    const offset = ((dayIndex % pool.length) + pool.length) % pool.length;
    const cacheKey = `${category}:${cycle}:${pool.length}`;
    let shuffled = cycleCache.get(cacheKey);
    if (!shuffled) {
      shuffled = shuffleDeterministic(pool, `h2-daily-math:${category}:${cycle}`);
      cycleCache.set(cacheKey, shuffled);
    }
    return shuffled[offset];
  }

  function buildEraScheduleContext(category, questions, releases) {
    const catQuestions = questions
      .filter(q => q.category === category)
      .slice()
      .sort((a, b) => a.id.localeCompare(b.id));

    const eraDateSet = new Set();
    if (Array.isArray(releases)) {
      for (const rel of releases) {
        if (!rel || typeof rel.from !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(rel.from)) continue;
        if (rel.from <= LAUNCH_DAY_KEY) continue;
        const hasMatcher =
          rel.year != null ||
          (Array.isArray(rel.schools) && rel.schools.length > 0) ||
          (Array.isArray(rel.ids) && rel.ids.length > 0);
        if (hasMatcher) eraDateSet.add(rel.from);
      }
    }
    const eraDates = [...eraDateSet].sort();

    const basePool = [];
    const eraAdditions = new Map();
    for (const d of eraDates) eraAdditions.set(d, []);
    for (const q of catQuestions) {
      const from = getQuestionDailyFrom(q, releases);
      if (from <= LAUNCH_DAY_KEY || !eraAdditions.has(from)) {
        basePool.push(q);
      } else {
        eraAdditions.get(from).push(q);
      }
    }

    const legacyCache = new Map();
    const eras = [];
    if (eraDates.length > 0) {
      const launchIdx = dayKeyToIndex(LAUNCH_DAY_KEY);
      const era0EndIdx = dayKeyToIndex(eraDates[0]);
      let remaining = [];
      if (basePool.length > 0) {
        const seen = new Set();
        let lastCycle = null;
        for (let d = launchIdx; d < era0EndIdx; d++) {
          const cycle = Math.floor(d / basePool.length);
          if (cycle !== lastCycle) {
            seen.clear();
            lastCycle = cycle;
          }
          const q = computeLegacyScheduledQuestion(d, category, basePool, legacyCache);
          if (q) seen.add(q.id);
        }
        remaining = basePool.filter(q => !seen.has(q.id));
        if (!remaining.length) remaining = basePool.slice();
      }

      let eligiblePool = basePool.slice();
      for (let e = 0; e < eraDates.length; e++) {
        const eraDate = eraDates[e];
        const startIdx = dayKeyToIndex(eraDate);
        const nextStartIdx = e + 1 < eraDates.length ? dayKeyToIndex(eraDates[e + 1]) : Infinity;
        const added = eraAdditions.get(eraDate) || [];
        eligiblePool = eligiblePool.concat(added).sort((a, b) => a.id.localeCompare(b.id));
        const initialCandidates = remaining.concat(added).sort((a, b) => a.id.localeCompare(b.id));
        const initialDeck = shuffleDeterministic(
          initialCandidates.length ? initialCandidates : eligiblePool,
          `h2-daily-math:${category}:era:${eraDate}:0`
        );
        const subCycles = new Map();
        const getSubDeck = (subCycle) => {
          let sd = subCycles.get(subCycle);
          if (!sd) {
            sd = shuffleDeterministic(eligiblePool, `h2-daily-math:${category}:era:${eraDate}:${subCycle}`);
            subCycles.set(subCycle, sd);
          }
          return sd;
        };
        eras.push({ eraDate, startIdx, nextStartIdx, eligiblePool, initialDeck, getSubDeck });

        if (nextStartIdx !== Infinity && eligiblePool.length > 0) {
          const eraLen = nextStartIdx - startIdx;
          if (eraLen < initialDeck.length) {
            remaining = initialDeck.slice(eraLen);
          } else {
            const afterInitial = eraLen - initialDeck.length;
            const subOffset = afterInitial % eligiblePool.length;
            if (subOffset === 0) {
              remaining = eligiblePool.slice();
            } else {
              const subCycle = Math.floor(afterInitial / eligiblePool.length) + 1;
              remaining = getSubDeck(subCycle).slice(subOffset);
            }
          }
        }
      }
    }

    return { basePool, eraDates, legacyCache, eras };
  }

  function computeScheduledQuestion(dayKey, category, opts = null) {
    const questions = (opts && opts.questions) || window.H2_QUESTIONS;
    const releases = opts && "releases" in opts ? opts.releases : window.H2_DAILY_RELEASES;
    let ctx;
    if (!opts) {
      const relKey = Array.isArray(releases)
        ? releases.map(r => `${r?.from || ""}:${r?.year || ""}:${(r?.schools || []).join(",")}:${(r?.ids || []).join(",")}`).join("|")
        : "";
      const cacheKey = `${category}:${questions.length}:${relKey}`;
      ctx = eraScheduleCache.get(cacheKey);
      if (!ctx) {
        ctx = buildEraScheduleContext(category, questions, releases);
        eraScheduleCache.set(cacheKey, ctx);
      }
    } else {
      ctx = buildEraScheduleContext(category, questions, releases);
    }

    const targetIdx = dayKeyToIndex(dayKey);
    if (!ctx.eras.length || dayKey < ctx.eraDates[0]) {
      return computeLegacyScheduledQuestion(targetIdx, category, ctx.basePool, ctx.legacyCache);
    }

    for (const era of ctx.eras) {
      if (targetIdx < era.nextStartIdx) {
        if (!era.eligiblePool.length) return null;
        const offset = targetIdx - era.startIdx;
        if (offset < era.initialDeck.length) {
          return era.initialDeck[offset];
        }
        const afterInitial = offset - era.initialDeck.length;
        const subCycle = Math.floor(afterInitial / era.eligiblePool.length) + 1;
        const subOffset = afterInitial % era.eligiblePool.length;
        return era.getSubDeck(subCycle)[subOffset];
      }
    }
    return null;
  }

  function getDailyQuestion(dayKey, category) {
    const chosen = computeScheduledQuestion(dayKey, category);
    if (!chosen) return null;
    const dayRec = getDayRecord(dayKey);
    if (dayRec[category]?.questionId) {
      const found = window.H2_QUESTIONS.find(q => q.id === dayRec[category].questionId && q.category === category);
      if (!found) return null;
      // Only reschedule today's untouched question.
      if (dayKey !== getStudyDayKey() || getQuestionStatus(found, dayRec[category]) !== "untouched" || found.id === chosen.id) {
        return found;
      }
    }
    dayRec[category] = { questionId: chosen.id, parts: {} };
    saveState(false);
    return chosen;
  }

  function findDailyOccurrence(q) {
    if (!q || !q.category) return null;
    const today = getStudyDayKey();
    const dayKeys = Object.keys(state.days || {})
      .filter(k => k >= LAUNCH_DAY_KEY && k <= today)
      .sort((a, b) => b.localeCompare(a));
    for (const dk of dayKeys) {
      const rec = state.days[dk]?.[q.category];
      if (rec && rec.questionId === q.id) {
        return {
          dayKey: dk,
          isToday: dk === today,
          status: getQuestionStatus(q, rec)
        };
      }
    }
    const pool = getCategoryPool(q.category);
    const [ey, em, ed] = today.split("-").map(Number);
    const [sy, sm, sd] = LAUNCH_DAY_KEY.split("-").map(Number);
    const startUtc = Date.UTC(sy, sm - 1, sd);
    let curUtc = Date.UTC(ey, em - 1, ed);
    while (curUtc >= startUtc) {
      const dt = new Date(curUtc);
      const dk = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
      const rec = state.days?.[dk]?.[q.category];
      if (rec && rec.questionId && rec.questionId !== q.id) {
        const existing = pool.find(item => item.id === rec.questionId);
        if (existing && (dk < today || getQuestionStatus(existing, rec) !== "untouched")) {
          curUtc -= 86400000;
          continue;
        }
      }
      const scheduled = computeScheduledQuestion(dk, q.category);
      if (scheduled && scheduled.id === q.id) {
        return {
          dayKey: dk,
          isToday: dk === today,
          status: (rec && rec.questionId === q.id) ? getQuestionStatus(q, rec) : "untouched"
        };
      }
      curUtc -= 86400000;
    }
    return null;
  }

  // -------------------- 3. OFFLINE MATH RENDERER --------------------
  function latexToMathML(tex) {
    let s = tex.trim();
    const fnMap = {
      "\\sin": "sin", "\\cos": "cos", "\\tan": "tan",
      "\\ln": "ln", "\\log": "log", "\\sec": "sec", "\\cosec": "cosec",
      "\\mathrm{d}": "d", "\\mathrm{i}": "i", "\\mathrm{e}": "e",
      "\\mathrm{P}": "P", "\\mathrm{E}": "E", "\\mathrm{Var}": "Var",
      "\\mathrm{H}": "H", "\\mathrm{N}": "N", "\\mathrm{B}": "B",
      "\\mathbf{r}": "𝐫"
    };
    for (const [k, v] of Object.entries(fnMap)) s = s.split(k).join(v);

    return `<math xmlns="http://www.w3.org/1998/Math/MathML">${latexToMathMLInline(s)}</math>`;
  }

  function extractBraced(str, startIdx) {
    if (str[startIdx] !== "{") return [str[startIdx] || "", startIdx + 1];
    let depth = 0, i = startIdx;
    for (; i < str.length; i++) {
      if (str[i] === "{") depth++;
      else if (str[i] === "}") {
        depth--;
        if (depth === 0) return [str.slice(startIdx + 1, i), i + 1];
      }
    }
    return [str.slice(startIdx + 1), str.length];
  }

  function latexToMathMLInline(s) {
    const sym = {
      "\\pi": "π", "\\theta": "θ", "\\lambda": "λ", "\\mu": "μ", "\\sigma": "σ",
      "\\pm": "±", "\\times": "×", "\\cdot": "·", "\\le": "≤", "\\ge": "≥",
      "\\ne": "≠", "\\approx": "≈", "\\implies": "⇒", "\\therefore": "∴",
      "\\sim": "~", "\\mid": "|", "\\cap": "∩", "\\cup": "∪", "\\$": "$",
      "\\left": "", "\\right": "", "\\,": " ", "\\quad": "  ", "\\text": ""
    };
    for (const [k, v] of Object.entries(sym)) s = s.split(k).join(v);

    let out = "", i = 0;
    while (i < s.length) {
      if (s.startsWith("\\begin{pmatrix}", i)) {
        const endTag = "\\end{pmatrix}";
        const endIdx = s.indexOf(endTag, i + 15);
        if (endIdx !== -1) {
          const body = s.slice(i + 15, endIdx);
          const rows = body.split("\\\\").map(r =>
            `<mtr><mtd>${r.split("&").map(c => latexToMathMLInline(c)).join("</mtd><mtd>")}</mtd></mtr>`
          ).join("");
          out += `<mrow><mo>(</mo><mtable>${rows}</mtable><mo>)</mo></mrow>`;
          i = endIdx + endTag.length;
          continue;
        }
      }
      if (s.startsWith("\\frac", i)) {
        const [num, n1] = extractBraced(s, i + 5);
        const [den, n2] = extractBraced(s, n1);
        out += `<mfrac><mrow>${latexToMathMLInline(num)}</mrow><mrow>${latexToMathMLInline(den)}</mrow></mfrac>`;
        i = n2;
      } else if (s.startsWith("\\sqrt", i)) {
        const [inner, n1] = extractBraced(s, i + 5);
        out += `<msqrt><mrow>${latexToMathMLInline(inner)}</mrow></msqrt>`;
        i = n1;
      } else if (s.startsWith("\\bar", i)) {
        const [inner, n1] = extractBraced(s, i + 4);
        out += `<mover><mrow>${latexToMathMLInline(inner)}</mrow><mo stretchy="true">¯</mo></mover>`;
        i = n1;
      } else if (s.startsWith("\\int", i)) {
        out += `<mo>∫</mo>`; i += 4;
      } else if (s.startsWith("\\sum", i)) {
        out += `<mo>∑</mo>`; i += 4;
      } else if (s[i] === "^" || s[i] === "_") {
        const tag = s[i] === "^" ? "msup" : "msub";
        const [sub, n1] = extractBraced(s, i + 1);
        const prevMatch = out.match(/(<[^>]+>[^<]*<\/[^>]+>)$/);
        if (prevMatch) {
          const base = prevMatch[1];
          out = out.slice(0, -base.length) + `<${tag}>${base}<mrow>${latexToMathMLInline(sub)}</mrow></${tag}>`;
        } else {
          out += `<${tag}><mrow></mrow><mrow>${latexToMathMLInline(sub)}</mrow></${tag}>`;
        }
        i = n1;
      } else if (s[i] === "{") {
        const [inner, n1] = extractBraced(s, i);
        out += `<mrow>${latexToMathMLInline(inner)}</mrow>`;
        i = n1;
      } else if (/[0-9.]/.test(s[i])) {
        let num = "";
        while (i < s.length && /[0-9.]/.test(s[i])) num += s[i++];
        out += `<mn>${num}</mn>`;
      } else if (/[+\-*/=<>|(),\[\]$±×·≤≥≠≈~∩∪]/.test(s[i])) {
        const ch = s[i++];
        out += `<mo>${ch === "<" ? "&lt;" : ch === ">" ? "&gt;" : ch}</mo>`;
      } else if (/[a-zA-Zπθλμσ]/.test(s[i])) {
        let word = "";
        while (i < s.length && /[a-zA-Z]/.test(s[i])) word += s[i++];
        if (!word) word = s[i++];
        if (["sin", "cos", "tan", "ln", "log", "Var", "sec", "cosec"].includes(word)) {
          out += `<mi mathvariant="normal">${word}</mi>`;
        } else if (word.length > 1) {
          out += word.split("").map(ch => `<mi>${ch}</mi>`).join("");
        } else {
          out += `<mi>${word}</mi>`;
        }
      } else {
        i++;
      }
    }
    return out;
  }

  const DISPLAY_MATH_RE = /\$\$([\s\S]+?)\$\$/g;
  const INLINE_MATH_RE = /(?<!\\)\$(?!\$)((?:\\[\s\S]|[^\\$])+?)\$/g;

  function renderTex(tex, displayMode) {
    if (window.katex) {
      try {
        return window.katex.renderToString(tex, { displayMode, throwOnError: false });
      } catch (_) {}
    }
    const mml = latexToMathML(tex);
    return displayMode ? `<div style="text-align:center;margin:8px 0;">${mml}</div>` : mml;
  }

  function hasMathDelimiters(str) {
    return /\$\$[\s\S]+?\$\$/.test(str) || /(?<!\\)\$(?!\$)(?:\\[\s\S]|[^\\$])+?\$/.test(str);
  }

  function renderMathText(htmlStr) {
    return htmlStr
      .replace(DISPLAY_MATH_RE, (_, tex) => renderTex(tex, true))
      .replace(INLINE_MATH_RE, (_, tex) => renderTex(tex, false));
  }

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function renderSafeUserMath(text) {
    const tokens = [];
    const stash = (html) => {
      const idx = tokens.length;
      tokens.push(html);
      return `\u0000MATH${idx}\u0000`;
    };
    let out = String(text || "")
      .replace(DISPLAY_MATH_RE, (_, tex) => stash(renderTex(tex, true)))
      .replace(INLINE_MATH_RE, (_, tex) => stash(renderTex(tex, false)));
    out = escapeHtml(out);
    return out.replace(/\u0000MATH(\d+)\u0000/g, (_, i) => tokens[Number(i)]);
  }

  function attachDollarAutoPair(ta, onUpdate) {
    ta.addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const val = ta.value;
      if (e.key === "$") {
        e.preventDefault();
        if (start !== end) {
          const selected = val.slice(start, end);
          ta.value = val.slice(0, start) + "$" + selected + "$" + val.slice(end);
          ta.selectionStart = start + 1;
          ta.selectionEnd = end + 1;
        } else if (val[start] === "$") {
          ta.selectionStart = ta.selectionEnd = start + 1;
        } else {
          ta.value = val.slice(0, start) + "$$" + val.slice(end);
          ta.selectionStart = ta.selectionEnd = start + 1;
        }
        if (onUpdate) onUpdate(ta.value);
      } else if (e.key === "Backspace" && start === end && start > 0 && val[start - 1] === "$" && val[start] === "$") {
        e.preventDefault();
        ta.value = val.slice(0, start - 1) + val.slice(start + 1);
        ta.selectionStart = ta.selectionEnd = start - 1;
        if (onUpdate) onUpdate(ta.value);
      }
    });
  }

  function renderDiagramBox(svg, imgPath) {
    if (!svg && !imgPath) return "";
    if (imgPath) {
      return `<div class="diagram-box"><img src="${imgPath}" alt="Question diagram" onerror="this.parentElement.innerHTML='<small style=\\'color:var(--muted)\\'>Missing image: ${imgPath}</small>'" /></div>`;
    }
    return `<div class="diagram-box">${svg}</div>`;
  }

  // -------------------- 4. DESMOS-STYLE WYSIWYG MATH FIELD --------------------
  function createMathField(container, { placeholder = "", initialAst = null, disabled = false, onChange, onEnter }) {
    const root = initialAst ? JSON.parse(JSON.stringify(initialAst)) : [];
    let cursor = { slot: root, index: root.length };
    let isFocused = false;

    const wrap = document.createElement("div");
    wrap.className = "math-field-wrap" + (disabled ? " disabled" : "");

    const hiddenInput = document.createElement("input");
    hiddenInput.type = "text";
    hiddenInput.className = "mf-hidden-input";
    hiddenInput.setAttribute("autocapitalize", "off");
    hiddenInput.setAttribute("autocorrect", "off");
    hiddenInput.setAttribute("spellcheck", "false");
    hiddenInput.setAttribute("autocomplete", "off");
    hiddenInput.disabled = disabled;
    hiddenInput.value = " ";

    const renderEl = document.createElement("div");
    renderEl.className = "mf-render";

    wrap.append(hiddenInput, renderEl);
    container.appendChild(wrap);

    function findSlotLocation(searchSlot, targetSlot) {
      for (let i = 0; i < searchSlot.length; i++) {
        const node = searchSlot[i];
        if (node.type === "frac") {
          if (node.num === targetSlot) return { parentSlot: searchSlot, node, nodeIdx: i, key: "num" };
          if (node.den === targetSlot) return { parentSlot: searchSlot, node, nodeIdx: i, key: "den" };
          const r1 = findSlotLocation(node.num, targetSlot);
          if (r1) return r1;
          const r2 = findSlotLocation(node.den, targetSlot);
          if (r2) return r2;
        } else if (node.type === "sqrt" || node.type === "sup") {
          if (node.body === targetSlot) return { parentSlot: searchSlot, node, nodeIdx: i, key: "body" };
          const r = findSlotLocation(node.body, targetSlot);
          if (r) return r;
        }
      }
      return null;
    }

    function checkAutoShortcuts() {
      const s = cursor.slot;
      let word = "";
      let start = cursor.index - 1;
      while (start >= 0 && s[start].type === "char" && /[a-zA-Z]/.test(s[start].ch)) {
        word = s[start].ch + word;
        start--;
      }
      if (word.endsWith("sqrt")) {
        s.splice(cursor.index - 4, 4);
        const sq = { type: "sqrt", body: [] };
        s.splice(cursor.index - 4, 0, sq);
        cursor = { slot: sq.body, index: 0 };
      } else if (word.endsWith("pm")) {
        s.splice(cursor.index - 2, 2, { type: "char", ch: "±" });
        cursor.index -= 1;
      } else if (word.endsWith("pi")) {
        s.splice(cursor.index - 2, 2, { type: "char", ch: "π" });
        cursor.index -= 1;
      } else if (word.endsWith("theta")) {
        s.splice(cursor.index - 5, 5, { type: "char", ch: "θ" });
        cursor.index -= 4;
      }
    }

    function insertChar(ch) {
      if (disabled) return;
      if (ch === "/") { insertFraction(); return; }
      if (ch === "^") { insertSuperscript(); return; }
      cursor.slot.splice(cursor.index, 0, { type: "char", ch });
      cursor.index++;
      checkAutoShortcuts();
      notify();
    }

    function insertFraction() {
      if (disabled) return;
      const s = cursor.slot;
      const stopChars = new Set(["+", "-", "±", ",", "=", "(", "["]);
      let start = cursor.index - 1;
      let depth = 0;
      while (start >= 0) {
        const node = s[start];
        if (node.type === "char") {
          if (node.ch === ")" || node.ch === "]") {
            depth++;
          } else if (node.ch === "(" || node.ch === "[") {
            if (depth === 0) break;
            depth--;
          } else if (depth === 0 && stopChars.has(node.ch)) {
            break;
          }
        }
        start--;
      }
      start++;
      const numNodes = s.splice(start, cursor.index - start);
      const frac = { type: "frac", num: numNodes, den: [] };
      s.splice(start, 0, frac);
      cursor = numNodes.length > 0 ? { slot: frac.den, index: 0 } : { slot: frac.num, index: 0 };
      notify();
    }

    function insertSqrt() {
      if (disabled) return;
      const sq = { type: "sqrt", body: [] };
      cursor.slot.splice(cursor.index, 0, sq);
      cursor = { slot: sq.body, index: 0 };
      notify();
    }

    function insertSuperscript() {
      if (disabled) return;
      const sup = { type: "sup", body: [] };
      cursor.slot.splice(cursor.index, 0, sup);
      cursor = { slot: sup.body, index: 0 };
      notify();
    }

    function insertText(str) {
      if (disabled) return;
      for (const ch of str) insertChar(ch);
    }

    function insertInverseTrig(fnName) {
      if (disabled) return;
      for (const ch of fnName) {
        cursor.slot.splice(cursor.index, 0, { type: "char", ch });
        cursor.index++;
      }
      const sup = { type: "sup", body: [{ type: "char", ch: "-" }, { type: "char", ch: "1" }] };
      cursor.slot.splice(cursor.index, 0, sup);
      cursor.index++;
      cursor.slot.splice(cursor.index, 0, { type: "char", ch: "(" });
      cursor.index++;
      notify();
    }

    function handleBackspace() {
      if (disabled) return;
      const s = cursor.slot;
      if (cursor.index > 0) {
        const prev = s[cursor.index - 1];
        if (prev.type === "char") {
          s.splice(cursor.index - 1, 1);
          cursor.index--;
        } else if (prev.type === "frac") {
          cursor = { slot: prev.den, index: prev.den.length };
        } else if (prev.type === "sqrt" || prev.type === "sup") {
          cursor = { slot: prev.body, index: prev.body.length };
        }
        notify();
        return;
      }
      const loc = findSlotLocation(root, s);
      if (!loc) return;
      if (loc.node.type === "frac") {
        if (loc.key === "den") {
          const combined = [...loc.node.num, ...loc.node.den];
          const newIdx = loc.nodeIdx + loc.node.num.length;
          loc.parentSlot.splice(loc.nodeIdx, 1, ...combined);
          cursor = { slot: loc.parentSlot, index: newIdx };
        } else {
          const combined = [...loc.node.num, ...loc.node.den];
          loc.parentSlot.splice(loc.nodeIdx, 1, ...combined);
          cursor = { slot: loc.parentSlot, index: loc.nodeIdx };
        }
      } else {
        const inner = loc.node.body;
        loc.parentSlot.splice(loc.nodeIdx, 1, ...inner);
        cursor = { slot: loc.parentSlot, index: loc.nodeIdx };
      }
      notify();
    }

    function moveLeft() {
      if (cursor.index > 0) {
        const prev = cursor.slot[cursor.index - 1];
        if (prev.type === "frac") cursor = { slot: prev.den, index: prev.den.length };
        else if (prev.type === "sqrt" || prev.type === "sup") cursor = { slot: prev.body, index: prev.body.length };
        else cursor.index--;
      } else {
        const loc = findSlotLocation(root, cursor.slot);
        if (loc) {
          if (loc.node.type === "frac" && loc.key === "den") cursor = { slot: loc.node.num, index: loc.node.num.length };
          else cursor = { slot: loc.parentSlot, index: loc.nodeIdx };
        }
      }
      render();
    }

    function moveRight() {
      if (cursor.index < cursor.slot.length) {
        const next = cursor.slot[cursor.index];
        if (next.type === "frac") cursor = { slot: next.num, index: 0 };
        else if (next.type === "sqrt" || next.type === "sup") cursor = { slot: next.body, index: 0 };
        else cursor.index++;
      } else {
        const loc = findSlotLocation(root, cursor.slot);
        if (loc) {
          if (loc.node.type === "frac" && loc.key === "num") cursor = { slot: loc.node.den, index: 0 };
          else cursor = { slot: loc.parentSlot, index: loc.nodeIdx + 1 };
        }
      }
      render();
    }

    function moveUp() {
      const loc = findSlotLocation(root, cursor.slot);
      if (loc && loc.node.type === "frac" && loc.key === "den") {
        cursor = { slot: loc.node.num, index: Math.min(cursor.index, loc.node.num.length) };
        render();
      }
    }

    function moveDown() {
      const loc = findSlotLocation(root, cursor.slot);
      if (loc && loc.node.type === "frac" && loc.key === "num") {
        cursor = { slot: loc.node.den, index: Math.min(cursor.index, loc.node.den.length) };
        render();
      } else if (loc && loc.node.type === "sup") {
        cursor = { slot: loc.parentSlot, index: loc.nodeIdx + 1 };
        render();
      }
    }

    function exitCurrentSlot() {
      const loc = findSlotLocation(root, cursor.slot);
      if (loc) {
        if (loc.node.type === "frac" && loc.key === "num") cursor = { slot: loc.node.den, index: 0 };
        else cursor = { slot: loc.parentSlot, index: loc.nodeIdx + 1 };
        render();
        return true;
      }
      return false;
    }

    function toLatexString(slot = root) {
      let out = "";
      let i = 0;
      const fnWords = new Set(["arcsin", "arccos", "arctan", "asin", "acos", "atan", "sin", "cos", "tan", "ln", "log", "exp", "sec", "csc", "cot", "cosec", "arg", "Re", "Im"]);
      while (i < slot.length) {
        const node = slot[i];
        if (node.type === "char") {
          if (/^[a-zA-Z]$/.test(node.ch)) {
            let j = i;
            let word = "";
            while (j < slot.length && slot[j].type === "char" && /^[a-zA-Z]$/.test(slot[j].ch)) {
              word += slot[j].ch;
              j++;
            }
            if (fnWords.has(word)) {
              if (word === "asin") out += "\\arcsin ";
              else if (word === "acos") out += "\\arccos ";
              else if (word === "atan") out += "\\arctan ";
              else if (word === "cosec" || word === "Re" || word === "Im") out += `\\operatorname{${word}} `;
              else out += `\\${word} `;
            } else {
              out += word;
            }
            i = j;
            continue;
          }
          if (node.ch === "±") out += "\\pm ";
          else if (node.ch === "π") out += "\\pi ";
          else if (node.ch === "θ") out += "\\theta ";
          else if (node.ch === "−") out += "-";
          else if (node.ch === "·" || node.ch === "*") out += "\\cdot ";
          else if (node.ch === "{" || node.ch === "}" || node.ch === "%" || node.ch === "#") out += "\\" + node.ch;
          else out += node.ch;
        } else if (node.type === "frac") {
          out += `\\dfrac{${toLatexString(node.num) || "\\square"}}{${toLatexString(node.den) || "\\square"}}`;
        } else if (node.type === "sqrt") {
          out += `\\sqrt{${toLatexString(node.body) || "\\square"}}`;
        } else if (node.type === "sup") {
          out += `^{${toLatexString(node.body) || "\\square"}}`;
        }
        i++;
      }
      return out;
    }

    function toEvalString(slot = root) {
      return slot.map(node => {
        if (node.type === "char") {
          if (node.ch === "±") return "+-";
          if (node.ch === "π") return "pi";
          if (node.ch === "θ") return "theta";
          if (node.ch === "−") return "-";
          if (node.ch === "·") return "*";
          return node.ch;
        }
        if (node.type === "frac") return `((${toEvalString(node.num)})/(${toEvalString(node.den)}))`;
        if (node.type === "sqrt") return `sqrt(${toEvalString(node.body)})`;
        if (node.type === "sup") return `^(${toEvalString(node.body)})`;
        return "";
      }).join("");
    }

    function renderSlot(slot, isChildEmptyBox = false) {
      const span = document.createElement("span");
      span.className = "mf-slot" + (isChildEmptyBox && slot.length === 0 ? " mf-empty-box" : "");
      span.onclick = (e) => {
        if (disabled) return;
        e.stopPropagation();
        cursor = { slot, index: slot.length };
        focus();
      };

      const addCaretIf = (idx) => {
        if (isFocused && !disabled && cursor.slot === slot && cursor.index === idx) {
          const c = document.createElement("span");
          c.className = "mf-caret";
          span.appendChild(c);
        }
      };

      addCaretIf(0);

      const fnWords = new Set(["arcsin", "arccos", "arctan", "asin", "acos", "atan", "sin", "cos", "tan", "ln", "log", "exp", "sec", "csc", "cot", "cosec", "arg", "Re", "Im"]);
      const fnIndices = new Set();
      let runStart = -1;
      for (let i = 0; i <= slot.length; i++) {
        const isLetter = i < slot.length && slot[i].type === "char" && /^[a-zA-Z]$/.test(slot[i].ch);
        if (isLetter && runStart === -1) runStart = i;
        else if (!isLetter && runStart !== -1) {
          const word = slot.slice(runStart, i).map(n => n.ch).join("");
          if (fnWords.has(word)) {
            for (let k = runStart; k < i; k++) fnIndices.add(k);
          }
          runStart = -1;
        }
      }

      slot.forEach((node, idx) => {
        if (node.type === "char") {
          const chEl = document.createElement("span");
          const isComma = node.ch === ",";
          const isOp = ["+", "-", "±", "="].includes(node.ch);
          const isVar = /^[a-zA-Zθ]$/.test(node.ch) && !fnIndices.has(idx);
          chEl.className = "mf-char" + (isComma ? " mf-comma" : isOp ? " mf-op" : "") + (isVar ? " mf-var" : "");
          chEl.textContent = node.ch === "-" ? "−" : node.ch === "*" ? "·" : node.ch;
          chEl.onclick = (e) => {
            if (disabled) return;
            e.stopPropagation();
            const rect = chEl.getBoundingClientRect();
            cursor = { slot, index: (e.clientX - rect.left < rect.width / 2) ? idx : idx + 1 };
            focus();
          };
          span.appendChild(chEl);
        } else if (node.type === "frac") {
          const f = document.createElement("span");
          f.className = "mf-frac";
          const num = document.createElement("span");
          num.className = "mf-frac-num";
          num.appendChild(renderSlot(node.num, true));
          const den = document.createElement("span");
          den.className = "mf-frac-den";
          den.appendChild(renderSlot(node.den, true));
          f.append(num, den);
          span.appendChild(f);
        } else if (node.type === "sqrt") {
          const sq = document.createElement("span");
          sq.className = "mf-sqrt";
          sq.innerHTML = `<svg class="mf-sqrt-svg" viewBox="0 0 12 22" preserveAspectRatio="none" aria-hidden="true"><path d="M0.5 13 L3.2 11.2 L6.2 20.5 L11.5 0.6 L12 0.6" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`;
          const body = document.createElement("span");
          body.className = "mf-sqrt-body";
          body.appendChild(renderSlot(node.body, true));
          sq.appendChild(body);
          span.appendChild(sq);
        } else if (node.type === "sup") {
          const sup = document.createElement("span");
          sup.className = "mf-sup";
          sup.appendChild(renderSlot(node.body, true));
          span.appendChild(sup);
        }
        addCaretIf(idx + 1);
      });

      return span;
    }

    function render() {
      renderEl.innerHTML = "";
      if (root.length === 0 && !isFocused && placeholder) {
        const ph = document.createElement("span");
        ph.className = "mf-placeholder";
        ph.textContent = placeholder;
        renderEl.appendChild(ph);
      } else if (!isFocused && root.length > 0 && window.katex) {
        const kSpan = document.createElement("span");
        kSpan.className = "mf-katex-static";
        try {
          kSpan.innerHTML = window.katex.renderToString(toLatexString(root), { displayMode: false, throwOnError: false });
          renderEl.appendChild(kSpan);
        } catch (_) {
          renderEl.appendChild(renderSlot(root, false));
        }
      } else {
        renderEl.appendChild(renderSlot(root, false));
      }
    }

    function notify() {
      render();
      if (onChange) onChange(root, toEvalString());
    }

    function focus() {
      if (disabled) return;
      activeMathField = api;
      hiddenInput.focus({ preventScroll: true });
      isFocused = true;
      wrap.classList.add("focused");
      render();
    }

    wrap.addEventListener("click", (e) => {
      if (disabled) return;
      if (!isFocused || e.target === wrap || e.target === renderEl) cursor = { slot: root, index: root.length };
      focus();
    });

    hiddenInput.addEventListener("focus", () => {
      isFocused = true;
      activeMathField = api;
      wrap.classList.add("focused");
      render();
    });

    hiddenInput.addEventListener("blur", () => {
      isFocused = false;
      wrap.classList.remove("focused");
      render();
    });

    hiddenInput.addEventListener("keydown", (e) => {
      if (disabled) return;
      if (e.key === "ArrowLeft") { e.preventDefault(); moveLeft(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); moveRight(); }
      else if (e.key === "ArrowUp") { e.preventDefault(); moveUp(); }
      else if (e.key === "ArrowDown") { e.preventDefault(); moveDown(); }
      else if (e.key === "Backspace") { e.preventDefault(); handleBackspace(); }
      else if (e.key === "Delete") {
        e.preventDefault();
        if (cursor.index < cursor.slot.length) {
          const next = cursor.slot[cursor.index];
          if (next.type === "char") {
            cursor.slot.splice(cursor.index, 1);
            notify();
          } else if (next.type === "frac") {
            cursor = { slot: next.num, index: 0 };
            render();
          } else {
            cursor = { slot: next.body, index: 0 };
            render();
          }
        }
      }
      else if (e.key === "Tab") { if (exitCurrentSlot()) e.preventDefault(); }
      else if (e.key === "Enter") { e.preventDefault(); if (onEnter) onEnter(); }
    });

    hiddenInput.addEventListener("input", () => {
      const val = hiddenInput.value;
      if (val === "") handleBackspace();
      else if (val.length > 1) {
        const typed = val.startsWith(" ") ? val.slice(1) : val;
        for (const ch of typed) insertChar(ch);
      } else if (val !== " ") insertChar(val);
      hiddenInput.value = " ";
    });

    const api = {
      getEvalString: () => toEvalString(),
      getAst: () => root,
      insertText,
      insertInverseTrig,
      insertFraction,
      insertSqrt,
      insertSuperscript,
      handleBackspace,
      moveLeft,
      moveRight,
      focus
    };

    render();
    return api;
  }

  // -------------------- 5. OFFLINE MATH EVALUATOR (Exact, 3 s.f., & d.p.) --------------------
  function preprocessExpr(raw, forEval = false) {
    let s = (raw || "").trim().replace(/\+?\.{2,}/g, "").replace(/^\$/, "");
    s = s.replace(/\|([^|]+)\|/g, "(abs($1))");
    s = s
      .replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, "(($1)/($2))")
      .replace(/\\sqrt\{([^{}]+)\}/g, "sqrt($1)")
      .replace(/\\pi/g, "pi").replace(/π/g, "pi")
      .replace(/\\theta/g, "theta").replace(/θ/g, "theta")
      .replace(/\\ln/g, "ln").replace(/\\log/g, "log")
      .replace(/\\arcsin/g, "asin").replace(/\\arccos/g, "acos").replace(/\\arctan/g, "atan")
      .replace(/\\sin/g, "sin").replace(/\\cos/g, "cos").replace(/\\tan/g, "tan")
      .replace(/\\sec/g, "sec").replace(/\\csc/g, "csc").replace(/\\cot/g, "cot").replace(/\\exp/g, "exp")
      .replace(/\\operatorname\{cosec\}/g, "cosec")
      .replace(/\\left|\\right/g, "")
      .replace(/\\mathrm\{([a-zA-Z]+)\}/g, "$1")
      .replace(/−/g, "-")
      .replace(/[×·]/g, "*");

    const sciNums = [];
    s = s.replace(/(^|[^a-zA-Z.])((?:\d+\.?\d*|\.\d+)e[+-]?\d+)/gi, (_, pre, num) => {
      const idx = sciNums.length;
      sciNums.push(num);
      return `${pre}\u0003${idx}\u0004`;
    });

    s = s
      .replace(/arcsin/gi, "asin")
      .replace(/arccos/gi, "acos")
      .replace(/arctan/gi, "atan")
      .replace(/(?<!a)(sin|cos|tan)\s*\^\s*(?:\(\s*-1\s*\)|-1(?![\d.]))/gi, (_, fn) => "a" + fn.toLowerCase());

    const maskedFns = [];
    s = s.replace(/(cosec|asin|acos|atan|sqrt|sin|cos|tan|sec|csc|cot|exp|log|abs|ln)(?=\s*(?:\(|[\^a-zA-Z0-9.\u0003-]))/gi, (fn) => {
      const idx = maskedFns.length;
      maskedFns.push(fn.toLowerCase());
      return `\u0001${idx}\u0002`;
    });

    // Wrap bare numeric or single-letter function exponents before stripping spaces so "cos^2 3x" stays "cos^(2) 3x"
    s = s.replace(/(\u0001\d+\u0002)\s*\^\s*([+-]?(?:\d+\.?\d*|\.\d+)|[a-zA-Z](?=\s|\())/g, "$1^($2)");

    s = s.replace(/\s+/g, "");

    // Protect the closing ')' of function exponents fn^(...) from implicit multiplication with the following argument
    const out = s.split("");
    const fnExpDepths = [];
    let depth = 0;
    for (let i = 0; i < out.length; i++) {
      if (out[i] === "(") {
        if (i >= 2 && out[i - 1] === "^" && out[i - 2] === "\u0002") fnExpDepths.push(depth);
        depth++;
      } else if (out[i] === ")") {
        depth--;
        if (fnExpDepths.length && fnExpDepths[fnExpDepths.length - 1] === depth) {
          fnExpDepths.pop();
          out[i] = "\u0005";
        }
      }
    }
    s = out.join("");

    const imp = forEval ? "\u0006" : "*";
    s = s.replace(/(\d|\u0004)([a-zA-Z(\u0001\u0003])/g, `$1${imp}$2`);
    s = s.replace(/([a-zA-Z])(\u0001|\u0003|\()/g, `$1${imp}$2`);
    s = s.replace(/(\))(\d|[a-zA-Z(\u0001\u0003])/g, `$1${imp}$2`);
    s = s.replace(/(^|[^a-zA-Z\u0001\u0003\u0004])(pi|e|i)([a-zA-Z(\u0001\u0003])/g, `$1$2${imp}$3`);

    s = s.replace(/\u0005/g, ")");
    s = s.replace(/\u0003(\d+)\u0004/g, (_, idx) => sciNums[Number(idx)]);
    s = s.replace(/\u0001(\d+)\u0002/g, (_, idx) => forEval ? `\u0001${maskedFns[Number(idx)]}\u0002` : maskedFns[Number(idx)]);
    return s;
  }

  function evalComplex(exprStr, env = {}) {
    const s = preprocessExpr(exprStr, true);
    if (!s) throw new Error("Empty");
    let pos = 0;

    const C = (re, im = 0) => ({ re, im });
    const add = (a, b) => C(a.re + b.re, a.im + b.im);
    const sub = (a, b) => C(a.re - b.re, a.im - b.im);
    const mul = (a, b) => C(a.re * b.re - a.im * b.im, a.re * b.im + a.im * b.re);
    const div = (a, b) => {
      const d = b.re * b.re + b.im * b.im;
      if (d === 0) throw new Error("Div0");
      return C((a.re * b.re + a.im * b.im) / d, (a.im * b.re - a.re * b.im) / d);
    };
    const powC = (base, exp) => {
      if (Math.abs(base.im) < 1e-12 && Math.abs(exp.im) < 1e-12) {
        return C(Math.pow(base.re, exp.re), 0);
      }
      if (Math.abs(exp.im) < 1e-12 && Number.isInteger(exp.re) && exp.re >= 0) {
        let r = C(1, 0);
        for (let k = 0; k < exp.re; k++) r = mul(r, base);
        return r;
      }
      const r = Math.hypot(base.re, base.im);
      if (r === 0) {
        if (exp.re > 0) return C(0, 0);
        throw new Error("0^complex");
      }
      const theta = Math.atan2(base.im, base.re);
      const lnBase = C(Math.log(r), theta);
      const p = mul(exp, lnBase);
      const mag = Math.exp(p.re);
      return C(mag * Math.cos(p.im), mag * Math.sin(p.im));
    };
    const evalFn = (id, arg) => {
      if (id === "abs") return C(Math.hypot(arg.re, arg.im), 0);
      if (Math.abs(arg.im) > 1e-9) throw new Error("Complex fn");
      const x = arg.re;
      const fns = {
        sqrt: () => x >= 0 ? C(Math.sqrt(x)) : C(0, Math.sqrt(-x)),
        ln: () => C(Math.log(x)),
        log: () => C(Math.log10(x)),
        abs: () => C(Math.abs(x)),
        sin: () => C(Math.sin(x)),
        cos: () => C(Math.cos(x)),
        tan: () => C(Math.tan(x)),
        sec: () => C(1 / Math.cos(x)),
        csc: () => C(1 / Math.sin(x)),
        cosec: () => C(1 / Math.sin(x)),
        cot: () => C(1 / Math.tan(x)),
        exp: () => C(Math.exp(x)),
        asin: () => C(Math.asin(x)),
        acos: () => C(Math.acos(x)),
        atan: () => C(Math.atan(x))
      };
      if (!fns[id]) throw new Error("Unknown fn " + id);
      return fns[id]();
    };

    function parseExpr() {
      let left = parseTerm();
      while (pos < s.length && (s[pos] === "+" || s[pos] === "-")) {
        const op = s[pos++];
        const right = parseTerm();
        left = op === "+" ? add(left, right) : sub(left, right);
      }
      return left;
    }

    function parseTerm() {
      let left = parseUnary();
      while (pos < s.length && (s[pos] === "*" || s[pos] === "\u0006" || s[pos] === "/")) {
        const op = s[pos++];
        const right = parseUnary();
        left = (op === "*" || op === "\u0006") ? mul(left, right) : div(left, right);
      }
      return left;
    }

    function parseUnary() {
      if (s[pos] === "-") { pos++; return mul(C(-1), parseUnary()); }
      if (s[pos] === "+") { pos++; return parseUnary(); }
      return parsePow();
    }

    function parsePow() {
      let base = parsePrimary();
      if (pos < s.length && s[pos] === "^") {
        pos++;
        return powC(base, parseUnary());
      }
      return base;
    }

    function parseBareArg() {
      if (s[pos] === "-") { pos++; return mul(C(-1), parseBareArg()); }
      if (s[pos] === "\u0001") return parsePow();
      let val = parsePow();
      while (pos < s.length && s[pos] === "\u0006" && s[pos + 1] !== "\u0001" && s[pos + 1] !== "(") {
        pos++;
        val = mul(val, parsePow());
      }
      return val;
    }

    function parsePrimary() {
      if (s[pos] === "(") {
        pos++;
        const val = parseExpr();
        if (s[pos] !== ")") throw new Error("Unclosed");
        pos++;
        return val;
      }
      if (s[pos] === "\u0001") {
        pos++;
        let id = "";
        while (pos < s.length && s[pos] !== "\u0002") id += s[pos++];
        if (s[pos] !== "\u0002") throw new Error("Unclosed fn token");
        pos++;
        let fnExp = null;
        if (s[pos] === "^") {
          pos++;
          if (s[pos] === "(") {
            pos++;
            fnExp = parseExpr();
            if (s[pos] !== ")") throw new Error("Unclosed fn exp");
            pos++;
          } else {
            fnExp = parseUnary();
          }
        }
        let arg;
        if (s[pos] === "(") {
          pos++;
          arg = parseExpr();
          if (s[pos] !== ")") throw new Error("Unclosed fn");
          pos++;
        } else {
          arg = parseBareArg();
        }
        const val = evalFn(id, arg);
        return fnExp ? powC(val, fnExp) : val;
      }
      if (/[0-9.]/.test(s[pos])) {
        const m = s.slice(pos).match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
        if (!m || isNaN(Number(m[0]))) throw new Error("NaN");
        pos += m[0].length;
        return C(Number(m[0]), 0);
      }
      if (/[a-zA-Z]/.test(s[pos])) {
        let id = "";
        while (pos < s.length && /[a-zA-Z]/.test(s[pos])) id += s[pos++];
        if (id === "pi") return C(Math.PI, 0);
        if (id === "e") return C(Math.E, 0);
        if (id === "i") return C(0, 1);
        if (id in env) return C(env[id], 0);
        throw new Error("Unknown var " + id);
      }
      throw new Error("Unexpected " + s[pos]);
    }

    const res = parseExpr();
    if (pos < s.length) throw new Error("Trailing");
    return res;
  }

  function isNumericMatch(userVal, trueVal, exactRequired = false, dp = null) {
    const tolerance = exactRequired ? 1e-14 * Math.max(1, Math.abs(trueVal)) : 1e-8;
    if (Math.abs(userVal - trueVal) < tolerance) return { ok: true };
    if (!exactRequired && dp !== null && dp !== undefined) {
      const rounded = Number(trueVal.toFixed(dp));
      if (Math.abs(userVal - rounded) < 1e-8) return { ok: true };
      return { ok: false };
    }
    if (exactRequired) {
      const rel = Math.abs(userVal - trueVal) / (Math.abs(trueVal) || 1);
      if (rel < 0.01) return { ok: false, warn: true, msg: "Numerically close, but exact form is required (no rounded decimals)." };
      return { ok: false };
    }
    if (trueVal === 0) return { ok: Math.abs(userVal) < 1e-8 };
    const sf3 = Number(trueVal.toPrecision(3));
    if (Math.abs(userVal - sf3) < 1e-8) return { ok: true };
    if (Math.abs(userVal - trueVal) / Math.abs(trueVal) < 5e-4) return { ok: true };
    return { ok: false };
  }

  function gradeSingleInput(part, rawInput) {
    const trimmed = (rawInput || "").trim();
    if (!trimmed) return { ok: false, warn: true, msg: "Please enter an answer." };

    try {
      const toNum = (ans) => (typeof ans === "number" ? ans : evalComplex(String(ans)).re);
      const evalReal = (expr, env) => {
        const v = evalComplex(expr, env);
        if (Math.abs(v.im) > 1e-9 || !Number.isFinite(v.re)) return NaN;
        return v.re;
      };
      const matchScalar = (rawItem, uRe, rawAns, tRe, exactRequired, dp) => {
        const res = isNumericMatch(uRe, tRe, !!exactRequired, dp);
        const literal = rawItem.replace(/[()\s]/g, "");
        const isPlainDec = /^[+-]?(?:\d+\.\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(literal);
        if (res.ok && exactRequired && isPlainDec) {
          const fracDigits = ((literal.split(/[eE]/)[0]).split(".")[1] || "").length;
          const keyIsPlainDec = /^[+-]?(?:\d+\.\d*|\.\d+)$/.test(String(rawAns).trim());
          const exactTol = 1e-14 * Math.max(1, Math.abs(tRe));
          if (Math.abs(uRe - tRe) > exactTol || (!keyIsPlainDec && fracDigits >= 10)) {
            return { ok: false, warn: true, msg: "Exact form is required." };
          }
        }
        return res;
      };

      if (part.mode === "number") {
        const u = evalComplex(trimmed);
        if (Math.abs(u.im) > 1e-9) return { ok: false };
        const candidateList = part.answers || [part.answer];
        let bestHint = null;
        for (const ans of candidateList) {
          const tRe = toNum(ans);
          const res = matchScalar(trimmed, u.re, ans, tRe, part.exactRequired, part.dp);
          if (res.ok) return res;
          if (!bestHint && part.signHint && Math.abs(u.re + tRe) < 1e-5) {
            bestHint = { ok: false, warn: true, msg: "Magnitude is right, but check the sign of the rate of change." };
          } else if (!bestHint && res.msg) {
            bestHint = res;
          }
        }
        return bestHint || { ok: false };
      }

      if (part.mode === "number-list") {
        const items = trimmed.split(/,|;|\bor\b/i).map(x => x.trim()).filter(Boolean);
        if (items.length !== part.answer.length) return { ok: false };
        const parsed = items.map(it => evalComplex(it));
        if (parsed.some(u => Math.abs(u.im) > 1e-9)) return { ok: false };
        const userPairs = parsed.map((u, idx) => ({ raw: items[idx], val: u.re })).sort((a, b) => a.val - b.val);
        const truePairs = part.answer.map(rawAns => ({ raw: rawAns, val: toNum(rawAns) })).sort((a, b) => a.val - b.val);
        let warnMsg = null;
        for (let idx = 0; idx < userPairs.length; idx++) {
          const r = matchScalar(userPairs[idx].raw, userPairs[idx].val, truePairs[idx].raw, truePairs[idx].val, part.exactRequired, part.dp);
          if (!r.ok) {
            if (!warnMsg && r.msg) warnMsg = r.msg;
            return warnMsg ? { ok: false, warn: Boolean(r.warn), msg: warnMsg } : { ok: false };
          }
        }
        return { ok: true };
      }

      if (part.mode === "tuple") {
        const cleaned = trimmed.replace(/^[\(\[]|[\)\]]$/g, "");
        const items = cleaned.split(",").map(x => x.trim()).filter(Boolean);
        if (items.length !== part.answer.length) return { ok: false };
        const parsed = items.map(it => evalComplex(it));
        if (parsed.some(u => Math.abs(u.im) > 1e-9)) return { ok: false };
        const trueVals = part.answer.map(toNum);
        for (let idx = 0; idx < parsed.length; idx++) {
          const r = matchScalar(items[idx], parsed[idx].re, part.answer[idx], trueVals[idx], part.exactRequired, part.dp);
          if (!r.ok) return r.msg ? { ok: false, warn: Boolean(r.warn), msg: r.msg } : { ok: false };
        }
        return { ok: true };
      }

      if (part.mode === "complex-list") {
        const items = trimmed.split(/,|;|\band\b/i).map(x => x.trim()).filter(Boolean);
        if (items.length !== part.answer.length) return { ok: false };
        const uC = items.map(it => evalComplex(it));
        const tC = part.answer.map(it => evalComplex(it));
        const used = new Set();
        for (const u of uC) {
          const matchIdx = tC.findIndex((t, idx) => !used.has(idx) && Math.hypot(u.re - t.re, u.im - t.im) < 1e-7);
          if (matchIdx === -1) return { ok: false };
          used.add(matchIdx);
        }
        return { ok: true };
      }

      if (part.mode === "expr-list") {
        const items = trimmed.split(/,|;|\bor\b/i).map(x => x.trim()).filter(Boolean);
        if (items.length !== part.answer.length) return { ok: false };
        const varNames = Object.keys(part.vars);
        const count = part.vars[varNames[0]].length;
        for (let i = 0; i < count; i++) {
          const env = {};
          varNames.forEach(v => { env[v] = part.vars[v][i]; });
          const uVals = items.map(it => evalReal(it, env)).sort((a, b) => a - b);
          const tVals = part.answer.map(a => evalComplex(a, env).re).sort((a, b) => a - b);
          if (!uVals.every((v, idx) => Math.abs(v - tVals[idx]) < 1e-6)) return { ok: false };
        }
        return { ok: true };
      }

      if (part.mode === "expr") {
        const varNames = Object.keys(part.vars);
        const count = part.vars[varNames[0]].length;
        for (let i = 0; i < count; i++) {
          const env = {};
          varNames.forEach(v => { env[v] = part.vars[v][i]; });
          const u = evalReal(trimmed, env);
          const t = evalComplex(part.answer, env).re;
          const res = isNumericMatch(u, t, !!part.exactRequired);
          if (!res.ok) return res;
        }
        return { ok: true };
      }

      if (part.mode === "expr-pm") {
        let branches = [];
        if (trimmed.includes("+-") || trimmed.includes("\\pm") || trimmed.includes("±")) {
          const norm = trimmed.replace(/\\pm|±/g, "+-");
          branches = [norm.replace("+-", "+"), norm.replace("+-", "-")];
        } else {
          branches = trimmed.split(/,|;|\bor\b/i).map(x => x.trim()).filter(Boolean);
        }
        if (branches.length !== 2) return { ok: false, msg: "Give both roots (e.g. using ±)." };
        for (const cVal of part.vars.c) {
          const tPos = evalComplex(part.answer, { c: cVal }).re;
          const tSet = [tPos, -tPos].sort((a, b) => a - b);
          const uSet = branches.map(b => evalReal(b, { c: cVal })).sort((a, b) => a - b);
          if (!(Math.abs(uSet[0] - tSet[0]) <= 1e-6 && Math.abs(uSet[1] - tSet[1]) <= 1e-6)) {
            return { ok: false };
          }
        }
        return { ok: true };
      }

      if (part.mode === "antiderivative") {
        const [x1, x2, x3] = part.domainPoints;
        const u1 = evalReal(trimmed, { x: x1, c: 0, C: 0, k: 0 });
        const u2 = evalReal(trimmed, { x: x2, c: 0, C: 0, k: 0 });
        const u3 = evalReal(trimmed, { x: x3, c: 0, C: 0, k: 0 });
        const t1 = evalComplex(part.answer, { x: x1 }).re;
        const t2 = evalComplex(part.answer, { x: x2 }).re;
        const t3 = evalComplex(part.answer, { x: x3 }).re;
        const okDiff = Math.abs((u2 - u1) - (t2 - t1)) < 1e-6 && Math.abs((u3 - u1) - (t3 - t1)) < 1e-6;
        if (!okDiff) return { ok: false };
        const u1C = evalReal(trimmed, { x: x1, c: 1, C: 1, k: 1 });
        const u2C = evalReal(trimmed, { x: x2, c: 1, C: 1, k: 1 });
        const u3C = evalReal(trimmed, { x: x3, c: 1, C: 1, k: 1 });
        const dc = u1C - u1;
        const hasConstant = Math.abs(dc) > 1e-6 && Math.abs((u2C - u2) - dc) < 1e-6 && Math.abs((u3C - u3) - dc) < 1e-6;
        if (!hasConstant) {
          return { ok: false, warn: true, msg: "Your antiderivative matches, but don't forget the arbitrary constant (+ c)." };
        }
        return { ok: true };
      }
    } catch (_) {
      return { ok: false, warn: true, msg: "Could not parse expression. Check brackets or use the keypad." };
    }
    return { ok: false };
  }

  // -------------------- 6. STREAK & META BAR --------------------
  function getQuestionStatus(q, rec) {
    if (!q || !rec || !rec.parts) return "untouched";
    const entries = q.parts.map((_, i) => rec.parts[i]);
    const anyTouched = entries.some(e => e && (e.status === "ok" || e.status === "bad" || e.attempts > 0 || e.revealed));
    if (!anyTouched) return "untouched";
    const allResolved = entries.every(e => e && (e.status === "ok" || e.status === "bad"));
    if (!allResolved) return "partial";
    return entries.every(e => e.status === "ok") ? "ok" : "bad";
  }

  function getCalendarStatus(q, rec) {
    const st = getQuestionStatus(q, rec);
    if (st === "ok" || st === "bad") return { cls: "done", label: "Done" };
    if (st === "partial") return { cls: "partial", label: "Partially Complete" };
    return { cls: "incomplete", label: "Incomplete" };
  }

  function computeStreak() {
    let streak = 0;
    const todayKey = getStudyDayKey();
    const check = new Date(getSGTNow().getTime() - 6 * 3600000);
    for (let i = 0; i < 365; i++) {
      const y = check.getUTCFullYear();
      const m = String(check.getUTCMonth() + 1).padStart(2, "0");
      const d = String(check.getUTCDate()).padStart(2, "0");
      const key = `${y}-${m}-${d}`;
      if (key < LAUNCH_DAY_KEY) break;
      const rec = state.days[key];
      const pSt = rec?.pure ? getQuestionStatus(window.H2_QUESTIONS.find(q => q.id === rec.pure.questionId), rec.pure) : "untouched";
      const sSt = rec?.stats ? getQuestionStatus(window.H2_QUESTIONS.find(q => q.id === rec.stats.questionId), rec.stats) : "untouched";
      const pureDone = pSt === "ok" || pSt === "bad";
      const statsDone = sSt === "ok" || sSt === "bad";

      if (pureDone || statsDone) streak++;
      else if (key !== todayKey) break;
      check.setUTCDate(check.getUTCDate() - 1);
    }
    return streak;
  }

  function getQuestionNoteData(qId) {
    const raw = state.notes?.[qId];
    if (!raw) {
      return { flaggedParts: [], flaggedAt: null, entries: [{ id: "1", kind: "mistake", part: "", tags: [], text: "", updatedAt: null }] };
    }
    const flaggedParts = Array.isArray(raw.flaggedParts) ? raw.flaggedParts : [];
    const flaggedAt = raw.flaggedAt || null;
    if (Array.isArray(raw.entries)) {
      return {
        flaggedParts,
        flaggedAt,
        flagEdits: raw.flagEdits,
        deletedEntries: raw.deletedEntries,
        entries: raw.entries.length
          ? raw.entries.map(e => ({ id: e.id || "1", kind: e.kind === "note" ? "note" : "mistake", part: e.part || "", tags: Array.isArray(e.tags) ? e.tags : [], text: e.text || "", updatedAt: e.updatedAt || null }))
          : [{ id: "1", kind: "mistake", part: "", tags: [], text: "", updatedAt: null }]
      };
    }
    return {
      flaggedParts,
      flaggedAt,
      entries: [{ id: "1", kind: "mistake", part: "", tags: Array.isArray(raw.tags) ? raw.tags : [], text: raw.text || "", updatedAt: raw.updatedAt || null }]
    };
  }

  function getNonEmptyEntries(noteData) {
    return (noteData.entries || []).filter(e => (e.text && e.text.trim()) || (e.kind !== "note" && e.tags && e.tags.length));
  }

  function updateMetaBar() {
    const today = getStudyDayKey();
    let done = 0;
    if (today >= LAUNCH_DAY_KEY) {
      const rec = state.days[today] || {};
      ["pure", "stats"].forEach(cat => {
        if (rec[cat]?.questionId) {
          const q = window.H2_QUESTIONS.find(x => x.id === rec[cat].questionId);
          const st = q ? getQuestionStatus(q, rec[cat]) : "untouched";
          if (st === "ok" || st === "bad") done++;
        }
      });
    }
    document.getElementById("today-progress").textContent = `${done}/2`;
    document.getElementById("streak-count").textContent = computeStreak();
  }

  // -------------------- 7. RENDER QUESTION VIEW --------------------
  function renderPartCard(pCard, part, idx, record, isRandom, qMeta = null) {
    if (!record.parts || typeof record.parts !== "object") record.parts = {};
    if (!record.parts[idx]) {
      record.parts[idx] = { attempts: 0, status: "open", userInputs: [], asts: [], feedback: null, revealed: false };
    }
    const pState = record.parts[idx];
    if (!pState.asts) pState.asts = [];

    const isFocusMode = !!(record.focusFlaggedParts && record.focusFlaggedParts.length);
    const isDimmedContext = isFocusMode && !record.focusFlaggedParts.includes(part.label);
    const isFocusedTarget = isFocusMode && record.focusFlaggedParts.includes(part.label);

    pCard.className = "part-card" +
      (isDimmedContext ? " part-dimmed" : "") +
      (isFocusedTarget ? " part-focus-target" : "") +
      (pState.status === "ok" ? " solved-ok" : pState.status === "bad" ? " solved-bad" : "");

    const statusText = isDimmedContext
      ? "Reference Answer"
      : part.type === "auto"
        ? `Attempts: ${pState.attempts}/5`
        : (pState.status === "ok" ? "Marked Correct" : pState.status === "bad" ? "Missed" : "Self-Grade");

    const qId = record.questionId;
    const isPinned = !!(qId && pinnedPartsByQuestion[qId]?.has(idx));
    const isFlagged = !!(qId && getQuestionNoteData(qId).flaggedParts.includes(part.label));

    pCard.innerHTML = `
      <div class="part-top">
        <span class="part-label">Part ${part.label} <small style="font-weight:400;color:var(--muted);">[${part.marks}m]</small></span>
        <span class="part-top-right">
          <span class="part-actions">
            <button type="button" class="part-flag-btn ${isFlagged ? "flagged" : ""}" aria-pressed="${isFlagged ? "true" : "false"}" aria-label="Flag part ${part.label} for Study Log" title="Flag part ${part.label} for Study Log">${flagIconSvg(isFlagged)}</button>
            <button type="button" class="part-pin-dot ${isPinned ? "pinned" : ""}" aria-pressed="${isPinned ? "true" : "false"}" aria-label="Pin part ${part.label} to Whiteboard" title="Pin part ${part.label} to Whiteboard"></button>
          </span>
          <span>${statusText}</span>
        </span>
      </div>
      <div class="part-prompt">${renderMathText(part.prompt)}</div>
      <div class="part-interaction"></div>
    `;

    const pinBtn = pCard.querySelector(".part-pin-dot");
    if (pinBtn && qId) {
      pinBtn.onclick = () => {
        if (!pinnedPartsByQuestion[qId]) pinnedPartsByQuestion[qId] = new Set();
        const set = pinnedPartsByQuestion[qId];
        if (set.has(idx)) set.delete(idx);
        else set.add(idx);
        const nowPinned = set.has(idx);
        pinBtn.classList.toggle("pinned", nowPinned);
        pinBtn.setAttribute("aria-pressed", nowPinned ? "true" : "false");
        updateWhiteboardCounter(qId);
        syncOpenDrawers();
      };
    }

    const partFlagBtn = pCard.querySelector(".part-flag-btn");
    if (partFlagBtn && qId) {
      partFlagBtn.onclick = () => {
        const noteData = getQuestionNoteData(qId);
        (noteData.flagEdits ??= {})[part.label] = Date.now();
        const list = noteData.flaggedParts;
        const pos = list.indexOf(part.label);
        if (pos >= 0) {
          list.splice(pos, 1);
          if (!list.length) noteData.flaggedAt = null;
        } else {
          list.push(part.label);
          noteData.flaggedAt = Date.now();
        }
        state.notes[qId] = noteData;
        saveState();
        const nowFlagged = list.includes(part.label);
        partFlagBtn.classList.toggle("flagged", nowFlagged);
        partFlagBtn.setAttribute("aria-pressed", nowFlagged ? "true" : "false");
        partFlagBtn.innerHTML = flagIconSvg(nowFlagged);
        if (nowFlagged) trackEvent({ type: "event", name: "part_flag" });
      };
    }

    const zone = pCard.querySelector(".part-interaction");

    if (isDimmedContext) {
      const diagHtml = renderDiagramBox(part.solutionSvg, part.solutionImg);
      zone.innerHTML = `<div class="solution-box">${diagHtml}${renderMathText(part.solution || "")}</div>`;
      return;
    }

    if (part.type === "self") {
      const btn = document.createElement("button");
      zone.appendChild(btn);
      const panel = disclosure(btn);
      btn.onclick = () => {
        if (!pState.revealed) {
          pState.revealed = true;
          if (!isRandom) saveState();
          else syncBookmarkProgress(record.questionId, record);
          if (qMeta) trackQuestionProgress(qMeta.q, record, qMeta.mode, "reveal");
        }
        showWorkedSolution(btn.getAttribute("aria-expanded") !== "true");
      };
      showWorkedSolution(!!pState.revealed);
      function showWorkedSolution(open) {
        panel.setOpen(open);
        btn.className = open ? "btn btn-ghost" : "btn btn-primary";
        btn.textContent = open ? "Hide Worked Solution" : pState.revealed ? "Show Worked Solution" : "Reveal Worked Solution";
        if (!open || panel.content.firstChild) return;
        const diagHtml = renderDiagramBox(part.solutionSvg, part.solutionImg);
        panel.content.innerHTML = `<div class="solution-box">${diagHtml}${renderMathText(part.solution)}</div>`;
        const row = document.createElement("div");
        row.className = "controls-row";
        row.innerHTML = `
          <button class="btn ${pState.status === "ok" ? "btn-ok" : ""}" data-grade="ok">I got it right</button>
          <button class="btn ${pState.status === "bad" ? "btn-bad" : ""}" data-grade="bad">I missed this</button>
        `;
        row.querySelectorAll("button").forEach(b => {
          b.onclick = () => {
            const prevQStatus = qMeta ? getQuestionStatus(qMeta.q, record) : null;
            pState.status = b.dataset.grade;
            if (!isRandom) saveState();
            else syncBookmarkProgress(record.questionId, record);
            if (qMeta) trackQuestionProgress(qMeta.q, record, qMeta.mode, pState.status === "ok" ? "self_ok" : "self_bad", prevQStatus);
            renderPartCard(pCard, part, idx, record, isRandom, qMeta);
            pCard.querySelector(`[data-grade="${pState.status}"]`).focus({ preventScroll: true });
            pCard.classList.add(pState.status === "ok" ? "pop-ok" : "shake");
            updateMetaBar();
          };
        });
        panel.content.appendChild(row);
      }
      return;
    }

    const fields = part.mode === "multi-field"
      ? part.fields
      : [{ label: "", placeholder: part.placeholder || "Type your answer...", answer: part.answer }];

    const az = document.createElement("div");
    az.className = "answer-zone";
    const mathFields = [];
    const isDisabled = pState.status === "ok" || pState.attempts >= 5;

    let submitBtn;
    fields.forEach((f, fIdx) => {
      const fr = document.createElement("div");
      fr.className = "field-row";
      if (f.label) {
        const lbl = document.createElement("span");
        lbl.className = "field-label";
        lbl.textContent = f.label;
        fr.appendChild(lbl);
      }
      const mfMount = document.createElement("div");
      mfMount.style.flex = "1";
      mfMount.style.display = "flex";
      fr.appendChild(mfMount);
      az.appendChild(fr);

      const mf = createMathField(mfMount, {
        placeholder: f.placeholder || "Type math...",
        initialAst: pState.asts[fIdx] || null,
        disabled: isDisabled,
        onChange: (ast, evalStr) => {
          pState.asts[fIdx] = ast;
          pState.userInputs[fIdx] = evalStr;
          if (!isRandom) pendingAnswer = true;
        },
        onEnter: () => { if (submitBtn && !submitBtn.disabled) submitBtn.click(); }
      });
      mathFields.push(mf);
    });

    const hintLine = document.createElement("div");
    hintLine.className = "typing-hint";
    hintLine.textContent = "Tip: type sqrt, pi, pm, arctan, ^, or / (use → or Tab to exit a box)";
    az.appendChild(hintLine);
    zone.appendChild(az);

    const ctrl = document.createElement("div");
    ctrl.className = "controls-row";

    submitBtn = document.createElement("button");
    submitBtn.className = "btn btn-primary";
    submitBtn.textContent = "Check →";
    submitBtn.disabled = isDisabled;

    const keyBtn = document.createElement("button");
    keyBtn.className = "btn";
    keyBtn.textContent = "Keypad";

    const revealBtn = document.createElement("button");
    revealBtn.className = "btn btn-ghost";

    ctrl.append(submitBtn, keyBtn, revealBtn);
    zone.appendChild(ctrl);

    function disclosure(button) {
      const panel = document.createElement("div");
      panel.className = "part-disclosure";
      const content = document.createElement("div");
      panel.appendChild(content);
      zone.appendChild(panel);
      function setOpen(open) {
        button.setAttribute("aria-expanded", String(open));
        panel.inert = !open;
      }
      return { content, setOpen };
    }

    const keypad = document.createElement("div");
    keypad.className = "keypad";
    const keypadItems = [
      { label: "a/b", fn: mf => mf.insertFraction() },
      { label: "√□", fn: mf => mf.insertSqrt() },
      { label: "x^□", fn: mf => mf.insertSuperscript() },
      { label: "±", fn: mf => mf.insertText("±") },
      { label: "π", fn: mf => mf.insertText("π") },
      { label: "e", fn: mf => mf.insertText("e") },
      { label: "i", fn: mf => mf.insertText("i") },
      { label: "ln()", fn: mf => mf.insertText("ln(") },
      { label: "sin⁻¹", fn: mf => mf.insertInverseTrig("sin") },
      { label: "cos⁻¹", fn: mf => mf.insertInverseTrig("cos") },
      { label: "tan⁻¹", fn: mf => mf.insertInverseTrig("tan") },
      { label: "|", fn: mf => mf.insertText("|") },
      { label: "←", fn: mf => mf.moveLeft() },
      { label: "→", fn: mf => mf.moveRight() },
      { label: "⌫", fn: mf => mf.handleBackspace() }
    ];
    keypadItems.forEach(item => {
      const kb = document.createElement("button");
      kb.type = "button";
      kb.className = "key-btn";
      kb.textContent = item.label;
      kb.onmousedown = (e) => e.preventDefault();
      kb.onclick = () => {
        const target = (activeMathField && mathFields.includes(activeMathField)) ? activeMathField : mathFields[0];
        target.focus();
        item.fn(target);
        mathFields.forEach((mf, i) => {
          pState.asts[i] = mf.getAst();
          pState.userInputs[i] = mf.getEvalString();
        });
      };
      keypad.appendChild(kb);
    });
    const keys = disclosure(keyBtn);
    keys.content.appendChild(keypad);
    keys.setOpen(false);
    keyBtn.onclick = () => keys.setOpen(keyBtn.getAttribute("aria-expanded") !== "true");

    submitBtn.onclick = () => {
      if (pState.status === "ok" || pState.attempts >= 5) return;
      const prevAttempts = pState.attempts;
      const prevQStatus = qMeta ? getQuestionStatus(qMeta.q, record) : null;
      mathFields.forEach((mf, i) => {
        pState.asts[i] = mf.getAst();
        pState.userInputs[i] = mf.getEvalString();
      });

      let animClass = "";
      if (part.mode === "multi-field") {
        let allOk = true;
        let warnMsg = null;
        let isWarn = false;
        for (let i = 0; i < fields.length; i++) {
          const r = gradeSingleInput(
            { mode: "number", answer: fields[i].answer, answers: fields[i].answers, exactRequired: fields[i].exactRequired, dp: fields[i].dp, signHint: fields[i].signHint },
            mathFields[i].getEvalString()
          );
          if (!r.ok) {
            allOk = false;
            if (r.warn) isWarn = true;
            if (r.msg) warnMsg = `${fields[i].label} ${r.msg}`;
            break;
          }
        }
        if (isWarn && warnMsg) {
          pState.feedback = { type: "warn", text: warnMsg };
          animClass = "shake";
        } else if (allOk) {
          pState.attempts++;
          pState.status = "ok";
          pState.revealed = true;
          pState.feedback = { type: "ok", text: "Correct." };
          animClass = "pop-ok";
        } else {
          pState.attempts++;
          pState.feedback = {
            type: "bad",
            text: pState.attempts >= 5 ? "Out of attempts. Solution unlocked below." : "Not quite. Check your working and try again."
          };
          animClass = "shake";
          if (pState.attempts >= 5) { pState.status = "bad"; pState.revealed = true; }
        }
      } else {
        const r = gradeSingleInput(part, mathFields[0].getEvalString());
        if (r.warn && r.msg) {
          pState.feedback = { type: "warn", text: r.msg };
          animClass = "shake";
        } else if (r.ok) {
          pState.attempts++;
          pState.status = "ok";
          pState.revealed = true;
          pState.feedback = { type: "ok", text: "Correct." };
          animClass = "pop-ok";
        } else {
          pState.attempts++;
          pState.feedback = {
            type: "bad",
            text: r.msg || (pState.attempts >= 5 ? "Out of attempts. Solution unlocked below." : "Incorrect. Try again.")
          };
          animClass = "shake";
          if (pState.attempts >= 5) { pState.status = "bad"; pState.revealed = true; }
        }
      }
      if (!isRandom) saveState();
      else syncBookmarkProgress(record.questionId, record);
      if (qMeta && pState.attempts > prevAttempts) {
        trackQuestionProgress(qMeta.q, record, qMeta.mode, pState.status === "ok" ? "check_ok" : "check_bad", prevQStatus);
      }
      renderPartCard(pCard, part, idx, record, isRandom, qMeta);
      if (animClass) {
        pCard.classList.add(animClass);
        pCard.onanimationend = (event) => {
          if (event.target === pCard) pCard.classList.remove(animClass);
        };
        for (const animation of pCard.getAnimations()) {
          if (animation.animationName === "gentleShake") animation.currentTime = 0;
        }
      }
      updateMetaBar();
    };

    revealBtn.onclick = () => {
      pState.revealed = !pState.revealed;
      if (!isRandom) saveState();
      else syncBookmarkProgress(record.questionId, record);
      if (qMeta && pState.revealed) trackQuestionProgress(qMeta.q, record, qMeta.mode, "reveal");
      syncSolution();
    };

    if (pState.feedback) {
      const fb = document.createElement("div");
      fb.className = `feedback ${pState.feedback.type}`;
      fb.textContent = pState.feedback.text;
      zone.appendChild(fb);
    }

    const solution = disclosure(revealBtn);
    syncSolution();
    function syncSolution() {
      revealBtn.textContent = pState.revealed ? "Hide Solution" : "Reveal Solution";
      solution.setOpen(pState.revealed);
      if (!pState.revealed || solution.content.firstChild) return;
      const sol = document.createElement("div");
      sol.className = "solution-box";
      const diagHtml = renderDiagramBox(part.solutionSvg, part.solutionImg);
      sol.innerHTML = `${diagHtml}${renderMathText(part.solution)}`;
      solution.content.appendChild(sol);

      if (pState.status !== "ok") {
        const ov = document.createElement("button");
        ov.className = "btn btn-ghost";
        ov.style.marginTop = "8px";
        ov.textContent = "My answer was equivalent (mark as correct)";
        ov.onclick = () => {
          const prevQStatus = qMeta ? getQuestionStatus(qMeta.q, record) : null;
          pState.status = "ok";
          pState.feedback = { type: "ok", text: "Manually marked as equivalent" };
          if (!isRandom) saveState();
          else syncBookmarkProgress(record.questionId, record);
          if (qMeta) trackQuestionProgress(qMeta.q, record, qMeta.mode, "override_ok", prevQStatus);
          renderPartCard(pCard, part, idx, record, isRandom, qMeta);
          pCard.classList.add("pop-ok");
          updateMetaBar();
        };
        solution.content.appendChild(ov);
      }
    }
  }

  function renderQuestionView(q, record, { isRandom = false, dayKey = null } = {}) {
    if (isRandom) {
      if (q) setPageTitle(`${q.school} ${q.paper} ${q.qNum}`, { prefixBrand: false });
      else setPageTitle("Practice");
    } else {
      const sectionLabel = (q ? q.category === "pure" : currentTab === "pure") ? "Pure" : "Statistics";
      setPageTitle(sectionLabel);
    }
    syncUrlQuestion(isRandom && q ? q.id : null);
    const main = document.getElementById("main-content");
    main.innerHTML = "";
    if (!q && !isRandom) {
      activeQuestionId = null;
      syncOpenDrawers();
      main.innerHTML = `<div class="card animate-in"><p style="color:var(--muted);font-family:var(--sans);margin:0;">No questions available in this bank yet.</p></div>`;
      syncFeedbackContext();
      return;
    }
    const wrap = document.createElement("div");
    wrap.className = "animate-in";
    main.appendChild(wrap);

    let historyMap = null;
    if (isRandom) {
      historyMap = buildQuestionHistoryMap();
      const getHist = (id) => historyMap.get(id) || "unseen";
      const filteredPool = getFilteredRandomPool(null, historyMap);
      const { pureTopics, statsTopics } = getOrderedTopicsByCategory();
      const renderTopicOpt = (t) => `<option value="${t}" ${randomFilters.topic === t ? "selected" : ""}>${t}</option>`;
      const allSchools = [...new Set(window.H2_QUESTIONS.map(x => x.school).filter(Boolean))].sort();
      const scopedPool = getScopedPracticePool();
      const solvedInScope = scopedPool.filter(item => getHist(item.id) === "solved").length;
      const scopeLabel = (randomFilters.topic !== "all" ? randomFilters.topic : "All Topics")
        + (randomFilters.school !== "all" ? ` (${randomFilters.school})` : "");

      const banner = document.createElement("div");
      banner.className = "random-banner";
      let optionsHtml = filteredPool.map(item => {
        const mark = getHist(item.id) === "solved" ? "✓ " : "";
        return `<option value="${item.id}" ${q && item.id === q.id ? "selected" : ""}>${mark}${item.school} ${item.year || ""} ${item.qNum} (${item.category === "pure" ? "Pure" : "Stats"}: ${item.topics[0]})</option>`;
      }).join("");
      if (q && !filteredPool.some(item => item.id === q.id)) {
        const offStatus = getHist(q.id);
        const mark = offStatus === "solved" ? "✓ " : "";
        const label = offStatus === "solved" ? "Solved" : offStatus === "missed" ? "Missed" : offStatus === "attempted" ? "In progress" : "Unseen";
        optionsHtml = `<option value="${q.id}" selected>${mark}${q.school} ${q.year || ""} ${q.qNum} (${label})</option>` + optionsHtml;
      }
      banner.innerHTML = `
        <div class="practice-banner-head">
          <span class="practice-banner-title"><strong>Practice</strong><span class="practice-scope-progress">${scopeLabel} &middot; ${solvedInScope} / ${scopedPool.length} solved</span></span>
          ${practiceSubSwitchHtml("questions")}
        </div>
        <div class="practice-random">
          <button class="btn" id="rnd-match" title="Random question matching filters">Random (${filteredPool.length})</button>
          <button class="btn" id="rnd-pure">Random Pure</button>
          <button class="btn" id="rnd-stats">Random Stats</button>
        </div>
        <div class="practice-topics">
          <select class="q-jump-select" id="flt-topic" aria-label="Filter by topic">
            <option value="all">All Topics</option>
            ${pureTopics.length ? `<optgroup label="Pure Mathematics">${pureTopics.map(renderTopicOpt).join("")}</optgroup>` : ""}
            ${statsTopics.length ? `<optgroup label="Probability &amp; Statistics">${statsTopics.map(renderTopicOpt).join("")}</optgroup>` : ""}
          </select>
          <button type="button" class="btn" id="toggle-filters" aria-expanded="${practiceFiltersOpen}" aria-controls="practice-filters">Filters${randomFilters.status === "all" ? "" : " · " + randomFilters.status}</button>
        </div>
        <div class="part-disclosure" id="practice-filters" ${practiceFiltersOpen ? "" : "inert"}>
          <div>
            <div class="random-filters">
              <select class="q-jump-select" id="flt-school" aria-label="Filter by school">
                <option value="all">All Schools</option>
                ${allSchools.map(s => `<option value="${s}" ${randomFilters.school === s ? "selected" : ""}>${s}</option>`).join("")}
              </select>
              <select class="q-jump-select" id="flt-status" aria-label="Filter by status">
                <option value="all" ${randomFilters.status === "all" ? "selected" : ""}>All Status</option>
                <option value="unseen" ${randomFilters.status === "unseen" ? "selected" : ""}>Unseen</option>
                <option value="missed" ${randomFilters.status === "missed" ? "selected" : ""}>Missed</option>
                <option value="solved" ${randomFilters.status === "solved" ? "selected" : ""}>Solved</option>
              </select>
              <select class="q-jump-select" id="q-jump" aria-label="Choose question" style="flex:1;min-width:180px;">${optionsHtml || '<option value="">No matching questions</option>'}</select>
            </div>
          </div>
        </div>
      `;
      wrap.appendChild(banner);
      wirePracticeSubSwitch(banner);
      const topicLab = findLabForTopic(randomFilters.topic);
      if (topicLab) {
        const labPrompt = document.createElement("div");
        labPrompt.className = "daily-context-note";
        labPrompt.innerHTML = `<span>Visual lab available for ${escapeHtml(topicLab.label.replace(/^\d+\.\s*/, ""))}.</span><button type="button" class="daily-context-link" id="open-topic-lab">Open visual lab &rarr;</button>`;
        wrap.appendChild(labPrompt);
        labPrompt.querySelector("#open-topic-lab").onclick = () => {
          activeLabId = topicLab.id;
          practiceSubMode = "labs";
          renderCurrent();
        };
      }
      banner.querySelector("#rnd-match").onclick = () => pickRandom(null);
      banner.querySelector("#rnd-pure").onclick = () => pickRandom("pure");
      banner.querySelector("#rnd-stats").onclick = () => pickRandom("stats");

      const toggle = banner.querySelector("#toggle-filters");
      toggle.onclick = () => {
        practiceFiltersOpen = !practiceFiltersOpen;
        toggle.setAttribute("aria-expanded", String(practiceFiltersOpen));
        banner.querySelector("#practice-filters").inert = !practiceFiltersOpen;
      };
      const applyFilterChange = () => pickRandom(null);

      banner.querySelector("#flt-topic").onchange = (e) => { randomFilters.topic = e.target.value; applyFilterChange(); };
      banner.querySelector("#flt-school").onchange = (e) => { randomFilters.school = e.target.value; applyFilterChange(); };
      banner.querySelector("#flt-status").onchange = (e) => { randomFilters.status = e.target.value; applyFilterChange(); };
      banner.querySelector("#q-jump").onchange = (e) => {
        const chosen = window.H2_QUESTIONS.find(x => x.id === e.target.value);
        if (chosen) {
          if (randomQuestion) syncBookmarkProgress(randomQuestion.id, randomState);
          randomQuestion = chosen;
          randomState = makePracticeState(chosen.id);
          renderCurrent();
        }
      };

      if (!q) {
        activeQuestionId = null;
        syncOpenDrawers();
        syncFeedbackContext();
        const emptyCard = document.createElement("div");
        emptyCard.className = "card";
        const exhausted = randomFilters.status === "unseen" && !filteredPool.length && scopedPool.length > 0;
        const missed = scopedPool.some(item => getHist(item.id) === "missed");
        emptyCard.classList.add("empty-state");
        emptyCard.innerHTML = exhausted ? `
          <h3>${solvedInScope === scopedPool.length ? "Every question solved" : "No unseen questions left"}</h3>
          <p>${escapeHtml(scopeLabel)} · ${solvedInScope} of ${scopedPool.length} solved</p>
          ${missed ? '<button class="btn" id="review-missed">Review missed questions</button>' : ""}
          <button class="btn btn-primary" id="reset-flts">Practise again</button>`
          : '<p>No questions match those filters.</p><button class="btn" id="reset-flts">Reset filters</button>';
        wrap.appendChild(emptyCard);
        const review = emptyCard.querySelector("#review-missed");
        if (review) review.onclick = () => {
          randomFilters.status = "missed";
          pickRandom();
        };
        emptyCard.querySelector("#reset-flts").onclick = () => {
          if (exhausted) randomFilters.status = "all";
          else randomFilters = { topic: "all", school: "all", status: "all" };
          pickRandom();
        };
        return;
      }
    } else if (dayKey && dayKey !== getStudyDayKey()) {
      const banner = document.createElement("div");
      banner.className = "random-banner";
      banner.innerHTML = `
        <span><strong>Viewing Past Day: ${escapeHtml(dayKey)}</strong></span>
        <button class="btn" id="back-cal">← Back to Calendar</button>
      `;
      wrap.appendChild(banner);
      banner.querySelector("#back-cal").onclick = () => switchTab("calendar");
    }

    activeQuestionId = q.id;
    activeQuestionRecord = record;
    ensureQuestionTimer(q.id);
    updateWhiteboardCounter(q.id);
    syncOpenDrawers();
    syncFeedbackContext();
    const totalMarks = q.parts.reduce((sum, p) => sum + (Number(p.marks) || 0), 0);
    const stemDiagHtml = renderDiagramBox(q.diagramSvg, q.diagramImg);
    const qHistStatus = historyMap ? (historyMap.get(q.id) || "unseen") : getQuestionHistoryStatus(q.id);
    const practicedDone = isPracticeSolved(q.id);
    const dailyHit = isRandom ? findDailyOccurrence(q) : null;
    let dailyNoticeHtml = "";
    if (isRandom && dailyHit) {
      const catLabel = q.category === "pure" ? "Pure" : "Statistics";
      const statusSuffix = dailyHit.status === "ok"
        ? " &middot; Solved on Daily"
        : dailyHit.status === "bad"
          ? " &middot; Missed on Daily"
          : dailyHit.status === "partial"
            ? " &middot; In progress"
            : "";
      const msg = dailyHit.isToday
        ? `Today's Daily ${catLabel} question${statusSuffix}`
        : `Came out as Daily ${catLabel} on ${formatShortDate(dailyHit.dayKey)}${statusSuffix}`;
      const btnText = dailyHit.isToday ? "Open in Daily &rarr;" : "Open that day &rarr;";
      dailyNoticeHtml = `<div class="daily-context-note"><span>${msg}</span><button type="button" class="daily-context-link" id="open-daily-occurrence">${btnText}</button></div>`;
    } else if (!isRandom && practicedDone) {
      const solvedDate = formatShortDate(state.practiceSolved[q.id]?.solvedAt);
      dailyNoticeHtml = `<div class="daily-context-note is-solved"><span>Already marked solved in Practice${solvedDate ? ` (${solvedDate})` : ""}.</span></div>`;
    }
    const card = document.createElement("div");
    card.className = "card";
    const bookmarked = isBookmarked(q.id);
    card.innerHTML = `
      <div class="q-header question-header">
        <div class="q-source">
          ${q.school} ${q.paper.replace("Prelim Paper ", "· P")} ${q.qNum}${totalMarks ? ` · ${totalMarks} mark${totalMarks === 1 ? "" : "s"}` : ""}
        </div>
        <div class="question-tools">
          <span class="q-timer-wrap">
            <button type="button" class="q-timer-pill ${qTimer.running ? "running" : ""}" id="q-timer-btn" title="Question timer (click to start or pause)">
              ${qTimer.elapsedSec > 0 || qTimer.running ? formatMMSS(qTimer.elapsedSec) : "Timer"}
            </button>
            ${qTimer.elapsedSec > 0 ? `<button type="button" class="q-timer-reset" id="q-timer-reset" title="Reset timer">↺</button>` : ""}
          </span>
          <button type="button" class="q-snap-btn" id="q-snap-btn" aria-label="Copy question as image" title="Copy question as image">${snapIconSvg()}</button>
          <button type="button" class="q-bookmark-btn ${bookmarked ? "bookmarked" : ""}" id="q-bookmark-btn" aria-pressed="${bookmarked ? "true" : "false"}" aria-label="${bookmarked ? "Remove bookmark" : "Bookmark to finish later"}" title="${bookmarked ? "Bookmarked in Study Log (click to remove)" : "Bookmark to finish later"}">${bookmarkIconSvg(bookmarked)}</button>
        </div>
        <div class="tag-row">
          ${q.topics.map(t => `<span class="topic-pill">${t}</span>`).join("")}${(isRandom && qHistStatus === "solved") ? '<span class="topic-pill topic-pill-solved">Solved</span>' : ""}
        </div>
      </div>
      ${dailyNoticeHtml}
      ${stemDiagHtml}
      <div class="q-stem">${renderMathText(q.stem)}</div>
      <div id="parts-container"></div>
    `;
    wrap.appendChild(card);

    const qSnapBtn = card.querySelector("#q-snap-btn");
    if (qSnapBtn) qSnapBtn.onclick = () => openSnapshotModal(q, null);

    const qBookmarkBtn = card.querySelector("#q-bookmark-btn");
    if (qBookmarkBtn) {
      qBookmarkBtn.onclick = () => {
        if (isBookmarked(q.id)) removeBookmark(q.id);
        else setBookmark(q.id, record, isRandom ? null : dayKey);
        const nowBm = isBookmarked(q.id);
        qBookmarkBtn.classList.toggle("bookmarked", nowBm);
        qBookmarkBtn.setAttribute("aria-pressed", nowBm ? "true" : "false");
        qBookmarkBtn.setAttribute("aria-label", nowBm ? "Remove bookmark" : "Bookmark to finish later");
        qBookmarkBtn.title = nowBm ? "Bookmarked in Study Log (click to remove)" : "Bookmark to finish later";
        qBookmarkBtn.innerHTML = bookmarkIconSvg(nowBm);
      };
    }

    const openDailyBtn = card.querySelector("#open-daily-occurrence");
    if (openDailyBtn && dailyHit) {
      openDailyBtn.onclick = () => {
        if (dailyHit.isToday) {
          switchTab(q.category);
        } else {
          const dq = getDailyQuestion(dailyHit.dayKey, q.category);
          const dRec = getDayRecord(dailyHit.dayKey);
          renderQuestionView(dq, dRec[q.category], { dayKey: dailyHit.dayKey });
        }
      };
    }

    const timerBtn = card.querySelector("#q-timer-btn");
    const updateTimerPill = () => {
      if (!document.body.contains(timerBtn)) {
        stopQuestionTimer();
        return;
      }
      timerBtn.classList.toggle("running", qTimer.running);
      timerBtn.textContent = (qTimer.elapsedSec > 0 || qTimer.running) ? formatMMSS(qTimer.elapsedSec) : "Timer";
    };
    timerBtn.onclick = () => {
      if (qTimer.running) {
        stopQuestionTimer();
        updateTimerPill();
      } else {
        qTimer.running = true;
        updateTimerPill();
        if (!card.querySelector("#q-timer-reset")) {
          const rb = document.createElement("button");
          rb.type = "button";
          rb.className = "q-timer-reset";
          rb.id = "q-timer-reset";
          rb.title = "Reset timer";
          rb.textContent = "↺";
          rb.onclick = () => { stopQuestionTimer(); qTimer.elapsedSec = 0; rb.remove(); updateTimerPill(); };
          timerBtn.parentElement.appendChild(rb);
        }
        qTimer.intervalId = setInterval(() => {
          qTimer.elapsedSec++;
          updateTimerPill();
        }, 1000);
      }
    };
    const resetTimerBtn = card.querySelector("#q-timer-reset");
    if (resetTimerBtn) {
      resetTimerBtn.onclick = () => {
        stopQuestionTimer();
        qTimer.elapsedSec = 0;
        resetTimerBtn.remove();
        updateTimerPill();
      };
    }

    const partsContainer = card.querySelector("#parts-container");
    const qMeta = { q, mode: resolveQuestionMode(q, isRandom, dayKey) };
    q.parts.forEach((part, idx) => {
      const pCard = document.createElement("div");
      partsContainer.appendChild(pCard);
      renderPartCard(pCard, part, idx, record, isRandom, qMeta);
    });

    if (!isRandom) {
      const noteData = getQuestionNoteData(q.id);

      noteData.entries = noteData.entries.filter(e => e.text || e.tags.length || e.part);
      const np = document.createElement("div");
      np.className = "notes-panel";
      np.innerHTML = `
        <div class="notes-head">
          <h3>Study Log &amp; Reflection <small id="save-ind" style="font-weight:400;color:var(--muted);"></small></h3>
          <div class="note-actions">
            <button type="button" class="btn" data-add-entry="mistake">+ Log a mistake</button>
            <button type="button" class="btn" data-add-entry="note">+ Add a note</button>
          </div>
        </div>
        <div id="note-entries-list"></div>
      `;
      card.appendChild(np);

      const ind = np.querySelector("#save-ind");
      const entriesList = np.querySelector("#note-entries-list");
      const saveNoteData = () => {
        const latest = getQuestionNoteData(q.id);
        noteData.flaggedParts = latest.flaggedParts;
        noteData.flaggedAt = latest.flaggedAt;
        noteData.flagEdits = latest.flagEdits;
        state.notes[q.id] = noteData;
        ind.textContent = "Saving…";
        Promise.resolve(saveState()).then(ok => { ind.textContent = ok ? "Saved" : "Not saved"; });
      };

      const renderNoteEntry = (entry, animate) => {
        const isNote = entry.kind === "note";
        const box = document.createElement("div");
        box.className = "note-entry-card";
        const showPartRow = q.parts.length > 1;
        box.innerHTML = `
          <div class="note-entry-top">
            <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;">
              <div class="note-kind-toggle" role="group" aria-label="Entry type">
                <button type="button" class="note-kind-pill ${!isNote ? "selected" : ""}" data-kind="mistake">Mistake</button>
                <button type="button" class="note-kind-pill ${isNote ? "selected-note" : ""}" data-kind="note">Note</button>
              </div>
              ${showPartRow ? `
                <div class="note-part-row">
                  <span class="note-part-label">Part</span>
                  <button type="button" class="note-part-pill ${!entry.part ? "selected" : ""}" data-part="">All</button>
                  ${q.parts.map(p => `<button type="button" class="note-part-pill ${entry.part === p.label ? "selected" : ""}" data-part="${p.label}">${p.label}</button>`).join("")}
                </div>
              ` : ""}
            </div>
            <button type="button" class="note-entry-remove" title="Remove entry" aria-label="Remove entry">×</button>
          </div>
          <div class="error-tags" style="display:${isNote ? "none" : "flex"};">
            ${ERROR_TAGS.map(tag => `<button type="button" class="err-chip ${entry.tags.includes(tag) ? "selected" : ""}" data-tag="${tag}">${tag}</button>`).join("")}
          </div>
            <textarea class="notes-textarea" placeholder="${isNote ? "Write a note, alternative method, or formula to remember (supports $LaTeX$)..." : "Write down why you made a mistake or what formula/trick to remember (supports $LaTeX$)..."}"></textarea>
          <div class="note-math-preview" style="display:none;"></div>
        `;
        const ta = box.querySelector("textarea");
        const tagsRow = box.querySelector(".error-tags");
        const preview = box.querySelector(".note-math-preview");
        const syncPreview = (val) => {
          if (hasMathDelimiters(val)) {
            preview.innerHTML = renderSafeUserMath(val);
            preview.style.display = "block";
          } else {
            preview.innerHTML = "";
            preview.style.display = "none";
          }
        };
        ta.value = entry.text || "";
        syncPreview(ta.value);

        box.querySelectorAll(".note-kind-pill").forEach(btn => {
          btn.onclick = () => {
            entry.kind = btn.dataset.kind === "note" ? "note" : "mistake";
            entry.updatedAt = new Date().toISOString();
            const nowNote = entry.kind === "note";
            box.querySelectorAll(".note-kind-pill").forEach(b => {
              b.classList.toggle("selected", !nowNote && b.dataset.kind === "mistake");
              b.classList.toggle("selected-note", nowNote && b.dataset.kind === "note");
            });
            tagsRow.style.display = nowNote ? "none" : "flex";
            ta.placeholder = nowNote
              ? "Write a note, alternative method, or formula to remember (supports $LaTeX$)..."
              : "Write down why you made a mistake or what formula/trick to remember (supports $LaTeX$)...";
            saveNoteData();
          };
        });

        box.querySelectorAll(".note-part-pill").forEach(btn => {
          btn.onclick = () => {
            entry.part = btn.dataset.part || "";
            entry.updatedAt = new Date().toISOString();
            box.querySelectorAll(".note-part-pill").forEach(b => b.classList.toggle("selected", b === btn));
            saveNoteData();
          };
        });

        box.querySelectorAll(".err-chip").forEach(chip => {
          chip.onclick = () => {
            const t = chip.dataset.tag;
            const idx = entry.tags.indexOf(t);
            if (idx >= 0) entry.tags.splice(idx, 1);
            else entry.tags.push(t);
            entry.updatedAt = new Date().toISOString();
            chip.classList.toggle("selected");
            saveNoteData();
          };
        });

        attachDollarAutoPair(ta, (val) => {
          entry.text = val;
          entry.updatedAt = new Date().toISOString();
          syncPreview(entry.text);
          saveNoteData();
        });

        ta.oninput = (e) => {
          entry.text = e.target.value;
          entry.updatedAt = new Date().toISOString();
          syncPreview(entry.text);
          saveNoteData();
        };

        const panel = document.createElement("div");
        panel.className = "part-disclosure";
        panel.appendChild(document.createElement("div")).appendChild(box);
        panel.inert = animate;
        entriesList.appendChild(panel);
        if (animate) {
          panel.getBoundingClientRect();
          panel.inert = false;
        }

        box.querySelector(".note-entry-remove").onclick = event => {
          (noteData.deletedEntries ??= {})[entry.id] = Date.now();
          noteData.entries.splice(noteData.entries.indexOf(entry), 1);
          saveNoteData();
          np.querySelector(`[data-add-entry="${entry.kind}"]`).focus({ preventScroll: true });
          panel.inert = true;
          if (!event.detail) panel.remove();
          else Promise.allSettled(panel.getAnimations().map(a => a.finished)).then(() => panel.remove());
        };
        return ta;
      };

      noteData.entries.forEach(entry => renderNoteEntry(entry, false));
      np.querySelector(".note-actions").onclick = event => {
        const kind = event.target.dataset.addEntry;
        if (!kind) return;
        const entry = {
          id: String(Date.now()) + Math.random().toString(16).slice(2, 6),
          kind,
          part: "",
          tags: [],
          text: "",
          updatedAt: new Date().toISOString()
        };
        noteData.entries.push(entry);
        const textarea = renderNoteEntry(entry, event.detail > 0);
        textarea.focus();
      };
    } else {
      const masteryEl = document.createElement("div");
      masteryEl.className = "practice-mastery";
      masteryEl.id = "practice-mastery";
      card.appendChild(masteryEl);

      const checkSvg = '<span class="practice-mastery-check" aria-hidden="true"><svg viewBox="0 0 14 14" width="14" height="14"><path d="M2.5 7.5l3 3 6-6.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';

      const renderMasteryBar = (confirming = false) => {
        const solvedInPractice = isPracticeSolved(q.id);
        const solvedAnywhere = getQuestionHistoryStatus(q.id) === "solved";
        masteryEl.classList.toggle("is-solved", solvedInPractice || solvedAnywhere);
        if (solvedInPractice) {
          const solvedDate = formatShortDate(state.practiceSolved[q.id]?.solvedAt);
          masteryEl.innerHTML = `
            <div class="practice-mastery-copy">${checkSvg}<strong>Marked solved</strong><span>${solvedDate ? `${solvedDate} &middot; ` : ""}Counts toward topic progress.</span></div>
            <div class="practice-mastery-actions">
              <button type="button" class="btn btn-ghost" id="btn-practice-unmark">Unmark</button>
              <button type="button" class="btn btn-primary" id="btn-practice-next">Next Question &rarr;</button>
            </div>
          `;
          masteryEl.querySelector("#btn-practice-unmark").onclick = () => {
            setPracticeSolved(q.id, false);
            renderCurrent();
          };
          masteryEl.querySelector("#btn-practice-next").onclick = () => pickRandom(null);
        } else if (solvedAnywhere) {
          masteryEl.innerHTML = `
            <div class="practice-mastery-copy">${checkSvg}<strong>Solved on Daily</strong><span>${dailyHit ? `${formatShortDate(dailyHit.dayKey)} &middot; ` : ""}Already counts toward topic progress.</span></div>
            <div class="practice-mastery-actions">
              <button type="button" class="btn btn-ghost" id="btn-practice-unmark">Unmark</button>
              <button type="button" class="btn btn-primary" id="btn-practice-next">Next Question &rarr;</button>
            </div>
          `;
          masteryEl.querySelector("#btn-practice-unmark").onclick = () => {
            setPracticeSolved(q.id, false);
            renderCurrent();
          };
          masteryEl.querySelector("#btn-practice-next").onclick = () => pickRandom(null);
        } else if (confirming) {
          masteryEl.innerHTML = `
            <div class="practice-mastery-copy"><strong>Confirm mastery</strong><span>100% confident you will not struggle with this question?</span></div>
            <div class="practice-mastery-actions">
              <button type="button" class="btn btn-ghost" id="btn-practice-cancel">Cancel</button>
              <button type="button" class="btn btn-ok" id="btn-practice-confirm">Confirm Solved</button>
            </div>
          `;
          masteryEl.querySelector("#btn-practice-cancel").onclick = () => renderMasteryBar(false);
          masteryEl.querySelector("#btn-practice-confirm").onclick = () => {
            setPracticeSolved(q.id, true);
            renderCurrent();
          };
        } else {
          masteryEl.innerHTML = `
            <div class="practice-mastery-copy"><strong>Done and dusted?</strong><span>Mark solved only if you can solve this cold without hints.</span></div>
            <div class="practice-mastery-actions">
              <button type="button" class="btn" id="btn-practice-solve">Mark as Solved</button>
            </div>
          `;
          masteryEl.querySelector("#btn-practice-solve").onclick = () => renderMasteryBar(true);
        }
      };
      renderMasteryBar(false);
    }

    updateMetaBar();
  }

  // -------------------- 8. CALENDAR VIEW --------------------
  function renderCalendarView(monthDirection = 0) {
    setPageTitle("Calendar");
    syncUrlQuestion(null);
    activeQuestionId = null;
    syncOpenDrawers();
    syncFeedbackContext();
    const main = document.getElementById("main-content");
    const todayKey = getStudyDayKey();
    const [todayYear, todayMonthNum] = todayKey.split("-").map(Number);
    const todayMonth = todayMonthNum - 1;
    if (calendarYear === null || calendarMonth === null) {
      calendarYear = todayYear;
      calendarMonth = todayMonth;
    }
    const year = calendarYear;
    const month = calendarMonth;
    if (monthDirection) selectedCalendarDay = null;
    const firstDow = new Date(Date.UTC(year, month, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const monthName = new Date(Date.UTC(year, month, 1)).toLocaleString("en-US", {
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    });

    let gridHtml = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
      .map(d => `<div class="cal-dow">${d}</div>`).join("");

    for (let i = 0; i < firstDow; i++) gridHtml += `<div class="cal-day empty"></div>`;

    for (let day = 1; day <= daysInMonth; day++) {
      const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      const rec = key >= LAUNCH_DAY_KEY ? state.days[key] : null;
      const pCal = rec?.pure
        ? getCalendarStatus(window.H2_QUESTIONS.find(q => q.id === rec.pure.questionId), rec.pure)
        : { cls: "incomplete", label: "Incomplete" };
      const sCal = rec?.stats
        ? getCalendarStatus(window.H2_QUESTIONS.find(q => q.id === rec.stats.questionId), rec.stats)
        : { cls: "incomplete", label: "Incomplete" };
      const cls = key === todayKey ? "cal-day today" : "cal-day";
      gridHtml += `
        <button type="button" class="${cls}" data-day="${key}" aria-pressed="${key === selectedCalendarDay}" ${key === todayKey ? 'aria-current="date"' : ""} aria-label="${key}: Pure ${pCal.label}, Stats ${sCal.label}">
          <span>${day}</span>
          <div class="cal-dots">
            <span class="cal-dot ${pCal.cls}" title="Pure: ${pCal.label}"></span>
            <span class="cal-dot ${sCal.cls}" title="Stats: ${sCal.label}"></span>
          </div>
        </button>
      `;
    }

    if (monthDirection) {
      main.querySelector(".cal-header h2").textContent = monthName;
      const grid = document.createElement("div");
      grid.className = "cal-grid";
      grid.style.setProperty("--month-offset", monthDirection * 8 + "px");
      grid.innerHTML = gridHtml;
      main.querySelector(".cal-grid").replaceWith(grid);
      main.querySelector("#cal-detail").replaceChildren();
    } else main.innerHTML = `
      <div class="card animate-in">
        <div class="cal-header">
          <h2 aria-live="polite">${monthName}</h2>
          <div class="cal-nav">
            <button class="btn" id="cal-prev" aria-label="Previous month">←</button>
            <button class="btn" id="cal-today">Today</button>
            <button class="btn" id="cal-next" aria-label="Next month">→</button>
          </div>
        </div>
        <div class="cal-legend">
          <span>Pure on the left · Stats on the right</span>
          <span><i class="cal-dot done"></i>Done</span>
          <span><i class="cal-dot partial"></i>Partial</span>
          <span><i class="cal-dot incomplete"></i>Incomplete</span>
        </div>
        <div class="cal-grid">${gridHtml}</div>
        <div id="cal-detail"></div>
        <details class="cal-backup">
          <summary>Backup and restore</summary>
          <div class="backup-bar">
            <button class="btn" id="btn-export">Back up progress (.json)</button>
            <button class="btn" id="btn-import">Restore backup</button>
            <input type="file" id="import-file" accept=".json,application/json,text/plain" hidden />
          </div>
        </details>
        <span id="backup-status" role="status"></span>
        ${loadSyncMeta()?.token ? `
        <div id="owner-sync-bar" style="margin-top:10px;padding:10px 12px;border-radius:10px;background:var(--bg);border:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;font-family:var(--sans);font-size:0.82rem;">
          <span id="owner-sync-status" style="color:var(--muted);"></span>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn" id="btn-owner-sync-now" type="button">Sync Now</button>
            <button class="btn btn-ghost" id="btn-owner-sync-off" type="button">Disconnect</button>
          </div>
        </div>` : ""}
      </div>
    `;

    main.querySelector("#cal-prev").onclick = () => {
      calendarMonth--;
      if (calendarMonth < 0) { calendarMonth = 11; calendarYear--; }
      renderCalendarView(-1);
    };
    main.querySelector("#cal-next").onclick = () => {
      calendarMonth++;
      if (calendarMonth > 11) { calendarMonth = 0; calendarYear++; }
      renderCalendarView(1);
    };
    main.querySelector("#cal-today").onclick = () => {
      if (year !== todayYear || month !== todayMonth) {
        calendarYear = todayYear;
        calendarMonth = todayMonth;
        renderCalendarView(todayYear < year || (todayYear === year && todayMonth < month) ? -1 : 1);
      }
      const today = main.querySelector(".cal-day.today");
      today.click();
      today.focus();
    };

    main.querySelectorAll(".cal-day[data-day]").forEach(el => {
      el.onclick = () => {
        selectedCalendarDay = el.dataset.day;
        renderCalendarDetail(selectedCalendarDay);
        main.querySelector('.cal-day[aria-pressed="true"]')?.setAttribute("aria-pressed", "false");
        el.setAttribute("aria-pressed", "true");
      };
    });

    if (monthDirection) return;
    if (selectedCalendarDay) renderCalendarDetail(selectedCalendarDay);

    main.querySelector("#btn-export").onclick = exportProgress;
    const fileInput = main.querySelector("#import-file");
    main.querySelector("#btn-import").onclick = () => fileInput.click();
    fileInput.onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const statusEl = main.querySelector("#backup-status");
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const sanitized = sanitizeBackupState(JSON.parse(reader.result));
          if (!sanitized) {
            if (statusEl) {
              statusEl.style.color = "var(--bad)";
              statusEl.textContent = "Invalid backup format.";
            }
            return;
          }
          const hasExistingData = Object.keys(state.days || {}).length > 0 ||
            Object.keys(state.notes || {}).length > 0 ||
            Object.keys(state.practiceSolved || {}).length > 0 ||
            Object.keys(state.bookmarks || {}).length > 0;
          if (hasExistingData && !window.confirm("Replace your current local progress with this backup? Unsaved progress will be overwritten.")) {
            if (statusEl) {
              statusEl.style.color = "var(--muted)";
              statusEl.textContent = "Import cancelled.";
            }
            return;
          }
          if (!await saveState(true, sanitized)) {
            statusEl.textContent = "Could not store the backup. Current progress is unchanged.";
            return;
          }
          trackEvent({ type: "event", name: "backup_import" });
          renderCalendarView();
          updateMetaBar();
          const el = document.getElementById("backup-status");
          if (el) { el.style.color = "var(--ok)"; el.textContent = "Backup restored"; }
        } catch (_) {
          if (statusEl) { statusEl.style.color = "var(--bad)"; statusEl.textContent = "Could not parse backup file."; }
        } finally {
          fileInput.value = "";
        }
      };
      reader.readAsText(f);
    };
    if (loadSyncMeta()?.token) {
      renderOwnerSyncBar();
      const syncNowBtn = main.querySelector("#btn-owner-sync-now");
      if (syncNowBtn) {
        syncNowBtn.onclick = () => {
          const meta = loadSyncMeta();
          if (meta?.dirty) syncPush();
          else syncPull({ force: true });
        };
      }
      const syncOffBtn = main.querySelector("#btn-owner-sync-off");
      if (syncOffBtn) {
        syncOffBtn.onclick = () => {
          disableOwnerSync();
          renderCalendarView();
        };
      }
    }
  }

  function exportProgress() {
    trackEvent({ type: "event", name: "backup_export" });
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `h2-math-backup-${getStudyDayKey()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function sanitizeBackupState(parsed) {
    const isPlainObj = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
    if (
      !isPlainObj(parsed) ||
      !isPlainObj(parsed.days) ||
      (parsed.notes !== undefined && !isPlainObj(parsed.notes)) ||
      (parsed.practiceSolved !== undefined && !isPlainObj(parsed.practiceSolved)) ||
      (parsed.bookmarks !== undefined && !isPlainObj(parsed.bookmarks))
    ) {
      return null;
    }
    const days = {};
    for (const [k, v] of Object.entries(parsed.days)) {
      if (!DAY_KEY_RE.test(k) || !isPlainObj(v)) continue;
      const cleanDay = {};
      for (const cat of ["pure", "stats"]) {
        if (v[cat] == null) cleanDay[cat] = null;
        else if (isPlainObj(v[cat])) {
          cleanDay[cat] = { ...v[cat], parts: isPlainObj(v[cat].parts) ? v[cat].parts : {} };
        }
      }
      days[k] = cleanDay;
    }
    const notes = {};
    for (const [qId, rawNote] of Object.entries(parsed.notes || {})) {
      if (!isPlainObj(rawNote)) continue;
      const flaggedParts = Array.isArray(rawNote.flaggedParts) ? rawNote.flaggedParts.map(p => String(p)) : [];
      const flaggedAt = (typeof rawNote.flaggedAt === "number" || typeof rawNote.flaggedAt === "string") ? rawNote.flaggedAt : null;
      let entries;
      if (Array.isArray(rawNote.entries)) {
        entries = rawNote.entries.filter(isPlainObj).map((entry, idx) => ({
          id: String(entry.id || idx + 1),
          kind: entry.kind === "note" ? "note" : "mistake",
          part: entry.part != null ? String(entry.part) : "",
          tags: Array.isArray(entry.tags) ? entry.tags.map(t => String(t)) : [],
          text: entry.text != null ? String(entry.text) : "",
          updatedAt: typeof entry.updatedAt === "string" ? entry.updatedAt : null
        }));
        if (!entries.length) entries = [{ id: "1", kind: "mistake", part: "", tags: [], text: "", updatedAt: null }];
      } else {
        entries = [{
          id: "1",
          kind: "mistake",
          part: "",
          tags: Array.isArray(rawNote.tags) ? rawNote.tags.map(t => String(t)) : [],
          text: rawNote.text != null ? String(rawNote.text) : "",
          updatedAt: typeof rawNote.updatedAt === "string" ? rawNote.updatedAt : null
        }];
      }
      const note = { flaggedParts, flaggedAt, entries };
      for (const key of ["flagEdits", "deletedEntries"]) {
        if (isPlainObj(rawNote[key])) {
          note[key] = Object.fromEntries(Object.entries(rawNote[key]).filter(([, t]) => Number.isSafeInteger(t) && t > 0));
        }
      }
      notes[String(qId)] = note;
    }
    const practiceSolved = {};
    for (const [k, v] of Object.entries(parsed.practiceSolved || {})) {
      if (!v) continue;
      if (isPlainObj(v) && v.unsolved === true) {
        practiceSolved[String(k)] = { unsolved: true };
        continue;
      }
      const rawDate = isPlainObj(v) ? v.solvedAt : (typeof v === "string" ? v : "");
      const solvedAt = typeof rawDate === "string" && DAY_KEY_RE.test(rawDate) ? rawDate : "";
      practiceSolved[String(k)] = { solvedAt };
    }
    const bookmarks = {};
    for (const [qId, rawBm] of Object.entries(parsed.bookmarks || {})) {
      if (!isPlainObj(rawBm)) continue;
      const savedAt = typeof rawBm.savedAt === "number" && Number.isFinite(rawBm.savedAt) ? rawBm.savedAt : 0;
      const dayKey = typeof rawBm.dayKey === "string" && DAY_KEY_RE.test(rawBm.dayKey) ? rawBm.dayKey : null;
      const parts = {};
      if (!dayKey && isPlainObj(rawBm.parts)) {
        for (const [pk, pv] of Object.entries(rawBm.parts)) {
          if (isPlainObj(pv)) {
            try { parts[String(pk)] = JSON.parse(JSON.stringify(pv)); } catch (_) {}
          }
        }
      }
      bookmarks[String(qId)] = { savedAt, dayKey, parts };
    }
    return { days, notes, practiceSolved, bookmarks };
  }

  function mergeSyncState(localRaw, remoteRaw) {
    const emptyState = () => ({ days: {}, notes: {}, practiceSolved: {}, bookmarks: {} });
    const local = sanitizeBackupState(localRaw) || emptyState();
    const remote = sanitizeBackupState(remoteRaw) || emptyState();

    const partProgressScore = (p) => {
      if (!p || typeof p !== "object") return 0;
      let score = p.status === "ok" ? 30 : p.status === "bad" ? 20 : 0;
      if (p.revealed) score += 10;
      score += Math.min(Number(p.attempts) || 0, 9);
      if (Array.isArray(p.userInputs) && p.userInputs.some(x => String(x || "").trim() !== "")) score += 1;
      return score;
    };

    const recordProgressScore = (rec) => {
      if (!rec || typeof rec !== "object") return 0;
      let score = rec.solveCelebrated ? 5 : 0;
      for (const p of Object.values(rec.parts || {})) {
        score += partProgressScore(p);
      }
      return score;
    };

    const cloneRecord = (rec) => {
      const clonedParts = {};
      for (const [pk, pv] of Object.entries(rec.parts || {})) {
        clonedParts[pk] = pv && typeof pv === "object" ? { ...pv } : pv;
      }
      return { ...rec, parts: clonedParts };
    };

    const days = {};
    const allDayKeys = new Set([...Object.keys(local.days || {}), ...Object.keys(remote.days || {})]);
    for (const dayKey of allDayKeys) {
      const lDay = local.days[dayKey] || {};
      const rDay = remote.days[dayKey] || {};
      const mergedDay = {};
      for (const cat of ["pure", "stats"]) {
        const lRec = lDay[cat] || null;
        const rRec = rDay[cat] || null;
        if (!lRec && !rRec) {
          if (lDay[cat] === null || rDay[cat] === null) mergedDay[cat] = null;
          continue;
        }
        if (!lRec) { mergedDay[cat] = cloneRecord(rRec); continue; }
        if (!rRec) { mergedDay[cat] = cloneRecord(lRec); continue; }
        if (lRec.questionId && rRec.questionId && lRec.questionId !== rRec.questionId) {
          mergedDay[cat] = recordProgressScore(rRec) > recordProgressScore(lRec)
            ? cloneRecord(rRec)
            : cloneRecord(lRec);
          continue;
        }
        const base = lRec.questionId ? lRec : rRec;
        const mergedRec = cloneRecord(base);
        const mergedParts = {};
        const partKeys = new Set([...Object.keys(lRec.parts || {}), ...Object.keys(rRec.parts || {})]);
        for (const pk of partKeys) {
          const lp = lRec.parts?.[pk];
          const rp = rRec.parts?.[pk];
          if (!lp) mergedParts[pk] = rp && typeof rp === "object" ? { ...rp } : rp;
          else if (!rp) mergedParts[pk] = lp && typeof lp === "object" ? { ...lp } : lp;
          else {
            const chosen = partProgressScore(rp) > partProgressScore(lp) ? rp : lp;
            mergedParts[pk] = chosen && typeof chosen === "object" ? { ...chosen } : chosen;
          }
        }
        mergedRec.parts = mergedParts;
        mergedRec.solveCelebrated = Boolean(lRec.solveCelebrated || rRec.solveCelebrated);
        const lRank = Number.isInteger(lRec.solveRank) && lRec.solveRank > 0 ? lRec.solveRank : null;
        const rRank = Number.isInteger(rRec.solveRank) && rRec.solveRank > 0 ? rRec.solveRank : null;
        if (lRank && rRank) mergedRec.solveRank = Math.min(lRank, rRank);
        else if (lRank || rRank) mergedRec.solveRank = lRank || rRank;
        else delete mergedRec.solveRank;
        mergedDay[cat] = mergedRec;
      }
      days[dayKey] = mergedDay;
    }

    const isEmptyPlaceholder = (e) =>
      !e.text && !e.part && (!e.tags || !e.tags.length) && !e.updatedAt;

    const pickNewerFlaggedAt = (a, b) => {
      if (a == null && b == null) return null;
      if (a == null) return b;
      if (b == null) return a;
      if (typeof a === "number" && typeof b === "number") return Math.max(a, b);
      return String(b) > String(a) ? b : a;
    };

    const pickEntry = (lEntry, rEntry) => {
      const lTime = parseNoteDateMs(lEntry.updatedAt);
      const rTime = parseNoteDateMs(rEntry.updatedAt);
      if (lTime !== rTime) return lTime > rTime ? lEntry : rEntry;
      if (!lEntry.text && rEntry.text) return rEntry;
      return lEntry;
    };

    const notes = {};
    const newestTimes = (a = {}, b = {}) => {
      const times = new Map(Object.entries(a));
      for (const [key, time] of Object.entries(b)) times.set(key, Math.max(times.get(key) || 0, time));
      return Object.fromEntries(times);
    };
    const allNoteIds = new Set([...Object.keys(local.notes || {}), ...Object.keys(remote.notes || {})]);
    for (const qId of allNoteIds) {
      const lNote = local.notes[qId];
      const rNote = remote.notes[qId];
      if (!lNote || !rNote) {
        notes[qId] = lNote || rNote;
        continue;
      }
      const flagEdits = newestTimes(lNote.flagEdits, rNote.flagEdits);
      const deletedEntries = newestTimes(lNote.deletedEntries, rNote.deletedEntries);
      const flaggedParts = [...new Set([...lNote.flaggedParts, ...rNote.flaggedParts])].filter(label => {
        if (!Object.hasOwn(flagEdits, label)) return true;
        return [lNote, rNote].some(n => n.flagEdits?.[label] === flagEdits[label] && n.flaggedParts.includes(label));
      });
      const flaggedAt = flaggedParts.length ? pickNewerFlaggedAt(lNote.flaggedAt, rNote.flaggedAt) : null;
      const byId = new Map();
      for (const e of lNote.entries || []) {
        byId.set(e.id, { ...e, tags: [...(e.tags || [])] });
      }
      for (const e of rNote.entries || []) {
        const clone = { ...e, tags: [...(e.tags || [])] };
        const existing = byId.get(e.id);
        byId.set(e.id, existing ? pickEntry(existing, clone) : clone);
      }
      const realEntries = [...byId.values()].filter(e => !isEmptyPlaceholder(e) &&
        !(Object.hasOwn(deletedEntries, e.id) && deletedEntries[e.id] >= parseNoteDateMs(e.updatedAt)));
      const entries = realEntries.length
        ? realEntries
        : [{ id: "1", kind: "mistake", part: "", tags: [], text: "", updatedAt: null }];
      notes[qId] = { flaggedParts, flaggedAt, entries };
      if (Object.keys(flagEdits).length) notes[qId].flagEdits = flagEdits;
      if (Object.keys(deletedEntries).length) notes[qId].deletedEntries = deletedEntries;
    }

    const practiceSolved = {};
    const allPracticeIds = new Set([
      ...Object.keys(local.practiceSolved || {}),
      ...Object.keys(remote.practiceSolved || {})
    ]);
    for (const qId of allPracticeIds) {
      const lVal = local.practiceSolved[qId];
      const rVal = remote.practiceSolved[qId];
      if (!lVal) { practiceSolved[qId] = { ...rVal }; continue; }
      if (!rVal) { practiceSolved[qId] = { ...lVal }; continue; }
      if (!lVal.unsolved && !rVal.unsolved) {
        const lAt = lVal.solvedAt || "";
        const rAt = rVal.solvedAt || "";
        practiceSolved[qId] = { solvedAt: rAt > lAt ? rAt : lAt };
      } else {
        practiceSolved[qId] = { ...lVal };
      }
    }

    const bookmarks = {};
    const allBookmarkIds = new Set([
      ...Object.keys(local.bookmarks || {}),
      ...Object.keys(remote.bookmarks || {})
    ]);
    for (const qId of allBookmarkIds) {
      const lBm = local.bookmarks[qId];
      const rBm = remote.bookmarks[qId];
      if (!lBm) {
        bookmarks[qId] = { savedAt: rBm.savedAt || 0, dayKey: rBm.dayKey || null, parts: cloneParts(rBm.parts) };
        continue;
      }
      if (!rBm) {
        bookmarks[qId] = { savedAt: lBm.savedAt || 0, dayKey: lBm.dayKey || null, parts: cloneParts(lBm.parts) };
        continue;
      }
      const dayKey = lBm.dayKey || rBm.dayKey || null;
      const mergedParts = {};
      if (!dayKey) {
        const pKeys = new Set([...Object.keys(lBm.parts || {}), ...Object.keys(rBm.parts || {})]);
        for (const pk of pKeys) {
          const lp = lBm.parts?.[pk];
          const rp = rBm.parts?.[pk];
          if (!lp) mergedParts[pk] = cloneParts(rp);
          else if (!rp) mergedParts[pk] = cloneParts(lp);
          else mergedParts[pk] = cloneParts(partProgressScore(rp) > partProgressScore(lp) ? rp : lp);
        }
      }
      bookmarks[qId] = {
        savedAt: Math.max(lBm.savedAt || 0, rBm.savedAt || 0),
        dayKey,
        parts: mergedParts
      };
    }

    return { days, notes, practiceSolved, bookmarks };
  }

  let syncRuntimeStatus = "idle";
  let syncInFlight = false;
  let syncDebounceTimer = null;
  let lastPullAt = 0;
  let syncBanksReady = false;

  function loadSyncMeta() {
    try {
      const raw = localStorage.getItem(SYNC_META_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object" || typeof parsed.token !== "string" || !parsed.token.trim()) {
        return null;
      }
      return {
        token: parsed.token.trim(),
        version: Number.isInteger(parsed.version) && parsed.version >= 0 ? parsed.version : 0,
        dirty: Boolean(parsed.dirty),
        updatedAt: typeof parsed.updatedAt === "number" && Number.isFinite(parsed.updatedAt) ? parsed.updatedAt : 0
      };
    } catch (_) {
      return null;
    }
  }

  function saveSyncMeta(meta) {
    try {
      localStorage.setItem(SYNC_META_KEY, JSON.stringify({
        token: meta.token,
        version: Number.isInteger(meta.version) && meta.version >= 0 ? meta.version : 0,
        dirty: Boolean(meta.dirty),
        updatedAt: typeof meta.updatedAt === "number" && Number.isFinite(meta.updatedAt) ? meta.updatedAt : 0
      }));
    } catch (_) {}
  }

  function clearSyncMeta() {
    try {
      localStorage.removeItem(SYNC_META_KEY);
    } catch (_) {}
  }

  function hasMeaningfulLocalState(st) {
    if (!st || typeof st !== "object") return false;
    if (Object.keys(st.bookmarks || {}).length || Object.keys(st.practiceSolved || {}).length) return true;
    for (const dayRec of Object.values(st.days || {})) {
      for (const cat of ["pure", "stats"]) {
        const rec = dayRec?.[cat];
        if (rec && (Object.keys(rec.parts || {}).length > 0 || rec.solveCelebrated)) {
          return true;
        }
      }
    }
    for (const note of Object.values(st.notes || {})) {
      if (!note) continue;
      if (note.deletedEntries || note.flagEdits) return true;
      if (Array.isArray(note.flaggedParts) && note.flaggedParts.length > 0) return true;
      if (Array.isArray(note.entries) && note.entries.some(e => e && (e.text || e.part || (e.tags && e.tags.length)))) {
        return true;
      }
    }
    return false;
  }

  function formatSyncTimestamp(ms) {
    if (!ms) return "";
    const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (diffSec < 15) return "just now";
    if (diffSec < 60) return `${diffSec}s ago`;
    if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
    if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
    return new Date(ms).toLocaleDateString();
  }

  function getOwnerSyncStatus() {
    const meta = loadSyncMeta();
    return {
      enabled: Boolean(meta?.token),
      status: syncRuntimeStatus,
      version: meta ? meta.version : 0,
      dirty: meta ? meta.dirty : false,
      updatedAt: meta ? meta.updatedAt : 0
    };
  }

  function renderOwnerSyncBar() {
    const statusEl = typeof document !== "undefined" && document.getElementById("owner-sync-status");
    if (!statusEl) return;
    const meta = loadSyncMeta();
    if (!meta) return;
    let label = "Cloud sync: Ready";
    let color = "var(--muted)";
    if (unsaved) {
      label = "Cloud sync: Paused until progress is saved";
      color = "var(--bad)";
    } else if (syncRuntimeStatus === "syncing") {
      label = "Cloud sync: Syncing…";
    } else if (syncRuntimeStatus === "auth_error") {
      label = "Cloud sync: Invalid token (re-link with #sync=TOKEN)";
      color = "var(--bad)";
    } else if (syncRuntimeStatus === "offline") {
      label = "Cloud sync: Offline (changes queued locally)";
    } else if (syncRuntimeStatus === "error") {
      label = "Cloud sync: Sync error (will retry)";
      color = "var(--bad)";
    } else if (meta.dirty) {
      label = "Cloud sync: Pending upload…";
    } else if (meta.version > 0 || syncRuntimeStatus === "synced") {
      const ago = formatSyncTimestamp(meta.updatedAt);
      label = `Cloud sync: Synced${ago ? ` · ${ago}` : ""}`;
      color = "var(--ok)";
    }
    statusEl.style.color = color;
    statusEl.textContent = label;
  }

  async function applySyncedState(nextState) {
    const cleanNext = sanitizeBackupState(JSON.parse(JSON.stringify(nextState)));
    if (JSON.stringify(state) === JSON.stringify(cleanNext)) return true;
    // Replacing state detaches the current editor's event handlers from its record.
    if (isEditableTarget(document.activeElement)) {
      document.activeElement.addEventListener("blur", () => syncPull({ force: true }), { once: true });
      return false;
    }
    if (!await saveState(false, cleanNext)) throw new Error("Could not save synced progress");
    updateMetaBar();
    if (document.getElementById("main-content")) renderCurrent();
    return true;
  }

  function canSyncSnapshot(meta) {
    try {
      return !unsaved && (db || localStorage.getItem(STORAGE_KEY) === savedSnapshot) &&
        loadSyncMeta()?.token === meta.token;
    } catch (_) {
      return false;
    }
  }

  const syncSections = ["days", "notes", "practiceSolved", "bookmarks"];

  function changedRecords(previous, current) {
    const changes = [];
    for (const section of syncSections) {
      const before = previous[section];
      const after = current[section];
      for (const id of new Set([...Object.keys(before), ...Object.keys(after)])) {
        if (JSON.stringify(before[id]) !== JSON.stringify(after[id])) {
          changes.push([section, id, after[id] ?? null]);
        }
      }
    }
    return changes;
  }

  function patchRecords(previous, changes) {
    const next = Object.fromEntries(syncSections.map(section => [section, { ...previous?.[section] }]));
    for (const [section, id, value] of changes) {
      if (!syncSections.includes(section) || typeof id !== "string" || id === "__proto__" ||
          (value !== null && (!value || typeof value !== "object" || Array.isArray(value)))) {
        throw new Error("Invalid sync record");
      }
      if (value === null) delete next[section][id];
      else next[section][id] = value;
    }
    return next;
  }

  function reconcile(local, remote, base) {
    const merged = mergeSyncState(local, remote);
    if (!base) return merged;
    // Only concurrent edits to the same record need the progress-aware merge.
    for (const section of syncSections) {
      for (const id of Object.keys(merged[section])) {
        const old = JSON.stringify(base[section][id]);
        let source;
        if (JSON.stringify(local[section][id]) === old) source = remote;
        else if (JSON.stringify(remote[section][id]) === old) source = local;
        else continue;
        if (Object.hasOwn(source[section], id)) merged[section][id] = source[section][id];
        else delete merged[section][id];
      }
    }
    return merged;
  }

  async function rememberCloud(version, snapshot) {
    const baseline = { version, state: snapshot };
    if (db) {
      const tx = db.transaction("progress", "readwrite");
      tx.objectStore("progress").put(baseline, "cloud");
      await transactionDone(tx);
    }
    cloud = baseline;
  }

  function uploadBatch(changes) {
    let bytes = 0;
    const rows = [];
    const encoder = new TextEncoder();
    for (const row of changes) {
      const size = encoder.encode(JSON.stringify(row)).length + 1;
      if (rows.length && bytes + size > 400000) break;
      rows.push(row);
      bytes += size;
    }
    return rows;
  }

  async function syncPush({ keepalive = false, retries = 2 } = {}) {
    const meta = loadSyncMeta();
    if (!meta || !meta.token || isLocalAnalyticsHost() || syncRuntimeStatus === "auth_error") return;
    if (db) await saving;
    if (syncInFlight || !canSyncSnapshot(meta)) return;
    if ((db && !cloud && !legacyServer) || (cloud && cloud.version !== meta.version)) {
      return syncPull({ force: true });
    }
    const sentRevision = revision;
    if (syncDebounceTimer) {
      clearTimeout(syncDebounceTimer);
      syncDebounceTimer = null;
    }

    const cleanState = sanitizeBackupState(JSON.parse(JSON.stringify(state)));
    const changes = cloud && changedRecords(cloud.state, cleanState);
    if (changes && !changes.length) {
      meta.dirty = false;
      saveSyncMeta(meta);
      syncRuntimeStatus = "synced";
      renderOwnerSyncBar();
      return;
    }
    const batch = changes && uploadBatch(changes);
    const body = JSON.stringify(batch ? { baseVersion: meta.version, changes: batch }
      : { baseVersion: meta.version, state: cleanState });

    syncInFlight = true;
    syncRuntimeStatus = "syncing";
    renderOwnerSyncBar();

    try {
      const res = await fetch(batch ? SYNC_ENDPOINT + "?since=" + meta.version : SYNC_ENDPOINT, {
        method: "PUT",
        mode: "cors",
        keepalive: Boolean(keepalive && body.length <= 60000),
        headers: {
          Authorization: "Bearer " + meta.token,
          "Content-Type": "application/json"
        },
        body
      });
      if (res.status === 401) {
        syncRuntimeStatus = "auth_error";
        return;
      }
      if (res.status === 409) {
        const data = await res.json().catch(() => ({}));
        if (!canSyncSnapshot(meta)) return;
        if (Array.isArray(data.changes)) {
          if (!retries) throw new Error("Sync conflict");
          syncInFlight = false;
          await syncPull({ force: true, retries: retries - 1 });
          return;
        }
        if (data.state && !await applySyncedState(mergeSyncState(state, data.state))) return;
        meta.version = Number.isInteger(data.version) && data.version >= 0 ? data.version : 0;
        meta.dirty = true;
        saveSyncMeta(meta);
        syncInFlight = false;
        if (retries > 0) {
          await syncPush({ keepalive: false, retries: retries - 1 });
          return;
        }
        syncRuntimeStatus = "error";
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!canSyncSnapshot(meta)) return;
      meta.version = Number.isInteger(data.version) && data.version >= 0 ? data.version : (meta.version + 1);
      meta.updatedAt = typeof data.updatedAt === "number" ? data.updatedAt : Date.now();
      if (batch) await rememberCloud(meta.version, patchRecords(cloud.state, batch));
      if (!canSyncSnapshot(meta)) return;
      meta.dirty = revision !== sentRevision || Boolean(batch && batch.length < changes.length);
      saveSyncMeta(meta);
      syncRuntimeStatus = meta.dirty ? "idle" : "synced";
      if (meta.dirty) {
        syncInFlight = false;
        await syncPush();
      }
    } catch (_) {
      meta.dirty = true;
      if (canSyncSnapshot(meta)) saveSyncMeta(meta);
      syncRuntimeStatus = (typeof navigator !== "undefined" && navigator.onLine === false) ? "offline" : "error";
    } finally {
      syncInFlight = false;
      if (syncRuntimeStatus === "syncing") syncRuntimeStatus = "idle";
      renderOwnerSyncBar();
    }
  }

  async function syncPull({ force = false, retries = 2 } = {}) {
    if (db) await saving;
    const meta = loadSyncMeta();
    if (!meta || !meta.token || isLocalAnalyticsHost() || syncInFlight || syncRuntimeStatus === "auth_error") return;
    if (!force && Date.now() - lastPullAt < 5000) return;

    if (pendingAnswer) {
      if (!await saveState()) return;
      meta.dirty = true;
    }
    if (!canSyncSnapshot(meta)) return;
    const startRevision = revision;
    lastPullAt = Date.now();
    syncInFlight = true;
    syncRuntimeStatus = "syncing";
    renderOwnerSyncBar();

    let nextAction = null;
    try {
      const base = cloud?.version === meta.version ? cloud : null;
      const res = await fetch(SYNC_ENDPOINT + "?since=" + (base?.version || 0), {
        method: "GET",
        mode: "cors",
        headers: { Authorization: "Bearer " + meta.token }
      });
      if (res.status === 401) {
        if (syncDebounceTimer) {
          clearTimeout(syncDebounceTimer);
          syncDebounceTimer = null;
        }
        syncRuntimeStatus = "auth_error";
        return;
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (!canSyncSnapshot(meta)) return;
      if (pendingAnswer && !await saveState()) return;
      if (revision !== startRevision) meta.dirty = true;
      const serverVersion = Number.isInteger(data.version) && data.version >= 0 ? data.version : 0;
      const serverUpdatedAt = typeof data.updatedAt === "number" ? data.updatedAt : 0;

      const incremental = Array.isArray(data.changes);
      if (!Number.isSafeInteger(data.version) || data.version < 0 || (!incremental && serverVersion && !data.state)) {
        throw new Error("Invalid sync response");
      }
      const previous = serverVersion >= meta.version ? base?.state : null;
      const remote = sanitizeBackupState(incremental ? patchRecords(previous, data.changes) : data.state || { days: {} });
      if (!remote) throw new Error("Invalid cloud progress");
      const local = sanitizeBackupState(state);
      if (!serverVersion) {
        meta.dirty = meta.dirty || hasMeaningfulLocalState(state);
      } else if (serverVersion !== meta.version || (incremental && !base)) {
        const preserve = meta.dirty || serverVersion < meta.version ||
          (incremental && !base && hasMeaningfulLocalState(local)) ||
          (!meta.version && hasMeaningfulLocalState(state)) ||
          (!incremental && !data.state.bookmarks && Object.keys(local.bookmarks).length);
        const next = preserve ? reconcile(local, remote, previous) : remote;
        meta.dirty = changedRecords(remote, next).length > 0;
        if (!await applySyncedState(next)) return;
      }
      if (incremental) {
        if (!base || serverVersion !== base.version) await rememberCloud(serverVersion, remote);
      } else cloud = null;
      legacyServer = !incremental;
      meta.version = serverVersion;
      meta.updatedAt = serverUpdatedAt;
      if (revision !== startRevision) meta.dirty = true;
      if (!canSyncSnapshot(meta)) return;
      saveSyncMeta(meta);
      if (meta.dirty) nextAction = "push";
      else syncRuntimeStatus = "synced";
    } catch (_) {
      syncRuntimeStatus = (typeof navigator !== "undefined" && navigator.onLine === false) ? "offline" : "error";
    } finally {
      syncInFlight = false;
      if (syncRuntimeStatus === "syncing") syncRuntimeStatus = "idle";
      renderOwnerSyncBar();
    }

    if (nextAction === "push") {
      await syncPush({ retries });
    }
  }

  function noteLocalStateChange() {
    const meta = loadSyncMeta();
    if (!meta || !meta.token || syncRuntimeStatus === "auth_error") return;
    meta.dirty = true;
    saveSyncMeta(meta);
    renderOwnerSyncBar();
    if (syncDebounceTimer) clearTimeout(syncDebounceTimer);
    syncDebounceTimer = setTimeout(() => {
      syncDebounceTimer = null;
      syncPush();
    }, 1200);
  }

  function enableOwnerSync(token) {
    const clean = typeof token === "string" ? token.trim() : "";
    if (!clean) return false;
    if (syncDebounceTimer) {
      clearTimeout(syncDebounceTimer);
      syncDebounceTimer = null;
    }
    cloud = null;
    legacyServer = false;
    saveSyncMeta({ token: clean, version: 0, dirty: false, updatedAt: 0 });
    syncRuntimeStatus = "idle";
    renderOwnerSyncBar();
    if (syncBanksReady) syncPull({ force: true });
    return true;
  }

  function disableOwnerSync() {
    if (syncDebounceTimer) {
      clearTimeout(syncDebounceTimer);
      syncDebounceTimer = null;
    }
    clearSyncMeta();
    cloud = null;
    if (db) db.transaction("progress", "readwrite").objectStore("progress").delete("cloud");
    syncRuntimeStatus = "idle";
    const bar = typeof document !== "undefined" && document.getElementById("owner-sync-bar");
    if (bar) bar.remove();
  }

  function consumeSyncHash() {
    const rawHash = typeof window !== "undefined" && window.location ? String(window.location.hash || "") : "";
    const match = rawHash.match(/^#sync=(.+)$/);
    if (!match) return false;
    if (typeof history !== "undefined" && typeof history.replaceState === "function") {
      history.replaceState(null, "", (window.location.pathname || "/") + (window.location.search || ""));
    }
    let token = match[1];
    try {
      token = decodeURIComponent(token);
    } catch (_) {}
    token = token.trim();
    if (token === "off" || token === "clear" || token === "disable") {
      disableOwnerSync();
    } else if (token) {
      enableOwnerSync(token);
    }
    return true;
  }

  function openOwnerSyncPrompt() {
    if (typeof document === "undefined") return;
    const existing = document.getElementById("owner-sync-prompt");
    if (existing) {
      existing.remove();
      return;
    }
    const linked = Boolean(loadSyncMeta()?.token);
    const box = document.createElement("div");
    box.id = "owner-sync-prompt";
    box.style.cssText =
      "position:fixed;right:16px;bottom:16px;z-index:9999;max-width:340px;width:calc(100vw - 32px);" +
      "padding:12px;border-radius:12px;background:var(--card);border:1px solid var(--line);" +
      "box-shadow:0 8px 28px rgba(0,0,0,0.18);font-family:var(--sans);font-size:0.85rem;";
    box.innerHTML = `
      <form id="owner-sync-form" style="display:flex;flex-direction:column;gap:8px;margin:0;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <strong>Cloud Sync</strong>
          <span style="color:${linked ? "var(--ok)" : "var(--muted)"};font-size:0.78rem;">${linked ? "Connected" : "Link this device"}</span>
        </div>
        <input type="password" id="owner-sync-input" autocomplete="off" autocapitalize="off" spellcheck="false"
          placeholder="Paste sync key or link"
          style="width:100%;box-sizing:border-box;padding:8px 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--ink);font:inherit;" />
        <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
          ${linked ? '<button type="button" class="btn btn-ghost" id="owner-sync-disconnect">Disconnect</button>' : ""}
          <button type="button" class="btn btn-ghost" id="owner-sync-cancel">Cancel</button>
          <button type="submit" class="btn btn-primary">Connect</button>
        </div>
      </form>
    `;
    document.body.appendChild(box);

    const input = box.querySelector("#owner-sync-input");
    const form = box.querySelector("#owner-sync-form");
    const cancelBtn = box.querySelector("#owner-sync-cancel");
    const disconnectBtn = box.querySelector("#owner-sync-disconnect");

    if (cancelBtn) cancelBtn.onclick = () => box.remove();
    if (disconnectBtn) {
      disconnectBtn.onclick = () => {
        disableOwnerSync();
        box.remove();
        if (currentTab === "calendar") renderCalendarView();
      };
    }
    if (form) {
      form.onsubmit = (e) => {
        e.preventDefault();
        let raw = (input ? input.value : "").trim();
        const urlMatch = raw.match(/#sync=(.+)$/i);
        if (urlMatch) {
          raw = urlMatch[1];
          try {
            raw = decodeURIComponent(raw);
          } catch (_) {}
          raw = raw.trim();
        }
        if (raw === "off" || raw === "clear" || raw === "disable") {
          disableOwnerSync();
        } else if (raw) {
          enableOwnerSync(raw);
        }
        box.remove();
        if (currentTab === "calendar") renderCalendarView();
      };
    }
    if (input) input.focus();
  }

  function renderCalendarDetail(dayKey) {
    const box = document.getElementById("cal-detail");
    if (dayKey < LAUNCH_DAY_KEY) {
      box.innerHTML = `<p style="color:var(--muted);font-family:var(--sans);font-size:0.9rem;">No questions available before ${LAUNCH_DAY_KEY}.</p>`;
      return;
    }
    if (dayKey > getStudyDayKey()) {
      box.innerHTML = `<p style="color:var(--muted);font-family:var(--sans);font-size:0.9rem;">Unlocks on ${escapeHtml(dayKey)} at 6:00 AM SGT.</p>`;
      return;
    }
    const rec = state.days[dayKey];
    const renderLink = (cat, label) => {
      const saved = rec?.[cat];
      const q = (saved?.questionId && window.H2_QUESTIONS.find(x => x.id === saved.questionId))
        || computeScheduledQuestion(dayKey, cat);
      if (!q) return "";
      const calSt = saved ? getCalendarStatus(q, saved) : { cls: "incomplete", label: "Incomplete" };
      return `<button class="btn" data-open="${cat}">${label}: ${q.school} ${q.qNum} (${calSt.label})</button>`;
    };
    box.innerHTML = `
      <div class="animate-in" style="padding:12px;border-radius:10px;background:var(--bg);font-family:var(--sans);">
        <div style="font-weight:700;margin-bottom:8px;">${dayKey}</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${renderLink("pure", "Pure")}
          ${renderLink("stats", "Stats")}
        </div>
      </div>
    `;
    box.querySelectorAll("button[data-open]").forEach(b => {
      b.onclick = () => {
        const cat = b.dataset.open;
        if (dayKey === getStudyDayKey()) {
          switchTab(cat);
          return;
        }
        const q = getDailyQuestion(dayKey, cat);
        const dayRec = getDayRecord(dayKey);
        renderQuestionView(q, dayRec[cat], { dayKey });
      };
    });
  }

  // -------------------- 9. MISTAKE LOG & FLAGGED QUESTIONS VIEW --------------------
  function parseNoteDateMs(dateStr) {
    if (!dateStr) return 0;
    const parts = String(dateStr).split("/");
    if (parts.length === 3) {
      const [d, m, y] = parts.map(Number);
      if (y && m && d) return new Date(y, m - 1, d).getTime();
    }
    const parsed = Date.parse(dateStr);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function getQuestionTimestamp(qId, nd, nonEmpty) {
    if (nd.flaggedAt) return nd.flaggedAt;
    const dates = (nonEmpty || []).map(e => parseNoteDateMs(e.updatedAt)).filter(Boolean);
    if (dates.length) return Math.max(...dates);
    let latestDayMs = 0;
    for (const [dayKey, dayRec] of Object.entries(state.days || {})) {
      if (dayRec?.pure?.questionId === qId || dayRec?.stats?.questionId === qId) {
        const ms = Date.parse(dayKey);
        if (ms > latestDayMs) latestDayMs = ms;
      }
    }
    return latestDayMs;
  }

  function renderMistakeLogView() {
    setPageTitle("Study Log");
    syncUrlQuestion(null);
    activeQuestionId = null;
    syncOpenDrawers();
    syncFeedbackContext();
    const main = document.getElementById("main-content");
    const openQuestionForPractice = (q, focusFlaggedParts = null) => {
      const hasFocus = Array.isArray(focusFlaggedParts) && focusFlaggedParts.length > 0;
      practiceSubMode = "questions";
      randomQuestion = q;
      randomState = makePracticeState(q.id, focusFlaggedParts);
      if (hasFocus) trackEvent({ type: "event", name: "focus_mode" });
      switchTab("random", true);
    };

    // 0. Collect bookmarked questions to finish later
    const bookmarkedItems = Object.entries(state.bookmarks || {})
      .map(([qId, bm]) => {
        const q = window.H2_QUESTIONS.find(x => x.id === qId);
        if (!q) return null;
        const parts = bm.dayKey
          ? (state.days?.[bm.dayKey]?.[q.category]?.parts || bm.parts || {})
          : (bm.parts || {});
        let doneParts = 0;
        let touchedParts = 0;
        for (let i = 0; i < q.parts.length; i++) {
          const p = parts[i];
          if (!p) continue;
          if (p.status === "ok" || p.status === "bad") doneParts++;
          if (p.attempts > 0 || p.revealed || (Array.isArray(p.userInputs) && p.userInputs.some(s => String(s || "").trim() !== ""))) {
            touchedParts++;
          }
        }
        let progressText = "Not started";
        if (doneParts > 0) progressText = `${doneParts}/${q.parts.length} parts done`;
        else if (touchedParts > 0) progressText = "In progress";
        else if (isPracticeSolved(q.id) || getQuestionHistoryStatus(q.id) === "solved") progressText = "Solved";
        const dateLabel = bm.savedAt ? new Date(bm.savedAt).toLocaleDateString("en-SG") : "";
        return { qId, q, bm, progressText, dateLabel };
      })
      .filter(Boolean)
      .sort((a, b) => (b.bm.savedAt || 0) - (a.bm.savedAt || 0));
    const isBookmarksOpen = bookmarksPanelOpen !== null ? bookmarksPanelOpen : bookmarkedItems.length > 0;

    // 1. Collect flagged questions
    const flaggedItems = Object.keys(state.notes || {})
      .map(qId => {
        const q = window.H2_QUESTIONS.find(x => x.id === qId);
        if (!q) return null;
        const nd = getQuestionNoteData(qId);
        if (!nd.flaggedParts || !nd.flaggedParts.length) return null;
        const nonEmpty = getNonEmptyEntries(nd);
        const ts = getQuestionTimestamp(qId, nd, nonEmpty);
        const dateLabel = ts ? new Date(ts).toLocaleDateString("en-SG") : "";
        return { qId, q, nd, ts, dateLabel };
      })
      .filter(Boolean);

    flaggedItems.sort((a, b) => {
      if (flaggedSort === "date-asc") return a.ts - b.ts;
      if (flaggedSort === "topic-asc") return (a.q.topics?.[0] || "").localeCompare(b.q.topics?.[0] || "");
      if (flaggedSort === "school-asc") return (a.q.school || "").localeCompare(b.q.school || "");
      return b.ts - a.ts; // date-desc default
    });

    // 2. Collect written study log entries (mistakes vs notes)
    const allNoteItems = Object.keys(state.notes || {})
      .map(qId => {
        const nd = getQuestionNoteData(qId);
        const nonEmpty = getNonEmptyEntries(nd);
        return [qId, nd, nonEmpty];
      })
      .filter(([_, __, nonEmpty]) => nonEmpty.length > 0);

    const mistakeQuestionItems = allNoteItems
      .map(([qId, nd, nonEmpty]) => [qId, nd, nonEmpty.filter(e => e.kind !== "note")])
      .filter(([_, __, list]) => list.length > 0);
    const noteQuestionItems = allNoteItems
      .map(([qId, nd, nonEmpty]) => [qId, nd, nonEmpty.filter(e => e.kind === "note")])
      .filter(([_, __, list]) => list.length > 0);

    if (!allNoteItems.length && !bookmarkedItems.length && !flaggedItems.length) {
      logQuery = logTopic = "";
      mistakeTagFilter = "all";
      main.innerHTML = `<div class="card empty-state">
        <h2>Your Study Log is empty</h2>
        <p>Bookmark a question, flag a part or write a note to find it here later.</p>
        <button class="btn btn-primary" id="log-pure">Today's Pure</button>
        <button class="btn" id="log-stats">Today's Statistics</button>
      </div>`;
      main.querySelector("#log-pure").onclick = () => switchTab("pure");
      main.querySelector("#log-stats").onclick = () => switchTab("stats");
      return;
    }
    const modeBaseItems = studyLogMode === "mistakes"
      ? mistakeQuestionItems
      : studyLogMode === "notes"
        ? noteQuestionItems
        : allNoteItems;

    const tagCounts = Object.create(null);
    if (studyLogMode !== "notes") {
      for (const [_, __, list] of mistakeQuestionItems) {
        for (const tag of new Set(list.flatMap(entry => entry.tags))) {
          tagCounts[tag] = (tagCounts[tag] || 0) + 1;
        }
      }
    }
    const topTags = Object.entries(tagCounts).sort((a, b) => b[1] - a[1]);

    if (mistakeTagFilter !== "all" && !tagCounts[mistakeTagFilter]) {
      mistakeTagFilter = "all";
    }

    const questions = new Map(window.H2_QUESTIONS.map(q => [q.id, q]));
    const topics = [...new Set(allNoteItems.flatMap(([id]) => questions.get(id)?.topics || []))].sort();
    if (!topics.includes(logTopic)) logTopic = "";

    const bookmarksPanelHtml = `
      <div class="flagged-panel bookmarks-panel">
        <div class="flagged-panel-head">
          <button type="button" class="flagged-toggle-btn" id="bookmarks-toggle" aria-expanded="${isBookmarksOpen ? "true" : "false"}">
            <span class="flagged-chevron">${isBookmarksOpen ? "▾" : "▸"}</span>
            <span>${bookmarkIconSvg(true)} Bookmarked (${bookmarkedItems.length})</span>
          </button>
        </div>
        ${isBookmarksOpen ? `
          <div class="flagged-list" id="bookmarks-list">
            ${bookmarkedItems.map(item => `
              <div class="flagged-item">
                <div class="flagged-item-main" data-resume-bm="${item.q.id}">
                  <div class="flagged-item-topics">${(item.q.topics || []).join(" • ") || "General"}</div>
                  <div class="flagged-item-title-row">
                    <strong class="q-source">${item.q.school} • ${item.q.paper} • ${item.q.qNum}</strong>
                    <span class="bookmark-progress-pill">${escapeHtml(item.progressText)}</span>
                    ${item.bm.dayKey ? `<span class="bookmark-day-pill">Daily &middot; ${formatShortDate(item.bm.dayKey)}</span>` : ""}
                  </div>
                </div>
                <div class="flagged-item-actions">
                  ${item.dateLabel ? `<small class="flagged-item-date">${escapeHtml(item.dateLabel)}</small>` : ""}
                  <button type="button" class="flagged-jump-btn" data-resume-bm="${item.q.id}">Resume →</button>
                  <button type="button" class="flagged-unflag-btn" data-remove-bm="${item.q.id}" title="Remove bookmark">×</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>
    `;

    const flaggedPanelHtml = `
      <div class="flagged-panel">
        <div class="flagged-panel-head">
          <button type="button" class="flagged-toggle-btn" id="flagged-toggle" aria-expanded="${flaggedPanelOpen ? "true" : "false"}">
            <span class="flagged-chevron">${flaggedPanelOpen ? "▾" : "▸"}</span>
            <span>${flagIconSvg(true)} Flagged Questions (${flaggedItems.length})</span>
          </button>
          ${flaggedItems.length > 1 ? `
            <select id="flagged-sort" class="flagged-sort-select" aria-label="Sort flagged questions">
              <option value="date-desc" ${flaggedSort === "date-desc" ? "selected" : ""}>Date: Newest</option>
              <option value="date-asc" ${flaggedSort === "date-asc" ? "selected" : ""}>Date: Oldest</option>
              <option value="topic-asc" ${flaggedSort === "topic-asc" ? "selected" : ""}>Topic: A–Z</option>
              <option value="school-asc" ${flaggedSort === "school-asc" ? "selected" : ""}>School: A–Z</option>
            </select>
          ` : ""}
        </div>
        ${flaggedPanelOpen ? `
          <div class="flagged-list" id="flagged-list">
            ${flaggedItems.map(item => `
              <div class="flagged-item">
                <div class="flagged-item-main" data-jump="${item.q.id}">
                  <div class="flagged-item-topics">${(item.q.topics || []).join(" • ") || "General"}</div>
                  <div class="flagged-item-title-row">
                    <strong class="q-source">${item.q.school} • ${item.q.paper} • ${item.q.qNum}</strong>
                    ${item.nd.flaggedParts.map(p => `<span class="mistake-flag-pill">${flagIconSvg(true)} Part ${escapeHtml(p)}</span>`).join("")}
                  </div>
                </div>
                <div class="flagged-item-actions">
                  ${item.dateLabel ? `<small class="flagged-item-date">${escapeHtml(item.dateLabel)}</small>` : ""}
                  <button type="button" class="flagged-jump-btn" data-jump="${item.q.id}">Practice →</button>
                  <button type="button" class="flagged-unflag-btn" data-unflag="${item.q.id}" title="Unflag this question">×</button>
                </div>
              </div>
            `).join("")}
          </div>
        ` : ""}
      </div>
    `;

    const modeTabsHtml = `
      <div class="study-log-tabs" role="tablist" aria-label="Study log view">
        <button type="button" class="study-log-tab ${studyLogMode === "mistakes" ? "selected" : ""}" data-log-mode="mistakes">Mistakes (${mistakeQuestionItems.length})</button>
        <button type="button" class="study-log-tab ${studyLogMode === "notes" ? "selected" : ""}" data-log-mode="notes">Notes (${noteQuestionItems.length})</button>
        <button type="button" class="study-log-tab ${studyLogMode === "all" ? "selected" : ""}" data-log-mode="all">All (${allNoteItems.length})</button>
      </div>
    `;

    const tagFilterHtml = (studyLogMode !== "notes" && topTags.length) ? `
      <div class="error-tags" style="margin-bottom:14px;">
        <button type="button" class="err-chip ${mistakeTagFilter === "all" ? "selected" : ""}" data-tag-filter="all">All (${modeBaseItems.length})</button>
        ${topTags.map(([tag, cnt]) => `<button type="button" class="err-chip ${mistakeTagFilter === tag ? "selected" : ""}" data-tag-filter="${escapeHtml(tag)}">${escapeHtml(tag)} (${cnt})</button>`).join("")}
      </div>
    ` : "";

    main.innerHTML = `
      <div class="card animate-in">
        <div class="q-header">
          <div class="q-source">Study Log</div>
          <small style="color:var(--muted);font-family:var(--sans);">${allNoteItems.length} logged question${allNoteItems.length === 1 ? "" : "s"}</small>
        </div>
        ${bookmarkedItems.length ? bookmarksPanelHtml : ""}
        ${flaggedItems.length ? flaggedPanelHtml : ""}
        ${modeTabsHtml}
        ${modeBaseItems.length ? `<div class="log-search">
          <input type="search" id="log-query" aria-label="Search study entries" placeholder="Search notes, questions or errors">
          <select class="q-jump-select" id="log-topic" aria-label="Study Log topic">
            <option value="">All topics</option>
            ${topics.map(t => `<option>${escapeHtml(t)}</option>`).join("")}
          </select>
        </div>` : ""}
        ${tagFilterHtml}
        <div id="log-results" role="status"></div>
        <div id="mistakes-list"></div>
      </div>
    `;

    const bmToggleBtn = main.querySelector("#bookmarks-toggle");
    if (bmToggleBtn) {
      bmToggleBtn.onclick = () => {
        bookmarksPanelOpen = !isBookmarksOpen;
        renderMistakeLogView();
      };
    }

    main.querySelectorAll("[data-resume-bm]").forEach(el => {
      el.onclick = () => {
        const qId = el.dataset.resumeBm;
        const q = window.H2_QUESTIONS.find(x => x.id === qId);
        const bm = state.bookmarks?.[qId];
        if (!q) return;
        if (bm?.dayKey) {
          if (bm.dayKey === getStudyDayKey()) {
            switchTab(q.category);
            return;
          }
          const dq = getDailyQuestion(bm.dayKey, q.category);
          const dRec = getDayRecord(bm.dayKey);
          if (dq && dq.id === q.id && dRec?.[q.category]) {
            currentTab = q.category;
            document.body.dataset.theme = q.category;
            document.querySelectorAll(".tab-btn").forEach(b => {
              const active = b.dataset.tab === q.category;
              b.classList.toggle("active", active);
              b.setAttribute("aria-selected", active ? "true" : "false");
            });
            renderQuestionView(dq, dRec[q.category], { dayKey: bm.dayKey });
            return;
          }
        }
        openQuestionForPractice(q);
      };
    });

    main.querySelectorAll("[data-remove-bm]").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        removeBookmark(btn.dataset.removeBm);
        renderMistakeLogView();
      };
    });

    const toggleBtn = main.querySelector("#flagged-toggle");
    if (toggleBtn) {
      toggleBtn.onclick = () => {
        flaggedPanelOpen = !flaggedPanelOpen;
        renderMistakeLogView();
      };
    }

    const sortSel = main.querySelector("#flagged-sort");
    if (sortSel) {
      sortSel.onchange = (e) => {
        flaggedSort = e.target.value;
        renderMistakeLogView();
      };
    }

    main.querySelectorAll("[data-jump]").forEach(el => {
      el.onclick = () => {
        const q = window.H2_QUESTIONS.find(x => x.id === el.dataset.jump);
        if (q) {
          const nd = getQuestionNoteData(q.id);
          openQuestionForPractice(q, nd.flaggedParts);
        }
      };
    });

    main.querySelectorAll("[data-unflag]").forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        const qId = btn.dataset.unflag;
        const nd = getQuestionNoteData(qId);
        for (const label of nd.flaggedParts) (nd.flagEdits ??= {})[label] = Date.now();
        nd.flaggedParts = [];
        nd.flaggedAt = null;
        state.notes[qId] = nd;
        saveState();
        renderMistakeLogView();
      };
    });

    main.querySelectorAll("[data-log-mode]").forEach(btn => {
      btn.onclick = () => {
        studyLogMode = btn.dataset.logMode;
        mistakeTagFilter = "all";
        renderMistakeLogView();
      };
    });

    main.querySelectorAll("[data-tag-filter]").forEach(btn => {
      btn.onclick = () => {
        mistakeTagFilter = btn.dataset.tagFilter;
        renderMistakeLogView();
      };
    });

    const list = main.querySelector("#mistakes-list");
    const search = main.querySelector("#log-query");
    const topic = main.querySelector("#log-topic");
    const rows = [];
    function filterLog() {
      logQuery = search.value;
      logTopic = topic.value;
      const terms = logQuery.trim().toLowerCase().split(/\s+/);
      let count = 0;
      for (const { div, q, entries } of rows) {
        let visible = false;
        for (const { sub, text, tags } of entries) {
          sub.hidden = (logTopic && !q.topics.includes(logTopic))
            || (mistakeTagFilter !== "all" && !tags.includes(mistakeTagFilter))
            || !terms.every(term => text.includes(term));
          if (!sub.hidden) visible = true;
        }
        div.hidden = !visible;
        if (visible) count++;
      }
      const filtering = logQuery.trim() || logTopic || mistakeTagFilter !== "all";
      const results = main.querySelector("#log-results");
      results.textContent = filtering ? `${count} matching question${count === 1 ? "" : "s"}` : "";
      if (!count) results.textContent = "No matching entries.";
    }
    if (search) {
      search.value = logQuery;
      topic.value = logTopic;
      search.oninput = topic.onchange = filterLog;
    }
    if (!modeBaseItems.length) {
      const emptyMsg = studyLogMode === "notes"
        ? "Choose Add a note below a daily question to save a method or formula."
        : "Choose Log a mistake below a daily question to record what went wrong.";
      list.innerHTML = `<p style="color:var(--muted);font-family:var(--sans);font-size:0.88rem;">${emptyMsg}</p>`;
      return;
    }

    modeBaseItems.forEach(([qId, nd, nonEmpty]) => {
      const q = questions.get(qId);
      if (!q) return;
      const div = document.createElement("div");
      div.className = "mistake-entry";
      const latest = Math.max(0, ...nonEmpty.map(e => parseNoteDateMs(e.updatedAt)));
      const latestDate = latest ? new Date(latest).toLocaleDateString("en-SG") : "";
      div.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <strong class="q-source">${q.school} • ${q.paper} • ${q.qNum}</strong>
            ${(nd.flaggedParts || []).map(p => `<span class="mistake-flag-pill">${flagIconSvg(true)} Part ${escapeHtml(p)}</span>`).join("")}
          </div>
          <small style="color:var(--muted);font-family:var(--sans);">${escapeHtml(latestDate)}</small>
        </div>
        <div class="mistake-subentries"></div>
        <button class="btn" data-revise="${q.id}">Practice Question Again →</button>
      `;

      const subWrap = div.querySelector(".mistake-subentries");
      const entries = [];
      rows.push({ div, q, entries });
      const source = [q.school, q.paper, q.qNum, ...q.topics, q.stem, ...q.parts.map(p => p.prompt)].join(" ");
      nonEmpty.forEach(entry => {
        const sub = document.createElement("div");
        sub.className = "mistake-subentry";
        const tags = entry.kind === "note" ? [] : entry.tags;
        entries.push({ sub, tags, text: [source, entry.text, entry.part, ...tags].join(" ").toLowerCase() });

        const renderReadMode = () => {
          const isNote = entry.kind === "note";
          sub.innerHTML = `
            <div class="mistake-subentry-head">
              <div class="error-tags" style="margin-bottom:0;">
                ${isNote ? `<span class="study-note-pill">Note</span>` : ""}
                ${entry.part ? `<span class="mistake-part-pill">Part ${escapeHtml(entry.part)}</span>` : ""}
                ${!isNote ? (entry.tags || []).map(t => `<span class="err-chip selected">${escapeHtml(t)}</span>`).join("") : ""}
              </div>
              <div class="mistake-entry-actions">
                <button type="button" class="mistake-action-btn" data-edit-entry>Edit</button>
                <button type="button" class="mistake-action-btn danger" data-del-entry title="Delete this note">×</button>
              </div>
            </div>
            <p class="mistake-note-text" style="margin:6px 0 10px;font-family:var(--sans);white-space:pre-wrap;"></p>
          `;
          const noteP = sub.querySelector(".mistake-note-text");
          if (entry.text && entry.text.trim()) noteP.innerHTML = renderSafeUserMath(entry.text);
          else noteP.innerHTML = "<em>(No text note)</em>";

          sub.querySelector("[data-edit-entry]").onclick = () => renderEditMode();
          sub.querySelector("[data-del-entry]").onclick = () => {
            const fresh = getQuestionNoteData(qId);
            (fresh.deletedEntries ??= {})[entry.id] = Date.now();
            const idx = fresh.entries.findIndex(e => e.id === entry.id && e.text === entry.text);
            if (idx >= 0) fresh.entries.splice(idx, 1);
            else {
              const fallbackIdx = fresh.entries.findIndex(e => e.id === entry.id);
              if (fallbackIdx >= 0) fresh.entries.splice(fallbackIdx, 1);
            }
            if (!fresh.entries.length) {
              fresh.entries = [{ id: "1", kind: "mistake", part: "", tags: [], text: "", updatedAt: null }];
            }
            state.notes[qId] = fresh;
            saveState();
            renderMistakeLogView();
          };
        };

        const renderEditMode = () => {
          let draftKind = entry.kind === "note" ? "note" : "mistake";
          let draftPart = entry.part || "";
          const draftTags = new Set(entry.tags || []);
          const showPartRow = q.parts.length > 1;
          sub.innerHTML = `
            <div class="mistake-inline-editor">
              <div style="display:flex;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;">
                <div class="note-kind-toggle" role="group" aria-label="Entry type">
                  <button type="button" class="note-kind-pill ${draftKind !== "note" ? "selected" : ""}" data-kind="mistake">Mistake</button>
                  <button type="button" class="note-kind-pill ${draftKind === "note" ? "selected-note" : ""}" data-kind="note">Note</button>
                </div>
                ${showPartRow ? `
                  <div class="note-part-row">
                    <span class="note-part-label">Part</span>
                    <button type="button" class="note-part-pill ${!draftPart ? "selected" : ""}" data-part="">All</button>
                    ${q.parts.map(p => `<button type="button" class="note-part-pill ${draftPart === p.label ? "selected" : ""}" data-part="${p.label}">${p.label}</button>`).join("")}
                  </div>
                ` : ""}
              </div>
              <div class="error-tags" style="display:${draftKind === "note" ? "none" : "flex"};">
                ${ERROR_TAGS.map(tag => `<button type="button" class="err-chip ${draftTags.has(tag) ? "selected" : ""}" data-tag="${tag}">${tag}</button>`).join("")}
              </div>
              <textarea class="notes-textarea" placeholder="Amend your note (supports $LaTeX$)..."></textarea>
              <div class="note-math-preview" style="display:none;"></div>
              <div class="controls-row" style="margin-top:8px;">
                <button type="button" class="btn btn-primary" data-save-edit>Save</button>
                <button type="button" class="btn" data-cancel-edit>Cancel</button>
              </div>
            </div>
          `;
          const ta = sub.querySelector("textarea");
          const tagsRow = sub.querySelector(".error-tags");
          const preview = sub.querySelector(".note-math-preview");
          const syncPreview = (val) => {
            if (hasMathDelimiters(val)) {
              preview.innerHTML = renderSafeUserMath(val);
              preview.style.display = "block";
            } else {
              preview.innerHTML = "";
              preview.style.display = "none";
            }
          };
          ta.value = entry.text || "";
          syncPreview(ta.value);
          attachDollarAutoPair(ta, (val) => syncPreview(val));
          ta.oninput = (e) => syncPreview(e.target.value);

          sub.querySelectorAll(".note-kind-pill").forEach(btn => {
            btn.onclick = () => {
              draftKind = btn.dataset.kind === "note" ? "note" : "mistake";
              const nowNote = draftKind === "note";
              sub.querySelectorAll(".note-kind-pill").forEach(b => {
                b.classList.toggle("selected", !nowNote && b.dataset.kind === "mistake");
                b.classList.toggle("selected-note", nowNote && b.dataset.kind === "note");
              });
              tagsRow.style.display = nowNote ? "none" : "flex";
            };
          });
          sub.querySelectorAll(".note-part-pill").forEach(btn => {
            btn.onclick = () => {
              draftPart = btn.dataset.part || "";
              sub.querySelectorAll(".note-part-pill").forEach(b => b.classList.toggle("selected", b === btn));
            };
          });
          sub.querySelectorAll(".err-chip").forEach(chip => {
            chip.onclick = () => {
              const t = chip.dataset.tag;
              if (draftTags.has(t)) draftTags.delete(t);
              else draftTags.add(t);
              chip.classList.toggle("selected");
            };
          });
          sub.querySelector("[data-cancel-edit]").onclick = () => renderReadMode();
          sub.querySelector("[data-save-edit]").onclick = () => {
            const fresh = getQuestionNoteData(qId);
            const target = fresh.entries.find(e => e.id === entry.id && e.text === entry.text)
              || fresh.entries.find(e => e.id === entry.id);
            if (target) {
              target.kind = draftKind;
              target.part = draftPart;
              target.tags = Array.from(draftTags);
              target.text = ta.value;
              target.updatedAt = new Date().toISOString();
            }
            state.notes[qId] = fresh;
            saveState();
            renderMistakeLogView();
          };
          ta.focus();
        };

        renderReadMode();
        subWrap.appendChild(sub);
      });

      div.querySelector("[data-revise]").onclick = () => openQuestionForPractice(q);
      list.appendChild(div);
    });
    filterLog();
  }

  // -------------------- 10. NAVIGATION, MF27 & TIMER --------------------
  const MF26_SECTIONS = [
    {
      title: "Pure: Algebra, Series & Maclaurin",
      items: [
        "Quadratic roots: $ax^2 + bx + c = 0 \\implies x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$",
        "Arithmetic: $u_n = a + (n-1)d$, $S_n = \\frac{n}{2}(2a + (n-1)d)$",
        "Geometric: $u_n = ar^{n-1}$, $S_n = \\frac{a(1-r^n)}{1-r}$, $S_\\infty = \\frac{a}{1-r}$ ($|r|<1$)",
        "Power sums: $\\sum_{r=1}^n r = \\frac{n(n+1)}{2}$, $\\sum_{r=1}^n r^2 = \\frac{n(n+1)(2n+1)}{6}$, $\\sum_{r=1}^n r^3 = \\frac{n^2(n+1)^2}{4}$",
        "$(1+x)^n = 1 + nx + \\frac{n(n-1)}{2!}x^2 + \\dots + \\frac{n(n-1)\\dots(n-r+1)}{r!}x^r + \\dots$ ($|x|<1$)",
        "$e^x = 1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\dots$ (all $x$)",
        "$\\sin x = x - \\frac{x^3}{3!} + \\frac{x^5}{5!} - \\dots$, $\\cos x = 1 - \\frac{x^2}{2!} + \\frac{x^4}{4!} - \\dots$ (all $x$)",
        "$\\ln(1+x) = x - \\frac{x^2}{2} + \\frac{x^3}{3} - \\dots$ ($-1 < x \\le 1$)",
        "$\\tan^{-1} x = x - \\frac{x^3}{3} + \\frac{x^5}{5} - \\dots$ ($|x| \\le 1$)"
      ]
    },
    {
      title: "Pure: Trigonometry",
      items: [
        "Pythagorean: $\\cos^2 A + \\sin^2 A = 1$, $1 + \\tan^2 A = \\sec^2 A$, $\\cot^2 A + 1 = \\csc^2 A$",
        "$\\sin(A \\pm B) = \\sin A \\cos B \\pm \\cos A \\sin B$",
        "$\\cos(A \\pm B) = \\cos A \\cos B \\mp \\sin A \\sin B$",
        "$\\tan(A \\pm B) = \\frac{\\tan A \\pm \\tan B}{1 \\mp \\tan A \\tan B}$",
        "$\\sin 2A = 2\\sin A\\cos A$, $\\cos 2A = \\cos^2 A - \\sin^2 A = 2\\cos^2 A - 1 = 1 - 2\\sin^2 A$, $\\tan 2A = \\frac{2\\tan A}{1-\\tan^2 A}$",
        "Factor: $\\sin P \\pm \\sin Q = 2\\sin\\left(\\frac{P \\pm Q}{2}\\right)\\cos\\left(\\frac{P \\mp Q}{2}\\right)$",
        "Factor: $\\cos P + \\cos Q = 2\\cos\\left(\\frac{P+Q}{2}\\right)\\cos\\left(\\frac{P-Q}{2}\\right)$, $\\cos P - \\cos Q = -2\\sin\\left(\\frac{P+Q}{2}\\right)\\sin\\left(\\frac{P-Q}{2}\\right)$",
        "$a\\sin\\theta + b\\cos\\theta = R\\sin(\\theta + \\alpha)$ with $R = \\sqrt{a^2+b^2}$, $\\tan\\alpha = \\frac{b}{a}$"
      ]
    },
    {
      title: "Pure: Differentiation",
      items: [
        "$\\frac{\\mathrm{d}}{\\mathrm{d}x}(\\tan x) = \\sec^2 x$, $\\frac{\\mathrm{d}}{\\mathrm{d}x}(\\sec x) = \\sec x \\tan x$",
        "$\\frac{\\mathrm{d}}{\\mathrm{d}x}(\\csc x) = -\\csc x \\cot x$, $\\frac{\\mathrm{d}}{\\mathrm{d}x}(\\cot x) = -\\csc^2 x$",
        "$\\frac{\\mathrm{d}}{\\mathrm{d}x}(\\sin^{-1} x) = \\frac{1}{\\sqrt{1-x^2}}$, $\\frac{\\mathrm{d}}{\\mathrm{d}x}(\\cos^{-1} x) = -\\frac{1}{\\sqrt{1-x^2}}$, $\\frac{\\mathrm{d}}{\\mathrm{d}x}(\\tan^{-1} x) = \\frac{1}{1+x^2}$"
      ]
    },
    {
      title: "Pure: Integration",
      items: [
        "$\\int \\tan x\\,\\mathrm{d}x = \\ln|\\sec x| + c$, $\\int \\cot x\\,\\mathrm{d}x = \\ln|\\sin x| + c$",
        "$\\int \\sec x\\,\\mathrm{d}x = \\ln|\\sec x + \\tan x| + c$, $\\int \\csc x\\,\\mathrm{d}x = -\\ln|\\csc x + \\cot x| + c$",
        "$\\int \\frac{1}{x^2+a^2}\\,\\mathrm{d}x = \\frac{1}{a}\\tan^{-1}\\left(\\frac{x}{a}\\right) + c$, $\\int \\frac{1}{\\sqrt{a^2-x^2}}\\,\\mathrm{d}x = \\sin^{-1}\\left(\\frac{x}{a}\\right) + c$ ($|x|<a$)",
        "$\\int \\frac{1}{x^2-a^2}\\,\\mathrm{d}x = \\frac{1}{2a}\\ln\\left|\\frac{x-a}{x+a}\\right| + c$, $\\int \\frac{1}{a^2-x^2}\\,\\mathrm{d}x = \\frac{1}{2a}\\ln\\left|\\frac{a+x}{a-x}\\right| + c$ ($|x|<a$)",
        "Integration by parts: $\\int u\\frac{\\mathrm{d}v}{\\mathrm{d}x}\\,\\mathrm{d}x = uv - \\int v\\frac{\\mathrm{d}u}{\\mathrm{d}x}\\,\\mathrm{d}x$"
      ]
    },
    {
      title: "Pure: Vectors & Complex Numbers",
      items: [
        "Dot & cross: $\\cos\\theta = \\frac{\\mathbf{a} \\cdot \\mathbf{b}}{|\\mathbf{a}||\\mathbf{b}|}$, $|\\mathbf{a} \\times \\mathbf{b}| = |\\mathbf{a}||\\mathbf{b}|\\sin\\theta$",
        "Area of $\\triangle ABC$: $\\frac{1}{2}|\\overrightarrow{AB} \\times \\overrightarrow{AC}|$",
        "Distance from point $P$ to plane $\\mathbf{r} \\cdot \\mathbf{n} = d$: $\\frac{|\\overrightarrow{OP} \\cdot \\mathbf{n} - d|}{|\\mathbf{n}|}$",
        "Euler: $r e^{i\\theta} = r(\\cos\\theta + i\\sin\\theta)$; De Moivre: $(\\cos\\theta + i\\sin\\theta)^n = \\cos(n\\theta) + i\\sin(n\\theta)$",
        "$n$-th roots of unity: $z^n = 1 \\implies z = e^{i\\frac{2k\\pi}{n}}$ ($k = 0, 1, \\dots, n-1$)"
      ]
    },
    {
      title: "Statistics: Probability & Distributions",
      items: [
        "$\\mathrm{P}(A \\cup B) = \\mathrm{P}(A) + \\mathrm{P}(B) - \\mathrm{P}(A \\cap B)$, $\\mathrm{P}(A|B) = \\frac{\\mathrm{P}(A \\cap B)}{\\mathrm{P}(B)}$",
        "Binomial $X \\sim \\mathrm{B}(n,p)$: $\\mathrm{P}(X=x) = \\binom{n}{x}p^x(1-p)^{n-x}$, $\\mathrm{E}(X)=np$, $\\mathrm{Var}(X)=np(1-p)$",
        "Linear combinations: $\\mathrm{E}(aX+bY) = a\\mathrm{E}(X)+b\\mathrm{E}(Y)$, $\\mathrm{Var}(aX \\pm bY) = a^2\\mathrm{Var}(X)+b^2\\mathrm{Var}(Y)$ (independent)",
        "Sample mean $\\bar{X} \\sim \\mathrm{N}\\left(\\mu, \\frac{\\sigma^2}{n}\\right)$ (exact if Normal, approx for large $n$ by CLT)"
      ]
    },
    {
      title: "Statistics: Correlation, Regression & Hypothesis Testing",
      items: [
        "Unbiased sample variance: $s^2 = \\frac{1}{n-1}\\left(\\sum x^2 - \\frac{(\\sum x)^2}{n}\\right)$",
        "Correlation $r = \\frac{\\sum(x-\\bar{x})(y-\\bar{y})}{\\sqrt{\\sum(x-\\bar{x})^2 \\sum(y-\\bar{y})^2}}$",
        "Regression line of $y$ on $x$: $y - \\bar{y} = b(x - \\bar{x})$, $b = \\frac{\\sum(x-\\bar{x})(y-\\bar{y})}{\\sum(x-\\bar{x})^2}$",
        "z-test: $z = \\frac{\\bar{x} - \\mu_0}{\\sigma/\\sqrt{n}}$; t-test: $t = \\frac{\\bar{x} - \\mu_0}{s/\\sqrt{n}}$ ($\\nu = n-1$)"
      ]
    }
  ];

  function openMF26Modal() {
    const modal = document.getElementById("mf26-modal");
    if (!modal) return;
    if (!modal.dataset.built) {
      modal.dataset.built = "1";
      modal.innerHTML = `
        <div class="mf26-drawer" role="dialog" aria-label="MF27 Formula Reference">
          <div class="mf26-head">
            <h2>MF27 Reference</h2>
            <button type="button" class="btn btn-ghost" id="mf26-close">✕</button>
          </div>
          <input type="search" class="mf26-search" id="mf26-search" placeholder="Filter formulas (e.g. Maclaurin, vectors, t-test)..." />
          <div class="mf26-body" id="mf26-body"></div>
        </div>
      `;
      const renderMF26 = (query = "") => {
        const q = query.trim().toLowerCase();
        const body = modal.querySelector("#mf26-body");
        const filtered = MF26_SECTIONS.map(sec => {
          const titleHit = sec.title.toLowerCase().includes(q);
          const items = titleHit ? sec.items : sec.items.filter(it => it.toLowerCase().includes(q));
          return { ...sec, items };
        }).filter(sec => sec.items.length > 0);
        body.innerHTML = filtered.length
          ? filtered.map((sec, idx) => `
              <details class="mf26-section" ${q || idx === 0 ? "open" : ""}>
                <summary>${sec.title}</summary>
                <div class="mf26-items">
                  ${sec.items.map(it => `<div class="mf26-item">${renderMathText(it)}</div>`).join("")}
                </div>
              </details>
            `).join("")
          : `<p style="color:var(--muted);font-size:0.88rem;">No matching formulas.</p>`;
      };
      renderMF26();
      modal.querySelector("#mf26-search").oninput = (e) => renderMF26(e.target.value);
      modal.querySelector("#mf26-close").onclick = closeMF26Modal;
      modal.onclick = (e) => { if (e.target === modal) closeMF26Modal(); };
    }
    const wasOpen = showTool(modal);
    if (!wasOpen) trackEvent({ type: "tool", tool: "mf27" });
  }

  function closeMF26Modal() {
    hideTool(document.getElementById("mf26-modal"));
  }

  // Offset is a fraction of the viewport, velocity is in px/ms.
  function sheetTarget(offset, velocity) {
    if (velocity > 1.2 || (velocity > 0.5 && offset >= 0.4)) return 1;
    if (velocity < -0.5) return 0;
    if (offset >= 0.7) return 1;
    return offset >= 0.2 || velocity > 0.5 ? 0.4 : 0;
  }

  function setPartial(modal, partial) {
    modal.classList.toggle("partial", partial);
    const handle = modal.querySelector(".sheet-handle");
    handle.setAttribute("aria-expanded", String(!partial));
    handle.setAttribute("aria-label", partial ? "Expand to full screen" : "Show question above tool");
  }

  function showTool(modal) {
    if (modal.classList.contains("open")) return true;
    const drawer = modal.querySelector(".mf26-drawer");
    if (!drawer) return true;
    if (!drawer.querySelector(".sheet-handle")) {
      const handle = document.createElement("button");
      handle.type = "button";
      handle.className = "sheet-handle";
      handle.onclick = () => setPartial(modal, !modal.classList.contains("partial"));
      drawer.prepend(handle);
      drawer.querySelector('[id$="-close"]').setAttribute("aria-label", "Close " + drawer.getAttribute("aria-label"));
    }
    setPartial(modal, false);
    const mobile = window.matchMedia("(max-width: 980px)").matches;
    if (mobile) {
      document.querySelectorAll(".mf26-modal.open").forEach(hideTool);
      document.querySelector(".app-shell").style.transformOrigin = "50% " + (window.scrollY + window.innerHeight / 2) + "px";
    }
    modal.classList.add("open");
    drawer.querySelector(".sheet-handle").tabIndex = 0;
    modal.setAttribute("aria-hidden", "false");
    syncToolButtons();
    if (mobile) drawer.querySelector(".sheet-handle").focus({ preventScroll: true });
    else drawer.querySelector('[id$="-close"]').focus({ preventScroll: true });
    return false;
  }

  function hideTool(modal) {
    if (!modal || !modal.classList.contains("open")) return;
    modal.classList.remove("open");
    modal.querySelector(".sheet-handle").tabIndex = -1;
    syncToolButtons();
    if (modal.contains(document.activeElement)) {
      document.getElementById("btn-" + modal.id.replace("-modal", "")).focus({ preventScroll: true });
    }
    modal.setAttribute("aria-hidden", "true");
  }

  function setupToolSheets() {
    const dock = document.getElementById("tool-dock");
    const workspace = dock.parentElement;
    const shell = document.querySelector(".app-shell");
    const mobile = window.matchMedia("(max-width: 980px)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const viewport = window.visualViewport;
    let drag;

    function fit() {
      if (!mobile.matches || !viewport || viewport.scale !== 1) {
        dock.style.height = dock.style.top = "";
        return;
      }
      dock.style.height = viewport.height + "px";
      dock.style.top = viewport.offsetTop + "px";
    }
    function layout() {
      cancelDrag();
      // Keep the fixed sheets outside the scaled question page.
      (mobile.matches ? document.body : workspace).appendChild(dock);
      if (mobile.matches) {
        const open = dock.querySelectorAll(".open.mf26-modal");
        for (let i = 1; i < open.length; i++) hideTool(open[i]);
      }
      fit();
      syncToolButtons();
    }
    mobile.addEventListener("change", layout);
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    layout();

    dock.addEventListener("click", e => {
      if (mobile.matches && e.target === dock) hideTool(dock.querySelector(".mf26-modal.open"));
    });
    dock.addEventListener("focusin", e => {
      if (mobile.matches && e.target.matches("input, textarea, select")) {
        setPartial(e.target.closest(".mf26-modal"), false);
      }
    });
    dock.addEventListener("pointerdown", e => {
      if (!mobile.matches || !e.isPrimary || e.button !== 0) return;
      const header = e.target.closest(".sheet-handle, .mf26-head, .scratch-topbar");
      if (!header || (e.target.closest("button") && !header.matches(".sheet-handle"))) return;
      const modal = header.closest(".mf26-modal");
      if (!modal.classList.contains("open")) showTool(modal);
      header.setPointerCapture(e.pointerId);
      const drawer = header.closest(".mf26-drawer");
      drag = { modal, drawer, id: e.pointerId, start: e.clientY, last: e.clientY, time: e.timeStamp,
        height: dock.clientHeight, origin: modal.getBoundingClientRect().top - dock.getBoundingClientRect().top,
        velocity: 0, moving: false };
    });
    dock.addEventListener("pointermove", e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      const dy = e.clientY - d.start;
      if (!d.moving) {
        if (Math.abs(dy) < 5) return;
        d.moving = true;
        if (d.drawer.contains(document.activeElement) && isEditableTarget(document.activeElement)) {
          document.activeElement.blur();
        }
        // Capture above the handle so releasing a drag cannot also click it.
        d.drawer.setPointerCapture(d.id);
        dock.classList.add("dragging");
        shell.classList.add("dragging");
      }
      const dt = e.timeStamp - d.time;
      if (dt > 0) d.velocity = (e.clientY - d.last) / dt;
      d.last = e.clientY;
      d.time = e.timeStamp;
      const y = Math.min(d.height, d.origin + dy);
      const progress = 1 - Math.max(0, y / d.height);
      d.modal.style.transform = "translateY(" + (y < 0 ? y * 0.15 : y) + "px)";
      if (d.modal.id === "ask-modal") d.drawer.style.height = Math.max(0.6, progress) * 100 + "%";
      dock.style.backgroundColor = "rgb(28 25 22 / " + (progress * 0.25) + ")";
      if (!reduced.matches) shell.style.transform = "scale(" + (1 - progress * 0.03) + ")";
    });
    function cancelDrag() {
      if (!drag) return;
      drag.modal.style.transform = shell.style.transform = dock.style.backgroundColor = "";
      drag.drawer.style.height = "";
      dock.classList.remove("dragging");
      shell.classList.remove("dragging");
      drag = null;
    }
    dock.addEventListener("lostpointercapture", e => {
      if (drag?.id === e.pointerId && !drag.drawer.hasPointerCapture(e.pointerId)) cancelDrag();
    });
    dock.addEventListener("pointercancel", e => {
      if (drag?.id === e.pointerId) cancelDrag();
    });
    dock.addEventListener("pointerup", e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag;
      cancelDrag();
      if (!d.moving) return;
      const target = sheetTarget((d.origin + e.clientY - d.start) / d.height, e.timeStamp - d.time > 80 ? 0 : d.velocity);
      if (target === 1) hideTool(d.modal);
      else setPartial(d.modal, target === 0.4);
    });
  }

  function syncToolButtons() {
    const map = [
      ["btn-mf26", "mf26-modal"],
      ["btn-gc", "gc-modal"],
      ["btn-whiteboard", "whiteboard-modal"],
      ["btn-ask", "ask-modal"]
    ];
    let anyOpen = false;
    map.forEach(([btnId, modalId]) => {
      const btn = document.getElementById(btnId);
      const modal = document.getElementById(modalId);
      const isOpen = !!(modal && modal.classList.contains("open"));
      if (isOpen) anyOpen = true;
      if (btn) btn.classList.toggle("active", isOpen);
    });
    const dock = document.getElementById("tool-dock");
    if (dock) dock.classList.toggle("has-open", anyOpen);
    const shell = document.querySelector(".app-shell");
    if (shell) {
      shell.classList.toggle("has-dock", anyOpen);
      shell.inert = anyOpen && dock.parentElement === document.body;
    }
  }

  function openGCModal() {
    const modal = document.getElementById("gc-modal");
    if (!modal) return;
    if (!modal.dataset.built && window.H2GC) {
      modal.dataset.built = "1";
      window.H2GC.build(modal, closeGCModal, (tab) => trackEvent({ type: "event", name: `gc_tab_${tab}` }));
    }
    const wasOpen = showTool(modal);
    if (window.H2GC) requestAnimationFrame(() => window.H2GC.refreshLayout());
    if (!wasOpen) trackEvent({ type: "tool", tool: "gc" });
  }

  function closeGCModal() {
    hideTool(document.getElementById("gc-modal"));
  }

  // -------------------- 10b. WHITEBOARD (VECTOR PAN & ZOOM) --------------------
  const SCRATCH_STORAGE_KEY = "h2dailymath_scratch_v1";
  const MAX_SAVED_SCRATCH_DOCS = 20;
  function loadScratchCache() {
    try {
      const raw = localStorage.getItem(SCRATCH_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") return {};
      const out = {};
      Object.entries(parsed).forEach(([k, v]) => {
        if (v && Array.isArray(v.strokes)) {
          out[k] = {
            strokes: v.strokes,
            undoStack: [],
            camera: (v.camera && typeof v.camera === "object")
              ? { panX: Number(v.camera.panX) || 0, panY: Number(v.camera.panY) || 0, zoom: Number(v.camera.zoom) || 1 }
              : { panX: 0, panY: 0, zoom: 1 },
            updatedAt: Number(v.updatedAt) || 0
          };
        }
      });
      return out;
    } catch (_) {
      return {};
    }
  }
  function saveScratchCache() {
    try {
      const entries = Object.entries(scratchCache)
        .filter(([, v]) => v && Array.isArray(v.strokes) && v.strokes.length > 0)
        .sort((a, b) => (b[1].updatedAt || 0) - (a[1].updatedAt || 0))
        .slice(0, MAX_SAVED_SCRATCH_DOCS);
      while (entries.length >= 0) {
        if (!entries.length) {
          localStorage.removeItem(SCRATCH_STORAGE_KEY);
          break;
        }
        const payload = {};
        entries.forEach(([k, v]) => {
          payload[k] = {
            strokes: v.strokes,
            camera: v.camera || { panX: 0, panY: 0, zoom: 1 },
            updatedAt: v.updatedAt || Date.now()
          };
        });
        try {
          localStorage.setItem(SCRATCH_STORAGE_KEY, JSON.stringify(payload));
          break;
        } catch (_) {
          entries.pop();
        }
      }
    } catch (_) {}
  }
  const scratchCache = loadScratchCache();
  const pinnedPartsByQuestion = {};
  const scratchState = { color: "#2c2925", width: 2.2, eraser: false, panMode: false, grid: true, activeKey: null };

  function updateWhiteboardCounter(qId) {
    const btn = document.getElementById("btn-whiteboard");
    if (!btn) return;
    const count = qId && pinnedPartsByQuestion[qId] ? pinnedPartsByQuestion[qId].size : 0;
    const labelSpan = btn.querySelector("span");
    const label = count > 0 ? `Whiteboard [${count}]` : "Whiteboard";
    if (labelSpan) labelSpan.textContent = label;
    else btn.textContent = label;
  }

  function getActiveScratchKey() {
    return activeQuestionId || "general";
  }

  function openWhiteboardModal() {
    const modal = document.getElementById("whiteboard-modal");
    if (!modal) return;
    if (!modal.dataset.built) {
      modal.dataset.built = "1";
      const colors = [
        { hex: "#2c2925", label: "Ink" },
        { hex: "#3b7dd8", label: "Blue" },
        { hex: "#cf5652", label: "Red" },
        { hex: "#388e64", label: "Green" }
      ];
      modal.innerHTML = `
        <div class="mf26-drawer scratch-drawer" role="dialog" aria-label="Whiteboard">
          <div class="scratch-topbar">
            <div class="scratch-topbar-group">
              <strong class="scratch-title">Whiteboard</strong>
              <small id="scratch-q-label" class="scratch-q-label"></small>
              <span class="scratch-sep"></span>
              ${colors.map((c, idx) => `<button type="button" class="scratch-swatch ${idx === 0 ? "active" : ""}" data-color="${c.hex}" style="background:${c.hex};" title="${c.label}"></button>`).join("")}
              <button type="button" class="btn" id="scratch-size" title="Toggle pen thickness">Fine</button>
              <button type="button" class="btn" id="scratch-eraser">Eraser</button>
              <button type="button" class="btn" id="scratch-pan" title="Pan mode (or hold Space / middle-click / 2-finger drag)">Pan</button>
              <button type="button" class="btn" id="scratch-undo" title="Undo last stroke (Ctrl+Z)">↶ Undo</button>
            </div>
            <div class="scratch-topbar-group">
              <button type="button" class="btn" id="board-more" aria-label="More Whiteboard tools" aria-controls="board-options" aria-expanded="false">•••</button>
              <div id="board-options">
                <button type="button" class="btn" id="scratch-grid">Grid: On</button>
                <button type="button" class="btn btn-ghost" id="scratch-zoom" title="Reset pan & zoom" aria-label="Reset pan and zoom">100%</button>
                <button type="button" class="btn btn-ghost" id="scratch-clear">Clear</button>
              </div>
              <button type="button" class="btn btn-ghost" id="scratch-expand" title="Expand / Restore width">⤢</button>
              <button type="button" class="btn btn-ghost" id="scratch-close" title="Close (Esc)">✕</button>
            </div>
          </div>
          <div class="scratch-pinned-parts" id="scratch-pinned-parts" style="display:none;"></div>
          <div class="scratch-stage with-grid" id="scratch-stage">
            <canvas class="scratch-canvas" id="scratch-canvas"></canvas>
          </div>
        </div>
      `;

      const drawer = modal.querySelector(".scratch-drawer");
      const stage = modal.querySelector("#scratch-stage");
      const canvas = modal.querySelector("#scratch-canvas");
      const zoomBtn = modal.querySelector("#scratch-zoom");
      const more = modal.querySelector("#board-more");
      more.onclick = () => more.setAttribute("aria-expanded", String(more.getAttribute("aria-expanded") !== "true"));
      modal.querySelector("#board-options").onclick = event => {
        if (event.target.closest("button") && more.offsetWidth) {
          more.setAttribute("aria-expanded", "false");
          more.focus({ preventScroll: true });
        }
      };
      const ctx = canvas.getContext("2d");

      const activePointers = new Map();
      let activeStroke = null;
      let isPanning = false;
      let panStart = null;
      let pinchStart = null;
      let spaceDown = false;
      let isErasing = false;
      let erasedInGesture = false;
      let lastEraseWorld = null;

      const getDoc = () => {
        const key = scratchState.activeKey || "general";
        if (!scratchCache[key]) {
          scratchCache[key] = { strokes: [], undoStack: [], camera: { panX: 0, panY: 0, zoom: 1 }, updatedAt: Date.now() };
        }
        return scratchCache[key];
      };

      const pushUndo = () => {
        const doc = getDoc();
        doc.undoStack.push([...doc.strokes]);
        if (doc.undoStack.length > 40) doc.undoStack.shift();
      };

      const screenToWorld = (sx, sy) => {
        const { panX, panY, zoom } = getDoc().camera;
        return { x: (sx - panX) / zoom, y: (sy - panY) / zoom };
      };
      const roundPt = (p) => ({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 });

      const pointToSegDistSq = (px, py, ax, ay, bx, by) => {
        const dx = bx - ax, dy = by - ay;
        const lenSq = dx * dx + dy * dy;
        if (lenSq === 0) return (px - ax) * (px - ax) + (py - ay) * (py - ay);
        const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / lenSq));
        const cx = ax + t * dx, cy = ay + t * dy;
        return (px - cx) * (px - cx) + (py - cy) * (py - cy);
      };

      const orient = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);

      const segToSegDistSq = (a1, a2, b1, b2) => {
        const o1 = orient(a1, a2, b1), o2 = orient(a1, a2, b2);
        const o3 = orient(b1, b2, a1), o4 = orient(b1, b2, a2);
        if (((o1 > 0 && o2 < 0) || (o1 < 0 && o2 > 0)) && ((o3 > 0 && o4 < 0) || (o3 < 0 && o4 > 0))) {
          return 0;
        }
        return Math.min(
          pointToSegDistSq(a1.x, a1.y, b1.x, b1.y, b2.x, b2.y),
          pointToSegDistSq(a2.x, a2.y, b1.x, b1.y, b2.x, b2.y),
          pointToSegDistSq(b1.x, b1.y, a1.x, a1.y, a2.x, a2.y),
          pointToSegDistSq(b2.x, b2.y, a1.x, a1.y, a2.x, a2.y)
        );
      };

      const strokeHitsEraser = (stroke, p1, p2, radius) => {
        if (!stroke || stroke.eraser || !stroke.points || !stroke.points.length) return false;
        const hitR = radius + (stroke.width || 2) / 2;
        const hitRSq = hitR * hitR;
        const pts = stroke.points;
        if (pts.length === 1) {
          return pointToSegDistSq(pts[0].x, pts[0].y, p1.x, p1.y, p2.x, p2.y) <= hitRSq;
        }
        for (let i = 0; i < pts.length - 1; i++) {
          if (segToSegDistSq(pts[i], pts[i + 1], p1, p2) <= hitRSq) return true;
        }
        return false;
      };

      const eraseAtSegment = (p1, p2) => {
        const doc = getDoc();
        if (!doc.strokes.length) return false;
        const radius = 10 / doc.camera.zoom;
        const kept = doc.strokes.filter(s => !strokeHitsEraser(s, p1, p2, radius));
        if (kept.length === doc.strokes.length) return false;
        if (!erasedInGesture) {
          pushUndo();
          erasedInGesture = true;
        }
        doc.strokes = kept;
        return true;
      };

      const drawStroke = (s) => {
        if (!s.points.length) return;
        ctx.save();
        ctx.globalCompositeOperation = s.eraser ? "destination-out" : "source-over";
        ctx.strokeStyle = s.color;
        ctx.fillStyle = s.color;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.lineWidth = s.width;
        if (s.points.length === 1) {
          ctx.beginPath();
          ctx.arc(s.points[0].x, s.points[0].y, s.width / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(s.points[0].x, s.points[0].y);
          for (let i = 1; i < s.points.length - 1; i++) {
            const midX = (s.points[i].x + s.points[i + 1].x) / 2;
            const midY = (s.points[i].y + s.points[i + 1].y) / 2;
            ctx.quadraticCurveTo(s.points[i].x, s.points[i].y, midX, midY);
          }
          const last = s.points[s.points.length - 1];
          ctx.lineTo(last.x, last.y);
          ctx.stroke();
        }
        ctx.restore();
      };

      const syncGridAndCursor = () => {
        const cam = getDoc().camera;
        const gridPx = 28 * cam.zoom;
        stage.style.backgroundSize = `${gridPx}px ${gridPx}px`;
        stage.style.backgroundPosition = `${cam.panX}px ${cam.panY}px`;
        zoomBtn.textContent = `${Math.round(cam.zoom * 100)}%`;
        canvas.style.cursor = (scratchState.panMode || spaceDown) ? (isPanning ? "grabbing" : "grab") : "crosshair";
      };

      const redraw = () => {
        const dpr = window.devicePixelRatio || 1;
        const doc = getDoc();
        const cam = doc.camera;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.setTransform(dpr * cam.zoom, 0, 0, dpr * cam.zoom, cam.panX * dpr, cam.panY * dpr);
        for (const s of doc.strokes) drawStroke(s);
        if (activeStroke) drawStroke(activeStroke);
        if (isErasing && lastEraseWorld) {
          ctx.save();
          ctx.strokeStyle = "rgba(158, 53, 53, 0.45)";
          ctx.lineWidth = 1.2 / cam.zoom;
          ctx.beginPath();
          ctx.arc(lastEraseWorld.x, lastEraseWorld.y, 10 / cam.zoom, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        syncGridAndCursor();
      };

      let canvasDpr;
      const resizeCanvas = (force = false) => {
        const rect = stage.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const width = Math.max(1, Math.floor(rect.width * dpr));
        const height = Math.max(1, Math.floor(rect.height * dpr));
        if (!force && canvas.width === width && canvas.height === height && canvasDpr === dpr) return;
        if (canvas.width !== width) canvas.width = width;
        if (canvas.height !== height) canvas.height = height;
        canvasDpr = dpr;
        redraw();
      };

      modal._syncWhiteboard = () => {
        const key = getActiveScratchKey();
        scratchState.activeKey = key;
        modal.querySelector("#scratch-q-label").textContent = key === "general" ? "" : `(${key})`;

        const pinnedBox = modal.querySelector("#scratch-pinned-parts");
        const qObj = key !== "general" ? window.H2_QUESTIONS.find(x => x.id === key) : null;
        const html = renderPinnedPartsHtml(qObj);
        if (html) {
          pinnedBox.innerHTML = html;
          pinnedBox.style.display = "block";
        } else {
          pinnedBox.innerHTML = "";
          pinnedBox.style.display = "none";
        }
        requestAnimationFrame(() => resizeCanvas(true));
      };

      const getPos = (e) => {
        const rect = canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      canvas.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        canvas.setPointerCapture(e.pointerId);
        const pos = getPos(e);
        activePointers.set(e.pointerId, pos);

        if (activePointers.size === 2) {
          activeStroke = null;
          isPanning = false;
          if (isErasing) {
            isErasing = false;
            lastEraseWorld = null;
            if (erasedInGesture) {
              getDoc().updatedAt = Date.now();
              saveScratchCache();
              erasedInGesture = false;
            }
          }
          const pts = [...activePointers.values()];
          const cam = getDoc().camera;
          pinchStart = {
            dist: Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1,
            midX: (pts[0].x + pts[1].x) / 2,
            midY: (pts[0].y + pts[1].y) / 2,
            panX: cam.panX,
            panY: cam.panY,
            zoom: cam.zoom
          };
          redraw();
          return;
        }

        if (e.button === 1 || scratchState.panMode || spaceDown) {
          isPanning = true;
          const cam = getDoc().camera;
          panStart = { x: pos.x - cam.panX, y: pos.y - cam.panY };
          syncGridAndCursor();
          return;
        }

        if (e.button !== 0 && e.pointerType === "mouse") return;
        const w = screenToWorld(pos.x, pos.y);
        if (scratchState.eraser) {
          isErasing = true;
          erasedInGesture = false;
          lastEraseWorld = w;
          eraseAtSegment(w, w);
          redraw();
          return;
        }
        activeStroke = {
          color: scratchState.color,
          width: scratchState.width,
          eraser: false,
          points: [roundPt(w)]
        };
        redraw();
      });

      canvas.addEventListener("pointermove", (e) => {
        const pos = getPos(e);
        if (activePointers.has(e.pointerId)) activePointers.set(e.pointerId, pos);

        if (activePointers.size === 2 && pinchStart) {
          const pts = [...activePointers.values()];
          const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y) || 1;
          const midX = (pts[0].x + pts[1].x) / 2;
          const midY = (pts[0].y + pts[1].y) / 2;
          const cam = getDoc().camera;
          const nextZoom = Math.min(4, Math.max(0.25, pinchStart.zoom * (dist / pinchStart.dist)));
          const worldMidX = (pinchStart.midX - pinchStart.panX) / pinchStart.zoom;
          const worldMidY = (pinchStart.midY - pinchStart.panY) / pinchStart.zoom;
          cam.zoom = nextZoom;
          cam.panX = midX - worldMidX * nextZoom;
          cam.panY = midY - worldMidY * nextZoom;
          redraw();
          return;
        }

        if (isPanning && panStart) {
          const cam = getDoc().camera;
          cam.panX = pos.x - panStart.x;
          cam.panY = pos.y - panStart.y;
          redraw();
          return;
        }

        if (isErasing) {
          const w = screenToWorld(pos.x, pos.y);
          eraseAtSegment(lastEraseWorld || w, w);
          lastEraseWorld = w;
          redraw();
          return;
        }

        if (!activeStroke) return;
        const w = roundPt(screenToWorld(pos.x, pos.y));
        const prev = activeStroke.points[activeStroke.points.length - 1];
        const minDist = 1.5 / getDoc().camera.zoom;
        if (!prev || (w.x - prev.x) ** 2 + (w.y - prev.y) ** 2 >= minDist * minDist) {
          activeStroke.points.push(w);
          redraw();
        }
      });

      const endPointer = (e) => {
        activePointers.delete(e.pointerId);
        if (activePointers.size < 2) pinchStart = null;
        if (isPanning) {
          isPanning = false;
          panStart = null;
          syncGridAndCursor();
        }
        if (isErasing) {
          isErasing = false;
          lastEraseWorld = null;
          if (erasedInGesture) {
            const doc = getDoc();
            doc.updatedAt = Date.now();
            saveScratchCache();
            erasedInGesture = false;
          }
          redraw();
        }
        if (activeStroke) {
          const doc = getDoc();
          pushUndo();
          doc.strokes.push(activeStroke);
          doc.updatedAt = Date.now();
          activeStroke = null;
          redraw();
          saveScratchCache();
        }
      };
      canvas.addEventListener("pointerup", endPointer);
      canvas.addEventListener("pointercancel", endPointer);

      canvas.addEventListener("wheel", (e) => {
        e.preventDefault();
        const pos = getPos(e);
        const cam = getDoc().camera;
        const factor = Math.exp(-e.deltaY * 0.0014);
        const nextZoom = Math.min(4, Math.max(0.25, cam.zoom * factor));
        const wx = (pos.x - cam.panX) / cam.zoom;
        const wy = (pos.y - cam.panY) / cam.zoom;
        cam.zoom = nextZoom;
        cam.panX = pos.x - wx * nextZoom;
        cam.panY = pos.y - wy * nextZoom;
        redraw();
      }, { passive: false });

      window.addEventListener("keydown", (e) => {
        if (e.code === "Space" && modal.classList.contains("open") && !isEditableTarget(e.target) && !e.target.closest("dialog")) {
          e.preventDefault();
          if (!spaceDown) { spaceDown = true; syncGridAndCursor(); }
        }
      });
      window.addEventListener("keyup", (e) => {
        if (e.code === "Space" && spaceDown) {
          spaceDown = false;
          syncGridAndCursor();
        }
      });

      const setPanMode = (on) => {
        scratchState.panMode = on;
        modal.querySelector("#scratch-pan").classList.toggle("btn-primary", on);
        syncGridAndCursor();
      };

      modal.querySelectorAll(".scratch-swatch").forEach(sw => {
        sw.onclick = () => {
          scratchState.color = sw.dataset.color;
          scratchState.eraser = false;
          setPanMode(false);
          modal.querySelector("#scratch-eraser").classList.remove("btn-primary");
          modal.querySelectorAll(".scratch-swatch").forEach(x => x.classList.remove("active"));
          sw.classList.add("active");
        };
      });

      modal.querySelector("#scratch-size").onclick = (e) => {
        scratchState.width = scratchState.width < 3 ? 4.2 : 2.2;
        e.target.textContent = scratchState.width < 3 ? "Fine" : "Medium";
      };

      modal.querySelector("#scratch-eraser").onclick = (e) => {
        scratchState.eraser = !scratchState.eraser;
        if (scratchState.eraser) setPanMode(false);
        e.target.classList.toggle("btn-primary", scratchState.eraser);
      };

      modal.querySelector("#scratch-pan").onclick = () => {
        setPanMode(!scratchState.panMode);
      };

      const performUndo = () => {
        const doc = getDoc();
        if (!doc.undoStack.length) return;
        doc.strokes = doc.undoStack.pop();
        doc.updatedAt = Date.now();
        redraw();
        saveScratchCache();
      };
      modal._undoWhiteboard = performUndo;
      modal.querySelector("#scratch-undo").onclick = performUndo;

      zoomBtn.onclick = () => {
        getDoc().camera = { panX: 0, panY: 0, zoom: 1 };
        redraw();
      };

      modal.querySelector("#scratch-grid").onclick = (e) => {
        scratchState.grid = !scratchState.grid;
        stage.classList.toggle("with-grid", scratchState.grid);
        e.target.textContent = scratchState.grid ? "Grid: On" : "Grid: Off";
      };

      modal.querySelector("#scratch-clear").onclick = () => {
        const doc = getDoc();
        if (!doc.strokes.length) return;
        pushUndo();
        doc.strokes = [];
        doc.updatedAt = Date.now();
        redraw();
        saveScratchCache();
      };

      modal.querySelector("#scratch-expand").onclick = () => {
        drawer.classList.toggle("expanded");
        if (typeof ResizeObserver === "undefined") setTimeout(resizeCanvas, 380);
      };

      modal.querySelector("#scratch-close").onclick = closeWhiteboardModal;
      modal.onclick = (e) => { if (e.target === modal) closeWhiteboardModal(); };
      if (typeof ResizeObserver !== "undefined") {
        const ro = new ResizeObserver(() => {
          if (modal.classList.contains("open")) resizeCanvas();
        });
        ro.observe(stage);
      }
      modal.addEventListener("transitionend", (e) => {
        if (e.target === modal && (e.propertyName === "flex-grow" || e.propertyName === "flex-basis") && modal.classList.contains("open")) {
          resizeCanvas();
        }
      });
      window.addEventListener("resize", () => {
        if (modal.classList.contains("open")) resizeCanvas();
      });
    }

    const wasOpen = showTool(modal);
    if (!wasOpen) trackEvent({ type: "tool", tool: "whiteboard" });
    if (modal._syncWhiteboard) modal._syncWhiteboard();
    setTimeout(() => {
      if (modal.classList.contains("open") && modal._syncWhiteboard) modal._syncWhiteboard();
    }, 380);
  }

  function closeWhiteboardModal() {
    document.getElementById("board-more")?.setAttribute("aria-expanded", "false");
    hideTool(document.getElementById("whiteboard-modal"));
  }

  // -------------------- 10c. ASK / GEMINI HANDOFF DRAWER --------------------
  function renderPinnedPartsHtml(qObj) {
    if (!qObj) return "";
    const pinnedSet = pinnedPartsByQuestion[qObj.id];
    if (!pinnedSet || pinnedSet.size === 0) return "";
    const indices = [...pinnedSet].sort((a, b) => a - b);
    const stemDiagHtml = renderDiagramBox(qObj.diagramSvg, qObj.diagramImg);
    const stemHtml = qObj.stem ? `<div class="scratch-pinned-stem">${stemDiagHtml}${renderMathText(qObj.stem)}</div>` : stemDiagHtml;
    const partsHtml = indices.map(i => {
      const p = qObj.parts[i];
      if (!p) return "";
      return `<div class="scratch-pinned-item"><strong>Part ${p.label}</strong> <small style="color:var(--muted);">[${p.marks}m]</small><div>${renderMathText(p.prompt)}</div></div>`;
    }).join("");
    return stemHtml + partsHtml;
  }

  function stripHtmlForPrompt(str) {
    return String(str || "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|tr|li|h\d)>/gi, "\n")
      .replace(/<(td|th)[^>]*>/gi, " | ")
      .replace(/<[^>]+>/g, "")
      .replace(/\n{3,}/g, "\n\n")
      .trim();
  }

  function buildGeminiHandoffPrompt(qObj, userQuestion, mode, record) {
    const prompts = {
      hint: "Give me one hint without revealing the answer.",
      concept: "Explain the key concept or MF27 formula without solving the question.",
      explain: "Walk me through the solution step by step.",
      check: "Check my working and explain my first mistake. Ask for my working if it is missing."
    };
    const qText = [prompts[mode], userQuestion.trim()].filter(Boolean).join("\n") || prompts.explain;
    if (!qObj) {
      return `Singapore A-Level H2 Math (9758) question:\n\n${qText}`;
    }
    const pinnedSet = pinnedPartsByQuestion[qObj.id];
    const partsText = qObj.parts.flatMap((p, i) => {
      if (pinnedSet?.size && !pinnedSet.has(i)) return [];
      const lines = [`Part ${p.label} [${p.marks}m]: ${stripHtmlForPrompt(p.prompt)}`];
      if ((mode === "explain" || mode === "check") && p.solution) {
        lines.push("Official Solution: " + stripHtmlForPrompt(p.solution));
      }
      if (mode === "check" && record?.questionId === qObj.id) {
        record.parts[i]?.userInputs?.forEach((value, index) => {
          if (value) lines.push(`My answer (${p.fields?.[index]?.label || index + 1}): ${value}`);
        });
      }
      return lines.join("\n");
    }).join("\n\n");
    return [
      "I'm studying Singapore A-Level H2 Mathematics (9758). Please be concise and give clear step-by-step guidance.",
      `Question: ${qObj.school} ${qObj.paper} ${qObj.qNum} (Topics: ${(qObj.topics || []).join(", ")})`,
      qObj.stem ? `Stem:\n${stripHtmlForPrompt(qObj.stem)}` : "",
      partsText,
      `My question:\n${qText}`
    ].filter(Boolean).join("\n\n");
  }

  function openAskModal() {
    const modal = document.getElementById("ask-modal");
    if (!modal) return;
    if (!modal.dataset.built) {
      modal.dataset.built = "1";
      modal.innerHTML = `
        <div class="mf26-drawer" role="dialog" aria-label="Ask Gemini">
          <div class="mf26-head">
            <h2>Ask <small id="ask-q-label" style="font-weight:400;color:var(--muted);font-family:var(--sans);font-size:0.78rem;"></small></h2>
            <button type="button" class="btn btn-ghost" id="ask-preview" aria-haspopup="dialog">Preview prompt</button>
            <button type="button" class="btn btn-ghost" id="ask-close" title="Close (Esc)">✕</button>
          </div>
          <div class="scratch-pinned-parts" id="ask-pinned-parts" style="display:none;"></div>
          <div class="ask-messages">
            <div class="ask-empty">
              <span class="ask-help">Pin parts to focus the prompt.</span>
              <div class="ask-chips">
                <button type="button" class="btn" data-prompt="hint" aria-pressed="false">Hint</button>
                <button type="button" class="btn" data-prompt="concept" aria-pressed="false">Key concept</button>
                <button type="button" class="btn" data-prompt="explain" aria-pressed="false">Explain</button>
                <button type="button" class="btn" data-prompt="check" aria-pressed="false">Check my working</button>
              </div>
              <div id="ask-copy-status" class="ask-copy-status" role="status"></div>
            </div>
          </div>
          <div class="ask-compose">
            <textarea id="ask-input" rows="2" aria-label="Question or working" placeholder="Question or working (optional)"></textarea>
            <div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;">
              <button type="button" class="btn" id="ask-copy-only">Copy Prompt</button>
              <button type="button" class="btn btn-primary" id="ask-open-gemini">Copy &amp; Open Gemini ↗</button>
            </div>
          </div>
        </div>
      `;

      const inputEl = modal.querySelector("#ask-input");
      const statusEl = modal.querySelector("#ask-copy-status");
      const copyOnlyBtn = modal.querySelector("#ask-copy-only");
      const openGeminiBtn = modal.querySelector("#ask-open-gemini");

      const currentPrompt = () => {
        const key = getActiveScratchKey();
        const qObj = key !== "general" ? window.H2_QUESTIONS.find(x => x.id === key) : null;
        const mode = modal.querySelector('[data-prompt][aria-pressed="true"]')?.dataset.prompt;
        return buildGeminiHandoffPrompt(qObj, inputEl.value, mode, activeQuestionRecord);
      };
      modal.querySelector("#ask-preview").onclick = () => {
        const preview = document.getElementById("prompt-preview");
        preview.querySelector("pre").textContent = currentPrompt();
        preview.showModal();
      };
      const copyPrompt = async (openTab) => {
        const payload = currentPrompt();
        try {
          await navigator.clipboard.writeText(payload);
          statusEl.style.color = "var(--ok)";
          statusEl.textContent = openTab
            ? "Copied to clipboard. Press Ctrl+V in Gemini."
            : "Copied to clipboard.";
        } catch (_) {
          statusEl.style.color = "var(--warn)";
          statusEl.textContent = "Could not access clipboard automatically.";
        }
        if (openTab) {
          window.open("https://gemini.google.com/app", "_blank", "noopener,noreferrer");
        }
      };

      modal.querySelectorAll("[data-prompt]").forEach(b => {
        b.onclick = () => {
          const selected = b.getAttribute("aria-pressed") === "true";
          modal.querySelectorAll("[data-prompt]").forEach(btn => btn.setAttribute("aria-pressed", String(btn === b && !selected)));
          statusEl.textContent = "";
          if (!selected && b.dataset.prompt === "check") inputEl.focus();
        };
      });

      copyOnlyBtn.onclick = () => copyPrompt(false);
      openGeminiBtn.onclick = () => copyPrompt(true);
      inputEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
          e.preventDefault();
          copyPrompt(true);
        }
      });
      modal.querySelector("#ask-close").onclick = closeAskModal;
      modal.onclick = (e) => { if (e.target === modal) closeAskModal(); };

      const drafts = new Map();
      let draftKey;
      modal._syncAsk = () => {
        const key = getActiveScratchKey();
        if (key !== draftKey) {
          if (draftKey && inputEl.value) drafts.set(draftKey, inputEl.value);
          inputEl.value = drafts.get(key) || "";
          drafts.delete(key);
          draftKey = key;
          modal.querySelectorAll("[data-prompt]").forEach(btn => btn.setAttribute("aria-pressed", "false"));
        }
        modal.querySelector("#ask-q-label").textContent = key === "general" ? "" : `(${key})`;
        statusEl.textContent = "";
        const pinnedBox = modal.querySelector("#ask-pinned-parts");
        const qObj = key !== "general" ? window.H2_QUESTIONS.find(x => x.id === key) : null;
        const html = renderPinnedPartsHtml(qObj);
        if (html) {
          pinnedBox.innerHTML = html;
          pinnedBox.style.display = "block";
        } else {
          pinnedBox.innerHTML = "";
          pinnedBox.style.display = "none";
        }
      };
    }

    const wasOpen = showTool(modal);
    if (!wasOpen) trackEvent({ type: "tool", tool: "ask" });
    if (modal._syncAsk) modal._syncAsk();
  }

  function closeAskModal() {
    hideTool(document.getElementById("ask-modal"));
  }

  // -------------------- 10d. QUESTION IMAGE SNAPSHOT MODAL --------------------
  const snapState = {
    q: null,
    partIndex: null,
    includeStem: true,
    renderSeq: 0,
    renderPromise: null,
    latestResult: null,
    copyResetTimer: null
  };

  function closeSnapshotModal() {
    const modal = document.getElementById("snap-modal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    snapState.renderSeq++;
    if (snapState.copyResetTimer) {
      clearTimeout(snapState.copyResetTimer);
      snapState.copyResetTimer = null;
    }
  }

  function openSnapshotModal(q, initialPartIndex = null) {
    const modal = document.getElementById("snap-modal");
    if (!modal || !q || !window.H2Snapshot) return;

    const canWebShare = typeof File !== "undefined" &&
      typeof navigator.canShare === "function" &&
      typeof navigator.share === "function";

    if (!modal.dataset.built) {
      modal.dataset.built = "1";
      modal.innerHTML = `
        <div class="snap-dialog" role="dialog" aria-modal="true" aria-label="Copy Question Image">
          <div class="snap-head">
            <div class="snap-head-title">
              <strong>Copy Question Image</strong>
              <small id="snap-q-meta"></small>
            </div>
            <button type="button" class="btn btn-ghost" id="snap-close" title="Close (Esc)">✕</button>
          </div>
          <div class="snap-scope-bar" id="snap-scope-bar"></div>
          <label class="snap-stem-toggle" id="snap-stem-wrap">
            <input type="checkbox" id="snap-stem-check" checked />
            <span>Include stem &amp; diagram</span>
          </label>
          <div class="snap-preview-wrap">
            <div class="snap-loading" id="snap-loading">Cropping question…</div>
            <img id="snap-preview-img" class="snap-preview-img" alt="Cropped question preview" />
          </div>
          <div class="snap-footer">
            <span class="snap-status" id="snap-status">Preparing image…</span>
            <div class="snap-footer-actions">
              <button type="button" class="btn" id="snap-share-btn">${canWebShare ? "Share / Save" : "Save PNG"}</button>
              <button type="button" class="btn btn-primary" id="snap-copy-btn">Copy Image</button>
            </div>
          </div>
        </div>
      `;

      modal.querySelector("#snap-close").onclick = closeSnapshotModal;
      modal.onclick = (e) => { if (e.target === modal) closeSnapshotModal(); };

      const stemCheck = modal.querySelector("#snap-stem-check");
      stemCheck.onchange = () => {
        snapState.includeStem = stemCheck.checked;
        refreshSnapshotPreview();
      };

      const copyBtn = modal.querySelector("#snap-copy-btn");
      const statusEl = modal.querySelector("#snap-status");
      copyBtn.onclick = () => {
        if (!snapState.latestResult && !snapState.renderPromise) return;
        const blobPromise = snapState.latestResult
          ? Promise.resolve(snapState.latestResult.blob)
          : snapState.renderPromise.then((res) => res.blob);

        if (snapState.copyResetTimer) {
          clearTimeout(snapState.copyResetTimer);
          snapState.copyResetTimer = null;
        }

        window.H2Snapshot.copyImageToClipboard(blobPromise)
          .then(() => {
            copyBtn.textContent = "Copied ✓";
            copyBtn.classList.remove("btn-primary");
            copyBtn.classList.add("btn-ok");
            statusEl.textContent = "Copied to clipboard.";
            snapState.copyResetTimer = setTimeout(() => {
              copyBtn.textContent = "Copy Image";
              copyBtn.classList.remove("btn-ok");
              copyBtn.classList.add("btn-primary");
            }, 2200);
          })
          .catch(() => {
            statusEl.textContent = "Direct copy unavailable here — tap Share / Save, or press & hold the image above → Copy.";
          });
      };

      const shareBtn = modal.querySelector("#snap-share-btn");
      shareBtn.onclick = async () => {
        const res = snapState.latestResult || (snapState.renderPromise ? await snapState.renderPromise.catch(() => null) : null);
        if (!res) return;
        const title = snapState.q ? `${snapState.q.school} ${snapState.q.qNum}` : "H2 Mathle Question";
        const outcome = await window.H2Snapshot.shareOrDownloadSnapshot(res.blob, res.filename, title);
        if (outcome === "shared") statusEl.textContent = "Image shared.";
        else if (outcome === "downloaded") statusEl.textContent = "Saved PNG.";
      };
    }

    const syncControls = () => {
      const scopeBar = modal.querySelector("#snap-scope-bar");
      const stemWrap = modal.querySelector("#snap-stem-wrap");
      const stemCheck = modal.querySelector("#snap-stem-check");
      const curQ = snapState.q;
      const parts = Array.isArray(curQ.parts) ? curQ.parts : [];
      const hasMulti = parts.length > 1;

      if (hasMulti) {
        const pills = [`<button type="button" class="snap-scope-btn${snapState.partIndex === null ? " active" : ""}" data-part="all">Full question</button>`];
        parts.forEach((p, idx) => {
          const active = snapState.partIndex === idx ? " active" : "";
          pills.push(`<button type="button" class="snap-scope-btn${active}" data-part="${idx}">Part ${escapeHtml(p.label)}</button>`);
        });
        scopeBar.innerHTML = pills.join("");
        scopeBar.style.display = "flex";
        scopeBar.querySelectorAll(".snap-scope-btn").forEach((btn) => {
          btn.onclick = () => {
            const raw = btn.dataset.part;
            snapState.partIndex = raw === "all" ? null : Number(raw);
            syncControls();
            refreshSnapshotPreview();
          };
        });
      } else {
        scopeBar.innerHTML = "";
        scopeBar.style.display = "none";
      }

      const hasStem = Boolean(curQ.stem || curQ.diagramSvg || curQ.diagramImg);
      const showStemToggle = snapState.partIndex !== null && hasStem;
      stemWrap.style.display = showStemToggle ? "inline-flex" : "none";
      stemCheck.checked = snapState.includeStem;
    };

    const refreshSnapshotPreview = () => {
      const loadingEl = modal.querySelector("#snap-loading");
      const imgEl = modal.querySelector("#snap-preview-img");
      const statusEl = modal.querySelector("#snap-status");
      const seq = ++snapState.renderSeq;
      snapState.latestResult = null;
      loadingEl.style.display = "flex";
      imgEl.classList.remove("ready");
      statusEl.textContent = "Cropping question…";

      const promise = window.H2Snapshot.renderQuestionSnapshot(snapState.q, {
        partIndex: snapState.partIndex,
        includeStem: snapState.includeStem,
        renderMathText,
        escapeHtml
      });
      snapState.renderPromise = promise;

      promise
        .then((res) => {
          if (seq !== snapState.renderSeq) return;
          snapState.latestResult = res;
          imgEl.src = res.dataUrl;
          imgEl.classList.add("ready");
          loadingEl.style.display = "none";
          statusEl.textContent = "Tap Copy, or press & hold / drag the image.";
        })
        .catch(() => {
          if (seq !== snapState.renderSeq) return;
          loadingEl.style.display = "none";
          statusEl.textContent = "Could not render image. Try again.";
        });
    };

    snapState.q = q;
    snapState.partIndex = (initialPartIndex !== null && q.parts && q.parts[initialPartIndex]) ? initialPartIndex : null;
    snapState.includeStem = true;
    if (snapState.copyResetTimer) {
      clearTimeout(snapState.copyResetTimer);
      snapState.copyResetTimer = null;
    }

    const copyBtn = modal.querySelector("#snap-copy-btn");
    copyBtn.textContent = "Copy Image";
    copyBtn.classList.remove("btn-ok");
    copyBtn.classList.add("btn-primary");
    modal.querySelector("#snap-q-meta").textContent = [q.school, q.paper, q.qNum].filter(Boolean).join(" · ");

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    syncControls();
    refreshSnapshotPreview();
  }

  const previousMastery = new Map();
  function renderPracticeMasteryView() {
    if (labsResizeObserver) {
      labsResizeObserver.disconnect();
      labsResizeObserver = null;
    }
    setPageTitle("Topic Mastery");
    activeQuestionId = null;
    updateWhiteboardCounter(null);
    syncOpenDrawers();
    syncFeedbackContext();
    updateMetaBar();
    syncUrlQuestion(null, "random");

    const main = document.getElementById("main-content");
    main.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "animate-in";
    main.appendChild(wrap);

    const { pureTopics, statsTopics } = getOrderedTopicsByCategory();
    const { overall, pure, stats, byTopic } = computeTopicMasteryData();
    const overallSolved = overall.daily + overall.practice;
    const overallPct = overall.total ? Math.round((overallSolved / overall.total) * 100) : 0;
    const remaining = Math.max(0, overall.total - overallSolved);

    const renderBar = (bucket, key) => {
      const total = bucket.total || 0;
      const segment = source => {
        const id = key + ":" + source;
        const width = (total ? bucket[source] / total * 100 : 0).toFixed(2) + "%";
        const from = previousMastery.get(id) ?? width;
        previousMastery.set(id, width);
        return `<span class="mastery-bar-seg is-${source}" style="--from:${from};--to:${width}"></span>`;
      };
      const solved = bucket.daily + bucket.practice;
      const rem = Math.max(0, total - solved);
      const isComplete = total > 0 && solved >= total;
      return `
        <div class="mastery-bar${isComplete ? " is-complete" : ""}" role="progressbar" aria-valuenow="${solved}" aria-valuemin="0" aria-valuemax="${total}" title="${bucket.daily} Daily · ${bucket.practice} Practice · ${rem} Remaining">
          ${segment("daily")}${segment("practice")}
        </div>
      `;
    };

    const banner = document.createElement("div");
    banner.className = "random-banner";
    banner.innerHTML = `
      <div class="practice-banner-head">
        <span class="practice-banner-title"><strong>Practice</strong><span class="practice-scope-progress">Topic mastery &middot; ${overallSolved} / ${overall.total} solved (${overallPct}%)</span></span>
        ${practiceSubSwitchHtml("mastery")}
      </div>
      <div class="mastery-legend" aria-label="Mastery bar color legend">
        <span class="mastery-legend-item"><span class="mastery-swatch is-daily" aria-hidden="true"></span>Daily (${overall.daily})</span>
        <span class="mastery-legend-item"><span class="mastery-swatch is-practice" aria-hidden="true"></span>Practice (${overall.practice})</span>
        <span class="mastery-legend-item"><span class="mastery-swatch is-remaining" aria-hidden="true"></span>Remaining (${remaining})</span>
      </div>
      ${renderBar(overall, "overall")}
    `;
    wrap.appendChild(banner);
    wirePracticeSubSwitch(banner);

    const renderCategorySection = (title, topics, catBucket) => {
      const catSolved = catBucket.daily + catBucket.practice;
      const catPct = catBucket.total ? Math.round((catSolved / catBucket.total) * 100) : 0;
      const card = document.createElement("section");
      card.className = "card mastery-card";
      const rowsHtml = topics.map(topic => {
        const t = byTopic.get(topic) || { topic, total: 0, daily: 0, practice: 0 };
        const solved = t.daily + t.practice;
        const pct = t.total ? Math.round((solved / t.total) * 100) : 0;
        const mastered = t.total > 0 && solved >= t.total;
        const sourceParts = [];
        if (t.daily > 0) sourceParts.push(`${t.daily} Daily`);
        if (t.practice > 0) sourceParts.push(`${t.practice} Practice`);
        const sourceText = sourceParts.length ? sourceParts.join(" · ") : "Not started";
        return `
          <div class="mastery-topic-row${mastered ? " is-mastered" : ""}">
            <div class="mastery-topic-top">
              <div class="mastery-topic-name-wrap">
                <button type="button" class="mastery-topic-link" data-mastery-topic="${escapeHtml(topic)}" title="Practice ${escapeHtml(topic)} questions">${escapeHtml(topic)} &rarr;</button>
                ${mastered ? '<span class="mastery-badge">Mastered</span>' : ""}
              </div>
              <div class="mastery-topic-meta">
                <span class="mastery-topic-sources">${sourceText}</span>
                <span class="mastery-topic-count">${solved} / ${t.total} <em>(${pct}%)</em></span>
              </div>
            </div>
            ${renderBar(t, topic)}
          </div>
        `;
      }).join("");

      card.innerHTML = `
        <div class="mastery-card-head">
          <div class="mastery-card-title-row">
            <h2 class="mastery-card-title">${title}</h2>
            <span class="mastery-card-subtotal">${catSolved} / ${catBucket.total} (${catPct}%)</span>
          </div>
          ${renderBar(catBucket, title)}
        </div>
        <div class="mastery-topic-list">
          ${rowsHtml}
        </div>
      `;
      card.querySelectorAll("[data-mastery-topic]").forEach(btn => {
        btn.onclick = () => {
          randomFilters.topic = btn.dataset.masteryTopic;
          randomFilters.status = "unseen";
          practiceSubMode = "questions";
          pickRandom(null);
        };
      });
      wrap.appendChild(card);
    };

    const grid = document.createElement("div");
    grid.className = "mastery-grid";
    wrap.appendChild(grid);
    const appendToGrid = (title, topics, bucket) => {
      const prevLen = wrap.children.length;
      renderCategorySection(title, topics, bucket);
      if (wrap.children.length > prevLen) grid.appendChild(wrap.lastElementChild);
    };
    if (pureTopics.length) appendToGrid("Pure Mathematics", pureTopics, pure);
    if (statsTopics.length) appendToGrid("Probability & Statistics", statsTopics, stats);
  }

  async function renderVisualLabsView() {
    if (labsResizeObserver) {
      labsResizeObserver.disconnect();
      labsResizeObserver = null;
    }
    setPageTitle("Visual labs");
    activeQuestionId = null;
    updateWhiteboardCounter(null);
    syncOpenDrawers();
    syncFeedbackContext();
    updateMetaBar();
    syncUrlQuestion(null, "random");

    const main = document.getElementById("main-content");
    main.innerHTML = "";
    const wrap = document.createElement("div");
    wrap.className = "animate-in";
    main.appendChild(wrap);

    const activeMeta = VISUAL_LABS.find(l => l.id === activeLabId) || VISUAL_LABS[0];
    activeLabId = activeMeta.id;

    const banner = document.createElement("div");
    banner.className = "random-banner";
    banner.innerHTML = `
      <div class="practice-banner-head">
        <span class="practice-banner-title"><strong>Practice</strong><span class="practice-scope-progress">Visual labs (Syllabus 9758)</span></span>
        ${practiceSubSwitchHtml("labs")}
      </div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
        <button type="button" class="btn" id="vl-practice-topic">Practice ${escapeHtml(activeMeta.topic)} questions &rarr;</button>
      </div>
    `;
    wrap.appendChild(banner);

    wirePracticeSubSwitch(banner);
    banner.querySelector("#vl-practice-topic").onclick = () => {
      randomFilters.topic = activeMeta.topic;
      practiceSubMode = "questions";
      pickRandom(null);
    };

    const rootEl = document.createElement("div");
    rootEl.className = "vl-root";
    rootEl.innerHTML = `
      <nav class="segmented vl-lab-nav" role="tablist" aria-label="Visual lab topics">
        ${VISUAL_LABS.map(l => `<button type="button" class="seg-btn ${l.id === activeLabId ? "active" : ""}" role="tab" aria-selected="${l.id === activeLabId ? "true" : "false"}" data-vl-tab="${l.id}">${escapeHtml(l.label)}</button>`).join("")}
      </nav>
      <div id="vl-active-host" class="vl-stack">
        <div class="card" style="padding:18px;color:var(--muted);font-family:var(--sans);">Loading visual lab...</div>
      </div>
    `;
    wrap.appendChild(rootEl);

    rootEl.querySelectorAll("[data-vl-tab]").forEach(btn => {
      btn.onclick = () => {
        activeLabId = btn.dataset.vlTab;
        renderVisualLabsView();
      };
    });

    try {
      const H2Labs = await ensureLabsLoaded();
      if (currentTab !== "random" || practiceSubMode !== "labs") return;
      const host = rootEl.querySelector("#vl-active-host");
      if (!host) return;
      const def = H2Labs && H2Labs.labs ? H2Labs.labs.get(activeLabId) : null;
      if (!def || typeof def.mount !== "function") {
        host.innerHTML = `<div class="card" style="padding:18px;color:var(--bad);font-family:var(--sans);">Could not load this visual lab.</div>`;
        return;
      }
      host.innerHTML = "";
      const inst = def.mount(host);
      const controls = host.querySelector(".controls-band");
      const plot = host.querySelector(".stage-vec > section, .stage-2col > section");
      if (plot && controls) plot.after(controls);
      requestAnimationFrame(() => {
        if (inst && typeof inst.onShow === "function") inst.onShow();
      });
      if (window.ResizeObserver) {
        labsResizeObserver = new ResizeObserver(() => {
          if (inst && typeof inst.onResize === "function") inst.onResize();
        });
        labsResizeObserver.observe(rootEl);
      }
    } catch (_) {
      const host = rootEl.querySelector("#vl-active-host");
      if (host) {
        host.innerHTML = `<div class="card" style="padding:18px;color:var(--bad);font-family:var(--sans);">Could not load visual lab scripts. Check your connection if offline.</div>`;
      }
    }
  }

  function pickRandom(cat = null) {
    if (currentTab === "random" && randomQuestion) syncBookmarkProgress(randomQuestion.id, randomState);
    practiceSubMode = "questions";
    const pool = getFilteredRandomPool(cat);
    if (!pool.length) {
      randomQuestion = null;
      randomState = {};
      renderCurrent();
      return;
    }
    const candidates = pool.length > 1 && randomQuestion ? pool.filter(q => q.id !== randomQuestion.id) : pool;
    randomQuestion = candidates[Math.floor(Math.random() * candidates.length)];
    randomState = makePracticeState(randomQuestion.id);
    renderCurrent();
  }

  function switchTab(tab, keepRandom = false) {
    if (!syncBanksReady) return;
    if (currentTab === "random" && randomQuestion) syncBookmarkProgress(randomQuestion.id, randomState);
    closeSnapshotModal();
    const prevTab = currentTab;
    currentTab = tab;
    if (analyticsBooted && tab !== prevTab) {
      trackEvent({ type: "tab", tab });
    }
    document.body.dataset.theme = tab;
    document.querySelectorAll(".tab-btn").forEach(b => {
      const active = b.dataset.tab === tab;
      b.classList.toggle("active", active);
      b.setAttribute("aria-selected", active ? "true" : "false");
    });
    if (tab === "random" && practiceSubMode !== "labs" && practiceSubMode !== "mastery" && (!randomQuestion || !keepRandom)) pickRandom();
    else renderCurrent();
    if (tab === "calendar" || tab === "mistakes") updateWhiteboardCounter(null);
  }

  function renderCurrent() {
    const today = getStudyDayKey();
    if (currentTab === "pure" || currentTab === "stats") {
      if (today < LAUNCH_DAY_KEY) {
        setPageTitle(TAB_LABELS[currentTab] || "Daily");
        syncUrlQuestion(null);
        activeQuestionId = null;
        updateWhiteboardCounter(null);
        syncOpenDrawers();
        syncFeedbackContext();
        updateMetaBar();
        const main = document.getElementById("main-content");
        main.innerHTML = `
          <div class="card animate-in">
            <h2 style="margin-top:0;">First Daily Question Unlocks Soon</h2>
            <p style="color:var(--muted);font-family:var(--sans);margin:0 0 16px;">
              Daily Pure and Statistics questions start on <strong>${formatShortDate(LAUNCH_DAY_KEY)}</strong> at <strong>6:00 AM SGT</strong>.
            </p>
            <button class="btn" id="open-practice-prelaunch">Open Practice Bank</button>
          </div>
        `;
        const practiceBtn = main.querySelector("#open-practice-prelaunch");
        if (practiceBtn) practiceBtn.onclick = () => switchTab("random");
        return;
      }
      const q = getDailyQuestion(today, currentTab);
      const rec = getDayRecord(today)[currentTab];
      renderQuestionView(q, rec, { dayKey: today });
    } else if (currentTab === "random") {
      if (practiceSubMode === "labs") renderVisualLabsView();
      else if (practiceSubMode === "mastery") renderPracticeMasteryView();
      else renderQuestionView(randomQuestion, randomState, { isRandom: true });
    } else if (currentTab === "calendar") {
      renderCalendarView();
    } else if (currentTab === "mistakes") {
      renderMistakeLogView();
    }
  }

  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.onclick = () => switchTab(btn.dataset.tab);
  });

  let displayedDay = getStudyDayKey();

  function refreshStudyDay() {
    const today = getStudyDayKey();
    if (today === displayedDay || !syncBanksReady) return;
    displayedDay = today;
    if (pendingAnswer) saveState();
    updateMetaBar();
    if (currentTab === "calendar") {
      calendarYear = calendarMonth = selectedCalendarDay = null;
      renderCalendarView();
    } else if (currentTab === "pure" || currentTab === "stats") {
      renderCurrent();
    }
  }

  function updateCountdown() {
    refreshStudyDay();
    const ms = getMsUntilNext6AM();
    const totalSec = Math.floor(ms / 1000);
    const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");
    document.getElementById("reset-timer").textContent = `${h}:${m}:${s}`;
  }

  function loadBankScripts() {
    const files = Array.isArray(window.H2_BANK_FILES) ? window.H2_BANK_FILES : [];
    if (!files.length || !window.registerQuestions) return Promise.reject(new Error("Missing question bank manifest or registry"));
    return Promise.all(files.map(src => new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = resolve;
      s.onerror = () => reject(new Error(src));
      document.body.appendChild(s);
    })));
  }

  // The desktop window has no system title bar, so the page draws its own window buttons.
  function setupTitlebar() {
    const bar = document.createElement("div");
    bar.className = "titlebar";
    bar.setAttribute("data-tauri-drag-region", "");
    const actions = [
      ["minimize", "Minimize", "M0 5.5h10"],
      ["toggleMaximize", "Maximize or restore", "M.5 .5h9v9h-9z"],
      ["close", "Close", "M0 0l10 10M10 0L0 10"]
    ];
    bar.innerHTML = actions.map(([action, label, path]) =>
      `<button type="button" data-window="${action}" aria-label="${label}" title="${label}"><svg width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="${path}"/></svg></button>`
    ).join("");
    bar.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (button) window.__TAURI__?.window.getCurrentWindow()[button.dataset.window]();
    });
    document.documentElement.classList.add("desktop-app");
    document.body.appendChild(bar);
  }

  function setupInstallButton() {
    const button = document.getElementById("btn-install");
    const separator = document.getElementById("install-sep");
    if (!button || !separator || !window.matchMedia) return;
    if (window.matchMedia("(display-mode: standalone)").matches || navigator.standalone) return;
    const show = (visible) => {
      button.hidden = separator.hidden = !visible;
    };
    let installPrompt = null;
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      installPrompt = event;
      show(true);
    });
    window.addEventListener("appinstalled", () => show(false));
    // Safari on iPhone and iPad has no install prompt, so explain the Share menu instead.
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    if (isIOS) show(true);
    button.onclick = async () => {
      if (!installPrompt) {
        document.getElementById("install-help").showModal();
        return;
      }
      const prompt = installPrompt;
      installPrompt = null;
      show(false);
      await prompt.prompt();
    };
  }

  window.H2Grader = {
    preprocessExpr,
    evalComplex,
    isNumericMatch,
    gradeSingleInput,
    createMathField,
    latexToMathML,
    latexToMathMLInline,
    renderMathText,
    renderSafeUserMath,
    escapeHtml,
    formatShortDate,
    LAUNCH_DAY_KEY,
    getSGTNow,
    getStudyDayKey,
    getMsUntilNext6AM,
    getQuestionDailyFrom,
    computeScheduledQuestion,
    sanitizeBackupState,
    mergeSyncState
  };

  window.H2Sync = {
    enable: enableOwnerSync,
    disable: disableOwnerSync,
    syncNow: () => syncPull({ force: true }),
    status: getOwnerSyncStatus
  };

  window.addEventListener("DOMContentLoaded", async () => {
    try {
      await openProgress();
    } catch (error) {
      console.error("Could not open progress", error);
      storageWarning("Could not open saved progress. Your original backup is intact. Close other tabs and reload.");
      return;
    }
    consumeSyncHash();
    updateCountdown();
    setInterval(updateCountdown, 1000);
    // The desktop app ships its files inside the exe, so it needs no service worker or install button.
    const isDesktopApp = location.hostname === "tauri.localhost";
    if (isDesktopApp) setupTitlebar();
    else setupInstallButton();
    if ("serviceWorker" in navigator && location.protocol.startsWith("http") && !isDesktopApp) {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    }
    if (navigator.storage && navigator.storage.persist) {
      navigator.storage.persist().catch(() => {});
    }
    if (window.matchMedia) setupToolSheets();
    const toggleTool = (modalId, openFn, closeFn) => {
      const m = document.getElementById(modalId);
      if (m && m.classList.contains("open")) closeFn();
      else openFn();
    };
    const mf26Btn = document.getElementById("btn-mf26");
    if (mf26Btn) mf26Btn.onclick = () => toggleTool("mf26-modal", openMF26Modal, closeMF26Modal);
    const gcBtn = document.getElementById("btn-gc");
    if (gcBtn) gcBtn.onclick = () => toggleTool("gc-modal", openGCModal, closeGCModal);
    const scratchBtn = document.getElementById("btn-whiteboard");
    if (scratchBtn) scratchBtn.onclick = () => toggleTool("whiteboard-modal", openWhiteboardModal, closeWhiteboardModal);
    const askBtn = document.getElementById("btn-ask");
    if (askBtn) askBtn.onclick = () => toggleTool("ask-modal", openAskModal, closeAskModal);
    const brandSub = document.querySelector(".brand-sub");
    if (brandSub) {
      let tapCount = 0;
      let lastTapAt = 0;
      brandSub.addEventListener("click", () => {
        const now = Date.now();
        tapCount = now - lastTapAt <= 2500 ? tapCount + 1 : 1;
        lastTapAt = now;
        if (tapCount >= 5) {
          tapCount = 0;
          lastTapAt = 0;
          openOwnerSyncPrompt();
        }
      });
    }
    const privacyBtn = document.getElementById("btn-privacy");
    const privacyPanel = document.getElementById("privacy-panel");
    const feedbackBtn = document.getElementById("btn-feedback");
    const feedbackForm = document.getElementById("feedback-form");
    const feedbackCancel = document.getElementById("feedback-cancel");
    const feedbackMsg = document.getElementById("feedback-message");
    const feedbackStatus = document.getElementById("feedback-status");
    const feedbackSubmit = document.getElementById("feedback-submit");
    if (privacyBtn && privacyPanel) {
      privacyBtn.onclick = () => {
        const open = privacyPanel.hidden;
        privacyPanel.hidden = !open;
        privacyBtn.setAttribute("aria-expanded", open ? "true" : "false");
        if (open && feedbackForm && !feedbackForm.hidden) {
          feedbackForm.hidden = true;
          if (feedbackBtn) feedbackBtn.setAttribute("aria-expanded", "false");
        }
      };
    }
    if (feedbackBtn && feedbackForm) {
      const setFeedbackOpen = (open) => {
        feedbackForm.hidden = !open;
        feedbackBtn.setAttribute("aria-expanded", open ? "true" : "false");
        if (open && privacyPanel && !privacyPanel.hidden) {
          privacyPanel.hidden = true;
          if (privacyBtn) privacyBtn.setAttribute("aria-expanded", "false");
        }
        if (open) {
          syncFeedbackContext();
          if (feedbackStatus && !feedbackSubmit?.disabled) feedbackStatus.textContent = "";
          if (feedbackMsg) feedbackMsg.focus();
        }
      };
      feedbackBtn.onclick = () => setFeedbackOpen(feedbackForm.hidden);
      if (feedbackCancel) feedbackCancel.onclick = () => setFeedbackOpen(false);
      feedbackForm.onsubmit = async (e) => {
        e.preventDefault();
        if (feedbackSubmit?.disabled) return;
        const honey = feedbackForm.querySelector('input[name="_honey"]');
        if (honey && honey.value) return;
        const msg = (feedbackMsg ? feedbackMsg.value : "").trim();
        if (!msg) return;
        const typeEl = document.getElementById("feedback-type");
        const emailEl = document.getElementById("feedback-email");
        const ctx = getFeedbackContext();
        const feedbackType = typeEl ? typeEl.value : "Feedback";
        const replyEmail = emailEl ? emailEl.value.trim() : "";
        if (feedbackSubmit) {
          feedbackSubmit.disabled = true;
          feedbackSubmit.textContent = "Sending...";
        }
        if (feedbackStatus) {
          feedbackStatus.style.color = "var(--muted)";
          feedbackStatus.textContent = "";
        }
        const slowSend = setTimeout(() => {
          if (feedbackStatus) feedbackStatus.textContent = "Still sending. You can keep practising on this page.";
        }, 3000);
        try {
          const res = await fetch(FORMSUBMIT_ENDPOINT, {
            method: "POST",
            headers: { Accept: "application/json" },
            // Standard form encoding avoids a cross-origin preflight.
            body: new URLSearchParams({
              _subject: `[H2 Mathle] ${feedbackType}${ctx.qId ? ` (${ctx.qId})` : ""}`,
              _template: "table",
              type: feedbackType,
              question: ctx.qId || "None (not on a question)",
              tab: TAB_LABELS[ctx.tab] || ctx.tab,
              page_url: ctx.url,
              reply_email: replyEmail || "Not provided",
              message: msg
            })
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          trackEvent({ type: "feedback" });
          if (feedbackMsg?.value.trim() === msg) feedbackMsg.value = "";
          if (feedbackStatus) {
            feedbackStatus.style.color = "var(--ok)";
            feedbackStatus.textContent = "Sent. Thanks for the feedback.";
          }
        } catch (_) {
          if (feedbackStatus) {
            feedbackStatus.style.color = "var(--bad)";
            feedbackStatus.textContent = "Could not send right now. Please try again.";
          }
        } finally {
          clearTimeout(slowSend);
          if (feedbackSubmit) {
            feedbackSubmit.disabled = false;
            feedbackSubmit.textContent = "Send";
          }
        }
      };
    }
    const shortcuts = document.getElementById("shortcuts");
    document.getElementById("btn-shortcuts").onclick = () => shortcuts.showModal();

    function partShortcut(key) {
      const parts = [...document.querySelectorAll("#parts-container .part-card")];
      if (!parts.length) return;
      const current = parts.indexOf(document.activeElement.closest(".part-card"));
      const visible = parts.findIndex(part => part.getBoundingClientRect().bottom > 40);
      let index = current < 0 ? Math.max(0, visible) : current;
      if (current >= 0 && key === "j") index = Math.min(index + 1, parts.length - 1);
      if (current >= 0 && key === "k") index = Math.max(index - 1, 0);
      const part = parts[index];
      part.tabIndex = -1;
      part.focus({ preventScroll: true });
      part.scrollIntoView({ block: "nearest" });
      if (key === "f") part.querySelector(".part-flag-btn").click();
      if (key === "p") part.querySelector(".part-pin-dot").click();
    }

    function markShortcutFocus() {
      const target = document.activeElement;
      if (!target.matches(".folio-tools button, .tool-dock button")) return;
      target.classList.add("shortcut-focus");
      target.addEventListener("blur", () => target.classList.remove("shortcut-focus"), { once: true });
    }
    document.addEventListener("keydown", (e) => {
      if (e.defaultPrevented || e.isComposing || document.querySelector("dialog[open]")) return;
      if (e.key === "Escape") {
        const shortcut = document.activeElement.classList.contains("shortcut-focus");
        closeSnapshotModal(); closeMF26Modal(); closeGCModal(); closeWhiteboardModal(); closeAskModal();
        if (shortcut) markShortcutFocus();
        return;
      }
      if (isEditableTarget(e.target)) return;
      const scratchModal = document.getElementById("whiteboard-modal");
      if (scratchModal && scratchModal.classList.contains("open") && (e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (scratchModal._undoWhiteboard) scratchModal._undoWhiteboard();
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (document.querySelector('#snap-modal[aria-hidden="false"]')) return;
      if (e.key === "?") {
        e.preventDefault();
        shortcuts.showModal();
        return;
      }
      if (!e.shiftKey && !e.repeat && !document.querySelector(".app-shell[inert]")) {
        const key = e.key.toLowerCase();
        if (key === "b") document.getElementById("q-bookmark-btn")?.click();
        if (["j", "k", "f", "p"].includes(key)) partShortcut(key);
      }
      const tabKeys = { "1": "pure", "2": "stats", "3": "random", "4": "calendar", "5": "mistakes" };
      if (tabKeys[e.key]) { switchTab(tabKeys[e.key]); return; }
      if (e.key === "m" || e.key === "M") toggleTool("mf26-modal", openMF26Modal, closeMF26Modal);
      else if (e.key === "c" || e.key === "C") toggleTool("gc-modal", openGCModal, closeGCModal);
      else if (e.key === "w" || e.key === "W") toggleTool("whiteboard-modal", openWhiteboardModal, closeWhiteboardModal);
      else if (e.key === "a" || e.key === "A") toggleTool("ask-modal", openAskModal, closeAskModal);
      else return;
      markShortcutFocus();
    });
    try {
      await loadBankScripts();
    } catch (error) {
      console.error("Question bank load failed", error);
      const main = document.getElementById("main-content");
      main.innerHTML = '<div class="card" role="alert"><p>Some questions could not load. Your saved progress is unchanged. Check your connection and try again.</p><button class="btn">Retry</button></div>';
      main.querySelector("button").onclick = () => location.reload();
      return;
    }
    syncBanksReady = true;
    displayedDay = getStudyDayKey();
    const qParam = new URLSearchParams(window.location.search).get("q");
    const linkedQ = qParam && Array.isArray(window.H2_QUESTIONS)
      ? window.H2_QUESTIONS.find(x => x.id === qParam)
      : null;
    if (linkedQ) {
      practiceSubMode = "questions";
      randomQuestion = linkedQ;
      randomState = makePracticeState(linkedQ.id);
      switchTab("random", true);
    } else {
      const hasLabHash = applyHashLabRoute();
      switchTab(getTabFromHash() || "pure", hasLabHash);
    }
    analyticsBooted = true;
    trackEvent({ type: "visit", tab: currentTab, ref: getReferrerHost() });
    if (loadSyncMeta()?.token) {
      syncPull({ force: true });
    }
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") refreshStudyDay();
        if (document.visibilityState === "hidden" && pendingAnswer) saveState();
        if (document.visibilityState === "hidden" && currentTab === "random" && randomQuestion) {
          syncBookmarkProgress(randomQuestion.id, randomState);
        }
        const meta = loadSyncMeta();
        if (!meta?.token) return;
        if (document.visibilityState === "hidden") {
          if (meta.dirty) syncPush({ keepalive: true });
        } else if (document.visibilityState === "visible") {
          if (meta.dirty) syncPush();
          else syncPull();
        }
      });
    }
    window.addEventListener("focus", async () => {
      await reloadProgress();
      const meta = loadSyncMeta();
      if (!meta?.token) return;
      if (meta.dirty) syncPush();
      else syncPull();
    });
    window.addEventListener("pagehide", () => {
      if (pendingAnswer) saveState();
      if (currentTab === "random" && randomQuestion) syncBookmarkProgress(randomQuestion.id, randomState);
      const meta = loadSyncMeta();
      if (meta?.token && meta.dirty) syncPush({ keepalive: true });
    });
    window.addEventListener("online", () => {
      const meta = loadSyncMeta();
      if (!meta?.token) return;
      if (meta.dirty) syncPush();
      else syncPull({ force: true });
    });
    window.addEventListener("hashchange", () => {
      if (consumeSyncHash()) return;
      const hasLabHash = applyHashLabRoute();
      const targetTab = getTabFromHash();
      if (hasLabHash) {
        switchTab("random", true);
        return;
      }
      if (targetTab && targetTab !== currentTab) {
        if (targetTab === "random") practiceSubMode = "questions";
        switchTab(targetTab);
      } else if (targetTab === "random" && practiceSubMode !== "questions") {
        practiceSubMode = "questions";
        switchTab("random", true);
      }
    });

    const mainEl = document.getElementById("main-content");
    if (mainEl) {
      let snapRaf = 0;
      let cardRO = null;

      function snapLastCardToGrid() {
        // Snapping during a reflection transition moves the footer in 20px steps.
        if (mainEl.querySelector(".vl-root, .notes-panel")) return;
        const cards = mainEl.querySelectorAll(".card");
        if (!cards.length) return;
        if (window.innerWidth <= 860) {
          cards.forEach((c) => { if (c.style.paddingBottom) c.style.paddingBottom = ""; });
          return;
        }
        const lastCard = cards[cards.length - 1];
        cards.forEach((c) => { if (c !== lastCard && c.style.paddingBottom) c.style.paddingBottom = ""; });
        const visibleChildren = [...lastCard.children].filter((el) => el.offsetParent !== null);
        const lastChild = visibleChildren[visibleChildren.length - 1];
        if (!lastChild) return;
        const cardTransform = getComputedStyle(lastCard).transform;
        const ty = cardTransform && cardTransform !== "none" ? (new DOMMatrix(cardTransform).m42 || 0) : 0;
        const lastRect = lastChild.getBoundingClientRect();
        const lastMb = parseFloat(getComputedStyle(lastChild).marginBottom) || 0;
        const contentBottomDoc = (lastRect.bottom - ty) + window.scrollY + lastMb;
        const snappedLineY = Math.ceil((contentBottomDoc + 20) / 20) * 20;
        const nextPad = Math.max(20, snappedLineY - contentBottomDoc);
        const curPad = parseFloat(lastCard.style.paddingBottom) || 0;
        if (Math.abs(nextPad - curPad) > 0.25) {
          lastCard.style.paddingBottom = nextPad.toFixed(2) + "px";
        }
      }

      function scheduleGridSnap() {
        if (snapRaf) return;
        snapRaf = requestAnimationFrame(() => {
          snapRaf = 0;
          snapLastCardToGrid();
        });
      }

      function bindCardResizeObserver() {
        if (!window.ResizeObserver) return;
        if (cardRO) cardRO.disconnect();
        if (mainEl.querySelector(".vl-root, .notes-panel")) return;
        cardRO = new ResizeObserver(scheduleGridSnap);
        const cards = mainEl.querySelectorAll(".card");
        const lastCard = cards[cards.length - 1];
        if (!lastCard) return;
        [...lastCard.children].forEach((el) => cardRO.observe(el));
        lastCard.querySelectorAll("textarea").forEach((ta) => cardRO.observe(ta));
      }

      const mainMO = new MutationObserver(() => {
        bindCardResizeObserver();
        scheduleGridSnap();
      });
      mainMO.observe(mainEl, { childList: true, subtree: true });
      mainEl.addEventListener("animationend", scheduleGridSnap);
      window.addEventListener("resize", scheduleGridSnap);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(scheduleGridSnap);
      }
      bindCardResizeObserver();
      scheduleGridSnap();
    }
  });
})();
