(() => {
  "use strict";

  const L = (typeof window !== "undefined" ? window : globalThis).H2Labs;
  const {
    TAU, renderTexString, renderMathMarkup, evalMathInput,
    compileVarExpr, exprToTex,
    fmtClean, fitCanvas, drawArrowHead, drawLabelPill
  } = L;

  function findNumericHits(fn, dir, cut, c, xMin = -6, xMax = 6) {
    const hits = [];
    const N = 240;
    const inDom = (x) => dir === "all" || (dir === "ge" ? x >= cut : x <= cut);
    let prevX = NaN, prevD = NaN;
    for (let i = 0; i <= N; i++) {
      const x = xMin + ((xMax - xMin) * i) / N;
      if (!inDom(x)) { prevX = NaN; prevD = NaN; continue; }
      const y = fn(x);
      if (!Number.isFinite(y)) { prevX = NaN; prevD = NaN; continue; }
      const d = y - c;
      if (Math.abs(d) < 1e-4) {
        if (!hits.length || Math.abs(hits[hits.length - 1] - x) > 0.08) hits.push(x);
      } else if (Number.isFinite(prevD) && prevD * d < 0 && Math.abs(prevD - d) < 8) {
        let lo = prevX, hi = x, dLo = prevD;
        for (let k = 0; k < 20; k++) {
          const mid = 0.5 * (lo + hi);
          const ym = fn(mid);
          if (!Number.isFinite(ym)) break;
          const dm = ym - c;
          if (dLo * dm <= 0) hi = mid;
          else { lo = mid; dLo = dm; }
        }
        hits.push(0.5 * (lo + hi));
      }
      prevX = x; prevD = d;
    }
    return hits;
  }

  function checkNumericOneToOne(fn, dir, cut, xMin = -6, xMax = 6) {
    const N = 160;
    const inDom = (x) => dir === "all" || (dir === "ge" ? x >= cut : x <= cut);
    let trend = 0;
    let prevY = NaN;
    for (let i = 0; i <= N; i++) {
      const x = xMin + ((xMax - xMin) * i) / N;
      if (!inDom(x)) { prevY = NaN; continue; }
      const y = fn(x);
      if (!Number.isFinite(y)) { prevY = NaN; continue; }
      if (Number.isFinite(prevY)) {
        const dy = y - prevY;
        if (Math.abs(dy) > 1e-4 && Math.abs(dy) < 6) {
          const s = dy > 0 ? 1 : -1;
          if (trend === 0) trend = s;
          else if (trend !== s) return false;
        }
      }
      prevY = y;
    }
    return true;
  }

  function evalCustomCompositeModel(gExpr, a, b, fExpr) {
    const cg = compileVarExpr(gExpr, "x");
    if (!cg.ok) return { valid: false, error: `g(x): ${cg.error}` };
    const cf = compileVarExpr(fExpr, "x");
    if (!cf.ok) return { valid: false, error: `f(x): ${cf.error}` };

    let rMin = Infinity, rMax = -Infinity;
    const N = 120;
    for (let i = 0; i <= N; i++) {
      const x = a + ((b - a) * i) / N;
      const y = cg.fn(x);
      if (!Number.isFinite(y)) return { valid: false, error: `g(x) undefined near x = ${fmtClean(x, 2)}` };
      rMin = Math.min(rMin, y);
      rMax = Math.max(rMax, y);
    }

    let exists = true;
    let fgMin = Infinity, fgMax = -Infinity;
    for (let i = 0; i <= 100; i++) {
      const u = rMin + ((rMax - rMin) * i) / 100;
      const z = cf.fn(u);
      if (!Number.isFinite(z)) { exists = false; break; }
      fgMin = Math.min(fgMin, z);
      fgMax = Math.max(fgMax, z);
    }
    return {
      valid: true,
      gFn: cg.fn,
      fFn: cf.fn,
      gTex: exprToTex(cg.expr),
      fTex: exprToTex(cf.expr),
      rMin, rMax, exists,
      rfgStr: exists ? `[${fgMin.toFixed(2)}, ${fgMax.toFixed(2)}]` : "Undefined"
    };
  }

  function evalInvFunc(kind, h, k, x) {
    if (kind === "quad") return (x - h) * (x - h) + k;
    if (kind === "rat") return Math.abs(x - h) < 1e-4 ? NaN : 4 / ((x - h) * (x - h));
    return Math.abs(x - h) + k;
  }

  function inRestrictedDomain(dir, cut, h, kind, x) {
    if (kind === "rat" && Math.abs(x - h) < 1e-3) return false;
    if (dir === "all") return true;
    if (dir === "ge") return kind === "rat" && Math.abs(cut - h) < 1e-6 ? x > cut : x >= cut;
    return kind === "rat" && Math.abs(cut - h) < 1e-6 ? x < cut : x <= cut;
  }

  function isOneToOne(kind, h, dir, cut) {
    if (dir === "all") return false;
    if (dir === "ge") return cut >= h - 1e-6;
    return cut <= h + 1e-6;
  }

  function countHorizontalIntersections(kind, h, k, dir, cut, c) {
    const pts = [];
    if (kind === "quad") {
      const diff = c - k;
      if (diff >= 0) {
        const s = Math.sqrt(diff);
        const candidates = diff < 1e-9 ? [h] : [h - s, h + s];
        for (const x of candidates) if (inRestrictedDomain(dir, cut, h, kind, x)) pts.push(x);
      }
    } else if (kind === "rat") {
      if (c > 0) {
        const s = Math.sqrt(4 / c);
        for (const x of [h - s, h + s]) if (inRestrictedDomain(dir, cut, h, kind, x)) pts.push(x);
      }
    } else {
      const diff = c - k;
      if (diff >= 0) {
        const candidates = diff < 1e-9 ? [h] : [h - diff, h + diff];
        for (const x of candidates) if (inRestrictedDomain(dir, cut, h, kind, x)) pts.push(x);
      }
    }
    return pts;
  }

  function evalCompositeModel(gKind, a, b, c, fKind, p) {
    const gFn = (x) => {
      if (gKind === "quad") return x * x + c;
      if (gKind === "exp") return Math.exp(0.4 * x) + c;
      return 1.5 * x + c;
    };
    let rMin, rMax;
    if (gKind === "quad") {
      rMin = a <= 0 && b >= 0 ? c : Math.min(gFn(a), gFn(b));
      rMax = Math.max(gFn(a), gFn(b));
    } else {
      rMin = Math.min(gFn(a), gFn(b));
      rMax = Math.max(gFn(a), gFn(b));
    }

    let exists = false;
    let fFn, dfTex, rfgStr;
    if (fKind === "ln") {
      exists = rMin > p + 1e-6;
      fFn = (u) => (u > p ? Math.log(u - p) : NaN);
      dfTex = `(${fmtClean(p, 1)}, \\infty)`;
      rfgStr = exists ? `[${Math.log(rMin - p).toFixed(2)}, ${Math.log(rMax - p).toFixed(2)}]` : "Undefined";
    } else if (fKind === "sqrt") {
      exists = rMin >= p - 1e-6;
      fFn = (u) => (u >= p ? Math.sqrt(u - p) : NaN);
      dfTex = `[${fmtClean(p, 1)}, \\infty)`;
      rfgStr = exists ? `[${Math.sqrt(Math.max(0, rMin - p)).toFixed(2)}, ${Math.sqrt(Math.max(0, rMax - p)).toFixed(2)}]` : "Undefined";
    } else {
      exists = p < rMin - 1e-6 || p > rMax + 1e-6;
      fFn = (u) => (Math.abs(u - p) < 1e-4 ? NaN : 1 / (u - p));
      dfTex = `\\mathbb{R} \\setminus \\{${fmtClean(p, 1)}\\}`;
      if (exists) {
        const v1 = 1 / (rMin - p), v2 = 1 / (rMax - p);
        rfgStr = `[${Math.min(v1, v2).toFixed(2)}, ${Math.max(v1, v2).toFixed(2)}]`;
      } else {
        rfgStr = "Undefined";
      }
    }
    return { gFn, fFn, rMin, rMax, exists, dfTex, rfgStr };
  }

  function mount(container) {
    container.innerHTML = `
      <div class="card controls-band">
        <div class="controls-top">
          <div class="segmented" role="tablist" aria-label="Functions modes">
            <button type="button" class="seg-btn active" data-fn-mode="inverse"><span>1. One-to-one test and f<sup>&minus;1</sup></span></button>
            <button type="button" class="seg-btn" data-fn-mode="composite"><span>2. Composite fg existence (R<sub>g</sub> &sube; D<sub>f</sub>)</span></button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label class="toggle-check">
              <input type="checkbox" id="fn-custom-toggle" />
              <span>Custom equations</span>
            </label>
            <button type="button" class="btn" id="fn-randomize">Randomize</button>
            <button type="button" class="btn sm" id="fn-reset">Reset</button>
          </div>
        </div>
        <div class="param-strip" id="fn-param-strip"></div>
      </div>

      <div class="stage-vec">
        <section class="card">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title" id="fn-canvas-title">Domain restriction and inverse</h2>
              <span class="badge accent" id="fn-badge-mode">Horizontal line test</span>
            </div>
            <div class="panel-controls" id="fn-header-controls"></div>
          </div>
          <div class="canvas-stage tall">
            <canvas id="fn-canvas"></canvas>
            <div class="canvas-chip chip-tr" id="fn-hover-chip">Move pointer vertically to test y = c</div>
          </div>
          <div class="legend-bar" id="fn-legend"></div>
        </section>

        <section class="card vec-math-panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title">Live working</h2>
            </div>
            <span class="badge" id="fn-status-badge">Check</span>
          </div>
          <div class="vec-math-body">
            <div class="explore-box" id="fn-metrics-box"></div>
            <div class="katex-box compact" id="fn-katex-main"></div>
            <div class="katex-box compact" id="fn-katex-detail"></div>
            <div class="insight-callout" id="fn-insight"></div>
          </div>
        </section>
      </div>

      <section class="card prelim-card">
        <div class="prelim-top">
          <div class="prelim-title-wrap">
            <span class="prelim-tag">Prelim example</span>
            <h2 style="margin:0;font-size:1.05rem;">CJC 2025 Paper 2 Q2</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="prelim-meta">Functions: domain restriction and inverse</span>
            <button type="button" class="btn primary sm" id="cjc-fn-load">Load into visualizer</button>
          </div>
        </div>
        <p class="prelim-stem" id="cjc-fn-stem"></p>
        <div class="prelim-parts">
          <div class="prelim-part">
            <div class="prelim-prompt" id="cjc-fn-prompt"></div>
            <div class="check-row">
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">Largest k =</span>
              <input type="text" class="ans-input" style="min-width:80px;width:80px;" id="cjc-fn-k" placeholder="e.g. 4" />
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;"><span>f<sup>&minus;1</sup>(1) =</span></span>
              <input type="text" class="ans-input" style="min-width:80px;width:80px;" id="cjc-fn-inv" placeholder="e.g. 2" />
              <button type="button" class="btn primary sm" id="cjc-fn-check">Check</button>
              <span id="cjc-fn-fb"></span>
            </div>
          </div>
        </div>
        <div>
          <button type="button" class="btn sm" id="cjc-fn-toggle-sol">Show worked solution</button>
        </div>
        <div class="solution-box" id="cjc-fn-solution" hidden></div>
      </section>
    `;

    const state = {
      mode: "inverse",
      customMode: false,
      customInvExpr: "(x - 1.5)^2 - 1",
      customCompG: "x^2 + 0.5",
      customCompF: "ln(x - 1)",
      inverse: {
        kind: "quad", // "quad" | "rat" | "abs"
        h: 1.5,
        k: -1.0,
        dir: "ge",    // "all" | "ge" | "le"
        cut: 1.5,
        cLine: 1.5,
        showInverse: true
      },
      composite: {
        gKind: "quad", // "quad" | "exp" | "lin"
        a: -1.0,
        b: 2.0,
        c: 0.5,
        fKind: "ln",   // "ln" | "sqrt" | "recip"
        p: 1.0
      }
    };

    const el = {
      modeBtns: [...container.querySelectorAll("[data-fn-mode]")],
      customToggle: container.querySelector("#fn-custom-toggle"),
      randomize: container.querySelector("#fn-randomize"),
      reset: container.querySelector("#fn-reset"),
      paramStrip: container.querySelector("#fn-param-strip"),
      canvasTitle: container.querySelector("#fn-canvas-title"),
      badgeMode: container.querySelector("#fn-badge-mode"),
      headerControls: container.querySelector("#fn-header-controls"),
      canvas: container.querySelector("#fn-canvas"),
      hoverChip: container.querySelector("#fn-hover-chip"),
      legend: container.querySelector("#fn-legend"),
      statusBadge: container.querySelector("#fn-status-badge"),
      metricsBox: container.querySelector("#fn-metrics-box"),
      katexMain: container.querySelector("#fn-katex-main"),
      katexDetail: container.querySelector("#fn-katex-detail"),
      insight: container.querySelector("#fn-insight"),
      cjcStem: container.querySelector("#cjc-fn-stem"),
      cjcPrompt: container.querySelector("#cjc-fn-prompt"),
      cjcLoad: container.querySelector("#cjc-fn-load"),
      cjcK: container.querySelector("#cjc-fn-k"),
      cjcInv: container.querySelector("#cjc-fn-inv"),
      cjcCheck: container.querySelector("#cjc-fn-check"),
      cjcFb: container.querySelector("#cjc-fn-fb"),
      cjcToggleSol: container.querySelector("#cjc-fn-toggle-sol"),
      cjcSol: container.querySelector("#cjc-fn-solution")
    };

    function getInverseFrame(w, h) {
      const range = state.inverse.kind === "rat" ? 7 : 6;
      const pad = 28;
      const scale = Math.min(w - pad * 2, h - pad * 2) / (2 * range);
      const cx = w * 0.5, cy = h * 0.5;
      return {
        rangeX: (w * 0.5 - 10) / scale,
        rangeY: (h * 0.5 - 10) / scale,
        scale, cx, cy,
        toX: (x) => cx + x * scale,
        toY: (y) => cy - y * scale,
        toWorldY: (py) => (cy - py) / scale
      };
    }

    function drawInverse(ctx, w, h) {
      const st = state.inverse;
      const T = getInverseFrame(w, h);

      // Grid & axes
      ctx.save();
      ctx.strokeStyle = "rgba(30, 58, 95, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = -Math.floor(T.rangeX); gx <= Math.floor(T.rangeX); gx++) {
        ctx.beginPath(); ctx.moveTo(T.toX(gx), 8); ctx.lineTo(T.toX(gx), h - 8); ctx.stroke();
      }
      for (let gy = -Math.floor(T.rangeY); gy <= Math.floor(T.rangeY); gy++) {
        ctx.beginPath(); ctx.moveTo(8, T.toY(gy)); ctx.lineTo(w - 8, T.toY(gy)); ctx.stroke();
      }
      ctx.strokeStyle = "#1c1b18";
      ctx.fillStyle = "#1c1b18";
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(10, T.cy); ctx.lineTo(w - 10, T.cy); ctx.stroke();
      drawArrowHead(ctx, 10, T.cy, w - 8, T.cy, 6.5);
      ctx.beginPath(); ctx.moveTo(T.cx, h - 10); ctx.lineTo(T.cx, 10); ctx.stroke();
      drawArrowHead(ctx, T.cx, h - 10, T.cx, 8, 6.5);

      ctx.font = "500 10.5px system-ui, sans-serif";
      ctx.fillStyle = "#766f63";
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      for (let gx = -Math.floor(T.rangeX); gx <= Math.floor(T.rangeX); gx += 2) if (gx !== 0) ctx.fillText(String(gx), T.toX(gx), T.cy + 4);
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      for (let gy = -Math.floor(T.rangeY); gy <= Math.floor(T.rangeY); gy += 2) if (gy !== 0) ctx.fillText(String(gy), T.cx - 5, T.toY(gy));
      ctx.restore();

      // Line y = x
      ctx.save();
      ctx.strokeStyle = "rgba(30, 58, 95, 0.38)";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.4;
      const mLim = Math.min(T.rangeX, T.rangeY);
      ctx.beginPath(); ctx.moveTo(T.toX(-mLim), T.toY(-mLim)); ctx.lineTo(T.toX(mLim), T.toY(mLim)); ctx.stroke();
      ctx.restore();

      if (!state.customMode && st.kind === "rat") {
        ctx.save();
        ctx.strokeStyle = "rgba(190, 18, 60, 0.35)";
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(T.toX(st.h), 8); ctx.lineTo(T.toX(st.h), h - 8); ctx.stroke();
        ctx.restore();
      }

      const customComp = state.customMode ? compileVarExpr(state.customInvExpr, "x") : null;
      if (state.customMode && !customComp.ok) return;
      const evalFn = state.customMode ? customComp.fn : (x) => evalInvFunc(st.kind, st.h, st.k, x);
      const inDomFn = state.customMode
        ? (x) => st.dir === "all" || (st.dir === "ge" ? x >= st.cut : x <= st.cut)
        : (x) => inRestrictedDomain(st.dir, st.cut, st.h, st.kind, x);

      // Draw unrestricted f faded, restricted f solid teal
      const drawBranch = (filterIn, color, width, dash = null) => {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        if (dash) ctx.setLineDash(dash);
        const N = 360;
        let down = false;
        let prevY = NaN;
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const x = -T.rangeX + ((2 * T.rangeX) * i) / N;
          const inside = inDomFn(x);
          const y = evalFn(x);
          if (inside !== filterIn || !Number.isFinite(y) || Math.abs(y) > T.rangeY + 1.5 || (Number.isFinite(prevY) && Math.abs(y - prevY) > 6)) {
            down = false; prevY = y; continue;
          }
          if (!down) { ctx.moveTo(T.toX(x), T.toY(y)); down = true; }
          else ctx.lineTo(T.toX(x), T.toY(y));
          prevY = y;
        }
        ctx.stroke();
        ctx.restore();
      };

      if (st.dir !== "all") drawBranch(false, "rgba(118, 111, 99, 0.35)", 1.7, [4, 4]);
      drawBranch(true, "#0d9488", 2.7);

      // Draw inverse f^-1 by reflecting (x, y) -> (y, x) when 1-to-1
      const oneOne = state.customMode
        ? checkNumericOneToOne(evalFn, st.dir, st.cut, -T.rangeX, T.rangeX)
        : isOneToOne(st.kind, st.h, st.dir, st.cut);
      if (oneOne && st.showInverse) {
        ctx.save();
        ctx.strokeStyle = "#c27803";
        ctx.lineWidth = 2.6;
        const N = 360;
        let down = false;
        let prevX = NaN;
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const x = -T.rangeX + ((2 * T.rangeX) * i) / N;
          if (!inDomFn(x)) { down = false; prevX = NaN; continue; }
          const y = evalFn(x);
          if (!Number.isFinite(y) || Math.abs(y) > T.rangeX + 1.5 || Math.abs(x) > T.rangeY + 1.5 || (Number.isFinite(prevX) && Math.abs(y - prevX) > 6)) {
            down = false; prevX = y; continue;
          }
          // Reflected point (y, x)
          if (!down) { ctx.moveTo(T.toX(y), T.toY(x)); down = true; }
          else ctx.lineTo(T.toX(y), T.toY(x));
          prevX = y;
        }
        ctx.stroke();
        ctx.restore();
      }

      // Horizontal test line y = c
      const hits = state.customMode
        ? findNumericHits(evalFn, st.dir, st.cut, st.cLine, -T.rangeX, T.rangeX)
        : countHorizontalIntersections(st.kind, st.h, st.k, st.dir, st.cut, st.cLine);
      ctx.save();
      ctx.strokeStyle = hits.length > 1 ? "#be123c" : "#1e3a5f";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.beginPath(); ctx.moveTo(10, T.toY(st.cLine)); ctx.lineTo(w - 10, T.toY(st.cLine)); ctx.stroke();
      ctx.restore();

      for (const hx of hits) {
        ctx.save();
        ctx.fillStyle = hits.length > 1 ? "#be123c" : "#2c6e4f";
        ctx.strokeStyle = "#fffefb";
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.arc(T.toX(hx), T.toY(st.cLine), 5.2, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
      drawLabelPill(ctx, `y = ${fmtClean(st.cLine, 2)} (${hits.length} hit${hits.length === 1 ? "" : "s"})`, 86, Math.max(24, Math.min(h - 24, T.toY(st.cLine) - 14)), "rgba(255,254,251,0.93)", hits.length > 1 ? "#be123c" : "#1e3a5f", "rgba(226,221,210,0.9)");
    }

    function drawComposite(ctx, w, h) {
      const st = state.composite;
      const mod = state.customMode
        ? evalCustomCompositeModel(state.customCompG, st.a, st.b, state.customCompF)
        : evalCompositeModel(st.gKind, st.a, st.b, st.c, st.fKind, st.p);
      if (state.customMode && !mod.valid) return;

      // Top 62%: graph of y = g(x) on [-4, 4]
      const splitY = Math.round(h * 0.62);
      const padL = 46, padR = 24, padT = 22, padB = 26;
      const plotW = w - padL - padR, plotH = splitY - padT - padB;
      const xMin = -3.5, xMax = 3.5;
      const yMin = Math.min(-2, Math.floor(mod.rMin - 1));
      const yMax = Math.max(5, Math.ceil(mod.rMax + 1));

      const toX = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
      const toY = (y) => padT + ((yMax - y) / (yMax - yMin)) * plotH;

      // Grid & axes for g
      ctx.save();
      ctx.strokeStyle = "rgba(30, 58, 95, 0.08)";
      for (let gx = -3; gx <= 3; gx++) { ctx.beginPath(); ctx.moveTo(toX(gx), padT); ctx.lineTo(toX(gx), splitY - padB); ctx.stroke(); }
      ctx.strokeStyle = "#1c1b18";
      ctx.lineWidth = 1.2;
      if (yMin <= 0 && yMax >= 0) {
        ctx.beginPath(); ctx.moveTo(padL, toY(0)); ctx.lineTo(w - padR, toY(0)); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(toX(0), padT); ctx.lineTo(toX(0), splitY - padB); ctx.stroke();

      // Highlight D_g = [a, b] on x-axis and R_g on y-axis
      ctx.strokeStyle = "rgba(30, 58, 95, 0.85)";
      ctx.lineWidth = 4;
      if (yMin <= 0 && yMax >= 0) {
        ctx.beginPath(); ctx.moveTo(toX(st.a), toY(0)); ctx.lineTo(toX(st.b), toY(0)); ctx.stroke();
      }
      ctx.strokeStyle = "#0d9488";
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(toX(0), toY(mod.rMin)); ctx.lineTo(toX(0), toY(mod.rMax)); ctx.stroke();

      // Faded full g(x), solid restricted g(x) on [a, b]
      ctx.strokeStyle = "rgba(118, 111, 99, 0.35)";
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      for (let i = 0; i <= 140; i++) {
        const x = xMin + ((xMax - xMin) * i) / 140;
        const py = toY(mod.gFn(x));
        if (i === 0) ctx.moveTo(toX(x), py);
        else ctx.lineTo(toX(x), py);
      }
      ctx.stroke();

      ctx.setLineDash([]);
      ctx.strokeStyle = "#0d9488";
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      for (let i = 0; i <= 80; i++) {
        const x = st.a + ((st.b - st.a) * i) / 80;
        const py = toY(mod.gFn(x));
        if (i === 0) ctx.moveTo(toX(x), py);
        else ctx.lineTo(toX(x), py);
      }
      ctx.stroke();
      ctx.restore();

      drawLabelPill(ctx, `Rg = [${mod.rMin.toFixed(2)}, ${mod.rMax.toFixed(2)}]`, toX(0) + 64, toY(0.5 * (mod.rMin + mod.rMax)), "rgba(255,254,251,0.92)", "#0d9488", "rgba(13,148,136,0.35)");

      // Bottom 38%: Number-line comparison R_g vs D_f
      ctx.save();
      ctx.strokeStyle = "#e2ddd2";
      ctx.beginPath(); ctx.moveTo(16, splitY); ctx.lineTo(w - 16, splitY); ctx.stroke();

      const uMin = Math.min(-3, Math.floor(mod.rMin - 1), state.customMode ? -3 : Math.floor(st.p - 1));
      const uMax = Math.max(8, Math.ceil(mod.rMax + 2), state.customMode ? 8 : Math.ceil(st.p + 2));
      const toU = (u) => padL + ((u - uMin) / (uMax - uMin)) * plotW;

      const row1Y = splitY + 46;
      const row2Y = splitY + 96;

      // D_f bar
      ctx.font = "600 11.5px system-ui, sans-serif";
      ctx.fillStyle = "#1e3a5f";
      ctx.textAlign = "left";
      ctx.fillText("Df (allowed inputs to f)", padL, row1Y - 14);
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(padL, row1Y); ctx.lineTo(w - padR, row1Y); ctx.stroke();

      ctx.strokeStyle = "#1e3a5f";
      ctx.lineWidth = 6;
      if (state.customMode) {
        const NS = 160;
        let down = false;
        ctx.beginPath();
        for (let i = 0; i <= NS; i++) {
          const u = uMin + ((uMax - uMin) * i) / NS;
          const ok = Number.isFinite(mod.fFn(u));
          if (ok && !down) { ctx.moveTo(toU(u), row1Y); down = true; }
          else if (ok && down) { ctx.lineTo(toU(u), row1Y); }
          else if (!ok) { down = false; }
        }
        ctx.stroke();
      } else if (st.fKind === "ln" || st.fKind === "sqrt") {
        ctx.beginPath(); ctx.moveTo(toU(st.p), row1Y); ctx.lineTo(w - padR, row1Y); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(padL, row1Y); ctx.lineTo(toU(st.p) - 4, row1Y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(toU(st.p) + 4, row1Y); ctx.lineTo(w - padR, row1Y); ctx.stroke();
      }
      if (!state.customMode) {
        ctx.fillStyle = st.fKind === "sqrt" ? "#1e3a5f" : "#fffefb";
        ctx.strokeStyle = "#1e3a5f";
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(toU(st.p), row1Y, 5, 0, TAU); ctx.fill(); ctx.stroke();
      }

      // R_g bar
      ctx.fillStyle = mod.exists ? "#2c6e4f" : "#be123c";
      ctx.fillText(mod.exists ? "Rg fits inside Df (fg exists)" : "Rg spills outside Df (fg fails)", padL, row2Y - 14);
      ctx.strokeStyle = mod.exists ? "#0d9488" : "#be123c";
      ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(toU(mod.rMin), row2Y); ctx.lineTo(toU(mod.rMax), row2Y); ctx.stroke();

      // Axis ticks along bottom
      ctx.fillStyle = "#766f63";
      ctx.font = "500 10.5px system-ui, sans-serif";
      ctx.textAlign = "center";
      for (let u = uMin; u <= uMax; u++) {
        const px = toU(u);
        ctx.fillText(String(u), px, row2Y + 20);
      }
      ctx.restore();
    }

    function drawCanvas() {
      const fit = fitCanvas(el.canvas);
      if (!fit) return;
      const { ctx, w, h } = fit;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fffefb";
      ctx.fillRect(0, 0, w, h);
      if (state.mode === "inverse") drawInverse(ctx, w, h);
      else drawComposite(ctx, w, h);
    }

    function buildSlider(id, label, min, max, step, val) {
      return `
        <div class="param-group">
          <label for="${id}">${label}</label>
          <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
          <span class="param-val" id="${id}-val">${fmtClean(val, 2)}</span>
        </div>
      `;
    }

    function renderControls() {
      el.modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.fnMode === state.mode));
      el.customToggle.checked = state.customMode;
      el.randomize.style.display = state.customMode ? "none" : "";

      if (state.mode === "inverse") {
        const st = state.inverse;
        el.paramStrip.innerHTML = `
          ${state.customMode ? `
            <div class="param-group">
              <label for="fn-custom-inv">f(x) =</label>
              <input type="text" class="eq-input" id="fn-custom-inv" value="${L.escapeHtml(state.customInvExpr)}" />
              <span class="custom-eq-err" id="fn-custom-err"></span>
            </div>
          ` : `
            <div class="param-group">
              <label for="fn-kind">Function f</label>
              <select id="fn-kind">
                <option value="quad" ${st.kind === "quad" ? "selected" : ""}>Quadratic (x - h)² + k</option>
                <option value="rat" ${st.kind === "rat" ? "selected" : ""}>Rational 4/(x - h)²</option>
                <option value="abs" ${st.kind === "abs" ? "selected" : ""}>Modulus |x - h| + k</option>
              </select>
            </div>
            ${buildSlider("fn-h", "h", -2, 4, 0.5, st.h)}
            ${st.kind === "rat" ? "" : buildSlider("fn-k", "k", -2, 2, 0.5, st.k)}
          `}
          <div class="param-group">
            <label for="fn-dir">Domain</label>
            <select id="fn-dir">
              <option value="all" ${st.dir === "all" ? "selected" : ""}>All real x</option>
              <option value="ge" ${st.dir === "ge" ? "selected" : ""}>x &ge; cut</option>
              <option value="le" ${st.dir === "le" ? "selected" : ""}>x &le; cut</option>
            </select>
          </div>
          ${st.dir === "all" ? "" : buildSlider("fn-cut", "cut", -2, 5, 0.5, st.cut)}
          ${state.customMode ? "" : `<button type="button" class="btn sm" id="fn-snap-11">Snap largest 1-1 domain</button>`}
        `;
        el.headerControls.innerHTML = `
          <label class="toggle-check"><input type="checkbox" id="fn-tg-inv" ${st.showInverse ? "checked" : ""}/><span>Show f<sup>&minus;1</sup></span></label>
        `;
        el.headerControls.querySelector("#fn-tg-inv").onchange = (e) => { st.showInverse = e.target.checked; renderDynamic(); };
        container.querySelector("#fn-dir").onchange = (e) => { st.dir = e.target.value; renderAll(); };
        if (state.customMode) {
          container.querySelector("#fn-custom-inv").oninput = (e) => {
            state.customInvExpr = e.target.value;
            renderDynamic();
          };
        } else {
          container.querySelector("#fn-kind").onchange = (e) => { st.kind = e.target.value; renderAll(); };
          container.querySelector("#fn-snap-11").onclick = () => {
            if (st.dir === "all") st.dir = "ge";
            st.cut = st.h;
            renderAll();
          };
          const hInp = container.querySelector("#fn-h");
          hInp.oninput = () => { st.h = parseFloat(hInp.value); container.querySelector("#fn-h-val").textContent = fmtClean(st.h, 2); renderDynamic(); };
          const kInp = container.querySelector("#fn-k");
          if (kInp) kInp.oninput = () => { st.k = parseFloat(kInp.value); container.querySelector("#fn-k-val").textContent = fmtClean(st.k, 2); renderDynamic(); };
        }
        const cInp = container.querySelector("#fn-cut");
        if (cInp) cInp.oninput = () => { st.cut = parseFloat(cInp.value); container.querySelector("#fn-cut-val").textContent = fmtClean(st.cut, 2); renderDynamic(); };
      } else {
        const st = state.composite;
        el.paramStrip.innerHTML = state.customMode ? `
          <div class="param-group">
            <label for="fn-custom-g">g(x) =</label>
            <input type="text" class="eq-input" id="fn-custom-g" value="${L.escapeHtml(state.customCompG)}" />
          </div>
          ${buildSlider("fn-a", "D<sub>g</sub> min a", -3, 1.5, 0.5, st.a)}
          ${buildSlider("fn-b", "D<sub>g</sub> max b", -1, 3, 0.5, st.b)}
          <div class="param-group">
            <label for="fn-custom-f">f(x) =</label>
            <input type="text" class="eq-input" id="fn-custom-f" value="${L.escapeHtml(state.customCompF)}" />
          </div>
          <span class="custom-eq-err" id="fn-custom-err"></span>
        ` : `
          <div class="param-group">
            <label for="fn-gkind">Inner g(x)</label>
            <select id="fn-gkind">
              <option value="quad" ${st.gKind === "quad" ? "selected" : ""}>x² + c</option>
              <option value="exp" ${st.gKind === "exp" ? "selected" : ""}>e^{0.4x} + c</option>
              <option value="lin" ${st.gKind === "lin" ? "selected" : ""}>1.5x + c</option>
            </select>
          </div>
          ${buildSlider("fn-a", "D<sub>g</sub> min a", -3, 1.5, 0.5, st.a)}
          ${buildSlider("fn-b", "D<sub>g</sub> max b", -1, 3, 0.5, st.b)}
          ${buildSlider("fn-c", "g shift c", -2, 3, 0.5, st.c)}
          <div class="param-group">
            <label for="fn-fkind">Outer f(x)</label>
            <select id="fn-fkind">
              <option value="ln" ${st.fKind === "ln" ? "selected" : ""}>ln(x - p), x &gt; p</option>
              <option value="sqrt" ${st.fKind === "sqrt" ? "selected" : ""}>&radic;(x - p), x &ge; p</option>
              <option value="recip" ${st.fKind === "recip" ? "selected" : ""}>1/(x - p), x &ne; p</option>
            </select>
          </div>
          ${buildSlider("fn-p", "f bound p", -2, 4, 0.5, st.p)}
        `;
        el.headerControls.innerHTML = "";
        const bind = (id, key, clampFn) => {
          const inp = container.querySelector(`#${id}`);
          inp.oninput = () => {
            st[key] = parseFloat(inp.value);
            if (clampFn) clampFn();
            container.querySelector(`#${id}-val`).textContent = fmtClean(st[key], 2);
            renderDynamic();
          };
        };
        bind("fn-a", "a", () => { if (st.a >= st.b) st.b = Math.min(3, st.a + 0.5); });
        bind("fn-b", "b", () => { if (st.b <= st.a) st.a = Math.max(-3, st.b - 0.5); });
        if (state.customMode) {
          container.querySelector("#fn-custom-g").oninput = (e) => { state.customCompG = e.target.value; renderDynamic(); };
          container.querySelector("#fn-custom-f").oninput = (e) => { state.customCompF = e.target.value; renderDynamic(); };
        } else {
          container.querySelector("#fn-gkind").onchange = (e) => { st.gKind = e.target.value; renderDynamic(); };
          container.querySelector("#fn-fkind").onchange = (e) => { st.fKind = e.target.value; renderDynamic(); };
          bind("fn-c", "c");
          bind("fn-p", "p");
        }
      }
    }

    function renderMath() {
      const errEl = container.querySelector("#fn-custom-err");
      if (state.mode === "inverse") {
        const st = state.inverse;
        const customComp = state.customMode ? compileVarExpr(state.customInvExpr, "x") : null;
        if (errEl) errEl.textContent = state.customMode && !customComp.ok ? customComp.error : "";
        if (state.customMode && !customComp.ok) {
          el.statusBadge.textContent = "Check equation";
          el.katexMain.innerHTML = "";
          el.katexDetail.innerHTML = "";
          return;
        }
        const oneOne = state.customMode
          ? checkNumericOneToOne(customComp.fn, st.dir, st.cut)
          : isOneToOne(st.kind, st.h, st.dir, st.cut);
        const hits = state.customMode
          ? findNumericHits(customComp.fn, st.dir, st.cut, st.cLine)
          : countHorizontalIntersections(st.kind, st.h, st.k, st.dir, st.cut, st.cLine);

        el.badgeMode.textContent = oneOne ? "One-to-one (f⁻¹ exists)" : "Not one-to-one";
        el.canvasTitle.textContent = "Horizontal line test and reflection in y = x";
        el.statusBadge.textContent = oneOne ? "f⁻¹ exists" : "f⁻¹ does not exist";
        el.hoverChip.textContent = "Move pointer vertically to test y = c";
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span><span>f(x) on D<sub>f</sub></span></span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--amber);"></span><span>Reflected f<sup>&minus;1</sup>(x)</span></span>
          <span class="legend-item">Dashed navy: y = x</span>
        `;

        el.metricsBox.innerHTML = `
          <div class="explore-row">
            <strong>Horizontal line y = c:</strong>
            <input type="range" id="fn-c-slider" min="-2" max="5" step="0.1" value="${st.cLine}" />
            <span>${fmtClean(st.cLine, 1)}</span>
          </div>
          <div class="explore-metrics">
            <div class="mini-metric ${hits.length <= 1 ? "ok" : ""}"><div class="k">Hits on y = c</div><div class="v">${hits.length}</div></div>
            <div class="mini-metric ${oneOne ? "ok" : ""}"><div class="k">One-to-one</div><div class="v">${oneOne ? "Yes" : "No"}</div></div>
            <div class="mini-metric"><div class="k">Turning / asym</div><div class="v">x = ${fmtClean(st.h, 1)}</div></div>
          </div>
        `;
        el.metricsBox.querySelector("#fn-c-slider").oninput = (e) => {
          st.cLine = parseFloat(e.target.value);
          renderDynamic();
        };

        const fTex = state.customMode
          ? `f(x) = ${exprToTex(customComp.expr)}`
          : (st.kind === "quad"
            ? `f(x) = (x - ${fmtClean(st.h, 1)})^2 ${st.k >= 0 ? "+" : "-"} ${fmtClean(Math.abs(st.k), 1)}`
            : st.kind === "rat"
              ? `f(x) = \\frac{4}{(x - ${fmtClean(st.h, 1)})^2}`
              : `f(x) = |x - ${fmtClean(st.h, 1)}| ${st.k >= 0 ? "+" : "-"} ${fmtClean(Math.abs(st.k), 1)}`);
        const domTex = st.dir === "all"
          ? "x \\in \\mathbb{R}"
          : st.dir === "ge"
            ? `x ${st.kind === "rat" && Math.abs(st.cut - st.h) < 1e-6 ? ">" : "\\ge"} ${fmtClean(st.cut, 1)}`
            : `x ${st.kind === "rat" && Math.abs(st.cut - st.h) < 1e-6 ? "<" : "\\le"} ${fmtClean(st.cut, 1)}`;

        el.katexMain.innerHTML = renderTexString(`${fTex}, \\quad D_f: ${domTex}`, true);
        el.katexDetail.innerHTML = oneOne
          ? renderTexString(`D_{f^{-1}} = R_f, \\quad R_{f^{-1}} = D_f \\text{ (reflect } (x, y) \\mapsto (y, x) \\text{)}`, false)
          : renderTexString(`\\text{Some horizontal line cuts } y = f(x) \\text{ twice, so restrict } x \\text{ past } ${fmtClean(st.h, 1)}`, false);
        el.insight.innerHTML = oneOne
          ? `Every horizontal line meets the restricted graph at most once, so <em>f</em> is one-to-one. Reflecting across <em>y = x</em> swaps domain and range.`
          : `Because a horizontal line cuts both sides of <em>x = ${fmtClean(st.h, 1)}</em>, two inputs share the same output. Restrict the domain at or past <em>x = ${fmtClean(st.h, 1)}</em> (or click <strong>Snap largest 1-1 domain</strong>).`;
      } else {
        const st = state.composite;
        const mod = state.customMode
          ? evalCustomCompositeModel(state.customCompG, st.a, st.b, state.customCompF)
          : evalCompositeModel(st.gKind, st.a, st.b, st.c, st.fKind, st.p);
        if (errEl) errEl.textContent = state.customMode && !mod.valid ? mod.error : "";
        if (state.customMode && !mod.valid) {
          el.statusBadge.textContent = "Check equation";
          el.katexMain.innerHTML = "";
          el.katexDetail.innerHTML = "";
          return;
        }

        el.badgeMode.textContent = mod.exists ? "fg exists" : "fg undefined";
        el.canvasTitle.innerHTML = "Composite fg existence: R<sub>g</sub> &sube; D<sub>f</sub>";
        el.statusBadge.innerHTML = mod.exists ? "R<sub>g</sub> &sube; D<sub>f</sub> holds" : "R<sub>g</sub> &nsub; D<sub>f</sub>";
        el.hoverChip.innerHTML = "Compare teal R<sub>g</sub> bar against navy D<sub>f</sub> bar";
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span><span>g(x) and R<sub>g</sub></span></span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--accent);"></span><span>Allowed D<sub>f</sub></span></span>
        `;

        el.metricsBox.innerHTML = `
          <div class="explore-metrics">
            <div class="mini-metric"><div class="k">R<sub>g</sub></div><div class="v">[${mod.rMin.toFixed(2)}, ${mod.rMax.toFixed(2)}]</div></div>
            <div class="mini-metric ${mod.exists ? "ok" : ""}"><div class="k">R<sub>g</sub> &sube; D<sub>f</sub></div><div class="v">${mod.exists ? "Yes" : "No"}</div></div>
            <div class="mini-metric"><div class="k">R<sub>fg</sub></div><div class="v">${mod.rfgStr}</div></div>
          </div>
        `;
        const gTex = state.customMode
          ? mod.gTex
          : (st.gKind === "quad" ? `x^2 + ${fmtClean(st.c, 1)}` : st.gKind === "exp" ? `\\mathrm{e}^{0.4x} + ${fmtClean(st.c, 1)}` : `1.5x + ${fmtClean(st.c, 1)}`);
        const dfStr = state.customMode ? `D_f\\text{ of } f(x) = ${mod.fTex}` : `D_f = ${mod.dfTex}`;
        el.katexMain.innerHTML = renderTexString(
          `g(x) = ${gTex} \\text{ on } [${fmtClean(st.a, 1)}, ${fmtClean(st.b, 1)}], \\quad ${dfStr}`,
          true
        );
        el.katexDetail.innerHTML = renderTexString(
          `R_g = [${mod.rMin.toFixed(2)}, ${mod.rMax.toFixed(2)}] ${mod.exists ? "\\subseteq" : "\\not\\subseteq"} D_f`,
          true
        );
        el.insight.innerHTML = mod.exists
          ? `Every output of <em>g</em> falls inside <em>D<sub>f</sub></em>, so <em>f(g(x))</em> exists with domain <em>D<sub>fg</sub> = D<sub>g</sub></em>.`
          : `Some outputs of <em>g</em> fall outside <em>D<sub>f</sub></em>, so <em>fg</em> is undefined. Raise <em>c</em> or lower <em>p</em> until the lower bar fits inside the upper bar.`;
      }
    }

    function renderDynamic() {
      renderMath();
      drawCanvas();
    }

    function renderAll() {
      renderControls();
      renderDynamic();
    }

    function renderPrelim() {
      el.cjcStem.innerHTML = renderMathMarkup(
        "Functions $\\mathrm{f}$ and $\\mathrm{g}$ are defined by $\\mathrm{f}: x \\mapsto \\frac{4}{(x-4)^2}$, $x \\in \\mathbb{R}, x \\ne 4$, and $\\mathrm{g}: x \\mapsto \\ln\\left(1 + \\frac{1}{x}\\right)$, $x \\in \\mathbb{R}, x > 0$."
      );
      el.cjcPrompt.innerHTML = renderMathMarkup(
        "If the domain of $\\mathrm{f}$ is restricted to $x < k$, state the largest value of $k$ for which $\\mathrm{f}^{-1}$ exists, and find $\\mathrm{f}^{-1}(1)$."
      );
      el.cjcSol.innerHTML = renderMathMarkup(
        `Since $\\mathrm{f}$ is strictly increasing on $x < 4$ and symmetric about the vertical asymptote $x = 4$, the largest $k$ is $4$.<br>` +
        `Setting $y = \\frac{4}{(x-4)^2}$ with $x < 4$ gives $x - 4 = -\\frac{2}{\\sqrt{y}}$, so $\\mathrm{f}^{-1}(x) = 4 - \\frac{2}{\\sqrt{x}}$ ($x > 0$). Thus $\\mathrm{f}^{-1}(1) = 4 - 2 = 2$.`
      );
    }

    el.canvas.addEventListener("pointermove", (e) => {
      if (state.mode !== "inverse") return;
      const rect = el.canvas.getBoundingClientRect();
      const T = getInverseFrame(rect.width, rect.height);
      const wy = T.toWorldY(e.clientY - rect.top);
      state.inverse.cLine = Math.max(-2, Math.min(5, Math.round(wy * 10) / 10));
      renderDynamic();
    });

    el.customToggle.onchange = () => {
      state.customMode = el.customToggle.checked;
      renderAll();
    };
    el.modeBtns.forEach((b) => { b.onclick = () => { state.mode = b.dataset.fnMode; renderAll(); }; });

    el.randomize.onclick = () => {
      if (state.mode === "inverse") {
        const kinds = ["quad", "rat", "abs"];
        state.inverse.kind = kinds[Math.floor(Math.random() * kinds.length)];
        state.inverse.h = -1 + Math.floor(Math.random() * 8) * 0.5;
        state.inverse.k = -1.5 + Math.floor(Math.random() * 7) * 0.5;
        state.inverse.dir = Math.random() < 0.5 ? "ge" : "le";
        state.inverse.cut = state.inverse.h;
      } else {
        const gKinds = ["quad", "exp", "lin"];
        const fKinds = ["ln", "sqrt", "recip"];
        state.composite.gKind = gKinds[Math.floor(Math.random() * gKinds.length)];
        state.composite.fKind = fKinds[Math.floor(Math.random() * fKinds.length)];
        state.composite.a = -2 + Math.floor(Math.random() * 5) * 0.5;
        state.composite.b = state.composite.a + 1 + Math.floor(Math.random() * 4) * 0.5;
        state.composite.c = -1 + Math.floor(Math.random() * 7) * 0.5;
        state.composite.p = -1 + Math.floor(Math.random() * 7) * 0.5;
      }
      renderAll();
    };

    el.reset.onclick = () => {
      if (state.customMode) {
        state.customInvExpr = "(x - 1.5)^2 - 1";
        state.customCompG = "x^2 + 0.5";
        state.customCompF = "ln(x - 1)";
      }
      if (state.mode === "inverse") Object.assign(state.inverse, { kind: "quad", h: 1.5, k: -1.0, dir: "ge", cut: 1.5, cLine: 1.5 });
      else Object.assign(state.composite, { gKind: "quad", a: -1.0, b: 2.0, c: 0.5, fKind: "ln", p: 1.0 });
      renderAll();
    };

    el.cjcLoad.onclick = () => {
      state.mode = "inverse";
      state.inverse.kind = "rat";
      state.inverse.h = 4;
      state.inverse.dir = "le";
      state.inverse.cut = 4;
      state.inverse.cLine = 1;
      state.inverse.showInverse = true;
      renderAll();
      el.canvas.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    el.cjcCheck.onclick = () => {
      const kv = evalMathInput(el.cjcK.value);
      const inv = evalMathInput(el.cjcInv.value);
      const ok = Number.isFinite(kv) && Math.abs(kv - 4) < 1e-3 && Number.isFinite(inv) && Math.abs(inv - 2) < 1e-3;
      el.cjcFb.innerHTML = ok
        ? `<span class="feedback-pill ok"><span>Correct. k = 4 and f<sup>&minus;1</sup>(1) = 2</span></span>`
        : `<span class="feedback-pill bad"><span>Check the vertical asymptote x = 4 and pick the branch x &lt; 4.</span></span>`;
    };

    el.cjcToggleSol.onclick = () => {
      const show = el.cjcSol.hidden;
      el.cjcSol.hidden = !show;
      el.cjcToggleSol.textContent = show ? "Hide worked solution" : "Show worked solution";
    };

    renderPrelim();
    renderAll();

    return {
      onShow: renderAll,
      onResize: drawCanvas,
      onKatexReady: () => {
        renderPrelim();
        renderAll();
      }
    };
  }

  L.register("functions", {
    title: "Functions: inverses and composites",
    mount,
    selfChecks: (check) => {
      // CJC 2025 P2 Q2: f(2) = 4/(2-4)^2 = 1, so f^-1(1) = 2
      check("CJC 2025 P2 Q2 f(2) == 1", Math.abs(evalInvFunc("rat", 4, 0, 2) - 1) < 1e-9);
      check("Lab5 1-1 check rejects all x", !isOneToOne("quad", 1.5, "all", 1.5));
      check("Lab5 1-1 check accepts x >= h", isOneToOne("quad", 1.5, "ge", 1.5));

      // Composite existence check
      const fail = evalCompositeModel("quad", -1, 2, 0.5, "ln", 1.0); // R_g = [0.5, 4.5], D_f = (1, inf) -> fails
      const pass = evalCompositeModel("quad", -1, 2, 1.5, "ln", 1.0); // R_g = [1.5, 5.5], D_f = (1, inf) -> passes
      check("Lab5 composite fails when R_g spills below p", !fail.exists);
      check("Lab5 composite succeeds when R_g inside D_f", pass.exists);

      const cPass = evalCustomCompositeModel("x^2 + 1.5", -1, 2, "ln(x - 1)");
      const cFail = evalCustomCompositeModel("x^2 + 0.5", -1, 2, "ln(x - 1)");
      check("Lab5 custom composite passes", cPass.valid && cPass.exists);
      check("Lab5 custom composite fails when undefined", cFail.valid && !cFail.exists);
      check("Lab5 custom 1-1 numeric check", checkNumericOneToOne((x) => (x - 1) * (x - 1), "ge", 1));
    }
  });
})();
