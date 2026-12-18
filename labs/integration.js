(() => {
  "use strict";

  const L = (typeof window !== "undefined" ? window : globalThis).H2Labs;
  const {
    TAU, renderTexString, renderMathMarkup, evalMathInput,
    compileVarExpr, evalCustomNumber, exprToTex, fmtClean, fmtPi,
    simpson, hexToRgb, vSub, vCross, vNorm, fitCanvas, drawArrowHead, shadeQuad, attachOrbit
  } = L;

  function computeCustomIntModel(custom) {
    const form = custom.form === "xy" ? "xy" : "yx";
    const varName = form === "xy" ? "y" : "x";
    const c1 = compileVarExpr(custom.f1, varName);
    if (!c1.ok) return { isCustom: true, valid: false, error: `Curve 1: ${c1.error}` };
    const f2Raw = String(custom.f2 ?? "").trim() || "0";
    const c2 = compileVarExpr(f2Raw, varName);
    if (!c2.ok) return { isCustom: true, valid: false, error: `Curve 2: ${c2.error}` };
    const a = evalCustomNumber(custom.a);
    const b = evalCustomNumber(custom.b);
    if (!Number.isFinite(a) || !Number.isFinite(b)) {
      return { isCustom: true, valid: false, error: "Bounds must be finite numbers" };
    }
    if (b <= a + 1e-6) {
      return { isCustom: true, valid: false, error: "Upper bound must exceed lower bound" };
    }

    const safeEval = (fn, t) => {
      const v = fn(t);
      if (Number.isFinite(v)) return v;
      const eps = 1e-9 * (b - a);
      if (Math.abs(t - a) <= eps) return fn(a + eps);
      if (Math.abs(t - b) <= eps) return fn(b - eps);
      return NaN;
    };

    const N = 80;
    let minV = Infinity, maxV = -Infinity;
    for (let i = 0; i <= N; i++) {
      const t = a + ((b - a) * i) / N;
      const v1 = safeEval(c1.fn, t), v2 = safeEval(c2.fn, t);
      if (!Number.isFinite(v1) || !Number.isFinite(v2)) {
        return { isCustom: true, valid: false, error: `Undefined value near ${varName} = ${fmtClean(t, 2)}` };
      }
      minV = Math.min(minV, v1, v2);
      maxV = Math.max(maxV, v1, v2);
    }

    const fHi = (t) => Math.max(safeEval(c1.fn, t), safeEval(c2.fn, t));
    const fLo = (t) => Math.min(safeEval(c1.fn, t), safeEval(c2.fn, t));
    const area = simpson((t) => fHi(t) - fLo(t), a, b, 400);

    // Washer volume about the same axis as the independent variable; shell volume about the perpendicular axis
    const washerVol = Math.PI * simpson((t) => {
      const hi = fHi(t), lo = fLo(t);
      if (hi * lo >= 0) return Math.abs(hi * hi - lo * lo);
      return Math.max(hi * hi, lo * lo);
    }, a, b, 400);
    const shellVol = 2 * Math.PI * simpson((t) => Math.abs(t) * (fHi(t) - fLo(t)), a, b, 400);

    const volX = form === "yx" ? washerVol : shellVol;
    const volY = form === "xy" ? washerVol : shellVol;

    const minX = form === "yx" ? a : minV;
    const maxX = form === "yx" ? b : maxV;
    const minY = form === "yx" ? minV : a;
    const maxY = form === "yx" ? maxV : b;

    return {
      isCustom: true,
      valid: true,
      form,
      varName,
      a, b,
      f1: c1.fn,
      f2: c2.fn,
      fHi,
      fLo,
      f1Tex: exprToTex(c1.expr),
      f2Tex: exprToTex(c2.expr),
      area,
      volX,
      volY,
      minX, maxX, minY, maxY
    };
  }

  function computeIntModel(params) {
    const curveType = params.curveType;
    const x0 = curveType === "hyperbola" ? Math.max(0.5, params.x0) : Math.max(0, params.x0);
    const a = Math.max(0.25, params.a);
    const y0 = Math.max(1.0, params.y0);
    const xR = Math.max(x0 + 1.5, params.xR);

    let yC, xC, yCSq, xCSq, curveTex, curveInvTex;
    if (curveType === "sqrt") {
      yC = (x) => (x >= x0 ? Math.sqrt(Math.max(0, a * (x - x0))) : NaN);
      xC = (y) => x0 + (y * y) / a;
      yCSq = (x) => Math.max(0, a * (x - x0));
      xCSq = (y) => { const xv = x0 + (y * y) / a; return xv * xv; };
      const aStr = fmtClean(a, 2);
      const x0Str = fmtClean(x0, 2);
      curveTex = x0 === 0
        ? `y = \\sqrt{${a === 1 ? "" : aStr}x}`
        : `y = \\sqrt{${a === 1 ? "" : aStr + "("}x - ${x0Str}${a === 1 ? "" : ")"}}`;
      curveInvTex = x0 === 0
        ? `x = ${a === 1 ? "y^2" : `\\frac{y^2}{${aStr}}`}`
        : `x = ${x0Str} + ${a === 1 ? "y^2" : `\\frac{y^2}{${aStr}}`}`;
    } else if (curveType === "hyperbola") {
      const x0Sq = x0 * x0;
      yC = (x) => (x >= x0 ? Math.sqrt(Math.max(0, a * (x * x - x0Sq))) : NaN);
      xC = (y) => Math.sqrt((y * y) / a + x0Sq);
      yCSq = (x) => Math.max(0, a * (x * x - x0Sq));
      xCSq = (y) => (y * y) / a + x0Sq;
      const aStr = fmtClean(a, 2);
      const x0SqStr = fmtClean(x0Sq, 2);
      curveTex = a === 1
        ? `y = \\sqrt{x^2 - ${x0SqStr}}`
        : `y = \\sqrt{${aStr}(x^2 - ${x0SqStr})}`;
      curveInvTex = a === 1
        ? `x = \\sqrt{y^2 + ${x0SqStr}}`
        : `x = \\sqrt{\\frac{y^2}{${aStr}} + ${x0SqStr}}`;
    } else {
      const c = a / 4;
      yC = (x) => (x >= x0 ? c * (x - x0) * (x - x0) : NaN);
      xC = (y) => x0 + Math.sqrt(Math.max(0, y / c));
      yCSq = (x) => { const y = c * (x - x0) * (x - x0); return y * y; };
      xCSq = (y) => { const xv = x0 + Math.sqrt(Math.max(0, y / c)); return xv * xv; };
      const cStr = fmtClean(c, 2);
      const x0Str = fmtClean(x0, 2);
      curveTex = x0 === 0
        ? `y = ${cStr}x^2`
        : `y = ${cStr}(x - ${x0Str})^2`;
      curveInvTex = x0 === 0
        ? `x = \\sqrt{\\frac{y}{${cStr}}}`
        : `x = ${x0Str} + \\sqrt{\\frac{y}{${cStr}}}`;
    }

    const yL = (x) => y0 * (1 - x / xR);
    const xL = (y) => xR * (1 - y / y0);
    const slopeStr = fmtClean(y0 / xR, 2);
    const y0Str = fmtClean(y0, 2);
    const xRStr = fmtClean(xR, 2);
    const lineTex = `y = ${y0Str} - ${slopeStr}x`;
    const lineInvTex = `x = ${xRStr}\\left(1 - \\frac{y}{${y0Str}}\\right)`;

    let lo = x0, hi = xR;
    for (let i = 0; i < 64; i++) {
      const mid = 0.5 * (lo + hi);
      if (yC(mid) - yL(mid) < 0) lo = mid;
      else hi = mid;
    }
    const xI = 0.5 * (lo + hi);
    const yI = yL(xI);

    const area1 = simpson(yC, x0, xI, 400);
    const area2 = simpson(yL, xI, xR, 400);
    const areaDx = area1 + area2;
    const areaDy = simpson((y) => xL(y) - xC(y), 0, yI, 400);

    const volX1 = Math.PI * simpson(yCSq, x0, xI, 400);
    const volX2 = Math.PI * simpson((x) => { const y = yL(x); return y * y; }, xI, xR, 400);
    const volXTotal = volX1 + volX2;

    const volY_outerLine = Math.PI * simpson((y) => { const x = xL(y); return x * x; }, 0, yI, 400);
    const volY_outerWall = Math.PI * simpson(() => xI * xI, 0, yI, 400);
    const volY_inner = Math.PI * simpson(xCSq, 0, yI, 400);
    const volY_netLine = volY_outerLine - volY_inner;
    const volY_netWall = volY_outerWall - volY_inner;

    return {
      curveType, x0, a, y0, xR, xI, yI,
      yC, xC, yL, xL,
      curveTex, curveInvTex, lineTex, lineInvTex,
      area1, area2, areaDx, areaDy,
      volX1, volX2, volXTotal,
      volY_outerLine, volY_outerWall, volY_inner,
      volY_netLine, volY_netWall
    };
  }

  function mount(container) {
    container.innerHTML = `
      <div class="card controls-band">
        <div class="controls-top">
          <div class="segmented" role="tablist" aria-label="Integration modes">
            <button type="button" class="seg-btn active" data-int-mode="area">Area (dx vs dy)</button>
            <button type="button" class="seg-btn" data-int-mode="volx">Rotate about x-axis</button>
            <button type="button" class="seg-btn" data-int-mode="voly">Rotate about y-axis</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <label class="toggle-check">
              <input type="checkbox" id="int-custom-toggle" />
              <span>Custom equations</span>
            </label>
            <button type="button" class="btn" id="int-randomize">Randomize curves</button>
            <button type="button" class="btn sm" id="int-reset-preset">Reset</button>
          </div>
        </div>

        <div class="param-strip" id="int-preset-strip">
          <div class="param-group">
            <label for="int-curve-type">Curve C</label>
            <select id="int-curve-type">
              <option value="sqrt">Square root: y = &radic;(a(x &minus; x&#8320;))</option>
              <option value="hyperbola">Hyperbola: y = &radic;(a(x&sup2; &minus; x&#8320;&sup2;))</option>
              <option value="parabola">Parabola: y = (a/4)(x &minus; x&#8320;)&sup2;</option>
            </select>
          </div>
          <div class="param-group">
            <label for="int-x0">Start x<sub>0</sub></label>
            <input type="range" id="int-x0" min="0" max="3.5" step="0.25" value="1.5" />
            <span class="param-val" id="int-x0-val">1.50</span>
          </div>
          <div class="param-group">
            <label for="int-a">Scale a</label>
            <input type="range" id="int-a" min="0.5" max="3.0" step="0.25" value="1.5" />
            <span class="param-val" id="int-a-val">1.50</span>
          </div>
          <div class="param-group">
            <label for="int-y0">Line y-int</label>
            <input type="range" id="int-y0" min="3.0" max="7.0" step="0.25" value="5.0" />
            <span class="param-val" id="int-y0-val">5.00</span>
          </div>
          <div class="param-group">
            <label for="int-xr">Line x-int</label>
            <input type="range" id="int-xr" min="5.0" max="10.0" step="0.25" value="8.0" />
            <span class="param-val" id="int-xr-val">8.00</span>
          </div>
        </div>

        <div class="param-strip" id="int-custom-strip" hidden>
          <div class="param-group">
            <label for="int-custom-form">Form</label>
            <select id="int-custom-form">
              <option value="yx">y = f(x) (x-bounds)</option>
              <option value="xy">x = g(y) (y-bounds)</option>
            </select>
          </div>
          <div class="param-group">
            <label for="int-custom-f1" id="int-custom-l1">y<sub>1</sub>(x)</label>
            <input type="text" class="eq-input" id="int-custom-f1" value="sqrt(5 - x^2)" />
          </div>
          <div class="param-group">
            <label for="int-custom-f2" id="int-custom-l2">y<sub>2</sub>(x)</label>
            <input type="text" class="eq-input" id="int-custom-f2" value="x^2 + 1" />
          </div>
          <div class="param-group">
            <label for="int-custom-a" id="int-custom-la">x from</label>
            <input type="text" class="bound-input" id="int-custom-a" value="0" />
          </div>
          <div class="param-group">
            <label for="int-custom-b" id="int-custom-lb">to</label>
            <input type="text" class="bound-input" id="int-custom-b" value="1" />
          </div>
          <span class="custom-eq-err" id="int-custom-err"></span>
        </div>
      </div>

      <div class="stage-2col">
        <section class="card">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title">2D region and slice</h2>
              <span class="badge accent" id="int-badge-2d">Area</span>
            </div>
            <div class="panel-controls">
              <div class="segmented" id="int-strip-switch">
                <button type="button" class="seg-btn active" data-strip="dx" style="padding:4px 9px;font-size:12px;">dx strips</button>
                <button type="button" class="seg-btn" data-strip="dy" style="padding:4px 9px;font-size:12px;">dy strips</button>
              </div>
              <div class="segmented" id="int-outer-switch" style="display:none;">
                <button type="button" class="seg-btn active" data-outer="line" style="padding:4px 9px;font-size:12px;">Outer: line L</button>
                <button type="button" class="seg-btn" data-outer="wall" style="padding:4px 9px;font-size:12px;">Outer: wall x = x<sub>i</sub></button>
              </div>
              <label class="toggle-check">
                <input type="checkbox" id="int-show-strip" checked />
                <span>Show strip</span>
              </label>
            </div>
          </div>
          <div class="canvas-stage">
            <canvas id="int-canvas-2d"></canvas>
            <div class="canvas-chip chip-tr" id="int-coord-readout">Hover plot to slide strip</div>
          </div>
          <div class="legend-bar" id="int-legend-2d"></div>
        </section>

        <section class="card">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title" id="int-title-3d">3D revolution and cross-section</h2>
            </div>
            <div class="panel-controls">
              <button type="button" class="btn sm" id="int-reset-cam">Reset view</button>
            </div>
          </div>
          <div class="canvas-stage">
            <canvas id="int-canvas-3d"></canvas>
            <div class="canvas-chip chip-tr">Drag to orbit, scroll to zoom</div>
            <div class="canvas-chip chip-bl" id="int-3d-note" style="display:none;"></div>
          </div>
          <div class="sweep-controls">
            <div class="slider-row" id="int-sweep-row">
              <button type="button" class="btn primary sm" id="int-btn-play">Sweep 2&pi;</button>
              <input type="range" id="int-theta" min="0" max="6.283185307179586" step="0.02" value="6.283185307179586" aria-label="Sweep angle" />
              <span class="angle-readout" id="int-theta-readout">&theta; = 2.00&pi; (360&deg;)</span>
              <div style="display:flex;gap:4px;">
                <button type="button" class="btn sm int-preset-btn" data-angle="0">0</button>
                <button type="button" class="btn sm int-preset-btn" data-angle="3.141592653589793">&pi;</button>
                <button type="button" class="btn sm int-preset-btn" data-angle="4.71238898038469">3&pi;/2</button>
                <button type="button" class="btn sm int-preset-btn active-pill" data-angle="6.283185307179586">2&pi;</button>
              </div>
            </div>
            <div class="layer-row" id="int-layer-chips"></div>
          </div>
        </section>
      </div>

      <section class="card formula-band">
        <div class="formula-head">
          <h2 id="int-formula-title">Area under curves</h2>
          <span class="formula-sub" id="int-formula-sub"></span>
        </div>
        <div class="formula-grid">
          <div class="katex-box" id="int-katex-box"></div>
          <div class="stat-cards" id="int-stat-cards"></div>
        </div>
        <div class="insight-callout" id="int-insight"></div>
      </section>

      <section class="card prelim-card">
        <div class="prelim-top">
          <div class="prelim-title-wrap">
            <span class="prelim-tag">Prelim example</span>
            <h2 style="margin:0;font-size:1.05rem;">HCI 2025 Paper 2 Q1</h2>
          </div>
          <span class="prelim-meta">Integration: area and y-axis rotation</span>
        </div>
        <p class="prelim-stem" id="hci-stem"></p>
        <div class="prelim-parts">
          <div class="prelim-part">
            <div class="prelim-prompt" id="hci-prompt-a"></div>
            <div class="check-row">
              <input type="text" class="ans-input" id="hci-ans-a" placeholder="e.g. 3*sqrt(3)-2/3" />
              <button type="button" class="btn primary sm" id="hci-check-a">Check (a)</button>
              <span id="hci-fb-a"></span>
            </div>
          </div>
          <div class="prelim-part">
            <div class="prelim-prompt" id="hci-prompt-b"></div>
            <div class="check-row">
              <input type="text" class="ans-input" id="hci-ans-b" placeholder="3 s.f., e.g. 47.4" />
              <button type="button" class="btn primary sm" id="hci-check-b">Check (b)</button>
              <span id="hci-fb-b"></span>
            </div>
          </div>
        </div>
        <div>
          <button type="button" class="btn sm" id="hci-toggle-sol">Show worked solution</button>
        </div>
        <div class="solution-box" id="hci-solution" hidden></div>
      </section>
    `;

    const state = {
      mode: "area",
      stripDir: "dx",
      volYOuter: "line",
      showStrip: true,
      curveType: "sqrt",
      x0: 1.5,
      a: 1.5,
      y0: 5.0,
      xR: 8.0,
      customMode: false,
      customForm: "yx",
      customYX: { f1: "sqrt(5 - x^2)", f2: "x^2 + 1", a: "0", b: "1" },
      customXY: { f1: "sqrt(5 - y^2)", f2: "sqrt(y - 1)", a: "1", b: "2" },
      theta: TAU,
      playing: false,
      hover2D: null,
      layersX: { chunk1: true, chunk2: true },
      layersY: { solid: true, inner: true, outer: false },
      camX: { yaw: 0.62, pitch: 0.36, zoom: 1.0 },
      camY: { yaw: 0.56, pitch: 0.42, zoom: 1.0 }
    };

    const el = {
      modeBtns: [...container.querySelectorAll("[data-int-mode]")],
      customToggle: container.querySelector("#int-custom-toggle"),
      presetStrip: container.querySelector("#int-preset-strip"),
      customStrip: container.querySelector("#int-custom-strip"),
      customForm: container.querySelector("#int-custom-form"),
      customF1: container.querySelector("#int-custom-f1"),
      customF2: container.querySelector("#int-custom-f2"),
      customA: container.querySelector("#int-custom-a"),
      customB: container.querySelector("#int-custom-b"),
      customL1: container.querySelector("#int-custom-l1"),
      customL2: container.querySelector("#int-custom-l2"),
      customLA: container.querySelector("#int-custom-la"),
      customLB: container.querySelector("#int-custom-lb"),
      customErr: container.querySelector("#int-custom-err"),
      randomize: container.querySelector("#int-randomize"),
      resetPreset: container.querySelector("#int-reset-preset"),
      curveType: container.querySelector("#int-curve-type"),
      x0: container.querySelector("#int-x0"),
      a: container.querySelector("#int-a"),
      y0: container.querySelector("#int-y0"),
      xr: container.querySelector("#int-xr"),
      x0Val: container.querySelector("#int-x0-val"),
      aVal: container.querySelector("#int-a-val"),
      y0Val: container.querySelector("#int-y0-val"),
      xrVal: container.querySelector("#int-xr-val"),
      badge2D: container.querySelector("#int-badge-2d"),
      stripSwitch: container.querySelector("#int-strip-switch"),
      stripBtns: [...container.querySelectorAll("[data-strip]")],
      outerSwitch: container.querySelector("#int-outer-switch"),
      outerBtns: [...container.querySelectorAll("[data-outer]")],
      showStrip: container.querySelector("#int-show-strip"),
      canvas2D: container.querySelector("#int-canvas-2d"),
      canvas3D: container.querySelector("#int-canvas-3d"),
      coordReadout: container.querySelector("#int-coord-readout"),
      legend2D: container.querySelector("#int-legend-2d"),
      title3D: container.querySelector("#int-title-3d"),
      note3D: container.querySelector("#int-3d-note"),
      resetCam: container.querySelector("#int-reset-cam"),
      sweepRow: container.querySelector("#int-sweep-row"),
      btnPlay: container.querySelector("#int-btn-play"),
      theta: container.querySelector("#int-theta"),
      thetaReadout: container.querySelector("#int-theta-readout"),
      presetBtns: [...container.querySelectorAll(".int-preset-btn")],
      layerChips: container.querySelector("#int-layer-chips"),
      formulaTitle: container.querySelector("#int-formula-title"),
      formulaSub: container.querySelector("#int-formula-sub"),
      katexBox: container.querySelector("#int-katex-box"),
      statCards: container.querySelector("#int-stat-cards"),
      insight: container.querySelector("#int-insight"),
      hciStem: container.querySelector("#hci-stem"),
      hciPromptA: container.querySelector("#hci-prompt-a"),
      hciPromptB: container.querySelector("#hci-prompt-b"),
      hciAnsA: container.querySelector("#hci-ans-a"),
      hciAnsB: container.querySelector("#hci-ans-b"),
      hciCheckA: container.querySelector("#hci-check-a"),
      hciCheckB: container.querySelector("#hci-check-b"),
      hciFbA: container.querySelector("#hci-fb-a"),
      hciFbB: container.querySelector("#hci-fb-b"),
      hciToggleSol: container.querySelector("#hci-toggle-sol"),
      hciSol: container.querySelector("#hci-solution")
    };

    function get2DFrame(w, h, m) {
      if (m.isCustom) {
        const minX = m.valid ? Math.min(-0.6, m.minX - 0.6) : -1;
        const maxX = m.valid ? Math.max(1.5, m.maxX + 0.8) : 5;
        const minY = m.valid ? Math.min(-0.5, m.minY - 0.5) : -1;
        const maxY = m.valid ? Math.max(1.5, m.maxY + 0.8) : 5;
        const padL = 42, padR = 26, padT = 22, padB = 34;
        const scale = Math.min((w - padL - padR) / (maxX - minX), (h - padT - padB) / (maxY - minY));
        const ox = padL - minX * scale;
        const oy = h - padB + minY * scale;
        return {
          scale, worldMinX: minX, worldMaxX: maxX, worldMinY: minY, worldMaxY: maxY,
          toX: (x) => ox + x * scale,
          toY: (y) => oy - y * scale,
          toWorldX: (px) => (px - ox) / scale,
          toWorldY: (py) => (oy - py) / scale
        };
      }
      const worldMaxX = Math.max(8, m.xR + 1.2);
      const worldMaxY = Math.max(5.5, m.y0 + 0.9, m.yI + 1.2);
      const padL = 42, padR = 30, padT = 22, padB = 34;
      const scale = Math.min((w - padL - padR) / (worldMaxX + 0.8), (h - padT - padB) / (worldMaxY + 0.5));
      const ox = padL + 0.5 * scale;
      const oy = h - padB;
      return {
        scale, worldMinX: -0.5, worldMaxX, worldMinY: -0.2, worldMaxY,
        toX: (x) => ox + x * scale,
        toY: (y) => oy - y * scale,
        toWorldX: (px) => (px - ox) / scale,
        toWorldY: (py) => (oy - py) / scale
      };
    }

    function drawCustom2D(ctx, w, h, T, m) {
      const xStart = Math.floor(T.worldMinX), xEnd = Math.ceil(T.worldMaxX);
      const yStart = Math.floor(T.worldMinY), yEnd = Math.ceil(T.worldMaxY);
      ctx.save();
      ctx.strokeStyle = "rgba(30, 58, 95, 0.08)";
      ctx.lineWidth = 1;
      for (let gx = xStart; gx <= xEnd; gx++) {
        const px = T.toX(gx);
        ctx.beginPath(); ctx.moveTo(px, 8); ctx.lineTo(px, h - 8); ctx.stroke();
      }
      for (let gy = yStart; gy <= yEnd; gy++) {
        const py = T.toY(gy);
        ctx.beginPath(); ctx.moveTo(8, py); ctx.lineTo(w - 8, py); ctx.stroke();
      }
      ctx.restore();

      if (m.valid) {
        const N = 80;
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= N; i++) {
          const t = m.a + ((m.b - m.a) * i) / N;
          const px = m.form === "yx" ? T.toX(t) : T.toX(m.fHi(t));
          const py = m.form === "yx" ? T.toY(m.fHi(t)) : T.toY(t);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let i = N; i >= 0; i--) {
          const t = m.a + ((m.b - m.a) * i) / N;
          const px = m.form === "yx" ? T.toX(t) : T.toX(m.fLo(t));
          const py = m.form === "yx" ? T.toY(m.fLo(t)) : T.toY(t);
          ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "rgba(13, 148, 136, 0.24)";
        ctx.fill();
        ctx.restore();

        if (state.showStrip) {
          let stVal = 0.5 * (m.a + m.b);
          if (state.hover2D) {
            const hv = m.form === "yx" ? state.hover2D.x : state.hover2D.y;
            if (hv > m.a && hv < m.b) stVal = hv;
          }
          const dt = Math.min(0.18, (m.b - m.a) * 0.05);
          ctx.save();
          ctx.fillStyle = "rgba(13, 148, 136, 0.52)";
          ctx.strokeStyle = "#0f766e";
          ctx.lineWidth = 1.4;
          if (m.form === "yx") {
            const x1 = T.toX(stVal - dt / 2), x2 = T.toX(stVal + dt / 2);
            const y1 = T.toY(m.fHi(stVal)), y2 = T.toY(m.fLo(stVal));
            ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
            ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
          } else {
            const x1 = T.toX(m.fLo(stVal)), x2 = T.toX(m.fHi(stVal));
            const y1 = T.toY(stVal + dt / 2), y2 = T.toY(stVal - dt / 2);
            ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
            ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
          }
          ctx.restore();
        }

        // Bound lines
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = "#766f63";
        ctx.lineWidth = 1.3;
        for (const bv of [m.a, m.b]) {
          ctx.beginPath();
          if (m.form === "yx") {
            ctx.moveTo(T.toX(bv), T.toY(T.worldMinY));
            ctx.lineTo(T.toX(bv), T.toY(T.worldMaxY));
          } else {
            ctx.moveTo(T.toX(T.worldMinX), T.toY(bv));
            ctx.lineTo(T.toX(T.worldMaxX), T.toY(bv));
          }
          ctx.stroke();
        }
        ctx.restore();

        // Draw curves f1 (teal) and f2 (amber) across visible domain
        const drawCustomCurve = (fn, color) => {
          ctx.save();
          ctx.strokeStyle = color;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          const tMin = m.form === "yx" ? T.worldMinX : T.worldMinY;
          const tMax = m.form === "yx" ? T.worldMaxX : T.worldMaxY;
          let pen = false;
          for (let i = 0; i <= 200; i++) {
            const t = tMin + ((tMax - tMin) * i) / 200;
            const v = fn(t);
            if (!Number.isFinite(v) || Math.abs(v) > 100) { pen = false; continue; }
            const px = m.form === "yx" ? T.toX(t) : T.toX(v);
            const py = m.form === "yx" ? T.toY(v) : T.toY(t);
            if (!pen) { ctx.moveTo(px, py); pen = true; }
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();
        };
        drawCustomCurve(m.f1, "#0d9488");
        drawCustomCurve(m.f2, "#c27803");
      }

      // Axes
      ctx.save();
      ctx.strokeStyle = "#1c1b18";
      ctx.fillStyle = "#1c1b18";
      ctx.lineWidth = 1.4;
      const xAxisY = T.toY(0), yAxisX = T.toX(0);
      ctx.beginPath(); ctx.moveTo(10, xAxisY); ctx.lineTo(w - 10, xAxisY); ctx.stroke();
      drawArrowHead(ctx, 10, xAxisY, w - 8, xAxisY, 6.5);
      ctx.beginPath(); ctx.moveTo(yAxisX, h - 10); ctx.lineTo(yAxisX, 10); ctx.stroke();
      drawArrowHead(ctx, yAxisX, h - 10, yAxisX, 8, 6.5);
      ctx.font = "500 10.5px system-ui, sans-serif";
      ctx.fillStyle = "#766f63";
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      for (let tx = xStart; tx <= xEnd; tx++) {
        if (tx === 0) continue;
        const px = T.toX(tx);
        ctx.beginPath(); ctx.moveTo(px, xAxisY - 3); ctx.lineTo(px, xAxisY + 3); ctx.stroke();
        if (tx % 2 === 0 || (xEnd - xStart) <= 8) ctx.fillText(String(tx), px, xAxisY + 5);
      }
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      for (let ty = yStart; ty <= yEnd; ty++) {
        if (ty === 0) continue;
        const py = T.toY(ty);
        ctx.beginPath(); ctx.moveTo(yAxisX - 3, py); ctx.lineTo(yAxisX + 3, py); ctx.stroke();
        if (ty % 2 === 0 || (yEnd - yStart) <= 6) ctx.fillText(String(ty), yAxisX - 6, py);
      }
      ctx.font = "italic 700 12.5px Georgia, serif";
      ctx.fillStyle = "#1c1b18";
      ctx.textAlign = "right"; ctx.textBaseline = "bottom";
      ctx.fillText("x", w - 10, xAxisY - 7);
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText("y", yAxisX + 8, 8);
      ctx.restore();
    }

    function draw2D(m) {
      const fit = fitCanvas(el.canvas2D);
      if (!fit) return;
      const { ctx, w, h } = fit;
      const T = get2DFrame(w, h, m);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fffefb";
      ctx.fillRect(0, 0, w, h);

      if (m.isCustom) {
        drawCustom2D(ctx, w, h, T, m);
        return;
      }

      ctx.save();
      ctx.strokeStyle = "rgba(30, 58, 95, 0.08)";
      ctx.lineWidth = 1;
      const xEnd = Math.ceil(T.worldMaxX);
      const yEnd = Math.ceil(T.worldMaxY);
      for (let gx = 0; gx <= xEnd; gx++) {
        const px = T.toX(gx);
        ctx.beginPath(); ctx.moveTo(px, 8); ctx.lineTo(px, h - 8); ctx.stroke();
      }
      for (let gy = 0; gy <= yEnd; gy++) {
        const py = T.toY(gy);
        ctx.beginPath(); ctx.moveTo(8, py); ctx.lineTo(w - 8, py); ctx.stroke();
      }
      ctx.restore();

      if (state.mode === "area" || state.mode === "volx") {
        const showC1 = state.mode === "area" || state.layersX.chunk1;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(T.toX(m.x0), T.toY(0));
        for (let i = 0; i <= 50; i++) {
          const x = m.x0 + ((m.xI - m.x0) * i) / 50;
          ctx.lineTo(T.toX(x), T.toY(m.yC(x)));
        }
        ctx.lineTo(T.toX(m.xI), T.toY(0));
        ctx.closePath();
        ctx.fillStyle = showC1 ? "rgba(13, 148, 136, 0.22)" : "rgba(13, 148, 136, 0.06)";
        ctx.fill();
        ctx.restore();

        const showC2 = state.mode === "area" || state.layersX.chunk2;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(T.toX(m.xI), T.toY(0));
        ctx.lineTo(T.toX(m.xI), T.toY(m.yI));
        ctx.lineTo(T.toX(m.xR), T.toY(0));
        ctx.closePath();
        ctx.fillStyle = showC2 ? "rgba(194, 120, 3, 0.20)" : "rgba(194, 120, 3, 0.05)";
        ctx.fill();
        ctx.restore();
      } else {
        const outerXFn = state.volYOuter === "line" ? m.xL : () => m.xI;
        if (state.layersY.outer) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(T.toX(0), T.toY(0));
          for (let i = 0; i <= 40; i++) {
            const y = (m.yI * i) / 40;
            ctx.lineTo(T.toX(outerXFn(y)), T.toY(y));
          }
          ctx.lineTo(T.toX(0), T.toY(m.yI));
          ctx.closePath();
          ctx.fillStyle = "rgba(37, 99, 235, 0.10)";
          ctx.fill();
          ctx.strokeStyle = "rgba(37, 99, 235, 0.45)";
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }
        if (state.layersY.inner) {
          ctx.save();
          ctx.beginPath();
          ctx.moveTo(T.toX(0), T.toY(0));
          ctx.lineTo(T.toX(m.x0), T.toY(0));
          for (let i = 0; i <= 50; i++) {
            const y = (m.yI * i) / 50;
            ctx.lineTo(T.toX(m.xC(y)), T.toY(y));
          }
          ctx.lineTo(T.toX(0), T.toY(m.yI));
          ctx.closePath();
          ctx.fillStyle = "rgba(190, 18, 60, 0.11)";
          ctx.fill();
          ctx.strokeStyle = "rgba(190, 18, 60, 0.45)";
          ctx.setLineDash([4, 3]);
          ctx.lineWidth = 1.2;
          ctx.stroke();
          ctx.restore();
        }
        ctx.save();
        ctx.beginPath();
        for (let i = 0; i <= 50; i++) {
          const y = (m.yI * i) / 50;
          const px = T.toX(m.xC(y)), py = T.toY(y);
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        for (let i = 50; i >= 0; i--) {
          const y = (m.yI * i) / 50;
          ctx.lineTo(T.toX(outerXFn(y)), T.toY(y));
        }
        ctx.closePath();
        ctx.fillStyle = state.layersY.solid ? "rgba(13, 148, 136, 0.26)" : "rgba(13, 148, 136, 0.07)";
        ctx.fill();
        ctx.restore();
      }

      if (state.showStrip) {
        const useDy = (state.mode === "voly") || (state.mode === "area" && state.stripDir === "dy");
        if (!useDy) {
          let sx = 0.5 * (m.x0 + m.xI);
          if (state.hover2D && state.hover2D.x > m.x0 + 0.05 && state.hover2D.x < m.xR - 0.05) sx = state.hover2D.x;
          const dx = Math.min(0.24, (m.xR - m.x0) * 0.04);
          const inC1 = sx <= m.xI;
          const yTop = inC1 ? m.yC(sx) : m.yL(sx);
          ctx.save();
          ctx.fillStyle = inC1 ? "rgba(13, 148, 136, 0.52)" : "rgba(194, 120, 3, 0.48)";
          ctx.strokeStyle = inC1 ? "#0f766e" : "#9a5d02";
          ctx.lineWidth = 1.4;
          const x1 = T.toX(sx - dx / 2), x2 = T.toX(sx + dx / 2);
          ctx.fillRect(x1, T.toY(yTop), x2 - x1, T.toY(0) - T.toY(yTop));
          ctx.strokeRect(x1, T.toY(yTop), x2 - x1, T.toY(0) - T.toY(yTop));
          ctx.restore();
        } else {
          let sy = m.yI * 0.55;
          if (state.hover2D && state.hover2D.y > 0.06 && state.hover2D.y < m.yI - 0.06) sy = state.hover2D.y;
          const dy = Math.min(0.20, m.yI * 0.06);
          const xIn = m.xC(sy);
          const xOut = (state.mode === "voly" && state.volYOuter === "wall") ? m.xI : m.xL(sy);
          const pxIn = T.toX(xIn), pxOut = T.toX(xOut);
          const py1 = T.toY(sy + dy / 2), py2 = T.toY(sy - dy / 2);
          ctx.save();
          ctx.fillStyle = "rgba(13, 148, 136, 0.52)";
          ctx.strokeStyle = "#0f766e";
          ctx.lineWidth = 1.4;
          ctx.fillRect(pxIn, py1, pxOut - pxIn, py2 - py1);
          ctx.strokeRect(pxIn, py1, pxOut - pxIn, py2 - py1);
          if (xIn > 0.02) {
            ctx.strokeStyle = "#be123c";
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(T.toX(0), T.toY(sy));
            ctx.lineTo(pxIn, T.toY(sy));
            ctx.stroke();
          }
          ctx.restore();
        }
      }

      // Axes
      ctx.save();
      ctx.strokeStyle = "#1c1b18";
      ctx.fillStyle = "#1c1b18";
      ctx.lineWidth = 1.4;
      const xAxisY = T.toY(0), yAxisX = T.toX(0);
      ctx.beginPath(); ctx.moveTo(10, xAxisY); ctx.lineTo(w - 10, xAxisY); ctx.stroke();
      drawArrowHead(ctx, 10, xAxisY, w - 8, xAxisY, 6.5);
      ctx.beginPath(); ctx.moveTo(yAxisX, h - 10); ctx.lineTo(yAxisX, 10); ctx.stroke();
      drawArrowHead(ctx, yAxisX, h - 10, yAxisX, 8, 6.5);

      ctx.font = "500 10.5px system-ui, sans-serif";
      ctx.fillStyle = "#766f63";
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      for (let tx = 1; tx <= xEnd; tx++) {
        const px = T.toX(tx);
        ctx.beginPath(); ctx.moveTo(px, xAxisY - 3); ctx.lineTo(px, xAxisY + 3); ctx.stroke();
        if (tx % 2 === 0 || xEnd <= 8) ctx.fillText(String(tx), px, xAxisY + 5);
      }
      ctx.textAlign = "right"; ctx.textBaseline = "middle";
      for (let ty = 1; ty <= yEnd; ty++) {
        const py = T.toY(ty);
        ctx.beginPath(); ctx.moveTo(yAxisX - 3, py); ctx.lineTo(yAxisX + 3, py); ctx.stroke();
        if (ty % 2 === 0 || yEnd <= 6) ctx.fillText(String(ty), yAxisX - 6, py);
      }
      ctx.fillText("O", yAxisX - 5, xAxisY + 10);
      ctx.font = "italic 700 12.5px Georgia, serif";
      ctx.fillStyle = "#1c1b18";
      ctx.textAlign = "right"; ctx.textBaseline = "bottom";
      ctx.fillText("x", w - 10, xAxisY - 7);
      ctx.textAlign = "left"; ctx.textBaseline = "top";
      ctx.fillText("y", yAxisX + 8, 8);
      ctx.restore();

      // Dashed vertical x = xI
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = "#766f63";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(T.toX(m.xI), T.toY(0));
      ctx.lineTo(T.toX(m.xI), T.toY(m.yI + 0.7));
      ctx.stroke();
      ctx.restore();

      // Curve C
      ctx.save();
      ctx.strokeStyle = "#0d9488";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const maxDrawX = Math.min(T.worldMaxX, m.xR + 0.6);
      for (let i = 0; i <= 100; i++) {
        const t = i / 100;
        const x = m.x0 + (maxDrawX - m.x0) * (t * t);
        const y = m.yC(x);
        const px = T.toX(x), py = T.toY(y);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();

      // Line L
      ctx.save();
      ctx.strokeStyle = "#c27803";
      ctx.lineWidth = 2.3;
      ctx.beginPath();
      ctx.moveTo(T.toX(0), T.toY(m.yL(0)));
      ctx.lineTo(T.toX(m.xR), T.toY(0));
      ctx.stroke();
      ctx.restore();

      // Key points
      const pts = [
        { x: m.x0, y: 0, label: `(${fmtClean(m.x0, 2)}, 0)`, dx: 0, dy: 18, color: "#0d9488" },
        { x: m.xI, y: m.yI, label: `(${fmtClean(m.xI, 2)}, ${fmtClean(m.yI, 2)})`, dx: 34, dy: -14, color: "#1e3a5f" },
        { x: m.xR, y: 0, label: `(${fmtClean(m.xR, 2)}, 0)`, dx: 0, dy: 18, color: "#c27803" }
      ];
      for (const p of pts) {
        const px = T.toX(p.x), py = T.toY(p.y);
        ctx.save();
        ctx.fillStyle = "#fffefb";
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(px, py, 4.5, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.font = "600 11px system-ui, sans-serif";
        ctx.fillStyle = p.color;
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(p.label, px + p.dx, py + p.dy);
        ctx.restore();
      }
    }

    function makeCam(w, h, m) {
      const axis = state.mode === "voly" ? "y" : "x";
      const cam = axis === "y" ? state.camY : state.camX;
      const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw);
      const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
      const target = m.isCustom && m.valid
        ? (axis === "x"
          ? [0.5 * (m.minX + m.maxX), state.mode === "area" ? 0.5 * (m.minY + m.maxY) : 0, 0]
          : [0, 0.5 * (m.minY + m.maxY), 0])
        : (axis === "x"
          ? [0.5 * (m.x0 + m.xR), state.mode === "area" ? m.yI * 0.45 : 0.1, 0]
          : [0, m.yI * 0.48, 0]);
      const span = m.isCustom && m.valid
        ? Math.max(m.maxX - m.minX, m.maxY - m.minY, Math.abs(m.maxX), Math.abs(m.maxY), 4)
        : Math.max(m.xR, m.y0 + 1, 7);
      const baseDist = span * 1.9;
      const fov = Math.min(w, h) * 1.25 * cam.zoom;

      function worldToCam(p) {
        const dx = p[0] - target[0], dy = p[1] - target[1], dz = p[2] - target[2];
        const x1 = dx * cy + dz * sy;
        const z1 = -dx * sy + dz * cy;
        const y2 = dy * cp - z1 * sp;
        const z2 = dy * sp + z1 * cp;
        return [x1, y2, baseDist - z2];
      }
      function project(p) {
        const [cx, cy2, cz] = worldToCam(p);
        const sc = fov / Math.max(0.8, cz);
        return { x: w * 0.5 + cx * sc, y: h * 0.52 - cy2 * sc, z: cz };
      }
      return { worldToCam, project };
    }

    function addLatheSurface(quads, axis, profilePts, theta, rgb, alpha, strokeCss) {
      if (theta <= 0.01 || profilePts.length < 2) return;
      const nPhi = Math.max(8, Math.ceil((theta / TAU) * 36));
      const pt = (t, r, phi) => axis === "x"
        ? [t, r * Math.cos(phi), r * Math.sin(phi)]
        : [r * Math.cos(phi), t, r * Math.sin(phi)];
      for (let i = 0; i < profilePts.length - 1; i++) {
        const [t0, r0] = profilePts[i], [t1, r1] = profilePts[i + 1];
        if (r0 < 1e-5 && r1 < 1e-5) continue;
        for (let j = 0; j < nPhi; j++) {
          const p0 = (theta * j) / nPhi, p1 = (theta * (j + 1)) / nPhi;
          quads.push({
            verts: [pt(t0, r0, p0), pt(t1, r1, p0), pt(t1, r1, p1), pt(t0, r0, p1)],
            rgb, alpha, strokeCss, isCap: false
          });
        }
      }
    }

    function addCutawayPlane(quads, axis, tSamples, rInFn, rOutFn, phi, rgb, alpha, strokeCss) {
      const nR = 4;
      const pt = (t, r) => axis === "x"
        ? [t, r * Math.cos(phi), r * Math.sin(phi)]
        : [r * Math.cos(phi), t, r * Math.sin(phi)];
      for (let i = 0; i < tSamples.length - 1; i++) {
        const t0 = tSamples[i], t1 = tSamples[i + 1];
        const ri0 = rInFn(t0), ro0 = rOutFn(t0), ri1 = rInFn(t1), ro1 = rOutFn(t1);
        for (let k = 0; k < nR; k++) {
          const u0 = k / nR, u1 = (k + 1) / nR;
          const ra0 = ri0 + (ro0 - ri0) * u0, rb0 = ri0 + (ro0 - ri0) * u1;
          const ra1 = ri1 + (ro1 - ri1) * u0, rb1 = ri1 + (ro1 - ri1) * u1;
          if (Math.abs(rb0 - ra0) < 1e-5 && Math.abs(rb1 - ra1) < 1e-5) continue;
          quads.push({
            verts: [pt(t0, ra0), pt(t1, ra1), pt(t1, rb1), pt(t0, rb0)],
            rgb, alpha, strokeCss, isCap: true
          });
        }
      }
    }

    function addSweptDisc(quads, axis, tFixed, rIn, rOut, theta, rgb, alpha, strokeCss) {
      if (theta <= 0.01 || rOut - rIn < 1e-5) return;
      const nPhi = Math.max(8, Math.ceil((theta / TAU) * 36));
      const nR = 4;
      const pt = (r, phi) => axis === "x"
        ? [tFixed, r * Math.cos(phi), r * Math.sin(phi)]
        : [r * Math.cos(phi), tFixed, r * Math.sin(phi)];
      for (let k = 0; k < nR; k++) {
        const ra = rIn + ((rOut - rIn) * k) / nR;
        const rb = rIn + ((rOut - rIn) * (k + 1)) / nR;
        for (let j = 0; j < nPhi; j++) {
          const p0 = (theta * j) / nPhi, p1 = (theta * (j + 1)) / nPhi;
          quads.push({
            verts: [pt(ra, p0), pt(rb, p0), pt(rb, p1), pt(ra, p1)],
            rgb, alpha, strokeCss, isCap: false
          });
        }
      }
    }

    function draw3D(m) {
      const fit = fitCanvas(el.canvas3D);
      if (!fit) return;
      const { ctx, w, h } = fit;
      const cam = makeCam(w, h, m);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fffefb";
      ctx.fillRect(0, 0, w, h);

      const TEAL = hexToRgb("#0d9488");
      const AMBER = hexToRgb("#c27803");
      const ROSE = hexToRgb("#be123c");
      const BLUE = hexToRgb("#2563eb");

      const quads = [];
      const lines = [];
      const theta = state.theta;
      const isFull = theta >= TAU - 0.025;

      if (m.isCustom) {
        if (m.valid) {
          const samp = [];
          const N3 = 18;
          for (let i = 0; i <= N3; i++) samp.push(m.a + ((m.b - m.a) * i) / N3);
          const sameAxis = (state.mode === "volx" && m.form === "yx") || (state.mode === "voly" && m.form === "xy");
          const rotAxis = state.mode === "voly" ? "y" : "x";
          if (state.mode === "area") {
            if (m.form === "yx") {
              addCutawayPlane(quads, "x", samp, m.fLo, m.fHi, 0, TEAL, 0.78, "rgba(13,148,136,0.22)");
            } else {
              addCutawayPlane(quads, "y", samp, m.fLo, m.fHi, 0, TEAL, 0.78, "rgba(13,148,136,0.22)");
            }
          } else if (sameAxis) {
            const hiProf = samp.map((t) => [t, Math.abs(m.fHi(t))]);
            const loProf = samp.map((t) => [t, Math.abs(m.fLo(t))]);
            addLatheSurface(quads, rotAxis, hiProf, theta, TEAL, 0.88, "rgba(13,148,136,0.20)");
            addLatheSurface(quads, rotAxis, loProf, theta, ROSE, 0.70, "rgba(190,18,60,0.20)");
            addSweptDisc(quads, rotAxis, m.a, Math.abs(m.fLo(m.a)), Math.abs(m.fHi(m.a)), theta, TEAL, 0.82, "rgba(13,148,136,0.20)");
            addSweptDisc(quads, rotAxis, m.b, Math.abs(m.fLo(m.b)), Math.abs(m.fHi(m.b)), theta, TEAL, 0.82, "rgba(13,148,136,0.20)");
            if (!isFull && theta > 0.02) {
              addCutawayPlane(quads, rotAxis, samp, (t) => Math.abs(m.fLo(t)), (t) => Math.abs(m.fHi(t)), 0, TEAL, 0.94, "rgba(13,148,136,0.25)");
              addCutawayPlane(quads, rotAxis, samp, (t) => Math.abs(m.fLo(t)), (t) => Math.abs(m.fHi(t)), theta, TEAL, 0.94, "rgba(13,148,136,0.25)");
            }
            if (theta <= 0.02) {
              addCutawayPlane(quads, rotAxis, samp, (t) => Math.abs(m.fLo(t)), (t) => Math.abs(m.fHi(t)), 0, TEAL, 0.55, "rgba(13,148,136,0.3)");
            }
          } else {
            // Perpendicular axis (shell view): revolve boundary [t, fHi(t)] and [t, fLo(t)] around rotAxis
            const toProf = (t, v) => (rotAxis === "y" ? [v, Math.abs(t)] : [v, Math.abs(t)]);
            const hiProf = samp.map((t) => toProf(t, m.fHi(t)));
            const loProf = samp.map((t) => toProf(t, m.fLo(t)));
            const endA = [toProf(m.a, m.fLo(m.a)), toProf(m.a, m.fHi(m.a))];
            const endB = [toProf(m.b, m.fLo(m.b)), toProf(m.b, m.fHi(m.b))];
            addLatheSurface(quads, rotAxis, hiProf, theta, TEAL, 0.88, "rgba(13,148,136,0.20)");
            addLatheSurface(quads, rotAxis, loProf, theta, AMBER, 0.86, "rgba(194,120,3,0.20)");
            addLatheSurface(quads, rotAxis, endA, theta, TEAL, 0.82, "rgba(13,148,136,0.20)");
            addLatheSurface(quads, rotAxis, endB, theta, TEAL, 0.82, "rgba(13,148,136,0.20)");
            // Cutaway caps at 0 and theta in (x, y) coordinates
            const addShellCap = (phi) => {
              const pt3 = (t, v) => {
                const x = m.form === "yx" ? t : v;
                const y = m.form === "yx" ? v : t;
                return rotAxis === "y"
                  ? [x * Math.cos(phi), y, x * Math.sin(phi)]
                  : [x, y * Math.cos(phi), y * Math.sin(phi)];
              };
              for (let i = 0; i < samp.length - 1; i++) {
                const t0 = samp[i], t1 = samp[i + 1];
                quads.push({
                  verts: [pt3(t0, m.fLo(t0)), pt3(t1, m.fLo(t1)), pt3(t1, m.fHi(t1)), pt3(t0, m.fHi(t0))],
                  rgb: TEAL, alpha: 0.92, strokeCss: "rgba(13,148,136,0.25)", isCap: true
                });
              }
            };
            if (theta <= 0.02 || !isFull) addShellCap(0);
            if (!isFull && theta > 0.02) addShellCap(theta);
          }
        }
      } else if (state.mode === "area") {
        const c1Samp = [];
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          c1Samp.push(m.x0 + (m.xI - m.x0) * (u * u));
        }
        const c2Samp = [];
        for (let i = 0; i <= 10; i++) c2Samp.push(m.xI + ((m.xR - m.xI) * i) / 10);
        addCutawayPlane(quads, "x", c1Samp, () => 0, m.yC, 0, TEAL, 0.72, "rgba(13,148,136,0.22)");
        addCutawayPlane(quads, "x", c2Samp, () => 0, m.yL, 0, AMBER, 0.68, "rgba(194,120,3,0.22)");

        if (state.stripDir === "dx") {
          const sx = state.hover2D && state.hover2D.x > m.x0 && state.hover2D.x < m.xR ? state.hover2D.x : 0.5 * (m.x0 + m.xI);
          const dx = 0.25;
          const yTop = sx <= m.xI ? m.yC(sx) : m.yL(sx);
          const rgb = sx <= m.xI ? TEAL : AMBER;
          quads.push({
            verts: [[sx - dx / 2, 0, 0.18], [sx + dx / 2, 0, 0.18], [sx + dx / 2, yTop, 0.18], [sx - dx / 2, yTop, 0.18]],
            rgb, alpha: 0.92, strokeCss: "#1c1b18", isCap: true
          });
        } else {
          const sy = state.hover2D && state.hover2D.y > 0.05 && state.hover2D.y < m.yI ? state.hover2D.y : 0.55 * m.yI;
          const dy = 0.22;
          const xIn = m.xC(sy), xOut = m.xL(sy);
          quads.push({
            verts: [[xIn, sy - dy / 2, 0.18], [xOut, sy - dy / 2, 0.18], [xOut, sy + dy / 2, 0.18], [xIn, sy + dy / 2, 0.18]],
            rgb: TEAL, alpha: 0.92, strokeCss: "#1c1b18", isCap: true
          });
        }
      } else if (state.mode === "volx") {
        const c1Samp = [], c1Prof = [];
        for (let i = 0; i <= 14; i++) {
          const u = i / 14;
          const x = m.x0 + (m.xI - m.x0) * (u * u);
          c1Samp.push(x); c1Prof.push([x, m.yC(x)]);
        }
        const c2Samp = [], c2Prof = [];
        for (let i = 0; i <= 12; i++) {
          const x = m.xI + ((m.xR - m.xI) * i) / 12;
          c2Samp.push(x); c2Prof.push([x, m.yL(x)]);
        }
        if (state.layersX.chunk1) {
          addLatheSurface(quads, "x", c1Prof, theta, TEAL, 0.9, "rgba(13,148,136,0.20)");
          if (!state.layersX.chunk2) addSweptDisc(quads, "x", m.xI, 0, m.yI, theta, TEAL, 0.85, "rgba(13,148,136,0.2)");
          if (!isFull && theta > 0.02) {
            addCutawayPlane(quads, "x", c1Samp, () => 0, m.yC, 0, TEAL, 0.94, "rgba(13,148,136,0.25)");
            addCutawayPlane(quads, "x", c1Samp, () => 0, m.yC, theta, TEAL, 0.94, "rgba(13,148,136,0.25)");
          }
        }
        if (state.layersX.chunk2) {
          addLatheSurface(quads, "x", c2Prof, theta, AMBER, 0.9, "rgba(194,120,3,0.20)");
          if (!state.layersX.chunk1) addSweptDisc(quads, "x", m.xI, 0, m.yI, theta, AMBER, 0.85, "rgba(194,120,3,0.2)");
          if (!isFull && theta > 0.02) {
            addCutawayPlane(quads, "x", c2Samp, () => 0, m.yL, 0, AMBER, 0.94, "rgba(194,120,3,0.25)");
            addCutawayPlane(quads, "x", c2Samp, () => 0, m.yL, theta, AMBER, 0.94, "rgba(194,120,3,0.25)");
          }
        }
        if (theta <= 0.02) {
          if (state.layersX.chunk1) addCutawayPlane(quads, "x", c1Samp, () => 0, m.yC, 0, TEAL, 0.55, "rgba(13,148,136,0.3)");
          if (state.layersX.chunk2) addCutawayPlane(quads, "x", c2Samp, () => 0, m.yL, 0, AMBER, 0.55, "rgba(194,120,3,0.3)");
        }
      } else {
        const ySamp = [];
        for (let i = 0; i <= 14; i++) ySamp.push((m.yI * i) / 14);
        const outerXFn = state.volYOuter === "line" ? m.xL : () => m.xI;
        const solidOn = state.layersY.solid;
        const innerOn = state.layersY.inner;
        const outerOn = state.layersY.outer;
        const off = solidOn ? -0.035 : 0;

        if (solidOn) {
          const outerProf = ySamp.map((y) => [y, outerXFn(y)]);
          const innerProf = ySamp.map((y) => [y, m.xC(y)]);
          addLatheSurface(quads, "y", outerProf, theta, TEAL, 0.88, "rgba(13,148,136,0.18)");
          addLatheSurface(quads, "y", innerProf, theta, TEAL, 0.90, "rgba(13,148,136,0.22)");
          addSweptDisc(quads, "y", 0, m.x0, outerXFn(0), theta, TEAL, 0.85, "rgba(13,148,136,0.2)");
          if (!isFull && theta > 0.02) {
            addCutawayPlane(quads, "y", ySamp, m.xC, outerXFn, 0, TEAL, 0.94, "rgba(13,148,136,0.25)");
            addCutawayPlane(quads, "y", ySamp, m.xC, outerXFn, theta, TEAL, 0.94, "rgba(13,148,136,0.25)");
          }
        }
        if (innerOn) {
          const innerGhostProf = ySamp.map((y) => [y, Math.max(0.02, m.xC(y) + off)]);
          addLatheSurface(quads, "y", innerGhostProf, theta, ROSE, solidOn ? 0.34 : 0.72, "rgba(190,18,60,0.22)");
          addSweptDisc(quads, "y", m.yI, 0, Math.max(0.02, m.xI + off), theta, ROSE, solidOn ? 0.22 : 0.55, "rgba(190,18,60,0.18)");
          if (!isFull && theta > 0.02 && !solidOn) {
            addCutawayPlane(quads, "y", ySamp, () => 0, m.xC, 0, ROSE, 0.65, "rgba(190,18,60,0.22)");
            addCutawayPlane(quads, "y", ySamp, () => 0, m.xC, theta, ROSE, 0.65, "rgba(190,18,60,0.22)");
          }
        }
        if (outerOn) {
          const outGhostProf = ySamp.map((y) => [y, outerXFn(y) + (solidOn ? 0.04 : 0)]);
          addLatheSurface(quads, "y", outGhostProf, theta, BLUE, 0.18, "rgba(37,99,235,0.22)");
        }
        if (theta <= 0.02) {
          addCutawayPlane(quads, "y", ySamp, m.xC, outerXFn, 0, TEAL, 0.55, "rgba(13,148,136,0.3)");
        }
      }

      const axMaxX = m.isCustom && m.valid ? Math.max(4, m.maxX + 1) : Math.max(8, m.xR + 1);
      const axMaxY = m.isCustom && m.valid ? Math.max(4, m.maxY + 1) : Math.max(5, m.yI + 1.5);
      lines.push({ pts: [[-1, 0, 0], [axMaxX, 0, 0]], color: "#475569", width: 1.4 });
      lines.push({ pts: [[0, -0.5, 0], [0, axMaxY, 0]], color: "#475569", width: 1.4 });
      lines.push({ pts: [[0, 0, -4.5], [0, 0, 4.5]], color: "#94a3b8", width: 1.0, dash: [4, 4] });

      const renderedQuads = [];
      for (const q of quads) {
        const camVerts = q.verts.map(cam.worldToCam);
        const proj = q.verts.map(cam.project);
        const avgZ = 0.25 * (camVerts[0][2] + camVerts[1][2] + camVerts[2][2] + camVerts[3][2]);
        const e1 = vSub(camVerts[1], camVerts[0]);
        const e2 = vSub(camVerts[3], camVerts[0]);
        const normal = vNorm(vCross(e1, e2));
        renderedQuads.push({
          proj, avgZ, fill: shadeQuad(normal, q.rgb, q.alpha, q.isCap), stroke: q.strokeCss
        });
      }
      renderedQuads.sort((a, b) => b.avgZ - a.avgZ);

      for (const ln of lines) {
        ctx.save();
        ctx.strokeStyle = ln.color;
        ctx.lineWidth = ln.width;
        if (ln.dash) ctx.setLineDash(ln.dash);
        ctx.beginPath();
        ln.pts.forEach((p, idx) => {
          const pr = cam.project(p);
          if (idx === 0) ctx.moveTo(pr.x, pr.y);
          else ctx.lineTo(pr.x, pr.y);
        });
        ctx.stroke();
        ctx.restore();
      }

      for (const rq of renderedQuads) {
        ctx.beginPath();
        ctx.moveTo(rq.proj[0].x, rq.proj[0].y);
        ctx.lineTo(rq.proj[1].x, rq.proj[1].y);
        ctx.lineTo(rq.proj[2].x, rq.proj[2].y);
        ctx.lineTo(rq.proj[3].x, rq.proj[3].y);
        ctx.closePath();
        ctx.fillStyle = rq.fill;
        ctx.fill();
        if (rq.stroke) {
          ctx.strokeStyle = rq.stroke;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.font = "italic 700 13px Georgia, serif";
      ctx.fillStyle = "#1c1b18";
      const pxX = cam.project([axMaxX + 0.3, 0, 0]);
      const pxY = cam.project([0, axMaxY + 0.3, 0]);
      const pxZ = cam.project([0, 0, 4.8]);
      ctx.fillText("x", pxX.x, pxX.y);
      ctx.fillText("y", pxY.x, pxY.y);
      ctx.fillStyle = "#766f63";
      ctx.fillText("z", pxZ.x, pxZ.y);
      ctx.restore();
    }

    function renderCustomFormulaAndUI(m) {
      el.stripSwitch.style.display = "none";
      el.outerSwitch.style.display = "none";
      el.sweepRow.style.display = state.mode === "area" ? "none" : "flex";
      el.customErr.textContent = m.valid ? "" : (m.error || "Invalid equation");

      if (!m.valid) {
        el.badge2D.textContent = "Check equations";
        el.legend2D.innerHTML = "";
        el.layerChips.innerHTML = "";
        el.formulaTitle.textContent = "Custom equations";
        el.formulaSub.textContent = m.error || "";
        el.katexBox.innerHTML = "";
        el.statCards.innerHTML = "";
        el.insight.textContent = "Enter valid expressions using x (or y) and finite bounds, e.g. sqrt(5 - x^2) and x^2 + 1 on [0, 1].";
        return;
      }

      const aStr = fmtClean(m.a, 3);
      const bStr = fmtClean(m.b, 3);
      const vSym = m.varName;
      const dSym = `\\mathrm{d}${vSym}`;
      const dep = m.form === "yx" ? "y" : "x";

      el.legend2D.innerHTML = `
        <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>${dep}<sub>1</sub>: ${renderTexString(`${dep}_1 = ${m.f1Tex}`)}</span>
        <span class="legend-item"><span class="legend-swatch" style="background:var(--amber);"></span>${dep}<sub>2</sub>: ${renderTexString(`${dep}_2 = ${m.f2Tex}`)}</span>
        <span class="legend-item">${vSym} &isin; [${aStr}, ${bStr}]</span>
      `;
      el.layerChips.innerHTML = `<span style="font-family:var(--ui);font-size:12px;color:var(--muted);">Custom region on [${aStr}, ${bStr}]. Drag 3D view to inspect.</span>`;

      if (state.mode === "area") {
        el.badge2D.textContent = m.form === "yx" ? "Custom dx region" : "Custom dy region";
        el.title3D.textContent = "3D region preview";
        el.note3D.style.display = "block";
        el.note3D.textContent = "Switch to Rotate about x-axis or y-axis to sweep into 3D";
        el.formulaTitle.textContent = `Custom area (${m.form === "yx" ? "dx" : "dy"})`;
        el.formulaSub.textContent = `Integrating |${dep}₁ − ${dep}₂| over [${aStr}, ${bStr}]`;
        const tex = `\\text{Area} = \\int_{${aStr}}^{${bStr}} \\left|(${m.f1Tex}) - (${m.f2Tex})\\right|\\,${dSym} \\approx ${m.area.toFixed(4)}`;
        el.katexBox.innerHTML = renderTexString(tex, true);
        el.statCards.innerHTML = `
          <div class="stat-card ok"><span class="stat-label">Area [${aStr}, ${bStr}]</span><span class="stat-value">${m.area.toFixed(4)}</span><span class="stat-note">units&sup2;</span></div>
        `;
        el.insight.innerHTML = `Hover over the 2D plot to slide the ${m.form === "yx" ? "vertical dx" : "horizontal dy"} strip across [${aStr}, ${bStr}].`;
      } else {
        const isY = state.mode === "voly";
        const vol = isY ? m.volY : m.volX;
        const sameAxis = (state.mode === "volx" && m.form === "yx") || (state.mode === "voly" && m.form === "xy");
        el.badge2D.textContent = isY ? "Rotate about y-axis" : "Rotate about x-axis";
        el.title3D.textContent = `3D revolution about ${isY ? "y" : "x"}-axis`;
        el.note3D.style.display = "none";
        el.formulaTitle.textContent = `Volume about ${isY ? "y" : "x"}-axis (${sameAxis ? "washer" : "shell"})`;
        el.formulaSub.textContent = sameAxis
          ? `Washer integral π ∫ |R_out² − R_in²| d${vSym} over [${aStr}, ${bStr}]`
          : `Shell integral 2π ∫ |${vSym}|·|${dep}₁ − ${dep}₂| d${vSym} over [${aStr}, ${bStr}]`;
        const tex = sameAxis
          ? `V = \\pi\\int_{${aStr}}^{${bStr}} \\left|(${m.f1Tex})^2 - (${m.f2Tex})^2\\right|\\,${dSym} \\approx ${fmtPi(vol)}`
          : `V = 2\\pi\\int_{${aStr}}^{${bStr}} |${vSym}|\\left|(${m.f1Tex}) - (${m.f2Tex})\\right|\\,${dSym} \\approx ${fmtPi(vol)}`;
        el.katexBox.innerHTML = renderTexString(tex, true);
        el.statCards.innerHTML = `
          <div class="stat-card ok"><span class="stat-label">Volume (${isY ? "y" : "x"}-axis)</span><span class="stat-value">${fmtPi(vol)}</span><span class="stat-note">&approx; ${vol.toFixed(4)} units&sup3;</span></div>
          <div class="stat-card teal"><span class="stat-label">Cross-section area</span><span class="stat-value">${m.area.toFixed(4)}</span><span class="stat-note">units&sup2;</span></div>
        `;
        el.insight.innerHTML = sameAxis
          ? `Sweeping [${aStr}, ${bStr}] around the ${isY ? "y" : "x"}-axis forms washers/discs.`
          : `Because the curves are given in terms of <em>${vSym}</em> while rotating about the ${isY ? "y" : "x"}-axis, cylindrical shells give <em>V</em> &approx; ${fmtPi(vol)}. Switch Form to <em>${isY ? "x = g(y)" : "y = f(x)"}</em> for the washer integral.`;
      }
    }

    function syncAngle() {
      const deg = Math.round((state.theta * 180) / Math.PI);
      el.theta.value = String(state.theta);
      el.thetaReadout.textContent = `θ = ${(state.theta / Math.PI).toFixed(2)}π (${deg}°)`;
      el.presetBtns.forEach((b) => {
        b.classList.toggle("active-pill", Math.abs(parseFloat(b.dataset.angle) - state.theta) < 0.04);
      });
    }

    function renderFormulaAndUI(m) {
      el.modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.intMode === state.mode));
      el.customToggle.checked = state.customMode;
      el.presetStrip.hidden = state.customMode;
      el.customStrip.hidden = !state.customMode;
      el.randomize.style.display = state.customMode ? "none" : "";

      syncAngle();

      if (m.isCustom) {
        renderCustomFormulaAndUI(m);
        return;
      }

      el.stripSwitch.style.display = state.mode === "area" ? "inline-flex" : "none";
      el.outerSwitch.style.display = state.mode === "voly" ? "inline-flex" : "none";
      el.sweepRow.style.display = state.mode === "area" ? "none" : "flex";

      el.stripBtns.forEach((b) => b.classList.toggle("active", b.dataset.strip === state.stripDir));
      el.outerBtns.forEach((b) => b.classList.toggle("active", b.dataset.outer === state.volYOuter));

      el.curveType.value = state.curveType;
      el.x0.min = state.curveType === "hyperbola" ? "0.5" : "0";
      el.x0.value = String(m.x0);
      el.x0Val.textContent = m.x0.toFixed(2);
      el.aVal.textContent = m.a.toFixed(2);
      el.y0Val.textContent = m.y0.toFixed(2);
      el.xr.min = String(Math.max(m.x0 + 2.0, 4.5));
      el.xr.value = String(m.xR);
      el.xrVal.textContent = m.xR.toFixed(2);

      const x0Str = fmtClean(m.x0, 2);
      const xIStr = fmtClean(m.xI, 2);
      const yIStr = fmtClean(m.yI, 2);
      const xRStr = fmtClean(m.xR, 2);

      if (state.mode === "area") {
        el.badge2D.textContent = state.stripDir === "dx" ? "Vertical strips (dx)" : "Horizontal strips (dy)";
        el.title3D.textContent = "3D region and slice preview";
        el.note3D.style.display = "block";
        el.note3D.textContent = "Switch to Rotate about x-axis or y-axis to sweep into 3D";
        el.legend2D.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>C: ${renderTexString(m.curveTex)}</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--amber);"></span>L: ${renderTexString(m.lineTex)}</span>
          <span class="legend-item">1:1 scale, intersection (${xIStr}, ${yIStr})</span>
        `;
        el.layerChips.innerHTML = `<span style="font-family:var(--ui);font-size:12px;color:var(--muted);">Toggle dx strips vs dy strips on the left to compare both integrals.</span>`;

        el.formulaTitle.innerHTML = state.stripDir === "dx"
          ? "Area with vertical strips (dx): split at x<sub>i</sub>"
          : "Area with horizontal strips (dy): single integral";
        el.formulaSub.textContent = `Curve C meets line L at (${xIStr}, ${yIStr})`;

        const tex = state.stripDir === "dx"
          ? `\\text{Area} = \\int_{${x0Str}}^{${xIStr}} y_C\\,\\mathrm{d}x + \\int_{${xIStr}}^{${xRStr}} y_L\\,\\mathrm{d}x \\approx ${m.area1.toFixed(4)} + ${m.area2.toFixed(4)} = ${m.areaDx.toFixed(4)}`
          : `\\text{Area} = \\int_{0}^{${yIStr}} \\big(x_L(y) - x_C(y)\\big)\\,\\mathrm{d}y \\approx ${m.areaDy.toFixed(4)}`;

        el.katexBox.innerHTML = `
          <div>${renderTexString(tex, true)}</div>
          <div style="font-size:0.9rem;color:var(--muted);text-align:center;">
            ${renderTexString(state.stripDir === "dx" ? `${m.curveTex}, \\quad ${m.lineTex}` : `${m.lineInvTex}, \\quad ${m.curveInvTex}`, false)}
          </div>
        `;
        el.statCards.innerHTML = `
          <div class="stat-card teal"><span class="stat-label">dx under C [${x0Str}, ${xIStr}]</span><span class="stat-value">${m.area1.toFixed(4)}</span><span class="stat-note">Left piece</span></div>
          <div class="stat-card amber"><span class="stat-label">dx under L [${xIStr}, ${xRStr}]</span><span class="stat-value">${m.area2.toFixed(4)}</span><span class="stat-note">Right triangle</span></div>
          <div class="stat-card ok"><span class="stat-label">Single dy [0, ${yIStr}]</span><span class="stat-value">${m.areaDy.toFixed(4)}</span><span class="stat-note">Matches dx sum (${m.areaDx.toFixed(4)})</span></div>
        `;
        el.insight.innerHTML = state.stripDir === "dx"
          ? `The upper boundary switches from curve <em>C</em> to line <em>L</em> at <em>x</em> = ${xIStr}, so integrating with respect to <em>x</em> splits into two integrals. Switch to <strong>dy strips</strong> to cover the whole region in one integral.`
          : `Scanning horizontally from <em>y</em> = 0 to ${yIStr}, the right boundary stays on line <em>L</em> and the left boundary stays on curve <em>C</em>, so one integral with respect to <em>y</em> gives the same area.`;
      } else if (state.mode === "volx") {
        el.badge2D.innerHTML = "Split at x<sub>i</sub> = " + xIStr;
        el.title3D.textContent = "3D revolution about x-axis";
        el.note3D.style.display = "none";
        el.legend2D.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>Chunk 1 under C [${x0Str}, ${xIStr}]</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--amber);"></span>Chunk 2 cone under L [${xIStr}, ${xRStr}]</span>
        `;
        el.layerChips.innerHTML = `
          <button type="button" class="layer-chip ${state.layersX.chunk1 ? "on" : ""}" data-lx="chunk1"><span class="dot" style="background:var(--teal);"></span>Chunk 1 (under C)</button>
          <button type="button" class="layer-chip ${state.layersX.chunk2 ? "on" : ""}" data-lx="chunk2"><span class="dot" style="background:var(--amber);"></span>Chunk 2 (cone under L)</button>
        `;
        el.layerChips.querySelectorAll("[data-lx]").forEach((btn) => {
          btn.onclick = () => {
            state.layersX[btn.dataset.lx] = !state.layersX[btn.dataset.lx];
            renderAll();
          };
        });

        el.formulaTitle.textContent = "Volume of revolution about the x-axis (discs dx)";
        el.formulaSub.textContent = "Each vertical dx strip sweeps a disc of radius y and thickness dx";
        const tex = `V = \\pi\\int_{${x0Str}}^{${xIStr}} y_C^2\\,\\mathrm{d}x + \\pi\\int_{${xIStr}}^{${xRStr}} y_L^2\\,\\mathrm{d}x \\approx ${fmtPi(m.volX1)} + ${fmtPi(m.volX2)} = ${fmtPi(m.volXTotal)}`;
        el.katexBox.innerHTML = renderTexString(tex, true);
        el.statCards.innerHTML = `
          <div class="stat-card teal"><span class="stat-label">Chunk 1 (curve)</span><span class="stat-value">${fmtPi(m.volX1)}</span><span class="stat-note">&approx; ${m.volX1.toFixed(3)}</span></div>
          <div class="stat-card amber"><span class="stat-label">Chunk 2 (cone)</span><span class="stat-value">${fmtPi(m.volX2)}</span><span class="stat-note">&approx; ${m.volX2.toFixed(3)}</span></div>
          <div class="stat-card ok"><span class="stat-label">Total volume</span><span class="stat-value">${fmtPi(m.volXTotal)}</span><span class="stat-note">&approx; ${m.volXTotal.toFixed(3)}</span></div>
        `;
        el.insight.innerHTML = `Rotating around the <em>x</em>-axis uses <em>&pi; &int; y&sup2; dx</em>. Because the top curve switches at <em>x</em> = ${xIStr}, add the volume under <em>C</em> to the cone under <em>L</em> (or find the cone with ⅓&pi;r&sup2;h).`;
      } else {
        const isLine = state.volYOuter === "line";
        const outerV = isLine ? m.volY_outerLine : m.volY_outerWall;
        const netV = isLine ? m.volY_netLine : m.volY_netWall;
        const outerLabel = isLine ? "Frustum under L" : `Cylinder x = ${xIStr}`;
        const outerFormulaTerm = isLine ? `x_L(y)^2` : `${xIStr}^2`;

        el.badge2D.textContent = isLine ? "Washer: line minus curve" : "Collar: cylinder minus curve";
        el.title3D.textContent = "3D revolution about y-axis (washer)";
        el.note3D.style.display = "none";
        el.legend2D.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>Net solid (${fmtPi(netV)})</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--rose);"></span>Subtracted inner core (${fmtPi(m.volY_inner)})</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--blue);"></span>Outer envelope (${fmtPi(outerV)})</span>
        `;
        el.layerChips.innerHTML = `
          <button type="button" class="layer-chip ${state.layersY.solid ? "on" : ""}" data-ly="solid"><span class="dot" style="background:var(--teal);"></span>Net solid</button>
          <button type="button" class="layer-chip ${state.layersY.inner ? "on" : ""}" data-ly="inner"><span class="dot" style="background:var(--rose);"></span>Inner cutout (subtracted)</button>
          <button type="button" class="layer-chip ${state.layersY.outer ? "on" : ""}" data-ly="outer"><span class="dot" style="background:var(--blue);"></span>Outer envelope</button>
        `;
        el.layerChips.querySelectorAll("[data-ly]").forEach((btn) => {
          btn.onclick = () => {
            state.layersY[btn.dataset.ly] = !state.layersY[btn.dataset.ly];
            renderAll();
          };
        });

        el.formulaTitle.textContent = "Volume about the y-axis: outer squared minus inner squared";
        el.formulaSub.textContent = `Integrate with respect to y from 0 to ${yIStr}; the dashed rose gap is the hollow core you subtract`;
        const tex = `\\begin{aligned}
          V &= \\pi\\int_{0}^{${yIStr}} \\Big(\\underbrace{${outerFormulaTerm}}_{R_{\\text{out}}^2} - \\underbrace{x_C(y)^2}_{R_{\\text{in}}^2}\\Big)\\,\\mathrm{d}y \\\\
            &\\approx ${fmtPi(outerV)} - ${fmtPi(m.volY_inner)} = ${fmtPi(netV)}
        \\end{aligned}`;
        el.katexBox.innerHTML = `
          <div>${renderTexString(tex, true)}</div>
          <div style="font-size:0.9rem;color:var(--muted);text-align:center;">
            ${renderTexString(`x_C(y) \\text{ from } ${m.curveInvTex}`, false)}
          </div>
        `;
        el.statCards.innerHTML = `
          <div class="stat-card"><span class="stat-label">Outer (${outerLabel})</span><span class="stat-value">${fmtPi(outerV)}</span><span class="stat-note">&approx; ${outerV.toFixed(3)}</span></div>
          <div class="stat-card rose"><span class="stat-label">&minus; Inner core</span><span class="stat-value">${fmtPi(m.volY_inner)}</span><span class="stat-note">Hole inside C</span></div>
          <div class="stat-card ok"><span class="stat-label">= Net solid</span><span class="stat-value">${fmtPi(netV)}</span><span class="stat-note">&approx; ${netV.toFixed(3)}</span></div>
        `;
        el.insight.innerHTML = `Rotating a horizontal <em>dy</em> strip forms a washer with area <em>&pi;(R<sub>out</sub>&sup2; &minus; R<sub>in</sub>&sup2;)</em>, not <em>&pi;(R<sub>out</sub> &minus; R<sub>in</sub>)&sup2;</em>. Toggle <strong>Inner cutout</strong> above to inspect the hollow core that gets subtracted.`;
      }
    }

    function getActiveModel() {
      if (state.customMode) {
        const c = state.customForm === "xy" ? state.customXY : state.customYX;
        return computeCustomIntModel({ form: state.customForm, ...c });
      }
      return computeIntModel(state);
    }

    function syncCustomInputs() {
      const c = state.customForm === "xy" ? state.customXY : state.customYX;
      const isXY = state.customForm === "xy";
      el.customForm.value = state.customForm;
      el.customL1.innerHTML = isXY ? "x<sub>1</sub>(y)" : "y<sub>1</sub>(x)";
      el.customL2.innerHTML = isXY ? "x<sub>2</sub>(y)" : "y<sub>2</sub>(x)";
      el.customLA.textContent = isXY ? "y from" : "x from";
      el.customF1.value = c.f1;
      el.customF2.value = c.f2;
      el.customA.value = c.a;
      el.customB.value = c.b;
    }

    let activeModel;
    function renderAll() {
      activeModel = getActiveModel();
      renderFormulaAndUI(activeModel);
      draw2D(activeModel);
      draw3D(activeModel);
    }

    function renderPrelim() {
      el.hciStem.innerHTML = renderMathMarkup(
        "The region $A$ is bounded by the curves $y = \\sqrt{x + 1}$, $y = \\sqrt{7 - 2x}$, the $x$-axis and the $y$-axis."
      );
      el.hciPromptA.innerHTML = renderMathMarkup("<strong>(a)</strong> Find the exact area of $A$.");
      el.hciPromptB.innerHTML = renderMathMarkup("<strong>(b)</strong> Find the volume of the solid obtained when $A$ is rotated through $2\\pi$ radians about the $y$-axis.");
      el.hciSol.innerHTML = renderMathMarkup(
        `<strong>(a)</strong> Intersection of $y = \\sqrt{x+1}$ and $y = \\sqrt{7-2x}$: $x+1 = 7-2x \\implies x = 2,\\; y = \\sqrt{3}$.<br>` +
        `$$\\text{Area} = \\int_0^2 \\sqrt{x+1}\\,\\mathrm{d}x + \\int_2^{3.5} \\sqrt{7-2x}\\,\\mathrm{d}x = 3\\sqrt{3} - \\frac{2}{3} \\approx 4.529$$` +
        `<strong>(b)</strong> Rewrite in terms of $y$: $x = \\frac{7 - y^2}{2}$ (outer) and $x = y^2 - 1$ (inner, starting only at $y = 1$ since the curve hits the $y$-axis at $(0, 1)$):<br>` +
        `$$V = \\pi\\int_0^{\\sqrt{3}} \\left(\\frac{7 - y^2}{2}\\right)^2 \\mathrm{d}y - \\pi\\int_1^{\\sqrt{3}} (y^2 - 1)^2\\,\\mathrm{d}y \\approx 47.4\\text{ units}^3\\text{ (3 s.f.)}$$`
      );
    }

    el.customToggle.onchange = () => {
      state.customMode = el.customToggle.checked;
      if (state.customMode) syncCustomInputs();
      renderAll();
    };
    el.customForm.onchange = () => {
      state.customForm = el.customForm.value;
      syncCustomInputs();
      renderAll();
    };
    const onCustomInput = () => {
      const c = state.customForm === "xy" ? state.customXY : state.customYX;
      c.f1 = el.customF1.value;
      c.f2 = el.customF2.value;
      c.a = el.customA.value;
      c.b = el.customB.value;
      renderAll();
    };
    [el.customF1, el.customF2, el.customA, el.customB].forEach((inp) => {
      inp.addEventListener("input", onCustomInput);
    });
    el.modeBtns.forEach((btn) => { btn.onclick = () => { state.mode = btn.dataset.intMode; renderAll(); }; });
    el.stripBtns.forEach((btn) => { btn.onclick = () => { state.stripDir = btn.dataset.strip; renderAll(); }; });
    el.outerBtns.forEach((btn) => { btn.onclick = () => { state.volYOuter = btn.dataset.outer; renderAll(); }; });
    el.showStrip.onchange = () => { state.showStrip = el.showStrip.checked; renderAll(); };
    el.curveType.onchange = () => {
      state.curveType = el.curveType.value;
      if (state.curveType === "hyperbola" && state.x0 < 0.5) state.x0 = 1.0;
      if (state.xR < state.x0 + 2.0) state.xR = state.x0 + 2.0;
      renderAll();
    };
    el.x0.oninput = () => {
      state.x0 = parseFloat(el.x0.value);
      if (state.xR < state.x0 + 2.0) state.xR = state.x0 + 2.0;
      renderAll();
    };
    el.a.oninput = () => { state.a = parseFloat(el.a.value); renderAll(); };
    el.y0.oninput = () => { state.y0 = parseFloat(el.y0.value); renderAll(); };
    el.xr.oninput = () => { state.xR = parseFloat(el.xr.value); renderAll(); };

    el.randomize.onclick = () => {
      const types = ["sqrt", "hyperbola", "parabola"];
      const t = types[Math.floor(Math.random() * types.length)];
      const x0 = t === "hyperbola"
        ? 0.5 + Math.floor(Math.random() * 6) * 0.5
        : Math.floor(Math.random() * 7) * 0.5;
      const a = 0.75 + Math.floor(Math.random() * 9) * 0.25;
      const y0 = 3.5 + Math.floor(Math.random() * 13) * 0.25;
      const minXr = Math.max(x0 + 2.5, 5.0);
      const xR = Math.min(10.0, minXr + Math.floor(Math.random() * 12) * 0.25);
      Object.assign(state, { curveType: t, x0, a, y0, xR });
      renderAll();
    };

    el.resetPreset.onclick = () => {
      if (state.customMode) {
        state.customYX = { f1: "sqrt(5 - x^2)", f2: "x^2 + 1", a: "0", b: "1" };
        state.customXY = { f1: "sqrt(5 - y^2)", f2: "sqrt(y - 1)", a: "1", b: "2" };
        state.theta = TAU;
        syncCustomInputs();
      } else {
        Object.assign(state, { curveType: "sqrt", x0: 1.5, a: 1.5, y0: 5.0, xR: 8.0, theta: TAU });
      }
      renderAll();
    };

    el.canvas2D.addEventListener("pointermove", (e) => {
      const rect = el.canvas2D.getBoundingClientRect();
      const m = getActiveModel();
      const T = get2DFrame(rect.width, rect.height, m);
      const wx = T.toWorldX(e.clientX - rect.left);
      const wy = T.toWorldY(e.clientY - rect.top);
      state.hover2D = { x: wx, y: wy };
      el.coordReadout.textContent = `(x, y) = (${wx.toFixed(2)}, ${wy.toFixed(2)})`;
      draw2D(m);
      if (state.mode === "area") draw3D(m);
    });
    el.canvas2D.addEventListener("pointerleave", () => {
      state.hover2D = null;
      el.coordReadout.textContent = "Hover plot to slide strip";
      const m = getActiveModel();
      draw2D(m);
      if (state.mode === "area") draw3D(m);
    });

    let rafId = null;
    function stopPlay() {
      state.playing = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
      el.btnPlay.textContent = "Sweep 2π";
    }
    el.btnPlay.onclick = () => {
      if (state.playing) { stopPlay(); return; }
      state.playing = true;
      if (state.theta >= TAU - 0.05) state.theta = 0;
      el.btnPlay.textContent = "Pause";
      let last = performance.now();
      const tick = (now) => {
        if (!state.playing) return;
        if (!container.isConnected || state.mode === "area") { stopPlay(); return; }
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        state.theta = Math.min(TAU, state.theta + dt * 2.2);
        syncAngle();
        draw3D(activeModel);
        if (state.theta >= TAU) { stopPlay(); return; }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };
    el.theta.oninput = () => { stopPlay(); state.theta = parseFloat(el.theta.value); renderAll(); };
    el.presetBtns.forEach((btn) => {
      btn.onclick = () => { stopPlay(); state.theta = parseFloat(btn.dataset.angle); renderAll(); };
    });
    el.resetCam.onclick = () => {
      state.camX = { yaw: 0.62, pitch: 0.36, zoom: 1.0 };
      state.camY = { yaw: 0.56, pitch: 0.42, zoom: 1.0 };
      draw3D(getActiveModel());
    };

    attachOrbit(el.canvas3D, () => (state.mode === "voly" ? state.camY : state.camX), () => draw3D(getActiveModel()));

    el.hciCheckA.onclick = () => {
      const v = evalMathInput(el.hciAnsA.value);
      const target = 3 * Math.sqrt(3) - 2 / 3;
      const ok = Number.isFinite(v) && Math.abs(v - target) <= 0.02;
      el.hciFbA.innerHTML = ok
        ? `<span class="feedback-pill ok"><span>Correct. Exact: 3&radic;3 &minus; 2/3 (&approx; ${target.toFixed(3)})</span></span>`
        : `<span class="feedback-pill bad"><span>Not quite. Split at x = 2 and integrate with respect to x.</span></span>`;
    };
    el.hciCheckB.onclick = () => {
      const v = evalMathInput(el.hciAnsB.value);
      const target = 47.3832601;
      const ok = Number.isFinite(v) && Math.abs(v - target) <= 0.25;
      el.hciFbB.innerHTML = ok
        ? `<span class="feedback-pill ok"><span>Correct. 47.4 (exact &approx; 47.383)</span></span>`
        : `<span class="feedback-pill bad"><span>Check limits: outer runs [0, &radic;3], inner cutout runs [1, &radic;3].</span></span>`;
    };
    el.hciToggleSol.onclick = () => {
      const show = el.hciSol.hidden;
      el.hciSol.hidden = !show;
      el.hciToggleSol.textContent = show ? "Hide worked solution" : "Show worked solution";
    };

    renderPrelim();
    renderAll();

    return {
      onShow: renderAll,
      onResize: () => {
        const m = getActiveModel();
        draw2D(m);
        draw3D(m);
      },
      onKatexReady: () => {
        renderPrelim();
        renderAll();
      }
    };
  }

  L.register("int", {
    title: "Integration: area and volumes",
    mount,
    selfChecks: (check) => {
      for (const curveType of ["sqrt", "hyperbola", "parabola"]) {
        const m = computeIntModel({ curveType, x0: 1.5, a: 1.5, y0: 5.0, xR: 8.0 });
        check(`Lab1 ${curveType} intersection residual`, Math.abs(m.yC(m.xI) - m.yL(m.xI)) < 1e-6);
        check(`Lab1 ${curveType} areaDx == areaDy`, Math.abs(m.areaDx - m.areaDy) < 1e-4);
      }
      const hyp = computeIntModel({ curveType: "hyperbola", x0: 4, a: 1, y0: 5.5, xR: 11 });
      check("Lab1 hyperbola intersection (5,3)", Math.abs(hyp.xI - 5) < 1e-6 && Math.abs(hyp.yI - 3) < 1e-6);
      check("Lab1 hyperbola volX == 67pi/3", Math.abs(hyp.volXTotal - (67 / 3) * Math.PI) < 1e-4);
      check("Lab1 hyperbola volY wall == 18pi", Math.abs(hyp.volY_netWall - 18 * Math.PI) < 1e-4);

      const hciArea = simpson((x) => Math.sqrt(x + 1), 0, 2, 600) + simpson((x) => Math.sqrt(7 - 2 * x), 2, 3.5, 600);
      const hciVolY = Math.PI * simpson((y) => Math.pow((7 - y * y) / 2, 2), 0, Math.sqrt(3), 600)
                    - Math.PI * simpson((y) => Math.pow(y * y - 1, 2), 1, Math.sqrt(3), 600);
      check("HCI 2025 P2 Q1 area", Math.abs(hciArea - (3 * Math.sqrt(3) - 2 / 3)) < 1e-4);
      check("HCI 2025 P2 Q1 y-axis vol", Math.abs(hciVolY - 47.3832601) < 1e-3);

      // Custom equation mode check (user's screenshot problem: y = sqrt(5 - x^2) and y = x^2 + 1 on [0, 1])
      const custYX = computeCustomIntModel({ form: "yx", f1: "sqrt(5 - x^2)", f2: "x^2 + 1", a: "0", b: "1" });
      check("Custom yx valid", custYX.valid);
      const custXY1 = computeCustomIntModel({ form: "xy", f1: "sqrt(y - 1)", f2: "0", a: "1", b: "2" });
      const custXY2 = computeCustomIntModel({ form: "xy", f1: "sqrt(5 - y^2)", f2: "0", a: "2", b: "sqrt(5)" });
      const expectedVolY = Math.PI * (10 * Math.sqrt(5) / 3 - 41 / 6);
      check("Custom xy volY matches exact", custXY1.valid && custXY2.valid && Math.abs((custXY1.volY + custXY2.volY) - expectedVolY) < 1e-3);
      check("Custom yx shell volY matches washer volY", Math.abs(custYX.volY - expectedVolY) < 1e-2);
    }
  });
})();
