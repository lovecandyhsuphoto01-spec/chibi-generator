/* Q版萌圖工坊 — 100% Client-Side Canvas Chibi Generator (Zero AI Quota) */
(() => {
  "use strict";

  const PREVIEW_MAX_DIM = 460;

  const PRESETS = {
    sticker: {
      style: "sticker",
      smooth: 65,
      cel: 55,
      line: 62,
      lineThreshold: 48,
      inkColor: "#3b2420",
      sat: 28,
      bright: 10,
      warm: 14,
      pixelGrid: 64,
      headBulge: 42,
      eyeScale: 36,
      squish: 22,
      shape: "rounded",
      border: 14,
      shadow: 35,
      blush: 58,
      eyeSparkle: true,
      sparkles: true,
    },
    pastel: {
      style: "pastel",
      smooth: 82,
      cel: 28,
      line: 38,
      lineThreshold: 55,
      inkColor: "#5d4037",
      sat: 12,
      bright: 18,
      warm: 18,
      pixelGrid: 64,
      headBulge: 38,
      eyeScale: 34,
      squish: 18,
      shape: "cloud",
      border: 16,
      shadow: 28,
      blush: 70,
      eyeSparkle: true,
      sparkles: true,
    },
    anime: {
      style: "anime",
      smooth: 70,
      cel: 78,
      line: 76,
      lineThreshold: 44,
      inkColor: "#1f1f24",
      sat: 42,
      bright: 6,
      warm: 4,
      pixelGrid: 64,
      headBulge: 36,
      eyeScale: 44,
      squish: 20,
      shape: "circle",
      border: 12,
      shadow: 38,
      blush: 46,
      eyeSparkle: true,
      sparkles: false,
    },
    sketch: {
      style: "sketch",
      smooth: 58,
      cel: 35,
      line: 88,
      lineThreshold: 42,
      inkColor: "#3b2420",
      sat: -22,
      bright: 20,
      warm: 16,
      pixelGrid: 64,
      headBulge: 40,
      eyeScale: 32,
      squish: 16,
      shape: "rounded",
      border: 14,
      shadow: 24,
      blush: 62,
      eyeSparkle: false,
      sparkles: false,
    },
    pixel: {
      style: "pixel",
      smooth: 55,
      cel: 72,
      line: 25,
      lineThreshold: 52,
      inkColor: "#3b2420",
      sat: 34,
      bright: 8,
      warm: 8,
      pixelGrid: 64,
      headBulge: 44,
      eyeScale: 34,
      squish: 24,
      shape: "rounded",
      border: 14,
      shadow: 32,
      blush: 55,
      eyeSparkle: false,
      sparkles: true,
    },
    soft: {
      style: "soft",
      smooth: 78,
      cel: 20,
      line: 20,
      lineThreshold: 60,
      inkColor: "#5d4037",
      sat: 18,
      bright: 16,
      warm: 22,
      pixelGrid: 64,
      headBulge: 40,
      eyeScale: 32,
      squish: 18,
      shape: "heart",
      border: 14,
      shadow: 30,
      blush: 72,
      eyeSparkle: true,
      sparkles: true,
    },
  };

  const DEFAULT_ANCHORS = {
    face: { x: 0.5, y: 0.43 },
    leftEye: { x: 0.40, y: 0.40 },
    rightEye: { x: 0.60, y: 0.40 },
  };

  function createDefaultState() {
    return {
      preset: "sticker",
      style: "sticker",
      smooth: 65,
      cel: 55,
      line: 62,
      lineThreshold: 48,
      inkColor: "#3b2420",
      sat: 28,
      bright: 10,
      warm: 14,
      pixelGrid: 64,
      headBulge: 42,
      faceRadius: 28,
      eyeScale: 36,
      eyeRadius: 8,
      squish: 22,
      shape: "rounded",
      border: 14,
      shadow: 35,
      bgColor: "transparent",
      bgRemove: false,
      bgTolerance: 36,
      bgFeather: 12,
      blush: 58,
      eyeSparkle: true,
      sparkles: true,
      hearts: false,
      notes: false,
      sweat: false,
      headwear: "none",
      caption: "",
      captionColor: "#ff5e7e",
      captionSize: 100,
      captionRotate: 0,
      captionPos: null, // null = auto bottom center; or { x, y } in normalized output coords [0..1]
      showGuides: true,
      exportSize: 1024,
      anchors: cloneAnchors(DEFAULT_ANCHORS),
    };
  }

  function cloneAnchors(a) {
    return {
      face: { x: a.face.x, y: a.face.y },
      leftEye: { x: a.leftEye.x, y: a.leftEye.y },
      rightEye: { x: a.rightEye.x, y: a.rightEye.y },
    };
  }

  const state = createDefaultState();

  // Image source state
  let originalImage = null; // HTMLImageElement or HTMLCanvasElement
  let previewSourceCanvas = null; // Downscaled working source for real-time preview
  let lastRenderGeometry = null; // Maps normalized [0..1] source coords -> previewCanvas SVG coords
  let renderRAF = 0;
  let toastTimer = 0;
  let draggingHandle = null;
  let captionDragOffset = { x: 0, y: 0 };
  let isComparing = false;
  let preparedExport = null; // { blob, filename, width, height, url }

  // DOM Elements
  const $ = (id) => document.getElementById(id);
  const el = {
    fileInput: $("fileInput"),
    sampleBtn: $("sampleBtn"),
    sampleBtnEmpty: $("sampleBtnEmpty"),
    resetBtn: $("resetBtn"),
    shareLineBtn: $("shareLineBtn"),
    downloadBtn: $("downloadBtn"),
    lineModal: $("lineModal"),
    closeLineModal: $("closeLineModal"),
    linePreviewImg: $("linePreviewImg"),
    linePreviewLoading: $("linePreviewLoading"),
    lineModalMeta: $("lineModalMeta"),
    lineWebShareBtn: $("lineWebShareBtn"),
    lineCopyBtn: $("lineCopyBtn"),
    lineDownloadBtn: $("lineDownloadBtn"),
    toggleGuidesBtn: $("toggleGuidesBtn"),
    autoDetectBtn: $("autoDetectBtn"),
    autoDetectBtn2: $("autoDetectBtn2"),
    resetPointsBtn: $("resetPointsBtn"),
    compareBtn: $("compareBtn"),
    sizeIndicator: $("sizeIndicator"),
    dropZone: $("dropZone"),
    dropOverlay: $("dropOverlay"),
    emptyState: $("emptyState"),
    canvasStack: $("canvasStack"),
    previewCanvas: $("previewCanvas"),
    originalCanvas: $("originalCanvas"),
    guideOverlay: $("guideOverlay"),
    exportScale: $("exportScale"),
    pixelSizeRow: $("pixelSizeRow"),
    toast: $("toast"),
  };

  /* ---------------------------------- Toast ---------------------------------- */
  function showToast(msg, duration = 2600) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), duration);
  }

  /* --------------------------------- Helpers --------------------------------- */
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function hexToRgb(hex) {
    const clean = (hex || "#3b2420").replace("#", "");
    const n = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function fitWithin(w, h, maxDim) {
    const scale = Math.min(1, maxDim / Math.max(w, h));
    return {
      width: Math.max(1, Math.round(w * scale)),
      height: Math.max(1, Math.round(h * scale)),
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  /* --------------------------- Sample Portrait Gen --------------------------- */
  function createSamplePortraitCanvas() {
    const size = 760;
    const c = makeCanvas(size, size);
    const ctx = c.getContext("2d");

    // Soft bright bokeh studio backdrop (great for trying bg removal too!)
    const bgGrad = ctx.createLinearGradient(0, 0, size, size);
    bgGrad.addColorStop(0, "#e8f4ff");
    bgGrad.addColorStop(0.55, "#f5eefb");
    bgGrad.addColorStop(1, "#ffedf3");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // Subtle soft bokeh circles
    const bokeh = [
      [110, 130, 82, "rgba(255,255,255,0.45)"],
      [645, 165, 96, "rgba(255,230,240,0.48)"],
      [140, 580, 110, "rgba(215,240,255,0.5)"],
      [630, 610, 90, "rgba(255,255,255,0.4)"],
    ];
    for (const [bx, by, br, col] of bokeh) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }

    // Back hair volume
    const hairDark = "#3f2c2b";
    const hairMid = "#5b3f39";
    ctx.fillStyle = hairDark;
    ctx.beginPath();
    ctx.ellipse(380, 390, 210, 235, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping back hair tips
    ctx.beginPath();
    ctx.moveTo(175, 420);
    ctx.quadraticCurveTo(160, 640, 250, 700);
    ctx.lineTo(510, 700);
    ctx.quadraticCurveTo(600, 640, 585, 420);
    ctx.closePath();
    ctx.fill();

    // Shoulders & cozy pastel knit sweater
    const sweaterGrad = ctx.createLinearGradient(0, 535, 0, 760);
    sweaterGrad.addColorStop(0, "#7ec4cf");
    sweaterGrad.addColorStop(1, "#5aa2b0");
    ctx.fillStyle = sweaterGrad;
    ctx.beginPath();
    ctx.moveTo(130, 760);
    ctx.quadraticCurveTo(155, 590, 305, 558);
    ctx.lineTo(455, 558);
    ctx.quadraticCurveTo(605, 590, 630, 760);
    ctx.closePath();
    ctx.fill();

    // Knit collar & stripes
    ctx.fillStyle = "#fff6eb";
    ctx.beginPath();
    ctx.ellipse(380, 570, 92, 34, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.45)";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(170, 675);
    ctx.quadraticCurveTo(380, 695, 590, 675);
    ctx.stroke();

    // Neck with soft chin shadow
    ctx.fillStyle = "#f4ccb4";
    ctx.fillRect(334, 488, 92, 92);
    ctx.fillStyle = "rgba(182, 118, 96, 0.35)";
    ctx.beginPath();
    ctx.ellipse(380, 505, 56, 26, 0, 0, Math.PI);
    ctx.fill();

    // Ears
    for (const side of [-1, 1]) {
      ctx.fillStyle = "#f7d1b9";
      ctx.beginPath();
      ctx.ellipse(380 + side * 145, 346, 24, 34, side * 0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e8af96";
      ctx.beginPath();
      ctx.ellipse(380 + side * 143, 348, 11, 18, side * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Face shape with natural warm shading
    const faceGrad = ctx.createRadialGradient(355, 295, 25, 380, 345, 195);
    faceGrad.addColorStop(0, "#ffe4d3");
    faceGrad.addColorStop(0.7, "#f9d2ba");
    faceGrad.addColorStop(1, "#e8b39a");
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.ellipse(380, 342, 142, 168, 0, 0, Math.PI * 2);
    ctx.fill();

    // Soft natural cheeks
    for (const side of [-1, 1]) {
      const cGrad = ctx.createRadialGradient(380 + side * 78, 378, 5, 380 + side * 78, 378, 48);
      cGrad.addColorStop(0, "rgba(255, 138, 145, 0.34)");
      cGrad.addColorStop(1, "rgba(255, 138, 145, 0)");
      ctx.fillStyle = cGrad;
      ctx.beginPath();
      ctx.arc(380 + side * 78, 378, 48, 0, Math.PI * 2);
      ctx.fill();
    }

    // Eyebrows
    ctx.strokeStyle = "#4c3531";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(380 + side * 26, 286);
      ctx.quadraticCurveTo(380 + side * 58, 274, 380 + side * 88, 288);
      ctx.stroke();
    }

    // Eyes (realistic proportions so the chibi eye enlargement really shines!)
    for (const side of [-1, 1]) {
      const ex = 380 + side * 58;
      const ey = 326;
      // Sclera
      ctx.fillStyle = "#fffdfd";
      ctx.beginPath();
      ctx.ellipse(ex, ey, 28, 20, 0, 0, Math.PI * 2);
      ctx.fill();
      // Iris
      const irisGrad = ctx.createRadialGradient(ex - 2, ey - 3, 2, ex, ey, 17);
      irisGrad.addColorStop(0, "#7f5542");
      irisGrad.addColorStop(0.65, "#422a23");
      irisGrad.addColorStop(1, "#241614");
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.arc(ex, ey + 1, 15.5, 0, Math.PI * 2);
      ctx.fill();
      // Catchlight
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      ctx.arc(ex - 5, ey - 5, 4.2, 0, Math.PI * 2);
      ctx.fill();
      // Upper lash line
      ctx.strokeStyle = "#2b1c1a";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ex, ey + 7, 29, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }

    // Soft nose shading
    ctx.strokeStyle = "rgba(192, 126, 102, 0.5)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(378, 355);
    ctx.quadraticCurveTo(370, 386, 380, 392);
    ctx.stroke();

    // Warm smile
    ctx.fillStyle = "#e37e84";
    ctx.beginPath();
    ctx.moveTo(344, 424);
    ctx.quadraticCurveTo(380, 446, 416, 424);
    ctx.quadraticCurveTo(380, 456, 344, 424);
    ctx.fill();
    ctx.strokeStyle = "#bc5a64";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(342, 424);
    ctx.quadraticCurveTo(380, 439, 418, 424);
    ctx.stroke();

    // Front bangs & hair sheen
    const bangGrad = ctx.createLinearGradient(0, 120, 0, 310);
    bangGrad.addColorStop(0, hairMid);
    bangGrad.addColorStop(1, hairDark);
    ctx.fillStyle = bangGrad;
    ctx.beginPath();
    ctx.moveTo(212, 340);
    ctx.quadraticCurveTo(218, 130, 380, 126);
    ctx.quadraticCurveTo(542, 130, 548, 340);
    ctx.quadraticCurveTo(516, 250, 466, 265);
    ctx.quadraticCurveTo(445, 215, 425, 262);
    ctx.quadraticCurveTo(380, 210, 352, 264);
    ctx.quadraticCurveTo(318, 215, 286, 268);
    ctx.quadraticCurveTo(246, 250, 212, 340);
    ctx.closePath();
    ctx.fill();

    // Side locks framing face
    ctx.fillStyle = hairDark;
    ctx.beginPath();
    ctx.moveTo(212, 300);
    ctx.quadraticCurveTo(205, 445, 248, 520);
    ctx.quadraticCurveTo(255, 420, 242, 315);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(548, 300);
    ctx.quadraticCurveTo(555, 445, 512, 520);
    ctx.quadraticCurveTo(505, 420, 518, 315);
    ctx.closePath();
    ctx.fill();

    // Glossy hair highlight arc
    ctx.strokeStyle = "rgba(255, 232, 214, 0.28)";
    ctx.lineWidth = 18;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(380, 290, 118, Math.PI * 1.18, Math.PI * 1.82);
    ctx.stroke();

    // Cute hair clip accent
    ctx.save();
    ctx.translate(486, 242);
    ctx.rotate(0.45);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.roundRect(-24, -8, 48, 16, 8);
    ctx.fill();
    ctx.restore();

    return c;
  }

  /* ---------------------- Automatic Face/Eye Heuristic ----------------------- */
  function detectFaceAnchors(srcCanvas) {
    const w = 120;
    const h = Math.max(40, Math.round((srcCanvas.height / srcCanvas.width) * w));
    const tmp = makeCanvas(w, h);
    const ctx = tmp.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(srcCanvas, 0, 0, w, h);
    const data = ctx.getImageData(0, 0, w, h).data;

    let sumW = 0;
    let sumX = 0;
    let sumY = 0;
    const skinMask = new Float32Array(w * h);

    // Simple YCbCr skin-tone likelihood weighted toward center-upper area
    for (let y = 0; y < Math.floor(h * 0.8); y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const a = data[i + 3];
        if (a < 128) continue;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];

        const Y = 0.299 * r + 0.587 * g + 0.114 * b;
        const Cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
        const Cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

        if (Y > 55 && Cb >= 77 && Cb <= 128 && Cr >= 132 && Cr <= 176) {
          const cxDist = (x / w - 0.5) / 0.48;
          const cyDist = (y / h - 0.38) / 0.42;
          const spatial = Math.max(0, 1 - 0.55 * (cxDist * cxDist + cyDist * cyDist));
          const wt = spatial;
          skinMask[y * w + x] = wt;
          sumW += wt;
          sumX += x * wt;
          sumY += y * wt;
        }
      }
    }

    if (sumW < w * h * 0.025) {
      // Fallback: sensible portrait center-top defaults
      return cloneAnchors(DEFAULT_ANCHORS);
    }

    const fx = clamp(sumX / sumW / w, 0.25, 0.75);
    const fy = clamp(sumY / sumW / h, 0.22, 0.68);

    // Estimate face spread around centroid
    let varX = 0;
    let varY = 0;
    for (let y = 0; y < Math.floor(h * 0.8); y++) {
      for (let x = 0; x < w; x++) {
        const wt = skinMask[y * w + x];
        if (wt <= 0) continue;
        const dx = x / w - fx;
        const dy = y / h - fy;
        varX += dx * dx * wt;
        varY += dy * dy * wt;
      }
    }
    const sx = clamp(Math.sqrt(varX / sumW) * 1.1, 0.09, 0.22);
    const sy = clamp(Math.sqrt(varY / sumW) * 1.0, 0.10, 0.24);

    // Search dark luminance minima for eyes inside upper face region
    const findEye = (side) => {
      const xMin = Math.floor(clamp(fx + (side < 0 ? -sx * 1.15 : sx * 0.25), 0.08, 0.92) * w);
      const xMax = Math.floor(clamp(fx + (side < 0 ? -sx * 0.25 : sx * 1.15), 0.08, 0.92) * w);
      const yMin = Math.floor(clamp(fy - sy * 0.75, 0.08, 0.85) * h);
      const yMax = Math.floor(clamp(fy + sy * 0.08, 0.1, 0.88) * h);

      let bestScore = Infinity;
      let bestX = fx + side * sx * 0.68;
      let bestY = fy - sy * 0.18;

      for (let y = yMin; y <= yMax; y++) {
        for (let x = xMin; x <= xMax; x++) {
          let lumSum = 0;
          let cnt = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              const xx = clamp(x + dx, 0, w - 1);
              const yy = clamp(y + dy, 0, h - 1);
              const idx = (yy * w + xx) * 4;
              lumSum += 0.299 * data[idx] + 0.587 * data[idx + 1] + 0.114 * data[idx + 2];
              cnt++;
            }
          }
          const avgLum = lumSum / cnt;
          // Prefer slightly closer to ideal eye slot
          const tx = fx + side * sx * 0.66;
          const ty = fy - sy * 0.16;
          const distPenalty = (Math.hypot(x / w - tx, y / h - ty)) * 120;
          const score = avgLum + distPenalty;
          if (score < bestScore) {
            bestScore = score;
            bestX = x / w;
            bestY = y / h;
          }
        }
      }
      return { x: bestX, y: bestY };
    };

    const leftEye = findEye(-1);
    const rightEye = findEye(1);
    // Keep eyes reasonably balanced vertically
    const avgEyeY = (leftEye.y + rightEye.y) * 0.5;
    leftEye.y = leftEye.y * 0.4 + avgEyeY * 0.6;
    rightEye.y = rightEye.y * 0.4 + avgEyeY * 0.6;

    return {
      face: { x: fx, y: fy },
      leftEye,
      rightEye,
    };
  }

  /* ----------------------- Simple Border Flood Cutout ------------------------ */
  function applySimpleBgRemove(imgData, tolerance, feather) {
    const { width: w, height: h, data } = imgData;
    const total = w * h;

    // Sample border colors into average reference samples (top/left/right/bottom strips)
    const samples = [];
    const step = Math.max(1, Math.floor(Math.min(w, h) / 28));
    const pushSample = (x, y) => {
      const i = (y * w + x) * 4;
      if (data[i + 3] < 32) return;
      samples.push([data[i], data[i + 1], data[i + 2]]);
    };
    for (let x = 0; x < w; x += step) {
      pushSample(x, 1);
      pushSample(x, Math.max(0, h - 2));
    }
    for (let y = 0; y < h; y += step) {
      pushSample(1, y);
      pushSample(Math.max(0, w - 2), y);
    }
    if (!samples.length) return;

    // Quantize/cluster border colors simply so multi-tone sky/wall backdrops still match cleanly
    const tolSq = (tolerance * 2.15) ** 2;
    const localTolSq = (Math.max(16, tolerance * 0.85)) ** 2;

    const minDistToSamples = (r, g, b) => {
      let best = Infinity;
      for (let s = 0; s < samples.length; s++) {
        const sr = samples[s][0];
        const sg = samples[s][1];
        const sb = samples[s][2];
        const d = (r - sr) * (r - sr) + (g - sg) * (g - sg) + (b - sb) * (b - sb);
        if (d < best) best = d;
      }
      return best;
    };

    // BFS flood fill from all border pixels matching border color palette
    const visited = new Uint8Array(total);
    const removed = new Uint8Array(total);
    const queue = new Int32Array(total);
    let qHead = 0;
    let qTail = 0;

    const trySeed = (x, y) => {
      const idx = y * w + x;
      if (visited[idx]) return;
      const i = idx * 4;
      if (minDistToSamples(data[i], data[i + 1], data[i + 2]) <= tolSq) {
        visited[idx] = 1;
        removed[idx] = 1;
        queue[qTail++] = idx;
      }
    };

    for (let x = 0; x < w; x++) {
      trySeed(x, 0);
      trySeed(x, h - 1);
    }
    for (let y = 0; y < h; y++) {
      trySeed(0, y);
      trySeed(w - 1, y);
    }

    const dirs = [-1, 1, -w, w];
    while (qHead < qTail) {
      const curr = queue[qHead++];
      const cx = curr % w;
      const cy = (curr - cx) / w;
      const ci = curr * 4;
      const cr = data[ci], cg = data[ci + 1], cb = data[ci + 2];

      for (let d = 0; d < 4; d++) {
        const next = curr + dirs[d];
        if (d === 0 && cx === 0) continue;
        if (d === 1 && cx === w - 1) continue;
        if (d === 2 && cy === 0) continue;
        if (d === 3 && cy === h - 1) continue;
        if (visited[next]) continue;

        const ni = next * 4;
        const nr = data[ni], ng = data[ni + 1], nb = data[ni + 2];
        const dSample = minDistToSamples(nr, ng, nb);
        const dLocal = (nr - cr) * (nr - cr) + (ng - cg) * (ng - cg) + (nb - cb) * (nb - cb);

        if (dSample <= tolSq || (dSample <= tolSq * 1.65 && dLocal <= localTolSq)) {
          visited[next] = 1;
          removed[next] = 1;
          queue[qTail++] = next;
        }
      }
    }

    // Apply removal + gentle alpha feather along boundary
    if (feather <= 0) {
      for (let i = 0; i < total; i++) {
        if (removed[i]) data[i * 4 + 3] = 0;
      }
      return;
    }

    const fRadius = Math.max(1, Math.round(feather / 10));
    const softMap = new Float32Array(total);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (removed[idx]) {
          softMap[idx] = 0;
          continue;
        }
        let bgCount = 0;
        let totCount = 0;
        for (let dy = -fRadius; dy <= fRadius; dy++) {
          const yy = y + dy;
          if (yy < 0 || yy >= h) continue;
          for (let dx = -fRadius; dx <= fRadius; dx++) {
            const xx = x + dx;
            if (xx < 0 || xx >= w) continue;
            totCount++;
            if (removed[yy * w + xx]) bgCount++;
          }
        }
        softMap[idx] = bgCount > 0 ? clamp(1 - (bgCount / totCount) * 1.15, 0.15, 1) : 1;
      }
    }
    for (let i = 0; i < total; i++) {
      data[i * 4 + 3] = Math.round(data[i * 4 + 3] * softMap[i]);
    }
  }

  /* --------------------------- Chibi Geometric Warp -------------------------- */
  function warpChibi(srcData, params) {
    const { width: w, height: h, data: src } = srcData;
    const out = new ImageData(w, h);
    const dst = out.data;

    const minDim = Math.min(w, h);
    const fx = params.anchors.face.x * w;
    const fy = params.anchors.face.y * h;
    const fRad = (params.faceRadius / 100) * minDim * 1.38;

    const lex = params.anchors.leftEye.x * w;
    const ley = params.anchors.leftEye.y * h;
    const rex = params.anchors.rightEye.x * w;
    const rey = params.anchors.rightEye.y * h;
    const eRad = (params.eyeRadius / 100) * minDim * 1.15;

    const headAmt = (params.headBulge / 100) * 0.42;
    const eyeAmt = (params.eyeScale / 100) * 0.46;
    const squishAmt = (params.squish / 100) * 0.24;

    const sampleBilinear = (sx, sy, outIdx) => {
      if (sx < 0 || sx > w - 1 || sy < 0 || sy > h - 1) {
        sx = clamp(sx, 0, w - 1);
        sy = clamp(sy, 0, h - 1);
      }
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const x1 = Math.min(x0 + 1, w - 1);
      const y1 = Math.min(y0 + 1, h - 1);
      const tx = sx - x0;
      const ty = sy - y0;

      const i00 = (y0 * w + x0) * 4;
      const i10 = (y0 * w + x1) * 4;
      const i01 = (y1 * w + x0) * 4;
      const i11 = (y1 * w + x1) * 4;

      const w00 = (1 - tx) * (1 - ty);
      const w10 = tx * (1 - ty);
      const w01 = (1 - tx) * ty;
      const w11 = tx * ty;

      dst[outIdx]     = src[i00] * w00     + src[i10] * w10     + src[i01] * w01     + src[i11] * w11;
      dst[outIdx + 1] = src[i00 + 1] * w00 + src[i10 + 1] * w10 + src[i01 + 1] * w01 + src[i11 + 1] * w11;
      dst[outIdx + 2] = src[i00 + 2] * w00 + src[i10 + 2] * w10 + src[i01 + 2] * w01 + src[i11 + 2] * w11;
      dst[outIdx + 3] = src[i00 + 3] * w00 + src[i10 + 3] * w10 + src[i01 + 3] * w01 + src[i11 + 3] * w11;
    };

    const neckY = fy + fRad * 0.52;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        let sx = x;
        let sy = y;

        // 1) Subtle chibi proportion squish: head area slightly bigger, lower torso slightly compacted
        if (squishAmt > 0.001) {
          const ny = (y - neckY) / h;
          const headBoost = ny < 0 ? 1 - squishAmt * 0.55 * smoothstep(-0.55, 0, ny) : 1;
          const bodySquish = ny > 0 ? 1 + squishAmt * 1.15 * smoothstep(0, 0.45, ny) : 1;
          const scaleY = ny < 0 ? headBoost : bodySquish;
          sy = neckY + (y - neckY) * scaleY;

          // Slightly pull shoulders narrower for chibi silhouette
          if (ny > 0) {
            const narrow = 1 + squishAmt * 0.58 * smoothstep(0, 0.42, ny);
            sx = fx + (x - fx) * narrow;
          }
        }

        // 2) Big head / cute chubby cheek bulge
        if (headAmt > 0.001 && fRad > 1) {
          const dx = sx - fx;
          const dy = (sy - fy) * 1.06; // Slightly rounder cheeks
          const d = Math.hypot(dx, dy);
          if (d < fRad && d > 0.001) {
            const t = 1 - d / fRad;
            const k = 1 - headAmt * t * t;
            sx = fx + dx * k;
            sy = fy + (sy - fy) * (1 - headAmt * 0.78 * t * t);
          }
        }

        // 3) Big anime eyes magnification
        if (eyeAmt > 0.001 && eRad > 1) {
          // Left eye
          let dx = sx - lex;
          let dy = sy - ley;
          let d = Math.hypot(dx, dy);
          if (d < eRad && d > 0.001) {
            const t = 1 - d / eRad;
            const k = 1 - eyeAmt * t * t;
            sx = lex + dx * k;
            sy = ley + dy * k;
          }
          // Right eye
          dx = sx - rex;
          dy = sy - rey;
          d = Math.hypot(dx, dy);
          if (d < eRad && d > 0.001) {
            const t = 1 - d / eRad;
            const k = 1 - eyeAmt * t * t;
            sx = rex + dx * k;
            sy = rey + dy * k;
          }
        }

        sampleBilinear(sx, sy, (y * w + x) * 4);
      }
    }

    return out;
  }

  /* ------------------ Forward-Map Anchor for Overlays / SVG ------------------ */
  function mapAnchorForward(normPt, w, h, params) {
    // Approximate inverse via small Newton/fixed-point step matching warpChibi so blush/sparkles sit right on eyes!
    const minDim = Math.min(w, h);
    const fx = params.anchors.face.x * w;
    const fy = params.anchors.face.y * h;
    const fRad = (params.faceRadius / 100) * minDim * 1.38;
    const squishAmt = (params.squish / 100) * 0.24;
    const headAmt = (params.headBulge / 100) * 0.42;

    const tx = normPt.x * w;
    const ty = normPt.y * h;
    const neckY = fy + fRad * 0.52;

    // Iterative solve for display (x, y) whose inverse sample lands at (tx, ty)
    let ox = tx;
    let oy = ty;
    for (let iter = 0; iter < 5; iter++) {
      let sx = ox;
      let sy = oy;
      if (squishAmt > 0.001) {
        const ny = (oy - neckY) / h;
        const scaleY = ny < 0
          ? 1 - squishAmt * 0.55 * smoothstep(-0.55, 0, ny)
          : 1 + squishAmt * 1.15 * smoothstep(0, 0.45, ny);
        sy = neckY + (oy - neckY) * scaleY;
        if (ny > 0) {
          const narrow = 1 + squishAmt * 0.58 * smoothstep(0, 0.42, ny);
          sx = fx + (ox - fx) * narrow;
        }
      }
      if (headAmt > 0.001 && fRad > 1) {
        const dx = sx - fx;
        const dy = (sy - fy) * 1.06;
        const d = Math.hypot(dx, dy);
        if (d < fRad && d > 0.001) {
          const t = 1 - d / fRad;
          sx = fx + dx * (1 - headAmt * t * t);
          sy = fy + (sy - fy) * (1 - headAmt * 0.78 * t * t);
        }
      }
      ox += (tx - sx) * 0.75;
      oy += (ty - sy) * 0.75;
    }
    return { x: ox, y: oy };
  }

  /* -------------- Fast Edge-Preserving Bilateral-Style Smoothing ------------- */
  function smoothImage(srcData, strength, resScale) {
    if (strength <= 2) {
      return new ImageData(new Uint8ClampedArray(srcData.data), srcData.width, srcData.height);
    }
    const { width: w, height: h, data: src } = srcData;
    const passes = strength > 60 ? 2 : 1;
    const radius = Math.max(1, Math.min(4, Math.round((1.2 + (strength / 100) * 1.8) * resScale)));
    const sigmaRange = 18 + (strength / 100) * 44;
    const inv2SigmaRangeSq = 1 / (2 * sigmaRange * sigmaRange);

    let curr = new Uint8ClampedArray(src);
    let next = new Uint8ClampedArray(src.length);

    for (let p = 0; p < passes; p++) {
      // Horizontal separable bilateral pass
      for (let y = 0; y < h; y++) {
        const row = y * w;
        for (let x = 0; x < w; x++) {
          const cIdx = (row + x) * 4;
          const ca = curr[cIdx + 3];
          if (ca < 8) {
            next[cIdx] = curr[cIdx];
            next[cIdx + 1] = curr[cIdx + 1];
            next[cIdx + 2] = curr[cIdx + 2];
            next[cIdx + 3] = ca;
            continue;
          }
          const cr = curr[cIdx], cg = curr[cIdx + 1], cb = curr[cIdx + 2];
          let sr = 0, sg = 0, sb = 0, sw = 0;
          const xStart = Math.max(0, x - radius);
          const xEnd = Math.min(w - 1, x + radius);

          for (let xx = xStart; xx <= xEnd; xx++) {
            const ni = (row + xx) * 4;
            if (curr[ni + 3] < 8) continue;
            const dr = curr[ni] - cr;
            const dg = curr[ni + 1] - cg;
            const db = curr[ni + 2] - cb;
            const distSq = dr * dr + dg * dg + db * db;
            const wt = Math.exp(-distSq * inv2SigmaRangeSq);
            sr += curr[ni] * wt;
            sg += curr[ni + 1] * wt;
            sb += curr[ni + 2] * wt;
            sw += wt;
          }
          next[cIdx]     = sr / sw;
          next[cIdx + 1] = sg / sw;
          next[cIdx + 2] = sb / sw;
          next[cIdx + 3] = ca;
        }
      }

      // Vertical separable bilateral pass
      const tmp = curr;
      curr = next;
      next = tmp;

      for (let y = 0; y < h; y++) {
        const yStart = Math.max(0, y - radius);
        const yEnd = Math.min(h - 1, y + radius);
        for (let x = 0; x < w; x++) {
          const cIdx = (y * w + x) * 4;
          const ca = curr[cIdx + 3];
          if (ca < 8) {
            next[cIdx] = curr[cIdx];
            next[cIdx + 1] = curr[cIdx + 1];
            next[cIdx + 2] = curr[cIdx + 2];
            next[cIdx + 3] = ca;
            continue;
          }
          const cr = curr[cIdx], cg = curr[cIdx + 1], cb = curr[cIdx + 2];
          let sr = 0, sg = 0, sb = 0, sw = 0;

          for (let yy = yStart; yy <= yEnd; yy++) {
            const ni = (yy * w + x) * 4;
            if (curr[ni + 3] < 8) continue;
            const dr = curr[ni] - cr;
            const dg = curr[ni + 1] - cg;
            const db = curr[ni + 2] - cb;
            const distSq = dr * dr + dg * dg + db * db;
            const wt = Math.exp(-distSq * inv2SigmaRangeSq);
            sr += curr[ni] * wt;
            sg += curr[ni + 1] * wt;
            sb += curr[ni + 2] * wt;
            sw += wt;
          }
          next[cIdx]     = sr / sw;
          next[cIdx + 1] = sg / sw;
          next[cIdx + 2] = sb / sw;
          next[cIdx + 3] = ca;
        }
      }

      const swap = curr;
      curr = next;
      next = swap;
    }

    return new ImageData(curr, w, h);
  }

  /* ------------------ Color Stylize + Cel Quantize + Lineart ----------------- */
  function stylizePixels(smoothed, params) {
    const { width: w, height: h, data } = smoothed;
    const out = new ImageData(w, h);
    const dst = out.data;

    const celAmt = params.cel / 100;
    const levels = Math.max(4, Math.round(13 - celAmt * 7));
    const satMul = 1 + params.sat / 100;
    const brightAdd = params.bright * 1.1;
    const warmAdd = params.warm * 0.65;
    const lineStrength = (params.line / 100) * 0.96;
    const [inkR, inkG, inkB] = hexToRgb(params.inkColor);

    const isPastel = params.style === "pastel";
    const isSketch = params.style === "sketch";
    const isSoft = params.style === "soft";

    // Precompute smoothed luminance for clean anime Sobel edge extraction
    const lum = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const p = i * 4;
      lum[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
    }

    // Threshold tuned intuitively: slider 15 (very sensitive / lots of lines) -> 90 (only strong outlines)
    const edgeLow = 8 + params.lineThreshold * 0.72;
    const edgeHigh = edgeLow + 28;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        const p = idx * 4;
        const a = data[p + 3];
        if (a < 4) {
          dst[p + 3] = 0;
          continue;
        }

        let r = data[p];
        let g = data[p + 1];
        let b = data[p + 2];

        // Soft cel-shading quantization (smooth blend avoids harsh ugly banding)
        if (celAmt > 0.01) {
          const qr = Math.round((r / 255) * levels) * (255 / levels);
          const qg = Math.round((g / 255) * levels) * (255 / levels);
          const qb = Math.round((b / 255) * levels) * (255 / levels);
          const mix = celAmt * 0.68;
          r = r * (1 - mix) + qr * mix;
          g = g * (1 - mix) + qg * mix;
          b = b * (1 - mix) + qb * mix;
        }

        // Brightness + subtle warmth
        r += brightAdd + warmAdd;
        g += brightAdd + warmAdd * 0.35;
        b += brightAdd - warmAdd * 0.55;

        // Saturation boost
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        r = gray + (r - gray) * satMul;
        g = gray + (g - gray) * satMul;
        b = gray + (b - gray) * satMul;

        // Style character touches
        if (isPastel) {
          // Lift shadows gently toward creamy lavender-peach
          r = r * 0.86 + 255 * 0.14;
          g = g * 0.87 + 244 * 0.13;
          b = b * 0.85 + 248 * 0.15;
        } else if (isSoft) {
          r = r * 0.90 + 255 * 0.10;
          g = g * 0.90 + 242 * 0.10;
          b = b * 0.88 + 235 * 0.12;
        } else if (isSketch) {
          // Warm cream sketchbook paper blend + gentle pencil grain
          const grain = (((x * 13 + y * 29) & 15) - 7.5) * 0.8;
          r = r * 0.52 + 250 * 0.48 + grain;
          g = g * 0.50 + 244 * 0.50 + grain;
          b = b * 0.46 + 232 * 0.54 + grain;
        }

        // Sobel ink lineart
        let edgeAlpha = 0;
        if (lineStrength > 0.01 && x > 0 && y > 0 && x < w - 1 && y < h - 1) {
          const tl = lum[(y - 1) * w + (x - 1)];
          const tc = lum[(y - 1) * w + x];
          const tr = lum[(y - 1) * w + (x + 1)];
          const ml = lum[y * w + (x - 1)];
          const mr = lum[y * w + (x + 1)];
          const bl = lum[(y + 1) * w + (x - 1)];
          const bc = lum[(y + 1) * w + x];
          const br = lum[(y + 1) * w + (x + 1)];

          const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
          const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
          const mag = Math.hypot(gx, gy) * 0.5;
          edgeAlpha = smoothstep(edgeLow, edgeHigh, mag) * lineStrength;
        }

        r = r * (1 - edgeAlpha) + inkR * edgeAlpha;
        g = g * (1 - edgeAlpha) + inkG * edgeAlpha;
        b = b * (1 - edgeAlpha) + inkB * edgeAlpha;

        dst[p]     = clamp(r, 0, 255);
        dst[p + 1] = clamp(g, 0, 255);
        dst[p + 2] = clamp(b, 0, 255);
        dst[p + 3] = a;
      }
    }

    return out;
  }

  /* ------------------------------ Shape Paths -------------------------------- */
  function traceShapePath(ctx, shape, x, y, w, h) {
    const cx = x + w / 2;
    const cy = y + h / 2;
    const r = Math.min(w, h) / 2;

    ctx.beginPath();
    if (shape === "circle") {
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.closePath();
      return true;
    }
    if (shape === "rounded") {
      const rr = Math.min(w, h) * 0.22;
      ctx.roundRect(x, y, w, h, rr);
      ctx.closePath();
      return true;
    }
    if (shape === "heart") {
      const s = r * 1.02;
      const topY = cy - s * 0.22;
      ctx.moveTo(cx, cy + s * 0.90);
      ctx.bezierCurveTo(cx - s * 1.18, cy + s * 0.22, cx - s * 1.08, topY - s * 0.85, cx, topY - s * 0.18);
      ctx.bezierCurveTo(cx + s * 1.08, topY - s * 0.85, cx + s * 1.18, cy + s * 0.22, cx, cy + s * 0.90);
      ctx.closePath();
      return true;
    }
    if (shape === "cloud") {
      const lobes = 12;
      const outer = r * 0.99;
      const inner = r * 0.84;
      for (let i = 0; i < lobes * 2; i++) {
        const ang = (i * Math.PI) / lobes - Math.PI / 2;
        const nextAng = ((i + 1) * Math.PI) / lobes - Math.PI / 2;
        const midAng = (ang + nextAng) / 2;
        const x1 = cx + Math.cos(ang) * inner;
        const y1 = cy + Math.sin(ang) * inner;
        if (i === 0) ctx.moveTo(x1, y1);
        const xc = cx + Math.cos(midAng) * outer * 1.04;
        const yc = cy + Math.sin(midAng) * outer * 1.04;
        const x2 = cx + Math.cos(nextAng) * inner;
        const y2 = cy + Math.sin(nextAng) * inner;
        ctx.quadraticCurveTo(xc, yc, x2, y2);
      }
      ctx.closePath();
      return true;
    }
    if (shape === "star") {
      const spikes = 5;
      const outer = r * 1.02;
      const inner = r * 0.56;
      for (let i = 0; i < spikes * 2; i++) {
        const ang = (i * Math.PI) / spikes - Math.PI / 2;
        const rad = i % 2 === 0 ? outer : inner;
        const px = cx + Math.cos(ang) * rad;
        const py = cy + Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      return true;
    }
    return false;
  }

  /* ---------------------------- Cute Overlays -------------------------------- */
  function drawSparkle(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.5, size * 0.12);
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0);
    ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size);
    ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0);
    ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  function drawHeartIcon(ctx, x, y, size, color, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = color;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(1.5, size * 0.14);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.42);
    ctx.bezierCurveTo(-size * 0.72, -size * 0.05, -size * 0.56, -size * 0.72, 0, -size * 0.25);
    ctx.bezierCurveTo(size * 0.56, -size * 0.72, size * 0.72, -size * 0.05, 0, size * 0.42);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  function drawMusicNote(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = size * 0.18;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(0, size * 0.45);
    ctx.lineTo(0, -size * 0.55);
    ctx.lineTo(size * 0.65, -size * 0.72);
    ctx.lineTo(size * 0.65, size * 0.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-size * 0.15, size * 0.5, size * 0.22, size * 0.16, -0.35, 0, Math.PI * 2);
    ctx.ellipse(size * 0.5, size * 0.34, size * 0.22, size * 0.16, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCuteOverlays(ctx, artX, artY, artW, artH, params) {
    const minDim = Math.min(artW, artH);
    const face = mapAnchorForward(params.anchors.face, artW, artH, params);
    const leftEye = mapAnchorForward(params.anchors.leftEye, artW, artH, params);
    const rightEye = mapAnchorForward(params.anchors.rightEye, artW, artH, params);

    const fx = artX + face.x;
    const fy = artY + face.y;
    const lx = artX + leftEye.x;
    const ly = artY + leftEye.y;
    const rx = artX + rightEye.x;
    const ry = artY + rightEye.y;
    const eyeDist = Math.max(minDim * 0.08, Math.hypot(rx - lx, ry - ly));
    const headAngle = Math.atan2(ry - ly, rx - lx);

    // 1) Rosy Chibi Blush
    if (params.blush > 0) {
      const alpha = (params.blush / 100) * 0.68;
      const bw = eyeDist * 0.46;
      const bh = eyeDist * 0.25;
      const offY = eyeDist * 0.34;
      const cos = Math.cos(headAngle);
      const sin = Math.sin(headAngle);
      const cheeks = [
        [lx - cos * eyeDist * 0.14 - sin * offY, ly - sin * eyeDist * 0.14 + cos * offY],
        [rx + cos * eyeDist * 0.14 - sin * offY, ry + sin * eyeDist * 0.14 + cos * offY],
      ];

      for (const [cx, cy] of cheeks) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(headAngle);
        const grad = ctx.createRadialGradient(0, 0, bw * 0.08, 0, 0, bw);
        grad.addColorStop(0, `rgba(255, 112, 146, ${alpha})`);
        grad.addColorStop(1, "rgba(255, 112, 146, 0)");
        ctx.fillStyle = grad;
        ctx.scale(1, bh / bw);
        ctx.beginPath();
        ctx.arc(0, 0, bw, 0, Math.PI * 2);
        ctx.fill();

        // Tiny anime blush hash strokes
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha * 0.65})`;
        ctx.lineWidth = Math.max(1.4, minDim * 0.0055);
        ctx.lineCap = "round";
        for (const hx of [-bw * 0.32, 0, bw * 0.32]) {
          ctx.beginPath();
          ctx.moveTo(hx - bw * 0.08, bh * 0.48);
          ctx.lineTo(hx + bw * 0.12, -bh * 0.36);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 2) Sparkly Anime Eye Catchlights
    if (params.eyeSparkle) {
      for (const [ex, ey] of [[lx, ly], [rx, ry]]) {
        const sr = eyeDist * 0.088;
        ctx.save();
        ctx.fillStyle = "rgba(255,255,255,0.92)";
        ctx.beginPath();
        ctx.arc(ex - sr * 1.15, ey - sr * 1.0, sr, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(ex + sr * 1.1, ey + sr * 1.05, sr * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 3) Headwear (auto-placed above face)
    if (params.headwear !== "none") {
      ctx.save();
      ctx.translate(fx, fy - eyeDist * 1.15);
      ctx.rotate(headAngle);
      const s = eyeDist * 0.62;
      const strokeW = Math.max(2.5, s * 0.09);
      ctx.strokeStyle = params.inkColor;
      ctx.lineJoin = "round";

      if (params.headwear === "cat") {
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * s * 1.15, 0);
          ctx.rotate(side * 0.24);
          ctx.fillStyle = "#fff8f4";
          ctx.lineWidth = strokeW;
          ctx.beginPath();
          ctx.moveTo(-s * 0.62, s * 0.42);
          ctx.quadraticCurveTo(-s * 0.18, -s * 0.95, 0, -s * 0.92);
          ctx.quadraticCurveTo(s * 0.2, -s * 0.95, s * 0.62, s * 0.42);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffa8bd";
          ctx.beginPath();
          ctx.moveTo(-s * 0.34, s * 0.24);
          ctx.quadraticCurveTo(0, -s * 0.58, 0, -s * 0.56);
          ctx.quadraticCurveTo(0, -s * 0.58, s * 0.34, s * 0.24);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      } else if (params.headwear === "bunny") {
        for (const side of [-1, 1]) {
          ctx.save();
          ctx.translate(side * s * 0.72, -s * 0.05);
          ctx.rotate(side * 0.14);
          ctx.fillStyle = "#fff9f5";
          ctx.lineWidth = strokeW;
          ctx.beginPath();
          ctx.ellipse(0, -s * 0.85, s * 0.42, s * 1.15, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = "#ffb3c6";
          ctx.beginPath();
          ctx.ellipse(0, -s * 0.82, s * 0.22, s * 0.78, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else if (params.headwear === "ribbon") {
        ctx.translate(s * 0.85, -s * 0.1);
        ctx.rotate(0.28);
        ctx.fillStyle = "#ff6b85";
        ctx.lineWidth = strokeW * 0.85;
        // Left & right loops
        for (const side of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(side * s * 0.85, -s * 0.78, side * s * 1.05, s * 0.58, 0, 0.04 * s);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#ffe0e6";
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (params.headwear === "crown") {
        ctx.translate(0, -s * 0.15);
        ctx.fillStyle = "#ffd166";
        ctx.lineWidth = strokeW * 0.85;
        ctx.beginPath();
        ctx.moveTo(-s * 0.78, s * 0.35);
        ctx.lineTo(-s * 0.92, -s * 0.48);
        ctx.lineTo(-s * 0.34, -s * 0.05);
        ctx.lineTo(0, -s * 0.75);
        ctx.lineTo(s * 0.34, -s * 0.05);
        ctx.lineTo(s * 0.92, -s * 0.48);
        ctx.lineTo(s * 0.78, s * 0.35);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Gems
        ctx.fillStyle = "#ff6b85";
        ctx.beginPath();
        ctx.arc(0, s * 0.08, s * 0.11, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // 4) Anime Sweat Drop
    if (params.sweat) {
      const sx = rx + eyeDist * 0.72;
      const sy = ry - eyeDist * 0.56;
      const ss = eyeDist * 0.32;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.fillStyle = "#91d8ff";
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = Math.max(2, ss * 0.14);
      ctx.beginPath();
      ctx.moveTo(0, -ss);
      ctx.quadraticCurveTo(ss * 0.78, ss * 0.25, 0, ss * 0.65);
      ctx.quadraticCurveTo(-ss * 0.78, ss * 0.25, 0, -ss);
      ctx.closePath();
      ctx.stroke();
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.ellipse(-ss * 0.16, ss * 0.05, ss * 0.1, ss * 0.22, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5) Floating Sparkles / Hearts / Music Notes
    if (params.sparkles) {
      drawSparkle(ctx, fx - eyeDist * 1.48, fy - eyeDist * 0.92, minDim * 0.052, "#ffd166");
      drawSparkle(ctx, fx + eyeDist * 1.56, fy - eyeDist * 0.52, minDim * 0.04, "#ff99b8");
      drawSparkle(ctx, fx - eyeDist * 1.25, fy + eyeDist * 0.68, minDim * 0.032, "#74c0fc");
    }
    if (params.hearts) {
      drawHeartIcon(ctx, fx + eyeDist * 1.38, fy - eyeDist * 1.05, minDim * 0.068, "#ff6b85", 0.22);
      drawHeartIcon(ctx, fx - eyeDist * 1.52, fy - eyeDist * 0.22, minDim * 0.048, "#ffa8bd", -0.25);
    }
    if (params.notes) {
      drawMusicNote(ctx, fx + eyeDist * 1.58, fy - eyeDist * 0.96, minDim * 0.062, "#ff87ab");
    }
  }

  /* ----------------------- White Die-Cut Sticker Border ---------------------- */
  function createDieCutSilhouette(srcCanvas, borderPx) {
    const out = makeCanvas(srcCanvas.width, srcCanvas.height);
    const ctx = out.getContext("2d");

    // Tint source white
    const mask = makeCanvas(srcCanvas.width, srcCanvas.height);
    const mctx = mask.getContext("2d");
    mctx.drawImage(srcCanvas, 0, 0);
    mctx.globalCompositeOperation = "source-in";
    mctx.fillStyle = "#ffffff";
    mctx.fillRect(0, 0, mask.width, mask.height);

    // Multi-ring radial stamping creates a silky smooth die-cut border with zero gaps
    const rings = Math.max(1, Math.min(4, Math.ceil(borderPx / 6)));
    for (let ring = 1; ring <= rings; ring++) {
      const r = (borderPx * ring) / rings;
      const steps = Math.max(12, Math.round(ring * 12));
      for (let i = 0; i < steps; i++) {
        const ang = (i * Math.PI * 2) / steps;
        ctx.drawImage(mask, Math.cos(ang) * r, Math.sin(ang) * r);
      }
    }
    ctx.drawImage(mask, 0, 0);
    return out;
  }

  /* --------------------------- Main Render Pipeline -------------------------- */
  function renderChibiPipeline(srcCanvas, targetCanvas, params, isExport) {
    const sw = srcCanvas.width;
    const sh = srcCanvas.height;
    const resScale = Math.max(1, Math.max(sw, sh) / PREVIEW_MAX_DIM);

    // 1) Read source pixels (+ optional border flood-fill cutout)
    const srcWork = makeCanvas(sw, sh);
    const sctx = srcWork.getContext("2d", { willReadFrequently: true });
    sctx.drawImage(srcCanvas, 0, 0);
    let imgData = sctx.getImageData(0, 0, sw, sh);

    if (params.bgRemove) {
      applySimpleBgRemove(imgData, params.bgTolerance, params.bgFeather);
    }

    // 2) Chibi geometric warp (big head, big eyes, compact proportion)
    imgData = warpChibi(imgData, params);

    // 3) Smooth + Stylize (or Pixel Art chibi)
    let artCanvas;
    if (params.style === "pixel") {
      const smoothed = smoothImage(imgData, Math.max(30, params.smooth * 0.8), resScale);
      const stylized = stylizePixels(smoothed, params);
      const tmp = makeCanvas(sw, sh);
      tmp.getContext("2d").putImageData(stylized, 0, 0);

      const gridW = params.pixelGrid;
      const gridH = Math.max(16, Math.round((sh / sw) * gridW));
      const small = makeCanvas(gridW, gridH);
      const smCtx = small.getContext("2d");
      smCtx.imageSmoothingEnabled = true;
      smCtx.drawImage(tmp, 0, 0, gridW, gridH);

      artCanvas = makeCanvas(sw, sh);
      const actx = artCanvas.getContext("2d");
      actx.imageSmoothingEnabled = false;
      actx.drawImage(small, 0, 0, sw, sh);
    } else {
      const smoothed = smoothImage(imgData, params.smooth, resScale);
      const stylized = stylizePixels(smoothed, params);
      artCanvas = makeCanvas(sw, sh);
      artCanvas.getContext("2d").putImageData(stylized, 0, 0);
    }

    // 4) Layout padding for white sticker border, drop shadow, headwear & caption
    const borderPx = (params.border / 460) * Math.max(sw, sh);
    const shadowBlur = (params.shadow / 100) * Math.max(sw, sh) * 0.045;
    const shadowOffsetY = shadowBlur * 0.36;
    const captionExtra = params.caption.trim() ? Math.round(Math.max(sw, sh) * 0.085) : 0;
    const pad = Math.ceil(borderPx + shadowBlur * 1.45 + 8 * resScale);
    const topExtra = params.headwear !== "none" ? Math.round(Math.max(sw, sh) * 0.06) : 0;

    const outW = sw + pad * 2;
    const outH = sh + pad * 2 + topExtra + captionExtra;
    targetCanvas.width = outW;
    targetCanvas.height = outH;

    const ctx = targetCanvas.getContext("2d");
    ctx.clearRect(0, 0, outW, outH);

    // Optional solid background (prevents transparent PNG from turning white in LINE chat bubbles)
    if (params.bgColor && params.bgColor !== "transparent") {
      ctx.fillStyle = params.bgColor;
      ctx.fillRect(0, 0, outW, outH);
    }

    const artX = pad;
    const artY = pad + topExtra;
    const hasVectorShape = params.shape !== "none";

    // Draw shaped sticker or die-cut transparent sticker
    if (hasVectorShape) {
      // Mask artwork to shape
      const masked = makeCanvas(sw, sh);
      const mctx = masked.getContext("2d");
      traceShapePath(mctx, params.shape, 0, 0, sw, sh);
      mctx.clip();
      mctx.drawImage(artCanvas, 0, 0);

      // White border + drop shadow behind shaped sticker
      if (borderPx > 0 || shadowBlur > 0) {
        ctx.save();
        if (shadowBlur > 0) {
          ctx.shadowColor = "rgba(58, 41, 40, 0.24)";
          ctx.shadowBlur = shadowBlur;
          ctx.shadowOffsetY = shadowOffsetY;
        }
        traceShapePath(ctx, params.shape, artX, artY, sw, sh);
        if (borderPx > 0) {
          ctx.lineJoin = "round";
          ctx.lineWidth = borderPx * 2;
          ctx.strokeStyle = "#ffffff";
          ctx.stroke();
        }
        ctx.fillStyle = "#ffffff";
        if (params.bgRemove) {
          // Keep inner transparency if user enabled bg removal
          ctx.restore();
          if (borderPx > 0) {
            ctx.save();
            ctx.lineJoin = "round";
            ctx.lineWidth = borderPx * 2;
            ctx.strokeStyle = "#ffffff";
            traceShapePath(ctx, params.shape, artX, artY, sw, sh);
            ctx.stroke();
            ctx.restore();
          }
        } else {
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.drawImage(masked, artX, artY);
    } else {
      // Free-form / original border with die-cut white border
      if (borderPx > 0) {
        const paddedArt = makeCanvas(outW, outH);
        paddedArt.getContext("2d").drawImage(artCanvas, artX, artY);
        const dieCut = createDieCutSilhouette(paddedArt, borderPx);
        ctx.save();
        if (shadowBlur > 0) {
          ctx.shadowColor = "rgba(58, 41, 40, 0.24)";
          ctx.shadowBlur = shadowBlur;
          ctx.shadowOffsetY = shadowOffsetY;
        }
        ctx.drawImage(dieCut, 0, 0);
        ctx.restore();
      } else if (shadowBlur > 0) {
        ctx.save();
        ctx.shadowColor = "rgba(58, 41, 40, 0.24)";
        ctx.shadowBlur = shadowBlur;
        ctx.shadowOffsetY = shadowOffsetY;
        ctx.drawImage(artCanvas, artX, artY);
        ctx.restore();
      }
      ctx.drawImage(artCanvas, artX, artY);
    }

    // 5) Cute overlays (blush, sparkle eyes, headwear, floating anime symbols)
    drawCuteOverlays(ctx, artX, artY, sw, sh, params);

    // 6) Optional cute sticker caption (auto bottom or user-dragged position)
    const text = params.caption.trim();
    let captionBox = null;
    if (text) {
      const fontSize = Math.round(Math.max(sw, sh) * 0.088 * ((params.captionSize || 100) / 100));
      const defaultTx = outW / 2;
      const defaultTy = artY + sh + borderPx * 0.45 + fontSize * 0.72;
      const tx = params.captionPos ? params.captionPos.x * outW : defaultTx;
      const ty = params.captionPos ? params.captionPos.y * outH : defaultTy;
      const rotRad = ((params.captionRotate || 0) * Math.PI) / 180;

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rotRad);
      ctx.font = `900 ${fontSize}px "Microsoft JhengHei", "PingFang TC", "Noto Sans TC", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.lineJoin = "round";
      const measuredW = ctx.measureText(text).width;

      if (shadowBlur > 0) {
        ctx.shadowColor = "rgba(58, 41, 40, 0.22)";
        ctx.shadowBlur = shadowBlur * 0.55;
        ctx.shadowOffsetY = shadowOffsetY * 0.5;
      }
      ctx.lineWidth = Math.max(6, fontSize * 0.28);
      ctx.strokeStyle = "#ffffff";
      ctx.strokeText(text, 0, 0);
      ctx.shadowColor = "transparent";
      ctx.lineWidth = Math.max(2, fontSize * 0.08);
      ctx.strokeStyle = params.inkColor;
      ctx.strokeText(text, 0, 0);
      ctx.fillStyle = params.captionColor;
      ctx.fillText(text, 0, 0);
      ctx.restore();

      captionBox = {
        x: tx,
        y: ty,
        w: measuredW + fontSize * 0.42,
        h: fontSize * 1.28,
        rot: params.captionRotate || 0,
      };
    }

    if (!isExport) {
      lastRenderGeometry = { artX, artY, artW: sw, artH: sh, outW, outH, captionBox };
    }
  }

  /* --------------------------- Render Scheduling ----------------------------- */
  function scheduleRender() {
    if (!previewSourceCanvas) return;
    if (renderRAF) cancelAnimationFrame(renderRAF);
    renderRAF = requestAnimationFrame(() => {
      renderRAF = 0;
      renderChibiPipeline(previewSourceCanvas, el.previewCanvas, state, false);
      renderGuides();
    });
  }

  /* ------------------------ Interactive SVG Guides --------------------------- */
  function renderGuides() {
    const svg = el.guideOverlay;
    const hasCaption = Boolean(lastRenderGeometry && lastRenderGeometry.captionBox);
    if (!previewSourceCanvas || !lastRenderGeometry || isComparing || (!state.showGuides && !hasCaption)) {
      svg.classList.remove("visible");
      svg.innerHTML = "";
      return;
    }

    const { artX, artY, artW, artH, outW, outH, captionBox } = lastRenderGeometry;
    svg.setAttribute("viewBox", `0 0 ${outW} ${outH}`);
    svg.classList.add("visible");

    const minDim = Math.min(artW, artH);
    let markup = "";

    if (state.showGuides) {
      const fx = artX + state.anchors.face.x * artW;
      const fy = artY + state.anchors.face.y * artH;
      const fRad = (state.faceRadius / 100) * minDim * 1.15;

      const lx = artX + state.anchors.leftEye.x * artW;
      const ly = artY + state.anchors.leftEye.y * artH;
      const rx = artX + state.anchors.rightEye.x * artW;
      const ry = artY + state.anchors.rightEye.y * artH;

      const rHandle = Math.max(8, minDim * 0.025);
      const rEye = Math.max(6.5, minDim * 0.02);

      markup += `
        <ellipse class="guide-ring" cx="${fx}" cy="${fy}" rx="${fRad}" ry="${fRad * 1.05}" />
        <line class="guide-line" x1="${lx}" y1="${ly}" x2="${rx}" y2="${ry}" />
        <g class="guide-handle" data-handle="face">
          <circle class="guide-handle-face" cx="${fx}" cy="${fy}" r="${rHandle}" />
          <text class="guide-label" x="${fx}" y="${fy - rHandle - 5}">臉</text>
        </g>
        <g class="guide-handle" data-handle="leftEye">
          <circle class="guide-handle-eye" cx="${lx}" cy="${ly}" r="${rEye}" />
          <text class="guide-label" x="${lx}" y="${ly - rEye - 4}">左眼</text>
        </g>
        <g class="guide-handle" data-handle="rightEye">
          <circle class="guide-handle-eye" cx="${rx}" cy="${ry}" r="${rEye}" />
          <text class="guide-label" x="${rx}" y="${ry - rEye - 4}">右眼</text>
        </g>
      `;
    }

    if (captionBox) {
      const rx = -captionBox.w / 2;
      const ry = -captionBox.h / 2;
      const subtleClass = state.showGuides ? "" : " subtle";
      const labelMarkup = state.showGuides
        ? `<circle class="guide-handle-caption" cx="${rx}" cy="${ry}" r="${Math.max(5.5, minDim * 0.015)}" />
           <text class="guide-label" x="0" y="${ry - 6}">拖曳文字</text>`
        : "";
      markup += `
        <g class="guide-handle" data-handle="caption" transform="translate(${captionBox.x}, ${captionBox.y}) rotate(${captionBox.rot})">
          <rect class="guide-caption-box${subtleClass}" x="${rx}" y="${ry}" width="${captionBox.w}" height="${captionBox.h}" rx="10" />
          ${labelMarkup}
        </g>
      `;
    }

    svg.innerHTML = markup;
  }

  function pointerToOutputNormalized(ev) {
    if (!lastRenderGeometry) return null;
    const rect = el.guideOverlay.getBoundingClientRect();
    return {
      x: clamp((ev.clientX - rect.left) / rect.width, 0.02, 0.98),
      y: clamp((ev.clientY - rect.top) / rect.height, 0.02, 0.98),
    };
  }

  function pointerToNormalized(ev) {
    if (!lastRenderGeometry) return null;
    const rect = el.guideOverlay.getBoundingClientRect();
    const { artX, artY, artW, artH, outW, outH } = lastRenderGeometry;
    const vx = ((ev.clientX - rect.left) / rect.width) * outW;
    const vy = ((ev.clientY - rect.top) / rect.height) * outH;
    return {
      x: clamp((vx - artX) / artW, 0.04, 0.96),
      y: clamp((vy - artY) / artH, 0.04, 0.96),
    };
  }

  el.guideOverlay.addEventListener("pointerdown", (ev) => {
    const g = ev.target.closest("[data-handle]");
    if (!g) return;
    ev.preventDefault();
    draggingHandle = g.getAttribute("data-handle");
    if (draggingHandle === "caption" && lastRenderGeometry && lastRenderGeometry.captionBox) {
      const ptr = pointerToOutputNormalized(ev);
      const { captionBox, outW, outH } = lastRenderGeometry;
      captionDragOffset = {
        x: captionBox.x / outW - ptr.x,
        y: captionBox.y / outH - ptr.y,
      };
    }
    el.guideOverlay.setPointerCapture(ev.pointerId);
  });

  el.guideOverlay.addEventListener("pointermove", (ev) => {
    if (!draggingHandle) return;

    if (draggingHandle === "caption") {
      const ptr = pointerToOutputNormalized(ev);
      if (!ptr) return;
      state.captionPos = {
        x: clamp(ptr.x + captionDragOffset.x, 0.06, 0.94),
        y: clamp(ptr.y + captionDragOffset.y, 0.06, 0.94),
      };
      scheduleRender();
      return;
    }

    const pt = pointerToNormalized(ev);
    if (!pt) return;

    if (draggingHandle === "face") {
      const dx = pt.x - state.anchors.face.x;
      const dy = pt.y - state.anchors.face.y;
      state.anchors.face = pt;
      state.anchors.leftEye.x = clamp(state.anchors.leftEye.x + dx, 0.04, 0.96);
      state.anchors.leftEye.y = clamp(state.anchors.leftEye.y + dy, 0.04, 0.96);
      state.anchors.rightEye.x = clamp(state.anchors.rightEye.x + dx, 0.04, 0.96);
      state.anchors.rightEye.y = clamp(state.anchors.rightEye.y + dy, 0.04, 0.96);
    } else {
      state.anchors[draggingHandle] = pt;
    }
    scheduleRender();
  });

  const endDrag = () => { draggingHandle = null; };
  el.guideOverlay.addEventListener("pointerup", endDrag);
  el.guideOverlay.addEventListener("pointercancel", endDrag);

  /* -------------------------- Load Photo & Export ---------------------------- */
  function loadSourceImage(img, label) {
    originalImage = img;
    const pDim = fitWithin(img.width, img.height, PREVIEW_MAX_DIM);
    previewSourceCanvas = makeCanvas(pDim.width, pDim.height);
    previewSourceCanvas.getContext("2d").drawImage(img, 0, 0, pDim.width, pDim.height);

    // Prepare original canvas for hold-to-compare
    el.originalCanvas.width = pDim.width;
    el.originalCanvas.height = pDim.height;
    el.originalCanvas.getContext("2d").drawImage(img, 0, 0, pDim.width, pDim.height);

    // Auto-detect face/eye guides (zero AI, pure YCbCr + luminance heuristic)
    state.anchors = detectFaceAnchors(previewSourceCanvas);

    // Toggle UI active state
    el.emptyState.hidden = true;
    el.canvasStack.hidden = false;
    el.dropZone.classList.add("has-image");
    el.shareLineBtn.disabled = false;
    el.downloadBtn.disabled = false;
    el.resetBtn.disabled = false;
    el.toggleGuidesBtn.disabled = false;
    el.autoDetectBtn.disabled = false;
    el.autoDetectBtn2.disabled = false;
    el.resetPointsBtn.disabled = false;
    el.compareBtn.disabled = false;
    el.sizeIndicator.textContent = `${label} · ${img.width} × ${img.height}`;

    scheduleRender();
    showToast("已自動定位臉部！可拖曳畫布上的黃點與粉點微調");
  }

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("請選擇圖片檔案（JPG / PNG / WebP）");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => loadSourceImage(img, file.name.slice(0, 18));
      img.onerror = () => showToast("讀取圖片失敗，請換一張相片試試");
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function makeExportFilename() {
    const now = new Date();
    const stamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
      "-",
      String(now.getHours()).padStart(2, "0"),
      String(now.getMinutes()).padStart(2, "0"),
      String(now.getSeconds()).padStart(2, "0"),
    ].join("");
    return `chibi-${state.preset}-${stamp}.png`;
  }

  function buildExportBlob(onDone, onError) {
    if (!originalImage) {
      if (onError) onError(new Error("尚未載入相片"));
      return;
    }
    setTimeout(() => {
      try {
        const maxDim = Number(el.exportScale.value) || 1024;
        const dim = fitWithin(originalImage.width, originalImage.height, maxDim);
        const hiSrc = makeCanvas(dim.width, dim.height);
        hiSrc.getContext("2d").drawImage(originalImage, 0, 0, dim.width, dim.height);

        const hiOut = makeCanvas(dim.width, dim.height);
        renderChibiPipeline(hiSrc, hiOut, state, true);

        const filename = makeExportFilename();
        hiOut.toBlob((blob) => {
          if (!blob) {
            if (onError) onError(new Error("產生 PNG 失敗"));
            return;
          }
          onDone({ blob, filename, width: hiOut.width, height: hiOut.height });
        }, "image/png");
      } catch (err) {
        console.error(err);
        if (onError) onError(err);
      }
    }, 30);
  }

  function triggerBlobDownload(blob, filename, width, height) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`已下載 ${filename}（${width} × ${height} PNG）`, 3200);
  }

  function downloadPNG() {
    if (!originalImage) return;
    el.downloadBtn.disabled = true;
    showToast("正在產生高畫質透明 PNG…", 1800);

    buildExportBlob(
      ({ blob, filename, width, height }) => {
        el.downloadBtn.disabled = false;
        triggerBlobDownload(blob, filename, width, height);
      },
      () => {
        el.downloadBtn.disabled = false;
        showToast("匯出過程發生錯誤，請重新試試");
      }
    );
  }

  function clearPreparedExport() {
    if (preparedExport && preparedExport.url) {
      URL.revokeObjectURL(preparedExport.url);
    }
    preparedExport = null;
  }

  function closeLineModal() {
    el.lineModal.hidden = true;
    el.linePreviewImg.removeAttribute("src");
    clearPreparedExport();
  }

  function refreshLineModalPreview() {
    if (el.lineModal.hidden || !originalImage) return;
    clearPreparedExport();
    el.linePreviewImg.hidden = true;
    el.linePreviewLoading.textContent = "正在產生高畫質 PNG…";
    el.linePreviewLoading.hidden = false;
    el.lineModalMeta.textContent = "準備中…";
    el.lineWebShareBtn.disabled = true;
    el.lineCopyBtn.disabled = true;
    el.lineDownloadBtn.disabled = true;

    buildExportBlob(
      ({ blob, filename, width, height }) => {
        if (el.lineModal.hidden) return;
        const url = URL.createObjectURL(blob);
        preparedExport = { blob, filename, width, height, url };

        el.linePreviewImg.src = url;
        el.linePreviewImg.hidden = false;
        el.linePreviewLoading.hidden = true;
        const kb = Math.max(1, Math.round(blob.size / 1024));
        const bgLabel = state.bgColor === "transparent" ? "透明 PNG" : `底色 ${state.bgColor.toUpperCase()} PNG`;
        el.lineModalMeta.textContent = `${width} × ${height} px · ${bgLabel} · 約 ${kb} KB`;

        el.lineWebShareBtn.disabled = false;
        el.lineCopyBtn.disabled = false;
        el.lineDownloadBtn.disabled = false;
      },
      () => {
        if (el.lineModal.hidden) return;
        el.linePreviewLoading.textContent = "圖片產生失敗，請關閉後再試一次";
      }
    );
  }

  function openLineModal() {
    if (!originalImage) return;
    el.lineModal.hidden = false;
    refreshLineModalPreview();
  }

  async function shareViaWebShare() {
    if (!preparedExport) return;
    const { blob, filename } = preparedExport;

    if (typeof navigator.share !== "function" || typeof File !== "function") {
      showToast("目前瀏覽器不支援直接分享圖片檔，請改用「複製圖片」或「下載 PNG」", 3600);
      return;
    }

    const file = new File([blob], filename, { type: "image/png" });
    if (typeof navigator.canShare === "function" && !navigator.canShare({ files: [file] })) {
      showToast("此裝置或 file:// 模式不支援直接分享 PNG，請改用「複製圖片」或「下載 PNG」", 3800);
      return;
    }

    try {
      await navigator.share({
        files: [file],
        title: "Q版萌圖",
      });
      showToast("已開啟系統分享！");
    } catch (err) {
      if (err && err.name === "AbortError") return;
      showToast("系統分享無法使用，請改用「複製圖片」或「下載 PNG」", 3600);
    }
  }

  async function copyImageForLine() {
    if (!preparedExport) return;
    const { blob } = preparedExport;

    if (!navigator.clipboard || typeof navigator.clipboard.write !== "function" || typeof ClipboardItem !== "function") {
      showToast("此環境不支援自動複製圖片，請改用「下載 PNG」後拖進 LINE", 3800);
      return;
    }

    try {
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast("已複製 PNG 圖片！請切到 LINE 按 Ctrl+V 貼上", 3800);
    } catch (err) {
      showToast("瀏覽器限制剪貼簿存取（file:// 常見），請改用「下載 PNG」後拖進 LINE", 4000);
    }
  }

  /* ------------------------------ UI Binding --------------------------------- */
  const sliderBindings = [
    ["ctrlSmooth", "valSmooth", "smooth"],
    ["ctrlCel", "valCel", "cel"],
    ["ctrlLine", "valLine", "line"],
    ["ctrlLineThreshold", "valLineThreshold", "lineThreshold"],
    ["ctrlSat", "valSat", "sat"],
    ["ctrlBright", "valBright", "bright"],
    ["ctrlWarm", "valWarm", "warm"],
    ["ctrlPixelGrid", "valPixelGrid", "pixelGrid"],
    ["ctrlHeadBulge", "valHeadBulge", "headBulge"],
    ["ctrlFaceRadius", "valFaceRadius", "faceRadius"],
    ["ctrlEyeScale", "valEyeScale", "eyeScale"],
    ["ctrlEyeRadius", "valEyeRadius", "eyeRadius"],
    ["ctrlSquish", "valSquish", "squish"],
    ["ctrlBorder", "valBorder", "border"],
    ["ctrlShadow", "valShadow", "shadow"],
    ["ctrlBgTolerance", "valBgTolerance", "bgTolerance"],
    ["ctrlBgFeather", "valBgFeather", "bgFeather"],
    ["ctrlBlush", "valBlush", "blush"],
  ];

  function syncControlsFromState() {
    for (const [inputId, outId, key] of sliderBindings) {
      const inp = $(inputId);
      const out = $(outId);
      inp.value = state[key];
      out.textContent = state[key];
    }

    $("ctrlInkColor").value = state.inkColor;
    $("ctrlCaptionColor").value = state.captionColor;
    $("ctrlCaption").value = state.caption;
    $("ctrlCaptionSize").value = state.captionSize;
    $("valCaptionSize").textContent = `${state.captionSize}%`;
    $("ctrlCaptionRotate").value = state.captionRotate;
    $("valCaptionRotate").textContent = `${state.captionRotate}°`;
    $("ctrlBgRemove").checked = state.bgRemove;
    $("ctrlEyeSparkle").checked = state.eyeSparkle;
    $("ctrlSparkles").checked = state.sparkles;
    $("ctrlHearts").checked = state.hearts;
    $("ctrlNotes").checked = state.notes;
    $("ctrlSweat").checked = state.sweat;

    el.pixelSizeRow.hidden = state.style !== "pixel";
    el.toggleGuidesBtn.classList.toggle("active", state.showGuides);

    document.querySelectorAll("#presetGrid .preset-card").forEach((b) => {
      b.classList.toggle("active", b.dataset.preset === state.preset);
    });
    document.querySelectorAll("#shapeGrid .shape-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.shape === state.shape);
    });
    document.querySelectorAll("#headwearGrid .chip-option").forEach((b) => {
      b.classList.toggle("active", b.dataset.headwear === state.headwear);
    });
    document.querySelectorAll("#inkColorPills .color-dot").forEach((b) => {
      b.classList.toggle("active", b.dataset.color.toLowerCase() === state.inkColor.toLowerCase());
    });
    document.querySelectorAll("#captionColorPills .color-dot").forEach((b) => {
      b.classList.toggle("active", b.dataset.color.toLowerCase() === state.captionColor.toLowerCase());
    });
    const normBg = (state.bgColor || "transparent").toLowerCase();
    document.querySelectorAll("#bgColorPills .bg-swatch, #lineBgColorPills .bg-swatch").forEach((b) => {
      b.classList.toggle("active", b.dataset.bg.toLowerCase() === normBg);
    });
    if (normBg !== "transparent") {
      $("ctrlBgColor").value = state.bgColor;
      $("lineBgColorInput").value = state.bgColor;
    }
  }

  for (const [inputId, outId, key] of sliderBindings) {
    $(inputId).addEventListener("input", (e) => {
      const v = Number(e.target.value);
      state[key] = v;
      $(outId).textContent = v;
      scheduleRender();
    });
  }

  // Checkboxes
  const checkBindings = [
    ["ctrlBgRemove", "bgRemove"],
    ["ctrlEyeSparkle", "eyeSparkle"],
    ["ctrlSparkles", "sparkles"],
    ["ctrlHearts", "hearts"],
    ["ctrlNotes", "notes"],
    ["ctrlSweat", "sweat"],
  ];
  for (const [id, key] of checkBindings) {
    $(id).addEventListener("change", (e) => {
      state[key] = e.target.checked;
      scheduleRender();
    });
  }

  // Caption text, size, rotation & position presets
  $("ctrlCaption").addEventListener("input", (e) => {
    state.caption = e.target.value;
    scheduleRender();
  });
  $("ctrlCaptionSize").addEventListener("input", (e) => {
    state.captionSize = Number(e.target.value);
    $("valCaptionSize").textContent = `${state.captionSize}%`;
    scheduleRender();
  });
  $("ctrlCaptionRotate").addEventListener("input", (e) => {
    state.captionRotate = Number(e.target.value);
    $("valCaptionRotate").textContent = `${state.captionRotate}°`;
    scheduleRender();
  });
  document.querySelectorAll("#captionPosPresets [data-cpos]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const mode = btn.dataset.cpos;
      if (mode === "top") state.captionPos = { x: 0.5, y: 0.11 };
      else if (mode === "left") state.captionPos = { x: 0.24, y: 0.88 };
      else if (mode === "right") state.captionPos = { x: 0.76, y: 0.88 };
      else state.captionPos = null;
      scheduleRender();
    });
  });

  // Color dots + pickers
  document.querySelectorAll("#inkColorPills .color-dot").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.inkColor = btn.dataset.color;
      syncControlsFromState();
      scheduleRender();
    });
  });
  $("ctrlInkColor").addEventListener("input", (e) => {
    state.inkColor = e.target.value;
    syncControlsFromState();
    scheduleRender();
  });

  document.querySelectorAll("#captionColorPills .color-dot").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.captionColor = btn.dataset.color;
      syncControlsFromState();
      scheduleRender();
    });
  });
  $("ctrlCaptionColor").addEventListener("input", (e) => {
    state.captionColor = e.target.value;
    syncControlsFromState();
    scheduleRender();
  });

  // Export background color (shared between tab & LINE share modal)
  let lineBgDebounce = 0;
  function applyBgColor(color, fromModal = false, debounce = false) {
    state.bgColor = color;
    syncControlsFromState();
    scheduleRender();
    if (fromModal || !el.lineModal.hidden) {
      clearTimeout(lineBgDebounce);
      if (debounce) {
        lineBgDebounce = setTimeout(refreshLineModalPreview, 140);
      } else {
        refreshLineModalPreview();
      }
    }
  }
  document.querySelectorAll("#bgColorPills .bg-swatch").forEach((btn) => {
    btn.addEventListener("click", () => applyBgColor(btn.dataset.bg, false, false));
  });
  $("ctrlBgColor").addEventListener("input", (e) => applyBgColor(e.target.value, false, true));
  document.querySelectorAll("#lineBgColorPills .bg-swatch").forEach((btn) => {
    btn.addEventListener("click", () => applyBgColor(btn.dataset.bg, true, false));
  });
  $("lineBgColorInput").addEventListener("input", (e) => applyBgColor(e.target.value, true, true));

  // Presets
  document.querySelectorAll("#presetGrid .preset-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pKey = btn.dataset.preset;
      const preset = PRESETS[pKey];
      if (!preset) return;
      Object.assign(state, preset, { preset: pKey });
      syncControlsFromState();
      scheduleRender();
      showToast(`已套用「${btn.querySelector(".preset-name").textContent}」風格`);
    });
  });

  // Shapes
  document.querySelectorAll("#shapeGrid .shape-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.shape = btn.dataset.shape;
      syncControlsFromState();
      scheduleRender();
    });
  });

  // Headwear
  document.querySelectorAll("#headwearGrid .chip-option").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.headwear = btn.dataset.headwear;
      syncControlsFromState();
      scheduleRender();
    });
  });

  // Tabs
  document.querySelectorAll(".tab-btn").forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.tab;
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b === tab));
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.dataset.panel === target));
    });
  });

  // Topbar / Upload / Sample / Reset / Download
  el.fileInput.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  });

  const useSample = () => {
    const c = createSamplePortraitCanvas();
    loadSourceImage(c, "範例人像");
  };
  el.sampleBtn.addEventListener("click", useSample);
  el.sampleBtnEmpty.addEventListener("click", useSample);

  el.resetBtn.addEventListener("click", () => {
    const fresh = createDefaultState();
    if (previewSourceCanvas) fresh.anchors = detectFaceAnchors(previewSourceCanvas);
    Object.assign(state, fresh);
    syncControlsFromState();
    scheduleRender();
    showToast("已還原預設參數");
  });

  el.shareLineBtn.addEventListener("click", openLineModal);
  el.downloadBtn.addEventListener("click", downloadPNG);
  el.closeLineModal.addEventListener("click", closeLineModal);
  el.lineModal.addEventListener("click", (e) => {
    if (e.target === el.lineModal) closeLineModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !el.lineModal.hidden) closeLineModal();
  });
  el.lineWebShareBtn.addEventListener("click", shareViaWebShare);
  el.lineCopyBtn.addEventListener("click", copyImageForLine);
  el.lineDownloadBtn.addEventListener("click", () => {
    if (!preparedExport) return;
    triggerBlobDownload(preparedExport.blob, preparedExport.filename, preparedExport.width, preparedExport.height);
  });

  el.toggleGuidesBtn.addEventListener("click", () => {
    state.showGuides = !state.showGuides;
    el.toggleGuidesBtn.classList.toggle("active", state.showGuides);
    renderGuides();
  });

  const autoLocate = () => {
    if (!previewSourceCanvas) return;
    state.anchors = detectFaceAnchors(previewSourceCanvas);
    scheduleRender();
    showToast("已重新自動定位臉部與雙眼");
  };
  el.autoDetectBtn.addEventListener("click", autoLocate);
  el.autoDetectBtn2.addEventListener("click", autoLocate);

  el.resetPointsBtn.addEventListener("click", () => {
    state.anchors = cloneAnchors(DEFAULT_ANCHORS);
    scheduleRender();
    showToast("已將輔助點重設至置中位置");
  });

  // Hold-to-compare original photo
  const setCompare = (active) => {
    if (!originalImage) return;
    isComparing = active;
    el.compareBtn.classList.toggle("comparing", active);
    el.previewCanvas.hidden = active;
    el.originalCanvas.hidden = !active;
    renderGuides();
  };
  el.compareBtn.addEventListener("pointerdown", () => setCompare(true));
  el.compareBtn.addEventListener("pointerup", () => setCompare(false));
  el.compareBtn.addEventListener("pointerleave", () => setCompare(false));
  el.compareBtn.addEventListener("pointercancel", () => setCompare(false));

  // Drag & Drop upload
  let dragDepth = 0;
  el.dropZone.addEventListener("dragenter", (e) => {
    e.preventDefault();
    dragDepth++;
    el.dropZone.classList.add("drag-over");
    el.dropOverlay.hidden = false;
  });
  el.dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
  });
  el.dropZone.addEventListener("dragleave", (e) => {
    e.preventDefault();
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) {
      el.dropZone.classList.remove("drag-over");
      el.dropOverlay.hidden = true;
    }
  });
  el.dropZone.addEventListener("drop", (e) => {
    e.preventDefault();
    dragDepth = 0;
    el.dropZone.classList.remove("drag-over");
    el.dropOverlay.hidden = true;
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  });

  // Initial sync
  syncControlsFromState();
})();
