"use strict";

const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const ROOT = path.resolve(__dirname, "..");

function createSandbox() {
  const store = new Map();
  const sandbox = {
    console,
    Math,
    Date,
    RegExp,
    Error,
    JSON,
    Set,
    Map,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Promise,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => { store.set(k, String(v)); },
      removeItem: (k) => { store.delete(k); }
    },
    location: { protocol: "file:", hostname: "", search: "", href: "file:///index.html" },
    navigator: {},
    document: {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
      createElement: () => {
        const el = {
          style: {},
          className: "",
          innerHTML: "",
          textContent: "",
          children: [],
          classList: { add() {}, remove() {}, toggle() {} },
          setAttribute() {},
          addEventListener() {},
          focus() {},
          append(...nodes) { el.children.push(...nodes); },
          appendChild(node) { el.children.push(node); return node; }
        };
        return el;
      },
      body: { dataset: {}, appendChild: () => {} },
      fonts: null
    },
    ResizeObserver: class { observe() {} disconnect() {} },
    MutationObserver: class { observe() {} disconnect() {} },
    requestAnimationFrame: () => 0,
    addEventListener: () => {}
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  return sandbox;
}

function loadScript(sandbox, relPath) {
  const fullPath = path.join(ROOT, relPath);
  const code = fs.readFileSync(fullPath, "utf8");
  vm.runInContext(code, sandbox, { filename: relPath });
}

function approx(actual, expected, tol = 1e-9, label = "") {
  assert.ok(
    Math.abs(actual - expected) <= tol,
    `${label ? label + ": " : ""}expected ${expected} ± ${tol}, got ${actual}`
  );
}

const ctx = createSandbox();
loadScript(ctx, "questions.js");
loadScript(ctx, "banks/manifest.js");
for (const file of ctx.window.H2_BANK_FILES) {
  loadScript(ctx, file);
}
loadScript(ctx, "gc.js");
loadScript(ctx, "snapshot.js");
loadScript(ctx, "app.js");

const { H2Grader, H2GC, H2Snapshot, H2_QUESTIONS, H2_BANK_FILES } = ctx.window;

test("exports and manifest question bank integrity", () => {
  assert.ok(H2Grader, "window.H2Grader should be exposed");
  assert.ok(H2GC && H2GC.math, "window.H2GC.math should be exposed");
  assert.ok(Array.isArray(H2_BANK_FILES) && H2_BANK_FILES.length > 0, "Expected non-empty bank manifest");
  assert.ok(H2_QUESTIONS.length >= H2_BANK_FILES.length, "Expected questions loaded from manifest");

  const ids = new Set();
  for (const q of H2_QUESTIONS) {
    assert.ok(q && typeof q.id === "string" && q.id.length > 0);
    assert.ok(!ids.has(q.id), `Duplicate question id: ${q.id}`);
    ids.add(q.id);
    assert.ok(Array.isArray(q.parts) && q.parts.length > 0, `Question ${q.id} has no parts`);
  }
});

test("question registration keeps the first copy and order across papers", () => {
  const tab = createSandbox();
  const first = { id: "Q1" };
  const second = { id: "Q2" };
  tab.H2_QUESTIONS = [first];
  loadScript(tab, "questions.js");
  tab.registerQuestions([{ id: "Q1" }, second, { id: "Q2" }]);
  tab.registerQuestions([{ id: "Q2" }, { id: "Q3" }]);
  assert.deepEqual(tab.H2_QUESTIONS, [first, second, { id: "Q3" }]);
  assert.equal(tab.H2_QUESTIONS[1], second);
});

test("unary-minus precedence in H2Grader.evalComplex", () => {
  approx(H2Grader.evalComplex("-2^2").re, -4, 1e-12, "-2^2");
  approx(H2Grader.evalComplex("(-2)^2").re, 4, 1e-12, "(-2)^2");
  approx(H2Grader.evalComplex("2^-2").re, 0.25, 1e-12, "2^-2");
  approx(H2Grader.evalComplex("2^3^2").re, 512, 1e-12, "2^3^2");
  approx(H2Grader.evalComplex("2^-3^2").re, Math.pow(2, -9), 1e-12, "2^-3^2");
  approx(H2Grader.evalComplex("e^(-x^2)", { x: 1 }).re, Math.exp(-1), 1e-12, "e^(-x^2)");
  approx(H2Grader.evalComplex("-e^(-2*x)", { x: 1 }).re, -Math.exp(-2), 1e-12, "-e^(-2*x)");

  const negSquareHalf = { mode: "expr", vars: { x: [1, 2, 3] }, answer: "-x^2/2" };
  assert.equal(H2Grader.gradeSingleInput(negSquareHalf, "-0.5*x^2").ok, true);
  assert.equal(H2Grader.gradeSingleInput(negSquareHalf, "-(x^2)/2").ok, true);
  assert.equal(H2Grader.gradeSingleInput(negSquareHalf, "-1/2*x^2").ok, true);
  assert.equal(H2Grader.gradeSingleInput(negSquareHalf, "x^2/2").ok, false);
});

test("unary-minus and factorial precedence in H2GC.math.evalNumExpr", () => {
  approx(H2GC.math.evalNumExpr("-2^2"), -4, 1e-12, "-2^2");
  approx(H2GC.math.evalNumExpr("(-2)^2"), 4, 1e-12, "(-2)^2");
  approx(H2GC.math.evalNumExpr("2^-2"), 0.25, 1e-12, "2^-2");
  approx(H2GC.math.evalNumExpr("2^3^2"), 512, 1e-12, "2^3^2");
  approx(H2GC.math.evalNumExpr("2^-3^2"), Math.pow(2, -9), 1e-12, "2^-3^2");
  approx(H2GC.math.evalNumExpr("e^(-x^2)", { x: 1 }), Math.exp(-1), 1e-12, "e^(-x^2)");
  approx(H2GC.math.evalNumExpr("-e^(-2*x)", { x: 1 }), -Math.exp(-2), 1e-12, "-e^(-2*x)");
  approx(H2GC.math.evalNumExpr("-3!"), -6, 1e-12, "-3!");
  approx(H2GC.math.evalNumExpr("3!^2"), 36, 1e-12, "3!^2");
  approx(H2GC.math.evalNumExpr("2^3!"), 64, 1e-12, "2^3!");
});

test("scientific notation and Euler e handling in both parsers", () => {
  for (const [label, fn] of [
    ["H2Grader", (s, env) => H2Grader.evalComplex(s, env).re],
    ["H2GC", (s, env) => H2GC.math.evalNumExpr(s, env)]
  ]) {
    approx(fn("1.23e3"), 1230, 1e-9, `${label} 1.23e3`);
    approx(fn("5e-4"), 0.0005, 1e-12, `${label} 5e-4`);
    approx(fn("-2.5E+2"), -250, 1e-9, `${label} -2.5E+2`);
    approx(fn("1.23e3x", { x: 2 }), 2460, 1e-9, `${label} 1.23e3x`);
    approx(fn("2e - 1"), 2 * Math.E - 1, 1e-12, `${label} 2e - 1`);
    approx(fn("2e^x", { x: 1 }), 2 * Math.E, 1e-12, `${label} 2e^x`);
    approx(fn("2e^(-1)"), 2 * Math.exp(-1), 1e-12, `${label} 2e^(-1)`);
  }
});

test("grader exactRequired blocks decimal approximations", () => {
  const third = { mode: "number", answer: "1/3", exactRequired: true };
  assert.equal(H2Grader.gradeSingleInput(third, "0.3333333333").ok, false);
  assert.equal(H2Grader.gradeSingleInput(third, "0.3333333333333333").ok, false);
  assert.equal(H2Grader.gradeSingleInput(third, "1/3").ok, true);

  const piPart = { mode: "number", answer: "pi", exactRequired: true };
  assert.equal(H2Grader.gradeSingleInput(piPart, "3.141592653589793").ok, false);
  assert.equal(H2Grader.gradeSingleInput(piPart, "pi").ok, true);

  const half = { mode: "number", answer: "1/2", exactRequired: true };
  assert.equal(H2Grader.gradeSingleInput(half, "0.5").ok, true);
  assert.equal(H2Grader.gradeSingleInput(half, "1/2").ok, true);
});

test("grader multi-candidate fallback", () => {
  const signPart = { mode: "number", answers: ["-5", "5"], signHint: true };
  assert.equal(H2Grader.gradeSingleInput(signPart, "5").ok, true);
  assert.equal(H2Grader.gradeSingleInput(signPart, "-5").ok, true);

  const exactList = { mode: "number", answers: ["pi", "3.142"], exactRequired: true };
  assert.equal(H2Grader.gradeSingleInput(exactList, "3.142").ok, true);
  const exactMiss = H2Grader.gradeSingleInput({ mode: "number", answers: ["pi", "5"], exactRequired: true }, "3.142");
  assert.equal(exactMiss.ok, false);
  assert.ok(exactMiss.msg && exactMiss.msg.includes("exact"));
});

test("antiderivative accepts any equivalent additive constant form", () => {
  const part = { mode: "antiderivative", answer: "-cos(x)", domainPoints: [0.5, 1.0, 1.5] };
  assert.equal(H2Grader.gradeSingleInput(part, "-cos(x)+c").ok, true);
  assert.equal(H2Grader.gradeSingleInput(part, "c-cos(x)").ok, true);
  assert.equal(H2Grader.gradeSingleInput(part, "-cos(x)-c").ok, true);
  assert.equal(H2Grader.gradeSingleInput(part, "-cos(x)+C").ok, true);

  const missingC = H2Grader.gradeSingleInput(part, "-cos(x)");
  assert.equal(missingC.ok, false);
  assert.ok(missingC.msg && missingC.msg.includes("+ c"));

  assert.equal(H2Grader.gradeSingleInput(part, "-cos(x)+5").ok, false);
  assert.equal(H2Grader.gradeSingleInput(part, "c*-cos(x)").ok, false);
  assert.equal(H2Grader.gradeSingleInput(part, "-cos(x+c)").ok, false);
});

test("grader modes (3sf, dp, lists, tuples, complex, expr, expr-pm, inverse/reciprocal trig)", () => {
  assert.equal(H2Grader.gradeSingleInput({ mode: "number", answer: "0.1234" }, "0.123").ok, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "number", answer: "0.3456", dp: 2 }, "0.35").ok, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "number", answer: "0.3456", dp: 2 }, "0.34").ok, false);
  assert.equal(H2Grader.gradeSingleInput({ mode: "number-list", answer: ["-2", "3"] }, "3, -2").ok, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "number-list", answer: ["-1/2", "3/4"] }, "3/4, -1/2").ok, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "tuple", answer: ["1", "-2", "3"] }, "(1, -2, 3)").ok, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "tuple", answer: ["1", "-2", "3"] }, "(-2, 1, 3)").ok, false);
  const exactTuple = { mode: "tuple", exactRequired: true, answer: ["12/7", "-6/7", "11/7"] };
  assert.equal(H2Grader.gradeSingleInput(exactTuple, "(12/7, -6/7, 11/7)").ok, true);
  assert.equal(H2Grader.gradeSingleInput(exactTuple, "1.7142857143, -0.8571428571, 1.5714285714").ok, false);
  assert.equal(H2Grader.gradeSingleInput({ mode: "complex-list", answer: ["1+2i", "1-2i"] }, "1-2i, 1+2i").ok, true);

  const invTrig = { mode: "expr", vars: { x: [0.2, 0.5] }, answer: "atan(x)" };
  assert.equal(H2Grader.gradeSingleInput(invTrig, "arctan(x)").ok, true);
  assert.equal(H2Grader.gradeSingleInput(invTrig, "tan^-1(x)").ok, true);

  const recipTrig = { mode: "expr", vars: { x: [0.4, 0.8] }, answer: "sec(x)^2 + csc(x) + cot(x)" };
  assert.equal(H2Grader.gradeSingleInput(recipTrig, "1/cos(x)^2 + cosec(x) + 1/tan(x)").ok, true);

  assert.equal(H2Grader.gradeSingleInput({ mode: "expr-list", vars: { a: [1, 2] }, answer: ["a+1", "a-1"] }, "a-1, a+1").ok, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "expr-pm", vars: { c: [2, 5] }, answer: "sqrt(c)" }, "±sqrt(c)").ok, true);
});

test("gc.js distributions, solvers, calculus, and domain errors", () => {
  approx(H2GC.math.normalcdf(-Infinity, 1.96, 0, 1), 0.97500210485, 1e-9, "normalcdf");
  approx(H2GC.math.invNorm(0.95, 0, 1, "left"), 1.64485362695, 1e-8, "invNorm left");
  approx(H2GC.math.invNorm(0.95, 0, 1, "right"), -1.64485362695, 1e-8, "invNorm right");
  const center = H2GC.math.invNorm(0.95, 0, 1, "center");
  approx(center[0], -1.9599639845, 1e-8, "invNorm center lo");
  approx(center[1], 1.9599639845, 1e-8, "invNorm center hi");

  approx(H2GC.math.binompdf(10, 0.5, 5), 252 / 1024, 1e-12, "binompdf");
  approx(H2GC.math.binomcdf(10, 0.5, 5), 638 / 1024, 1e-12, "binomcdf");
  approx(H2GC.math.tTestPValue(2.13144955, 15, "neq"), 0.05, 1e-6, "tTestPValue");

  const lin = H2GC.math.solveLinear([[2, 1], [1, -1]], [5, 1]);
  approx(lin[0], 2, 1e-12, "solveLinear x");
  approx(lin[1], 1, 1e-12, "solveLinear y");
  assert.throws(() => H2GC.math.solveLinear([[1, 2], [2, 4]], [3, 6]), /singular/i);

  const triple = H2GC.math.polyRoots([1, -3, 3, -1]);
  assert.equal(triple.length, 3);
  for (const r of triple) {
    approx(r.re, 1, 1e-9, "(x-1)^3 re");
    approx(r.im, 0, 1e-9, "(x-1)^3 im");
  }

  const dblComplex = H2GC.math.polyRoots([1, 0, 2, 0, 1]);
  assert.equal(dblComplex.length, 4);
  const posI = dblComplex.filter(r => r.im > 0.5);
  const negI = dblComplex.filter(r => r.im < -0.5);
  assert.equal(posI.length, 2);
  assert.equal(negI.length, 2);
  for (const r of posI) { approx(r.re, 0, 1e-9); approx(r.im, 1, 1e-9); }
  for (const r of negI) { approx(r.re, 0, 1e-9); approx(r.im, -1, 1e-9); }

  approx(H2GC.math.fnInt("e^(-x^2)", -5, 5), Math.sqrt(Math.PI), 1e-6, "fnInt Gaussian");
  approx(H2GC.math.fnInt("sqrt(x)", 0, 1), 2 / 3, 1e-5, "fnInt sqrt(x)");
  assert.throws(() => H2GC.math.fnInt("1/x", 0, 1), /converge|division by zero|singularity/i);

  const der = H2GC.math.nDeriv("x^3", 2);
  approx(der.first, 12, 1e-5, "nDeriv first");
  approx(der.second, 12, 1e-3, "nDeriv second");

  assert.throws(() => H2GC.math.evalNumExpr("1/0"), /zero/i);
  assert.throws(() => H2GC.math.evalNumExpr("asin(2)"), /domain/i);
  assert.throws(() => H2GC.math.evalNumExpr("ln(-1)"), /domain/i);
  assert.throws(() => H2GC.math.evalNumExpr("sqrt(-1)"), /domain/i);
  assert.equal(H2GC.math.evalNumExpr("inf"), Infinity);
  assert.equal(H2GC.math.evalNumExpr("-inf"), -Infinity);
});

test("escapeHtml, MathML escaping, formatShortDate, and sanitizeBackupState", () => {
  const escaped = H2Grader.escapeHtml('<img src="x" onerror=\'1\'>&');
  assert.equal(escaped, "&lt;img src=&quot;x&quot; onerror=&#39;1&#39;&gt;&amp;");

  const mml = H2Grader.latexToMathMLInline("x < 2 > 1");
  assert.ok(mml.includes("<mo>&lt;</mo>"), `Expected &lt; in ${mml}`);
  assert.ok(mml.includes("<mo>&gt;</mo>"), `Expected &gt; in ${mml}`);
  assert.ok(!mml.includes("<mo><</mo>") && !mml.includes("<mo>></mo>"), "No raw < or > inside <mo>");

  assert.equal(H2Grader.formatShortDate("2026-11-24"), "24 Nov 2026");
  assert.equal(H2Grader.formatShortDate("<img onerror=1>"), "&lt;img onerror=1&gt;");

  assert.equal(H2Grader.sanitizeBackupState(null), null);
  assert.equal(H2Grader.sanitizeBackupState({}), null);
  assert.equal(H2Grader.sanitizeBackupState({ days: [] }), null);

  const sanitized = H2Grader.sanitizeBackupState({
    days: { "2026-11-24": { pure: {} }, "2026-11-25": { pure: { questionId: "RI-2026-P1-Q1" } }, "<script>": {} },
    practiceSolved: {
      Q1: { solvedAt: "<img onerror=1>" },
      Q2: { solvedAt: "2026-11-24" },
      Q3: { unsolved: true }
    },
    notes: {
      Q1: { flaggedParts: ["<b>(a)</b>"], entries: [{ part: "(a)", tags: ["GC"], text: "hi" }] }
    }
  });
  assert.deepEqual(Object.keys(sanitized.days), ["2026-11-24", "2026-11-25"]);
  assert.deepEqual(JSON.parse(JSON.stringify(sanitized.days["2026-11-25"].pure.parts)), {});
  assert.equal(sanitized.practiceSolved.Q1.solvedAt, "");
  assert.equal(sanitized.practiceSolved.Q2.solvedAt, "2026-11-24");
  assert.equal(sanitized.practiceSolved.Q3.unsolved, true);
  assert.deepEqual(Object.keys(sanitized.practiceSolved.Q3), ["unsolved"]);
  assert.deepEqual(sanitized.notes.Q1.flaggedParts, ["<b>(a)</b>"]);
  assert.equal(sanitized.notes.Q1.entries[0].text, "hi");
});

test("6:00 AM SGT reset boundary calculations", () => {
  assert.equal(H2Grader.LAUNCH_DAY_KEY, "2026-11-25");

  const before6am = Date.UTC(2026, 10, 23, 21, 59, 59); // 2026-11-24 05:59:59 SGT
  assert.equal(H2Grader.getStudyDayKey(H2Grader.getSGTNow(before6am)), "2026-11-23");
  assert.equal(H2Grader.getMsUntilNext6AM(before6am), 1000);

  const at6am = Date.UTC(2026, 10, 23, 22, 0, 0); // 2026-11-24 06:00:00 SGT
  assert.equal(H2Grader.getStudyDayKey(H2Grader.getSGTNow(at6am)), "2026-11-24");
  assert.equal(H2Grader.getMsUntilNext6AM(at6am), 86400000);

  const preLaunch = Date.UTC(2026, 10, 24, 21, 59, 59); // 2026-11-25 05:59:59 SGT
  const preLaunchDay = H2Grader.getStudyDayKey(H2Grader.getSGTNow(preLaunch));
  assert.equal(preLaunchDay, "2026-11-24");
  assert.ok(preLaunchDay < H2Grader.LAUNCH_DAY_KEY);

  const launchAt6am = Date.UTC(2026, 10, 24, 22, 0, 0); // 2026-11-25 06:00:00 SGT
  const launchDay = H2Grader.getStudyDayKey(H2Grader.getSGTNow(launchAt6am));
  assert.equal(launchDay, H2Grader.LAUNCH_DAY_KEY);
});

test("bank self-check and mutation tests (must-reject)", (t) => {
  let autoChecked = 0;
  let mutationsChecked = 0;
  const failures = [];
  const mutationFailures = [];

  for (const q of H2_QUESTIONS) {
    for (const part of q.parts) {
      if (part.type !== "auto") continue;

      if (part.mode === "multi-field") {
        for (const f of part.fields) {
          const fakePart = {
            mode: "number",
            answer: f.answer,
            answers: f.answers,
            exactRequired: f.exactRequired,
            dp: f.dp
          };
          const candList = f.answers || [f.answer];
          for (const cand of candList) {
            autoChecked++;
            const res = H2Grader.gradeSingleInput(fakePart, String(cand));
            if (!res.ok) {
              failures.push({ id: q.id, part: part.label, field: f.label, cand, res });
            }
          }
          if (!f.answers) {
            const val = H2Grader.evalComplex(String(f.answer)).re;
            if (Number.isFinite(val) && Math.abs(val) > 1e-6) {
              const wrong = val >= 0 ? val * 1.25 + 1 : val * 1.25 - 1;
              mutationsChecked++;
              if (H2Grader.gradeSingleInput(fakePart, String(wrong)).ok) {
                mutationFailures.push({ id: q.id, part: part.label, field: f.label, wrong });
              }
            }
          }
        }
        continue;
      }

      if (part.mode === "number") {
        const candList = part.answers || [part.answer];
        for (const cand of candList) {
          autoChecked++;
          const res = H2Grader.gradeSingleInput(part, String(cand));
          if (!res.ok) {
            failures.push({ id: q.id, part: part.label, mode: part.mode, cand, res });
          }
        }
        if (!part.answers) {
          const val = H2Grader.evalComplex(String(part.answer)).re;
          if (Number.isFinite(val) && Math.abs(val) > 1e-6) {
            const wrong = val >= 0 ? val * 1.25 + 1 : val * 1.25 - 1;
            mutationsChecked++;
            if (H2Grader.gradeSingleInput(part, String(wrong)).ok) {
              mutationFailures.push({ id: q.id, part: part.label, mode: "number", wrong });
            }
          }
        }
        continue;
      }

      let sampleInput;
      if (["number-list", "tuple", "complex-list", "expr-list"].includes(part.mode)) {
        sampleInput = part.answer.map(String).join(", ");
      } else if (part.mode === "antiderivative") {
        sampleInput = `${part.answer} + c`;
      } else if (part.mode === "expr-pm") {
        sampleInput = `±${part.answer}`;
      } else {
        sampleInput = String(part.answer);
      }

      autoChecked++;
      const res = H2Grader.gradeSingleInput(part, sampleInput);
      if (!res.ok) {
        failures.push({ id: q.id, part: part.label, mode: part.mode, sampleInput, res });
      }

      if (part.mode === "expr") {
        const varNames = Object.keys(part.vars);
        const count = part.vars[varNames[0]].length;
        let maxAbs = 0;
        for (let i = 0; i < count; i++) {
          const env = {};
          varNames.forEach(v => { env[v] = part.vars[v][i]; });
          const mag = Math.abs(H2Grader.evalComplex(part.answer, env).re);
          if (mag > maxAbs) maxAbs = mag;
        }
        const delta = Math.max(1.2345, maxAbs * 0.1);
        mutationsChecked++;
        if (H2Grader.gradeSingleInput(part, `(${part.answer}) + ${delta}`).ok) {
          mutationFailures.push({ id: q.id, part: part.label, mode: "expr", reason: `+${delta} accepted` });
        }
        if (maxAbs > 1e-3) {
          mutationsChecked++;
          if (H2Grader.gradeSingleInput(part, `-(${part.answer})`).ok) {
            mutationFailures.push({ id: q.id, part: part.label, mode: "expr", reason: "negated accepted" });
          }
        }
      } else if (part.mode === "antiderivative") {
        if (/\b(omit|without|no|exclude|ignore|drop)\b.*\+?\s*[cCk]\b/i.test(part.placeholder || "")) {
          failures.push({ id: q.id, part: part.label, mode: "antiderivative", reason: `contradictory placeholder: ${part.placeholder}` });
        }
        mutationsChecked++;
        const noConst = H2Grader.gradeSingleInput(part, String(part.answer));
        if (noConst.ok || !(noConst.msg && noConst.msg.includes("+ c"))) {
          mutationFailures.push({ id: q.id, part: part.label, mode: "antiderivative", reason: "missing +c allowed" });
        }
        const [x1, x2, x3] = part.domainPoints;
        const t1 = H2Grader.evalComplex(part.answer, { x: x1 }).re;
        const t2 = H2Grader.evalComplex(part.answer, { x: x2 }).re;
        const t3 = H2Grader.evalComplex(part.answer, { x: x3 }).re;
        if (Math.abs(t2 - t1) > 1e-3 || Math.abs(t3 - t1) > 1e-3) {
          mutationsChecked++;
          if (H2Grader.gradeSingleInput(part, `-(${part.answer}) + c`).ok) {
            mutationFailures.push({ id: q.id, part: part.label, mode: "antiderivative", reason: "negated accepted" });
          }
        }
      }
    }
  }

  assert.equal(failures.length, 0, `Bank self-check failures:\n${JSON.stringify(failures.slice(0, 10), null, 2)}`);
  assert.equal(mutationFailures.length, 0, `Bank mutation failures:\n${JSON.stringify(mutationFailures.slice(0, 10), null, 2)}`);
  t.diagnostic(`${autoChecked} bank auto-graded entries + ${mutationsChecked} mutation rejections passed across ${H2_QUESTIONS.length} questions`);
});

test("regression: offline MathML XSS, pmatrix mid-expression, and escaped dollars", () => {
  const safeXss = H2Grader.renderSafeUserMath("$<mrow><mo>(<img src=x onerror=alert(1)>$");
  assert.ok(!safeXss.includes("<img"), `Unexpected unescaped <img> in ${safeXss}`);

  const vecMml = H2Grader.latexToMathML("\\mathbf{r} = \\begin{pmatrix} 1 \\\\ -2 \\end{pmatrix}");
  assert.ok(vecMml.includes("<mtable>") && vecMml.includes("<mtr>"), `Expected <mtable> in ${vecMml}`);
  assert.ok(!vecMml.includes("&lt;mrow&gt;"), `Unexpected escaped MathML tags in ${vecMml}`);

  const prevKatex = ctx.window.katex;
  ctx.window.katex = { renderToString: (tex) => `[TEX:${tex}]` };
  try {
    const rendered = H2Grader.renderMathText("Salary is $\\$k$ and $35\\%$");
    assert.equal(rendered, "Salary is [TEX:\\$k] and [TEX:35\\%]");
  } finally {
    ctx.window.katex = prevKatex;
  }
});

test("regression: theta, insertFraction, factored algebra, warn flag, real-only modes, and normalcdf tail", () => {
  const tmjc = H2_QUESTIONS.find(q => q.id === "TMJC-2026-P1-Q7");
  assert.ok(tmjc, "TMJC-2026-P1-Q7 should exist");
  const tmjcB = tmjc.parts.find(p => p.label === "(b)");
  assert.equal(H2Grader.gradeSingleInput(tmjcB, "2 - 2/sqrt(3)*θ + 5/3*(θ^2)").ok, true);

  const mf1 = H2Grader.createMathField(ctx.document.createElement("div"), {});
  mf1.insertText("(a+b)/2");
  assert.equal(mf1.getEvalString(), "(((a+b))/(2))");

  const mf2 = H2Grader.createMathField(ctx.document.createElement("div"), {});
  mf2.insertText("ln(2)/4");
  assert.equal(mf2.getEvalString(), "((ln(2))/(4))");

  const mf3 = H2Grader.createMathField(ctx.document.createElement("div"), {});
  mf3.insertText("2theta");
  assert.equal(mf3.getEvalString(), "2theta");

  assert.equal(H2Grader.gradeSingleInput({ mode: "expr", vars: { p: [0.2, 0.4] }, answer: "3*p*(1-p)^2" }, "3p(1-p)^2").ok, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "expr", vars: { n: [2, 4] }, answer: "n*(n+1)*(2*n+7)/6" }, "n(n+1)(2n+7)/6").ok, true);

  const exact10 = H2Grader.gradeSingleInput({ mode: "number", answer: "1/3", exactRequired: true }, "0.3333333333");
  assert.equal(exact10.ok, false);
  assert.equal(exact10.warn, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "number", answer: "1" }, "").warn, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "number", answer: "1" }, "sqrt(2").warn, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "antiderivative", domainPoints: [1, 2, 3], answer: "x^2" }, "x^2").warn, true);
  assert.equal(H2Grader.gradeSingleInput({ mode: "number", answer: "-5", signHint: true }, "5").warn, true);

  assert.equal(H2Grader.gradeSingleInput({ mode: "expr", vars: { x: [1, 2] }, answer: "x" }, "x + 5i").ok, false);
  assert.equal(H2Grader.gradeSingleInput({ mode: "expr-list", vars: { x: [1, 2] }, answer: ["x", "-x"] }, "x + i, -x + i").ok, false);
  assert.equal(H2Grader.gradeSingleInput({ mode: "expr-pm", vars: { c: [2, 5] }, answer: "sqrt(c)" }, "±(sqrt(c) + 2i)").ok, false);
  assert.equal(H2Grader.gradeSingleInput({ mode: "antiderivative", domainPoints: [1, 2, 3], answer: "x^2" }, "x^2 + 3i + c").ok, false);

  approx(H2GC.math.normalcdf(9, Infinity, 0, 1), 1.12858840595e-19, 1e-24, "normalcdf(9, inf)");
});

test("pipe modulus notation in H2GC.math.evalNumExpr", () => {
  approx(H2GC.math.evalNumExpr("|e^x-2|", { x: 0 }), 1, 1e-12, "|e^0-2|");
  approx(H2GC.math.evalNumExpr("|e^x-2|", { x: 1 }), Math.E - 2, 1e-12, "|e^1-2|");
  approx(H2GC.math.evalNumExpr("|-5|"), 5, 1e-12, "|-5|");
  approx(H2GC.math.evalNumExpr("-|5|"), -5, 1e-12, "-|5|");
  approx(H2GC.math.evalNumExpr("2|x|", { x: -3 }), 6, 1e-12, "2|x|");
  approx(H2GC.math.evalNumExpr("|x|2", { x: -3 }), 6, 1e-12, "|x|2");
  approx(H2GC.math.evalNumExpr("x|y|", { x: 2, y: -4 }), 8, 1e-12, "x|y|");
  approx(H2GC.math.evalNumExpr("|x||y|", { x: -2, y: -3 }), 6, 1e-12, "|x||y|");
  approx(H2GC.math.evalNumExpr("||x|-1|", { x: -3 }), 2, 1e-12, "||x|-1|");
  approx(H2GC.math.evalNumExpr("|x-|y||", { x: 1, y: -4 }), 3, 1e-12, "|x-|y||");
  approx(H2GC.math.evalNumExpr("|x|^2", { x: -3 }), 9, 1e-12, "|x|^2");
  assert.throws(() => H2GC.math.evalNumExpr("|x", { x: 1 }), /Unclosed '\|'/);
  assert.throws(() => H2GC.math.evalNumExpr("||"), /Unclosed '\|'/);
});

test("H2Snapshot pure helpers: buildSnapshotHtml, findContentBounds, computeSafeScale, buildFilename", () => {
  assert.ok(H2Snapshot, "window.H2Snapshot should be exposed");

  const fullQ = {
    id: "RI-2025-P1-Q1",
    school: "RI",
    paper: "2025 Prelim Paper 1",
    qNum: "Q1",
    stem: "Given $y = x^2$.",
    parts: [{ label: "(Full)", marks: 4, prompt: "Find $\\frac{dy}{dx}$." }]
  };
  const fullHtml = H2Snapshot.buildSnapshotHtml(fullQ, {
    partIndex: null,
    renderMathText: H2Grader.renderMathText,
    escapeHtml: H2Grader.escapeHtml
  });
  assert.ok(fullHtml.includes("RI &middot; 2025 Prelim Paper 1 &middot; Q1"));
  assert.ok(fullHtml.includes("[4m]"));
  assert.ok(fullHtml.includes("h2-snap-part-full"));
  assert.ok(!fullHtml.includes("h2-snap-part-label"));

  const multiQ = {
    id: "ACJC-2025-P1-Q6",
    school: "ACJC & Co",
    paper: "2025 Paper 1",
    qNum: "Q6",
    diagramSvg: '<svg viewBox="0 0 100 50"><rect width="10" height="10"/></svg>',
    stem: "Tank stem.",
    parts: [
      { label: "(a)", marks: 3, prompt: "Part A prompt." },
      { label: "(b)", marks: 5, prompt: "Part B prompt." }
    ]
  };
  const multiFull = H2Snapshot.buildSnapshotHtml(multiQ, {
    partIndex: null,
    renderMathText: (s) => s,
    escapeHtml: H2Grader.escapeHtml
  });
  assert.ok(multiFull.includes("ACJC &amp; Co"));
  assert.ok(multiFull.includes("[8m]"));
  assert.ok(multiFull.includes('<svg viewBox="0 0 100 50">'));
  assert.ok(multiFull.includes("(a)") && multiFull.includes("(b)"));

  const partBWithStem = H2Snapshot.buildSnapshotHtml(multiQ, {
    partIndex: 1,
    includeStem: true,
    renderMathText: (s) => s,
    escapeHtml: H2Grader.escapeHtml
  });
  assert.ok(partBWithStem.includes("Part (b)"));
  assert.ok(partBWithStem.includes("[5m]"));
  assert.ok(partBWithStem.includes("Tank stem."));
  assert.ok(partBWithStem.includes("h2-snap-parts-divided"));
  assert.ok(!partBWithStem.includes("Part A prompt."));

  const partBNoStem = H2Snapshot.buildSnapshotHtml(multiQ, {
    partIndex: 1,
    includeStem: false,
    renderMathText: (s) => s,
    escapeHtml: H2Grader.escapeHtml
  });
  assert.ok(!partBNoStem.includes("Tank stem."));
  assert.ok(!partBNoStem.includes("<svg"));
  assert.ok(!partBNoStem.includes("h2-snap-parts-divided"));
  assert.ok(partBNoStem.includes("Part B prompt."));

  // findContentBounds
  const emptyBuf = new Uint8ClampedArray(10 * 10 * 4);
  assert.equal(H2Snapshot.findContentBounds(emptyBuf, 10, 10), null);

  const buf = new Uint8ClampedArray(10 * 10 * 4);
  const setPixel = (x, y, a) => { buf[(y * 10 + x) * 4 + 3] = a; };
  setPixel(2, 3, 255);
  setPixel(7, 6, 120);
  setPixel(5, 8, 5); // below default threshold 8
  const bounds = H2Snapshot.findContentBounds(buf, 10, 10);
  assert.deepEqual(JSON.parse(JSON.stringify(bounds)), {
    minX: 2,
    minY: 3,
    maxX: 7,
    maxY: 6
  });

  // computeSafeScale
  assert.equal(H2Snapshot.computeSafeScale(560, 400, 2), 2);
  const largeScale = H2Snapshot.computeSafeScale(800, 5000, 2);
  assert.equal(largeScale, 1);

  // buildFilename
  assert.equal(H2Snapshot.buildFilename(fullQ, null), "RI-2025-P1-Q1.png");
  assert.equal(H2Snapshot.buildFilename(fullQ, 0), "RI-2025-P1-Q1.png");
  assert.equal(H2Snapshot.buildFilename(multiQ, 1), "ACJC-2025-P1-Q6-part-b.png");
});

test("trig/log powers and unparenthesized function arguments in H2Grader", () => {
  const miQ3 = H2_QUESTIONS.find(q => q.id === "MI-2025-P1-Q3");
  assert.ok(miQ3, "MI-2025-P1-Q3 should exist");
  const miQ3c = miQ3.parts.find(p => p.label === "(c)");
  assert.equal(H2Grader.gradeSingleInput(miQ3c, "-ln(1 + cos^(2)x) + c").ok, true);
  assert.equal(H2Grader.gradeSingleInput(miQ3c, "-ln(1 + cos^2 x) + c").ok, true);
  assert.equal(H2Grader.gradeSingleInput(miQ3c, "-ln|1 + cos^2 x| + c").ok, true);

  const env = { x: 0.7, a: 2.5 };
  approx(H2Grader.evalComplex("cos^2(x)", env).re, Math.cos(0.7) ** 2, 1e-12, "cos^2(x)");
  approx(H2Grader.evalComplex("cos^2 3x", env).re, Math.cos(2.1) ** 2, 1e-12, "cos^2 3x");
  approx(H2Grader.evalComplex("sin^2 3x + tan^2 3x", env).re, Math.sin(2.1) ** 2 + Math.tan(2.1) ** 2, 1e-12, "sin^2 3x + tan^2 3x");
  approx(H2Grader.evalComplex("sec^2 3x", env).re, 1 / (Math.cos(2.1) ** 2), 1e-12, "sec^2 3x");
  approx(H2Grader.evalComplex("cosec^2 2x", env).re, 1 / (Math.sin(1.4) ** 2), 1e-12, "cosec^2 2x");
  approx(H2Grader.evalComplex("ln^2 x", { x: 2 }).re, Math.log(2) ** 2, 1e-12, "ln^2 x");
  approx(H2Grader.evalComplex("cos^(2)(x)sin^(2)(x)", env).re, (Math.cos(0.7) ** 2) * (Math.sin(0.7) ** 2), 1e-12, "cos^(2)(x)sin^(2)(x)");
  approx(H2Grader.evalComplex("cos^2 x^3", env).re, Math.cos(0.7 ** 3) ** 2, 1e-12, "cos^2 x^3");
  approx(H2Grader.evalComplex("1/cos^2 x", env).re, 1 / (Math.cos(0.7) ** 2), 1e-12, "1/cos^2 x");
  approx(H2Grader.evalComplex("-cos^2 x", env).re, -(Math.cos(0.7) ** 2), 1e-12, "-cos^2 x");
  approx(H2Grader.evalComplex("cos(x)^2", env).re, Math.cos(0.7) ** 2, 1e-12, "cos(x)^2");
  approx(H2Grader.evalComplex("(cos x)^2", env).re, Math.cos(0.7) ** 2, 1e-12, "(cos x)^2");

  approx(H2Grader.evalComplex("sin^-1 x", env).re, Math.asin(0.7), 1e-12, "sin^-1 x");
  approx(H2Grader.evalComplex("sin^(-1) x", env).re, Math.asin(0.7), 1e-12, "sin^(-1) x");
  approx(H2Grader.evalComplex("tan^-1 x", env).re, Math.atan(0.7), 1e-12, "tan^-1 x");
  approx(H2Grader.evalComplex("2sin^-1(x/2)", env).re, 2 * Math.asin(0.35), 1e-12, "2sin^-1(x/2)");

  approx(H2Grader.evalComplex("sin 2x", env).re, Math.sin(1.4), 1e-12, "sin 2x");
  approx(H2Grader.evalComplex("sin x cos x", env).re, Math.sin(0.7) * Math.cos(0.7), 1e-12, "sin x cos x");
  approx(H2Grader.evalComplex("sin 2x cos 3x", env).re, Math.sin(1.4) * Math.cos(2.1), 1e-12, "sin 2x cos 3x");
  approx(H2Grader.evalComplex("tan x sin 3x", env).re, Math.tan(0.7) * Math.sin(2.1), 1e-12, "tan x sin 3x");
  approx(H2Grader.evalComplex("x^2 ln 2x", env).re, 0.49 * Math.log(1.4), 1e-12, "x^2 ln 2x");
  approx(H2Grader.evalComplex("ln x^2", env).re, Math.log(0.49), 1e-12, "ln x^2");
  approx(H2Grader.evalComplex("ln 2x", env).re, Math.log(1.4), 1e-12, "ln 2x");
  approx(H2Grader.evalComplex("ln 2 * x", env).re, Math.log(2) * 0.7, 1e-12, "ln 2 * x");
  approx(H2Grader.evalComplex("sin 2x / 12", env).re, Math.sin(1.4) / 12, 1e-12, "sin 2x / 12");
  approx(H2Grader.evalComplex("ln cos x", env).re, Math.log(Math.cos(0.7)), 1e-12, "ln cos x");
  approx(H2Grader.evalComplex("ln cos^2 x", env).re, Math.log(Math.cos(0.7) ** 2), 1e-12, "ln cos^2 x");
  approx(H2Grader.evalComplex("sin sqrt(x)", env).re, Math.sin(Math.sqrt(0.7)), 1e-12, "sin sqrt(x)");
  approx(H2Grader.evalComplex("sin pi x", env).re, Math.sin(Math.PI * 0.7), 1e-12, "sin pi x");
  approx(H2Grader.evalComplex("a cos x", env).re, 2.5 * Math.cos(0.7), 1e-12, "a cos x");
  approx(H2Grader.evalComplex("a sin x", env).re, 2.5 * Math.sin(0.7), 1e-12, "a sin x");
  approx(H2Grader.evalComplex("e^(2x) sin 3x", env).re, Math.exp(1.4) * Math.sin(2.1), 1e-12, "e^(2x) sin 3x");
  approx(H2Grader.evalComplex("sin -x", env).re, Math.sin(-0.7), 1e-12, "sin -x");
  approx(H2Grader.evalComplex("sin x (x + 1)", env).re, Math.sin(0.7) * 1.7, 1e-12, "sin x (x + 1)");

  for (const bad of ["cos^2 + 1", "sin + 1", "cos^2", "sin()"]) {
    assert.throws(() => H2Grader.evalComplex(bad, env), `${bad} should throw`);
  }

  const cleaned = H2Grader.preprocessExpr("-ln(1 + cos^2 x) + c");
  assert.ok(!/[\u0000-\u001f]/.test(cleaned), `preprocessExpr should not leak control chars: ${cleaned}`);
});

test("lab scrolling follows changes to the reduced motion preference", () => {
  const lab = createSandbox();
  loadScript(lab, "labs/shared.js");
  const calls = [];
  const canvas = { scrollIntoView: options => calls.push(options.behavior) };
  for (const reduced of [false, true]) {
    lab.matchMedia = query => ({ matches: reduced && query === "(prefers-reduced-motion: reduce)" });
    lab.H2Labs.scrollToCanvas(canvas);
  }
  assert.deepEqual(calls, ["smooth", "instant"]);
});

test("visual labs math self-checks", () => {
  const labFiles = [
    "labs/shared.js",
    "labs/integration.js",
    "labs/vectors.js",
    "labs/complex.js",
    "labs/graphs.js",
    "labs/functions.js",
    "labs/stats.js"
  ];
  for (const file of labFiles) {
    loadScript(ctx, file);
  }
  const { H2Labs } = ctx.window;
  assert.ok(H2Labs && H2Labs.labs && H2Labs.labs.size === 6, "Expected 6 registered visual labs");
  const results = H2Labs.runAllSelfChecks();
  assert.ok(results.length >= 35, `Expected at least 35 lab checks, got ${results.length}`);
  for (const r of results) {
    assert.ok(r.ok, `Lab check failed: ${r.name}`);
  }
});

test("gc.js graph root precision and domain-boundary detection", () => {
  const safeEval = (expr) => (x) => {
    try { return H2GC.math.evalNumExpr(expr, { x }, false); } catch (_) { return NaN; }
  };

  const y1Roots = H2GC.math.findBracketedRoots(safeEval("3x*sqrt(1-2x)"), -0.090202, 0.85105);
  assert.equal(y1Roots.length, 2, `Expected 2 roots for 3x*sqrt(1-2x), got ${JSON.stringify(y1Roots)}`);
  assert.equal(y1Roots[0], 0);
  approx(y1Roots[1], 0.5, 1e-12, "3x*sqrt(1-2x) domain-boundary root");

  const inter = H2GC.math.findBracketedRoots(safeEval("3x*sqrt(1-2x) - sqrt(3)*x"), -0.090202, 0.85105);
  assert.equal(inter.length, 2, `Expected 2 intersections, got ${JSON.stringify(inter)}`);
  assert.equal(inter[0], 0);
  approx(inter[1], 1 / 3, 1e-12, "3x*sqrt(1-2x) = sqrt(3)*x");

  const leftBdRoots = H2GC.math.findBracketedRoots(safeEval("sqrt(x - 0.5)"), 0, 2);
  assert.equal(leftBdRoots.length, 1);
  approx(leftBdRoots[0], 0.5, 1e-12, "sqrt(x - 0.5) left domain-boundary root");

  const liftedBdRoots = H2GC.math.findBracketedRoots(safeEval("sqrt(1 - 2x) + 1"), -1, 1);
  assert.equal(liftedBdRoots.length, 0);

  const lnRoots = H2GC.math.findBracketedRoots(safeEval("ln(x)"), -1, 2);
  assert.equal(lnRoots.length, 1);
  approx(lnRoots[0], 1, 1e-12, "ln(x) root");

  const bd = H2GC.math.findDomainBoundary(safeEval("3x*sqrt(1-2x)"), 0.498, 0.501);
  assert.ok(bd, "Expected valid domain boundary");
  approx(bd.x, 0.5, 1e-12, "domain boundary x");
  assert.ok(Math.abs(bd.y) < 1e-6, `Expected domain boundary y near 0, got ${bd.y}`);
});

test("H2Grader.mergeSyncState merges days, parts, notes, and practiceSolved", () => {
  const local = {
    days: {
      "2026-12-09": {
        pure: {
          questionId: "RI-2026-P1-Q1",
          parts: { 0: { status: "ok", attempts: 1 } }
        },
        stats: null
      },
      "2026-12-10": {
        pure: {
          questionId: "HCI-2026-P1-Q2",
          parts: {
            0: { status: "ok", attempts: 1 },
            1: { status: "open", attempts: 1, userInputs: ["x"] }
          }
        }
      }
    },
    notes: {
      "HCI-2026-P1-Q2": {
        flaggedParts: ["(a)"],
        flaggedAt: "2026-12-10T09:00:00Z",
        entries: [
          { id: "e1", kind: "mistake", part: "(a)", tags: ["Algebra"], text: "old text", updatedAt: "2026-12-10T09:00:00Z" },
          { id: "e2", kind: "note", part: "(b)", tags: [], text: "local only", updatedAt: "2026-12-10T09:05:00Z" }
        ]
      }
    },
    practiceSolved: {
      Q_LOCAL: { solvedAt: "2026-12-09" },
      Q_SHARED: { solvedAt: "2026-12-08" }
    }
  };

  const remote = {
    days: {
      "2026-12-08": {
        stats: {
          questionId: "VJC-2026-P2-Q7",
          solveCelebrated: true,
          solveRank: 2,
          parts: { 0: { status: "ok", attempts: 1 } }
        }
      },
      "2026-12-10": {
        pure: {
          questionId: "HCI-2026-P1-Q2",
          solveCelebrated: true,
          solveRank: 3,
          parts: {
            0: { status: "open", attempts: 0 },
            1: { status: "ok", attempts: 2 },
            2: { status: "bad", attempts: 1, revealed: true }
          }
        }
      }
    },
    notes: {
      "HCI-2026-P1-Q2": {
        flaggedParts: ["(b)"],
        flaggedAt: "2026-12-10T10:00:00Z",
        entries: [
          { id: "e1", kind: "mistake", part: "(a)", tags: ["Algebra", "Signs"], text: "newer text", updatedAt: "2026-12-10T10:00:00Z" },
          { id: "e3", kind: "note", part: "(c)", tags: ["GC"], text: "remote only", updatedAt: "2026-12-10T10:05:00Z" }
        ]
      }
    },
    practiceSolved: {
      Q_REMOTE: { solvedAt: "2026-12-10" },
      Q_SHARED: { solvedAt: "2026-12-10" }
    }
  };

  const merged = JSON.parse(JSON.stringify(H2Grader.mergeSyncState(local, remote)));
  assert.deepEqual(Object.keys(merged.days).sort(), ["2026-12-08", "2026-12-09", "2026-12-10"]);
  assert.equal(merged.days["2026-12-08"].stats.questionId, "VJC-2026-P2-Q7");
  assert.equal(merged.days["2026-12-09"].pure.questionId, "RI-2026-P1-Q1");

  const dec10Pure = merged.days["2026-12-10"].pure;
  assert.equal(dec10Pure.parts[0].status, "ok");
  assert.equal(dec10Pure.parts[1].status, "ok");
  assert.equal(dec10Pure.parts[2].status, "bad");
  assert.equal(dec10Pure.parts[2].revealed, true);
  assert.equal(dec10Pure.solveCelebrated, true);
  assert.equal(dec10Pure.solveRank, 3);

  const note = merged.notes["HCI-2026-P1-Q2"];
  assert.deepEqual(note.flaggedParts, ["(a)", "(b)"]);
  assert.equal(note.flaggedAt, "2026-12-10T10:00:00Z");
  assert.deepEqual(note.entries.map(e => e.id), ["e1", "e2", "e3"]);
  assert.equal(note.entries.find(e => e.id === "e1").text, "newer text");

  assert.deepEqual(merged.practiceSolved, {
    Q_LOCAL: { solvedAt: "2026-12-09" },
    Q_SHARED: { solvedAt: "2026-12-10" },
    Q_REMOTE: { solvedAt: "2026-12-10" }
  });
});

test("era-aware deterministic daily seeding preserves history and avoids repeats", () => {
  const addDays = (dayKey, n) => {
    const [y, m, d] = dayKey.split("-").map(Number);
    return new Date(Date.UTC(y, m - 1, d) + n * 86400000).toISOString().slice(0, 10);
  };

  // 1. Exact Era 0 historical snapshot (2026-11-25 through 2026-12-10)
  const expectedEra0 = {
    "2026-11-25": { pure: "RVHS-2026-P1-Q2", stats: "RVHS-2026-P2-Q7" },
    "2026-11-26": { pure: "MI-2026-P1-Q4", stats: "RVHS-2025-P2-Q8" },
    "2026-11-27": { pure: "RVHS-2026-P1-Q6", stats: "NYJC-2025-P2-Q9" },
    "2026-11-28": { pure: "CJC-2026-P2-Q2", stats: "ASRJC-2025-P2-Q9" },
    "2026-11-29": { pure: "MI-2025-P1-Q8", stats: "SAJC-2026-P2-Q7" },
    "2026-11-30": { pure: "CJC-2025-P1-Q9", stats: "EJC-2025-P2-Q10" },
    "2026-12-01": { pure: "JPJC-2025-P1-Q3", stats: "TMJC-2026-P2-Q9" },
    "2026-12-02": { pure: "EJC-2025-P2-Q2", stats: "ACJC-2025-P2-Q11" },
    "2026-12-03": { pure: "RVHS-2025-P1-Q13", stats: "RVHS-2025-P2-Q12" },
    "2026-12-04": { pure: "ASRJC-2025-P1-Q2", stats: "CJC-2026-P2-Q5" },
    "2026-12-05": { pure: "DHS-2026-P2-Q5", stats: "VJC-2026-P2-Q11" },
    "2026-12-06": { pure: "JPJC-2025-P1-Q4", stats: "EJC-2026-P2-Q9" },
    "2026-12-07": { pure: "RI-2026-P1-Q7", stats: "JPJC-2025-P2-Q7" },
    "2026-12-08": { pure: "HCI-2025-P1-Q5", stats: "EJC-2026-P2-Q8" },
    "2026-12-09": { pure: "HCI-2025-P1-Q11", stats: "CJC-2025-P2-Q6" },
    "2026-12-10": { pure: "CJC-2026-P1-Q2", stats: "TMJC-2025-P2-Q9" }
  };

  for (const [dk, exp] of Object.entries(expectedEra0)) {
    assert.equal(H2Grader.computeScheduledQuestion(dk, "pure").id, exp.pure, `Era 0 pure mismatch on ${dk}`);
    assert.equal(H2Grader.computeScheduledQuestion(dk, "stats").id, exp.stats, `Era 0 stats mismatch on ${dk}`);
  }

  // 2. Era 1 (2026-12-11 onward): no repeats and full inclusion of HCI/NJC 2026
  for (const cat of ["pure", "stats"]) {
    const catQs = H2_QUESTIONS.filter(q => q.category === cat);
    const added = catQs.filter(q => q.year === 2026 && (q.school === "HCI" || q.school === "NJC"));
    assert.ok(added.length > 0, `Expected HCI/NJC 2026 ${cat} questions`);
    for (const q of added) {
      assert.equal(H2Grader.getQuestionDailyFrom(q), "2026-12-11");
    }
    const nonAdded = catQs.filter(q => !(q.year === 2026 && (q.school === "HCI" || q.school === "NJC")));
    for (const q of nonAdded) {
      assert.equal(H2Grader.getQuestionDailyFrom(q), "2026-11-25");
    }

    const era0Seen = new Set(Object.values(expectedEra0).map(e => e[cat]));
    assert.equal(era0Seen.size, 16);

    const era1InitialLen = (nonAdded.length - 16) + added.length;
    const era1Seen = new Set();
    for (let i = 0; i < era1InitialLen; i++) {
      const dk = addDays("2026-12-11", i);
      const q = H2Grader.computeScheduledQuestion(dk, cat);
      assert.ok(!era0Seen.has(q.id), `${cat} repeated Era 0 question ${q.id} on ${dk}`);
      assert.ok(!era1Seen.has(q.id), `${cat} duplicated ${q.id} in Era 1 initial deck on ${dk}`);
      era1Seen.add(q.id);
    }
    assert.equal(era0Seen.size + era1Seen.size, catQs.length, `Expected full coverage across Era 0 + Era 1 for ${cat}`);
    for (const q of added) {
      assert.ok(era1Seen.has(q.id), `Expected new ${cat} question ${q.id} in Era 1 initial deck`);
    }

    // Next full cycle after Era 1 initial deck covers entire pool without duplicates
    const nextCycleStart = addDays("2026-12-11", era1InitialLen);
    const nextCycleSeen = new Set();
    for (let i = 0; i < catQs.length; i++) {
      const dk = addDays(nextCycleStart, i);
      const q = H2Grader.computeScheduledQuestion(dk, cat);
      assert.ok(!nextCycleSeen.has(q.id), `${cat} duplicated ${q.id} in Era 1 sub-cycle 1 on ${dk}`);
      nextCycleSeen.add(q.id);
    }
    assert.equal(nextCycleSeen.size, catQs.length);
  }

  // 3. Future Era 2 simulation (2027-10-15) freezes all days before 2027-10-15
  const synthetic2027 = [
    { id: "SYN-2027-P1-Q1", year: 2027, school: "SYN", category: "pure", parts: [{ label: "(a)", marks: 1, prompt: "p", type: "self", solution: "s" }] },
    { id: "SYN-2027-P2-Q5", year: 2027, school: "SYN", category: "stats", parts: [{ label: "(a)", marks: 1, prompt: "p", type: "self", solution: "s" }] }
  ];
  const extQuestions = [...H2_QUESTIONS, ...synthetic2027];
  const extReleases = [...ctx.window.H2_DAILY_RELEASES, { from: "2027-10-15", year: 2027 }];

  for (const cat of ["pure", "stats"]) {
    let dk = "2026-11-25";
    while (dk < "2027-10-15") {
      const before = H2Grader.computeScheduledQuestion(dk, cat).id;
      const after = H2Grader.computeScheduledQuestion(dk, cat, { questions: extQuestions, releases: extReleases }).id;
      assert.equal(after, before, `Adding Era 2 altered ${cat} on ${dk}`);
      dk = addDays(dk, 1);
    }
    const era2Day0 = H2Grader.computeScheduledQuestion("2027-10-15", cat, { questions: extQuestions, releases: extReleases });
    assert.ok(era2Day0);

    // Also verify exact cycle-exhaustion boundary (subOffset === 0) serves full pool + added
    const statsCount = H2_QUESTIONS.filter(q => q.category === "stats").length;
    const exactBoundaryDate = addDays("2026-12-11", statsCount - 16);
    const boundaryReleases = [...ctx.window.H2_DAILY_RELEASES, { from: exactBoundaryDate, year: 2027 }];
    const boundarySeen = new Set();
    for (let i = 0; i < statsCount + 1; i++) {
      const d = addDays(exactBoundaryDate, i);
      const q = H2Grader.computeScheduledQuestion(d, "stats", { questions: extQuestions, releases: boundaryReleases });
      assert.ok(!boundarySeen.has(q.id), `Duplicate ${q.id} at exact boundary cycle`);
      boundarySeen.add(q.id);
    }
    assert.equal(boundarySeen.size, statsCount + 1);
    assert.ok(boundarySeen.has("SYN-2027-P2-Q5"));
  }
});

test("gc.js squareWindow preserves 1:1 aspect ratio without clipping", () => {
  const { squareWindow } = H2GC.math;

  // Landscape (700x245) keeps Y = [-4, 4] and expands X proportionally
  const sqLand = squareWindow({ xmin: -4, xmax: 4, ymin: -4, ymax: 4 }, 700, 245, false);
  approx(sqLand.ymin, -4, 1e-12, "landscape ymin");
  approx(sqLand.ymax, 4, 1e-12, "landscape ymax");
  approx(700 / (sqLand.xmax - sqLand.xmin), 245 / (sqLand.ymax - sqLand.ymin), 1e-12, "landscape 1:1 scale");

  // Portrait (200x245) keeps X = [-4, 4] and expands Y proportionally
  const sqPort = squareWindow({ xmin: -4, xmax: 4, ymin: -4, ymax: 4 }, 200, 245, false);
  approx(sqPort.xmin, -4, 1e-12, "portrait xmin");
  approx(sqPort.xmax, 4, 1e-12, "portrait xmax");
  approx(200 / (sqPort.xmax - sqPort.xmin), 245 / (sqPort.ymax - sqPort.ymin), 1e-12, "portrait 1:1 scale");

  // Vertically-tight window expands Y so X is never clipped
  const tight = squareWindow({ xmin: -20, xmax: 20, ymin: -2, ymax: 2 }, 700, 245, false);
  approx(tight.xmin, -20, 1e-12, "tight xmin");
  approx(tight.xmax, 20, 1e-12, "tight xmax");
  assert.ok(tight.ymin <= -2 && tight.ymax >= 2, "tight Y should expand");
  approx(700 / (tight.xmax - tight.xmin), 245 / (tight.ymax - tight.ymin), 1e-12, "tight 1:1 scale");

  // Resize round-trip with preserveY = true keeps Y and center fixed
  const r1 = squareWindow({ xmin: -3, xmax: 5, ymin: -1, ymax: 3 }, 700, 245, false);
  const r2 = squareWindow(r1, 400, 245, true);
  approx(400 / (r2.xmax - r2.xmin), 245 / (r2.ymax - r2.ymin), 1e-12, "resized 1:1 scale");
  approx(r2.ymin, r1.ymin, 1e-12, "resize preserves ymin");
  approx(r2.ymax, r1.ymax, 1e-12, "resize preserves ymax");
  approx(0.5 * (r2.xmin + r2.xmax), 0.5 * (r1.xmin + r1.xmax), 1e-12, "resize preserves cx");
  const r3 = squareWindow(r2, 700, 245, true);
  approx(r3.xmin, r1.xmin, 1e-12, "round-trip xmin");
  approx(r3.xmax, r1.xmax, 1e-12, "round-trip xmax");
  approx(r3.ymin, r1.ymin, 1e-12, "round-trip ymin");
  approx(r3.ymax, r1.ymax, 1e-12, "round-trip ymax");

  // Invalid dimensions return the input window unchanged
  const orig = { xmin: -4, xmax: 4, ymin: -4, ymax: 4 };
  assert.deepEqual(squareWindow(orig, 0, 245), orig);
  assert.deepEqual(squareWindow(orig, 700, 0), orig);
});

test("gc.js sampleCurveSegments handles asymptotes, domain boundaries, discontinuities, and oscillations", () => {
  const { sampleCurveSegments, evalNumExpr } = H2GC.math;
  const safeEval = (expr) => (x) => {
    try { return evalNumExpr(expr, { x }, false); } catch (_) { return NaN; }
  };
  const W = 655, H = 245;
  const maxStepDy = (segs) => {
    let maxDy = 0;
    for (const seg of segs) {
      for (let i = 1; i < seg.length; i++) maxDy = Math.max(maxDy, Math.abs(seg[i][1] - seg[i - 1][1]));
    }
    return maxDy;
  };

  // 1. Sub-sample pan sweeps on 2 - x/sqrt(2x - 1) near vertical asymptote x = 0.5
  const asymFn = safeEval("2-(x)/(sqrt(2x-1))");
  const dx1 = (17.545 - (-7.4391)) / Math.floor(W * 1.5);
  for (let k = 0; k < 20; k++) {
    const shift = (k / 20) * dx1;
    const segs = sampleCurveSegments(asymFn, {
      xmin: -7.4391 + shift,
      xmax: 17.545 + shift,
      ymin: -7.5027,
      ymax: 1.8419
    }, W, H);
    assert.equal(segs.length, 1, `Expected 1 segment at shift ${k}`);
    const ys = segs[0].map(p => p[1]);
    assert.ok(Math.max(...ys) >= H, `Expected asymptote tail to reach bottom edge at shift ${k}`);
  }

  // When Ymax < 0 (entirely below turning point), asymptote branch spans bottom to top cleanly
  const dx2 = (11.305 - (-1.1984)) / Math.floor(W * 1.5);
  for (let k = 0; k < 20; k++) {
    const shift = (k / 20) * dx2;
    const segs = sampleCurveSegments(asymFn, {
      xmin: -1.1984 + shift,
      xmax: 11.305 + shift,
      ymin: -5.1685,
      ymax: -0.49245
    }, W, H);
    assert.ok(segs.length >= 1, `Expected segment(s) below turning point at shift ${k}`);
    const ys = segs.flat().map(p => p[1]);
    assert.ok(Math.max(...ys) >= H, `Expected bottom exit at shift ${k}`);
    assert.ok(Math.min(...ys) <= 0, `Expected top exit at shift ${k}`);
  }

  // 2. ln(x) low viewport spans bottom to top
  const lnSegs = sampleCurveSegments(safeEval("ln(x)"), { xmin: -2, xmax: 5, ymin: -10, ymax: -2 }, W, H);
  assert.equal(lnSegs.length, 1);
  const lnYs = lnSegs[0].map(p => p[1]);
  assert.ok(Math.max(...lnYs) >= H && Math.min(...lnYs) <= 0, "Expected ln(x) to span bottom to top");

  // 3. Finite domain boundaries
  const semi = sampleCurveSegments(safeEval("sqrt(1-x^2)"), { xmin: -2, xmax: 2, ymin: -2, ymax: 2 }, W, H);
  assert.equal(semi.length, 1);
  approx(semi[0][0][0], (1 / 4) * W, 1e-3, "semicircle left x");
  approx(semi[0][0][1], H / 2, 1e-2, "semicircle left y");
  approx(semi[0][semi[0].length - 1][0], (3 / 4) * W, 1e-3, "semicircle right x");
  approx(semi[0][semi[0].length - 1][1], H / 2, 1e-2, "semicircle right y");

  const rad = sampleCurveSegments(safeEval("3x*sqrt(1-2x)"), { xmin: -0.1, xmax: 0.85, ymin: -1, ymax: 1 }, W, H);
  assert.equal(rad.length, 1);
  approx(rad[0][rad[0].length - 1][0], ((0.5 - (-0.1)) / 0.95) * W, 1e-3, "3x*sqrt(1-2x) right endpoint x");
  approx(rad[0][rad[0].length - 1][1], H / 2, 1e-2, "3x*sqrt(1-2x) right endpoint y");

  // 4. Two-sided asymptotes: separate branches with no false vertical connector
  const invHit = sampleCurveSegments(safeEval("1/x"), { xmin: -4, xmax: 4, ymin: -4, ymax: 4 }, W, H);
  assert.equal(invHit.length, 2);
  assert.ok(maxStepDy(invHit) <= 20, `1/x hit 0 maxStepDy=${maxStepDy(invHit)}`);

  const invStraddle = sampleCurveSegments(safeEval("1/x"), { xmin: -4.01, xmax: 3.99, ymin: -4, ymax: 4 }, W, H);
  assert.equal(invStraddle.length, 2);
  assert.ok(maxStepDy(invStraddle) <= 20, `1/x straddle 0 maxStepDy=${maxStepDy(invStraddle)}`);

  const invSq = sampleCurveSegments(safeEval("1/(x^2)"), { xmin: -4.01, xmax: 3.99, ymin: -4, ymax: 4 }, W, H);
  assert.equal(invSq.length, 2);
  assert.ok(maxStepDy(invSq) <= 20, `1/x^2 maxStepDy=${maxStepDy(invSq)}`);

  const tanSegs = sampleCurveSegments(safeEval("tan(x)"), { xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, W, H);
  assert.ok(tanSegs.length >= 4, `Expected >= 4 tan(x) branches, got ${tanSegs.length}`);
  assert.ok(maxStepDy(tanSegs) <= 20, `tan(x) maxStepDy=${maxStepDy(tanSegs)}`);

  // 5. Jump discontinuity x / |x|
  const sgnSegs = sampleCurveSegments(safeEval("x/abs(x)"), { xmin: -4.01, xmax: 3.99, ymin: -4, ymax: 4 }, W, H);
  assert.equal(sgnSegs.length, 2);
  assert.ok(maxStepDy(sgnSegs) <= 20, `x/|x| maxStepDy=${maxStepDy(sgnSegs)}`);

  // 6. High-frequency oscillation stays bounded by eval budget
  let oscCalls = 0;
  const oscFn = (x) => { oscCalls++; return Math.sin(1000 * x); };
  const oscSegs = sampleCurveSegments(oscFn, { xmin: -4, xmax: 4, ymin: -4, ymax: 4 }, W, H);
  assert.ok(oscSegs.length >= 1, "Expected segments for high-frequency oscillation");
  assert.ok(oscCalls <= 4500, `Expected bounded eval calls <= 4500, got ${oscCalls}`);
});

test("gc.js findIntersections snaps domain-boundary endpoints without hiding small non-zero hits", () => {
  const { findIntersections, evalNumExpr } = H2GC.math;
  const safeEval = (expr) => (x) => {
    try { return evalNumExpr(expr, { x }, false); } catch (_) { return NaN; }
  };

  // 1. Unit circle halves on exact screenshot window -> exact (-1, 0) and (1, 0)
  const circleHits = findIntersections(safeEval("sqrt(1-x^2)"), safeEval("-sqrt(1-x^2)"), -2.6071, 3.86);
  assert.equal(circleHits.length, 2);
  assert.deepEqual(JSON.parse(JSON.stringify(circleHits)), [{ x: -1, y: 0 }, { x: 1, y: 0 }]);

  // 2. Asymmetric irrational boundary roots at +-sqrt(2) -> exact y = 0
  const asymHits = findIntersections(safeEval("2*sqrt(2-x^2)"), safeEval("-sqrt(2-x^2)"), -3, 3);
  assert.equal(asymHits.length, 2);
  approx(asymHits[0].x, -Math.SQRT2, 1e-12, "asymmetric left x");
  assert.equal(asymHits[0].y, 0);
  approx(asymHits[1].x, Math.SQRT2, 1e-12, "asymmetric right x");
  assert.equal(asymHits[1].y, 0);

  // 3. Irrational boundary intersection with y = 0 -> exact y = 0
  const axisHits = findIntersections(safeEval("sqrt(2-x^2)"), () => 0, -3, 3);
  assert.equal(axisHits.length, 2);
  approx(axisHits[0].x, -Math.SQRT2, 1e-12, "axis left x");
  assert.equal(axisHits[0].y, 0);
  approx(axisHits[1].x, Math.SQRT2, 1e-12, "axis right x");
  assert.equal(axisHits[1].y, 0);

  // 4. Genuine small non-zero intersection y = 1e-6 is preserved
  const tinyHits = findIntersections(safeEval("1e-6 * x"), safeEval("1e-6"), 0, 2);
  assert.equal(tinyHits.length, 1);
  assert.equal(tinyHits[0].x, 1);
  approx(tinyHits[0].y, 1e-6, 1e-15, "tiny non-zero y preserved");
});

test("sanitizeBackupState and mergeSyncState preserve and merge bookmarks", () => {
  assert.equal(H2Grader.sanitizeBackupState({ days: {}, bookmarks: [] }), null);

  const sanitized = H2Grader.sanitizeBackupState({
    days: {},
    bookmarks: {
      "HCI-2026-P2-Q4": {
        savedAt: 1797169400000,
        dayKey: null,
        parts: { 0: { status: "ok", attempts: 2, userInputs: ["x"] }, bad: "skip" }
      },
      "RI-2026-P1-Q1": {
        savedAt: "invalid",
        dayKey: "2026-12-13",
        parts: { 0: { status: "ok" } }
      },
      INVALID_ENTRY: "not-an-object"
    }
  });
  assert.deepEqual(Object.keys(sanitized.bookmarks), ["HCI-2026-P2-Q4", "RI-2026-P1-Q1"]);
  assert.equal(sanitized.bookmarks["HCI-2026-P2-Q4"].savedAt, 1797169400000);
  assert.equal(sanitized.bookmarks["HCI-2026-P2-Q4"].dayKey, null);
  assert.deepEqual(JSON.parse(JSON.stringify(sanitized.bookmarks["HCI-2026-P2-Q4"].parts)), {
    0: { status: "ok", attempts: 2, userInputs: ["x"] }
  });
  assert.equal(sanitized.bookmarks["RI-2026-P1-Q1"].savedAt, 0);
  assert.equal(sanitized.bookmarks["RI-2026-P1-Q1"].dayKey, "2026-12-13");
  assert.deepEqual(JSON.parse(JSON.stringify(sanitized.bookmarks["RI-2026-P1-Q1"].parts)), {});

  const merged = JSON.parse(JSON.stringify(H2Grader.mergeSyncState(
    {
      days: {},
      bookmarks: {
        Q_LOCAL: { savedAt: 100, dayKey: null, parts: { 0: { status: "ok", attempts: 1 } } },
        Q_SHARED: {
          savedAt: 200,
          dayKey: null,
          parts: {
            0: { status: "ok", attempts: 1 },
            1: { status: "open", attempts: 1, userInputs: ["2x"] }
          }
        }
      }
    },
    {
      days: {},
      bookmarks: {
        Q_REMOTE: { savedAt: 300, dayKey: "2026-12-13", parts: {} },
        Q_SHARED: {
          savedAt: 500,
          dayKey: null,
          parts: {
            0: { status: "open", attempts: 0 },
            1: { status: "ok", attempts: 2 },
            2: { status: "bad", attempts: 5, revealed: true }
          }
        }
      }
    }
  )));

  assert.deepEqual(Object.keys(merged.bookmarks).sort(), ["Q_LOCAL", "Q_REMOTE", "Q_SHARED"]);
  assert.equal(merged.bookmarks.Q_REMOTE.dayKey, "2026-12-13");
  assert.equal(merged.bookmarks.Q_SHARED.savedAt, 500);
  assert.equal(merged.bookmarks.Q_SHARED.parts[0].status, "ok");
  assert.equal(merged.bookmarks.Q_SHARED.parts[1].status, "ok");
  assert.equal(merged.bookmarks.Q_SHARED.parts[2].status, "bad");
});

// Exercise the real private handlers in a fresh browser sandbox without shipping test hooks.
function browserSession(storage) {
  const tab = createSandbox();
  if (storage) tab.localStorage = storage;
  const handlers = {};
  tab.addEventListener = (type, fn) => { handlers[type] = fn; };
  tab.TextEncoder = TextEncoder;
  tab.location = { protocol: "https:", hostname: "www.h2mathle.com" };
  tab.H2_QUESTIONS = H2_QUESTIONS;
  tab.H2_BANK_FILES = H2_BANK_FILES;
  tab.registerQuestions = () => {};
  const source = fs.readFileSync(path.join(ROOT, "app.js"), "utf8");
  vm.runInContext(source.replace("  window.H2Grader = {", `
    window.session = {
      buildGeminiHandoffPrompt, pinnedPartsByQuestion,
      saveState, loadBankScripts, getDailyQuestion, syncPush, hasMeaningfulLocalState, sheetTarget,
      get state() { return state; },
      rollover(render) {
        displayedDay = "2000-01-01";
        syncBanksReady = true;
        renderCurrent = render;
        refreshStudyDay();
        refreshStudyDay();
      }
    };
    window.H2Grader = {`), tab);
  tab.handlers = handlers;
  return tab;
}

test("Ask limits prompts to pins and keeps answers out of hints and concepts", () => {
  const { buildGeminiHandoffPrompt, pinnedPartsByQuestion } = browserSession().session;
  const q = { id: "example", school: "Test", paper: "P1", qNum: "Q1", topics: ["Vectors"],
    parts: ["A", "B"].map(label => ({ label, marks: 2, prompt: "Task " + label, solution: "Solution " + label })) };
  const record = { questionId: q.id, parts: [{ userInputs: ["123"] }, { userInputs: ["456"] }] };
  const prompt = mode => buildGeminiHandoffPrompt(q, "my reasoning", mode, record);
  assert.match(prompt("explain"), /Solution A[\s\S]*Solution B/);
  pinnedPartsByQuestion[q.id] = new Set([1]);
  for (const mode of ["hint", "concept", "check", "explain"]) {
    const text = prompt(mode);
    assert.match(text, /Task B[\s\S]*my reasoning/);
    assert.doesNotMatch(text, /Task A|Solution A|123/);
    assert.equal(text.includes("Solution B"), mode === "check" || mode === "explain");
    assert.equal(text.includes("456"), mode === "check");
  }
});

test("tool sheets settle at the nearest height and follow a flick", () => {
  const { sheetTarget } = browserSession().session;
  assert.equal(sheetTarget(0.12, 0), 0);
  assert.equal(sheetTarget(0.35, 0), 0.4);
  assert.equal(sheetTarget(0.72, 0), 1);
  assert.equal(sheetTarget(0.08, 0.7), 0.4);
  assert.equal(sheetTarget(0.45, 0.7), 1);
  assert.equal(sheetTarget(0.12, 1.5), 1);
  assert.equal(sheetTarget(0.32, -0.7), 0);
});

test("failed bank download stops startup and an unavailable paper keeps its saved attempt", async () => {
  const tab = browserSession();
  tab.document.body.appendChild = script => script.onerror();
  await assert.rejects(tab.session.loadBankScripts(), /banks/);
  const day = "2026-12-17";
  const rec = { questionId: "missing-paper", parts: { 0: { status: "ok" } } };
  tab.session.state.days[day] = { pure: rec };
  assert.equal(tab.session.getDailyQuestion(day, "pure"), null);
  assert.equal(tab.session.state.days[day].pure, rec);
});

test("exact answers reject wrapped approximations and accept equivalent exact forms", () => {
  const part = { mode: "number", answer: "ln(2)/4", exactRequired: true };
  for (const raw of ["(0.173286795)", "0.173286795+0", "((0.17328679513998632))"]) {
    assert.equal(H2Grader.gradeSingleInput(part, raw).ok, false, raw);
  }
  assert.equal(H2Grader.gradeSingleInput(part, "ln(4)/8").ok, true);
  assert.equal(H2Grader.gradeSingleInput({ ...part, answer: "1/2" }, "(0.5)").ok, true);
});

test("failed restore keeps the active state and offers a backup", () => {
  const tab = browserSession();
  const original = tab.session.state;
  const banner = { hidden: true, querySelector: () => banner };
  tab.document.getElementById = id => id === "storage-warning" ? banner : null;
  tab.localStorage.setItem = () => { throw new Error("quota"); };
  assert.equal(tab.session.saveState(true, { days: {} }), false);
  assert.equal(tab.session.state, original);
  assert.equal(banner.hidden, false);
  assert.equal(typeof banner.onclick, "function");
});

test("other tabs pick up progress and cannot save stale copies", () => {
  const first = browserSession();
  const second = browserSession(first.localStorage);
  const stale = browserSession(first.localStorage);
  first.session.state.practiceSolved.Q1 = { solvedAt: "2026-12-10" };
  first.session.saveState();
  const key = "h2_daily_math_v1";
  second.handlers.storage({ key, newValue: first.localStorage.getItem(key) });
  second.session.state.practiceSolved.Q2 = { solvedAt: "2026-12-11" };
  assert.equal(second.session.saveState(), true);
  assert.equal(stale.session.saveState(), false);
  assert.deepEqual(Object.keys(JSON.parse(first.localStorage.getItem(key)).practiceSolved), ["Q1", "Q2"]);
});

test("a bookmark alone counts as progress and edits during upload trigger a second upload", async () => {
  const tab = browserSession();
  tab.session.state.bookmarks.Q1 = { savedAt: 123, parts: {} };
  assert.equal(tab.session.hasMeaningfulLocalState(tab.session.state), true);
  tab.localStorage.setItem("h2_owner_sync_v1", JSON.stringify({ token: "test", dirty: true }));
  const requests = [];
  tab.fetch = async (_, { body }) => {
    requests.push(JSON.parse(body));
    if (requests.length === 1) {
      tab.session.state.bookmarks.Q2 = { savedAt: 456, parts: {} };
      tab.session.saveState();
    }
    return { ok: true, json: async () => ({ version: requests.length }) };
  };
  await tab.session.syncPush();
  assert.deepEqual(requests.map(r => r.baseVersion), [0, 1]);
  assert.ok(requests[1].state.bookmarks.Q2);
  assert.equal(tab.H2Sync.status().dirty, false);
});

test("an open daily tab renders once when the study day changes", () => {
  const tab = browserSession();
  tab.document.getElementById = () => ({});
  let renders = 0;
  tab.session.rollover(() => { renders++; });
  assert.equal(renders, 1);
});

test("offline merges respect note deletions, unflags and later edits in either order", () => {
  const changed = { days: {}, notes: { Q: {
    deletedEntries: { e: 2000 }, flagEdits: { a: 2000 }, entries: [], flaggedParts: []
  } } };
  const other = { days: {}, notes: { Q: {
    entries: [{ id: "e", text: "draft", updatedAt: new Date(1000).toISOString() }],
    flaggedParts: ["a", "b"]
  } } };
  for (const pair of [[changed, other], [other, changed]]) {
    const note = H2Grader.mergeSyncState(...pair).notes.Q;
    assert.equal(note.entries.some(e => e.text === "draft"), false);
    assert.equal(note.flaggedParts.join(), "b");
  }
  other.notes.Q.entries[0].updatedAt = new Date(3000).toISOString();
  other.notes.Q.flagEdits = { a: 3000 };
  const newer = H2Grader.mergeSyncState(changed, other).notes.Q;
  assert.equal(newer.entries[0].text, "draft");
  assert.ok(newer.flaggedParts.includes("a"));
});

test("service worker removes only outdated H2 Mathle caches", async () => {
  const handlers = {};
  const deleted = [];
  const sw = {
    importScripts() {},
    self: { addEventListener(type, fn) { handlers[type] = fn; }, clients: { claim() {} } },
    caches: {
      keys: async () => ["another-app", "h2-daily-math-v1", sw.current],
      delete: async name => deleted.push(name)
    }
  };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "sw.js"), "utf8") + "\nthis.current = CACHE_NAME;", sw);
  let done;
  handlers.activate({ waitUntil(promise) { done = promise; } });
  await done;
  assert.deepEqual(deleted, ["h2-daily-math-v1"]);
});

test("cloud downloads use the same save guard and never echo a clean download", async () => {
  const tab = browserSession();
  tab.document.getElementById = id => ["today-progress", "streak-count"].includes(id) ? {} : null;
  tab.localStorage.setItem("h2_owner_sync_v1", JSON.stringify({ token: "test", version: 1 }));
  const methods = [];
  tab.fetch = async (_, request) => {
    methods.push(request.method);
    return { ok: true, json: async () => ({
      version: 2, state: { days: {}, bookmarks: { Q1: { savedAt: 123 } } }
    }) };
  };
  const setItem = tab.localStorage.setItem;
  tab.localStorage.setItem = () => { throw new Error("quota"); };
  await tab.H2Sync.syncNow();
  assert.equal(tab.H2Sync.status().version, 1);
  assert.equal(tab.session.state.bookmarks.Q1, undefined);
  tab.localStorage.setItem = setItem;
  const reopened = browserSession(tab.localStorage);
  reopened.fetch = tab.fetch;
  reopened.document.getElementById = tab.document.getElementById;
  await reopened.H2Sync.syncNow();
  assert.equal(reopened.H2Sync.status().version, 2);
  assert.equal(reopened.H2Sync.status().dirty, false);
  assert.equal(JSON.parse(tab.localStorage.getItem("h2_daily_math_v1")).bookmarks.Q1.savedAt, 123);
  assert.deepEqual(methods, ["GET", "GET"]);
});

test("a change during a cloud download survives and is sent with the merged state", async () => {
  const tab = browserSession();
  tab.document.getElementById = id => ["today-progress", "streak-count"].includes(id) ? {} : null;
  tab.localStorage.setItem("h2_owner_sync_v1", JSON.stringify({ token: "test", version: 1 }));
  let upload;
  tab.fetch = async (_, request) => {
    if (request.method === "GET") {
      tab.session.state.bookmarks.local = { savedAt: 123, parts: {} };
      tab.session.saveState();
      return { ok: true, json: async () => ({
        version: 2, state: { days: {}, bookmarks: { remote: { savedAt: 456, parts: {} } } }
      }) };
    }
    upload = JSON.parse(request.body);
    return { ok: true, json: async () => ({ version: 3 }) };
  };
  await tab.H2Sync.syncNow();
  assert.equal(upload.baseVersion, 2);
  assert.deepEqual(Object.keys(upload.state.bookmarks).sort(), ["local", "remote"]);
  assert.equal(tab.H2Sync.status().dirty, false);
});

test("incremental sync batches large uploads and only sends changed records and deletions", async () => {
  const tab = browserSession();
  tab.localStorage.setItem("h2_owner_sync_v1", JSON.stringify({ token: "test", dirty: true }));
  const uploads = [];
  tab.fetch = async (url, request) => {
    const result = request.method === "GET" ? { version: 0, changes: [] } : { version: uploads.push(JSON.parse(request.body)) };
    return { ok: true, json: async () => result };
  };
  for (let i = 0; i < 600; i++) tab.session.state.notes["Q" + i] = { text: "x".repeat(1000) };
  await tab.H2Sync.syncNow();
  assert.equal(uploads.length, 2);
  assert.equal(uploads.flatMap(u => u.changes).length, 600);
  delete tab.session.state.notes.Q1;
  tab.session.state.practiceSolved.Q2 = { solvedAt: "2026-12-18" };
  tab.session.saveState();
  await tab.session.syncPush();
  assert.deepEqual(uploads[2], { baseVersion: 2, changes: [
    ["notes", "Q1", null], ["practiceSolved", "Q2", { solvedAt: "2026-12-18" }]
  ] });
});

test("a concurrent cloud deletion survives an unrelated offline edit and retry", async () => {
  const tab = browserSession();
  tab.localStorage.setItem("h2_owner_sync_v1", JSON.stringify({ token: "test" }));
  tab.document.getElementById = id => ["today-progress", "streak-count"].includes(id) ? {} : null;
  const sent = [];
  tab.fetch = async (url, request) => {
    if (request.method === "GET") {
      const first = url.endsWith("?since=0");
      return { ok: true, json: async () => ({
        version: first ? 1 : 2,
        changes: [["bookmarks", "Q1", first ? { savedAt: 123, parts: {} } : null]]
      }) };
    }
    sent.push(JSON.parse(request.body));
    if (sent.length === 1) return { status: 409, json: async () => ({ version: 2, changes: [["bookmarks", "Q1", null]] }) };
    return { ok: true, json: async () => ({ version: 3 }) };
  };
  await tab.H2Sync.syncNow();
  assert.ok(tab.session.state.bookmarks.Q1);
  tab.session.state.practiceSolved.Q2 = { solvedAt: "2026-12-18" };
  tab.session.saveState();
  await tab.session.syncPush();
  assert.equal(tab.session.state.bookmarks.Q1, undefined);
  assert.deepEqual(sent.map(body => body.baseVersion), [1, 2]);
  assert.deepEqual(sent[1].changes, [["practiceSolved", "Q2", { solvedAt: "2026-12-18" }]]);
  assert.equal(tab.H2Sync.status().version, 3);
});
