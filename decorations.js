/* Q版萌圖工坊 — 50 種可愛純向量裝飾庫（100% 本機 Canvas 繪製，零 AI 額度） */
(() => {
  "use strict";

  const CATEGORIES = [
    { id: "all", label: "全部" },
    { id: "expr", label: "表情符號" },
    { id: "head", label: "萌系頭飾" },
    { id: "acc", label: "帽鏡配件" },
    { id: "nature", label: "花朵自然" },
    { id: "food", label: "美食派對" },
  ];

  // Helper drawing primitives
  function drawFourPointStar(ctx, x, y, r, fill, stroke = "#ffffff") {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.5, r * 0.14);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
    ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
    ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
    ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  function drawHeart(ctx, x, y, s, fill, rot = 0, stroke = "#ffffff") {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = Math.max(1.5, s * 0.14);
    ctx.beginPath();
    ctx.moveTo(0, s * 0.42);
    ctx.bezierCurveTo(-s * 0.72, -s * 0.05, -s * 0.56, -s * 0.72, 0, -s * 0.25);
    ctx.bezierCurveTo(s * 0.56, -s * 0.72, s * 0.72, -s * 0.05, 0, s * 0.42);
    ctx.closePath();
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  function drawNote(ctx, x, y, s, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = s * 0.34;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(0, s * 0.45);
    ctx.lineTo(0, -s * 0.55);
    ctx.lineTo(s * 0.65, -s * 0.72);
    ctx.lineTo(s * 0.65, s * 0.28);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = s * 0.18;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.45);
    ctx.lineTo(0, -s * 0.55);
    ctx.lineTo(s * 0.65, -s * 0.72);
    ctx.lineTo(s * 0.65, s * 0.28);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(-s * 0.15, s * 0.5, s * 0.22, s * 0.16, -0.35, 0, Math.PI * 2);
    ctx.ellipse(s * 0.5, s * 0.34, s * 0.22, s * 0.16, -0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawOutlinedText(ctx, text, x, y, fontSize, fill, strokeOuter = "#ffffff", strokeInner = null, rot = 0) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.font = `900 ${fontSize}px "Microsoft JhengHei", "PingFang TC", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = Math.max(3, fontSize * 0.26);
    ctx.strokeStyle = strokeOuter;
    ctx.strokeText(text, 0, 0);
    if (strokeInner) {
      ctx.lineWidth = Math.max(1.5, fontSize * 0.08);
      ctx.strokeStyle = strokeInner;
      ctx.strokeText(text, 0, 0);
    }
    ctx.fillStyle = fill;
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  function withHeadTransform(ctx, g, offsetYFactor, fn) {
    ctx.save();
    ctx.translate(g.fx, g.fy - g.eyeDist * offsetYFactor);
    ctx.rotate(g.headAngle);
    const s = g.eyeDist * 0.62;
    ctx.strokeStyle = g.inkColor;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.lineWidth = Math.max(2.2, s * 0.085);
    fn(s);
    ctx.restore();
  }

  function withEyeCenter(ctx, g, fn) {
    const cx = (g.lx + g.rx) / 2;
    const cy = (g.ly + g.ry) / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(g.headAngle);
    ctx.strokeStyle = g.inkColor;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    fn(g.eyeDist);
    ctx.restore();
  }

  function drawStarPoly(ctx, rOuter, rInner, pts = 5) {
    ctx.beginPath();
    for (let i = 0; i < pts * 2; i++) {
      const a = (i * Math.PI) / pts - Math.PI / 2;
      const r = i % 2 === 0 ? rOuter : rInner;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  // Exact 50-item catalog (5 categories × 10 items)
  const CATALOG = [
    /* ===================== 1. 表情符號 (10) ===================== */
    {
      id: "sparkles", name: "閃光星星", icon: "✨", category: "expr",
      draw(ctx, g) {
        drawFourPointStar(ctx, g.fx - g.eyeDist * 1.48, g.fy - g.eyeDist * 0.92, g.minDim * 0.052, "#ffd166");
        drawFourPointStar(ctx, g.fx + g.eyeDist * 1.56, g.fy - g.eyeDist * 0.52, g.minDim * 0.04, "#ff99b8");
        drawFourPointStar(ctx, g.fx - g.eyeDist * 1.25, g.fy + g.eyeDist * 0.68, g.minDim * 0.032, "#74c0fc");
      },
    },
    {
      id: "hearts", name: "漂浮愛心", icon: "💖", category: "expr",
      draw(ctx, g) {
        drawHeart(ctx, g.fx + g.eyeDist * 1.38, g.fy - g.eyeDist * 1.05, g.minDim * 0.068, "#ff6b85", 0.22);
        drawHeart(ctx, g.fx - g.eyeDist * 1.52, g.fy - g.eyeDist * 0.22, g.minDim * 0.048, "#ffa8bd", -0.25);
        drawHeart(ctx, g.fx + g.eyeDist * 1.58, g.fy + g.eyeDist * 0.35, g.minDim * 0.036, "#ff8fab", 0.14);
      },
    },
    {
      id: "notes", name: "開心音符", icon: "🎵", category: "expr",
      draw(ctx, g) {
        drawNote(ctx, g.fx + g.eyeDist * 1.48, g.fy - g.eyeDist * 0.96, g.minDim * 0.06, "#ff6b9d");
        drawNote(ctx, g.fx - g.eyeDist * 1.62, g.fy - g.eyeDist * 0.65, g.minDim * 0.042, "#ffd166");
      },
    },
    {
      id: "sweat", name: "動漫汗滴", icon: "💧", category: "expr",
      draw(ctx, g) {
        const sx = g.rx + g.eyeDist * 0.72;
        const sy = g.ry - g.eyeDist * 0.56;
        const ss = g.eyeDist * 0.32;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.fillStyle = "#8ce0ff";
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
      },
    },
    {
      id: "anger", name: "氣噗噗", icon: "💢", category: "expr",
      draw(ctx, g) {
        const x = g.rx + g.eyeDist * 0.68;
        const y = g.ry - g.eyeDist * 0.78;
        const s = g.minDim * 0.036;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.2);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = s * 0.42;
        ctx.lineCap = "round";
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 2);
          ctx.beginPath();
          ctx.arc(s * 0.78, s * 0.78, s * 0.52, Math.PI, Math.PI * 1.5);
          ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = "#ff4757";
        ctx.lineWidth = s * 0.22;
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 2);
          ctx.beginPath();
          ctx.arc(s * 0.78, s * 0.78, s * 0.52, Math.PI, Math.PI * 1.5);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      },
    },
    {
      id: "question", name: "疑惑問號", icon: "❓", category: "expr",
      draw(ctx, g) {
        drawOutlinedText(ctx, "?", g.fx + g.eyeDist * 1.38, g.fy - g.eyeDist * 0.96, g.minDim * 0.13, "#ff6b85", "#ffffff", g.inkColor, 0.2);
        drawOutlinedText(ctx, "?", g.fx + g.eyeDist * 1.66, g.fy - g.eyeDist * 0.58, g.minDim * 0.08, "#ffd166", "#ffffff", g.inkColor, 0.35);
      },
    },
    {
      id: "exclaim", name: "驚喜驚嘆", icon: "❗", category: "expr",
      draw(ctx, g) {
        drawOutlinedText(ctx, "!", g.fx - g.eyeDist * 1.38, g.fy - g.eyeDist * 0.92, g.minDim * 0.135, "#ff5775", "#ffffff", g.inkColor, -0.2);
        drawOutlinedText(ctx, "!", g.fx + g.eyeDist * 1.38, g.fy - g.eyeDist * 0.92, g.minDim * 0.12, "#ffa94d", "#ffffff", g.inkColor, 0.18);
      },
    },
    {
      id: "dizzy", name: "暈頭轉向", icon: "💫", category: "expr",
      draw(ctx, g) {
        ctx.save();
        ctx.translate(g.fx, g.fy - g.eyeDist * 1.48);
        ctx.rotate(g.headAngle);
        const rx = g.eyeDist * 1.05;
        const ry = g.eyeDist * 0.28;
        ctx.strokeStyle = "rgba(255,255,255,0.88)";
        ctx.lineWidth = Math.max(3, g.minDim * 0.01);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#ffd166";
        ctx.lineWidth = Math.max(1.8, g.minDim * 0.005);
        ctx.stroke();
        drawFourPointStar(ctx, -rx * 0.85, ry * 0.4, g.minDim * 0.036, "#ffd166");
        drawFourPointStar(ctx, rx * 0.9, -ry * 0.35, g.minDim * 0.03, "#74c0fc");
        drawFourPointStar(ctx, rx * 0.05, ry * 0.98, g.minDim * 0.032, "#ff99b8");
        ctx.restore();
      },
    },
    {
      id: "zzz", name: "呼呼大睡", icon: "💤", category: "expr",
      draw(ctx, g) {
        drawOutlinedText(ctx, "Z", g.fx + g.eyeDist * 1.15, g.fy - g.eyeDist * 0.72, g.minDim * 0.07, "#74c0fc", "#ffffff", "#2c5b8f", -0.1);
        drawOutlinedText(ctx, "Z", g.fx + g.eyeDist * 1.46, g.fy - g.eyeDist * 1.04, g.minDim * 0.095, "#4dabf7", "#ffffff", "#2c5b8f", 0.08);
        drawOutlinedText(ctx, "Z", g.fx + g.eyeDist * 1.72, g.fy - g.eyeDist * 1.38, g.minDim * 0.115, "#339af0", "#ffffff", "#2c5b8f", 0.16);
      },
    },
    {
      id: "bulb", name: "靈光一閃", icon: "💡", category: "expr",
      draw(ctx, g) {
        const x = g.fx + g.eyeDist * 1.32;
        const y = g.fy - g.eyeDist * 1.25;
        const r = g.minDim * 0.048;
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = "#ffd43b";
        ctx.lineWidth = Math.max(2, r * 0.14);
        ctx.lineCap = "round";
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI * 0.9 + i * 0.56;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 1.28, Math.sin(a) * r * 1.28);
          ctx.lineTo(Math.cos(a) * r * 1.72, Math.sin(a) * r * 1.72);
          ctx.stroke();
        }
        ctx.fillStyle = "#ffe066";
        ctx.strokeStyle = g.inkColor;
        ctx.lineWidth = Math.max(2, r * 0.11);
        ctx.beginPath();
        ctx.arc(0, -r * 0.1, r * 0.85, Math.PI * 0.78, Math.PI * 0.22, false);
        ctx.quadraticCurveTo(r * 0.36, r * 0.65, r * 0.36, r * 0.85);
        ctx.lineTo(-r * 0.36, r * 0.85);
        ctx.quadraticCurveTo(-r * 0.36, r * 0.65, -r * 0.64, r * 0.44);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#adb5bd";
        ctx.fillRect(-r * 0.32, r * 0.85, r * 0.64, r * 0.35);
        ctx.strokeRect(-r * 0.32, r * 0.85, r * 0.64, r * 0.35);
        ctx.restore();
      },
    },

    /* ===================== 2. 萌系頭飾 (10) ===================== */
    {
      id: "cat", name: "貓耳", icon: "🐱", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.15, (s) => {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * s * 1.15, 0);
            ctx.rotate(side * 0.24);
            ctx.fillStyle = "#fff8f4";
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
            ctx.quadraticCurveTo(0, -s * 0.56, s * 0.34, s * 0.24);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        });
      },
    },
    {
      id: "bunny", name: "兔耳", icon: "🐰", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.15, (s) => {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * s * 0.72, -s * 0.05);
            ctx.rotate(side * 0.14);
            ctx.fillStyle = "#fff9f5";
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
        });
      },
    },
    {
      id: "bear", name: "小熊耳", icon: "🐻", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.15, (s) => {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * s * 1.25, s * 0.12);
            ctx.fillStyle = "#c98b5b";
            ctx.beginPath();
            ctx.arc(0, 0, s * 0.58, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#f4cba6";
            ctx.beginPath();
            ctx.arc(0, s * 0.04, s * 0.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        });
      },
    },
    {
      id: "dog", name: "垂垂狗耳", icon: "🐶", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 0.72, (s) => {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * s * 1.62, s * 0.1);
            ctx.rotate(side * -0.45);
            ctx.fillStyle = "#d4a373";
            ctx.beginPath();
            ctx.ellipse(0, s * 0.58, s * 0.48, s * 0.96, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#b07d52";
            ctx.beginPath();
            ctx.ellipse(side * s * 0.08, s * 0.65, s * 0.2, s * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        });
      },
    },
    {
      id: "fox", name: "狐狸耳", icon: "🦊", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.18, (s) => {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * s * 1.18, 0);
            ctx.rotate(side * 0.28);
            ctx.fillStyle = "#ff8c42";
            ctx.beginPath();
            ctx.moveTo(-s * 0.58, s * 0.48);
            ctx.lineTo(0, -s * 1.12);
            ctx.lineTo(s * 0.58, s * 0.48);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#fff8ef";
            ctx.beginPath();
            ctx.moveTo(-s * 0.28, s * 0.25);
            ctx.lineTo(0, -s * 0.62);
            ctx.lineTo(s * 0.28, s * 0.25);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        });
      },
    },
    {
      id: "ribbon", name: "蝴蝶結", icon: "🎀", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.18, (s) => {
          ctx.translate(s * 0.85, -s * 0.05);
          ctx.rotate(0.28);
          ctx.fillStyle = "#ff6b85";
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
        });
      },
    },
    {
      id: "crown", name: "金色皇冠", icon: "👑", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.25, (s) => {
          ctx.fillStyle = "#ffd166";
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
          ctx.fillStyle = "#ff6b85";
          ctx.beginPath();
          ctx.arc(0, s * 0.08, s * 0.12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#74c0fc";
          ctx.beginPath();
          ctx.arc(-s * 0.46, s * 0.12, s * 0.08, 0, Math.PI * 2);
          ctx.arc(s * 0.46, s * 0.12, s * 0.08, 0, Math.PI * 2);
          ctx.fill();
        });
      },
    },
    {
      id: "halo", name: "天使光環", icon: "😇", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.65, (s) => {
          ctx.save();
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = Math.max(6, s * 0.28);
          ctx.beginPath();
          ctx.ellipse(0, 0, s * 0.95, s * 0.26, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = "#ffd43b";
          ctx.lineWidth = Math.max(3, s * 0.15);
          ctx.stroke();
          ctx.restore();
        });
      },
    },
    {
      id: "horn", name: "小惡魔角", icon: "😈", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.18, (s) => {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * s * 0.92, s * 0.05);
            ctx.rotate(side * 0.22);
            ctx.fillStyle = "#e03131";
            ctx.beginPath();
            ctx.moveTo(-s * 0.34, s * 0.35);
            ctx.quadraticCurveTo(side * s * 0.08, -s * 0.35, side * s * 0.36, -s * 0.65);
            ctx.quadraticCurveTo(side * s * 0.42, -s * 0.05, s * 0.34, s * 0.35);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
        });
      },
    },
    {
      id: "sprout", name: "頭頂嫩芽", icon: "🌱", category: "head", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.25, (s) => {
          ctx.strokeStyle = "#40c057";
          ctx.lineWidth = Math.max(3, s * 0.14);
          ctx.beginPath();
          ctx.moveTo(0, s * 0.28);
          ctx.quadraticCurveTo(-s * 0.05, -s * 0.25, 0, -s * 0.48);
          ctx.stroke();
          ctx.strokeStyle = g.inkColor;
          ctx.lineWidth = Math.max(2, s * 0.075);
          ctx.fillStyle = "#69db7c";
          ctx.beginPath();
          ctx.ellipse(-s * 0.38, -s * 0.56, s * 0.42, s * 0.22, -0.45, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#8ce99a";
          ctx.beginPath();
          ctx.ellipse(s * 0.36, -s * 0.54, s * 0.38, s * 0.2, 0.42, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      },
    },

    /* ===================== 3. 帽鏡配件 (10) ===================== */
    {
      id: "partyHat", name: "派對尖帽", icon: "🥳", category: "acc", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.28, (s) => {
          ctx.rotate(-0.14);
          ctx.fillStyle = "#ff758f";
          ctx.beginPath();
          ctx.moveTo(-s * 0.78, s * 0.42);
          ctx.lineTo(0, -s * 1.28);
          ctx.lineTo(s * 0.78, s * 0.42);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Stripes
          ctx.fillStyle = "#ffd166";
          ctx.beginPath();
          ctx.arc(-s * 0.26, 0, s * 0.12, 0, Math.PI * 2);
          ctx.arc(s * 0.22, s * 0.14, s * 0.12, 0, Math.PI * 2);
          ctx.arc(0, -s * 0.52, s * 0.1, 0, Math.PI * 2);
          ctx.fill();
          // Pom pom
          ctx.fillStyle = "#74c0fc";
          ctx.beginPath();
          ctx.arc(0, -s * 1.32, s * 0.22, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      },
    },
    {
      id: "santaHat", name: "聖誕帽", icon: "🎅", category: "acc", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.25, (s) => {
          ctx.fillStyle = "#e03131";
          ctx.beginPath();
          ctx.moveTo(-s * 1.05, s * 0.25);
          ctx.quadraticCurveTo(-s * 0.35, -s * 1.25, s * 0.85, -s * 0.85);
          ctx.quadraticCurveTo(s * 1.25, -s * 0.45, s * 1.15, -s * 0.15);
          ctx.lineTo(s * 0.75, -s * 0.28);
          ctx.quadraticCurveTo(s * 0.78, -s * 0.55, s * 0.38, -s * 0.45);
          ctx.lineTo(s * 0.98, s * 0.25);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // Trim
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();
          ctx.roundRect(-s * 1.12, s * 0.08, s * 2.18, s * 0.42, s * 0.21);
          ctx.fill();
          ctx.stroke();
          // Pom
          ctx.beginPath();
          ctx.arc(s * 1.18, -s * 0.15, s * 0.26, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      },
    },
    {
      id: "witchHat", name: "小魔女帽", icon: "🧙", category: "acc", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.22, (s) => {
          ctx.fillStyle = "#4c3b75";
          ctx.beginPath();
          ctx.ellipse(0, s * 0.26, s * 1.38, s * 0.28, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(-s * 0.78, s * 0.2);
          ctx.quadraticCurveTo(-s * 0.2, -s * 0.95, s * 0.25, -s * 1.32);
          ctx.quadraticCurveTo(s * 0.32, -s * 0.45, s * 0.78, s * 0.2);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#ffd166";
          ctx.beginPath();
          ctx.roundRect(-s * 0.65, -s * 0.04, s * 1.3, s * 0.2, s * 0.08);
          ctx.fill();
          ctx.stroke();
        });
      },
    },
    {
      id: "beret", name: "畫家貝雷帽", icon: "🎨", category: "acc", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.24, (s) => {
          ctx.rotate(-0.18);
          ctx.fillStyle = "#d9480f";
          ctx.beginPath();
          ctx.moveTo(-s * 1.0, s * 0.25);
          ctx.quadraticCurveTo(-s * 1.28, -s * 0.68, 0, -s * 0.68);
          ctx.quadraticCurveTo(s * 1.28, -s * 0.68, s * 1.05, s * 0.25);
          ctx.quadraticCurveTo(0, s * 0.45, -s * 1.0, s * 0.25);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#a6360b";
          ctx.beginPath();
          ctx.ellipse(0, -s * 0.74, s * 0.14, s * 0.18, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        });
      },
    },
    {
      id: "graduation", name: "學士帽", icon: "🎓", category: "acc", isHeadwear: true,
      draw(ctx, g) {
        withHeadTransform(ctx, g, 1.32, (s) => {
          ctx.fillStyle = "#2b2d42";
          ctx.beginPath();
          ctx.moveTo(-s * 0.65, s * 0.02);
          ctx.lineTo(-s * 0.58, s * 0.46);
          ctx.quadraticCurveTo(0, s * 0.66, s * 0.58, s * 0.46);
          ctx.lineTo(s * 0.65, s * 0.02);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.56);
          ctx.lineTo(s * 1.28, -s * 0.06);
          ctx.lineTo(0, s * 0.34);
          ctx.lineTo(-s * 1.28, -s * 0.06);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = "#ffd166";
          ctx.lineWidth = Math.max(2.5, s * 0.09);
          ctx.beginPath();
          ctx.moveTo(0, -s * 0.08);
          ctx.lineTo(s * 0.92, s * 0.1);
          ctx.lineTo(s * 0.92, s * 0.66);
          ctx.stroke();
          ctx.fillStyle = "#ffd166";
          ctx.beginPath();
          ctx.arc(s * 0.92, s * 0.68, s * 0.12, 0, Math.PI * 2);
          ctx.fill();
        });
      },
    },
    {
      id: "sunglasses", name: "酷酷墨鏡", icon: "😎", category: "acc",
      draw(ctx, g) {
        withEyeCenter(ctx, g, (ed) => {
          const w = ed * 0.54;
          const h = ed * 0.34;
          ctx.fillStyle = "#212529";
          ctx.lineWidth = Math.max(2, ed * 0.055);
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.roundRect(side * ed * 0.48 - w / 2, -h / 2, w, h, h * 0.28);
            ctx.fill();
            ctx.stroke();
            ctx.strokeStyle = "rgba(255,255,255,0.5)";
            ctx.lineWidth = Math.max(2, ed * 0.04);
            ctx.beginPath();
            ctx.moveTo(side * ed * 0.48 - w * 0.24, -h * 0.24);
            ctx.lineTo(side * ed * 0.48 - w * 0.04, h * 0.16);
            ctx.stroke();
            ctx.strokeStyle = g.inkColor;
            ctx.lineWidth = Math.max(2, ed * 0.055);
          }
          ctx.beginPath();
          ctx.moveTo(-ed * 0.22, -h * 0.18);
          ctx.lineTo(ed * 0.22, -h * 0.18);
          ctx.stroke();
        });
      },
    },
    {
      id: "glasses", name: "圓框眼鏡", icon: "🤓", category: "acc",
      draw(ctx, g) {
        withEyeCenter(ctx, g, (ed) => {
          const r = ed * 0.3;
          ctx.fillStyle = "rgba(255,255,255,0.16)";
          ctx.lineWidth = Math.max(2.5, ed * 0.055);
          for (const side of [-1, 1]) {
            ctx.beginPath();
            ctx.arc(side * ed * 0.49, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.beginPath();
          ctx.moveTo(-ed * 0.19, 0);
          ctx.quadraticCurveTo(0, -ed * 0.08, ed * 0.19, 0);
          ctx.stroke();
        });
      },
    },
    {
      id: "heartGlasses", name: "愛心眼鏡", icon: "😍", category: "acc",
      draw(ctx, g) {
        withEyeCenter(ctx, g, (ed) => {
          const s = ed * 0.52;
          for (const side of [-1, 1]) {
            drawHeart(ctx, side * ed * 0.49, s * 0.08, s, "rgba(255,107,133,0.72)", 0, "#ffffff");
          }
          ctx.strokeStyle = "#ff5e7e";
          ctx.lineWidth = Math.max(2.5, ed * 0.055);
          ctx.beginPath();
          ctx.moveTo(-ed * 0.19, -ed * 0.04);
          ctx.lineTo(ed * 0.19, -ed * 0.04);
          ctx.stroke();
        });
      },
    },
    {
      id: "starGlasses", name: "星星眼鏡", icon: "🤩", category: "acc",
      draw(ctx, g) {
        withEyeCenter(ctx, g, (ed) => {
          for (const side of [-1, 1]) {
            ctx.save();
            ctx.translate(side * ed * 0.49, 0);
            drawStarPoly(ctx, ed * 0.36, ed * 0.17, 5);
            ctx.fillStyle = "rgba(255,209,102,0.82)";
            ctx.strokeStyle = "#e08e00";
            ctx.lineWidth = Math.max(2, ed * 0.045);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          ctx.strokeStyle = "#e08e00";
          ctx.lineWidth = Math.max(2.2, ed * 0.05);
          ctx.beginPath();
          ctx.moveTo(-ed * 0.18, 0);
          ctx.lineTo(ed * 0.18, 0);
          ctx.stroke();
        });
      },
    },
    {
      id: "bandage", name: "可愛OK繃", icon: "🩹", category: "acc",
      draw(ctx, g) {
        const bx = g.rx + g.eyeDist * 0.25;
        const by = g.ry + g.eyeDist * 0.38;
        const w = g.eyeDist * 0.46;
        const h = g.eyeDist * 0.18;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(g.headAngle - 0.3);
        ctx.fillStyle = "#ffe3cc";
        ctx.strokeStyle = "#d99b6c";
        ctx.lineWidth = Math.max(1.5, h * 0.12);
        ctx.beginPath();
        ctx.roundRect(-w / 2, -h / 2, w, h, h * 0.4);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffadc6";
        ctx.fillRect(-w * 0.16, -h * 0.42, w * 0.32, h * 0.84);
        ctx.restore();
      },
    },

    /* ===================== 4. 花朵自然 (10) ===================== */
    {
      id: "sakura", name: "櫻花花瓣", icon: "🌸", category: "nature",
      draw(ctx, g) {
        const pts = [
          [g.fx - g.eyeDist * 1.48, g.fy - g.eyeDist * 0.82, g.minDim * 0.042, 0.3],
          [g.fx + g.eyeDist * 1.56, g.fy - g.eyeDist * 0.48, g.minDim * 0.036, -0.5],
          [g.fx + g.eyeDist * 1.25, g.fy + g.eyeDist * 0.72, g.minDim * 0.03, 0.9],
        ];
        for (const [x, y, s, rot] of pts) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rot);
          for (let i = 0; i < 5; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI * 2) / 5);
            ctx.fillStyle = "#ffc2d1";
            ctx.strokeStyle = "#ffffff";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(0, -s * 0.52, s * 0.28, s * 0.44, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.restore();
          }
          ctx.fillStyle = "#ffe066";
          ctx.beginPath();
          ctx.arc(0, 0, s * 0.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      },
    },
    {
      id: "flower", name: "小雛菊", icon: "🌼", category: "nature",
      draw(ctx, g) {
        const x = g.fx - g.eyeDist * 1.25;
        const y = g.fy - g.eyeDist * 0.95;
        const s = g.minDim * 0.056;
        ctx.save();
        ctx.translate(x, y);
        for (let i = 0; i < 8; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI * 2) / 8);
          ctx.fillStyle = "#ffffff";
          ctx.strokeStyle = "#e9d8a6";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(0, -s * 0.58, s * 0.24, s * 0.4, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(0, 0, s * 0.34, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },
    {
      id: "tulip", name: "鬱金香", icon: "🌷", category: "nature",
      draw(ctx, g) {
        const x = g.fx + g.eyeDist * 1.52;
        const y = g.fy + g.eyeDist * 0.36;
        const s = g.minDim * 0.056;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.18);
        ctx.strokeStyle = "#40c057";
        ctx.lineWidth = Math.max(3, s * 0.16);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, s * 1.2);
        ctx.stroke();
        ctx.fillStyle = "#51cf66";
        ctx.beginPath();
        ctx.ellipse(-s * 0.3, s * 0.78, s * 0.32, s * 0.16, -0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ff6b9d";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.48, -s * 0.45);
        ctx.lineTo(-s * 0.2, -s * 0.15);
        ctx.lineTo(0, -s * 0.58);
        ctx.lineTo(s * 0.2, -s * 0.15);
        ctx.lineTo(s * 0.48, -s * 0.45);
        ctx.quadraticCurveTo(s * 0.58, s * 0.35, 0, s * 0.35);
        ctx.quadraticCurveTo(-s * 0.58, s * 0.35, -s * 0.48, -s * 0.45);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "clover", name: "四葉草", icon: "🍀", category: "nature",
      draw(ctx, g) {
        const x = g.fx - g.eyeDist * 1.5;
        const y = g.fy + g.eyeDist * 0.42;
        const s = g.minDim * 0.052;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.2);
        for (let i = 0; i < 4; i++) {
          ctx.save();
          ctx.rotate((i * Math.PI) / 2 + Math.PI / 4);
          ctx.fillStyle = "#51cf66";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, -s * 0.46, s * 0.36, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
        ctx.strokeStyle = "#2b8a3e";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(0, s * 0.2);
        ctx.quadraticCurveTo(s * 0.2, s * 0.72, s * 0.35, s * 1.0);
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "leaf", name: "綠葉飄落", icon: "🍃", category: "nature",
      draw(ctx, g) {
        const items = [
          [g.fx - g.eyeDist * 1.58, g.fy - g.eyeDist * 0.2, g.minDim * 0.044, -0.7],
          [g.fx + g.eyeDist * 1.55, g.fy - g.eyeDist * 0.85, g.minDim * 0.038, 0.6],
        ];
        for (const [x, y, s, rot] of items) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rot);
          ctx.fillStyle = "#69db7c";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-s * 0.9, 0);
          ctx.quadraticCurveTo(0, -s * 0.8, s * 0.9, 0);
          ctx.quadraticCurveTo(0, s * 0.8, -s * 0.9, 0);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.strokeStyle = "#2f9e44";
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(-s * 0.7, 0);
          ctx.lineTo(s * 0.7, 0);
          ctx.stroke();
          ctx.restore();
        }
      },
    },
    {
      id: "rainbow", name: "迷你彩虹", icon: "🌈", category: "nature",
      draw(ctx, g) {
        const x = g.fx - g.eyeDist * 1.2;
        const y = g.fy - g.eyeDist * 1.15;
        const r = g.minDim * 0.092;
        const cols = ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#74c0fc", "#b197fc"];
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.2);
        cols.forEach((c, idx) => {
          ctx.strokeStyle = c;
          ctx.lineWidth = Math.max(3, r * 0.14);
          ctx.beginPath();
          ctx.arc(0, 0, r - idx * r * 0.125, Math.PI, 0);
          ctx.stroke();
        });
        ctx.restore();
      },
    },
    {
      id: "cloudDeco", name: "軟綿雲朵", icon: "☁️", category: "nature",
      draw(ctx, g) {
        const x = g.fx + g.eyeDist * 1.38;
        const y = g.fy - g.eyeDist * 1.12;
        const s = g.minDim * 0.044;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#a5d8ff";
        ctx.lineWidth = Math.max(2, s * 0.12);
        ctx.beginPath();
        ctx.arc(-s * 0.55, s * 0.12, s * 0.42, 0, Math.PI * 2);
        ctx.arc(0, -s * 0.15, s * 0.52, 0, Math.PI * 2);
        ctx.arc(s * 0.58, s * 0.12, s * 0.38, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.roundRect(-s * 0.85, s * 0.02, s * 1.72, s * 0.5, s * 0.25);
        ctx.fill();
        ctx.restore();
      },
    },
    {
      id: "sun", name: "笑臉太陽", icon: "🌞", category: "nature",
      draw(ctx, g) {
        const x = g.fx - g.eyeDist * 1.42;
        const y = g.fy - g.eyeDist * 1.12;
        const r = g.minDim * 0.052;
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = "#fcc419";
        ctx.lineWidth = Math.max(2.5, r * 0.16);
        ctx.lineCap = "round";
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2);
          ctx.lineTo(Math.cos(a) * r * 1.56, Math.sin(a) * r * 1.56);
          ctx.stroke();
        }
        ctx.fillStyle = "#ffe066";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#5c3d2e";
        ctx.beginPath();
        ctx.arc(-r * 0.32, -r * 0.12, r * 0.12, 0, Math.PI * 2);
        ctx.arc(r * 0.32, -r * 0.12, r * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#5c3d2e";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, r * 0.05, r * 0.34, 0.2, Math.PI - 0.2);
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "moon", name: "彎彎月亮", icon: "🌙", category: "nature",
      draw(ctx, g) {
        const x = g.fx + g.eyeDist * 1.48;
        const y = g.fy - g.eyeDist * 1.08;
        const r = g.minDim * 0.056;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.35);
        ctx.fillStyle = "#ffe066";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0.55, Math.PI * 2 - 0.55);
        ctx.quadraticCurveTo(r * 0.02, 0, Math.cos(0.55) * r, Math.sin(0.55) * r);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "snowflake", name: "雪花結晶", icon: "❄️", category: "nature",
      draw(ctx, g) {
        const flakes = [
          [g.fx - g.eyeDist * 1.52, g.fy - g.eyeDist * 0.72, g.minDim * 0.044],
          [g.fx + g.eyeDist * 1.58, g.fy - g.eyeDist * 0.42, g.minDim * 0.036],
        ];
        for (const [x, y, r] of flakes) {
          ctx.save();
          ctx.translate(x, y);
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = Math.max(3, r * 0.22);
          ctx.lineCap = "round";
          for (let i = 0; i < 6; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -r);
            ctx.stroke();
            ctx.restore();
          }
          ctx.strokeStyle = "#74c0fc";
          ctx.lineWidth = Math.max(1.5, r * 0.11);
          for (let i = 0; i < 6; i++) {
            ctx.save();
            ctx.rotate((i * Math.PI) / 3);
            ctx.beginPath();
            ctx.moveTo(0, 0);
            ctx.lineTo(0, -r);
            ctx.stroke();
            ctx.restore();
          }
          ctx.restore();
        }
      },
    },

    /* ===================== 5. 美食派對 (10) ===================== */
    {
      id: "cake", name: "草莓蛋糕", icon: "🍰", category: "food",
      draw(ctx, g) {
        const x = g.artX + g.sw * 0.14;
        const y = g.artY + g.sh * 0.80;
        const s = g.minDim * 0.068;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = "#ffe8cc";
        ctx.strokeStyle = g.inkColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.85, s * 0.55);
        ctx.lineTo(s * 0.85, s * 0.55);
        ctx.lineTo(s * 0.85, -s * 0.18);
        ctx.lineTo(-s * 0.85, -s * 0.18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8fab";
        ctx.fillRect(-s * 0.85, s * 0.15, s * 1.7, s * 0.18);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.roundRect(-s * 0.9, -s * 0.34, s * 1.8, s * 0.28, s * 0.14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff4d6d";
        ctx.beginPath();
        ctx.arc(0, -s * 0.45, s * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "donut", name: "甜甜圈", icon: "🍩", category: "food",
      draw(ctx, g) {
        const x = g.artX + g.sw * 0.86;
        const y = g.artY + g.sh * 0.78;
        const r = g.minDim * 0.062;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = "#e6b87d";
        ctx.strokeStyle = g.inkColor;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ff8fab";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#fff8ee";
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        const sprinkles = [[-0.5, -0.35, "#ffd166"], [0.45, -0.4, "#74c0fc"], [0.1, 0.58, "#ffffff"], [-0.42, 0.42, "#8ce99a"]];
        for (const [sx, sy, col] of sprinkles) {
          ctx.fillStyle = col;
          ctx.beginPath();
          ctx.roundRect(sx * r, sy * r, r * 0.22, r * 0.1, 3);
          ctx.fill();
        }
        ctx.restore();
      },
    },
    {
      id: "icecream", name: "冰淇淋", icon: "🍦", category: "food",
      draw(ctx, g) {
        const x = g.artX + g.sw * 0.13;
        const y = g.artY + g.sh * 0.72;
        const s = g.minDim * 0.056;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.14);
        ctx.fillStyle = "#e6b87d";
        ctx.strokeStyle = g.inkColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.52, s * 0.1);
        ctx.lineTo(0, s * 1.32);
        ctx.lineTo(s * 0.52, s * 0.1);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffc2d1";
        ctx.beginPath();
        ctx.arc(0, -s * 0.08, s * 0.62, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff3bf";
        ctx.beginPath();
        ctx.arc(0, -s * 0.65, s * 0.44, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "lollipop", name: "棒棒糖", icon: "🍭", category: "food",
      draw(ctx, g) {
        const x = g.artX + g.sw * 0.87;
        const y = g.artY + g.sh * 0.64;
        const r = g.minDim * 0.056;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.22);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(4, r * 0.22);
        ctx.beginPath();
        ctx.moveTo(0, r * 0.8);
        ctx.lineTo(0, r * 2.1);
        ctx.stroke();
        ctx.fillStyle = "#ff85a1";
        ctx.strokeStyle = g.inkColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = Math.max(2, r * 0.14);
        ctx.beginPath();
        for (let t = 0; t < 16; t++) {
          const a = t * 0.55;
          const sr = t * r * 0.052;
          const px = Math.cos(a) * sr;
          const py = Math.sin(a) * sr;
          if (t === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "milkTea", name: "珍珠奶茶", icon: "🧋", category: "food",
      draw(ctx, g) {
        const x = g.artX + g.sw * 0.87;
        const y = g.artY + g.sh * 0.78;
        const s = g.minDim * 0.056;
        ctx.save();
        ctx.translate(x, y);
        ctx.strokeStyle = "#ff6b85";
        ctx.lineWidth = Math.max(4, s * 0.2);
        ctx.beginPath();
        ctx.moveTo(s * 0.1, -s * 0.55);
        ctx.lineTo(s * 0.26, -s * 1.25);
        ctx.stroke();
        ctx.fillStyle = "#e6be9a";
        ctx.strokeStyle = g.inkColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-s * 0.62, -s * 0.55);
        ctx.lineTo(-s * 0.45, s * 0.85);
        ctx.lineTo(s * 0.45, s * 0.85);
        ctx.lineTo(s * 0.62, -s * 0.55);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#fff5eb";
        ctx.beginPath();
        ctx.roundRect(-s * 0.68, -s * 0.72, s * 1.36, s * 0.24, s * 0.12);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#3b2420";
        for (const [px, py] of [[-0.25, 0.65], [0, 0.68], [0.24, 0.62], [-0.12, 0.44], [0.16, 0.42]]) {
          ctx.beginPath();
          ctx.arc(px * s, py * s, s * 0.11, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      },
    },
    {
      id: "balloon", name: "氣球", icon: "🎈", category: "food",
      draw(ctx, g) {
        const x = g.artX + g.sw * 0.12;
        const y = g.artY + g.sh * 0.24;
        const r = g.minDim * 0.056;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(-0.14);
        ctx.strokeStyle = "#868e96";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, r * 1.15);
        ctx.quadraticCurveTo(r * 0.3, r * 1.65, -r * 0.1, r * 2.25);
        ctx.stroke();
        ctx.fillStyle = "#ff6b85";
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.ellipse(0, 0, r * 0.85, r * 1.05, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        ctx.beginPath();
        ctx.ellipse(-r * 0.3, -r * 0.36, r * 0.18, r * 0.32, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },
    {
      id: "gift", name: "禮物盒", icon: "🎁", category: "food",
      draw(ctx, g) {
        const x = g.artX + g.sw * 0.14;
        const y = g.artY + g.sh * 0.82;
        const s = g.minDim * 0.056;
        ctx.save();
        ctx.translate(x, y);
        ctx.fillStyle = "#ffd166";
        ctx.strokeStyle = g.inkColor;
        ctx.lineWidth = 2;
        ctx.fillRect(-s * 0.72, -s * 0.45, s * 1.44, s * 1.18);
        ctx.strokeRect(-s * 0.72, -s * 0.45, s * 1.44, s * 1.18);
        ctx.fillStyle = "#ff6b85";
        ctx.fillRect(-s * 0.18, -s * 0.45, s * 0.36, s * 1.18);
        ctx.fillStyle = "#ff8fab";
        ctx.fillRect(-s * 0.82, -s * 0.72, s * 1.64, s * 0.32);
        ctx.strokeRect(-s * 0.82, -s * 0.72, s * 1.64, s * 0.32);
        ctx.beginPath();
        ctx.ellipse(-s * 0.28, -s * 0.88, s * 0.26, s * 0.16, -0.35, 0, Math.PI * 2);
        ctx.ellipse(s * 0.28, -s * 0.88, s * 0.26, s * 0.16, 0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      },
    },
    {
      id: "confetti", name: "派對彩帶", icon: "🎉", category: "food",
      draw(ctx, g) {
        const dots = [
          [0.10, 0.14, "#ff6b85", 0.3], [0.22, 0.08, "#ffd166", -0.4], [0.84, 0.10, "#74c0fc", 0.6],
          [0.92, 0.22, "#69db7c", -0.2], [0.08, 0.46, "#b197fc", 0.5], [0.92, 0.48, "#ffa94d", -0.5],
          [0.14, 0.68, "#ffd166", 0.2], [0.86, 0.70, "#ff6b85", -0.3],
        ];
        const s = g.minDim * 0.022;
        for (const [nx, ny, col, rot] of dots) {
          ctx.save();
          ctx.translate(g.artX + g.sw * nx, g.artY + g.sh * ny);
          ctx.rotate(rot);
          ctx.fillStyle = col;
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 1.2;
          ctx.fillRect(-s, -s * 0.45, s * 2, s * 0.9);
          ctx.strokeRect(-s, -s * 0.45, s * 2, s * 0.9);
          ctx.restore();
        }
      },
    },
    {
      id: "paw", name: "可愛肉球", icon: "🐾", category: "food",
      draw(ctx, g) {
        const paws = [
          [g.fx - g.eyeDist * 1.48, g.fy + g.eyeDist * 0.62, g.minDim * 0.042, -0.35],
          [g.fx + g.eyeDist * 1.52, g.fy - g.eyeDist * 0.25, g.minDim * 0.036, 0.3],
        ];
        for (const [x, y, s, rot] of paws) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(rot);
          ctx.fillStyle = "#ff99b8";
          ctx.strokeStyle = "#ffffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(0, s * 0.22, s * 0.52, s * 0.42, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          for (const [tx, ty] of [[-0.48, -0.32], [-0.16, -0.52], [0.16, -0.52], [0.48, -0.32]]) {
            ctx.beginPath();
            ctx.arc(tx * s, ty * s, s * 0.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
          ctx.restore();
        }
      },
    },
    {
      id: "butterfly", name: "蝴蝶飛舞", icon: "🦋", category: "food",
      draw(ctx, g) {
        const x = g.fx + g.eyeDist * 1.42;
        const y = g.fy - g.eyeDist * 0.88;
        const s = g.minDim * 0.048;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(0.28);
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        for (const side of [-1, 1]) {
          ctx.fillStyle = "#74c0fc";
          ctx.beginPath();
          ctx.ellipse(side * s * 0.46, -s * 0.26, s * 0.46, s * 0.34, side * -0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#a5d8ff";
          ctx.beginPath();
          ctx.ellipse(side * s * 0.36, s * 0.26, s * 0.34, s * 0.26, side * 0.4, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.fillStyle = "#3b2420";
        ctx.beginPath();
        ctx.ellipse(0, 0, s * 0.11, s * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      },
    },
  ];

  const MAP = new Map(CATALOG.map((d) => [d.id, d]));

  window.DECO_CATEGORIES = CATEGORIES;
  window.DECO_CATALOG = CATALOG;
  window.DECO_MAP = MAP;
  window.hasHeadwearDecoration = (ids) => {
    for (const id of ids || []) {
      const item = MAP.get(id);
      if (item && item.isHeadwear) return true;
    }
    return false;
  };
})();
