const ALLOWED_ORIGINS = new Set([
  "https://h2mathle.com",
  "https://www.h2mathle.com"
]);

const VALID_TABS = new Set(["pure", "stats", "random", "calendar", "mistakes"]);
// Keep historical counts and accept events from cached clients.
const LEGACY_BOARD_KEY = "scratchpad";
const VALID_TOOLS = new Set(["mf27", "gc", "whiteboard", LEGACY_BOARD_KEY, "ask"]);
const VALID_EVENTS = new Set([
  "practice_mark_solved",
  "practice_unmark",
  "part_flag",
  "question_bookmark",
  "focus_mode",
  "backup_export",
  "backup_import",
  "gc_tab_stats",
  "gc_tab_calc",
  "gc_tab_solve",
  "gc_tab_calculus",
  "gc_tab_graph"
]);
const VALID_MODES = new Set(["daily_pure", "daily_stats", "past_day", "practice"]);
const VALID_CATEGORIES = new Set(["pure", "stats", ""]);
const VALID_ACTIONS = new Set([
  "check_ok",
  "check_bad",
  "self_ok",
  "self_bad",
  "reveal",
  "override_ok"
]);
const VALID_QSTATUSES = new Set(["attempted", "ok", "bad"]);
const BOT_UA_RE = /bot|crawler|spider|headless|lighthouse|pingdom|uptime|slurp|bingpreview/i;
const QID_RE = /^[A-Za-z0-9_-]{3,48}$/;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const RANGE_DAYS = new Set(["1", "7", "14", "30", "90", "all"]);
const MAX_SYNC_BYTES = 512 * 1024;
const OWNER_SYNC_TABLE_SQL =
  "CREATE TABLE IF NOT EXISTS owner_sync (" +
  "id INTEGER PRIMARY KEY CHECK (id = 1), " +
  "version INTEGER NOT NULL DEFAULT 0, " +
  "payload TEXT NOT NULL, " +
  "updated_at INTEGER NOT NULL" +
  ")";

function isPlainObject(v) {
  return Boolean(v) && typeof v === "object" && !Array.isArray(v);
}

function validateSyncState(state) {
  return (
    isPlainObject(state) &&
    isPlainObject(state.days) &&
    (state.notes === undefined || isPlainObject(state.notes)) &&
    (state.practiceSolved === undefined || isPlainObject(state.practiceSolved)) &&
    (state.bookmarks === undefined || isPlainObject(state.bookmarks))
  );
}

function getStudyDay(nowMs = Date.now()) {
  // SGT is UTC+8; the 6:00 AM SGT reset corresponds to UTC+2.
  return new Date(nowMs + 2 * 3600_000).toISOString().slice(0, 10);
}

function getRangeStartDay(daysParam, nowMs = Date.now()) {
  if (daysParam === "all") return "0000-00-00";
  const count = Number(daysParam);
  const offsetDays = Math.max(0, count - 1);
  return getStudyDay(nowMs - offsetDays * 86400_000);
}

function isAllowedOrigin(origin) {
  return typeof origin === "string" && ALLOWED_ORIGINS.has(origin);
}

function corsHeadersForIngest(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin"
  };
  if (isAllowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

function corsHeadersForSync(origin) {
  const headers = {
    "Access-Control-Allow-Methods": "GET, PUT, OPTIONS",
    "Access-Control-Allow-Headers": "Authorization, Content-Type",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow"
  };
  if (isAllowedOrigin(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}

const OWNER_RECORDS_SQL = `CREATE TABLE IF NOT EXISTS owner_records (
  section TEXT NOT NULL,
  id TEXT NOT NULL,
  value TEXT,
  version INTEGER NOT NULL,
  PRIMARY KEY (section, id)
);`;

function jsonResponse(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...extraHeaders
    }
  });
}

function sanitizeReferrerHost(raw) {
  if (typeof raw !== "string") return "";
  let host = raw.trim().slice(0, 120).toLowerCase();
  if (!host) return "";
  host = host.replace(/^https?:\/\//, "").split(/[/?#:]/)[0];
  if (!host || host === "h2mathle.com" || host === "www.h2mathle.com") return "";
  if (!/^[a-z0-9.-]+$/.test(host)) return "";
  return host;
}

function clampInt(val, min, max, fallback = min) {
  if (typeof val !== "number" || !Number.isFinite(val)) return fallback;
  const intVal = Math.trunc(val);
  if (intVal < min) return min;
  if (intVal > max) return max;
  return intVal;
}

async function readBoundedText(request, maxBytes = 2048) {
  const contentLengthHeader = request.headers.get("Content-Length");
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      return null;
    }
  }
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        totalBytes += value.byteLength;
        if (totalBytes > maxBytes) {
          await reader.cancel().catch(() => {});
          return null;
        }
        chunks.push(value);
      }
    }
  } finally {
    reader.releaseLock();
  }
  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder().decode(merged);
}

async function makeAnonHash(secret, studyDay, ip, ua) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(studyDay + "|" + ip + "|" + ua)
  );
  const bytes = new Uint8Array(sig, 0, 8);
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

async function verifyBearerToken(authHeader, expectedSecret) {
  if (typeof authHeader !== "string" || typeof expectedSecret !== "string" || !expectedSecret) {
    return false;
  }
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return false;
  const provided = match[1].trim();
  if (!provided) return false;

  const encoder = new TextEncoder();
  const [providedHash, expectedHash] = await Promise.all([
    crypto.subtle.digest("SHA-256", encoder.encode(provided)),
    crypto.subtle.digest("SHA-256", encoder.encode(expectedSecret))
  ]);
  return crypto.subtle.timingSafeEqual(providedHash, expectedHash);
}

function upsertVisitorStmt(db, { studyDay, anonHash, referrerHost, country, device, nowSec }) {
  return db
    .prepare(
      "INSERT INTO daily_visitors (study_day, anon_hash, referrer_host, country, device, first_seen_at, last_seen_at) " +
      "VALUES (?, ?, ?, ?, ?, ?, ?) " +
      "ON CONFLICT (study_day, anon_hash) DO UPDATE SET " +
      "referrer_host = CASE WHEN daily_visitors.referrer_host = '' AND excluded.referrer_host != '' THEN excluded.referrer_host ELSE daily_visitors.referrer_host END, " +
      "country = CASE WHEN daily_visitors.country = '' AND excluded.country != '' THEN excluded.country ELSE daily_visitors.country END, " +
      "last_seen_at = excluded.last_seen_at"
    )
    .bind(studyDay, anonHash, referrerHost, country, device, nowSec, nowSec);
}

function incrementCounterStmt(db, studyDay, metric, delta = 1) {
  return db
    .prepare(
      "INSERT INTO daily_counters (study_day, metric, count) VALUES (?, ?, ?) " +
      "ON CONFLICT (study_day, metric) DO UPDATE SET count = daily_counters.count + excluded.count"
    )
    .bind(studyDay, metric, delta);
}

async function handleIngest(request, env) {
  const origin = request.headers.get("Origin");
  if (!isAllowedOrigin(origin)) {
    return jsonResponse({ error: "Forbidden origin" }, 403);
  }
  const corsHeaders = corsHeadersForIngest(origin);

  const ua = request.headers.get("User-Agent") || "";
  if (BOT_UA_RE.test(ua)) {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  const rawBody = await readBoundedText(request, 2048);
  if (rawBody === null) {
    return jsonResponse({ error: "Payload too large" }, 413, corsHeaders);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch (_) {
    return jsonResponse({ error: "Invalid JSON" }, 400, corsHeaders);
  }

  if (!payload || typeof payload !== "object" || typeof payload.type !== "string") {
    return jsonResponse({ error: "Invalid event payload" }, 400, corsHeaders);
  }
  if (!env.HASH_SECRET) {
    throw new Error("HASH_SECRET is not configured");
  }

  const nowMs = Date.now();
  const studyDay = getStudyDay(nowMs);
  const nowSec = Math.floor(nowMs / 1000);
  const ip = request.headers.get("CF-Connecting-IP") || "";
  const visitor = typeof payload.visitorId === "string" &&
    /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(payload.visitorId)
    ? payload.visitorId : null;
  const anonHash = await makeAnonHash(env.HASH_SECRET, studyDay, visitor || ip, visitor ? "browser" : ua);
  const country = request.cf && typeof request.cf.country === "string" ? request.cf.country.slice(0, 8) : "";
  const device = /mobile|android|iphone|ipad|ipod/i.test(ua) ? "mobile" : "desktop";

  const stmts = [];
  let dailySolveMode = null;

  switch (payload.type) {
    case "visit": {
      const refHost = sanitizeReferrerHost(payload.ref);
      const tab = typeof payload.tab === "string" && VALID_TABS.has(payload.tab) ? payload.tab : null;
      stmts.push(
        upsertVisitorStmt(env.DB, { studyDay, anonHash, referrerHost: refHost, country, device, nowSec }),
        incrementCounterStmt(env.DB, studyDay, "pageview", 1)
      );
      if (tab) {
        stmts.push(incrementCounterStmt(env.DB, studyDay, "tab:" + tab, 1));
      }
      break;
    }

    case "tab": {
      if (typeof payload.tab !== "string" || !VALID_TABS.has(payload.tab)) {
        return jsonResponse({ error: "Invalid tab" }, 400, corsHeaders);
      }
      stmts.push(incrementCounterStmt(env.DB, studyDay, "tab:" + payload.tab, 1));
      break;
    }

    case "tool": {
      if (typeof payload.tool !== "string" || !VALID_TOOLS.has(payload.tool)) {
        return jsonResponse({ error: "Invalid tool" }, 400, corsHeaders);
      }
      stmts.push(incrementCounterStmt(env.DB, studyDay, "tool:" + (payload.tool === "whiteboard" ? LEGACY_BOARD_KEY : payload.tool), 1));
      break;
    }

    case "event": {
      if (typeof payload.name !== "string" || !VALID_EVENTS.has(payload.name)) {
        return jsonResponse({ error: "Invalid event" }, 400, corsHeaders);
      }
      stmts.push(incrementCounterStmt(env.DB, studyDay, "event:" + payload.name, 1));
      break;
    }

    case "feedback": {
      stmts.push(incrementCounterStmt(env.DB, studyDay, "feedback:sent", 1));
      break;
    }

    case "progress": {
      const qId = payload.qId;
      const mode = payload.mode;
      const category = typeof payload.category === "string" ? payload.category : "";
      const action = payload.action;
      const qStatus = payload.qStatus;

      if (
        typeof qId !== "string" || !QID_RE.test(qId) ||
        typeof mode !== "string" || !VALID_MODES.has(mode) ||
        !VALID_CATEGORIES.has(category) ||
        typeof action !== "string" || !VALID_ACTIONS.has(action) ||
        typeof qStatus !== "string" || !VALID_QSTATUSES.has(qStatus)
      ) {
        return jsonResponse({ error: "Invalid progress fields" }, 400, corsHeaders);
      }

      const partsTotal = clampInt(payload.partsTotal, 1, 30, 1);
      const partsDone = clampInt(payload.partsDone, 0, partsTotal, 0);
      const partsOk = clampInt(payload.partsOk, 0, partsTotal, 0);
      const elapsedSec = clampInt(payload.elapsedSec, 0, 86400, 0);
      const autoInc = action === "check_ok" || action === "check_bad" ? 1 : 0;
      const revealInc = action === "reveal" ? 1 : 0;
      const isDailySolve = (mode === "daily_pure" || mode === "daily_stats") && qStatus === "ok";

      stmts.push(
        upsertVisitorStmt(env.DB, { studyDay, anonHash, referrerHost: "", country, device, nowSec }),
        env.DB
          .prepare(
            "INSERT INTO question_outcomes (" +
            "study_day, anon_hash, question_id, mode, category, status, " +
            "parts_done, parts_total, parts_ok, auto_checks, reveals, elapsed_sec, first_at, updated_at" +
            ") VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?) " +
            "ON CONFLICT (study_day, anon_hash, question_id, mode) DO UPDATE SET " +
            "category = CASE WHEN excluded.category != '' THEN excluded.category ELSE question_outcomes.category END, " +
            "status = excluded.status, " +
            "parts_done = excluded.parts_done, " +
            "parts_total = MAX(question_outcomes.parts_total, excluded.parts_total), " +
            "parts_ok = excluded.parts_ok, " +
            "auto_checks = question_outcomes.auto_checks + excluded.auto_checks, " +
            "reveals = question_outcomes.reveals + excluded.reveals, " +
            "elapsed_sec = MAX(question_outcomes.elapsed_sec, excluded.elapsed_sec), " +
            "updated_at = excluded.updated_at"
          )
          .bind(
            studyDay, anonHash, qId, mode, category, qStatus,
            partsDone, partsTotal, partsOk, autoInc, revealInc, elapsedSec, nowSec, nowSec
          ),
        incrementCounterStmt(env.DB, studyDay, "part:" + action, 1)
      );

      if (isDailySolve) {
        dailySolveMode = mode;
        stmts.push(
          env.DB
            .prepare(
              "INSERT OR IGNORE INTO daily_solvers (study_day, mode, anon_hash, solve_rank, solved_at) " +
              "SELECT ?, ?, ?, " +
              "COALESCE((SELECT MAX(solve_rank) FROM daily_solvers WHERE study_day = ? AND mode = ?), 0) + 1, ? " +
              "WHERE NOT EXISTS (SELECT 1 FROM daily_solvers WHERE study_day = ? AND mode = ? AND anon_hash = ?)"
            )
            .bind(studyDay, mode, anonHash, studyDay, mode, nowSec, studyDay, mode, anonHash),
          env.DB
            .prepare("SELECT solve_rank FROM daily_solvers WHERE study_day = ? AND mode = ? AND anon_hash = ?")
            .bind(studyDay, mode, anonHash)
        );
      }
      break;
    }

    default:
      return jsonResponse({ error: "Invalid event type" }, 400, corsHeaders);
  }

  const batchRes = await env.DB.batch(stmts);
  if (dailySolveMode) {
    const rank = Number(batchRes[batchRes.length - 1].results?.[0]?.solve_rank) || 0;
    return jsonResponse(
      { ok: true, rank, isFirst: rank === 1, mode: dailySolveMode, studyDay },
      200,
      { ...corsHeaders, "Cache-Control": "no-store" }
    );
  }
  return new Response(null, { status: 204, headers: corsHeaders });
}

async function handleOwnerSync(request, env, method) {
  const origin = request.headers.get("Origin");
  if (origin && !isAllowedOrigin(origin)) {
    return jsonResponse({ error: "Forbidden origin" }, 403);
  }
  const corsHeaders = corsHeadersForSync(origin);

  const authed = await verifyBearerToken(
    request.headers.get("Authorization"),
    env.SYNC_TOKEN || env.ADMIN_TOKEN
  );
  if (!authed) {
    return jsonResponse({ error: "Unauthorized" }, 401, corsHeaders);
  }

  const url = new URL(request.url);
  const incremental = url.searchParams.has("since");
  const since = Number(url.searchParams.get("since"));
  if (!Number.isSafeInteger(since) || since < 0) return jsonResponse({ error: "Invalid cursor" }, 400, corsHeaders);

  const db = env.DB;
  const stmt = (sql, ...args) => db.prepare(sql).bind(...args);
  const head = "SELECT version, value AS updated_at FROM owner_records WHERE section = '' AND id = ''";
  const read = async (conflict = false) => {
    const [info, rows] = await db.batch([
      stmt(head),
      stmt("SELECT section, id, value FROM owner_records WHERE section <> '' AND (version > ? OR ? > (SELECT version FROM owner_records WHERE section = '')) ORDER BY section, id",
        incremental ? since : 0, since)
    ]);
    const { version, updated_at } = info.results[0];
    const result = { ok: !conflict, version, updatedAt: Number(updated_at) };
    if (incremental) {
      result.changes = rows.results.map(r => [r.section, r.id, JSON.parse(r.value)]);
    } else {
      const state = { days: {}, notes: {}, practiceSolved: {}, bookmarks: {} };
      for (const r of rows.results) {
        if (r.value !== null) state[r.section][r.id] = JSON.parse(r.value);
      }
      result.state = version ? state : null;
    }
    if (conflict) result.error = "Version conflict";
    return jsonResponse(result, conflict ? 409 : 200, corsHeaders);
  };

  // Keep the original snapshot intact. Import it and publish the cursor in one transaction.
  const initialize = async () => {
    await db.batch([
      stmt(OWNER_SYNC_TABLE_SQL),
      stmt(OWNER_RECORDS_SQL),
      stmt("CREATE INDEX IF NOT EXISTS owner_changes ON owner_records(version)"),
      stmt(`INSERT INTO owner_records(section,id,value,version)
        SELECT groups.key, entries.key, CASE WHEN entries.type='text' THEN json_quote(entries.value) ELSE entries.value END, old.version
        FROM owner_sync old, json_each(old.payload) groups, json_each(groups.value) entries
        WHERE groups.key IN ('days','notes','practiceSolved','bookmarks')
          AND NOT EXISTS (SELECT 1 FROM owner_records WHERE section = '')`),
      stmt(`INSERT OR IGNORE INTO owner_records(section,id,value,version)
        VALUES ('','',COALESCE((SELECT updated_at FROM owner_sync WHERE id=1),0),
        COALESCE((SELECT version FROM owner_sync WHERE id=1),0))`)
    ]);
  };

  const write = async (base, changes) => {
    const now = Date.now();
    const guard = "(SELECT version FROM owner_records WHERE section = '' AND id = '') = ?";
    const statements = [];
    if (!incremental) {
      statements.push(stmt("UPDATE owner_records SET value=NULL, version=? WHERE section <> '' AND " + guard, base + 1, base));
    }
    // Advance the cursor last so a stale request cannot change even one record.
    statements.push(
      stmt(`INSERT INTO owner_records(section,id,value,version)
        SELECT json_extract(value,'$[0]'), json_extract(value,'$[1]'), json_extract(value,'$[2]'), ?
        FROM json_each(?) WHERE ${guard}
        ON CONFLICT(section,id) DO UPDATE SET value=excluded.value, version=excluded.version`,
        base + 1, JSON.stringify(changes), base),
      stmt("UPDATE owner_records SET version=?, value=? WHERE section='' AND id='' AND version=?", base + 1, now, base)
    );
    const results = await db.batch(statements);
    if (!results.at(-1).meta.changes) return read(true);
    return jsonResponse({ ok: true, version: base + 1, updatedAt: now }, 200, corsHeaders);
  };

  let operation = read;
  if (method === "PUT") {
    const raw = await readBoundedText(request, incremental ? 1800000 : MAX_SYNC_BYTES);
    if (raw === null) return jsonResponse({ error: "Payload too large" }, 413, corsHeaders);
    let body;
    try { body = JSON.parse(raw); } catch (_) {
      return jsonResponse({ error: "Invalid JSON" }, 400, corsHeaders);
    }
    const sections = ["days", "notes", "practiceSolved", "bookmarks"];
    const changes = incremental ? body?.changes : validateSyncState(body?.state) &&
      sections.flatMap(section => Object.entries(body.state[section] || {}).map(([id, value]) => [section, id, value]));
    if (!Number.isSafeInteger(body?.baseVersion) || body.baseVersion < 0 ||
        !Array.isArray(changes) || (incremental && (since !== body.baseVersion || !changes.length)) ||
        !changes.every(row => Array.isArray(row) && row.length === 3 && sections.includes(row[0]) &&
          typeof row[1] === "string" && (row[0] === "days" ? DAY_RE : /^[A-Za-z0-9_-]{1,128}$/).test(row[1]) &&
          !["__proto__", "constructor", "prototype"].includes(row[1]) &&
          (row[2] === null || isPlainObject(row[2])))) {
      return jsonResponse({ error: "Invalid sync payload" }, 400, corsHeaders);
    }
    operation = () => write(body.baseVersion, changes);
  }
  try {
    const [current] = await db.batch([stmt(head)]);
    if (!current.results.length) await initialize();
  } catch (error) {
    if (!/no such table/i.test(String(error))) throw error;
    await initialize();
  }
  return operation();
}

async function handleAdminStats(request, env, url) {
  const noStoreHeaders = {
    "Cache-Control": "no-store",
    "X-Robots-Tag": "noindex, nofollow"
  };

  const authed = await verifyBearerToken(request.headers.get("Authorization"), env.ADMIN_TOKEN);
  if (!authed) {
    return jsonResponse({ error: "Unauthorized" }, 401, noStoreHeaders);
  }

  const rawDays = (url.searchParams.get("days") || "14").trim().toLowerCase();
  const daysParam = RANGE_DAYS.has(rawDays) ? rawDays : "14";
  const nowMs = Date.now();
  const today = getStudyDay(nowMs);
  const rangeStart = getRangeStartDay(daysParam, nowMs);

  const batchResults = await env.DB.batch([
    env.DB.prepare("SELECT COUNT(*) AS visitors FROM daily_visitors WHERE study_day = ?").bind(today),
    env.DB.prepare("SELECT COUNT(DISTINCT anon_hash) AS active_solvers FROM question_outcomes WHERE study_day = ?").bind(today),
    env.DB.prepare(
      "SELECT mode, COUNT(*) AS attempted, " +
      "SUM(CASE WHEN status = 'ok' THEN 1 ELSE 0 END) AS solved, " +
      "SUM(CASE WHEN status = 'bad' THEN 1 ELSE 0 END) AS missed " +
      "FROM question_outcomes WHERE study_day = ? GROUP BY mode"
    ).bind(today),
    env.DB.prepare("SELECT metric, count FROM daily_counters WHERE study_day = ?").bind(today),
    env.DB.prepare("SELECT COUNT(*) AS visitor_days FROM daily_visitors WHERE study_day >= ?").bind(rangeStart),
    env.DB.prepare(
      "SELECT COUNT(*) AS attempted, " +
      "SUM(CASE WHEN status = 'ok' THEN 1 ELSE 0 END) AS solved, " +
      "SUM(CASE WHEN status = 'bad' THEN 1 ELSE 0 END) AS missed " +
      "FROM question_outcomes WHERE study_day >= ?"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT study_day, COUNT(*) AS visitors FROM daily_visitors WHERE study_day >= ? GROUP BY study_day ORDER BY study_day DESC"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT study_day, metric, count FROM daily_counters WHERE study_day >= ? AND metric IN ('pageview', 'feedback:sent')"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT study_day, mode, COUNT(*) AS attempted, " +
      "SUM(CASE WHEN status = 'ok' THEN 1 ELSE 0 END) AS solved, " +
      "SUM(CASE WHEN status = 'bad' THEN 1 ELSE 0 END) AS missed " +
      "FROM question_outcomes WHERE study_day >= ? GROUP BY study_day, mode"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT question_id, category, COUNT(*) AS attempted, " +
      "SUM(CASE WHEN status = 'ok' THEN 1 ELSE 0 END) AS solved, " +
      "SUM(CASE WHEN status = 'bad' THEN 1 ELSE 0 END) AS missed, " +
      "SUM(auto_checks) AS total_checks, SUM(reveals) AS total_reveals, " +
      "ROUND(AVG(NULLIF(elapsed_sec, 0))) AS avg_elapsed_sec " +
      "FROM question_outcomes WHERE study_day >= ? GROUP BY question_id, category ORDER BY attempted DESC LIMIT 25"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT COALESCE(NULLIF(referrer_host, ''), 'Direct') AS referrer, COUNT(*) AS visitors " +
      "FROM daily_visitors WHERE study_day >= ? GROUP BY referrer ORDER BY visitors DESC LIMIT 15"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT COALESCE(NULLIF(country, ''), 'Unknown') AS country, COUNT(*) AS visitors " +
      "FROM daily_visitors WHERE study_day >= ? GROUP BY country ORDER BY visitors DESC LIMIT 15"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT COALESCE(NULLIF(device, ''), 'unknown') AS device, COUNT(*) AS visitors " +
      "FROM daily_visitors WHERE study_day >= ? GROUP BY device ORDER BY visitors DESC"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT metric, SUM(count) AS total FROM daily_counters WHERE study_day >= ? GROUP BY metric ORDER BY total DESC"
    ).bind(rangeStart),
    env.DB.prepare(
      "SELECT mode, COUNT(*) AS solvers, MIN(solved_at) AS first_solved_at " +
      "FROM daily_solvers WHERE study_day = ? GROUP BY mode"
    ).bind(today)
  ]);

  const todayVisitors = Number(batchResults[0].results?.[0]?.visitors) || 0;
  const todayActiveSolvers = Number(batchResults[1].results?.[0]?.active_solvers) || 0;

  const emptyBucket = () => ({ attempted: 0, solved: 0, missed: 0 });
  const todayModes = {
    daily_pure: emptyBucket(),
    daily_stats: emptyBucket(),
    practice: emptyBucket(),
    past_day: emptyBucket()
  };
  for (const row of batchResults[2].results || []) {
    if (todayModes[row.mode]) {
      todayModes[row.mode] = {
        attempted: Number(row.attempted) || 0,
        solved: Number(row.solved) || 0,
        missed: Number(row.missed) || 0
      };
    }
  }

  let todayPageviews = 0;
  for (const row of batchResults[3].results || []) {
    if (row.metric === "pageview") todayPageviews = Number(row.count) || 0;
  }

  const todayDailySolvers = {
    daily_pure: { solvers: 0, firstSolvedAt: 0 },
    daily_stats: { solvers: 0, firstSolvedAt: 0 }
  };
  for (const row of batchResults[14].results || []) {
    if (todayDailySolvers[row.mode]) {
      todayDailySolvers[row.mode] = {
        solvers: Number(row.solvers) || 0,
        firstSolvedAt: Number(row.first_solved_at) || 0
      };
    }
  }

  const rangeVisitorDays = Number(batchResults[4].results?.[0]?.visitor_days) || 0;
  const rangeOutcomeTotals = batchResults[5].results?.[0] || {};

  const dailyMap = new Map();
  const ensureDayRow = (day) => {
    if (!dailyMap.has(day)) {
      dailyMap.set(day, {
        studyDay: day,
        visitors: 0,
        pageviews: 0,
        dailyPureAttempted: 0,
        dailyPureSolved: 0,
        dailyStatsAttempted: 0,
        dailyStatsSolved: 0,
        practiceAttempted: 0,
        practiceSolved: 0,
        pastDayAttempted: 0
      });
    }
    return dailyMap.get(day);
  };

  for (const row of batchResults[6].results || []) {
    ensureDayRow(row.study_day).visitors = Number(row.visitors) || 0;
  }
  let rangePageviews = 0;
  let rangeFeedbackSent = 0;
  for (const row of batchResults[7].results || []) {
    const cnt = Number(row.count) || 0;
    if (row.metric === "pageview") {
      rangePageviews += cnt;
      ensureDayRow(row.study_day).pageviews = cnt;
    } else if (row.metric === "feedback:sent") {
      rangeFeedbackSent += cnt;
    }
  }
  for (const row of batchResults[8].results || []) {
    const entry = ensureDayRow(row.study_day);
    const att = Number(row.attempted) || 0;
    const sol = Number(row.solved) || 0;
    if (row.mode === "daily_pure") {
      entry.dailyPureAttempted = att;
      entry.dailyPureSolved = sol;
    } else if (row.mode === "daily_stats") {
      entry.dailyStatsAttempted = att;
      entry.dailyStatsSolved = sol;
    } else if (row.mode === "practice") {
      entry.practiceAttempted = att;
      entry.practiceSolved = sol;
    } else if (row.mode === "past_day") {
      entry.pastDayAttempted = att;
    }
  }

  const daily = Array.from(dailyMap.values()).sort((a, b) => b.studyDay.localeCompare(a.studyDay));

  return jsonResponse({
    today: {
      studyDay: today,
      visitors: todayVisitors,
      activeSolvers: todayActiveSolvers,
      pageviews: todayPageviews,
      dailyPure: todayModes.daily_pure,
      dailyStats: todayModes.daily_stats,
      practice: todayModes.practice,
      pastDay: todayModes.past_day,
      dailySolvers: todayDailySolvers
    },
    range: {
      days: daysParam,
      startDay: rangeStart,
      visitorDays: rangeVisitorDays,
      pageviews: rangePageviews,
      attempted: Number(rangeOutcomeTotals.attempted) || 0,
      solved: Number(rangeOutcomeTotals.solved) || 0,
      missed: Number(rangeOutcomeTotals.missed) || 0,
      feedbackSent: rangeFeedbackSent
    },
    daily,
    topQuestions: (batchResults[9].results || []).map((r) => ({
      questionId: r.question_id,
      category: r.category || "",
      attempted: Number(r.attempted) || 0,
      solved: Number(r.solved) || 0,
      missed: Number(r.missed) || 0,
      totalChecks: Number(r.total_checks) || 0,
      totalReveals: Number(r.total_reveals) || 0,
      avgElapsedSec: Number(r.avg_elapsed_sec) || 0
    })),
    referrers: (batchResults[10].results || []).map((r) => ({
      referrer: r.referrer,
      visitors: Number(r.visitors) || 0
    })),
    countries: (batchResults[11].results || []).map((r) => ({
      country: r.country,
      visitors: Number(r.visitors) || 0
    })),
    devices: (batchResults[12].results || []).map((r) => ({
      device: r.device,
      visitors: Number(r.visitors) || 0
    })),
    counters: (batchResults[13].results || []).map((r) => ({
      metric: r.metric === "tool:" + LEGACY_BOARD_KEY ? "tool:whiteboard" : r.metric,
      total: Number(r.total) || 0
    }))
  }, 200, noStoreHeaders);
}

function renderDashboardHtml() {
  return [
    '<!DOCTYPE html><html lang="en"><head>',
    '<meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    '<meta name="robots" content="noindex, nofollow" /><meta name="theme-color" content="#f8f6f0" />',
    '<title>H2 Mathle · Analytics</title>',
    '<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 64 64%27%3E%3Crect x=%272%27 y=%272%27 width=%2760%27 height=%2760%27 rx=%2712%27 fill=%27%23f8f6f0%27 stroke=%27%23d7d1c4%27 stroke-width=%272.5%27/%3E%3Ctext x=%2733.5%27 y=%2727%27 text-anchor=%27middle%27 dominant-baseline=%27central%27 font-family=%27Georgia,serif%27 font-size=%2746%27 fill=%27%231e3a5f%27%3E%E2%88%AB%3C/text%3E%3C/svg%3E" />',
    '<link rel="preconnect" href="https://fonts.googleapis.com" />',
    '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,600;0,6..72,700;1,6..72,400&family=Source+Serif+4:ital,opsz,wght@0,8..60,400;0,8..60,500;0,8..60,600;0,8..60,700;1,8..60,400&display=swap" />',
    '<style>',
    ':root{--bg:#f8f6f0;--paper:#fffefb;--ink:#1c1b18;--muted:#766f63;--rule:#e2ddd2;--card-border:#dfd9cc;--accent:#1e3a5f;--accent-soft:rgba(30,58,95,0.08);--accent-border:rgba(30,58,95,0.28);--ok:#2c6e4f;--ok-soft:rgba(44,110,79,0.11);--bad:#9e3535;--warn:#8c4a19;--warn-soft:rgba(140,74,25,0.10);--serif:"Newsreader","Georgia","Palatino Linotype",serif;--sans:"Source Serif 4","Georgia",serif;--mono:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}',
    '*{box-sizing:border-box}',
    'body{margin:0;position:relative;min-height:100vh;background-color:var(--bg);color:var(--ink);font-family:var(--sans);font-variant-numeric:tabular-nums;line-height:1.45;-webkit-font-smoothing:antialiased}',
    'body::before{content:"";position:absolute;inset:0;pointer-events:none;z-index:0;background-image:linear-gradient(to right,rgba(30,58,95,0.085) 1px,transparent 1px),linear-gradient(to bottom,rgba(30,58,95,0.085) 1px,transparent 1px),url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27180%27 height=%27180%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.82%27 numOctaves=%273%27 stitchTiles=%27stitch%27/%3E%3CfeColorMatrix type=%27matrix%27 values=%270 0 0 0 0.22 0 0 0 0 0.19 0 0 0 0 0.14 0 0 0 0.11 0%27/%3E%3C/filter%3E%3Crect width=%27180%27 height=%27180%27 filter=%27url(%23n)%27/%3E%3C/svg%3E");background-size:20px 20px,20px 20px,180px 180px;background-position:calc(50% + 10px) 0,calc(50% + 10px) 0,0 0;opacity:0.42}',
    '.shell{position:relative;z-index:1;max-width:1120px;margin:0 auto;padding:20px 20px 64px}',
    '.topbar{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:14px;background:var(--paper);border:1px solid var(--card-border);border-top:3px solid var(--accent);border-radius:4px;box-shadow:0 2px 14px rgba(28,27,24,0.05);padding:16px 20px;margin-bottom:20px}',
    '.brand-row{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}',
    '.brand-title{margin:0;font-family:var(--serif);font-size:1.55rem;font-weight:700;letter-spacing:-0.02em;color:var(--accent);line-height:1.1}',
    '.brand-sub{font-family:var(--sans);font-size:0.86rem;font-style:italic;color:var(--muted)}',
    '.brand-meta{margin-top:4px;font-size:0.8rem;color:var(--muted)}',
    '.controls{display:flex;flex-wrap:wrap;align-items:center;gap:8px}',
    '.pill-group{display:inline-flex;background:var(--bg);border:1px solid #cfc8ba;border-radius:4px;overflow:hidden}',
    '.pill-btn,.btn{font-family:var(--sans);font-size:0.82rem;font-weight:600;border:none;background:transparent;color:var(--ink);padding:6px 11px;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center;gap:4px;transition:background-color 0.14s ease,color 0.14s ease,border-color 0.14s ease}',
    '.pill-btn+.pill-btn{border-left:1px solid #cfc8ba}',
    '.pill-btn:hover{background:rgba(30,58,95,0.06);color:var(--accent)}',
    '.pill-btn.active{background:var(--accent);color:#fffefb}',
    '.btn{background:var(--paper);border:1px solid #cfc8ba;border-radius:4px}',
    '.btn:hover{border-color:var(--accent);color:var(--accent);background:var(--accent-soft)}',
    '.btn-primary{background:var(--accent);color:#fffefb;border-color:var(--accent)}',
    '.btn-primary:hover{background:#162d4b;color:#fffefb;border-color:#162d4b}',
    '.btn-ghost-link{background:transparent;color:var(--muted);border-color:transparent;font-weight:500;padding:6px 8px}',
    '.btn-ghost-link:hover{background:var(--accent-soft);color:var(--accent);border-color:var(--accent-border)}',
    '.gate-card{max-width:420px;margin:72px auto;background:var(--paper);border:1px solid var(--card-border);border-top:3px solid var(--accent);border-radius:4px;padding:24px 26px;box-shadow:0 2px 14px rgba(28,27,24,0.06)}',
    '.gate-card h2{margin:0 0 6px;font-family:var(--serif);font-size:1.3rem;color:var(--accent)}',
    '.gate-card p{margin:0 0 16px;color:var(--muted);font-size:0.88rem}',
    '.input{width:100%;padding:9px 11px;font-size:0.9rem;font-family:var(--mono);border:1px solid #cfc8ba;border-radius:4px;background:var(--bg);color:var(--ink);margin-bottom:10px}',
    '.input:focus{outline:none;border-color:var(--accent);box-shadow:0 0 0 2px var(--accent-soft)}',
    '.check-row{display:flex;align-items:center;gap:8px;font-size:0.82rem;color:var(--muted);margin-bottom:14px;cursor:pointer}',
    '.error-msg{color:var(--bad);font-size:0.84rem;margin-top:8px;min-height:1.2em}',
    '.kpi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(168px,1fr));gap:12px;margin-bottom:20px}',
    '.kpi{background:var(--paper);border:1px solid var(--card-border);border-top:2px solid var(--accent);border-radius:4px;padding:13px 15px;box-shadow:0 2px 10px rgba(28,27,24,0.04)}',
    '.kpi-label{font-size:0.72rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--muted);margin-bottom:5px;font-weight:600}',
    '.kpi-val{font-family:var(--serif);font-size:1.72rem;font-weight:700;line-height:1.1;color:var(--ink)}',
    '.kpi-sub{margin-top:5px;font-size:0.76rem;color:var(--muted);line-height:1.35}',
    '.card{background:var(--paper);border:1px solid var(--card-border);border-radius:4px;padding:16px 18px;margin-bottom:16px;box-shadow:0 2px 14px rgba(28,27,24,0.04)}',
    '.card-featured{border-top:3px solid var(--accent)}',
    '.card-head{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px;margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #ece7dc}',
    '.card-head h2,.card h2{margin:0;font-family:var(--serif);font-size:1.08rem;font-weight:600;color:var(--accent)}',
    '.card>h2{margin-bottom:12px;padding-bottom:8px;border-bottom:1px solid #ece7dc}',
    '.legend{display:inline-flex;flex-wrap:wrap;gap:12px;font-size:0.76rem;color:var(--muted)}',
    '.legend-item{display:inline-flex;align-items:center;gap:5px}',
    '.legend-dot{width:9px;height:9px;border-radius:2px;display:inline-block}',
    '.legend-dot.v{background:var(--accent)}.legend-dot.q{background:rgba(140,74,25,0.52)}',
    '.two-col{display:grid;grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:16px;margin-bottom:16px}',
    '.chart-rows{display:flex;flex-direction:column;gap:8px}',
    '.chart-row{display:grid;grid-template-columns:96px 1fr 145px;align-items:center;gap:10px;font-size:0.82rem}',
    '.chart-day{font-family:var(--mono);color:var(--muted);font-size:0.78rem}',
    '.bar-track{height:15px;background:var(--bg);border:1px solid var(--rule);border-radius:3px;overflow:hidden;display:flex}',
    '.bar-visitors{height:100%;background:var(--accent)}.bar-attempts{height:100%;background:rgba(140,74,25,0.48)}',
    '.chart-nums{text-align:right;font-family:var(--mono);font-size:0.77rem;color:var(--muted)}',
    'table{width:100%;border-collapse:collapse;font-size:0.84rem}',
    'th,td{text-align:left;padding:7px 8px;border-bottom:1px solid #ece7dc}',
    'tr:last-child td{border-bottom:none}',
    'th{font-size:0.71rem;text-transform:uppercase;letter-spacing:0.05em;color:var(--muted);font-weight:600}',
    'td.num,th.num{text-align:right;font-family:var(--mono)}.mono{font-family:var(--mono);font-size:0.8rem}',
    '.q-link{color:var(--accent);text-decoration:none;font-weight:600}.q-link:hover{text-decoration:underline;text-underline-offset:2px}',
    '.badge{display:inline-block;padding:1px 7px;border-radius:3px;font-size:0.72rem;font-weight:600;border:1px solid transparent}',
    '.badge-pure{background:var(--accent-soft);color:var(--accent);border-color:var(--accent-border)}',
    '.badge-stats{background:var(--ok-soft);color:var(--ok);border-color:rgba(44,110,79,0.28)}',
    '.badge-other{background:var(--bg);color:var(--muted);border-color:var(--rule)}',
    '.metric-groups{display:grid;grid-template-columns:repeat(auto-fit,minmax(265px,1fr));gap:16px}',
    '.metric-group{border:1px solid #ece7dc;border-radius:4px;background:#fffdf8;padding:12px 14px}',
    '.metric-group h3{margin:0 0 9px;font-family:var(--serif);font-size:0.94rem;font-weight:600;color:var(--accent);padding-bottom:6px;border-bottom:1px solid #ece7dc}',
    '.metric-subhead{margin:12px 0 6px;padding-top:8px;border-top:1px dashed var(--accent-border);font-size:0.71rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:var(--muted)}',
    '.metric-list{display:flex;flex-direction:column;gap:6px}',
    '.metric-row{display:flex;flex-direction:column;gap:3px}',
    '.metric-row-top{display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:0.82rem}',
    '.metric-name{display:inline-flex;align-items:center;gap:6px;color:var(--ink)}',
    '.key-hint{font-family:var(--mono);font-size:0.68rem;font-weight:700;color:var(--accent);background:var(--accent-soft);border:1px solid var(--accent-border);border-radius:3px;padding:0 5px;line-height:1.45}',
    '.metric-count{font-family:var(--mono);font-size:0.8rem;font-weight:700;color:var(--ink)}',
    '.metric-count.is-zero{color:var(--muted);font-weight:400}',
    '.metric-bar{height:4px;background:var(--bg);border-radius:2px;overflow:hidden;border:1px solid #ece7dc}',
    '.metric-bar-fill{height:100%;background:var(--accent);border-radius:2px}',
    '.metric-bar-fill.muted{background:rgba(140,74,25,0.52)}',
    '.empty{color:var(--muted);font-size:0.84rem;padding:8px 0}[hidden]{display:none!important}',
    '@media(max-width:640px){.chart-row{grid-template-columns:84px 1fr 98px}.topbar{padding:14px 16px}}',
    '</style></head><body><div class="shell">',
    '<section id="login-view" class="gate-card" hidden>',
    '<h2>H2 Mathle Analytics</h2>',
    '<p>Enter your admin bearer token to view private usage and question solve stats.</p>',
    '<form id="login-form">',
    '<input id="token-input" class="input" type="password" placeholder="Admin token" autocomplete="off" required />',
    '<label class="check-row"><input id="remember-check" type="checkbox" /><span>Remember token on this browser</span></label>',
    '<button class="btn btn-primary" type="submit" style="width:100%;">Unlock Dashboard</button>',
    '<div id="login-error" class="error-msg"></div></form></section>',
    '<section id="app-view" hidden><header class="topbar">',
    '<div><div class="brand-row"><h1 class="brand-title">H2 Mathle</h1><span class="brand-sub">Syllabus 9758 · Private Analytics</span></div>',
    '<div class="brand-meta" id="study-day-label">Study Day (6AM SGT): —</div></div>',
    '<div class="controls"><div class="pill-group" id="range-pills">',
    '<button type="button" class="pill-btn" data-days="1">Today</button>',
    '<button type="button" class="pill-btn" data-days="7">7d</button>',
    '<button type="button" class="pill-btn active" data-days="14">14d</button>',
    '<button type="button" class="pill-btn" data-days="30">30d</button>',
    '<button type="button" class="pill-btn" data-days="all">All</button></div>',
    '<a class="btn btn-ghost-link" href="https://www.h2mathle.com/" target="_blank" rel="noopener noreferrer">Open site ↗</a>',
    '<button type="button" class="btn" id="refresh-btn">Refresh</button>',
    '<button type="button" class="btn" id="logout-btn">Sign out</button></div></header>',
    '<div id="status-banner" class="error-msg" style="margin-bottom:10px;"></div>',
    '<div class="kpi-grid" id="kpi-grid"></div>',
    '<div class="card card-featured"><div class="card-head"><h2>Daily Visitors &amp; Question Attempts</h2><div class="legend"><span class="legend-item"><i class="legend-dot v"></i>Unique visitors</span><span class="legend-item"><i class="legend-dot q"></i>Question attempts</span></div></div><div id="daily-chart" class="chart-rows"></div></div>',
    '<div class="card"><h2>Top Questions</h2><div style="overflow-x:auto;"><table><thead><tr><th>Question</th><th>Category</th><th class="num">Attempted</th><th class="num">Solved</th><th class="num">Solve %</th><th class="num">Avg Time</th><th class="num">Auto Checks</th><th class="num">Reveals</th></tr></thead><tbody id="questions-tbody"></tbody></table></div></div>',
    '<div class="two-col">',
    '<div class="card"><h2>Referrers</h2><table><thead><tr><th>Host</th><th class="num">Visitors</th></tr></thead><tbody id="referrers-tbody"></tbody></table></div>',
    '<div class="card"><h2>Countries &amp; Devices</h2><table><thead><tr><th>Country</th><th class="num">Visitors</th></tr></thead><tbody id="countries-tbody"></tbody></table><table style="margin-top:14px;"><thead><tr><th>Device</th><th class="num">Visitors</th></tr></thead><tbody id="devices-tbody"></tbody></table></div>',
    '</div>',
    '<div class="card card-featured"><h2>Tabs, Tools &amp; Actions</h2><div id="counters-groups" class="metric-groups"></div></div>',
    '</section></div><script>',
    '(() => {',
    '  const TOKEN_KEY = "h2mathle_admin_token";',
    '  let currentDays = "14";',
    '  const loginView = document.getElementById("login-view");',
    '  const appView = document.getElementById("app-view");',
    '  const loginForm = document.getElementById("login-form");',
    '  const tokenInput = document.getElementById("token-input");',
    '  const rememberCheck = document.getElementById("remember-check");',
    '  const loginError = document.getElementById("login-error");',
    '  const statusBanner = document.getElementById("status-banner");',
    '  const getToken = () => sessionStorage.getItem(TOKEN_KEY) || localStorage.getItem(TOKEN_KEY) || "";',
    '  const saveToken = (t, rem) => { sessionStorage.setItem(TOKEN_KEY, t); if (rem) localStorage.setItem(TOKEN_KEY, t); else localStorage.removeItem(TOKEN_KEY); };',
    '  const clearToken = () => { sessionStorage.removeItem(TOKEN_KEY); localStorage.removeItem(TOKEN_KEY); };',
    '  const escapeHtml = (v) => String(v == null ? "" : v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/\'/g,"&#39;");',
    '  const pct = (n, d) => d ? Math.round((n / d) * 100) + "%" : "—";',
    '  const fmtDur = (sec) => { const s = Number(sec) || 0; if (s <= 0) return "—"; return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };',
    '  const fmtSGTTime = (unixSec) => { if (!(unixSec > 0)) return ""; const d = new Date((unixSec + 8 * 3600) * 1000); return String(d.getUTCHours()).padStart(2, "0") + ":" + String(d.getUTCMinutes()).padStart(2, "0") + " SGT"; };',
    '  const TAB_ITEMS = [["tab:pure","Pure","1"],["tab:stats","Statistics","2"],["tab:random","Practice","3"],["tab:calendar","Calendar","4"],["tab:mistakes","Study Log","5"]];',
    '  const TOOL_ITEMS = [["tool:mf27","MF27 Reference","M"],["tool:gc","Calculator","C"],["tool:whiteboard","Whiteboard","W"],["tool:ask","Ask","A"]];',
    '  const GC_TAB_ITEMS = [["event:gc_tab_stats","Stats"],["event:gc_tab_calc","Calc"],["event:gc_tab_solve","Solve"],["event:gc_tab_calculus","Calculus"],["event:gc_tab_graph","Graph"]];',
    '  const ACTION_ITEMS = [["part:check_ok","Auto Check · Correct"],["part:check_bad","Auto Check · Incorrect"],["part:self_ok","Self-Grade · Got It"],["part:self_bad","Self-Grade · Missed"],["part:reveal","Reveal Solution"],["part:override_ok","Equivalent Override"],["event:practice_mark_solved","Practice · Mark Solved"],["event:practice_unmark","Practice · Unmark"],["event:part_flag","Part Flagged"],["event:focus_mode","Focus Mode"],["event:backup_export","Backup Export"],["event:backup_import","Backup Restore"],["feedback:sent","Feedback Sent"]];',
    '  function showLogin(msg = "") { appView.hidden = true; loginView.hidden = false; loginError.textContent = msg; tokenInput.focus(); }',
    '  function renderSimpleTable(id, rows, emptyText, rowFn) {',
    '    const tb = document.getElementById(id);',
    '    if (!rows || !rows.length) { tb.innerHTML = "<tr><td colspan=\\"10\\" class=\\"empty\\">" + escapeHtml(emptyText) + "</td></tr>"; return; }',
    '    tb.innerHTML = rows.map(rowFn).join("");',
    '  }',
    '  function renderMetricRows(items, counts, fillClass = "") {',
    '    const maxVal = Math.max(1, ...items.map((it) => counts.get(it[0]) || 0));',
    '    return items.map(([key, label, keyHint]) => {',
    '      const val = counts.get(key) || 0;',
    '      const w = val > 0 ? Math.max(3, Math.round((val / maxVal) * 100)) : 0;',
    '      return "<div class=\\"metric-row\\"><div class=\\"metric-row-top\\"><span class=\\"metric-name\\">" + escapeHtml(label) + (keyHint ? "<span class=\\"key-hint\\">" + escapeHtml(keyHint) + "</span>" : "") + "</span><span class=\\"metric-count" + (val === 0 ? " is-zero" : "") + "\\">" + escapeHtml(val) + "</span></div><div class=\\"metric-bar\\"><div class=\\"metric-bar-fill " + fillClass + "\\" style=\\"width:" + w + "%\\"></div></div></div>";',
    '    }).join("");',
    '  }',
    '  function renderDashboard(data) {',
    '    const t = data.today, r = data.range;',
    '    document.getElementById("study-day-label").textContent = "Study Day (6AM SGT): " + t.studyDay + " · Showing " + (r.days === "all" ? "all time" : "last " + r.days + "d");',
    '    const pureFirst = fmtSGTTime(t.dailySolvers && t.dailySolvers.daily_pure ? t.dailySolvers.daily_pure.firstSolvedAt : 0);',
    '    const statsFirst = fmtSGTTime(t.dailySolvers && t.dailySolvers.daily_stats ? t.dailySolvers.daily_stats.firstSolvedAt : 0);',
    '    const kpis = [',
    '      { label: "Today Visitors", val: t.visitors, sub: t.pageviews + " pageviews today" },',
    '      { label: "Active Solvers", val: t.activeSolvers, sub: pct(t.activeSolvers, t.visitors) + " of visitors" },',
    '      { label: "Today Daily Pure", val: t.dailyPure.solved + "/" + t.dailyPure.attempted, sub: "Solve rate: " + pct(t.dailyPure.solved, t.dailyPure.attempted) + (pureFirst ? " · 1st @ " + pureFirst : "") },',
    '      { label: "Today Daily Stats", val: t.dailyStats.solved + "/" + t.dailyStats.attempted, sub: "Solve rate: " + pct(t.dailyStats.solved, t.dailyStats.attempted) + (statsFirst ? " · 1st @ " + statsFirst : "") },',
    '      { label: "Today Practice", val: t.practice.attempted, sub: t.practice.solved + " solved" + (t.pastDay && t.pastDay.attempted ? " · " + t.pastDay.attempted + " past day" : "") },',
    '      { label: "Range Totals", val: r.visitorDays, sub: r.attempted + " attempts · " + r.pageviews + " views" + (r.feedbackSent ? " · " + r.feedbackSent + " feedback" : "") }',
    '    ];',
    '    document.getElementById("kpi-grid").innerHTML = kpis.map((k) => "<div class=\\"kpi\\"><div class=\\"kpi-label\\">" + escapeHtml(k.label) + "</div><div class=\\"kpi-val\\">" + escapeHtml(k.val) + "</div><div class=\\"kpi-sub\\">" + escapeHtml(k.sub) + "</div></div>").join("");',
    '    const chartEl = document.getElementById("daily-chart");',
    '    if (!data.daily || !data.daily.length) { chartEl.innerHTML = "<div class=\\"empty\\">No traffic recorded in this range yet.</div>"; }',
    '    else {',
    '      const maxScale = Math.max(1, ...data.daily.map((d) => d.visitors + d.dailyPureAttempted + d.dailyStatsAttempted + d.practiceAttempted + (d.pastDayAttempted || 0)));',
    '      chartEl.innerHTML = data.daily.map((d) => {',
    '        const att = d.dailyPureAttempted + d.dailyStatsAttempted + d.practiceAttempted + (d.pastDayAttempted || 0);',
    '        const vp = Math.round((d.visitors / maxScale) * 100);',
    '        const ap = Math.round((att / maxScale) * 100);',
    '        const tip = d.visitors + " visitors (" + (d.pageviews || 0) + " views) · Pure " + d.dailyPureAttempted + " · Stats " + d.dailyStatsAttempted + " · Practice " + d.practiceAttempted + ((d.pastDayAttempted || 0) ? " · Past " + d.pastDayAttempted : "");',
    '        return "<div class=\\"chart-row\\"><div class=\\"chart-day\\">" + escapeHtml(d.studyDay) + "</div><div class=\\"bar-track\\" title=\\"" + escapeHtml(tip) + "\\"><div class=\\"bar-visitors\\" style=\\"width:" + vp + "%\\"></div><div class=\\"bar-attempts\\" style=\\"width:" + ap + "%\\"></div></div><div class=\\"chart-nums\\">" + escapeHtml(d.visitors + "v · " + att + "q") + "</div></div>";',
    '      }).join("");',
    '    }',
    '    renderSimpleTable("questions-tbody", data.topQuestions, "No question attempts recorded yet.", (q) => {',
    '      const badgeCls = q.category === "pure" ? "badge-pure" : q.category === "stats" ? "badge-stats" : "badge-other";',
    '      const qUrl = "https://www.h2mathle.com/?q=" + encodeURIComponent(q.questionId);',
    '      return "<tr><td class=\\"mono\\"><a class=\\"q-link\\" href=\\"" + escapeHtml(qUrl) + "\\" target=\\"_blank\\" rel=\\"noopener noreferrer\\">" + escapeHtml(q.questionId) + "</a></td><td><span class=\\"badge " + badgeCls + "\\">" + escapeHtml(q.category || "—") + "</span></td><td class=\\"num\\">" + escapeHtml(q.attempted) + "</td><td class=\\"num\\">" + escapeHtml(q.solved) + "</td><td class=\\"num\\">" + escapeHtml(pct(q.solved, q.attempted)) + "</td><td class=\\"num\\">" + escapeHtml(fmtDur(q.avgElapsedSec)) + "</td><td class=\\"num\\">" + escapeHtml(q.totalChecks) + "</td><td class=\\"num\\">" + escapeHtml(q.totalReveals) + "</td></tr>";',
    '    });',
    '    renderSimpleTable("referrers-tbody", data.referrers, "No referrer data yet.", (x) => "<tr><td class=\\"mono\\">" + escapeHtml(x.referrer) + "</td><td class=\\"num\\">" + escapeHtml(x.visitors) + "</td></tr>");',
    '    renderSimpleTable("countries-tbody", data.countries, "No country data yet.", (x) => "<tr><td class=\\"mono\\">" + escapeHtml(x.country) + "</td><td class=\\"num\\">" + escapeHtml(x.visitors) + "</td></tr>");',
    '    renderSimpleTable("devices-tbody", data.devices, "No device data yet.", (x) => "<tr><td>" + escapeHtml(x.device) + "</td><td class=\\"num\\">" + escapeHtml(x.visitors) + "</td></tr>");',
    '    const counts = new Map((data.counters || []).map((c) => [c.metric, Number(c.total) || 0]));',
    '    const knownKeys = new Set([...TAB_ITEMS, ...TOOL_ITEMS, ...GC_TAB_ITEMS, ...ACTION_ITEMS].map((x) => x[0]));',
    '    knownKeys.add("pageview");',
    '    const otherItems = (data.counters || []).filter((c) => !knownKeys.has(c.metric)).map((c) => [c.metric, c.metric]);',
    '    document.getElementById("counters-groups").innerHTML =',
    '      "<div class=\\"metric-group\\"><h3>Tabs</h3><div class=\\"metric-list\\">" + renderMetricRows(TAB_ITEMS, counts) + "</div></div>" +',
    '      "<div class=\\"metric-group\\"><h3>Study Tools</h3><div class=\\"metric-list\\">" + renderMetricRows(TOOL_ITEMS, counts) + "</div><div class=\\"metric-subhead\\">Calculator Tabs</div><div class=\\"metric-list\\">" + renderMetricRows(GC_TAB_ITEMS, counts, "muted") + "</div></div>" +',
    '      "<div class=\\"metric-group\\"><h3>Grading &amp; Study Actions</h3><div class=\\"metric-list\\">" + renderMetricRows(ACTION_ITEMS, counts, "muted") + "</div>" + (otherItems.length ? "<div class=\\"metric-subhead\\">Other Counters</div><div class=\\"metric-list\\">" + renderMetricRows(otherItems, counts, "muted") + "</div>" : "") + "</div>";',
    '  }',
    '  async function loadStats() {',
    '    const token = getToken();',
    '    if (!token) { showLogin(); return; }',
    '    statusBanner.textContent = "";',
    '    try {',
    '      const res = await fetch("/v1/admin/stats?days=" + encodeURIComponent(currentDays), { headers: { Authorization: "Bearer " + token } });',
    '      if (res.status === 401) { clearToken(); showLogin("Invalid or expired token."); return; }',
    '      if (!res.ok) throw new Error("HTTP " + res.status);',
    '      const data = await res.json();',
    '      loginView.hidden = true; appView.hidden = false;',
    '      renderDashboard(data);',
    '    } catch (err) {',
    '      statusBanner.textContent = "Failed to load stats: " + (err && err.message ? err.message : "Network error");',
    '      loginView.hidden = true; appView.hidden = false;',
    '    }',
    '  }',
    '  loginForm.addEventListener("submit", async (e) => {',
    '    e.preventDefault();',
    '    const token = tokenInput.value.trim();',
    '    if (!token) return;',
    '    saveToken(token, rememberCheck.checked);',
    '    tokenInput.value = "";',
    '    await loadStats();',
    '  });',
    '  document.getElementById("range-pills").addEventListener("click", (e) => {',
    '    const btn = e.target.closest(".pill-btn");',
    '    if (!btn) return;',
    '    currentDays = btn.dataset.days || "14";',
    '    document.querySelectorAll("#range-pills .pill-btn").forEach((b) => b.classList.toggle("active", b === btn));',
    '    loadStats();',
    '  });',
    '  document.getElementById("refresh-btn").addEventListener("click", loadStats);',
    '  document.getElementById("logout-btn").addEventListener("click", () => { clearToken(); showLogin(); });',
    '  if (getToken()) loadStats(); else showLogin();',
    '})();</script></body></html>'
  ].join("\n");
}

export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);
      const { pathname } = url;
      const method = request.method.toUpperCase();

      if (pathname === "/" && method === "GET") {
        return jsonResponse({ ok: true, service: "h2mathle-analytics" });
      }

      if (pathname === "/health" && method === "GET") {
        return jsonResponse({
          ok: true,
          service: "h2mathle-analytics",
          studyDay: getStudyDay()
        });
      }

      if (pathname === "/v1/e") {
        if (method === "OPTIONS") {
          return new Response(null, {
            status: 204,
            headers: corsHeadersForIngest(request.headers.get("Origin"))
          });
        }
        if (method === "POST") {
          return await handleIngest(request, env);
        }
        return jsonResponse({ error: "Method not allowed" }, 405);
      }

      if (pathname === "/v1/sync") {
        if (method === "OPTIONS") {
          return new Response(null, {
            status: 204,
            headers: corsHeadersForSync(request.headers.get("Origin"))
          });
        }
        if (method === "GET" || method === "PUT") {
          return await handleOwnerSync(request, env, method);
        }
        return jsonResponse(
          { error: "Method not allowed" },
          405,
          corsHeadersForSync(request.headers.get("Origin"))
        );
      }

      if (pathname === "/v1/admin/stats" && method === "GET") {
        return await handleAdminStats(request, env, url);
      }

      if (pathname === "/dashboard" && method === "GET") {
        return new Response(renderDashboardHtml(), {
          status: 200,
          headers: {
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": "no-store",
            "X-Robots-Tag": "noindex, nofollow",
            "Referrer-Policy": "no-referrer",
            "Content-Security-Policy": "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data:; connect-src 'self'"
          }
        });
      }

      return jsonResponse({ error: "Not found" }, 404);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error(JSON.stringify({
        message: "unhandled worker error",
        error: message,
        method: request.method,
        path: new URL(request.url).pathname
      }));
      return jsonResponse({ error: "Internal server error" }, 500);
    }
  }
};
