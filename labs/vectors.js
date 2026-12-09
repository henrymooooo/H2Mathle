(() => {
  "use strict";

  const L = (typeof window !== "undefined" ? window : globalThis).H2Labs;
  const {
    TAU, renderTexString, renderMathMarkup, evalMathInput, fmtClean, hexToRgb,
    vAdd, vSub, vScale, vDot, vCross, vLen, vNorm,
    fitCanvas, drawLabelPill, shadeQuad, attachOrbit
  } = L;

  function ensureNonZeroVec(v, fallback = [1, 1, 1]) {
    return vLen(v) < 1e-4 ? [...fallback] : v;
  }

  function computePtLine(P, A, dRaw) {
    const d = ensureNonZeroVec(dRaw, [2, 1, 1]);
    const dSq = vDot(d, d);
    const AP = vSub(P, A);
    const lamF = vDot(AP, d) / dSq;
    const F = vAdd(A, vScale(d, lamF));
    const Pprime = vSub(vScale(F, 2), P);
    const dist = vLen(vSub(P, F));
    return { P, A, d, lamF, F, Pprime, dist };
  }

  function computePtPlane(P, nRaw, dPlane) {
    const n = ensureNonZeroVec(nRaw, [1, 1, 2]);
    const nSq = vDot(n, n);
    const pDotN = vDot(P, n);
    const tF = (dPlane - pDotN) / nSq;
    const F = vAdd(P, vScale(n, tF));
    const Pprime = vAdd(P, vScale(n, 2 * tF));
    const dist = Math.abs(pDotN - dPlane) / Math.sqrt(nSq);
    return { P, n, dPlane, tF, F, Pprime, dist };
  }

  function computeLinePlane(A, dRaw, nRaw, dPlane) {
    const d = ensureNonZeroVec(dRaw, [2, -1, 1]);
    const n = ensureNonZeroVec(nRaw, [1, 2, 2]);
    const dn = vDot(d, n);
    const dLen = vLen(d);
    const nLen = vLen(n);
    const parallel = Math.abs(dn) < 1e-4;
    let lamI = null, I = null;
    if (!parallel) {
      lamI = (dPlane - vDot(A, n)) / dn;
      I = vAdd(A, vScale(d, lamI));
    }
    const sinTheta = Math.min(1, Math.abs(dn) / (dLen * nLen));
    const thetaRad = Math.asin(sinTheta);
    const thetaDeg = (thetaRad * 180) / Math.PI;
    const alphaDeg = 90 - thetaDeg;
    const nSq = vDot(n, n);
    const dProj = vSub(d, vScale(n, dn / nSq));
    return { A, d, n, dPlane, dn, parallel, lamI, I, sinTheta, thetaRad, thetaDeg, alphaDeg, dProj };
  }

  function colVecTex(v) {
    return `\\begin{pmatrix} ${fmtClean(v[0], 2)} \\\\ ${fmtClean(v[1], 2)} \\\\ ${fmtClean(v[2], 2)} \\end{pmatrix}`;
  }

  function buildSliderHtml(id, label, min, max, step, val) {
    return `
      <div class="param-group">
        <label for="${id}">${label}</label>
        <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
        <span class="param-val" id="${id}-val">${fmtClean(val, 1)}</span>
      </div>
    `;
  }

  function mount(container) {
    container.innerHTML = `
      <div class="card controls-band">
        <div class="controls-top">
          <div class="segmented" role="tablist" aria-label="3D vector modes">
            <button type="button" class="seg-btn active" data-vec-mode="pt-line">1. Point to line</button>
            <button type="button" class="seg-btn" data-vec-mode="pt-plane">2. Point to plane</button>
            <button type="button" class="seg-btn" data-vec-mode="line-plane">3. Line and plane</button>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn" id="vec-randomize">Randomize vectors</button>
            <button type="button" class="btn sm" id="vec-reset-preset">Reset</button>
          </div>
        </div>
        <div class="param-strip" id="vec-param-strip"></div>
      </div>

      <div class="stage-vec">
        <section class="card">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title" id="vec-canvas-title">3D vector geometry</h2>
              <span class="badge accent" id="vec-badge-mode">Point to line</span>
            </div>
            <div class="panel-controls">
              <button type="button" class="btn sm" id="vec-cam-iso">3D view</button>
              <button type="button" class="btn sm" id="vec-cam-top">Top (xy)</button>
              <button type="button" class="btn sm" id="vec-cam-front">Front (xz)</button>
            </div>
          </div>
          <div class="canvas-stage tall">
            <canvas id="vec-canvas-3d"></canvas>
            <div class="canvas-chip chip-tr">Drag to orbit, scroll to zoom</div>
            <div class="canvas-chip chip-bl">Solid segments are in front; dashed segments show projections or reflections.</div>
          </div>
          <div class="sweep-controls">
            <div class="layer-row" id="vec-layer-chips"></div>
          </div>
        </section>

        <section class="card vec-math-panel">
          <div class="panel-header">
            <div class="panel-title-wrap">
              <h2 class="panel-title">Live working</h2>
            </div>
            <span class="badge" id="vec-status-badge">Exact check</span>
          </div>
          <div class="vec-math-body">
            <div class="explore-box" id="vec-explore-box"></div>
            <div class="katex-box compact" id="vec-katex-objects"></div>
            <div class="katex-box compact" id="vec-katex-steps"></div>
            <div class="insight-callout" id="vec-insight"></div>
          </div>
        </section>
      </div>

      <section class="card prelim-card">
        <div class="prelim-top">
          <div class="prelim-title-wrap">
            <span class="prelim-tag">Prelim example</span>
            <h2 style="margin:0;font-size:1.05rem;">ACJC 2025 Paper 2 Q1</h2>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="prelim-meta">Vectors: foot of perpendicular and reflection</span>
            <button type="button" class="btn primary sm" id="acjc-load-3d">Load into 3D view</button>
          </div>
        </div>
        <p class="prelim-stem" id="acjc-stem"></p>
        <div class="prelim-parts">
          <div class="prelim-part">
            <div class="prelim-prompt" id="acjc-prompt"></div>
            <div class="check-row">
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">&lambda; =</span>
              <input type="text" class="ans-input" style="min-width:90px;width:90px;" id="acjc-lam" placeholder="e.g. 2/5" />
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">OR =</span>
              <span class="vec-input-triple">
                (<input type="text" id="acjc-rx" placeholder="x" />,
                <input type="text" id="acjc-ry" placeholder="y" />,
                <input type="text" id="acjc-rz" placeholder="z" />)
              </span>
              <span style="font-family:var(--ui);font-size:12.5px;font-weight:600;">OA' =</span>
              <span class="vec-input-triple">
                (<input type="text" id="acjc-ax" placeholder="x" />,
                <input type="text" id="acjc-ay" placeholder="y" />,
                <input type="text" id="acjc-az" placeholder="z" />)
              </span>
              <button type="button" class="btn primary sm" id="acjc-check">Check</button>
              <span id="acjc-fb"></span>
            </div>
          </div>
        </div>
        <div>
          <button type="button" class="btn sm" id="acjc-toggle-sol">Show worked solution</button>
        </div>
        <div class="solution-box" id="acjc-solution" hidden></div>
      </section>
    `;

    const state = {
      mode: "pt-line",
      ptLine: {
        P: [2, 3, 2],
        A: [-1, 0, 0],
        d: [2, 1, 1],
        lamExplore: 0.4,
        layers: { explore: true, reflection: true, originVecs: false }
      },
      ptPlane: {
        P: [2, 3, 3],
        n: [1, 1, 2],
        dPlane: 2,
        tExplore: -0.4,
        layers: { normal: true, reflection: true, normalLine: true }
      },
      linePlane: {
        A: [-2, 1, 3],
        d: [2, 0.5, -1.5],
        n: [0.5, 0.5, 2],
        dPlane: 1,
        layers: { shadow: true, normal: true, angles: true }
      },
      cam: { yaw: 0.68, pitch: 0.42, zoom: 1.0 }
    };

    const el = {
      modeBtns: [...container.querySelectorAll("[data-vec-mode]")],
      randomize: container.querySelector("#vec-randomize"),
      resetPreset: container.querySelector("#vec-reset-preset"),
      paramStrip: container.querySelector("#vec-param-strip"),
      canvasTitle: container.querySelector("#vec-canvas-title"),
      badgeMode: container.querySelector("#vec-badge-mode"),
      canvas3D: container.querySelector("#vec-canvas-3d"),
      camIso: container.querySelector("#vec-cam-iso"),
      camTop: container.querySelector("#vec-cam-top"),
      camFront: container.querySelector("#vec-cam-front"),
      layerChips: container.querySelector("#vec-layer-chips"),
      statusBadge: container.querySelector("#vec-status-badge"),
      exploreBox: container.querySelector("#vec-explore-box"),
      katexObjects: container.querySelector("#vec-katex-objects"),
      katexSteps: container.querySelector("#vec-katex-steps"),
      insight: container.querySelector("#vec-insight"),
      acjcStem: container.querySelector("#acjc-stem"),
      acjcPrompt: container.querySelector("#acjc-prompt"),
      acjcLoad3D: container.querySelector("#acjc-load-3d"),
      acjcLam: container.querySelector("#acjc-lam"),
      acjcRx: container.querySelector("#acjc-rx"),
      acjcRy: container.querySelector("#acjc-ry"),
      acjcRz: container.querySelector("#acjc-rz"),
      acjcAx: container.querySelector("#acjc-ax"),
      acjcAy: container.querySelector("#acjc-ay"),
      acjcAz: container.querySelector("#acjc-az"),
      acjcCheck: container.querySelector("#acjc-check"),
      acjcFb: container.querySelector("#acjc-fb"),
      acjcToggleSol: container.querySelector("#acjc-toggle-sol"),
      acjcSol: container.querySelector("#acjc-solution")
    };

    function planeBasis(nRaw) {
      const nHat = vNorm(nRaw);
      const ref = Math.abs(nHat[2]) < 0.85 ? [0, 0, 1] : [1, 0, 0];
      const u = vNorm(vCross(ref, nHat));
      const v = vNorm(vCross(nHat, u));
      return { nHat, u, v };
    }

    function makeCam(w, h) {
      const { yaw, pitch, zoom } = state.cam;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const baseDist = 14.5;
      const fov = Math.min(w, h) * 1.15 * zoom;

      function worldToCam(p) {
        const x1 = p[0] * cy - p[1] * sy;
        const y1 = p[0] * sy + p[1] * cy;
        const z1 = p[2];
        const y2 = z1 * cp - y1 * sp;
        const depth = y1 * cp + z1 * sp;
        return [x1, y2, baseDist - depth];
      }
      function project(p) {
        const [cx, cy2, cz] = worldToCam(p);
        const sc = fov / Math.max(0.8, cz);
        return { x: w * 0.5 + cx * sc, y: h * 0.52 - cy2 * sc, z: cz };
      }
      return { worldToCam, project };
    }

    function addSegChain(drawables, p0, p1, color, width, dash = null, steps = 16) {
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps, t1 = (i + 1) / steps;
        const a = [p0[0] + (p1[0] - p0[0]) * t0, p0[1] + (p1[1] - p0[1]) * t0, p0[2] + (p1[2] - p0[2]) * t0];
        const b = [p0[0] + (p1[0] - p0[0]) * t1, p0[1] + (p1[1] - p0[1]) * t1, p0[2] + (p1[2] - p0[2]) * t1];
        drawables.push({ kind: "seg", a, b, color, width, dash });
      }
    }

    function addPlaneMesh(drawables, nRaw, dPlane, centerHint, halfSize = 4.4) {
      const nLen = vLen(nRaw);
      const t = (dPlane - vDot(centerHint, nRaw)) / (nLen * nLen);
      const center = vAdd(centerHint, vScale(nRaw, t));
      const { u, v } = planeBasis(nRaw);
      const N = 8;
      const rgb = hexToRgb("#1e3a5f");
      const pt = (iu, iv) => {
        const su = -halfSize + (2 * halfSize * iu) / N;
        const sv = -halfSize + (2 * halfSize * iv) / N;
        return vAdd(center, vAdd(vScale(u, su), vScale(v, sv)));
      };
      for (let iu = 0; iu < N; iu++) {
        for (let iv = 0; iv < N; iv++) {
          drawables.push({
            kind: "quad",
            verts: [pt(iu, iv), pt(iu + 1, iv), pt(iu + 1, iv + 1), pt(iu, iv + 1)],
            rgb, alpha: 0.24, stroke: "rgba(30, 58, 95, 0.16)"
          });
        }
      }
    }

    function addRightAngleMarker(drawables, F, uDir, vDir, size = 0.45, color = "#2c6e4f") {
      const u = vScale(vNorm(uDir), size);
      const v = vScale(vNorm(vDir), size);
      const p1 = vAdd(F, u), p2 = vAdd(p1, v), p3 = vAdd(F, v);
      addSegChain(drawables, p1, p2, color, 1.8, null, 2);
      addSegChain(drawables, p2, p3, color, 1.8, null, 2);
    }

    function draw3D() {
      const fit = fitCanvas(el.canvas3D);
      if (!fit) return;
      const { ctx, w, h } = fit;
      const cam = makeCam(w, h);

      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fffefb";
      ctx.fillRect(0, 0, w, h);

      const drawables = [];
      const points = [];

      addSegChain(drawables, [-4.5, 0, 0], [4.8, 0, 0], "rgba(118,111,99,0.45)", 1.1, null, 12);
      addSegChain(drawables, [0, -4.5, 0], [0, 4.8, 0], "rgba(118,111,99,0.45)", 1.1, null, 12);
      addSegChain(drawables, [0, 0, -4.5], [0, 0, 4.8], "rgba(118,111,99,0.45)", 1.1, null, 12);
      points.push({ p: [0, 0, 0], label: "O", color: "#766f63", r: 3.5, dx: -10, dy: 10 });

      if (state.mode === "pt-line") {
        const st = state.ptLine;
        const res = computePtLine(st.P, st.A, st.d);
        const dHat = vNorm(res.d);
        const span = Math.max(5.5, Math.abs(res.lamF) * vLen(res.d) + 3.5);
        const lStart = vAdd(res.F, vScale(dHat, -span * 0.55));
        const lEnd = vAdd(res.F, vScale(dHat, span * 0.55));

        addSegChain(drawables, lStart, res.F, "#1e3a5f", 2.4, null, 14);
        addSegChain(drawables, res.F, lEnd, "#1e3a5f", 2.4, null, 14);
        addSegChain(drawables, res.P, res.F, "#2c6e4f", 2.3, null, 12);
        if (res.dist > 0.12) addRightAngleMarker(drawables, res.F, vSub(res.P, res.F), res.d);

        if (st.layers.reflection) {
          addSegChain(drawables, res.F, res.Pprime, "#be123c", 2.0, [5, 4], 12);
          points.push({ p: res.Pprime, label: `P' (${fmtClean(res.Pprime[0],1)},${fmtClean(res.Pprime[1],1)},${fmtClean(res.Pprime[2],1)})`, color: "#be123c", r: 5, dx: 24, dy: 30 });
        }
        if (st.layers.explore) {
          const Q = vAdd(res.A, vScale(res.d, st.lamExplore));
          addSegChain(drawables, res.P, Q, "#c27803", 1.8, [4, 4], 12);
          points.push({ p: Q, label: `Q(λ=${fmtClean(st.lamExplore, 2)})`, color: "#c27803", r: 4.8, dx: -32, dy: 22 });
        }
        if (st.layers.originVecs) {
          addSegChain(drawables, [0, 0, 0], res.P, "rgba(37,99,235,0.65)", 1.5, [3, 3], 10);
          addSegChain(drawables, [0, 0, 0], res.F, "rgba(13,148,136,0.65)", 1.5, [3, 3], 10);
        }
        points.push({ p: res.P, label: `P (${fmtClean(res.P[0],1)},${fmtClean(res.P[1],1)},${fmtClean(res.P[2],1)})`, color: "#0d9488", r: 5.5, dx: -28, dy: -18 });
        points.push({ p: res.F, label: `F (${fmtClean(res.F[0],1)},${fmtClean(res.F[1],1)},${fmtClean(res.F[2],1)})`, color: "#2c6e4f", r: 5.5, dx: 28, dy: 8 });
      } else if (state.mode === "pt-plane") {
        const st = state.ptPlane;
        const res = computePtPlane(st.P, st.n, st.dPlane);
        addPlaneMesh(drawables, res.n, res.dPlane, res.F);

        if (st.layers.normalLine) {
          const nHat = vNorm(res.n);
          addSegChain(drawables, vAdd(res.P, vScale(nHat, 1.8)), res.F, "rgba(118,111,99,0.5)", 1.3, [4, 4], 8);
          addSegChain(drawables, res.F, vAdd(res.Pprime, vScale(nHat, -1.8)), "rgba(118,111,99,0.5)", 1.3, [4, 4], 8);
        }
        addSegChain(drawables, res.P, res.F, "#2c6e4f", 2.5, null, 12);
        if (res.dist > 0.12) {
          const { u } = planeBasis(res.n);
          addRightAngleMarker(drawables, res.F, vSub(res.P, res.F), u);
        }
        if (st.layers.normal) {
          const nTip = vAdd(res.F, vScale(vNorm(res.n), 2.1));
          addSegChain(drawables, res.F, nTip, "#c27803", 2.4, null, 8);
          points.push({ p: nTip, label: "n", color: "#c27803", r: 4, dx: 10, dy: -8 });
        }
        if (st.layers.reflection) {
          addSegChain(drawables, res.F, res.Pprime, "#be123c", 2.1, [5, 4], 12);
          points.push({ p: res.Pprime, label: "P'", color: "#be123c", r: 5, dx: 0, dy: 15 });
        }
        const Q = vAdd(res.P, vScale(res.n, st.tExplore));
        points.push({ p: Q, label: `Q(t=${fmtClean(st.tExplore, 2)})`, color: "#2563eb", r: 4.8, dx: 16, dy: 0 });
        points.push({ p: res.P, label: "P", color: "#0d9488", r: 5.5, dx: 0, dy: -15 });
        points.push({ p: res.F, label: "F", color: "#2c6e4f", r: 5.5, dx: -14, dy: 12 });
      } else {
        const st = state.linePlane;
        const res = computeLinePlane(st.A, st.d, st.n, st.dPlane);
        addPlaneMesh(drawables, res.n, res.dPlane, res.I || res.A);
        const dHat = vNorm(res.d);

        if (res.parallel || !res.I) {
          addSegChain(drawables, vAdd(res.A, vScale(dHat, -4.5)), vAdd(res.A, vScale(dHat, 4.5)), "#0d9488", 2.5, null, 18);
          points.push({ p: res.A, label: "A on l", color: "#0d9488", r: 5, dx: 0, dy: -14 });
        } else {
          const I = res.I;
          addSegChain(drawables, vAdd(I, vScale(dHat, -4.2)), I, "#0d9488", 2.6, null, 14);
          addSegChain(drawables, I, vAdd(I, vScale(dHat, 4.2)), "#0d9488", 2.6, null, 14);

          const nHat = vNorm(res.n);
          const signSide = vDot(dHat, nHat) >= 0 ? 1 : -1;
          const dUp = vScale(dHat, signSide);

          if (st.layers.normal) {
            const nTip = vAdd(I, vScale(nHat, 3.0));
            addSegChain(drawables, I, nTip, "#c27803", 2.3, null, 10);
            points.push({ p: nTip, label: "n", color: "#c27803", r: 4, dx: 10, dy: -8 });
          }
          if (st.layers.shadow && vLen(res.dProj) > 1e-4) {
            const shHat = vNorm(res.dProj);
            addSegChain(drawables, vAdd(I, vScale(shHat, -3.6)), I, "#2563eb", 1.8, [5, 4], 10);
            addSegChain(drawables, I, vAdd(I, vScale(shHat, 3.6)), "#2563eb", 1.8, [5, 4], 10);
            points.push({ p: vAdd(I, vScale(shHat, 2.7)), label: "l' (shadow)", color: "#2563eb", r: 3, dx: 0, dy: 14 });
          }
          if (st.layers.angles && vLen(res.dProj) > 1e-4) {
            const shHat = vNorm(res.dProj);
            const nArc = 14;
            for (let i = 0; i < nArc; i++) {
              const f0 = i / nArc, f1 = (i + 1) / nArc;
              drawables.push({
                kind: "seg",
                a: vAdd(I, vScale(vNorm(vAdd(vScale(shHat, 1 - f0), vScale(dUp, f0))), 1.45)),
                b: vAdd(I, vScale(vNorm(vAdd(vScale(shHat, 1 - f1), vScale(dUp, f1))), 1.45)),
                color: "#0d9488", width: 2.2
              });
              drawables.push({
                kind: "seg",
                a: vAdd(I, vScale(vNorm(vAdd(vScale(nHat, 1 - f0), vScale(dUp, f0))), 1.85)),
                b: vAdd(I, vScale(vNorm(vAdd(vScale(nHat, 1 - f1), vScale(dUp, f1))), 1.85)),
                color: "#c27803", width: 2.2
              });
            }
            points.push({ p: vAdd(I, vScale(vNorm(vAdd(shHat, dUp)), 1.8)), label: `θ=${res.thetaDeg.toFixed(1)}°`, color: "#0d9488", r: 0, dx: 0, dy: 0 });
            points.push({ p: vAdd(I, vScale(vNorm(vAdd(nHat, dUp)), 2.2)), label: `α=${res.alphaDeg.toFixed(1)}°`, color: "#c27803", r: 0, dx: 0, dy: 0 });
          }
          points.push({ p: I, label: `I (${fmtClean(I[0],1)},${fmtClean(I[1],1)},${fmtClean(I[2],1)})`, color: "#be123c", r: 5.5, dx: 0, dy: -16 });
        }
      }

      const items = [];
      for (const d of drawables) {
        if (d.kind === "quad") {
          const camV = d.verts.map(cam.worldToCam);
          const proj = d.verts.map(cam.project);
          const avgZ = 0.25 * (camV[0][2] + camV[1][2] + camV[2][2] + camV[3][2]);
          const norm = vNorm(vCross(vSub(camV[1], camV[0]), vSub(camV[3], camV[0])));
          items.push({ kind: "quad", avgZ, proj, fill: shadeQuad(norm, d.rgb, d.alpha, false), stroke: d.stroke });
        } else {
          const ca = cam.worldToCam(d.a), cb = cam.worldToCam(d.b);
          const avgZ = 0.5 * (ca[2] + cb[2]);
          items.push({ kind: "seg", avgZ, pa: cam.project(d.a), pb: cam.project(d.b), color: d.color, width: d.width, dash: d.dash });
        }
      }
      items.sort((a, b) => b.avgZ - a.avgZ);

      for (const it of items) {
        if (it.kind === "quad") {
          ctx.beginPath();
          ctx.moveTo(it.proj[0].x, it.proj[0].y);
          ctx.lineTo(it.proj[1].x, it.proj[1].y);
          ctx.lineTo(it.proj[2].x, it.proj[2].y);
          ctx.lineTo(it.proj[3].x, it.proj[3].y);
          ctx.closePath();
          ctx.fillStyle = it.fill;
          ctx.fill();
          if (it.stroke) {
            ctx.strokeStyle = it.stroke;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        } else {
          ctx.save();
          ctx.strokeStyle = it.color;
          ctx.lineWidth = it.width;
          ctx.lineCap = "round";
          if (it.dash) ctx.setLineDash(it.dash);
          ctx.beginPath();
          ctx.moveTo(it.pa.x, it.pa.y);
          ctx.lineTo(it.pb.x, it.pb.y);
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.save();
      ctx.font = "italic 700 12px Georgia, serif";
      ctx.fillStyle = "#766f63";
      const axX = cam.project([5.1, 0, 0]), axY = cam.project([0, 5.1, 0]), axZ = cam.project([0, 0, 5.1]);
      ctx.fillText("x", axX.x, axX.y);
      ctx.fillText("y", axY.x, axY.y);
      ctx.fillText("z", axZ.x, axZ.y);
      ctx.restore();

      const projPts = points.map((pt) => ({ ...pt, pr: cam.project(pt.p) })).sort((a, b) => b.pr.z - a.pr.z);
      for (const pt of projPts) {
        if (pt.r > 0) {
          ctx.save();
          ctx.fillStyle = pt.color;
          ctx.strokeStyle = "#fffefb";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(pt.pr.x, pt.pr.y, pt.r, 0, TAU);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        if (pt.label) {
          const px = Math.max(46, Math.min(w - 46, pt.pr.x + pt.dx));
          const py = Math.max(16, Math.min(h - 16, pt.pr.y + pt.dy));
          drawLabelPill(ctx, pt.label, px, py, "rgba(255,254,251,0.92)", pt.color, "rgba(226,221,210,0.9)");
        }
      }
    }

    function renderControls() {
      el.modeBtns.forEach((b) => b.classList.toggle("active", b.dataset.vecMode === state.mode));

      const bindVec = (id, arr, idx, guardVec) => {
        const inp = container.querySelector(`#${id}`);
        inp.oninput = () => {
          arr[idx] = parseFloat(inp.value);
          if (guardVec && vLen(arr) < 1e-4) {
            arr[idx] = 1;
            inp.value = "1";
          }
          container.querySelector(`#${id}-val`).textContent = fmtClean(arr[idx], 1);
          renderDynamic();
        };
      };

      if (state.mode === "pt-line") {
        const st = state.ptLine;
        el.paramStrip.innerHTML =
          buildSliderHtml("vp-px", "P<sub>x</sub>", -5, 5, 0.5, st.P[0]) +
          buildSliderHtml("vp-py", "P<sub>y</sub>", -5, 5, 0.5, st.P[1]) +
          buildSliderHtml("vp-pz", "P<sub>z</sub>", -5, 5, 0.5, st.P[2]) +
          buildSliderHtml("vp-dx", "d<sub>x</sub>", -6, 6, 0.5, st.d[0]) +
          buildSliderHtml("vp-dy", "d<sub>y</sub>", -6, 6, 0.5, st.d[1]) +
          buildSliderHtml("vp-dz", "d<sub>z</sub>", -6, 6, 0.5, st.d[2]);
        bindVec("vp-px", st.P, 0, false); bindVec("vp-py", st.P, 1, false); bindVec("vp-pz", st.P, 2, false);
        bindVec("vp-dx", st.d, 0, true);  bindVec("vp-dy", st.d, 1, true);  bindVec("vp-dz", st.d, 2, true);
      } else if (state.mode === "pt-plane") {
        const st = state.ptPlane;
        el.paramStrip.innerHTML =
          buildSliderHtml("vp-px", "P<sub>x</sub>", -4, 4, 0.5, st.P[0]) +
          buildSliderHtml("vp-py", "P<sub>y</sub>", -4, 4, 0.5, st.P[1]) +
          buildSliderHtml("vp-pz", "P<sub>z</sub>", -4, 4, 0.5, st.P[2]) +
          buildSliderHtml("vp-nx", "n<sub>x</sub>", -3, 3, 0.5, st.n[0]) +
          buildSliderHtml("vp-ny", "n<sub>y</sub>", -3, 3, 0.5, st.n[1]) +
          buildSliderHtml("vp-nz", "n<sub>z</sub>", -3, 3, 0.5, st.n[2]) +
          buildSliderHtml("vp-dp", "d", -6, 6, 0.5, st.dPlane);
        bindVec("vp-px", st.P, 0, false); bindVec("vp-py", st.P, 1, false); bindVec("vp-pz", st.P, 2, false);
        bindVec("vp-nx", st.n, 0, true);  bindVec("vp-ny", st.n, 1, true);  bindVec("vp-nz", st.n, 2, true);
        const dInp = container.querySelector("#vp-dp");
        dInp.oninput = () => {
          st.dPlane = parseFloat(dInp.value);
          container.querySelector("#vp-dp-val").textContent = fmtClean(st.dPlane, 1);
          renderDynamic();
        };
      } else {
        const st = state.linePlane;
        el.paramStrip.innerHTML =
          buildSliderHtml("vp-dx", "d<sub>x</sub>", -3, 3, 0.5, st.d[0]) +
          buildSliderHtml("vp-dy", "d<sub>y</sub>", -3, 3, 0.5, st.d[1]) +
          buildSliderHtml("vp-dz", "d<sub>z</sub>", -3, 3, 0.5, st.d[2]) +
          buildSliderHtml("vp-nx", "n<sub>x</sub>", -3, 3, 0.5, st.n[0]) +
          buildSliderHtml("vp-ny", "n<sub>y</sub>", -3, 3, 0.5, st.n[1]) +
          buildSliderHtml("vp-nz", "n<sub>z</sub>", -3, 3, 0.5, st.n[2]) +
          buildSliderHtml("vp-dp", "d", -5, 5, 0.5, st.dPlane);
        bindVec("vp-dx", st.d, 0, true); bindVec("vp-dy", st.d, 1, true); bindVec("vp-dz", st.d, 2, true);
        bindVec("vp-nx", st.n, 0, true); bindVec("vp-ny", st.n, 1, true); bindVec("vp-nz", st.n, 2, true);
        const dInp = container.querySelector("#vp-dp");
        dInp.oninput = () => {
          st.dPlane = parseFloat(dInp.value);
          container.querySelector("#vp-dp-val").textContent = fmtClean(st.dPlane, 1);
          renderDynamic();
        };
      }
    }

    function renderMathAndLayers() {
      if (state.mode === "pt-line") {
        const st = state.ptLine;
        const res = computePtLine(st.P, st.A, st.d);
        el.badgeMode.textContent = "Point to line";
        el.canvasTitle.textContent = "Point P to line l: foot F and reflection P'";
        el.statusBadge.textContent = `|PF| = ${res.dist.toFixed(3)}`;

        el.layerChips.innerHTML = `
          <button type="button" class="layer-chip ${st.layers.explore ? "on" : ""}" data-vl="explore"><span class="dot" style="background:var(--amber);"></span>Explore Q(&lambda;)</button>
          <button type="button" class="layer-chip ${st.layers.reflection ? "on" : ""}" data-vl="reflection"><span class="dot" style="background:var(--rose);"></span>Reflection P'</button>
          <button type="button" class="layer-chip ${st.layers.originVecs ? "on" : ""}" data-vl="originVecs"><span class="dot" style="background:var(--blue);"></span>Vectors from O</button>
        `;
        el.layerChips.querySelectorAll("[data-vl]").forEach((b) => {
          b.onclick = () => { st.layers[b.dataset.vl] = !st.layers[b.dataset.vl]; renderDynamic(); };
        });

        const Q = vAdd(res.A, vScale(res.d, st.lamExplore));
        const PQ = vSub(Q, res.P);
        const pqLen = vLen(PQ);
        const dotVal = vDot(PQ, res.d);
        const cosAng = pqLen > 1e-6 ? Math.max(-1, Math.min(1, dotVal / (pqLen * vLen(res.d)))) : 0;
        const angDeg = (Math.acos(cosAng) * 180) / Math.PI;
        const isPerp = Math.abs(dotVal) < 0.08;
        const lamMin = Math.min(-2, Math.floor(res.lamF - 2));
        const lamMax = Math.max(2, Math.ceil(res.lamF + 2));

        el.exploreBox.innerHTML = `
          <div class="explore-row">
            <strong>Slide Q(&lambda;) along l:</strong>
            <input type="range" id="vec-lam-slider" min="${lamMin}" max="${lamMax}" step="0.05" value="${st.lamExplore}" />
            <button type="button" class="btn primary sm" id="vec-snap-foot"><span>Snap to foot (&lambda;<sub>F</sub> = ${fmtClean(res.lamF, 2)})</span></button>
          </div>
          <div class="explore-metrics">
            <div class="mini-metric"><div class="k">Distance |PQ|</div><div class="v">${pqLen.toFixed(3)}</div></div>
            <div class="mini-metric ${isPerp ? "ok" : ""}"><div class="k">PQ &middot; d</div><div class="v">${dotVal.toFixed(2)}</div></div>
            <div class="mini-metric ${isPerp ? "ok" : ""}"><div class="k">Angle at Q</div><div class="v">${pqLen < 1e-5 ? "90.0°" : angDeg.toFixed(1) + "°"}</div></div>
          </div>
        `;
        const lamSlider = el.exploreBox.querySelector("#vec-lam-slider");
        lamSlider.oninput = () => { st.lamExplore = parseFloat(lamSlider.value); renderDynamic(); };
        el.exploreBox.querySelector("#vec-snap-foot").onclick = () => { st.lamExplore = res.lamF; renderDynamic(); };

        el.katexObjects.innerHTML = renderTexString(
          `P${colVecTex(res.P)}, \\quad l: \\mathbf{r} = ${colVecTex(res.A)} + \\lambda${colVecTex(res.d)}`,
          true
        );
        el.katexSteps.innerHTML = renderTexString(
          `\\begin{aligned}
            \\lambda_F &= \\frac{(\\mathbf{p} - \\mathbf{a})\\cdot\\mathbf{d}}{|\\mathbf{d}|^2} = ${fmtClean(res.lamF, 2)} \\\\
            \\overrightarrow{OF} &= ${colVecTex(res.F)} \\\\
            \\overrightarrow{OP'} &= 2\\overrightarrow{OF} - \\overrightarrow{OP} = ${colVecTex(res.Pprime)}
          \\end{aligned}`,
          true
        );
        el.insight.innerHTML = `Sliding <em>Q(&lambda;)</em> along line <em>l</em> drops <em>|PQ|</em> to its minimum where <em>PQ &middot; d = 0</em> (90&deg;). Since <em>F</em> is the midpoint of <em>PP'</em>, <em>OP' = 2OF &minus; OP</em>.`;
      } else if (state.mode === "pt-plane") {
        const st = state.ptPlane;
        const res = computePtPlane(st.P, st.n, st.dPlane);
        el.badgeMode.textContent = "Point to plane";
        el.canvasTitle.textContent = "Point P to plane Π: foot F and reflection P'";
        el.statusBadge.textContent = `|PF| = ${res.dist.toFixed(3)}`;

        el.layerChips.innerHTML = `
          <button type="button" class="layer-chip ${st.layers.normal ? "on" : ""}" data-vl="normal"><span class="dot" style="background:var(--amber);"></span>Normal n</button>
          <button type="button" class="layer-chip ${st.layers.reflection ? "on" : ""}" data-vl="reflection"><span class="dot" style="background:var(--rose);"></span>Reflection P'</button>
          <button type="button" class="layer-chip ${st.layers.normalLine ? "on" : ""}" data-vl="normalLine"><span class="dot" style="background:var(--muted);"></span>Normal line</button>
        `;
        el.layerChips.querySelectorAll("[data-vl]").forEach((b) => {
          b.onclick = () => { st.layers[b.dataset.vl] = !st.layers[b.dataset.vl]; renderDynamic(); };
        });

        const Q = vAdd(res.P, vScale(res.n, st.tExplore));
        const qDotN = vDot(Q, res.n);
        const onPlane = Math.abs(qDotN - res.dPlane) < 0.08;
        const tMin = Math.min(-2, Math.floor(Math.min(res.tF, 2 * res.tF) - 1));
        const tMax = Math.max(2, Math.ceil(Math.max(res.tF, 2 * res.tF) + 1));

        el.exploreBox.innerHTML = `
          <div class="explore-row">
            <strong>Walk along normal Q(t) = P + tn:</strong>
            <input type="range" id="vec-t-slider" min="${tMin}" max="${tMax}" step="0.05" value="${st.tExplore}" />
            <button type="button" class="btn primary sm" id="vec-snap-plane-f">Snap F (t=${fmtClean(res.tF, 2)})</button>
            <button type="button" class="btn sm" id="vec-snap-plane-ref"><span>Jump P' (2t<sub>F</sub>)</span></button>
          </div>
          <div class="explore-metrics">
            <div class="mini-metric ${onPlane ? "ok" : ""}"><div class="k">q &middot; n</div><div class="v">${qDotN.toFixed(2)}</div></div>
            <div class="mini-metric"><div class="k">Plane d</div><div class="v">${fmtClean(res.dPlane, 2)}</div></div>
            <div class="mini-metric"><div class="k">|PQ|</div><div class="v">${vLen(vSub(Q, res.P)).toFixed(3)}</div></div>
          </div>
        `;
        const tSlider = el.exploreBox.querySelector("#vec-t-slider");
        tSlider.oninput = () => { st.tExplore = parseFloat(tSlider.value); renderDynamic(); };
        el.exploreBox.querySelector("#vec-snap-plane-f").onclick = () => { st.tExplore = res.tF; renderDynamic(); };
        el.exploreBox.querySelector("#vec-snap-plane-ref").onclick = () => { st.tExplore = 2 * res.tF; renderDynamic(); };

        el.katexObjects.innerHTML = renderTexString(
          `P${colVecTex(res.P)}, \\quad \\Pi: \\mathbf{r} \\cdot ${colVecTex(res.n)} = ${fmtClean(res.dPlane, 2)}`,
          true
        );
        el.katexSteps.innerHTML = renderTexString(
          `\\begin{aligned}
            t_F &= \\frac{d - \\mathbf{p}\\cdot\\mathbf{n}}{|\\mathbf{n}|^2} = ${fmtClean(res.tF, 2)} \\\\
            \\overrightarrow{OF} &= ${colVecTex(res.F)}, \\quad |PF| = ${res.dist.toFixed(3)}
          \\end{aligned}`,
          true
        );
        el.insight.innerHTML = `Moving from <em>P</em> perpendicular to &Pi; follows the normal direction <strong>n</strong>: <em>OF = OP + t<sub>F</sub>n</em>. The line pierces the plane where <em>q &middot; n = ${fmtClean(res.dPlane, 2)}</em>.`;
      } else {
        const st = state.linePlane;
        const res = computeLinePlane(st.A, st.d, st.n, st.dPlane);
        el.badgeMode.textContent = "Line and plane";
        el.canvasTitle.textContent = "Line and plane intersection with angle θ";
        el.statusBadge.textContent = res.parallel ? "Parallel (θ = 0°)" : `θ = ${res.thetaDeg.toFixed(1)}°`;

        el.layerChips.innerHTML = `
          <button type="button" class="layer-chip ${st.layers.shadow ? "on" : ""}" data-vl="shadow"><span class="dot" style="background:var(--blue);"></span>Shadow l' on &Pi;</button>
          <button type="button" class="layer-chip ${st.layers.normal ? "on" : ""}" data-vl="normal"><span class="dot" style="background:var(--amber);"></span>Normal n at I</button>
          <button type="button" class="layer-chip ${st.layers.angles ? "on" : ""}" data-vl="angles"><span class="dot" style="background:var(--teal);"></span>Show &alpha; and &theta; arcs</button>
        `;
        el.layerChips.querySelectorAll("[data-vl]").forEach((b) => {
          b.onclick = () => { st.layers[b.dataset.vl] = !st.layers[b.dataset.vl]; renderDynamic(); };
        });

        el.exploreBox.innerHTML = `
          <div class="explore-metrics">
            <div class="mini-metric ok"><div class="k">Line-plane &theta;</div><div class="v">${res.thetaDeg.toFixed(1)}°</div></div>
            <div class="mini-metric"><div class="k">Normal angle &alpha;</div><div class="v">${res.alphaDeg.toFixed(1)}°</div></div>
            <div class="mini-metric"><div class="k">d &middot; n</div><div class="v">${fmtClean(res.dn, 2)}</div></div>
          </div>
        `;
        el.katexObjects.innerHTML = renderTexString(
          `l: \\mathbf{r} = ${colVecTex(res.A)} + \\lambda${colVecTex(res.d)}, \\quad \\Pi: \\mathbf{r} \\cdot ${colVecTex(res.n)} = ${fmtClean(res.dPlane, 2)}`,
          true
        );
        if (res.parallel) {
          el.katexSteps.innerHTML = renderTexString(
            `\\mathbf{d}\\cdot\\mathbf{n} = 0 \\implies l \\parallel \\Pi \\text{ (no unique intersection, } \\theta = 0^\\circ\\text{)}`,
            true
          );
        } else {
          el.katexSteps.innerHTML = renderTexString(
            `\\begin{aligned}
              \\lambda_I &= \\frac{d - \\mathbf{a}\\cdot\\mathbf{n}}{\\mathbf{d}\\cdot\\mathbf{n}} = ${fmtClean(res.lamI, 2)}, \\quad \\overrightarrow{OI} = ${colVecTex(res.I)} \\\\
              \\sin\\theta &= \\frac{|\\mathbf{d}\\cdot\\mathbf{n}|}{|\\mathbf{d}||\\mathbf{n}|} = ${res.sinTheta.toFixed(3)} \\implies \\theta = ${res.thetaDeg.toFixed(1)}^\\circ
            \\end{aligned}`,
            true
          );
        }
        el.insight.innerHTML = `The dot product between <strong>d</strong> and <strong>n</strong> gives cos &alpha; (amber arc to the normal). Since &Pi; is perpendicular to <strong>n</strong>, the angle &theta; between <em>l</em> and its shadow <em>l'</em> is 90&deg; &minus; &alpha;, which gives sin &theta; = cos &alpha;.`;
      }
    }

    function renderDynamic() {
      renderMathAndLayers();
      draw3D();
    }

    function renderAll() {
      renderControls();
      renderDynamic();
    }

    function renderPrelim() {
      el.acjcStem.innerHTML = renderMathMarkup(
        "It is given that $\\overrightarrow{OA} = 3\\mathbf{i} + \\mathbf{j} + 3\\mathbf{k}$ and $\\overrightarrow{OB} = 5\\mathbf{i} - 4\\mathbf{j} + 3\\mathbf{k}$."
      );
      el.acjcPrompt.innerHTML = renderMathMarkup(
        "Find the position vector of a point $R$ on line $OB$ such that $AR$ is perpendicular to $OB$. Hence find the position vector of the point $A'$, the reflection of the point $A$ in the line $OB$."
      );
      el.acjcSol.innerHTML = renderMathMarkup(
        `Since $R$ lies on $OB$, $\\overrightarrow{OR} = \\lambda\\begin{pmatrix} 5 \\\\ -4 \\\\ 3 \\end{pmatrix}$. Using $\\overrightarrow{AR} \\cdot \\overrightarrow{OB} = 0$:<br>` +
        `$$\\begin{pmatrix} 5\\lambda - 3 \\\\ -4\\lambda - 1 \\\\ 3\\lambda - 3 \\end{pmatrix} \\cdot \\begin{pmatrix} 5 \\\\ -4 \\\\ 3 \\end{pmatrix} = 50\\lambda - 20 = 0 \\implies \\lambda = \\frac{2}{5}$$` +
        `$$\\overrightarrow{OR} = \\begin{pmatrix} 2 \\\\ -\\frac{8}{5} \\\\ \\frac{6}{5} \\end{pmatrix}, \\qquad \\overrightarrow{OA'} = 2\\overrightarrow{OR} - \\overrightarrow{OA} = \\begin{pmatrix} 1 \\\\ -\\frac{21}{5} \\\\ -\\frac{3}{5} \\end{pmatrix}$$`
      );
    }

    el.modeBtns.forEach((btn) => { btn.onclick = () => { state.mode = btn.dataset.vecMode; renderAll(); }; });
    el.camIso.onclick = () => { state.cam = { yaw: 0.68, pitch: 0.42, zoom: 1.0 }; draw3D(); };
    el.camTop.onclick = () => { state.cam = { yaw: 0.0, pitch: 1.48, zoom: 1.0 }; draw3D(); };
    el.camFront.onclick = () => { state.cam = { yaw: 0.0, pitch: 0.08, zoom: 1.0 }; draw3D(); };

    el.randomize.onclick = () => {
      const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
      const randNonZero = (lo, hi) => {
        const v = [randInt(lo, hi), randInt(lo, hi), randInt(lo, hi)];
        if (vLen(v) < 0.5) v[0] = 1;
        return v;
      };
      if (state.mode === "pt-line") {
        state.ptLine.P = randNonZero(-3, 3);
        state.ptLine.A = [randInt(-2, 2), randInt(-2, 2), randInt(-2, 2)];
        state.ptLine.d = randNonZero(-3, 3);
        state.ptLine.lamExplore = 0;
      } else if (state.mode === "pt-plane") {
        state.ptPlane.P = randNonZero(-3, 3);
        state.ptPlane.n = randNonZero(-2, 2);
        state.ptPlane.dPlane = randInt(-4, 4);
        state.ptPlane.tExplore = 0;
      } else {
        state.linePlane.A = [randInt(-2, 2), randInt(-2, 2), randInt(-2, 2)];
        state.linePlane.d = randNonZero(-2, 2);
        state.linePlane.n = randNonZero(-2, 2);
        if (Math.abs(vDot(state.linePlane.d, state.linePlane.n)) < 0.5) {
          state.linePlane.n[2] += 1;
          if (vLen(state.linePlane.n) < 0.5) state.linePlane.n[2] = 2;
        }
        state.linePlane.dPlane = randInt(-3, 3);
      }
      renderAll();
    };

    el.resetPreset.onclick = () => {
      if (state.mode === "pt-line") Object.assign(state.ptLine, { P: [2, 3, 2], A: [-1, 0, 0], d: [2, 1, 1], lamExplore: 0.4 });
      else if (state.mode === "pt-plane") Object.assign(state.ptPlane, { P: [2, 3, 3], n: [1, 1, 2], dPlane: 2, tExplore: -0.4 });
      else Object.assign(state.linePlane, { A: [-2, 1, 3], d: [2, 0.5, -1.5], n: [0.5, 0.5, 2], dPlane: 1 });
      renderAll();
    };

    attachOrbit(el.canvas3D, () => state.cam, draw3D);

    el.acjcLoad3D.onclick = () => {
      state.mode = "pt-line";
      state.ptLine.P = [3, 1, 3];
      state.ptLine.A = [0, 0, 0];
      state.ptLine.d = [5, -4, 3];
      state.ptLine.lamExplore = 0.4;
      state.ptLine.layers.reflection = true;
      state.ptLine.layers.originVecs = true;
      state.cam = { yaw: 0.72, pitch: 0.42, zoom: 0.92 };
      renderAll();
      el.canvas3D.scrollIntoView({ behavior: "smooth", block: "center" });
    };

    el.acjcCheck.onclick = () => {
      const l = evalMathInput(el.acjcLam.value);
      const rx = evalMathInput(el.acjcRx.value), ry = evalMathInput(el.acjcRy.value), rz = evalMathInput(el.acjcRz.value);
      const ax = evalMathInput(el.acjcAx.value), ay = evalMathInput(el.acjcAy.value), az = evalMathInput(el.acjcAz.value);
      const close = (u, v) => Number.isFinite(u) && Math.abs(u - v) < 1e-2;
      const ok = close(l, 0.4)
        && close(rx, 2) && close(ry, -1.6) && close(rz, 1.2)
        && close(ax, 1) && close(ay, -4.2) && close(az, -0.6);
      el.acjcFb.innerHTML = ok
        ? `<span class="feedback-pill ok"><span>Correct. &lambda; = 2/5, OR = (2, &minus;8/5, 6/5), OA' = (1, &minus;21/5, &minus;3/5)</span></span>`
        : `<span class="feedback-pill bad"><span>Check &lambda; = (OA &middot; OB)/|OB|&sup2; = 2/5 and OA' = 2OR &minus; OA.</span></span>`;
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
      onResize: draw3D,
      onKatexReady: () => {
        renderPrelim();
        renderAll();
      }
    };
  }

  L.register("vec", {
    title: "3D vectors: perpendiculars and planes",
    mount,
    selfChecks: (check) => {
      const acjc = computePtLine([3, 1, 3], [0, 0, 0], [5, -4, 3]);
      check("ACJC 2025 P2 Q1 lambda == 0.4", Math.abs(acjc.lamF - 0.4) < 1e-9);
      check("ACJC 2025 P2 Q1 PF.d == 0", Math.abs(vDot(vSub(acjc.F, acjc.P), acjc.d)) < 1e-9);
      check("ACJC 2025 P2 Q1 R == (2,-1.6,1.2)", vLen(vSub(acjc.F, [2, -1.6, 1.2])) < 1e-9);
      check("ACJC 2025 P2 Q1 A' == (1,-4.2,-0.6)", vLen(vSub(acjc.Pprime, [1, -4.2, -0.6])) < 1e-9);
      check("Lab2 pt-line midpoint", vLen(vSub(vScale(vAdd(acjc.P, acjc.Pprime), 0.5), acjc.F)) < 1e-9);

      const pp = computePtPlane([3, 4, 2], [1, 2, 2], 5);
      check("Lab2 pt-plane F on plane", Math.abs(vDot(pp.F, pp.n) - pp.dPlane) < 1e-9);
      check("Lab2 pt-plane midpoint", vLen(vSub(vScale(vAdd(pp.P, pp.Pprime), 0.5), pp.F)) < 1e-9);

      const lp = computeLinePlane([1, 0, 2], [2, -1, 2], [1, 1, 2], 6);
      check("Lab2 line-plane I on plane", Math.abs(vDot(lp.I, lp.n) - lp.dPlane) < 1e-9);
      check("Lab2 line-plane theta + alpha == 90", Math.abs(lp.thetaDeg + lp.alphaDeg - 90) < 1e-9);
    }
  });
})();
