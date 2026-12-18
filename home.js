(function initGalaxy() {
  const canvas = document.getElementById("galaxy-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let w = 0, h = 0;
  let stars = [];
  let meteors = [];

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    buildStars();
  }

  function buildStars() {
    stars = [];
    const count = Math.floor((w * h) / 1800);
    for (let i = 0; i < count; i++) {
      const roll = Math.random();
      let r, alpha, color;
      if (roll > 0.94) {
        r = Math.random() * 1.2 + 1.2;
        alpha = 0.9;
        color = "#ffffff";
      } else if (roll > 0.7) {
        r = Math.random() * 0.8 + 0.6;
        alpha = 0.65;
        color = Math.random() > 0.5 ? "#cfe0ff" : "#ffe8c7";
      } else {
        r = Math.random() * 0.5 + 0.25;
        alpha = 0.35;
        color = "#b7c7e8";
      }
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r, alpha, color,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.015 + 0.004
      });
    }
  }

  function spawnMeteor() {
    const fromLeft = Math.random() > 0.3;
    const startX = fromLeft ? Math.random() * w * 0.6 : w * 0.4 + Math.random() * w * 0.6;
    const startY = Math.random() * h * 0.4;
    const dir = fromLeft ? 1 : -1;
    const angle = Math.PI * 0.25 + (Math.random() * 0.14 - 0.07);
    const speed = Math.random() * 8 + 10;
    const length = Math.random() * 160 + 100;

    meteors.push({
      x: startX, y: startY,
      vx: Math.cos(angle) * speed * dir,
      vy: Math.sin(angle) * speed,
      angle: fromLeft ? angle : Math.PI - angle,
      dir, length, life: 1,
      decay: Math.random() * 0.012 + 0.008
    });
  }

  resize();
  window.addEventListener("resize", resize);

  let frame = 0;

  function draw() {
    const bgGrad = ctx.createRadialGradient(w * 0.55, h * 0.35, 40, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bgGrad.addColorStop(0, "#0b1226");
    bgGrad.addColorStop(0.55, "#050816");
    bgGrad.addColorStop(1, "#02030a");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // 银河带
    ctx.save();
    ctx.translate(w * 0.5, h * 0.48);
    ctx.rotate(-0.55);
    const galaxyW = Math.max(w, h) * 1.4;
    const galaxyH = Math.min(w, h) * 0.28;
    const galGrad = ctx.createLinearGradient(0, -galaxyH, 0, galaxyH);
    galGrad.addColorStop(0, "rgba(60, 80, 140, 0)");
    galGrad.addColorStop(0.35, "rgba(120, 145, 210, 0.09)");
    galGrad.addColorStop(0.5, "rgba(210, 190, 150, 0.16)");
    galGrad.addColorStop(0.65, "rgba(120, 145, 210, 0.09)");
    galGrad.addColorStop(1, "rgba(60, 80, 140, 0)");
    ctx.fillStyle = galGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, galaxyW * 0.55, galaxyH, 0, 0, Math.PI * 2);
    ctx.fill();

    const coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, galaxyH * 1.1);
    coreGrad.addColorStop(0, "rgba(255, 225, 180, 0.18)");
    coreGrad.addColorStop(0.5, "rgba(180, 150, 120, 0.08)");
    coreGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, galaxyW * 0.35, galaxyH * 0.85, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 星星
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.speed;
      const twinkle = 0.75 + Math.sin(s.phase) * 0.25;
      ctx.globalAlpha = s.alpha * twinkle;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // 银河密集细星
    ctx.save();
    ctx.translate(w * 0.5, h * 0.48);
    ctx.rotate(-0.55);
    for (let i = 0; i < 180; i++) {
      const gx = (Math.random() - 0.5) * Math.max(w, h) * 1.1;
      const gy = (Math.random() - 0.5) * Math.min(w, h) * 0.38;
      const r = Math.random() * 0.8 + 0.2;
      ctx.globalAlpha = Math.random() * 0.5 + 0.15;
      ctx.beginPath();
      ctx.arc(gx, gy, r, 0, Math.PI * 2);
      ctx.fillStyle = Math.random() > 0.7 ? "#ffe6bd" : "#cfe0ff";
      ctx.fill();
    }
    ctx.restore();
    ctx.globalAlpha = 1;

    // 流星
    frame++;
    if (frame > 25 && Math.random() < 0.06) {
      spawnMeteor();
      frame = 0;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life -= m.decay;

      if (m.life <= 0 || m.x < -200 || m.x > w + 200 || m.y > h + 200) {
        meteors.splice(i, 1);
        continue;
      }

      const tailX = m.x - Math.cos(m.angle) * m.length * m.dir;
      const tailY = m.y - Math.sin(m.angle) * m.length;

      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
      grad.addColorStop(0.25, `rgba(190, 220, 255, ${m.life * 0.65})`);
      grad.addColorStop(1, "rgba(140, 180, 255, 0)");

      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(m.x, m.y, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${m.life})`;
      ctx.shadowColor = "#9cc5ff";
      ctx.shadowBlur = 10;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
})();