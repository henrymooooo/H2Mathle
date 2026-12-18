(() => {
  "use strict";

  const root = typeof window !== "undefined" ? window : globalThis;
  const TAU = Math.PI * 2;
  const labs = new Map();
  const selfCheckFns = [];

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderTex(el, tex, displayMode = false, fallbackHtml = "") {
    if (!el) return;
    if (typeof katex !== "undefined") {
      try {
        katex.render(tex, el, { displayMode, throwOnError: false });
        return;
      } catch (_) {
        // Fall through to plain fallback
      }
    }
    if (fallbackHtml) el.innerHTML = fallbackHtml;
    else el.textContent = tex;
  }

  function renderTexString(tex, displayMode = false) {
    if (typeof katex !== "undefined") {
      try {
        return katex.renderToString(tex, { displayMode, throwOnError: false });
      } catch (_) {
        return `<code>${escapeHtml(tex)}</code>`;
      }
    }
    return `<code>${escapeHtml(tex)}</code>`;
  }

  function renderMathMarkup(htmlWithTex) {
    let out = htmlWithTex.replace(/\$\$([\s\S]+?)\$\$/g, (_, tex) => renderTexString(tex.trim(), true));
    out = out.replace(/\$([^$]+?)\$/g, (_, tex) => renderTexString(tex.trim(), false));
    return out;
  }

  function evalMathInput(raw) {
    if (typeof raw !== "string") return NaN;
    const cleaned = raw.trim().toLowerCase()
      .replace(/\s+/g, "")
      .replace(/π/g, "pi")
      .replace(/√\(/g, "sqrt(")
      .replace(/√(\d+(?:\.\d+)?)/g, "sqrt($1)");
    if (!cleaned) return NaN;
    if (!/^[0-9+\-*/^().,pisqrt]+$/.test(cleaned)) return NaN;
    const jsExpr = cleaned
      .replace(/(\d)(pi|sqrt\()/g, "$1*$2")
      .replace(/\)(pi|sqrt\(|\d)/g, ")*$1")
      .replace(/\bpi\b/g, "Math.PI")
      .replace(/\bsqrt\(/g, "Math.sqrt(")
      .replace(/\^/g, "**");
    try {
      const val = Function(`"use strict"; return (${jsExpr});`)();
      return typeof val === "number" && Number.isFinite(val) ? val : NaN;
    } catch (_) {
      return NaN;
    }
  }

  function normalizeCustomExpr(raw) {
    return String(raw ?? "").trim()
      .replace(/^\s*(?:[a-z]\s*\(\s*[xy]\s*\)|[xy])\s*=\s*/i, "")
      .replace(/−/g, "-")
      .replace(/[×·]/g, "*")
      .replace(/√\(/g, "sqrt(")
      .replace(/√(\d+(?:\.\d+)?)/g, "sqrt($1)")
      .replace(/√([xy])/gi, "sqrt($1)");
  }

  function compileVarExpr(raw, varName = "x") {
    const expr = normalizeCustomExpr(raw);
    if (!expr) return { ok: false, error: "Enter an expression" };
    const evalNum = root.H2GC && root.H2GC.math && root.H2GC.math.evalNumExpr;
    if (typeof evalNum === "function") {
      try {
        evalNum(expr, { [varName]: 1.25 }, false);
      } catch (err) {
        const msg = err && err.message ? err.message : "Invalid expression";
        if (!/Domain error|Division by zero/i.test(msg)) {
          return { ok: false, error: msg };
        }
      }
      const fn = (v) => {
        try {
          const out = evalNum(expr, { [varName]: v }, false);
          return typeof out === "number" && Number.isFinite(out) ? out : NaN;
        } catch (_) {
          return NaN;
        }
      };
      return { ok: true, expr, fn };
    }
    // Fallback if H2GC is unavailable
    const cleaned = expr.toLowerCase().replace(/\s+/g, "").replace(/π/g, "pi");
    if (!/^[0-9+\-*/^().,a-z]+$/.test(cleaned)) {
      return { ok: false, error: "Invalid characters" };
    }
    try {
      const js = cleaned
        .replace(/(\d)([a-z(])/g, "$1*$2")
        .replace(/\)(pi|e|sqrt|ln|exp|sin|cos|tan|abs|[a-z]|\d)/g, ")*$1")
        .replace(/\bpi\b/g, "Math.PI")
        .replace(/\be\b/g, "Math.E")
        .replace(/\bsqrt\(/g, "Math.sqrt(")
        .replace(/\bln\(/g, "Math.log(")
        .replace(/\bexp\(/g, "Math.exp(")
        .replace(/\bsin\(/g, "Math.sin(")
        .replace(/\bcos\(/g, "Math.cos(")
        .replace(/\btan\(/g, "Math.tan(")
        .replace(/\babs\(/g, "Math.abs(")
        .replace(/\^/g, "**");
      const rawFn = Function(varName, `"use strict"; return (${js});`);
      rawFn(1.25);
      const fn = (v) => {
        try {
          const out = rawFn(v);
          return typeof out === "number" && Number.isFinite(out) ? out : NaN;
        } catch (_) {
          return NaN;
        }
      };
      return { ok: true, expr, fn };
    } catch (_) {
      return { ok: false, error: "Invalid expression" };
    }
  }

  function evalCustomNumber(raw) {
    const evalNum = root.H2GC && root.H2GC.math && root.H2GC.math.evalNumExpr;
    if (typeof evalNum === "function") {
      try {
        const s = normalizeCustomExpr(raw);
        if (!s) return NaN;
        const val = evalNum(s, {}, false);
        return typeof val === "number" && Number.isFinite(val) ? val : NaN;
      } catch (_) {
        return NaN;
      }
    }
    return evalMathInput(raw);
  }

  function exprToTex(raw) {
    const s = normalizeCustomExpr(raw);
    if (!s) return "";
    return s
      .replace(/\bpi\b/gi, "\\pi")
      .replace(/\*/g, "\\cdot ")
      .replace(/sqrt\(([^()]+)\)/gi, "\\sqrt{$1}")
      .replace(/\bln\(/gi, "\\ln(")
      .replace(/\bsin\(/gi, "\\sin(")
      .replace(/\bcos\(/gi, "\\cos(")
      .replace(/\btan\(/gi, "\\tan(");
  }

  function fmtClean(n, dp = 2) {
    if (!Number.isFinite(n)) return "n/a";
    const r = Math.abs(n) < 1e-9 ? 0 : n;
    if (Math.abs(r - Math.round(r)) < 1e-6) return String(Math.round(r));
    return r.toFixed(dp).replace(/\.?0+$/, "");
  }

  function fmtPi(vol, dp = 2) {
    const k = vol / Math.PI;
    if (Math.abs(k) < 1e-6) return "0";
    if (Math.abs(k - Math.round(k)) < 1e-4) {
      const r = Math.round(k);
      return r === 1 ? "π" : `${r}π`;
    }
    return `${k.toFixed(dp)}π`;
  }

  function fmtRadPi(rad) {
    const k = rad / Math.PI;
    if (Math.abs(k) < 1e-3) return "0";
    if (Math.abs(k - 1) < 1e-3) return "π";
    if (Math.abs(k + 1) < 1e-3) return "-π";
    const fracs = [
      [1, 2], [-1, 2], [1, 3], [-1, 3], [2, 3], [-2, 3],
      [1, 4], [-1, 4], [3, 4], [-3, 4], [1, 6], [-1, 6],
      [5, 6], [-5, 6], [1, 12], [-1, 12], [5, 12], [-5, 12]
    ];
    for (const [num, den] of fracs) {
      if (Math.abs(k - num / den) < 1e-3) {
        const sign = num < 0 ? "-" : "";
        const absN = Math.abs(num);
        return `${sign}${absN === 1 ? "" : absN}π/${den}`;
      }
    }
    return `${k.toFixed(2)}π`;
  }

  function simpson(fn, a, b, n = 400) {
    if (b <= a) return 0;
    const evenN = n % 2 === 0 ? n : n + 1;
    const h = (b - a) / evenN;
    let sum = fn(a) + fn(b);
    for (let i = 1; i < evenN; i++) {
      sum += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
    }
    return (sum * h) / 3;
  }

  // Standard Normal CDF (Abramowitz & Stegun 7.1.26)
  function normCdf(z) {
    const sign = z < 0 ? -1 : 1;
    const x = Math.abs(z) / Math.SQRT2;
    const t = 1 / (1 + 0.3275911 * x);
    const poly = (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t);
    const erf = 1 - poly * Math.exp(-x * x);
    return 0.5 * (1 + sign * erf);
  }

  // Inverse Standard Normal CDF (Peter Acklam rational approximation)
  function normInv(p) {
    if (p <= 0 || p >= 1) return NaN;
    const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    const plow = 0.02425;
    const phigh = 1 - plow;
    let q, r;
    if (p < plow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p > phigh) {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    q = p - 0.5;
    r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function vAdd(a, b) { return [a[0] + b[0], a[1] + b[1], a[2] + b[2]]; }
  function vSub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function vScale(a, s) { return [a[0] * s, a[1] * s, a[2] * s]; }
  function vDot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function vCross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }
  function vLen(a) { return Math.hypot(a[0], a[1], a[2]); }
  function vNorm(a) {
    const l = vLen(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  }

  function scrollToCanvas(canvas) {
    const reduced = root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    canvas.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "center" });
  }

  function fitCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w: rect.width, h: rect.height };
  }

  function drawArrowHead(ctx, x0, y0, x1, y1, size = 7) {
    const ang = Math.atan2(y1 - y0, x1 - x0);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 - size * Math.cos(ang - 0.42), y1 - size * Math.sin(ang - 0.42));
    ctx.lineTo(x1 - size * Math.cos(ang + 0.42), y1 - size * Math.sin(ang + 0.42));
    ctx.closePath();
    ctx.fill();
  }

  function drawLabelPill(ctx, text, x, y, bg, color, border) {
    ctx.save();
    ctx.font = "600 11.5px system-ui, -apple-system, sans-serif";
    const padX = 7;
    const w = ctx.measureText(text).width + padX * 2;
    const h = 21;
    const rx = x - w / 2;
    const ry = y - h / 2;
    ctx.fillStyle = bg;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(rx, ry, w, h, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y + 0.5);
    ctx.restore();
  }

  function shadeQuad(normalCam, baseRgb, alpha, isCap = false) {
    const lightDir = vNorm([0.45, 0.68, 0.58]);
    const diff = Math.abs(vDot(normalCam, lightDir));
    const ambient = isCap ? 0.52 : 0.42;
    const intensity = Math.min(1.06, ambient + (isCap ? 0.46 : 0.56) * diff);
    const r = Math.min(255, Math.round(baseRgb[0] * intensity + (isCap ? 12 : 5)));
    const g = Math.min(255, Math.round(baseRgb[1] * intensity + (isCap ? 12 : 5)));
    const b = Math.min(255, Math.round(baseRgb[2] * intensity + (isCap ? 12 : 5)));
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function attachOrbit(canvas, getCam, onRedraw) {
    let drag = null;
    canvas.addEventListener("pointerdown", (e) => {
      drag = { x: e.clientX, y: e.clientY, cam: getCam() };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      const dy = e.clientY - drag.y;
      drag.x = e.clientX;
      drag.y = e.clientY;
      drag.cam.yaw += dx * 0.008;
      drag.cam.pitch = Math.max(-1.45, Math.min(1.45, drag.cam.pitch + dy * 0.008));
      onRedraw();
    });
    const end = () => { drag = null; };
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    canvas.addEventListener("wheel", (e) => {
      e.preventDefault();
      const c = getCam();
      c.zoom = Math.max(0.55, Math.min(2.2, c.zoom * (e.deltaY > 0 ? 0.92 : 1.08)));
      onRedraw();
    }, { passive: false });
  }

  function register(id, def) {
    labs.set(id, def);
    if (typeof def.selfChecks === "function") {
      selfCheckFns.push(def.selfChecks);
    }
  }

  function runAllSelfChecks() {
    const results = [];
    const check = (name, cond) => {
      results.push({ name, ok: Boolean(cond) });
      if (!cond) console.error("Self-check failed:", name);
    };
    // Shared normal CDF/Inv check
    check("Shared normCdf(0) == 0.5", Math.abs(normCdf(0) - 0.5) < 1e-6);
    check("Shared normInv(normCdf(1.64485))", Math.abs(normInv(normCdf(1.64485)) - 1.64485) < 1e-4);
    for (const fn of selfCheckFns) {
      fn(check);
    }
    return results;
  }

  root.H2Labs = {
    TAU,
    labs,
    register,
    runAllSelfChecks,
    escapeHtml,
    renderTex,
    renderTexString,
    renderMathMarkup,
    evalMathInput,
    compileVarExpr,
    evalCustomNumber,
    exprToTex,
    fmtClean,
    fmtPi,
    fmtRadPi,
    simpson,
    normCdf,
    normInv,
    hexToRgb,
    vAdd,
    vSub,
    vScale,
    vDot,
    vCross,
    vLen,
    vNorm,
    scrollToCanvas,
    fitCanvas,
    drawArrowHead,
    drawLabelPill,
    shadeQuad,
    attachOrbit
  };
})();
