"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const nodeCrypto = require("node:crypto");

if (typeof globalThis.crypto?.subtle?.timingSafeEqual !== "function") {
  globalThis.crypto.subtle.timingSafeEqual = (a, b) =>
    nodeCrypto.timingSafeEqual(new Uint8Array(a), new Uint8Array(b));
}

function createMockDb(onBatch) {
  return {
    prepare(sql) {
      return {
        bind(...args) {
          return { sql, args };
        }
      };
    },
    async batch(stmts) {
      return onBatch(stmts);
    }
  };
}

function makeEnv(overrides = {}) {
  return {
    HASH_SECRET: "test-hmac-secret",
    ADMIN_TOKEN: "test-admin-token",
    DB: createMockDb((stmts) => stmts.map(() => ({ results: [] }))),
    ...overrides
  };
}

test("worker /health, origin/validation checks, daily solve rank, admin auth, and removed route", async () => {
  const { default: worker } = await import("../worker/worker.js");

  const healthRes = await worker.fetch(new Request("https://api.h2mathle.com/health"), makeEnv());
  assert.equal(healthRes.status, 200);
  const healthJson = await healthRes.json();
  assert.equal(healthJson.ok, true);
  assert.match(healthJson.studyDay, /^\d{4}-\d{2}-\d{2}$/);

  const badOrigin = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/e", {
      method: "POST",
      headers: { Origin: "https://evil.example", "Content-Type": "text/plain" },
      body: JSON.stringify({ type: "visit" })
    }),
    makeEnv()
  );
  assert.equal(badOrigin.status, 403);

  const badJson = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/e", {
      method: "POST",
      headers: { Origin: "https://h2mathle.com", "Content-Type": "text/plain" },
      body: "{bad-json"
    }),
    makeEnv()
  );
  assert.equal(badJson.status, 400);

  const badType = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/e", {
      method: "POST",
      headers: { Origin: "https://h2mathle.com", "Content-Type": "text/plain" },
      body: JSON.stringify({ type: "unknown_event" })
    }),
    makeEnv()
  );
  assert.equal(badType.status, 400);

  const tooBig = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/e", {
      method: "POST",
      headers: { Origin: "https://h2mathle.com", "Content-Type": "text/plain" },
      body: JSON.stringify({ type: "visit", ref: "x".repeat(2100) })
    }),
    makeEnv()
  );
  assert.equal(tooBig.status, 413);

  let visitBatches = [];
  const visitRes = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/e", {
      method: "POST",
      headers: { Origin: "https://h2mathle.com", "User-Agent": "Mozilla/5.0", "Content-Type": "text/plain" },
      body: JSON.stringify({ type: "visit", tab: "pure", ref: "https://t.me/channel" })
    }),
    makeEnv({
      DB: createMockDb((stmts) => {
        visitBatches = stmts;
        return stmts.map(() => ({ results: [] }));
      })
    })
  );
  assert.equal(visitRes.status, 204);
  assert.equal(visitBatches.length, 3);

  const solveRes = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/e", {
      method: "POST",
      headers: { Origin: "https://h2mathle.com", "User-Agent": "Mozilla/5.0", "Content-Type": "text/plain" },
      body: JSON.stringify({
        type: "progress",
        qId: "RI-2026-P1-Q1",
        mode: "daily_pure",
        category: "pure",
        action: "check_ok",
        qStatus: "ok",
        partsDone: 3,
        partsTotal: 3,
        partsOk: 3,
        elapsedSec: 45
      })
    }),
    makeEnv({
      DB: createMockDb((stmts) => stmts.map((s) => (
        s.sql.includes("SELECT solve_rank") ? { results: [{ solve_rank: 1 }] } : { results: [] }
      )))
    })
  );
  assert.equal(solveRes.status, 200);
  const solveJson = await solveRes.json();
  assert.deepEqual(
    { ok: solveJson.ok, rank: solveJson.rank, isFirst: solveJson.isFirst, mode: solveJson.mode },
    { ok: true, rank: 1, isFirst: true, mode: "daily_pure" }
  );

  const unauthStats = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/admin/stats?days=7", {
      headers: { Authorization: "Bearer wrong-token" }
    }),
    makeEnv()
  );
  assert.equal(unauthStats.status, 401);

  const okStats = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/admin/stats?days=7", {
      headers: { Authorization: "Bearer test-admin-token" }
    }),
    makeEnv()
  );
  assert.equal(okStats.status, 200);
  const statsJson = await okStats.json();
  assert.equal(statsJson.range.days, "7");
  assert.ok(Array.isArray(statsJson.daily));

  const removedRoute = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/daily-summary"),
    makeEnv()
  );
  assert.equal(removedRoute.status, 404);
});

function createSyncMockDb() {
  const { DatabaseSync } = require("node:sqlite");
  const sql = new DatabaseSync(":memory:");
  return {
    sql,
    prepare(query) {
      return { bind: (...args) => ({ query, args }) };
    },
    async batch(statements) {
      sql.exec("BEGIN");
      try {
        const results = statements.map(({ query, args }) => {
          const stmt = sql.prepare(query);
          if (query.startsWith("SELECT")) return { results: stmt.all(...args) };
          return { meta: stmt.run(...args), results: [] };
        });
        sql.exec("COMMIT");
        return results;
      } catch (e) {
        sql.exec("ROLLBACK");
        throw e;
      }
    }
  };
}

test("worker /v1/sync auth, cors, optimistic versioning, validation, and auto-table creation", async () => {
  const { default: worker } = await import("../worker/worker.js");

  const optAllowed = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "OPTIONS",
      headers: { Origin: "https://h2mathle.com" }
    }),
    makeEnv()
  );
  assert.equal(optAllowed.status, 204);
  assert.equal(optAllowed.headers.get("Access-Control-Allow-Origin"), "https://h2mathle.com");

  const optEvil = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "OPTIONS",
      headers: { Origin: "https://evil.example" }
    }),
    makeEnv()
  );
  assert.equal(optEvil.status, 204);
  assert.equal(optEvil.headers.get("Access-Control-Allow-Origin"), null);

  const badOrigin = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "GET",
      headers: { Origin: "https://evil.example", Authorization: "Bearer test-admin-token" }
    }),
    makeEnv()
  );
  assert.equal(badOrigin.status, 403);

  const noAuth = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "GET",
      headers: { Origin: "https://h2mathle.com" }
    }),
    makeEnv()
  );
  assert.equal(noAuth.status, 401);

  const wrongAuth = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "GET",
      headers: { Origin: "https://h2mathle.com", Authorization: "Bearer wrong-token" }
    }),
    makeEnv()
  );
  assert.equal(wrongAuth.status, 401);

  // When SYNC_TOKEN is unset, ADMIN_TOKEN is accepted; when SYNC_TOKEN is set, ADMIN_TOKEN is rejected.
  const adminFallback = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "GET",
      headers: { Origin: "https://h2mathle.com", Authorization: "Bearer test-admin-token" }
    }),
    makeEnv({ DB: createSyncMockDb() })
  );
  assert.equal(adminFallback.status, 200);
  assert.deepEqual(await adminFallback.json(), { ok: true, version: 0, updatedAt: 0, state: null });

  const adminRejectedWithSyncToken = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "GET",
      headers: { Origin: "https://h2mathle.com", Authorization: "Bearer test-admin-token" }
    }),
    makeEnv({ SYNC_TOKEN: "dedicated-sync-secret", DB: createSyncMockDb() })
  );
  assert.equal(adminRejectedWithSyncToken.status, 401);

  const db = createSyncMockDb();
  const env = makeEnv({ SYNC_TOKEN: "dedicated-sync-secret", DB: db });

  // First GET auto-creates owner_sync table and retries.
  const emptyGet = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "GET",
      headers: { Origin: "https://h2mathle.com", Authorization: "Bearer dedicated-sync-secret" }
    }),
    env
  );
  assert.equal(emptyGet.status, 200);
  assert.equal(db.sql.prepare("SELECT COUNT(*) AS n FROM owner_records").get().n, 1);
  assert.deepEqual(await emptyGet.json(), { ok: true, version: 0, updatedAt: 0, state: null });

  const badPut = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "PUT",
      headers: {
        Origin: "https://h2mathle.com",
        Authorization: "Bearer dedicated-sync-secret",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ baseVersion: -1, state: { days: {} } })
    }),
    env
  );
  assert.equal(badPut.status, 400);

  const tooBigPut = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "PUT",
      headers: {
        Origin: "https://h2mathle.com",
        Authorization: "Bearer dedicated-sync-secret",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        baseVersion: 0,
        state: { days: {}, notes: { Q1: { entries: [{ text: "x".repeat(520 * 1024) }] } } }
      })
    }),
    env
  );
  assert.equal(tooBigPut.status, 413);

  const stateV1 = {
    bookmarks: { Q1: { savedAt: 123, parts: { 0: { status: 'ok' } } } },
    days: { "2026-12-10": { pure: { questionId: "RI-2026-P1-Q1", parts: { 0: { status: "ok", attempts: 1 } } } } },
    notes: {},
    practiceSolved: { "HCI-2025-P1-Q2": { solvedAt: "2026-12-10" } }
  };
  const putV1 = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "PUT",
      headers: {
        Origin: "https://h2mathle.com",
        Authorization: "Bearer dedicated-sync-secret",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ baseVersion: 0, state: stateV1 })
    }),
    env
  );
  assert.equal(putV1.status, 200);
  const putV1Json = await putV1.json();
  assert.equal(putV1Json.ok, true);
  assert.equal(putV1Json.version, 1);

  const getV1 = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "GET",
      headers: { Origin: "https://h2mathle.com", Authorization: "Bearer dedicated-sync-secret" }
    }),
    env
  );
  assert.equal(getV1.status, 200);
  const getV1Json = await getV1.json();
  assert.equal(getV1Json.version, 1);
  assert.deepEqual(getV1Json.state, stateV1);

  const stalePut = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "PUT",
      headers: {
        Origin: "https://h2mathle.com",
        Authorization: "Bearer dedicated-sync-secret",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ baseVersion: 0, state: { days: {}, notes: {}, practiceSolved: {} } })
    }),
    env
  );
  assert.equal(stalePut.status, 409);
  const staleJson = await stalePut.json();
  assert.equal(staleJson.ok, false);
  assert.equal(staleJson.version, 1);
  assert.deepEqual(staleJson.state, stateV1);

  const stateV2 = {
    ...stateV1,
    practiceSolved: {
      ...stateV1.practiceSolved,
      "NYJC-2025-P2-Q1": { solvedAt: "2026-12-10" }
    }
  };
  const putV2 = await worker.fetch(
    new Request("https://api.h2mathle.com/v1/sync", {
      method: "PUT",
      headers: {
        Origin: "https://h2mathle.com",
        Authorization: "Bearer dedicated-sync-secret",
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ baseVersion: 1, state: stateV2 })
    }),
    env
  );
  assert.equal(putV2.status, 200);
  const putV2Json = await putV2.json();
  assert.equal(putV2Json.version, 2);
});

test("daily visitor IDs distinguish browsers sharing an IP and user agent", async () => {
  const { default: worker } = await import("../worker/worker.js");
  const hashes = [];
  const env = makeEnv({ DB: createMockDb(stmts => {
    hashes.push(stmts[0].args[1]);
    return [];
  }) });
  const id = nodeCrypto.randomUUID();
  for (const visitorId of [id, id, nodeCrypto.randomUUID()]) {
    const res = await worker.fetch(new Request("https://api.h2mathle.com/v1/e", {
      method: "POST",
      headers: { Origin: "https://h2mathle.com", "User-Agent": "Mozilla/5.0", "CF-Connecting-IP": "192.0.2.1" },
      body: JSON.stringify({ type: "visit", visitorId })
    }), env);
    assert.equal(res.status, 204);
  }
  assert.equal(hashes[0], hashes[1]);
  assert.notEqual(hashes[0], hashes[2]);
});

test("incremental D1 migration retains legacy data, rejects stale changes and exceeds 512 KiB across records", async () => {
  const { default: worker } = await import("../worker/worker.js");
  const db = createSyncMockDb();
  const env = makeEnv({ DB: db });
  const old = JSON.stringify({ days: {}, notes: { Q1: { text: "keep" } }, bookmarks: { Q2: { savedAt: 1 } } });
  db.sql.exec("CREATE TABLE owner_sync(id INTEGER PRIMARY KEY, version INTEGER, payload TEXT, updated_at INTEGER)");
  db.sql.prepare("INSERT INTO owner_sync VALUES (1,7,?,123)").run(old);
  const request = (cursor, changes) => worker.fetch(new Request(
    "https://api.h2mathle.com/v1/sync" + (cursor === null ? "" : "?since=" + cursor), {
      method: changes ? "PUT" : "GET",
      headers: { Authorization: "Bearer test-admin-token" },
      body: changes ? JSON.stringify({ baseVersion: cursor, changes }) : undefined
    }), env);
  const migrated = await (await request(0)).json();
  assert.equal(migrated.version, 7);
  assert.deepEqual(migrated.changes, [["bookmarks", "Q2", { savedAt: 1 }], ["notes", "Q1", { text: "keep" }]]);
  assert.deepEqual((await (await request(7)).json()).changes, []);
  assert.equal((await request(7, [["notes", "__proto__", {}]])).status, 400);
  assert.equal((await request(7, [["bookmarks", "Q2", null]])).status, 200);
  assert.equal((await request(7, [["notes", "Q1", null]])).status, 409);
  assert.deepEqual((await (await request(7)).json()).changes, [["bookmarks", "Q2", null]]);
  for (const v of [8, 9]) {
    const rows = Array.from({ length: 300 }, (_, i) => ["notes", "Q_" + v + "_" + i, { text: "x".repeat(1024) }]);
    assert.equal((await request(v, rows)).status, 200);
  }
  const full = await (await request(null)).json();
  assert.equal(Object.keys(full.state.notes).length, 601);
  assert.equal(full.state.notes.Q1.text, "keep");
  assert.deepEqual(full.state.bookmarks, {});
  assert.equal(db.sql.prepare("SELECT payload FROM owner_sync").get().payload, old);
  assert.equal((await (await request(9)).json()).changes.length, 300);
});
