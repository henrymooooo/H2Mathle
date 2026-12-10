(() => {
  "use strict";

  const L = (typeof window !== "undefined" ? window : globalThis).H2Labs;
  const {
    TAU, renderTexString, renderMathMarkup, evalMathInput,
    compileVarExpr, exprToTex,
    fmtClean, fitCanvas, drawArrowHead, drawLabelPill
  } = L;

  const ORDER_CURVES = {
    quad: {
      label: "Quadratic: (x - 1)² - 1",
      tex: "f(x) = (x - 1)^2 - 1",
      fn: (x) => (x - 1) * (x - 1) - 1,
      refX: 1,
      refLabel: "Vertex"
    },
    cubic: {
      label: "Cubic: 0.25x³ - x",
      tex: "f(x) = 0.25x^3 - x",
      fn: (x) => 0.25 * x * x * x - x,
      refX: 2,
      refLabel: "Root"
    },
    bump: {
      label: "Bell curve: 3e^{-0.6(x-1)²} - 0.5",
      tex: "f(x) = 3\\mathrm{e}^{-0.6(x-1)^2} - 0.5",
      fn: (x) => 3 * Math.exp(-0.6 * (x - 1) * (x - 1)) - 0.5,
      refX: 1,
      refLabel: "Peak"
    },
    rat: {
      label: "Rational: 2/(x - 1)",
      tex: "f(x) = \\frac{2}{x - 1}",
      fn: (x) => (Math.abs(x - 1) < 1e-4 ? NaN : 2 / (x - 1)),
      refX: 2,
      refLabel: "Point"
    }
  };

  function getDerivedBase(kind, h, k) {
    if (kind === "quad") {
      return {
        label: "Quadratic: (x - h)² + k",
        tex: `f(x) = (x - ${fmtClean(h, 1)})^2 ${k >= 0 ? "+" : "-"} ${fmtClean(Math.abs(k), 1)}`,
        fn: (x) => (x - h) * (x - h) + k,
        asymX: []
      };
    }
    if (kind === "cubic") {
      return {
        label: "Cubic: 0.25(x - h)³ - (x - h) + k",
        tex: `f(x) = 0.25(x - ${fmtClean(h, 1)})^3 - (x - ${fmtClean(h, 1)}) ${k >= 0 ? "+" : "-"} ${fmtClean(Math.abs(k), 1)}`,
        fn: (x) => 0.25 * Math.pow(x - h, 3) - (x - h) + k,
        asymX: []
      };
    }
    if (kind === "rat") {
      return {
        label: "Rational: 2/(x - h) + k",
        tex: `f(x) = \\frac{2}{x - ${fmtClean(h, 1)}} ${k >= 0 ? "+" : "-"} ${fmtClean(Math.abs(k), 1)}`,
        fn: (x) => (Math.abs(x - h) < 1e-4 ? NaN : 2 / (x - h) + k),
        asymX: [h]
      };
    }
    // ACJC 2025 P1 Q2: (2x^2 + 4x + c)/(x + 1) = 2x + 2 + (c - 2)/(x + 1)
    const c = k;
    return {
      label: "ACJC rational: (2x² + 4x + c)/(x + 1)",
      tex: `y = \\frac{2x^2 + 4x ${c >= 0 ? "+" : "-"} ${fmtClean(Math.abs(c), 1)}}{x + 1} = 2x + 2 + \\frac{${fmtClean(c - 2, 1)}}{x + 1}`,
      fn: (x) => (Math.abs(x + 1) < 1e-4 ? NaN : (2 * x * x + 4 * x + c) / (x + 1)),
      asymX: [-1],
      oblique: (x) => 2 * x + 2,
      cVal: c
    };
  }

  function numDeriv(fn, x) {
    const h = 1e-4;
    const y1 = fn(x + h), y0 = fn(x - h);
    if (!Number.isFinite(y1) || !Number.isFinite(y0)) return NaN;
    return (y1 - y0) / (2 * h);
  }

  function mount(container) {
    container.innerHTML = `
      <div class="card controls-band">
        <div class="controls-top">
          <div class="segmented" role="tablist" aria-label="Graph transformation modes">
            <button type="button" class="seg-btn active" data-gr-mode="order">1. Order of transformations f(ax + b)</button>
            <button type="button" class="seg-btn" data-gr-mode="derived">2. Derived curves (1/f, |f|, f(|x|), f', y&sup2;)</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label class="toggle-check">
              <input type="checkbox" id="gr-custom-toggle" />
              <span>Custom equation</span>
            </label>
            <button type="button" class="btn" id="gr-randomize">Randomize</button>
            <button type="button" class="btn sm" id="gr-reset">Reset</button>
          </div>
        </div>
        <div class="param-strip" id="gr-param-strip"></div>
      </div>

      <div class="stage-vec">
        <section class="card">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title" id="gr-canvas-title">Transformation plot</h2>
              <span class="badge accent" id="gr-badge-mode">f(ax + b)</span>
            </div>
            <div class="panel-controls" id="gr-header-controls"></div>
          </div>
          <div class="canvas-stage tall">
            <canvas id="gr-canvas"></canvas>
            <div class="canvas-chip chip-tr" id="gr-hover-chip">Hover plot to inspect coordinates</div>
          </div>
          <div class="legend-bar" id="gr-legend"></div>
        </section>

        <section class="card vec-math-panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title">Live working</h2>
            </div>
            <span class="badge" id="gr-status-badge">Step by step</span>
          </div>
          <div class="vec-math-body">
            <div class="explore-box" id="gr-step-box"></div>
            <div class="katex-box compact" id="gr-katex-main"></div>
            <div class="katex-box compact" id="gr-katex-detail"></div>
            <div class="insight-callout" id="gr-insight"></div>
          </div>
        </section>
      </div>

      <section class="card prelim-card">
        <div class="prelim-top">
          <div class="prelim-title-wrap">
            <span class="prelim-tag">Prelim example</span>
            <h2 style="margin:0;font-size:1.05rem;">ACJC 2025 Paper 1 Q2</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="prelim-meta">Graphs: asymptotes and stationary points</span>
            <button type="button" class="btn primary sm" id="acjc-gr-load">Load into grapher</button>
          </div>
        </div>
        <p class="prelim-stem" id="acjc-gr-stem"></p>
        <div class="prelim-parts">
          <div class="prelim-part">
            <div class="prelim-prompt" id="acjc-gr-prompt"></div>
            <div class="check-row">
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">d =</span>
              <input type="text" class="ans-input" style="min-width:80px;width:80px;" id="acjc-gr-d" placeholder="e.g. 1" />
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">c &lt;</span>
              <input type="text" class="ans-input" style="min-width:80px;width:80px;" id="acjc-gr-c" placeholder="e.g. 2" />
              <button type="button" class="btn primary sm" id="acjc-gr-check">Check</button>
              <span id="acjc-gr-fb"></span>
            </div>
          </div>
        </div>
        <div>
          <button type="button" class="btn sm" id="acjc-gr-toggle-sol">Show worked solution</button>
        </div>
        <div class="solution-box" id="acjc-gr-solution" hidden></div>
      </section>
    `;

    const A_VALUES = [-2, -1, -0.5, 0.5, 1, 2, 3];
    const state = {
      mode: "order",
      customMode: false,
      customExpr: "(x - 1)^2 - 1",
      order: {
        base: "quad",
        aIdx: 5, // a = 2
        b: 2.0,
        method: "shift-scale", // "shift-scale" | "scale-shift"
        step: 2,               // 0 | 1 | 2
        showWrong: true
      },
      derived: {
        base: "quad",
        transform: "recip", // "recip" | "absf" | "fabs" | "deriv" | "ysq"
        h: 1.0,
        k: -1.0,
        hoverX: null
      }
    };

    const el = {
      modeBtns: [...container.querySelectorAll("[data-gr-mode]")],
      customToggle: container.querySelector("#gr-custom-toggle"),
      randomize: container.querySelector("#gr-randomize"),
      reset: container.querySelector("#gr-reset"),
      paramStrip: container.querySelector("#gr-param-strip"),
      canvasTitle: container.querySelector("#gr-canvas-title"),
      badgeMode: container.querySelector("#gr-badge-mode"),
      headerControls: container.querySelector("#gr-header-controls"),
      canvas: container.querySelector("#gr-canvas"),
      hoverChip: container.querySelector("#gr-hover-chip"),
      legend: container.querySelector("#gr-legend"),
      statusBadge: container.querySelector("#gr-status-badge"),
      stepBox: container.querySelector("#gr-step-box"),
      katexMain: container.querySelector("#gr-katex-main"),
      katexDetail: container.querySelector("#gr-katex-detail"),
      insight: container.querySelector("#gr-insight"),
      acjcStem: container.querySelector("#acjc-gr-stem"),
      acjcPrompt: container.querySelector("#acjc-gr-prompt"),
      acjcLoad: container.querySelector("#acjc-gr-load"),
      acjcD: container.querySelector("#acjc-gr-d"),
      acjcC: container.querySelector("#acjc-gr-c"),
      acjcCheck: container.querySelector("#acjc-gr-check"),
      acjcFb: container.querySelector("#acjc-gr-fb"),
      acjcToggleSol: container.querySelector("#acjc-gr-toggle-sol"),
      acjcSol: container.querySelector("#acjc-gr-solution")
    };

    function getFrame(w, h) {
      const rangeX = state.mode === "derived" && state.derived.base === "acjc" ? 7 : 6;
      const rangeY = state.mode === "derived" && state.derived.base === "acjc" ? 8 : 5.5;
      const pad = 28;
      const sx = (w - pad * 2) / (2 * rangeX);
      const sy = (h - pad * 2) / (2 * rangeY);
      const scale = Math.min(sx, sy);
      const cx = w * 0.5, cy = h * 0.5;
      return {
        rangeX: (w * 0.5 - 10) / scale,
        rangeY: (h * 0.5 - 10) / scale,
        scale, cx, cy,
        toX: (x) => cx + x * scale,
        toY: (y) => cy - y * scale,
        toWorldX: (px) => (px - cx) / scale,
        toWorldY: (py) => (cy - py) / scale
      };
    }

    function plotCurve(ctx, T, fn, color, width = 2.4, dash = null, jumpLimit = 14) {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      if (dash) ctx.setLineDash(dash);
      const N = 420;
      const xMin = -T.rangeX, xMax = T.rangeX;
      let penDown = false;
      let prevY = NaN;
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const x = xMin + ((xMax - xMin) * i) / N;
        const y = fn(x);
        if (!Number.isFinite(y) || Math.abs(y) > T.rangeY + 2 || (Number.isFinite(prevY) && Math.abs(y - prevY) > jumpLimit)) {
          penDown = false;
          prevY = y;
          continue;
        }
        const px = T.toX(x), py = T.toY(y);
        if (!penDown) {
          ctx.moveTo(px, py);
          penDown = true;
        } else {
          ctx.lineTo(px, py);
        }
        prevY = y;
      }
      ctx.stroke();
      ctx.restore();
    }

    function drawAxes(ctx, T, w, h) {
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
      for (let gx = -Math.floor(T.rangeX); gx <= Math.floor(T.rangeX); gx += 2) {
        if (gx !== 0) ctx.fillText(String(gx), T.toX(gx), T.cy + 4);
      }
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      for (let gy = -Math.floor(T.rangeY); gy <= Math.floor(T.rangeY); gy += 2) {
        if (gy !== 0) ctx.fillText(String(gy), T.cx - 5, T.toY(gy));
      }
      ctx.font = "italic 700 12px Georgia, serif";
      ctx.fillStyle = "#1c1b18";
      ctx.textAlign = "right"; ctx.textBaseline = "bottom";
      ctx.fillText("x", w - 10, T.cy - 7);
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText("y", T.cx + 7, 8);
      ctx.restore();
    }

    function getCustomGraphBase() {
      const c = compileVarExpr(state.customExpr, "x");
      if (!c.ok) {
        return { valid: false, error: c.error, fn: () => NaN, tex: "", refX: 0, refLabel: "Ref", asymX: [] };
      }
      return {
        valid: true,
        error: "",
        fn: c.fn,
        tex: `f(x) = ${exprToTex(c.expr)}`,
        refX: 0,
        refLabel: "x=0",
        asymX: []
      };
    }

    function drawCanvas() {
      const fit = fitCanvas(el.canvas);
      if (!fit) return;
      const { ctx, w, h } = fit;
      const T = getFrame(w, h);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fffefb";
      ctx.fillRect(0, 0, w, h);
      drawAxes(ctx, T, w, h);

      if (state.mode === "order") {
        const st = state.order;
        const base = state.customMode ? getCustomGraphBase() : ORDER_CURVES[st.base];
        const a = A_VALUES[st.aIdx];
        const b = st.b;
        if (state.customMode && !base.valid) return;

        // Original y = f(x)
        plotCurve(ctx, T, base.fn, "rgba(118, 111, 99, 0.55)", 1.9, [5, 4]);

        const step1Fn = st.method === "shift-scale"
          ? (x) => base.fn(x + b)
          : (x) => base.fn(a * x);
        const finalFn = (x) => base.fn(a * x + b);
        const wrongFn = (x) => base.fn(a * (x + b));

        if (st.showWrong && st.step === 2 && (Math.abs(a - 1) > 1e-4 && Math.abs(b) > 1e-4)) {
          plotCurve(ctx, T, wrongFn, "rgba(190, 18, 60, 0.65)", 1.9, [4, 4]);
        }

        if (st.step === 1) plotCurve(ctx, T, step1Fn, "#c27803", 2.6);
        else if (st.step === 2) plotCurve(ctx, T, finalFn, "#0d9488", 2.7);

        // Reference point tracking
        const refY = base.fn(base.refX);
        const x0 = base.refX;
        const x1 = st.method === "shift-scale" ? x0 - b : x0 / a;
        const x2 = (x0 - b) / a;
        const ptList = Number.isFinite(refY)
          ? [{ x: x0, y: refY, label: `${base.refLabel} (${fmtClean(x0, 2)}, ${fmtClean(refY, 2)})`, color: "#766f63", dy: -16 }]
          : [];
        if (Number.isFinite(refY) && st.step >= 1) ptList.push({ x: x1, y: refY, label: `Step 1 (${fmtClean(x1, 2)}, ${fmtClean(refY, 2)})`, color: "#c27803", dy: 18 });
        if (Number.isFinite(refY) && st.step === 2) ptList.push({ x: x2, y: refY, label: `Final (${fmtClean(x2, 2)}, ${fmtClean(refY, 2)})`, color: "#0d9488", dy: -36 });

        for (const p of ptList) {
          if (Math.abs(p.x) <= T.rangeX && Math.abs(p.y) <= T.rangeY) {
            ctx.save();
            ctx.fillStyle = p.color;
            ctx.strokeStyle = "#fffefb";
            ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.arc(T.toX(p.x), T.toY(p.y), 4.8, 0, TAU); ctx.fill(); ctx.stroke();
            ctx.restore();
            drawLabelPill(ctx, p.label, T.toX(p.x), T.toY(p.y) + p.dy, "rgba(255,254,251,0.92)", p.color, "rgba(226,221,210,0.9)");
          }
        }
      } else {
        const st = state.derived;
        const base = state.customMode ? getCustomGraphBase() : getDerivedBase(st.base, st.h, st.k);
        if (state.customMode && !base.valid) return;

        // Asymptotes
        ctx.save();
        ctx.strokeStyle = "rgba(190, 18, 60, 0.45)";
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.3;
        for (const ax of base.asymX) {
          ctx.beginPath(); ctx.moveTo(T.toX(ax), 8); ctx.lineTo(T.toX(ax), h - 8); ctx.stroke();
        }
        if (base.oblique) {
          plotCurve(ctx, T, base.oblique, "rgba(30, 58, 95, 0.45)", 1.3, [5, 4]);
        }
        ctx.restore();

        if (!state.customMode && st.base === "acjc") {
          plotCurve(ctx, T, base.fn, "#0d9488", 2.6);
          if (base.cVal > 2) {
            const dx = Math.sqrt((base.cVal - 2) / 2);
            for (const sx of [-1 - dx, -1 + dx]) {
              const sy = base.fn(sx);
              if (Math.abs(sx) <= T.rangeX && Math.abs(sy) <= T.rangeY) {
                ctx.save();
                ctx.fillStyle = "#be123c";
                ctx.beginPath(); ctx.arc(T.toX(sx), T.toY(sy), 5, 0, TAU); ctx.fill();
                ctx.restore();
                drawLabelPill(ctx, `TP (${sx.toFixed(2)}, ${sy.toFixed(2)})`, T.toX(sx), T.toY(sy) - 16, "rgba(255,254,251,0.92)", "#be123c", "rgba(190,18,60,0.35)");
              }
            }
          }
        } else {
          // Base curve in muted dashed
          plotCurve(ctx, T, base.fn, "rgba(118, 111, 99, 0.55)", 1.9, [5, 4]);

          if (st.transform === "recip") {
            // Vertical asymptotes where f(x) = 0
            for (let i = 0; i < 300; i++) {
              const x0 = -T.rangeX + ((2 * T.rangeX) * i) / 300;
              const x1 = -T.rangeX + ((2 * T.rangeX) * (i + 1)) / 300;
              const y0 = base.fn(x0), y1 = base.fn(x1);
              if (Number.isFinite(y0) && Number.isFinite(y1) && y0 * y1 <= 0 && Math.abs(y0 - y1) < 5) {
                const xr = 0.5 * (x0 + x1);
                ctx.save();
                ctx.strokeStyle = "rgba(190, 18, 60, 0.45)";
                ctx.setLineDash([4, 4]);
                ctx.beginPath(); ctx.moveTo(T.toX(xr), 8); ctx.lineTo(T.toX(xr), h - 8); ctx.stroke();
                ctx.restore();
              }
            }
            plotCurve(ctx, T, (x) => {
              const y = base.fn(x);
              return Number.isFinite(y) && Math.abs(y) > 0.04 ? 1 / y : NaN;
            }, "#0d9488", 2.6, null, 10);
          } else if (st.transform === "absf") {
            plotCurve(ctx, T, (x) => { const y = base.fn(x); return Number.isFinite(y) ? Math.abs(y) : NaN; }, "#0d9488", 2.6);
          } else if (st.transform === "fabs") {
            plotCurve(ctx, T, (x) => base.fn(Math.abs(x)), "#0d9488", 2.6);
          } else if (st.transform === "deriv") {
            plotCurve(ctx, T, (x) => numDeriv(base.fn, x), "#c27803", 2.6);
            if (st.hoverX !== null) {
              const hx = st.hoverX;
              const hy = base.fn(hx);
              const sl = numDeriv(base.fn, hx);
              if (Number.isFinite(hy) && Number.isFinite(sl)) {
                plotCurve(ctx, T, (x) => hy + sl * (x - hx), "rgba(13, 148, 136, 0.7)", 1.6, [3, 3]);
                ctx.save();
                ctx.fillStyle = "#0d9488";
                ctx.beginPath(); ctx.arc(T.toX(hx), T.toY(hy), 4.5, 0, TAU); ctx.fill();
                ctx.fillStyle = "#c27803";
                ctx.beginPath(); ctx.arc(T.toX(hx), T.toY(sl), 4.5, 0, TAU); ctx.fill();
                ctx.restore();
              }
            }
          } else {
            plotCurve(ctx, T, (x) => { const y = base.fn(x); return Number.isFinite(y) && y >= 0 ? Math.sqrt(y) : NaN; }, "#0d9488", 2.6);
            plotCurve(ctx, T, (x) => { const y = base.fn(x); return Number.isFinite(y) && y >= 0 ? -Math.sqrt(y) : NaN; }, "#0d9488", 2.6);
          }
        }
      }
    }

    function renderControls() {
      el.modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.grMode === state.mode));
      el.customToggle.checked = state.customMode;
      el.randomize.style.display = state.customMode ? "none" : "";

      if (state.mode === "order") {
        const st = state.order;
        const a = A_VALUES[st.aIdx];
        el.paramStrip.innerHTML = `
          ${state.customMode ? `
            <div class="param-group">
              <label for="gr-custom-expr">f(x) =</label>
              <input type="text" class="eq-input" id="gr-custom-expr" value="${L.escapeHtml(state.customExpr)}" />
              <span class="custom-eq-err" id="gr-custom-err"></span>
            </div>
          ` : `
            <div class="param-group">
              <label for="gr-order-base">Base f(x)</label>
              <select id="gr-order-base">
                ${Object.entries(ORDER_CURVES).map(([k, v]) => `<option value="${k}" ${st.base === k ? "selected" : ""}>${v.label}</option>`).join("")}
              </select>
            </div>
          `}
          <div class="param-group">
            <label for="gr-a">Scale a</label>
            <input type="range" id="gr-a" min="0" max="${A_VALUES.length - 1}" step="1" value="${st.aIdx}" />
            <span class="param-val" id="gr-a-val">${fmtClean(a, 1)}</span>
          </div>
          <div class="param-group">
            <label for="gr-b">Shift b</label>
            <input type="range" id="gr-b" min="-4" max="4" step="0.5" value="${st.b}" />
            <span class="param-val" id="gr-b-val">${fmtClean(st.b, 1)}</span>
          </div>
        `;
        el.headerControls.innerHTML = `
          <label class="toggle-check"><input type="checkbox" id="gr-tg-wrong" ${st.showWrong ? "checked" : ""}/><span>Show wrong-order ghost</span></label>
        `;
        el.headerControls.querySelector("#gr-tg-wrong").onchange = (e) => { st.showWrong = e.target.checked; renderDynamic(); };
        if (state.customMode) {
          container.querySelector("#gr-custom-expr").oninput = (e) => {
            state.customExpr = e.target.value;
            renderDynamic();
          };
        } else {
          container.querySelector("#gr-order-base").onchange = (e) => { st.base = e.target.value; renderDynamic(); };
        }
        container.querySelector("#gr-a").oninput = (e) => {
          st.aIdx = parseInt(e.target.value, 10);
          container.querySelector("#gr-a-val").textContent = fmtClean(A_VALUES[st.aIdx], 1);
          renderDynamic();
        };
        container.querySelector("#gr-b").oninput = (e) => {
          st.b = parseFloat(e.target.value);
          container.querySelector("#gr-b-val").textContent = fmtClean(st.b, 1);
          renderDynamic();
        };
      } else {
        const st = state.derived;
        const isAcjc = !state.customMode && st.base === "acjc";
        el.paramStrip.innerHTML = state.customMode ? `
          <div class="param-group">
            <label for="gr-custom-expr">f(x) =</label>
            <input type="text" class="eq-input" id="gr-custom-expr" value="${L.escapeHtml(state.customExpr)}" />
            <span class="custom-eq-err" id="gr-custom-err"></span>
          </div>
        ` : `
          <div class="param-group">
            <label for="gr-der-base">Base curve</label>
            <select id="gr-der-base">
              <option value="quad" ${st.base === "quad" ? "selected" : ""}>Quadratic: (x - h)² + k</option>
              <option value="cubic" ${st.base === "cubic" ? "selected" : ""}>Cubic: 0.25(x - h)³ - (x - h) + k</option>
              <option value="rat" ${st.base === "rat" ? "selected" : ""}>Rational: 2/(x - h) + k</option>
              <option value="acjc" ${st.base === "acjc" ? "selected" : ""}>ACJC rational: (2x² + 4x + c)/(x + 1)</option>
            </select>
          </div>
          ${isAcjc ? "" : `
            <div class="param-group">
              <label for="gr-h">Shift h</label>
              <input type="range" id="gr-h" min="-2" max="2" step="0.5" value="${st.h}" />
              <span class="param-val" id="gr-h-val">${fmtClean(st.h, 1)}</span>
            </div>
          `}
          <div class="param-group">
            <label for="gr-k">${isAcjc ? "Constant c" : "Shift k"}</label>
            <input type="range" id="gr-k" min="${isAcjc ? -4 : -3}" max="${isAcjc ? 6 : 3}" step="0.5" value="${st.k}" />
            <span class="param-val" id="gr-k-val">${fmtClean(st.k, 1)}</span>
          </div>
        `;
        el.headerControls.innerHTML = isAcjc ? "" : `
          <div class="segmented">
            ${[
              ["recip", "1/f(x)"],
              ["absf", "|f(x)|"],
              ["fabs", "f(|x|)"],
              ["deriv", "f'(x)"],
              ["ysq", "y² = f(x)"]
            ].map(([id, lbl]) => `<button type="button" class="seg-btn ${st.transform === id ? "active" : ""}" data-tr="${id}" style="padding:4px 8px;font-size:12px;">${lbl}</button>`).join("")}
          </div>
        `;
        if (state.customMode) {
          container.querySelector("#gr-custom-expr").oninput = (e) => {
            state.customExpr = e.target.value;
            renderDynamic();
          };
        } else {
          container.querySelector("#gr-der-base").onchange = (e) => {
            st.base = e.target.value;
            if (st.base === "acjc" && (st.k < -4 || st.k > 6)) st.k = 1;
            renderAll();
          };
          const hInp = container.querySelector("#gr-h");
          if (hInp) {
            hInp.oninput = () => {
              st.h = parseFloat(hInp.value);
              container.querySelector("#gr-h-val").textContent = fmtClean(st.h, 1);
              renderDynamic();
            };
          }
          const kInp = container.querySelector("#gr-k");
          kInp.oninput = () => {
            st.k = parseFloat(kInp.value);
            container.querySelector("#gr-k-val").textContent = fmtClean(st.k, 1);
            renderDynamic();
          };
        }
        el.headerControls.querySelectorAll("[data-tr]").forEach((b) => {
          b.onclick = () => { st.transform = b.dataset.tr; renderAll(); };
        });
      }
    }

    function renderMath() {
      const errEl = container.querySelector("#gr-custom-err");
      if (state.mode === "order") {
        const st = state.order;
        const base = state.customMode ? getCustomGraphBase() : ORDER_CURVES[st.base];
        if (errEl) errEl.textContent = state.customMode && !base.valid ? base.error : "";
        if (state.customMode && !base.valid) {
          el.katexMain.innerHTML = "";
          el.katexDetail.innerHTML = "";
          el.statusBadge.textContent = "Check equation";
          return;
        }
        const a = A_VALUES[st.aIdx];
        const b = st.b;
        const bSign = b >= 0 ? `+ ${fmtClean(b, 1)}` : `- ${fmtClean(Math.abs(b), 1)}`;
        const aStr = fmtClean(a, 1);

        el.badgeMode.textContent = st.method === "shift-scale" ? "Shift then scale" : "Scale then shift";
        el.canvasTitle.textContent = "Order of transformations: y = f(ax + b)";
        el.statusBadge.textContent = `Step ${st.step} of 2`;
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--muted);"></span>Original y = f(x)</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>Target y = f(ax + b)</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--rose);"></span>Wrong order f(a(x + b))</span>
        `;

        el.stepBox.innerHTML = `
          <div class="explore-row">
            <strong>Method:</strong>
            <div class="segmented">
              <button type="button" class="seg-btn ${st.method === "shift-scale" ? "active" : ""}" data-gm="shift-scale" style="padding:4px 9px;font-size:12px;">Shift then scale</button>
              <button type="button" class="seg-btn ${st.method === "scale-shift" ? "active" : ""}" data-gm="scale-shift" style="padding:4px 9px;font-size:12px;">Scale then shift</button>
            </div>
          </div>
          <div class="explore-row">
            <strong>Stage:</strong>
            <button type="button" class="btn sm ${st.step === 0 ? "active-pill" : ""}" data-gs="0">0. Original</button>
            <button type="button" class="btn sm ${st.step === 1 ? "active-pill" : ""}" data-gs="1">1. After step 1</button>
            <button type="button" class="btn sm ${st.step === 2 ? "active-pill" : ""}" data-gs="2">2. Final</button>
          </div>
        `;
        el.stepBox.querySelectorAll("[data-gm]").forEach((btn) => {
          btn.onclick = () => { st.method = btn.dataset.gm; renderDynamic(); };
        });
        el.stepBox.querySelectorAll("[data-gs]").forEach((btn) => {
          btn.onclick = () => { st.step = parseInt(btn.dataset.gs, 10); renderDynamic(); };
        });

        el.katexMain.innerHTML = renderTexString(
          `${base.tex} \\longrightarrow y = f(${a === 1 ? "" : aStr}x ${bSign})`,
          true
        );
        const shiftDir = b > 0 ? `${fmtClean(b, 1)} in -x direction` : b < 0 ? `${fmtClean(-b, 1)} in +x direction` : "0 units";
        const scaleFactor = `1/${aStr} = ${fmtClean(1 / a, 2)}`;
        const shift2 = -b / a;
        const shift2Str = shift2 >= 0 ? `${fmtClean(shift2, 2)} in +x` : `${fmtClean(-shift2, 2)} in -x`;

        el.katexDetail.innerHTML = st.method === "shift-scale"
          ? `<div style="font-family:var(--sans);font-size:0.9rem;">
              1. Translate ${shiftDir}: ${renderTexString(`y = f(x ${bSign})`, false)}<br>
              2. Scale parallel to x-axis by factor ${scaleFactor} (reflect in y-axis if negative): ${renderTexString(`y = f(${aStr}x ${bSign})`, false)}
            </div>`
          : `<div style="font-family:var(--sans);font-size:0.9rem;">
              1. Scale parallel to x-axis by factor ${scaleFactor}: ${renderTexString(`y = f(${aStr}x)`, false)}<br>
              2. Translate ${shift2Str} direction: ${renderTexString(`y = f(${aStr}(x ${shift2 >= 0 ? "-" : "+"} ${fmtClean(Math.abs(shift2), 2)})) = f(${aStr}x ${bSign})`, false)}
            </div>`;

        el.insight.innerHTML = `Replacing <em>x</em> with <em>ax</em> after shifting by <em>b</em> gives <em>f(ax + b)</em>. Scaling first and then shifting by <em>b</em> gives <em>f(a(x + b))</em> (the dashed red curve), unless you divide the shift by <em>a</em>.`;
      } else {
        const st = state.derived;
        const base = state.customMode ? getCustomGraphBase() : getDerivedBase(st.base, st.h, st.k);
        if (errEl) errEl.textContent = state.customMode && !base.valid ? base.error : "";
        if (state.customMode && !base.valid) {
          el.katexMain.innerHTML = "";
          el.katexDetail.innerHTML = "";
          el.statusBadge.textContent = "Check equation";
          return;
        }
        if (!state.customMode && st.base === "acjc") {
          const c = base.cVal;
          const hasTP = c > 2;
          el.badgeMode.textContent = hasTP ? "2 stationary points" : c === 2 ? "Degenerate (c = 2)" : "No stationary points";
          el.canvasTitle.textContent = "ACJC rational curve: stationary points vs c";
          el.statusBadge.textContent = `c = ${fmtClean(c, 1)}`;
          el.legend.innerHTML = `
            <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>Curve</span>
            <span class="legend-item"><span class="legend-swatch" style="background:var(--rose);"></span>Vertical asymptote x = -1</span>
            <span class="legend-item"><span class="legend-swatch" style="background:var(--accent);"></span>Oblique y = 2x + 2</span>
          `;
          el.stepBox.innerHTML = `<div style="font-family:var(--sans);font-size:0.88rem;">Drag <strong>Constant c</strong> across 2 to watch the turning points appear for c &gt; 2 and disappear for c &lt; 2.</div>`;
          el.katexMain.innerHTML = renderTexString(base.tex, true);
          el.katexDetail.innerHTML = renderTexString(
            `\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 2 - \\frac{${fmtClean(c - 2, 1)}}{(x + 1)^2} = 0 \\implies (x + 1)^2 = ${fmtClean((c - 2) / 2, 2)}`,
            true
          );
          el.insight.innerHTML = c < 2
            ? `Since (c &minus; 2)/2 &lt; 0, (x + 1)&sup2; = (c &minus; 2)/2 has no real roots, so the curve has no stationary points.`
            : c === 2
              ? `When c = 2, the fraction term vanishes and the graph reduces to the line y = 2x + 2 with a hole at x = &minus;1.`
              : `Since c &gt; 2, (c &minus; 2)/2 &gt; 0 produces two stationary points (marked in red).`;
        } else {
          const labels = {
            recip: ["y = 1/f(x)", "Roots of f become vertical asymptotes; y = &plusmn;1 stay fixed."],
            absf: ["y = |f(x)|", "Keep parts above the x-axis and reflect negative parts upward."],
            fabs: ["y = f(|x|)", "Keep x &ge; 0 and mirror it across the y-axis."],
            deriv: ["y = f'(x)", "Turning points of f become x-intercepts of f'. Hover the plot to see the tangent slope."],
            ysq: ["y² = f(x)", "Defined only where f(x) &ge; 0, forming symmetric &plusmn;&radic;f(x) branches."]
          };
          const [title, desc] = labels[st.transform];
          el.badgeMode.textContent = title;
          el.canvasTitle.textContent = `Derived graph: ${title}`;
          el.statusBadge.textContent = title;
          el.legend.innerHTML = `
            <span class="legend-item"><span class="legend-swatch" style="background:var(--muted);"></span>Original y = f(x)</span>
            <span class="legend-item"><span class="legend-swatch" style="background:${st.transform === "deriv" ? "var(--amber)" : "var(--teal)"};"></span>${title}</span>
          `;
          el.stepBox.innerHTML = `<div style="font-family:var(--sans);font-size:0.88rem;">${desc}</div>`;
          el.katexMain.innerHTML = renderTexString(base.tex, true);
          el.katexDetail.innerHTML = renderTexString(`\\text{Transformed: } ${title}`, false);
          el.insight.innerHTML = desc;
        }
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
      el.acjcStem.innerHTML = renderMathMarkup(
        "The graph of $y = \\frac{ax^2 + bx + c}{x + d}$ has a vertical asymptote with equation $x = -1$ and an oblique asymptote with equation $y = 2x + 2$. It is given that $c \\ne 2$."
      );
      el.acjcPrompt.innerHTML = renderMathMarkup(
        "Find the value of $d$ (along with $a = 2, b = 4$), and find the upper bound on $c$ if the graph has no stationary points."
      );
      el.acjcSol.innerHTML = renderMathMarkup(
        `Since the vertical asymptote is $x = -1$, $x + d = 0$ at $x = -1 \\implies d = 1$.<br>` +
        `From the oblique asymptote $y = 2x + 2$, $y = 2x + 2 + \\frac{c - 2}{x + 1} = \\frac{2x^2 + 4x + c}{x + 1}$.<br>` +
        `$$\\frac{\\mathrm{d}y}{\\mathrm{d}x} = 2 - \\frac{c - 2}{(x + 1)^2} = 0 \\implies (x + 1)^2 = \\frac{c - 2}{2}$$` +
        `For no stationary points, $\\frac{c - 2}{2} < 0 \\implies c < 2$.`
      );
    }

    el.canvas.addEventListener("pointermove", (e) => {
      const rect = el.canvas.getBoundingClientRect();
      const T = getFrame(rect.width, rect.height);
      const wx = T.toWorldX(e.clientX - rect.left);
      const wy = T.toWorldY(e.clientY - rect.top);
      el.hoverChip.textContent = `(x, y) = (${wx.toFixed(2)}, ${wy.toFixed(2)})`;
      if (state.mode === "derived" && state.derived.transform === "deriv") {
        state.derived.hoverX = wx;
        drawCanvas();
      }
    });
    el.canvas.addEventListener("pointerleave", () => {
      el.hoverChip.textContent = "Hover plot to inspect coordinates";
      if (state.derived.hoverX !== null) {
        state.derived.hoverX = null;
        drawCanvas();
      }
    });

    el.customToggle.onchange = () => {
      state.customMode = el.customToggle.checked;
      renderAll();
    };
    el.modeBtns.forEach((b) => { b.onclick = () => { state.mode = b.dataset.grMode; renderAll(); }; });

    el.randomize.onclick = () => {
      if (state.mode === "order") {
        const keys = Object.keys(ORDER_CURVES);
        state.order.base = keys[Math.floor(Math.random() * keys.length)];
        state.order.aIdx = Math.floor(Math.random() * A_VALUES.length);
        state.order.b = -3 + Math.floor(Math.random() * 13) * 0.5;
      } else {
        const bases = ["quad", "cubic", "rat"];
        state.derived.base = bases[Math.floor(Math.random() * bases.length)];
        state.derived.h = -1.5 + Math.floor(Math.random() * 7) * 0.5;
        state.derived.k = -2 + Math.floor(Math.random() * 9) * 0.5;
      }
      renderAll();
    };

    el.reset.onclick = () => {
      if (state.customMode) {
        state.customExpr = "(x - 1)^2 - 1";
      }
      if (state.mode === "order") Object.assign(state.order, { base: "quad", aIdx: 5, b: 2.0, step: 2 });
      else Object.assign(state.derived, { base: "quad", transform: "recip", h: 1.0, k: -1.0 });
      renderAll();
    };

    el.acjcLoad.onclick = () => {
      state.mode = "derived";
      state.derived.base = "acjc";
      state.derived.k = 1.0;
      renderAll();
      el.canvas.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    el.acjcCheck.onclick = () => {
      const dVal = evalMathInput(el.acjcD.value);
      const cVal = evalMathInput(el.acjcC.value);
      const ok = Number.isFinite(dVal) && Math.abs(dVal - 1) < 1e-3 && Number.isFinite(cVal) && Math.abs(cVal - 2) < 1e-3;
      el.acjcFb.innerHTML = ok
        ? `<span class="feedback-pill ok"><span>Correct. d = 1 and c &lt; 2</span></span>`
        : `<span class="feedback-pill bad"><span>Check vertical asymptote x + d = 0 at x = &minus;1 and set dy/dx = 0.</span></span>`;
    };

    el.acjcToggleSol.onclick = () => {
      const show = el.acjcSol.hidden;
      el.acjcSol.hidden = !show;
      el.acjcToggleSol.textContent = show ? "Hide worked solution" : "Show worked solution";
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

  L.register("graphs", {
    title: "Graphs and transformations",
    mount,
    selfChecks: (check) => {
      // f(ax + b) two-method equivalence on x = (x0 - b)/a
      const f = ORDER_CURVES.quad.fn;
      const a = 2, b = 3, x0 = 1;
      const xFinal = (x0 - b) / a;
      check("Lab4 f(ax + b) point mapping", Math.abs(f(a * xFinal + b) - f(x0)) < 1e-9);

      // Finite diff derivative check on cubic
      const base = getDerivedBase("cubic", 1, -1);
      check("Lab4 f'(1) == -1", Math.abs(numDeriv(base.fn, 1) - (-1)) < 1e-5);

      // ACJC 2025 P1 Q2 stationary point threshold c = 2
      const acjcNoTp = getDerivedBase("acjc", 0, 1);
      const acjcWithTp = getDerivedBase("acjc", 0, 4);
      check("ACJC 2025 P1 Q2 c=1 derivative > 0 at x=0", numDeriv(acjcNoTp.fn, 0) > 0);
      check("ACJC 2025 P1 Q2 c=4 TP at x=0", Math.abs(numDeriv(acjcWithTp.fn, 0)) < 1e-6);
    }
  });
})();
