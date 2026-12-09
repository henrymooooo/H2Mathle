(() => {
  "use strict";

  const L = (typeof window !== "undefined" ? window : globalThis).H2Labs;
  const {
    TAU, renderTexString, renderMathMarkup, evalMathInput,
    fmtClean, fmtRadPi, fitCanvas, drawArrowHead, drawLabelPill
  } = L;

  function normArg(rad) {
    let a = rad % TAU;
    if (a <= -Math.PI) a += TAU;
    if (a > Math.PI) a -= TAU;
    return a;
  }

  function polarToCart(r, deg) {
    const rad = (deg * Math.PI) / 180;
    return [r * Math.cos(rad), r * Math.sin(rad)];
  }

  function cMul(a, b) {
    return [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  }

  function cArg(z) {
    return Math.atan2(z[1], z[0]);
  }

  function cMod(z) {
    return Math.hypot(z[0], z[1]);
  }

  function computeNthRoots(R, alphaDeg, n) {
    const alpha = (alphaDeg * Math.PI) / 180;
    const mod = Math.pow(Math.max(0.01, R), 1 / n);
    const roots = [];
    for (let k = 0; k < n; k++) {
      const ang = normArg((alpha + TAU * k) / n);
      roots.push({
        k,
        mod,
        arg: ang,
        re: mod * Math.cos(ang),
        im: mod * Math.sin(ang)
      });
    }
    return roots;
  }

  function cTex(z) {
    const x = fmtClean(z[0], 2);
    const yAbs = Math.abs(z[1]);
    if (yAbs < 1e-3) return x;
    const yStr = Math.abs(yAbs - 1) < 1e-3 ? "" : fmtClean(yAbs, 2);
    const sign = z[1] >= 0 ? "+" : "-";
    if (Math.abs(z[0]) < 1e-3) return `${z[1] < 0 ? "-" : ""}${yStr}\\mathrm{i}`;
    return `${x} ${sign} ${yStr}\\mathrm{i}`;
  }

  function mount(container) {
    container.innerHTML = `
      <div class="card controls-band">
        <div class="controls-top">
          <div class="segmented" role="tablist" aria-label="Argand diagram modes">
            <button type="button" class="seg-btn active" data-cx-mode="addsub">1. Addition and rhombus</button>
            <button type="button" class="seg-btn" data-cx-mode="muldiv">2. Multiply and rotate</button>
            <button type="button" class="seg-btn" data-cx-mode="roots">3. Powers and nth roots</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn" id="cx-randomize">Randomize</button>
            <button type="button" class="btn sm" id="cx-reset">Reset</button>
          </div>
        </div>
        <div class="param-strip" id="cx-param-strip"></div>
      </div>

      <div class="stage-vec">
        <section class="card">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title" id="cx-canvas-title">Argand diagram</h2>
              <span class="badge accent" id="cx-badge-mode">Addition</span>
            </div>
            <div class="panel-controls" id="cx-header-controls"></div>
          </div>
          <div class="canvas-stage tall">
            <canvas id="cx-canvas"></canvas>
            <div class="canvas-chip chip-tr" id="cx-coord-chip">Drag points directly on diagram</div>
          </div>
          <div class="legend-bar" id="cx-legend"></div>
        </section>

        <section class="card vec-math-panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title">Live working</h2>
            </div>
            <span class="badge" id="cx-status-badge">Polar and Cartesian</span>
          </div>
          <div class="vec-math-body">
            <div class="explore-box" id="cx-metrics-box"></div>
            <div class="katex-box compact" id="cx-katex-main"></div>
            <div class="katex-box compact" id="cx-katex-detail"></div>
            <div class="insight-callout" id="cx-insight"></div>
          </div>
        </section>
      </div>

      <section class="card prelim-card">
        <div class="prelim-top">
          <div class="prelim-title-wrap">
            <span class="prelim-tag">Prelim example</span>
            <h2 style="margin:0;font-size:1.05rem;">NJC 2025 Paper 2 Q1</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="prelim-meta">Complex numbers: Argand geometry</span>
            <button type="button" class="btn primary sm" id="njc-load">Load 2 &minus; w into Argand view</button>
          </div>
        </div>
        <p class="prelim-stem" id="njc-stem"></p>
        <div class="prelim-parts">
          <div class="prelim-part">
            <div class="prelim-prompt" id="njc-prompt"></div>
            <div class="check-row">
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">|w| =</span>
              <input type="text" class="ans-input" style="min-width:85px;width:85px;" id="njc-mod" placeholder="e.g. 2" />
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">arg(w) =</span>
              <input type="text" class="ans-input" style="min-width:110px;width:110px;" id="njc-argw" placeholder="e.g. 5*pi/6" />
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">arg(2 &minus; w) =</span>
              <input type="text" class="ans-input" style="min-width:115px;width:115px;" id="njc-arg2w" placeholder="e.g. -pi/12" />
              <button type="button" class="btn primary sm" id="njc-check">Check</button>
              <span id="njc-fb"></span>
            </div>
          </div>
        </div>
        <div>
          <button type="button" class="btn sm" id="njc-toggle-sol">Show worked solution</button>
        </div>
        <div class="solution-box" id="njc-solution" hidden></div>
      </section>
    `;

    const state = {
      mode: "addsub",
      addsub: {
        rp: 2.0, degP: 45,
        rq: 2.0, degQ: 120,
        showDiff: false,
        showParallelogram: true
      },
      muldiv: {
        zx: 2.0, zy: 1.0,
        rw: 1.4, degW: 90,
        showConj: true
      },
      roots: {
        subMode: "nth", // "powers" | "nth"
        pzR: 1.2, pzDeg: 35,
        cR: 4.0, cDeg: 90, n: 4
      },
      dragging: null
    };

    const el = {
      modeBtns: [...container.querySelectorAll("[data-cx-mode]")],
      randomize: container.querySelector("#cx-randomize"),
      reset: container.querySelector("#cx-reset"),
      paramStrip: container.querySelector("#cx-param-strip"),
      canvasTitle: container.querySelector("#cx-canvas-title"),
      badgeMode: container.querySelector("#cx-badge-mode"),
      headerControls: container.querySelector("#cx-header-controls"),
      canvas: container.querySelector("#cx-canvas"),
      coordChip: container.querySelector("#cx-coord-chip"),
      legend: container.querySelector("#cx-legend"),
      statusBadge: container.querySelector("#cx-status-badge"),
      metricsBox: container.querySelector("#cx-metrics-box"),
      katexMain: container.querySelector("#cx-katex-main"),
      katexDetail: container.querySelector("#cx-katex-detail"),
      insight: container.querySelector("#cx-insight"),
      njcStem: container.querySelector("#njc-stem"),
      njcPrompt: container.querySelector("#njc-prompt"),
      njcLoad: container.querySelector("#njc-load"),
      njcMod: container.querySelector("#njc-mod"),
      njcArgW: container.querySelector("#njc-argw"),
      njcArg2W: container.querySelector("#njc-arg2w"),
      njcCheck: container.querySelector("#njc-check"),
      njcFb: container.querySelector("#njc-fb"),
      njcToggleSol: container.querySelector("#njc-toggle-sol"),
      njcSol: container.querySelector("#njc-solution")
    };

    function getFrame(w, h) {
      let maxRange = 4.5;
      if (state.mode === "addsub") {
        const p = polarToCart(state.addsub.rp, state.addsub.degP);
        const q = polarToCart(state.addsub.rq, state.addsub.degQ);
        const sum = [p[0] + q[0], p[1] + q[1]];
        maxRange = Math.max(4.0, Math.ceil(Math.max(cMod(p), cMod(q), cMod(sum)) + 0.8));
      } else if (state.mode === "muldiv") {
        const z = [state.muldiv.zx, state.muldiv.zy];
        const wVec = polarToCart(state.muldiv.rw, state.muldiv.degW);
        const zw = cMul(z, wVec);
        maxRange = Math.max(4.0, Math.ceil(Math.max(cMod(z), cMod(zw)) + 0.8));
      } else if (state.roots.subMode === "powers") {
        const maxPow = Math.pow(state.roots.pzR, 5);
        maxRange = Math.max(3.5, Math.min(10, Math.ceil(maxPow + 0.8)));
      } else {
        const mod = Math.pow(state.roots.cR, 1 / state.roots.n);
        maxRange = Math.max(3.0, Math.ceil(Math.max(mod, state.roots.cR * 0.6) + 0.8));
      }
      const pad = 30;
      const scale = Math.min(w - pad * 2, h - pad * 2) / (2 * maxRange);
      const cx = w * 0.5, cy = h * 0.5;
      return {
        maxRange, scale, cx, cy,
        toX: (x) => cx + x * scale,
        toY: (y) => cy - y * scale,
        toWorld: (px, py) => [(px - cx) / scale, (cy - py) / scale]
      };
    }

    function drawVecArrow(ctx, T, p0, p1, color, width = 2.4, dash = null) {
      const x0 = T.toX(p0[0]), y0 = T.toY(p0[1]);
      const x1 = T.toX(p1[0]), y1 = T.toY(p1[1]);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = width;
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
      ctx.setLineDash([]);
      if (Math.hypot(x1 - x0, y1 - y0) > 10) drawArrowHead(ctx, x0, y0, x1, y1, 7.5);
      ctx.restore();
    }

    function drawAngleArc(ctx, T, startRad, endRad, radiusWorld, color) {
      if (Math.abs(endRad - startRad) < 0.02) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.6;
      const steps = 28;
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const ang = startRad + ((endRad - startRad) * i) / steps;
        const px = T.toX(radiusWorld * Math.cos(ang));
        const py = T.toY(radiusWorld * Math.sin(ang));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawCanvas() {
      const fit = fitCanvas(el.canvas);
      if (!fit) return;
      const { ctx, w, h } = fit;
      const T = getFrame(w, h);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fffefb";
      ctx.fillRect(0, 0, w, h);

      // Grid
      ctx.save();
      ctx.strokeStyle = "rgba(30, 58, 95, 0.08)";
      ctx.lineWidth = 1;
      const step = T.maxRange > 6 ? 2 : 1;
      for (let g = -Math.floor(T.maxRange); g <= Math.floor(T.maxRange); g++) {
        const px = T.toX(g), py = T.toY(g);
        ctx.beginPath(); ctx.moveTo(px, 8); ctx.lineTo(px, h - 8); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(8, py); ctx.lineTo(w - 8, py); ctx.stroke();
      }
      ctx.restore();

      // Re / Im axes
      ctx.save();
      ctx.strokeStyle = "#1c1b18";
      ctx.fillStyle = "#1c1b18";
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(12, T.cy); ctx.lineTo(w - 12, T.cy); ctx.stroke();
      drawArrowHead(ctx, 12, T.cy, w - 10, T.cy, 6.5);
      ctx.beginPath(); ctx.moveTo(T.cx, h - 12); ctx.lineTo(T.cx, 12); ctx.stroke();
      drawArrowHead(ctx, T.cx, h - 12, T.cx, 10, 6.5);

      ctx.font = "500 10.5px system-ui, sans-serif";
      ctx.fillStyle = "#766f63";
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      for (let g = -Math.floor(T.maxRange); g <= Math.floor(T.maxRange); g += step) {
        if (g === 0) continue;
        ctx.fillText(String(g), T.toX(g), T.cy + 5);
      }
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      for (let g = -Math.floor(T.maxRange); g <= Math.floor(T.maxRange); g += step) {
        if (g === 0) continue;
        ctx.fillText(`${g}i`, T.cx - 6, T.toY(g));
      }
      ctx.font = "600 12px Georgia, serif";
      ctx.fillStyle = "#1c1b18";
      ctx.textAlign = "right"; ctx.textBaseline = "bottom";
      ctx.fillText("Re", w - 12, T.cy - 8);
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText("Im", T.cx + 8, 10);
      ctx.restore();

      if (state.mode === "addsub") {
        const st = state.addsub;
        const p = polarToCart(st.rp, st.degP);
        const q = polarToCart(st.rq, st.degQ);
        const sum = [p[0] + q[0], p[1] + q[1]];
        const diff = [p[0] - q[0], p[1] - q[1]];

        if (st.showParallelogram) {
          ctx.save();
          ctx.strokeStyle = "rgba(30, 58, 95, 0.35)";
          ctx.setLineDash([5, 4]);
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(T.toX(p[0]), T.toY(p[1]));
          ctx.lineTo(T.toX(sum[0]), T.toY(sum[1]));
          ctx.lineTo(T.toX(q[0]), T.toY(q[1]));
          ctx.stroke();
          ctx.restore();
        }

        drawAngleArc(ctx, T, 0, (st.degP * Math.PI) / 180, Math.min(0.8, st.rp * 0.4), "rgba(13, 148, 136, 0.7)");
        drawAngleArc(ctx, T, 0, (st.degQ * Math.PI) / 180, Math.min(1.05, st.rq * 0.5), "rgba(194, 120, 3, 0.7)");
        drawAngleArc(ctx, T, 0, cArg(sum), Math.min(1.3, cMod(sum) * 0.45), "rgba(30, 58, 95, 0.8)");

        drawVecArrow(ctx, T, [0, 0], p, "#0d9488", 2.5);
        drawVecArrow(ctx, T, [0, 0], q, "#c27803", 2.5);
        drawVecArrow(ctx, T, [0, 0], sum, "#1e3a5f", 2.8);

        if (st.showDiff) {
          drawVecArrow(ctx, T, q, p, "#be123c", 2.0, [4, 3]);
          drawVecArrow(ctx, T, [0, 0], diff, "#be123c", 2.0, [4, 3]);
          drawLabelPill(ctx, "p - q", T.toX(diff[0]), T.toY(diff[1]) - 15, "rgba(255,254,251,0.92)", "#be123c", "rgba(190,18,60,0.35)");
        }

        for (const pt of [
          { v: p, label: "P (p)", color: "#0d9488", dy: -16 },
          { v: q, label: "Q (q)", color: "#c27803", dy: -16 },
          { v: sum, label: "R (p + q)", color: "#1e3a5f", dy: -16 }
        ]) {
          ctx.save();
          ctx.fillStyle = pt.color;
          ctx.strokeStyle = "#fffefb";
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(T.toX(pt.v[0]), T.toY(pt.v[1]), 5.5, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.restore();
          drawLabelPill(ctx, pt.label, T.toX(pt.v[0]), T.toY(pt.v[1]) + pt.dy, "rgba(255,254,251,0.93)", pt.color, "rgba(226,221,210,0.9)");
        }
      } else if (state.mode === "muldiv") {
        const st = state.muldiv;
        const z = [st.zx, st.zy];
        const wVec = polarToCart(st.rw, st.degW);
        const zw = cMul(z, wVec);
        const zConj = [z[0], -z[1]];

        // Modulus circles
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.1;
        ctx.strokeStyle = "rgba(13, 148, 136, 0.35)";
        ctx.beginPath(); ctx.arc(T.cx, T.cy, cMod(z) * T.scale, 0, TAU); ctx.stroke();
        ctx.strokeStyle = "rgba(30, 58, 95, 0.35)";
        ctx.beginPath(); ctx.arc(T.cx, T.cy, cMod(zw) * T.scale, 0, TAU); ctx.stroke();
        ctx.restore();

        const angZ = cArg(z);
        const phi = (st.degW * Math.PI) / 180;
        drawAngleArc(ctx, T, angZ, angZ + phi, Math.min(cMod(z), cMod(zw), 2.0) * 0.55, "#c27803");

        if (st.showConj) {
          ctx.save();
          ctx.strokeStyle = "rgba(190, 18, 60, 0.35)";
          ctx.setLineDash([3, 3]);
          ctx.beginPath(); ctx.moveTo(T.toX(z[0]), T.toY(z[1])); ctx.lineTo(T.toX(zConj[0]), T.toY(zConj[1])); ctx.stroke();
          ctx.restore();
          drawVecArrow(ctx, T, [0, 0], zConj, "#be123c", 2.0, [4, 3]);
          drawLabelPill(ctx, "z*", T.toX(zConj[0]) + 16, T.toY(zConj[1]) + 12, "rgba(255,254,251,0.92)", "#be123c", "rgba(190,18,60,0.35)");
        }

        drawVecArrow(ctx, T, [0, 0], z, "#0d9488", 2.6);
        drawVecArrow(ctx, T, [0, 0], zw, "#1e3a5f", 2.8);

        for (const pt of [
          { v: z, label: "z", color: "#0d9488", dy: -16 },
          { v: zw, label: "zw", color: "#1e3a5f", dy: -16 }
        ]) {
          ctx.save();
          ctx.fillStyle = pt.color;
          ctx.strokeStyle = "#fffefb";
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(T.toX(pt.v[0]), T.toY(pt.v[1]), 5.5, 0, TAU); ctx.fill(); ctx.stroke();
          ctx.restore();
          drawLabelPill(ctx, pt.label, T.toX(pt.v[0]), T.toY(pt.v[1]) + pt.dy, "rgba(255,254,251,0.93)", pt.color, "rgba(226,221,210,0.9)");
        }
      } else if (state.roots.subMode === "powers") {
        const st = state.roots;
        const pts = [];
        for (let k = 1; k <= 6; k++) {
          const r = Math.pow(st.pzR, k);
          const ang = (k * st.pzDeg * Math.PI) / 180;
          pts.push([r * Math.cos(ang), r * Math.sin(ang), k]);
        }
        ctx.save();
        ctx.strokeStyle = "rgba(30, 58, 95, 0.35)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(T.cx, T.cy);
        for (const p of pts) ctx.lineTo(T.toX(p[0]), T.toY(p[1]));
        ctx.stroke();
        ctx.restore();

        for (const [x, y, k] of pts) {
          drawVecArrow(ctx, T, [0, 0], [x, y], k === 1 ? "#0d9488" : "#1e3a5f", k === 1 ? 2.6 : 1.7);
          ctx.save();
          ctx.fillStyle = k === 1 ? "#0d9488" : "#1e3a5f";
          ctx.beginPath(); ctx.arc(T.toX(x), T.toY(y), 4.5, 0, TAU); ctx.fill();
          ctx.restore();
          drawLabelPill(ctx, k === 1 ? "z" : `z^${k}`, T.toX(x), T.toY(y) - 14, "rgba(255,254,251,0.9)", k === 1 ? "#0d9488" : "#1e3a5f", "rgba(226,221,210,0.85)");
        }
      } else {
        const st = state.roots;
        const roots = computeNthRoots(st.cR, st.cDeg, st.n);
        const mod = roots[0].mod;
        ctx.save();
        ctx.strokeStyle = "rgba(13, 148, 136, 0.38)";
        ctx.setLineDash([4, 4]);
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.arc(T.cx, T.cy, mod * T.scale, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.strokeStyle = "rgba(30, 58, 95, 0.45)";
        ctx.fillStyle = "rgba(30, 58, 95, 0.06)";
        ctx.beginPath();
        roots.forEach((rt, idx) => {
          const px = T.toX(rt.re), py = T.toY(rt.im);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        for (const rt of roots) {
          drawVecArrow(ctx, T, [0, 0], [rt.re, rt.im], "#0d9488", 2.1);
          drawLabelPill(ctx, `z${rt.k + 1}`, T.toX(rt.re), T.toY(rt.im) - 14, "rgba(255,254,251,0.92)", "#0d9488", "rgba(13,148,136,0.35)");
        }
      }
    }

    function buildSlider(id, label, min, max, step, val, unit = "") {
      return `
        <div class="param-group">
          <label for="${id}">${label}</label>
          <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
          <span class="param-val" id="${id}-val">${fmtClean(val, 2)}${unit}</span>
        </div>
      `;
    }

    function renderControls() {
      el.modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.cxMode === state.mode));

      if (state.mode === "addsub") {
        const st = state.addsub;
        el.paramStrip.innerHTML =
          buildSlider("cx-rp", "|p|", 0.5, 4.0, 0.25, st.rp) +
          buildSlider("cx-dp", "arg(p)", -180, 180, 5, st.degP, "°") +
          buildSlider("cx-rq", "|q|", 0.5, 4.0, 0.25, st.rq) +
          buildSlider("cx-dq", "arg(q)", -180, 180, 5, st.degQ, "°") +
          `<button type="button" class="btn sm" id="cx-make-rhombus">Set |p| = |q| (rhombus)</button>`;

        el.headerControls.innerHTML = `
          <label class="toggle-check"><input type="checkbox" id="cx-tg-para" ${st.showParallelogram ? "checked" : ""}/><span>Parallelogram</span></label>
          <label class="toggle-check"><input type="checkbox" id="cx-tg-diff" ${st.showDiff ? "checked" : ""}/><span>Show p &minus; q</span></label>
        `;
        el.headerControls.querySelector("#cx-tg-para").onchange = (e) => { st.showParallelogram = e.target.checked; renderDynamic(); };
        el.headerControls.querySelector("#cx-tg-diff").onchange = (e) => { st.showDiff = e.target.checked; renderDynamic(); };
        container.querySelector("#cx-make-rhombus").onclick = () => { st.rq = st.rp; renderAll(); };

        const bind = (id, key, unit = "") => {
          const inp = container.querySelector(`#${id}`);
          inp.oninput = () => {
            st[key] = parseFloat(inp.value);
            container.querySelector(`#${id}-val`).textContent = `${fmtClean(st[key], 2)}${unit}`;
            renderDynamic();
          };
        };
        bind("cx-rp", "rp"); bind("cx-dp", "degP", "°");
        bind("cx-rq", "rq"); bind("cx-dq", "degQ", "°");
      } else if (state.mode === "muldiv") {
        const st = state.muldiv;
        el.paramStrip.innerHTML =
          buildSlider("cx-zx", "Re(z)", -3.5, 3.5, 0.25, st.zx) +
          buildSlider("cx-zy", "Im(z)", -3.5, 3.5, 0.25, st.zy) +
          buildSlider("cx-rw", "|w|", 0.5, 2.5, 0.1, st.rw) +
          buildSlider("cx-dw", "arg(w)", -180, 180, 5, st.degW, "°");
        el.headerControls.innerHTML = `
          <button type="button" class="btn sm" data-w-preset="90">&times; i (+90&deg;)</button>
          <button type="button" class="btn sm" data-w-preset="180">&times; (&minus;1) (180&deg;)</button>
          <button type="button" class="btn sm" data-w-preset="-90">&times; (&minus;i) (&minus;90&deg;)</button>
          <label class="toggle-check"><input type="checkbox" id="cx-tg-conj" ${st.showConj ? "checked" : ""}/><span>Show z*</span></label>
        `;
        el.headerControls.querySelectorAll("[data-w-preset]").forEach((b) => {
          b.onclick = () => { st.rw = 1.0; st.degW = parseFloat(b.dataset.wPreset); renderAll(); };
        });
        el.headerControls.querySelector("#cx-tg-conj").onchange = (e) => { st.showConj = e.target.checked; renderDynamic(); };

        const bind = (id, key, unit = "") => {
          const inp = container.querySelector(`#${id}`);
          inp.oninput = () => {
            st[key] = parseFloat(inp.value);
            container.querySelector(`#${id}-val`).textContent = `${fmtClean(st[key], 2)}${unit}`;
            renderDynamic();
          };
        };
        bind("cx-zx", "zx"); bind("cx-zy", "zy");
        bind("cx-rw", "rw"); bind("cx-dw", "degW", "°");
      } else {
        const st = state.roots;
        el.headerControls.innerHTML = `
          <div class="segmented">
            <button type="button" class="seg-btn ${st.subMode === "nth" ? "active" : ""}" data-rm="nth" style="padding:4px 9px;font-size:12px;">nth roots of c</button>
            <button type="button" class="seg-btn ${st.subMode === "powers" ? "active" : ""}" data-rm="powers" style="padding:4px 9px;font-size:12px;"><span>Powers z<sup>k</sup></span></button>
          </div>
        `;
        el.headerControls.querySelectorAll("[data-rm]").forEach((b) => {
          b.onclick = () => { st.subMode = b.dataset.rm; renderAll(); };
        });

        if (st.subMode === "nth") {
          el.paramStrip.innerHTML =
            buildSlider("cx-n", "n", 3, 6, 1, st.n) +
            buildSlider("cx-cr", "|c|", 1, 8, 0.5, st.cR) +
            buildSlider("cx-cd", "arg(c)", -180, 180, 15, st.cDeg, "°");
          const bind = (id, key, unit = "") => {
            const inp = container.querySelector(`#${id}`);
            inp.oninput = () => {
              st[key] = parseFloat(inp.value);
              container.querySelector(`#${id}-val`).textContent = `${fmtClean(st[key], 2)}${unit}`;
              renderDynamic();
            };
          };
          bind("cx-n", "n"); bind("cx-cr", "cR"); bind("cx-cd", "cDeg", "°");
        } else {
          el.paramStrip.innerHTML =
            buildSlider("cx-pzr", "|z|", 0.7, 1.4, 0.05, st.pzR) +
            buildSlider("cx-pzd", "arg(z)", -90, 90, 5, st.pzDeg, "°");
          const bind = (id, key, unit = "") => {
            const inp = container.querySelector(`#${id}`);
            inp.oninput = () => {
              st[key] = parseFloat(inp.value);
              container.querySelector(`#${id}-val`).textContent = `${fmtClean(st[key], 2)}${unit}`;
              renderDynamic();
            };
          };
          bind("cx-pzr", "pzR"); bind("cx-pzd", "pzDeg", "°");
        }
      }
    }

    function renderMath() {
      el.canvas.style.cursor = state.mode === "roots" ? "default" : (state.dragging ? "grabbing" : "grab");
      if (state.mode === "addsub") {
        const st = state.addsub;
        const p = polarToCart(st.rp, st.degP);
        const q = polarToCart(st.rq, st.degQ);
        const sum = [p[0] + q[0], p[1] + q[1]];
        const argP = normArg((st.degP * Math.PI) / 180);
        const argQ = normArg((st.degQ * Math.PI) / 180);
        const argS = cArg(sum);
        const isRhombus = Math.abs(st.rp - st.rq) < 0.05;

        el.badgeMode.textContent = isRhombus ? "Rhombus (|p| = |q|)" : "Parallelogram";
        el.canvasTitle.textContent = "Argand diagram: vector addition and rhombus";
        el.statusBadge.textContent = isRhombus ? "OPRQ is a rhombus" : "OPRQ is a parallelogram";
        el.coordChip.textContent = "Drag P or Q on the diagram";
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>p</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--amber);"></span>q</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--accent);"></span>p + q</span>
        `;

        el.metricsBox.innerHTML = `
          <div class="explore-metrics">
            <div class="mini-metric"><div class="k">arg(p)</div><div class="v">${fmtRadPi(argP)}</div></div>
            <div class="mini-metric"><div class="k">arg(q)</div><div class="v">${fmtRadPi(argQ)}</div></div>
            <div class="mini-metric ${isRhombus ? "ok" : ""}"><div class="k">arg(p + q)</div><div class="v">${fmtRadPi(argS)}</div></div>
          </div>
        `;
        el.katexMain.innerHTML = renderTexString(
          `p = ${cTex(p)}, \\quad q = ${cTex(q)}, \\quad p + q = ${cTex(sum)}`,
          true
        );
        if (isRhombus && cMod(sum) > 1e-3) {
          el.katexDetail.innerHTML = renderTexString(
            `|p| = |q| = ${fmtClean(st.rp, 2)} \\implies \\arg(p + q) = ${fmtRadPi(argS)} \\text{ bisects } \\angle POQ`,
            true
          );
          el.insight.innerHTML = `Because |<em>p</em>| = |<em>q</em>|, parallelogram <em>OPRQ</em> is a rhombus and its diagonal <em>OR</em> bisects angle <em>POQ</em>.`;
        } else {
          el.katexDetail.innerHTML = renderTexString(
            `|p + q| = ${cMod(sum).toFixed(2)}, \\quad \\arg(p + q) = ${fmtRadPi(argS)}`,
            true
          );
          el.insight.innerHTML = `Complex addition works like 2D vector addition, forming parallelogram <em>OPRQ</em>. Click <strong>Set |p| = |q| (rhombus)</strong> to make diagonal <em>p + q</em> bisect the angle.`;
        }
      } else if (state.mode === "muldiv") {
        const st = state.muldiv;
        const z = [st.zx, st.zy];
        const wVec = polarToCart(st.rw, st.degW);
        const zw = cMul(z, wVec);
        const argZ = cArg(z);
        const argW = normArg((st.degW * Math.PI) / 180);
        const argZW = cArg(zw);

        el.badgeMode.textContent = "Multiply and rotate";
        el.canvasTitle.textContent = "Argand diagram: multiplication, rotation and conjugate";
        el.statusBadge.textContent = `|zw| = ${cMod(zw).toFixed(2)}`;
        el.coordChip.textContent = "Drag z on the diagram";
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>z</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--accent);"></span>zw</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--rose);"></span>z* (conjugate)</span>
        `;

        el.metricsBox.innerHTML = `
          <div class="explore-metrics">
            <div class="mini-metric"><div class="k">|z| to |zw|</div><div class="v">${cMod(z).toFixed(2)} &rarr; ${cMod(zw).toFixed(2)}</div></div>
            <div class="mini-metric"><div class="k">Rotation arg(w)</div><div class="v">${fmtRadPi(argW)}</div></div>
            <div class="mini-metric ok"><div class="k">arg(zw)</div><div class="v">${fmtRadPi(argZW)}</div></div>
          </div>
        `;
        el.katexMain.innerHTML = renderTexString(
          `z = ${cTex(z)}, \\quad w = ${fmtClean(st.rw, 2)}\\mathrm{e}^{\\mathrm{i}(${fmtRadPi(argW)})}, \\quad zw = ${cTex(zw)}`,
          true
        );
        el.katexDetail.innerHTML = renderTexString(
          `|zw| = |z||w| = ${cMod(zw).toFixed(2)}, \\quad \\arg(zw) \\equiv \\arg(z) + \\arg(w) = ${fmtRadPi(argZW)}`,
          true
        );
        el.insight.innerHTML = `Multiplying by <em>w</em> scales the modulus by |<em>w</em>| and rotates anticlockwise by arg(<em>w</em>) (so multiplying by i rotates +90&deg;). Complex conjugation <em>z</em>* reflects across the real axis.`;
      } else if (state.roots.subMode === "nth") {
        const st = state.roots;
        const roots = computeNthRoots(st.cR, st.cDeg, st.n);
        const alpha = normArg((st.cDeg * Math.PI) / 180);
        el.badgeMode.textContent = `${st.n}th roots`;
        el.canvasTitle.textContent = `Argand diagram: ${st.n}th roots of c`;
        el.statusBadge.textContent = `Spacing = ${fmtRadPi(TAU / st.n)}`;
        el.coordChip.textContent = `Regular ${st.n}-gon on radius ${roots[0].mod.toFixed(2)}`;
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span><span>${st.n} roots z<sub>k</sub></span></span>
          <span class="legend-item"><span>Radius |c|<sup>1/${st.n}</sup> = ${roots[0].mod.toFixed(2)}</span></span>
        `;
        el.metricsBox.innerHTML = `
          <div class="explore-metrics">
            <div class="mini-metric"><div class="k">Root modulus</div><div class="v">${roots[0].mod.toFixed(3)}</div></div>
            <div class="mini-metric ok"><div class="k">Angular step</div><div class="v">${fmtRadPi(TAU / st.n)}</div></div>
            <div class="mini-metric"><div class="k">Sum of roots</div><div class="v">0</div></div>
          </div>
        `;
        el.katexMain.innerHTML = renderTexString(
          `z^${st.n} = ${fmtClean(st.cR, 2)}\\mathrm{e}^{\\mathrm{i}(${fmtRadPi(alpha)})}`,
          true
        );
        el.katexDetail.innerHTML = renderTexString(
          `z_k = ${roots[0].mod.toFixed(2)}\\exp\\!\\left(\\mathrm{i}\\frac{\\alpha + 2\\pi k}{${st.n}}\\right), \\quad k = 0, \\dots, ${st.n - 1}`,
          true
        );
        el.insight.innerHTML = `All ${st.n} roots sit on the circle of radius |<em>c</em>|<sup>1/${st.n}</sup>, spaced evenly by 2&pi;/${st.n}, forming a regular ${st.n}-gon centered at the origin (so their sum is 0).`;
      } else {
        const st = state.roots;
        const argZ = normArg((st.pzDeg * Math.PI) / 180);
        el.badgeMode.textContent = "Powers z^k";
        el.canvasTitle.textContent = "Argand diagram: powers z^1 to z^6";
        el.statusBadge.textContent = `|z^6| = ${Math.pow(st.pzR, 6).toFixed(2)}`;
        el.coordChip.textContent = st.pzR > 1 ? "Spirals outward" : st.pzR < 1 ? "Spirals inward" : "Stays on unit circle";
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>z</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--accent);"></span>z&sup2; to z&#8310;</span>
        `;
        el.metricsBox.innerHTML = `
          <div class="explore-metrics">
            <div class="mini-metric"><div class="k">|z|</div><div class="v">${st.pzR.toFixed(2)}</div></div>
            <div class="mini-metric"><div class="k">arg(z)</div><div class="v">${fmtRadPi(argZ)}</div></div>
            <div class="mini-metric ok"><div class="k">arg(z^3)</div><div class="v">${fmtRadPi(normArg(3 * argZ))}</div></div>
          </div>
        `;
        el.katexMain.innerHTML = renderTexString(
          `z^k = |z|^k \\mathrm{e}^{\\mathrm{i}k\\theta}, \\quad |z| = ${st.pzR.toFixed(2)}, \\; \\theta = ${fmtRadPi(argZ)}`,
          true
        );
        el.katexDetail.innerHTML = renderTexString(
          `|z^k| = ${st.pzR.toFixed(2)}^k, \\quad \\arg(z^k) \\equiv k\\theta \\pmod{2\\pi}`,
          true
        );
        el.insight.innerHTML = `By De Moivre's theorem, each higher power multiplies the angle by <em>k</em> and raises the distance from <em>O</em> to the power <em>k</em>.`;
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
      el.njcStem.innerHTML = renderMathMarkup(
        "<strong>Do not use a calculator in answering this question.</strong><br>The complex number $w$ is such that $w = \\mathrm{i} - \\sqrt{3}$."
      );
      el.njcPrompt.innerHTML = renderMathMarkup(
        "Find $|w|$ and $\\arg(w)$ in exact form. By representing $w$, $-w$ and $2 - w$ on an Argand diagram, find $\\arg(2 - w)$ exactly."
      );
      el.njcSol.innerHTML = renderMathMarkup(
        `$|w| = \\sqrt{(-\\sqrt{3})^2 + 1^2} = 2$. Since $w = -\\sqrt{3} + \\mathrm{i}$ lies in the 2nd quadrant, $\\arg(w) = \\pi - \\frac{\\pi}{6} = \\frac{5\\pi}{6}$.<br>` +
        `Then $-w = \\sqrt{3} - \\mathrm{i}$ has modulus $2$ and argument $-\\frac{\\pi}{6}$. Adding $2 + 0\\mathrm{i}$ (modulus $2$, argument $0$) forms a rhombus where $2 - w$ bisects the angle between $2$ and $-w$:<br>` +
        `$$\\arg(2 - w) = \\frac{1}{2}\\left(0 + \\left(-\\frac{\\pi}{6}\\right)\\right) = -\\frac{\\pi}{12}$$`
      );
    }

    // Direct canvas dragging for addsub and muldiv
    el.canvas.addEventListener("pointerdown", (e) => {
      if (state.mode === "roots") return;
      const rect = el.canvas.getBoundingClientRect();
      const T = getFrame(rect.width, rect.height);
      const [wx, wy] = T.toWorld(e.clientX - rect.left, e.clientY - rect.top);
      if (state.mode === "addsub") {
        const p = polarToCart(state.addsub.rp, state.addsub.degP);
        const q = polarToCart(state.addsub.rq, state.addsub.degQ);
        const dp = Math.hypot(wx - p[0], wy - p[1]);
        const dq = Math.hypot(wx - q[0], wy - q[1]);
        if (Math.min(dp, dq) < 0.75) {
          state.dragging = dp <= dq ? "p" : "q";
          el.canvas.setPointerCapture(e.pointerId);
        }
      } else if (state.mode === "muldiv") {
        const dz = Math.hypot(wx - state.muldiv.zx, wy - state.muldiv.zy);
        if (dz < 0.75) {
          state.dragging = "z";
          el.canvas.setPointerCapture(e.pointerId);
        }
      }
    });
    el.canvas.addEventListener("pointermove", (e) => {
      if (!state.dragging) return;
      const rect = el.canvas.getBoundingClientRect();
      const T = getFrame(rect.width, rect.height);
      const [wx, wy] = T.toWorld(e.clientX - rect.left, e.clientY - rect.top);
      if (state.dragging === "p" || state.dragging === "q") {
        const r = Math.max(0.5, Math.min(4.0, Math.round(Math.hypot(wx, wy) * 4) / 4));
        const deg = Math.round(((Math.atan2(wy, wx) * 180) / Math.PI) / 5) * 5;
        if (state.dragging === "p") { state.addsub.rp = r; state.addsub.degP = deg; }
        else { state.addsub.rq = r; state.addsub.degQ = deg; }
        renderAll();
      } else if (state.dragging === "z") {
        state.muldiv.zx = Math.max(-3.5, Math.min(3.5, Math.round(wx * 4) / 4));
        state.muldiv.zy = Math.max(-3.5, Math.min(3.5, Math.round(wy * 4) / 4));
        renderAll();
      }
    });
    const endDrag = () => { state.dragging = null; };
    el.canvas.addEventListener("pointerup", endDrag);
    el.canvas.addEventListener("pointercancel", endDrag);

    el.modeBtns.forEach((b) => { b.onclick = () => { state.mode = b.dataset.cxMode; renderAll(); }; });

    el.randomize.onclick = () => {
      const rStep = (lo, hi, st) => lo + Math.floor(Math.random() * Math.round((hi - lo) / st + 1)) * st;
      if (state.mode === "addsub") {
        state.addsub.rp = rStep(1.0, 3.5, 0.5);
        state.addsub.rq = Math.random() < 0.5 ? state.addsub.rp : rStep(1.0, 3.5, 0.5);
        state.addsub.degP = rStep(-150, 150, 15);
        state.addsub.degQ = rStep(-150, 150, 15);
      } else if (state.mode === "muldiv") {
        state.muldiv.zx = rStep(-2.5, 2.5, 0.5) || 1.5;
        state.muldiv.zy = rStep(-2.5, 2.5, 0.5) || 1.0;
        state.muldiv.rw = rStep(0.6, 2.0, 0.2);
        state.muldiv.degW = rStep(-150, 150, 15);
      } else if (state.roots.subMode === "nth") {
        state.roots.n = 3 + Math.floor(Math.random() * 4);
        state.roots.cR = rStep(1, 8, 1);
        state.roots.cDeg = rStep(-150, 150, 30);
      } else {
        state.roots.pzR = rStep(0.8, 1.3, 0.1);
        state.roots.pzDeg = rStep(20, 65, 5);
      }
      renderAll();
    };

    el.reset.onclick = () => {
      if (state.mode === "addsub") Object.assign(state.addsub, { rp: 2.0, degP: 45, rq: 2.0, degQ: 120 });
      else if (state.mode === "muldiv") Object.assign(state.muldiv, { zx: 2.0, zy: 1.0, rw: 1.4, degW: 90 });
      else Object.assign(state.roots, { cR: 4.0, cDeg: 90, n: 4, pzR: 1.2, pzDeg: 35 });
      renderAll();
    };

    el.njcLoad.onclick = () => {
      state.mode = "addsub";
      state.addsub.rp = 2.0;
      state.addsub.degP = 0;
      state.addsub.rq = 2.0;
      state.addsub.degQ = -30;
      state.addsub.showParallelogram = true;
      state.addsub.showDiff = false;
      renderAll();
      el.canvas.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    el.njcCheck.onclick = () => {
      const m = evalMathInput(el.njcMod.value);
      const aw = evalMathInput(el.njcArgW.value);
      const a2w = evalMathInput(el.njcArg2W.value);
      const close = (u, v) => Number.isFinite(u) && Math.abs(u - v) < 1e-3;
      const ok = close(m, 2) && close(aw, (5 * Math.PI) / 6) && close(a2w, -Math.PI / 12);
      el.njcFb.innerHTML = ok
        ? `<span class="feedback-pill ok"><span>Correct. |w| = 2, arg(w) = 5&pi;/6, arg(2 &minus; w) = &minus;&pi;/12</span></span>`
        : `<span class="feedback-pill bad"><span>Check quadrant of w (&minus;&radic;3 + i) and bisect the angle between 2 and &minus;w.</span></span>`;
    };

    el.njcToggleSol.onclick = () => {
      const show = el.njcSol.hidden;
      el.njcSol.hidden = !show;
      el.njcToggleSol.textContent = show ? "Hide worked solution" : "Show worked solution";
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

  L.register("complex", {
    title: "Complex numbers: Argand diagram",
    mount,
    selfChecks: (check) => {
      // Rhombus bisector check: NJC 2 - w = (2 + sqrt(3)) - i
      const p = polarToCart(2, 0);
      const q = polarToCart(2, -30); // -w = sqrt(3) - i
      const sum = [p[0] + q[0], p[1] + q[1]];
      check("NJC 2025 P2 Q1 arg(2 - w) == -pi/12", Math.abs(cArg(sum) - (-Math.PI / 12)) < 1e-9);

      // Multiply & rotate check: |(2+i)(1.4 e^{i pi/2})| and arg
      const z = [2, 1];
      const wVec = polarToCart(1.4, 90);
      const zw = cMul(z, wVec);
      check("Lab3 |zw| == |z||w|", Math.abs(cMod(zw) - cMod(z) * 1.4) < 1e-9);
      check("Lab3 arg(zw) == arg(z) + pi/2", Math.abs(normArg(cArg(zw) - (cArg(z) + Math.PI / 2))) < 1e-9);

      // nth roots sum to zero
      const roots = computeNthRoots(5, 60, 5);
      const sumRe = roots.reduce((acc, r) => acc + r.re, 0);
      const sumIm = roots.reduce((acc, r) => acc + r.im, 0);
      check("Lab3 5th roots sum to 0", Math.hypot(sumRe, sumIm) < 1e-9);
    }
  });
})();
