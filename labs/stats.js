(() => {
  "use strict";

  const L = (typeof window !== "undefined" ? window : globalThis).H2Labs;
  const {
    renderTexString, renderMathMarkup, evalMathInput,
    fmtClean, normCdf, normInv, fitCanvas, drawArrowHead, drawLabelPill
  } = L;

  function normalPdf(x, mu, sd) {
    const z = (x - mu) / sd;
    return Math.exp(-0.5 * z * z) / (sd * Math.sqrt(2 * Math.PI));
  }

  function computeHTest(mu0, sigma, n, xbar, tail, alpha) {
    const se = sigma / Math.sqrt(n);
    const zObs = (xbar - mu0) / se;
    let pVal, zCritLow = null, zCritHigh = null;
    if (tail === "left") {
      pVal = normCdf(zObs);
      zCritLow = normInv(alpha);
    } else if (tail === "right") {
      pVal = 1 - normCdf(zObs);
      zCritHigh = normInv(1 - alpha);
    } else {
      pVal = 2 * (1 - normCdf(Math.abs(zObs)));
      zCritHigh = normInv(1 - alpha / 2);
      zCritLow = -zCritHigh;
    }
    const reject = pVal < alpha;
    return { se, zObs, pVal, zCritLow, zCritHigh, reject };
  }

  function popPdf(shape, x, mu, sd) {
    if (shape === "normal") return normalPdf(x, mu, sd);
    if (shape === "exp") {
      const shift = mu - sd;
      if (x < shift) return 0;
      return (1 / sd) * Math.exp(-(x - shift) / sd);
    }
    const half = Math.sqrt(3) * sd;
    return x >= mu - half && x <= mu + half ? 1 / (2 * half) : 0;
  }

  function samplePopMean(shape, mu, sd, n) {
    let sum = 0;
    for (let i = 0; i < n; i++) {
      const u = Math.max(1e-9, Math.random());
      if (shape === "normal") {
        const u2 = Math.random();
        const z = Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * u2);
        sum += mu + sd * z;
      } else if (shape === "exp") {
        sum += (mu - sd) + (-sd * Math.log(u));
      } else {
        const half = Math.sqrt(3) * sd;
        sum += mu + (2 * Math.random() - 1) * half;
      }
    }
    return sum / n;
  }

  function mount(container) {
    container.innerHTML = `
      <div class="card controls-band">
        <div class="controls-top">
          <div class="segmented" role="tablist" aria-label="Statistics modes">
            <button type="button" class="seg-btn active" data-st-mode="htest">1. Hypothesis test (p-value and &alpha;)</button>
            <button type="button" class="seg-btn" data-st-mode="clt">2. Central limit theorem (n grows)</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn" id="st-action-btn">Randomize</button>
            <button type="button" class="btn sm" id="st-reset">Reset</button>
          </div>
        </div>
        <div class="param-strip" id="st-param-strip"></div>
      </div>

      <div class="stage-vec">
        <section class="card">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title" id="st-canvas-title">Sampling distribution of X̄</h2>
              <span class="badge accent" id="st-badge-mode">Left-tailed</span>
            </div>
            <div class="panel-controls" id="st-header-controls"></div>
          </div>
          <div class="canvas-stage tall">
            <canvas id="st-canvas"></canvas>
            <div class="canvas-chip chip-tr" id="st-top-chip">Compare p-value area against &alpha;</div>
          </div>
          <div class="legend-bar" id="st-legend"></div>
        </section>

        <section class="card vec-math-panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title">Live working</h2>
            </div>
            <span class="badge" id="st-status-badge">Decision</span>
          </div>
          <div class="vec-math-body">
            <div class="explore-box" id="st-metrics-box"></div>
            <div class="katex-box compact" id="st-katex-main"></div>
            <div class="katex-box compact" id="st-katex-detail"></div>
            <div class="insight-callout" id="st-insight"></div>
          </div>
        </section>
      </div>

      <section class="card prelim-card">
        <div class="prelim-top">
          <div class="prelim-title-wrap">
            <span class="prelim-tag">Prelim example</span>
            <h2 style="margin:0;font-size:1.05rem;">ACJC 2025 Paper 2 Q11</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="prelim-meta">Hypothesis testing: 1-tail z-test with CLT</span>
            <button type="button" class="btn primary sm" id="acjc-st-load">Load into visualizer</button>
          </div>
        </div>
        <p class="prelim-stem" id="acjc-st-stem"></p>
        <div class="prelim-parts">
          <div class="prelim-part">
            <div class="prelim-prompt" id="acjc-st-prompt"></div>
            <div class="check-row">
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">z =</span>
              <input type="text" class="ans-input" style="min-width:90px;width:90px;" id="acjc-st-z" placeholder="e.g. -1.56" />
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">p-value =</span>
              <input type="text" class="ans-input" style="min-width:95px;width:95px;" id="acjc-st-p" placeholder="e.g. 0.0599" />
              <select class="ans-input" style="min-width:155px;" id="acjc-st-dec">
                <option value="reject">Reject H₀</option>
                <option value="keep">Do not reject H₀</option>
              </select>
              <button type="button" class="btn primary sm" id="acjc-st-check">Check</button>
              <span id="acjc-st-fb"></span>
            </div>
          </div>
        </div>
        <div>
          <button type="button" class="btn sm" id="acjc-st-toggle-sol">Show worked solution</button>
        </div>
        <div class="solution-box" id="acjc-st-solution" hidden></div>
      </section>
    `;

    const state = {
      mode: "htest",
      htest: {
        tail: "left",
        alpha: 0.05,
        mu0: 10.0,
        sigma: 2.0,
        n: 36,
        xbar: 9.3,
        showAlpha: true,
        showPval: true,
        showPop: false
      },
      clt: {
        shape: "exp", // "normal" | "exp" | "uniform"
        mu: 5.0,
        sigma: 2.0,
        n: 12,
        samples: []
      }
    };

    function resampleClt() {
      const st = state.clt;
      st.samples = [];
      for (let i = 0; i < 300; i++) st.samples.push(samplePopMean(st.shape, st.mu, st.sigma, st.n));
    }
    resampleClt();

    const el = {
      modeBtns: [...container.querySelectorAll("[data-st-mode]")],
      actionBtn: container.querySelector("#st-action-btn"),
      reset: container.querySelector("#st-reset"),
      paramStrip: container.querySelector("#st-param-strip"),
      canvasTitle: container.querySelector("#st-canvas-title"),
      badgeMode: container.querySelector("#st-badge-mode"),
      headerControls: container.querySelector("#st-header-controls"),
      canvas: container.querySelector("#st-canvas"),
      topChip: container.querySelector("#st-top-chip"),
      legend: container.querySelector("#st-legend"),
      statusBadge: container.querySelector("#st-status-badge"),
      metricsBox: container.querySelector("#st-metrics-box"),
      katexMain: container.querySelector("#st-katex-main"),
      katexDetail: container.querySelector("#st-katex-detail"),
      insight: container.querySelector("#st-insight"),
      acjcStem: container.querySelector("#acjc-st-stem"),
      acjcPrompt: container.querySelector("#acjc-st-prompt"),
      acjcLoad: container.querySelector("#acjc-st-load"),
      acjcZ: container.querySelector("#acjc-st-z"),
      acjcP: container.querySelector("#acjc-st-p"),
      acjcDec: container.querySelector("#acjc-st-dec"),
      acjcCheck: container.querySelector("#acjc-st-check"),
      acjcFb: container.querySelector("#acjc-st-fb"),
      acjcToggleSol: container.querySelector("#acjc-st-toggle-sol"),
      acjcSol: container.querySelector("#acjc-st-solution")
    };

    function shadeTail(ctx, toX, toY, mu, sd, xStart, xEnd, fillCss) {
      if (xEnd <= xStart) return;
      ctx.save();
      ctx.fillStyle = fillCss;
      ctx.beginPath();
      ctx.moveTo(toX(xStart), toY(0));
      const N = 80;
      for (let i = 0; i <= N; i++) {
        const x = xStart + ((xEnd - xStart) * i) / N;
        ctx.lineTo(toX(x), toY(normalPdf(x, mu, sd)));
      }
      ctx.lineTo(toX(xEnd), toY(0));
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    function drawHTest(ctx, w, h) {
      const st = state.htest;
      const res = computeHTest(st.mu0, st.sigma, st.n, st.xbar, st.tail, st.alpha);
      const padL = 36, padR = 24, padT = 36, padB = 56;
      const zMin = -4.2, zMax = 4.2;
      const xMin = st.mu0 + zMin * res.se;
      const xMax = st.mu0 + zMax * res.se;
      const peakY = normalPdf(st.mu0, st.mu0, res.se) * 1.15;

      const toX = (x) => padL + ((x - xMin) / (xMax - xMin)) * (w - padL - padR);
      const toY = (y) => h - padB - (y / peakY) * (h - padT - padB);

      // Shade alpha critical regions
      if (st.showAlpha) {
        if (res.zCritLow !== null) shadeTail(ctx, toX, toY, st.mu0, res.se, xMin, st.mu0 + res.zCritLow * res.se, "rgba(190, 18, 60, 0.25)");
        if (res.zCritHigh !== null) shadeTail(ctx, toX, toY, st.mu0, res.se, st.mu0 + res.zCritHigh * res.se, xMax, "rgba(190, 18, 60, 0.25)");
      }

      // Shade p-value tail(s)
      if (st.showPval) {
        const xObs = Math.max(xMin, Math.min(xMax, st.xbar));
        if (st.tail === "left") {
          shadeTail(ctx, toX, toY, st.mu0, res.se, xMin, xObs, "rgba(13, 148, 136, 0.30)");
        } else if (st.tail === "right") {
          shadeTail(ctx, toX, toY, st.mu0, res.se, xObs, xMax, "rgba(13, 148, 136, 0.30)");
        } else {
          const absZ = Math.min(4.2, Math.abs(res.zObs));
          shadeTail(ctx, toX, toY, st.mu0, res.se, xMin, st.mu0 - absZ * res.se, "rgba(13, 148, 136, 0.30)");
          shadeTail(ctx, toX, toY, st.mu0, res.se, st.mu0 + absZ * res.se, xMax, "rgba(13, 148, 136, 0.30)");
        }
      }

      // Optional population X curve
      if (st.showPop) {
        ctx.save();
        ctx.strokeStyle = "rgba(118, 111, 99, 0.55)";
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        for (let i = 0; i <= 140; i++) {
          const x = xMin + ((xMax - xMin) * i) / 140;
          const py = toY(normalPdf(x, st.mu0, st.sigma));
          if (i === 0) ctx.moveTo(toX(x), py);
          else ctx.lineTo(toX(x), py);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Sampling distribution curve
      ctx.save();
      ctx.strokeStyle = "#1e3a5f";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const x = xMin + ((xMax - xMin) * i) / 180;
        const py = toY(normalPdf(x, st.mu0, res.se));
        if (i === 0) ctx.moveTo(toX(x), py);
        else ctx.lineTo(toX(x), py);
      }
      ctx.stroke();
      ctx.restore();

      // Axis & dual ticks (xbar and z)
      const baseY = toY(0);
      ctx.save();
      ctx.strokeStyle = "#1c1b18";
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(padL - 8, baseY); ctx.lineTo(w - padR + 8, baseY); ctx.stroke();
      ctx.font = "500 10.5px system-ui, sans-serif";
      ctx.fillStyle = "#766f63";
      ctx.textAlign = "center";
      for (let z = -3; z <= 3; z++) {
        const x = st.mu0 + z * res.se;
        const px = toX(x);
        ctx.beginPath(); ctx.moveTo(px, baseY - 3); ctx.lineTo(px, baseY + 3); ctx.stroke();
        ctx.fillText(fmtClean(x, 2), px, baseY + 15);
        ctx.fillText(`z=${z}`, px, baseY + 31);
      }
      ctx.restore();

      // Critical and observed vertical markers
      const drawMarker = (xVal, label, color, yTopOffset) => {
        const clamped = Math.max(xMin, Math.min(xMax, xVal));
        const px = toX(clamped);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.8;
        ctx.setLineDash([4, 3]);
        ctx.beginPath(); ctx.moveTo(px, baseY); ctx.lineTo(px, padT + yTopOffset); ctx.stroke();
        ctx.restore();
        drawLabelPill(ctx, label, px, padT + yTopOffset - 10, "rgba(255,254,251,0.93)", color, "rgba(226,221,210,0.9)");
      };

      if (res.zCritLow !== null) drawMarker(st.mu0 + res.zCritLow * res.se, `z_c=${res.zCritLow.toFixed(2)}`, "#be123c", 38);
      if (res.zCritHigh !== null) drawMarker(st.mu0 + res.zCritHigh * res.se, `z_c=${res.zCritHigh.toFixed(2)}`, "#be123c", 38);
      drawMarker(st.xbar, `x̄=${fmtClean(st.xbar, 2)} (z=${res.zObs.toFixed(2)})`, "#0d9488", 12);
    }

    function drawClt(ctx, w, h) {
      const st = state.clt;
      const se = st.sigma / Math.sqrt(st.n);
      const padL = 36, padR = 24, padT = 32, padB = 42;
      const span = Math.max(3.6 * st.sigma, 4 * se);
      const xMin = st.mu - span;
      const xMax = st.mu + span;

      // Bin 300 simulated sample means
      const nBins = 24;
      const binW = (xMax - xMin) / nBins;
      const bins = new Array(nBins).fill(0);
      for (const v of st.samples) {
        const idx = Math.floor((v - xMin) / binW);
        if (idx >= 0 && idx < nBins) bins[idx]++;
      }
      const maxDensityHist = Math.max(...bins) / (st.samples.length * binW);
      const peakY = Math.max(normalPdf(st.mu, st.mu, se), maxDensityHist, 0.1) * 1.15;

      const toX = (x) => padL + ((x - xMin) / (xMax - xMin)) * (w - padL - padR);
      const toY = (y) => h - padB - (y / peakY) * (h - padT - padB);

      // Histogram bars
      ctx.save();
      ctx.fillStyle = "rgba(30, 58, 95, 0.22)";
      ctx.strokeStyle = "rgba(30, 58, 95, 0.45)";
      ctx.lineWidth = 1;
      for (let i = 0; i < nBins; i++) {
        const density = bins[i] / (st.samples.length * binW);
        const x0 = toX(xMin + i * binW), x1 = toX(xMin + (i + 1) * binW);
        const py = toY(density);
        ctx.fillRect(x0, py, x1 - x0, toY(0) - py);
        ctx.strokeRect(x0, py, x1 - x0, toY(0) - py);
      }
      ctx.restore();

      // Population PDF dashed
      ctx.save();
      ctx.strokeStyle = "rgba(118, 111, 99, 0.65)";
      ctx.setLineDash([5, 4]);
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const x = xMin + ((xMax - xMin) * i) / 180;
        const py = toY(popPdf(st.shape, x, st.mu, st.sigma));
        if (i === 0) ctx.moveTo(toX(x), py);
        else ctx.lineTo(toX(x), py);
      }
      ctx.stroke();
      ctx.restore();

      // CLT normal curve N(mu, sigma^2/n)
      ctx.save();
      ctx.strokeStyle = "#0d9488";
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      for (let i = 0; i <= 180; i++) {
        const x = xMin + ((xMax - xMin) * i) / 180;
        const py = toY(normalPdf(x, st.mu, se));
        if (i === 0) ctx.moveTo(toX(x), py);
        else ctx.lineTo(toX(x), py);
      }
      ctx.stroke();
      ctx.restore();

      // Axis
      const baseY = toY(0);
      ctx.save();
      ctx.strokeStyle = "#1c1b18";
      ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(padL - 8, baseY); ctx.lineTo(w - padR + 8, baseY); ctx.stroke();
      ctx.font = "500 10.5px system-ui, sans-serif";
      ctx.fillStyle = "#766f63";
      ctx.textAlign = "center";
      for (let k = -3; k <= 3; k++) {
        const x = st.mu + k * st.sigma;
        ctx.fillText(fmtClean(x, 1), toX(x), baseY + 15);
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
      if (state.mode === "htest") drawHTest(ctx, w, h);
      else drawClt(ctx, w, h);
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
      el.modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.stMode === state.mode));

      if (state.mode === "htest") {
        const st = state.htest;
        el.actionBtn.textContent = "Randomize";
        const se = st.sigma / Math.sqrt(st.n);
        const xLo = Math.round((st.mu0 - 3.5 * se) * 100) / 100;
        const xHi = Math.round((st.mu0 + 3.5 * se) * 100) / 100;
        const xStep = Math.max(0.01, Math.round((se / 10) * 100) / 100);
        el.paramStrip.innerHTML = `
          <div class="param-group">
            <label for="st-tail">Tail</label>
            <select id="st-tail">
              <option value="left" ${st.tail === "left" ? "selected" : ""}>Left (&mu; &lt; &mu;&#8320;)</option>
              <option value="right" ${st.tail === "right" ? "selected" : ""}>Right (&mu; &gt; &mu;&#8320;)</option>
              <option value="two" ${st.tail === "two" ? "selected" : ""}>Two-tailed (&mu; &ne; &mu;&#8320;)</option>
            </select>
          </div>
          <div class="param-group">
            <label for="st-alpha">&alpha;</label>
            <select id="st-alpha">
              <option value="0.01" ${st.alpha === 0.01 ? "selected" : ""}>1% (0.01)</option>
              <option value="0.05" ${st.alpha === 0.05 ? "selected" : ""}>5% (0.05)</option>
              <option value="0.1" ${st.alpha === 0.1 ? "selected" : ""}>10% (0.10)</option>
            </select>
          </div>
          ${buildSlider("st-mu0", "μ₀", 4, 16, 0.01, st.mu0)}
          ${buildSlider("st-sig", "σ", 0.5, 4, 0.01, st.sigma)}
          ${buildSlider("st-n", "n", 10, 160, 5, st.n)}
          ${buildSlider("st-xbar", "x̄", xLo, xHi, xStep, Math.max(xLo, Math.min(xHi, st.xbar)))}
        `;
        el.headerControls.innerHTML = `
          <label class="toggle-check"><input type="checkbox" id="st-tg-a" ${st.showAlpha ? "checked" : ""}/><span>Rejection (&alpha;)</span></label>
          <label class="toggle-check"><input type="checkbox" id="st-tg-p" ${st.showPval ? "checked" : ""}/><span>p-value</span></label>
          <label class="toggle-check"><input type="checkbox" id="st-tg-pop" ${st.showPop ? "checked" : ""}/><span>Pop X</span></label>
        `;
        el.headerControls.querySelector("#st-tg-a").onchange = (e) => { st.showAlpha = e.target.checked; renderDynamic(); };
        el.headerControls.querySelector("#st-tg-p").onchange = (e) => { st.showPval = e.target.checked; renderDynamic(); };
        el.headerControls.querySelector("#st-tg-pop").onchange = (e) => { st.showPop = e.target.checked; renderDynamic(); };

        container.querySelector("#st-tail").onchange = (e) => { st.tail = e.target.value; renderDynamic(); };
        container.querySelector("#st-alpha").onchange = (e) => { st.alpha = parseFloat(e.target.value); renderDynamic(); };
        const bind = (id, key, refreshAll = false) => {
          const inp = container.querySelector(`#${id}`);
          inp.oninput = () => {
            st[key] = parseFloat(inp.value);
            container.querySelector(`#${id}-val`).textContent = fmtClean(st[key], 2);
            if (refreshAll) {
              const newSe = st.sigma / Math.sqrt(st.n);
              const xb = container.querySelector("#st-xbar");
              xb.min = String(Math.round((st.mu0 - 3.5 * newSe) * 100) / 100);
              xb.max = String(Math.round((st.mu0 + 3.5 * newSe) * 100) / 100);
            }
            renderDynamic();
          };
        };
        bind("st-mu0", "mu0", true);
        bind("st-sig", "sigma", true);
        bind("st-n", "n", true);
        bind("st-xbar", "xbar", false);
      } else {
        const st = state.clt;
        el.actionBtn.textContent = "Resample 300 means";
        el.paramStrip.innerHTML = `
          <div class="param-group">
            <label for="st-shape">Population X</label>
            <select id="st-shape">
              <option value="exp" ${st.shape === "exp" ? "selected" : ""}>Right-skewed (exponential)</option>
              <option value="uniform" ${st.shape === "uniform" ? "selected" : ""}>Uniform (flat)</option>
              <option value="normal" ${st.shape === "normal" ? "selected" : ""}>Normal</option>
            </select>
          </div>
          ${buildSlider("st-clt-n", "Sample size n", 1, 80, 1, st.n)}
          ${buildSlider("st-clt-sig", "Pop SD σ", 0.5, 4, 0.25, st.sigma)}
        `;
        el.headerControls.innerHTML = "";
        container.querySelector("#st-shape").onchange = (e) => {
          st.shape = e.target.value;
          resampleClt();
          renderDynamic();
        };
        container.querySelector("#st-clt-n").oninput = (e) => {
          st.n = parseInt(e.target.value, 10);
          container.querySelector("#st-clt-n-val").textContent = String(st.n);
          resampleClt();
          renderDynamic();
        };
        container.querySelector("#st-clt-sig").oninput = (e) => {
          st.sigma = parseFloat(e.target.value);
          container.querySelector("#st-clt-sig-val").textContent = fmtClean(st.sigma, 2);
          resampleClt();
          renderDynamic();
        };
      }
    }

    function renderMath() {
      if (state.mode === "htest") {
        const st = state.htest;
        const res = computeHTest(st.mu0, st.sigma, st.n, st.xbar, st.tail, st.alpha);
        const tailLabel = st.tail === "left" ? "Left-tailed" : st.tail === "right" ? "Right-tailed" : "Two-tailed";
        const h1Sym = st.tail === "left" ? "<" : st.tail === "right" ? ">" : "\\ne";

        el.badgeMode.textContent = tailLabel;
        el.canvasTitle.textContent = "Sampling distribution of X̄ under H₀";
        el.statusBadge.textContent = res.reject ? "Reject H₀" : "Do not reject H₀";
        el.topChip.textContent = `p = ${res.pVal.toFixed(4)} vs α = ${st.alpha.toFixed(2)}`;
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--rose);"></span>Rejection region (&alpha; = ${st.alpha})</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>p-value (${res.pVal.toFixed(4)})</span>
        `;

        el.metricsBox.innerHTML = `
          <div class="explore-metrics">
            <div class="mini-metric"><div class="k">z<sub>obs</sub></div><div class="v">${res.zObs.toFixed(3)}</div></div>
            <div class="mini-metric"><div class="k">p-value</div><div class="v">${res.pVal.toFixed(4)}</div></div>
            <div class="mini-metric ${res.reject ? "" : "ok"}"><div class="k">Result</div><div class="v">${res.reject ? "Reject H₀" : "Keep H₀"}</div></div>
          </div>
        `;
        el.katexMain.innerHTML = renderTexString(
          `H_0: \\mu = ${fmtClean(st.mu0, 2)}, \\quad H_1: \\mu ${h1Sym} ${fmtClean(st.mu0, 2)}, \\quad \\bar{X} \\sim \\mathrm{N}\\!\\left(${fmtClean(st.mu0, 2)}, \\frac{${fmtClean(st.sigma, 2)}^2}{${st.n}}\\right)`,
          true
        );
        el.katexDetail.innerHTML = renderTexString(
          `z = \\frac{${fmtClean(st.xbar, 2)} - ${fmtClean(st.mu0, 2)}}{${fmtClean(st.sigma, 2)}/\\sqrt{${st.n}}} = ${res.zObs.toFixed(3)}, \\quad p\\text{-value} = ${res.pVal.toFixed(4)}`,
          true
        );
        el.insight.innerHTML = res.reject
          ? `Because the teal <em>p</em>-value area (${res.pVal.toFixed(4)}) is smaller than &alpha; (${st.alpha.toFixed(2)}), <em>x̄</em> falls inside the red rejection region, so we reject H<sub>0</sub>.`
          : `Because the teal <em>p</em>-value area (${res.pVal.toFixed(4)}) is at least &alpha; (${st.alpha.toFixed(2)}), <em>x̄</em> stays outside the red rejection region, so we do not reject H<sub>0</sub>.`;
      } else {
        const st = state.clt;
        const se = st.sigma / Math.sqrt(st.n);
        el.badgeMode.textContent = `n = ${st.n}`;
        el.canvasTitle.textContent = "Population X vs 300 simulated sample means";
        el.statusBadge.textContent = `SD(X̄) = ${se.toFixed(3)}`;
        el.topChip.textContent = `300 samples of size n = ${st.n}`;
        el.legend.innerHTML = `
          <span class="legend-item"><span class="legend-swatch" style="background:var(--muted);"></span>Population X</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--teal);"></span>CLT curve N(&mu;, &sigma;&sup2;/n)</span>
          <span class="legend-item"><span class="legend-swatch" style="background:var(--accent);"></span>300 sample means</span>
        `;
        el.metricsBox.innerHTML = `
          <div class="explore-metrics">
            <div class="mini-metric"><div class="k">Mean E(X̄)</div><div class="v">${fmtClean(st.mu, 2)}</div></div>
            <div class="mini-metric"><div class="k">Pop SD σ</div><div class="v">${fmtClean(st.sigma, 2)}</div></div>
            <div class="mini-metric ok"><div class="k">SE = σ/√n</div><div class="v">${se.toFixed(3)}</div></div>
          </div>
        `;
        el.katexMain.innerHTML = renderTexString(
          `\\bar{X} \\approx \\mathrm{N}\\!\\left(${fmtClean(st.mu, 2)},\\; \\frac{${fmtClean(st.sigma, 2)}^2}{${st.n}}\\right)`,
          true
        );
        el.katexDetail.innerHTML = renderTexString(
          `\\mathrm{Var}(\\bar{X}) = \\frac{\\sigma^2}{n} = ${(se * se).toFixed(4)}, \\quad \\mathrm{SD}(\\bar{X}) = \\frac{\\sigma}{\\sqrt{n}} = ${se.toFixed(3)}`,
          true
        );
        el.insight.innerHTML = `Even when <em>X</em> is skewed or flat, increasing <em>n</em> pulls the sample means into a tighter normal bell curve whose spread shrinks like 1/&radic;<em>n</em>.`;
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
        "The time $X$ (in minutes) to test a circuit board has standard deviation $0.63$ and ordinary mean $5.82$. After an incentive scheme, a random sample of $150$ tests has mean $5.74$."
      );
      el.acjcPrompt.innerHTML = renderMathMarkup(
        "Test at the $5\\%$ level of significance whether the mean test time has decreased."
      );
      el.acjcSol.innerHTML = renderMathMarkup(
        `Let $\\mu$ be the population mean test time. Test $H_0: \\mu = 5.82$ against $H_1: \\mu < 5.82$ at $\\alpha = 0.05$.<br>` +
        `Since $n = 150$ is large, by CLT $\\bar{X} \\sim \\mathrm{N}\\!\\left(5.82, \\frac{0.63^2}{150}\\right)$ approximately.<br>` +
        `$$z = \\frac{5.74 - 5.82}{0.63/\\sqrt{150}} = -1.5553 \\approx -1.56, \\quad p\\text{-value} = \\mathrm{P}(Z < -1.5553) = 0.0599 > 0.05$$` +
        `Since $p\\text{-value} > 0.05$, do not reject $H_0$.`
      );
    }

    el.modeBtns.forEach((b) => { b.onclick = () => { state.mode = b.dataset.stMode; renderAll(); }; });

    el.actionBtn.onclick = () => {
      if (state.mode === "htest") {
        const tails = ["left", "right", "two"];
        state.htest.tail = tails[Math.floor(Math.random() * tails.length)];
        state.htest.mu0 = 6 + Math.floor(Math.random() * 9);
        state.htest.sigma = 1 + Math.floor(Math.random() * 5) * 0.5;
        state.htest.n = 20 + Math.floor(Math.random() * 10) * 10;
        const se = state.htest.sigma / Math.sqrt(state.htest.n);
        const dir = state.htest.tail === "right" ? 1 : state.htest.tail === "left" ? -1 : (Math.random() < 0.5 ? 1 : -1);
        state.htest.xbar = Math.round((state.htest.mu0 + dir * (1.2 + Math.random() * 1.5) * se) * 100) / 100;
      } else {
        resampleClt();
      }
      renderAll();
    };

    el.reset.onclick = () => {
      if (state.mode === "htest") Object.assign(state.htest, { tail: "left", alpha: 0.05, mu0: 10.0, sigma: 2.0, n: 36, xbar: 9.3 });
      else { Object.assign(state.clt, { shape: "exp", mu: 5.0, sigma: 2.0, n: 12 }); resampleClt(); }
      renderAll();
    };

    el.acjcLoad.onclick = () => {
      state.mode = "htest";
      Object.assign(state.htest, {
        tail: "left",
        alpha: 0.05,
        mu0: 5.82,
        sigma: 0.63,
        n: 150,
        xbar: 5.74,
        showAlpha: true,
        showPval: true
      });
      renderAll();
      el.canvas.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    el.acjcCheck.onclick = () => {
      const zv = evalMathInput(el.acjcZ.value);
      const pv = evalMathInput(el.acjcP.value);
      const dec = el.acjcDec.value;
      const ok = Number.isFinite(zv) && Math.abs(zv - (-1.5553)) <= 0.02
        && Number.isFinite(pv) && Math.abs(pv - 0.05994) <= 0.002
        && dec === "keep";
      el.acjcFb.innerHTML = ok
        ? `<span class="feedback-pill ok"><span>Correct. z = &minus;1.56, p = 0.0599 &gt; 0.05, do not reject H<sub>0</sub></span></span>`
        : `<span class="feedback-pill bad"><span>Check SE = 0.63/&radic;150, z = (5.74 &minus; 5.82)/SE, and compare p with 0.05.</span></span>`;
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

  L.register("stats", {
    title: "Normal, CLT and hypothesis testing",
    mount,
    selfChecks: (check) => {
      // ACJC 2025 P2 Q11(b): z = -1.5553, p = 0.05994, do not reject at 5%
      const acjc = computeHTest(5.82, 0.63, 150, 5.74, "left", 0.05);
      check("ACJC 2025 P2 Q11 z == -1.5553", Math.abs(acjc.zObs - (-1.5553)) < 1e-3);
      check("ACJC 2025 P2 Q11 p == 0.05994", Math.abs(acjc.pVal - 0.05994) < 1e-3);
      check("ACJC 2025 P2 Q11 do not reject", !acjc.reject);

      // Two-tail critical z at 1% == +-2.5758
      const two1 = computeHTest(0, 1, 1, 0, "two", 0.01);
      check("Lab6 1% two-tail zCrit == 2.5758", Math.abs(two1.zCritHigh - 2.57583) < 1e-3);
    }
  });
})();
