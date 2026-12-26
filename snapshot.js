(() => {
  const KATEX_CSS_FALLBACK = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css";

  const SNAPSHOT_CSS = [
    ".h2-snap-root{box-sizing:border-box;width:100%;padding:2px 4px;background:transparent;color:#1c1b18;font-family:Georgia,'Times New Roman',serif;font-size:16.5px;line-height:1.56;}",
    ".h2-snap-root *,.h2-snap-root *::before,.h2-snap-root *::after{box-sizing:border-box;}",
    ".h2-snap-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding-bottom:7px;margin-bottom:11px;border-bottom:1px solid #dfd9cc;font-family:Georgia,'Times New Roman',serif;font-size:11.5px;font-weight:700;letter-spacing:0.045em;text-transform:uppercase;color:#1e3a5f;}",
    ".h2-snap-head-marks{color:#6b6458;font-weight:600;flex-shrink:0;}",
    ".h2-snap-diagram{margin:8px auto 12px;display:flex;justify-content:center;align-items:center;}",
    ".h2-snap-diagram svg,.h2-snap-diagram img{max-width:100%;height:auto;display:block;}",
    ".h2-snap-stem{margin-bottom:10px;}",
    ".h2-snap-parts-divided{margin-top:10px;padding-top:10px;border-top:1px dashed #d7d1c4;}",
    ".h2-snap-part{margin-top:9px;}",
    ".h2-snap-part:first-child{margin-top:0;}",
    ".h2-snap-part-row{display:flex;align-items:baseline;gap:8px;}",
    ".h2-snap-part-label{font-weight:700;color:#1c1b18;flex-shrink:0;min-width:24px;}",
    ".h2-snap-prompt{flex:1;min-width:0;}",
    ".h2-snap-marks{color:#6b6458;font-size:0.88em;white-space:nowrap;margin-left:4px;}",
    ".q-table-wrap{margin:10px 0;}",
    ".q-table{width:100%;border-collapse:collapse;font-size:14px;background:#ffffff;}",
    ".q-table th,.q-table td{border:1px solid #b8c2cf;padding:6px 8px;text-align:center;}",
    ".q-table th{background:#eef1f5;font-weight:700;}",
    ".katex-display{margin:0.65em 0;overflow:visible;}",
    ".katex .frac-line{border-bottom-width:max(0.05em,1px);}",
    ".katex .katex-mathml{display:none!important;}"
  ].join("\n");

  let rawKatexCache = null;
  const fontDataUriCache = new Map();

  function buildFilename(q, partIndex = null) {
    const safeQ = q || {};
    const base = (
      safeQ.id ||
      [safeQ.school, safeQ.qNum].filter(Boolean).join("-") ||
      "h2mathle-question"
    ).replace(/[^a-zA-Z0-9_-]+/g, "-");
    if (partIndex !== null && Number.isInteger(partIndex) && safeQ.parts && safeQ.parts[partIndex]) {
      const label = safeQ.parts[partIndex].label;
      if (label && label !== "(Full)") {
        const suffix = String(label).replace(/[^a-zA-Z0-9]+/g, "");
        if (suffix) return `${base}-part-${suffix}.png`;
      }
    }
    return `${base}.png`;
  }

  function computeSafeScale(width, height, preferredScale = 2) {
    const w = Math.max(1, Number(width) || 1);
    const h = Math.max(1, Number(height) || 1);
    const maxDimScale = Math.min(4096 / w, 4096 / h);
    const maxAreaScale = Math.sqrt(12000000 / (w * h));
    return Math.max(1, Math.min(preferredScale, maxDimScale, maxAreaScale));
  }

  function findContentBounds(rgbaData, width, height, alphaThreshold = 8) {
    if (!rgbaData || width <= 0 || height <= 0) return null;
    const stride = width * 4;
    let minY = -1;
    for (let y = 0; y < height; y++) {
      const rowOff = y * stride;
      for (let x = 0; x < width; x++) {
        if (rgbaData[rowOff + x * 4 + 3] > alphaThreshold) {
          minY = y;
          break;
        }
      }
      if (minY !== -1) break;
    }
    if (minY === -1) return null;

    let maxY = minY;
    for (let y = height - 1; y >= minY; y--) {
      const rowOff = y * stride;
      let hit = false;
      for (let x = 0; x < width; x++) {
        if (rgbaData[rowOff + x * 4 + 3] > alphaThreshold) {
          hit = true;
          break;
        }
      }
      if (hit) {
        maxY = y;
        break;
      }
    }

    let minX = width - 1;
    let maxX = 0;
    for (let y = minY; y <= maxY; y++) {
      const rowOff = y * stride;
      for (let x = 0; x < minX; x++) {
        if (rgbaData[rowOff + x * 4 + 3] > alphaThreshold) {
          minX = x;
          break;
        }
      }
      for (let x = width - 1; x > maxX; x--) {
        if (rgbaData[rowOff + x * 4 + 3] > alphaThreshold) {
          maxX = x;
          break;
        }
      }
    }
    if (minX > maxX) return null;
    return { minX, minY, maxX, maxY };
  }

  function renderDiagramMarkup(svg, imgPath, escapeHtml) {
    if (!svg && !imgPath) return "";
    if (imgPath) {
      return `<div class="h2-snap-diagram"><img src="${escapeHtml(imgPath)}" alt="Question diagram" /></div>`;
    }
    return `<div class="h2-snap-diagram">${svg}</div>`;
  }

  function buildSnapshotHtml(q, { partIndex = null, includeStem = true, renderMathText, escapeHtml }) {
    const safeQ = q || {};
    const parts = Array.isArray(safeQ.parts) ? safeQ.parts : [];
    const isSinglePart = partIndex !== null && Number.isInteger(partIndex) && Boolean(parts[partIndex]);
    const showStem = !isSinglePart || includeStem !== false;
    const part = isSinglePart ? parts[partIndex] : null;

    const totalMarks = isSinglePart
      ? (Number(part.marks) || 0)
      : parts.reduce((sum, p) => sum + (Number(p && p.marks) || 0), 0);

    const headPieces = [safeQ.school, safeQ.paper, safeQ.qNum]
      .filter(Boolean)
      .map(v => escapeHtml(v));
    if (isSinglePart && part.label && part.label !== "(Full)") {
      headPieces.push(`Part ${escapeHtml(part.label)}`);
    }

    const headHtml = `<div class="h2-snap-head"><span>${headPieces.join(" &middot; ")}</span>${
      totalMarks ? `<span class="h2-snap-head-marks">[${totalMarks}m]</span>` : ""
    }</div>`;

    const hasStemContent = Boolean(safeQ.stem || safeQ.diagramSvg || safeQ.diagramImg);
    let stemHtml = "";
    if (showStem) {
      const stemDiag = renderDiagramMarkup(safeQ.diagramSvg, safeQ.diagramImg, escapeHtml);
      const stemText = safeQ.stem ? `<div class="h2-snap-stem">${renderMathText(safeQ.stem)}</div>` : "";
      stemHtml = stemDiag + stemText;
    }

    const renderPartItem = (p, hideLabel) => {
      const pDiag = renderDiagramMarkup(p.diagramSvg, p.diagramImg, escapeHtml);
      const pText = renderMathText(p.prompt || "");
      if (hideLabel) {
        return `<div class="h2-snap-part h2-snap-part-full">${pDiag}<div class="h2-snap-prompt">${pText}</div></div>`;
      }
      const marksSpan = p.marks ? ` <span class="h2-snap-marks">[${p.marks}]</span>` : "";
      return `<div class="h2-snap-part">${pDiag}<div class="h2-snap-part-row"><span class="h2-snap-part-label">${escapeHtml(p.label)}</span><div class="h2-snap-prompt">${pText}${marksSpan}</div></div></div>`;
    };

    let partsHtml = "";
    if (isSinglePart) {
      const dividedClass = showStem && hasStemContent ? " h2-snap-parts-divided" : "";
      partsHtml = `<div class="h2-snap-parts${dividedClass}">${renderPartItem(part, part.label === "(Full)")}</div>`;
    } else if (parts.length === 1 && parts[0].label === "(Full)") {
      partsHtml = `<div class="h2-snap-parts">${renderPartItem(parts[0], true)}</div>`;
    } else if (parts.length > 0) {
      partsHtml = `<div class="h2-snap-parts">${parts.map(p => renderPartItem(p, false)).join("")}</div>`;
    }

    return `<div class="h2-snap-root">${headHtml}${stemHtml}${partsHtml}</div>`;
  }

  function normalizeFontKey(family, weight, style) {
    const f = String(family || "").replace(/['"]/g, "").trim();
    const wRaw = String(weight || "400").trim().toLowerCase();
    const w = wRaw === "normal" ? "400" : wRaw === "bold" ? "700" : wRaw;
    const s = String(style || "normal").trim().toLowerCase();
    return `${f}|${w}|${s}`;
  }

  function parseKatexCss(cssText, baseHref) {
    const fontFaces = [];
    const baseCss = cssText.replace(/@font-face\s*\{([^}]*)\}/gi, (full, body) => {
      const famMatch = body.match(/font-family\s*:\s*([^;]+)/i);
      const weightMatch = body.match(/font-weight\s*:\s*([^;]+)/i);
      const styleMatch = body.match(/font-style\s*:\s*([^;]+)/i);
      const woff2Match = body.match(/url\(\s*(['"]?)([^)'"]+\.woff2(?:\?[^)'"]*)?)\1\s*\)/i);
      if (famMatch && woff2Match) {
        let absUrl = woff2Match[2];
        try { absUrl = new URL(absUrl, baseHref).href; } catch (_) {}
        fontFaces.push({
          family: famMatch[1].replace(/['"]/g, "").trim(),
          weight: weightMatch ? weightMatch[1].trim() : "400",
          style: styleMatch ? styleMatch[1].trim() : "normal",
          url: absUrl
        });
      }
      return "";
    });
    return { baseCss, fontFaces, href: baseHref };
  }

  async function loadRawKatexCss() {
    if (rawKatexCache) return rawKatexCache;
    let href = KATEX_CSS_FALLBACK;
    // Browsers block file:// pages from reading local font files, so use the CDN there.
    const isFile = typeof location !== "undefined" && location.protocol === "file:";
    let cssText = "";
    try {
      for (const sheet of document.styleSheets) {
        if (!isFile && sheet.href && sheet.href.includes("katex")) {
          href = sheet.href;
          try {
            const rules = sheet.cssRules;
            if (rules && rules.length) {
              cssText = Array.from(rules, r => r.cssText).join("\n");
            }
          } catch (_) {}
          break;
        }
      }
    } catch (_) {}

    if (!cssText) {
      try {
        const res = await fetch(href, { mode: "cors" });
        if (res.ok) cssText = await res.text();
      } catch (_) {}
    }

    rawKatexCache = cssText ? parseKatexCss(cssText, href) : { baseCss: "", fontFaces: [], href };
    return rawKatexCache;
  }

  function arrayBufferToBase64(buf) {
    const bytes = new Uint8Array(buf);
    const chunkSize = 8192;
    let bin = "";
    for (let i = 0; i < bytes.length; i += chunkSize) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(bin);
  }

  async function fetchFontDataUri(url) {
    if (fontDataUriCache.has(url)) return fontDataUriCache.get(url);
    const promise = (async () => {
      try {
        const res = await fetch(url, { mode: "cors" });
        if (!res.ok) return null;
        const buf = await res.arrayBuffer();
        return `data:font/woff2;base64,${arrayBufferToBase64(buf)}`;
      } catch (_) {
        return null;
      }
    })();
    fontDataUriCache.set(url, promise);
    const result = await promise;
    if (!result) fontDataUriCache.delete(url);
    return result;
  }

  async function getInlinedKatexCss() {
    const { baseCss, fontFaces } = await loadRawKatexCss();
    const loadedKeys = new Set();
    try {
      if (document.fonts) {
        for (const face of document.fonts) {
          if (face.status === "loaded" && face.family && face.family.includes("KaTeX")) {
            loadedKeys.add(normalizeFontKey(face.family, face.weight, face.style));
          }
        }
      }
    } catch (_) {}

    const FALLBACK_FAMILIES = new Set(["KaTeX_Main", "KaTeX_Math", "KaTeX_Size1", "KaTeX_Size2", "KaTeX_AMS"]);
    const needed = loadedKeys.size > 0
      ? fontFaces.filter(ff => loadedKeys.has(normalizeFontKey(ff.family, ff.weight, ff.style)))
      : fontFaces.filter(ff => FALLBACK_FAMILIES.has(ff.family));

    const inlinedFaces = await Promise.all(needed.map(async (ff) => {
      const dataUri = await fetchFontDataUri(ff.url);
      if (!dataUri) return "";
      return `@font-face{font-family:'${ff.family}';font-style:${ff.style};font-weight:${ff.weight};src:url('${dataUri}') format('woff2');}`;
    }));

    return inlinedFaces.filter(Boolean).join("\n") + "\n" + baseCss + "\n" + SNAPSHOT_CSS;
  }

  function inlineImagesInElement(rootEl) {
    const imgs = Array.from(rootEl.querySelectorAll("img"));
    for (const img of imgs) {
      if (!img.complete || !img.naturalWidth || img.src.startsWith("data:")) continue;
      try {
        const c = document.createElement("canvas");
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext("2d");
        if (ctx) {
          ctx.drawImage(img, 0, 0);
          img.src = c.toDataURL("image/png");
        }
      } catch (_) {}
    }
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to rasterize question snapshot"));
      img.src = src;
    });
  }

  async function renderQuestionSnapshot(q, { partIndex = null, includeStem = true, renderMathText, escapeHtml }) {
    const host = document.createElement("div");
    host.style.cssText = "position:fixed;left:-99999px;top:0;width:560px;opacity:0;pointer-events:none;z-index:-1;";
    host.innerHTML = `<style>${SNAPSHOT_CSS}</style>${buildSnapshotHtml(q, { partIndex, includeStem, renderMathText, escapeHtml })}`;
    document.body.appendChild(host);

    let width = 560;
    let height = 200;
    let xhtml = "";
    try {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      await new Promise(resolve => requestAnimationFrame(resolve));

      const rootEl = host.querySelector(".h2-snap-root");
      if (rootEl) {
        const neededW = Math.min(820, Math.max(560, Math.ceil(rootEl.scrollWidth)));
        if (neededW > 560) {
          host.style.width = `${neededW}px`;
          void rootEl.offsetHeight;
        }
        rootEl.querySelectorAll(".h2-snap-diagram svg").forEach((svg) => {
          const rect = svg.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            svg.setAttribute("width", String(Math.ceil(rect.width)));
            svg.setAttribute("height", String(Math.ceil(rect.height)));
          }
          if (!svg.getAttribute("xmlns")) {
            svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          }
        });
        rootEl.querySelectorAll(".katex-mathml").forEach(el => el.remove());
        inlineImagesInElement(rootEl);

        width = Math.max(120, Math.ceil(rootEl.offsetWidth) + 12);
        height = Math.max(60, Math.ceil(rootEl.offsetHeight) + 12);
        xhtml = new XMLSerializer().serializeToString(rootEl);
      }
    } finally {
      host.remove();
    }

    const fullCss = (await getInlinedKatexCss()).replace(/\]\]>/g, "]]]]><![CDATA[>");
    const svgMarkup =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<style><![CDATA[${fullCss}]]></style>` +
      `<foreignObject x="0" y="0" width="${width}" height="${height}">${xhtml}</foreignObject>` +
      `</svg>`;
    const svgDataUrl = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgMarkup);

    const scale = computeSafeScale(width, height, 2);
    const workCanvas = document.createElement("canvas");
    workCanvas.width = Math.ceil(width * scale);
    workCanvas.height = Math.ceil(height * scale);
    const wctx = workCanvas.getContext("2d", { willReadFrequently: true });
    wctx.setTransform(scale, 0, 0, scale, 0, 0);

    const ua = navigator.userAgent || "";
    const isWebKit = /iPad|iPhone|iPod/i.test(ua) ||
      (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1) ||
      (/Safari/i.test(ua) && !/Chrome|Chromium|Edg|OPR/i.test(ua));

    let img = await loadImage(svgDataUrl);
    if (typeof img.decode === "function") {
      await img.decode().catch(() => {});
    }
    wctx.drawImage(img, 0, 0, width, height);

    if (isWebKit) {
      await new Promise(resolve => setTimeout(resolve, 120));
      wctx.save();
      wctx.setTransform(1, 0, 0, 1, 0, 0);
      wctx.clearRect(0, 0, workCanvas.width, workCanvas.height);
      wctx.restore();
      wctx.drawImage(img, 0, 0, width, height);
    }

    let bounds = findContentBounds(
      wctx.getImageData(0, 0, workCanvas.width, workCanvas.height).data,
      workCanvas.width,
      workCanvas.height
    );

    if (!bounds) {
      await new Promise(resolve => setTimeout(resolve, 250));
      img = await loadImage(svgDataUrl);
      if (typeof img.decode === "function") {
        await img.decode().catch(() => {});
      }
      wctx.save();
      wctx.setTransform(1, 0, 0, 1, 0, 0);
      wctx.clearRect(0, 0, workCanvas.width, workCanvas.height);
      wctx.restore();
      wctx.drawImage(img, 0, 0, width, height);
      bounds = findContentBounds(
        wctx.getImageData(0, 0, workCanvas.width, workCanvas.height).data,
        workCanvas.width,
        workCanvas.height
      );
    }

    if (!bounds) {
      bounds = { minX: 0, minY: 0, maxX: workCanvas.width - 1, maxY: workCanvas.height - 1 };
    }

    const pad = Math.round(16 * scale);
    const cropW = bounds.maxX - bounds.minX + 1;
    const cropH = bounds.maxY - bounds.minY + 1;
    const outCanvas = document.createElement("canvas");
    outCanvas.width = cropW + pad * 2;
    outCanvas.height = cropH + pad * 2;
    const octx = outCanvas.getContext("2d");
    octx.fillStyle = "#fffefb";
    octx.fillRect(0, 0, outCanvas.width, outCanvas.height);
    octx.strokeStyle = "#e2ddd2";
    octx.lineWidth = 1;
    octx.strokeRect(0.5, 0.5, outCanvas.width - 1, outCanvas.height - 1);
    octx.drawImage(workCanvas, bounds.minX, bounds.minY, cropW, cropH, pad, pad, cropW, cropH);

    const blob = await new Promise((resolve, reject) => {
      outCanvas.toBlob(b => (b ? resolve(b) : reject(new Error("PNG encode failed"))), "image/png");
    });
    const dataUrl = outCanvas.toDataURL("image/png");

    return {
      blob,
      dataUrl,
      width: outCanvas.width,
      height: outCanvas.height,
      filename: buildFilename(q, partIndex)
    };
  }

  function copyImageToClipboard(blobPromise) {
    if (!navigator.clipboard || typeof navigator.clipboard.write !== "function" || typeof ClipboardItem === "undefined") {
      return Promise.reject(new Error("Clipboard image write not supported"));
    }
    try {
      const item = new ClipboardItem({ "image/png": blobPromise });
      return navigator.clipboard.write([item]);
    } catch (err) {
      return Promise.reject(err);
    }
  }

  async function shareOrDownloadSnapshot(blob, filename, title = "H2 Mathle Question") {
    if (typeof File !== "undefined" && navigator.canShare && navigator.share) {
      try {
        const file = new File([blob], filename, { type: "image/png" });
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({ files: [file], title });
          return "shared";
        }
      } catch (err) {
        if (err && err.name === "AbortError") return "cancelled";
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return "downloaded";
  }

  window.H2Snapshot = {
    buildSnapshotHtml,
    findContentBounds,
    computeSafeScale,
    buildFilename,
    renderQuestionSnapshot,
    copyImageToClipboard,
    shareOrDownloadSnapshot
  };
})();
