const state = {
  data: null,
  items: [],
  category: "全部",
  keyword: "",
  currentPage: 1,
  pageSize: 20
};

const $ = (id) => document.getElementById(id);

async function init() {
  try {
    const res = await fetch("items.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("加载失败");
    state.data = await res.json();
  } catch (err) {
    console.error(err);
    $("grid").innerHTML = `<p class="empty">数据加载失败，请检查 items.json</p>`;
    return;
  }

  state.items = state.data.items || [];
  
  document.querySelectorAll(".nav-item[data-cat]").forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      document.querySelectorAll(".nav-item").forEach(el => el.classList.remove("active"));
      link.classList.add("active");
      state.category = link.getAttribute("data-cat");
      state.currentPage = 1;
      render();
    });
  });

  $("about-btn").addEventListener("click", (e) => {
    e.preventDefault();
    $("about-modal").hidden = false;
    document.body.style.overflow = "hidden";
  });

  $("about-close").addEventListener("click", closeAboutModal);
  $("about-backdrop").addEventListener("click", closeAboutModal);
  
  $("copy-email-btn").addEventListener("click", () => {
    const email = "shannxi@yeah.net";
    navigator.clipboard.writeText(email).then(() => {
      const btn = $("copy-email-btn");
      btn.textContent = "✅ 邮箱已复制！";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = "一键复制邮箱";
        btn.classList.remove("copied");
      }, 2000);
    });
  });

  $("search").addEventListener("input", (e) => {
    state.keyword = e.target.value.trim().toLowerCase();
    state.currentPage = 1;
    render();
  });

  $("modal-close").addEventListener("click", closeModal);
  $("modal-backdrop").addEventListener("click", closeModal); 
  
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeAboutModal();
    }
  });

  initTitleDecode();
  initStarrySky();

  render();
}

function initTitleDecode() {
  const titleEl = $("site-main-title");
  if (!titleEl) return;
  const finalText = "高尧的资源网站";
  const glyphs = "アイウエオカキクケコ01高尧资源网站XYZ#@$%";
  let iteration = 0;

  const interval = setInterval(() => {
    titleEl.textContent = finalText
      .split("")
      .map((char, index) => {
        if (index < iteration) return finalText[index];
        return glyphs[Math.floor(Math.random() * glyphs.length)];
      })
      .join("");

    if (iteration >= finalText.length) {
      clearInterval(interval);
      titleEl.textContent = finalText;
      titleEl.setAttribute("data-text", finalText);
    }
    iteration += 1 / 2;
  }, 45);
}

function closeAboutModal() {
  $("about-modal").hidden = true;
  document.body.style.overflow = "";
}

function filteredItems() {
  const { items, category, keyword } = state;
  return items.filter((it) => {
    const inCat = category === "全部" || it.category === category;
    if (!inCat) return false;
    if (!keyword) return true;
    const hay = [it.title, it.intro, it.category, ...(it.tags || [])]
      .filter(Boolean).join(" ").toLowerCase();
    return hay.includes(keyword);
  });
}

function getTotalPages() {
  const total = filteredItems().length;
  return Math.max(1, Math.ceil(total / state.pageSize));
}

function render() {
  const grid = $("grid");
  const allItems = filteredItems();
  const totalPages = getTotalPages();
  
  if (state.currentPage > totalPages) state.currentPage = totalPages;
  if (state.currentPage < 1) state.currentPage = 1;

  const startIdx = (state.currentPage - 1) * state.pageSize;
  const pageItems = allItems.slice(startIdx, startIdx + state.pageSize);

  $("count-text").textContent = `共 ${allItems.length} 项`;
  $("empty").hidden = allItems.length !== 0;

  grid.innerHTML = "";
  pageItems.forEach((it) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      ${it.thumb
        ? `<img class="card-thumb" src="${escapeAttr(it.thumb)}" alt="cover" loading="lazy" />`
        : `<div class="card-thumb"></div>`}
      <div class="card-body">
        <h3>${escapeHtml(it.title)}</h3>
        <p>${escapeHtml(it.intro || "")}</p>
      </div>
    `;
    card.addEventListener("click", () => openModal(it));
    grid.appendChild(card);
  });

  renderPagination(totalPages);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ==========================================
// 📄 精简分页：最多3个数字 + 省略号 + 最后一页
// ==========================================
function renderPagination(totalPages) {
  const container = $("pagination");
  if (!container) return;
  container.innerHTML = "";

  const cur = state.currentPage;

  function createBtn(text, onClick, className = "page-btn-new", disabled = false) {
    const btn = document.createElement("button");
    btn.className = className;
    btn.textContent = text;
    if (disabled) btn.disabled = true;
    if (onClick) btn.addEventListener("click", onClick);
    return btn;
  }

  function goTo(p) {
    if (p >= 1 && p <= totalPages && p !== state.currentPage) {
      state.currentPage = p;
      render();
    }
  }

  // 上一页
  container.appendChild(createBtn("‹", () => goTo(cur - 1), "page-btn-new", cur === 1));

  // 生成显示的数字序列：首页、当前附近最多3个、末页，其余用省略号
  const pages = [];
  if (totalPages <= 4) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    // 第一页
    pages.push(1);

    if (cur > 3) pages.push("...");

    // 中间最多保留 3 个（含当前页）
    let start = Math.max(2, cur - 1);
    let end = Math.min(totalPages - 1, cur + 1);

    // 如果当前页靠前或靠后，微调让中间凑齐
    if (cur <= 3) {
      start = 2;
      end = 4;
    } else if (cur >= totalPages - 2) {
      start = totalPages - 3;
      end = totalPages - 1;
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (end < totalPages - 1) pages.push("...");

    // 最后一页
    pages.push(totalPages);
  }

  pages.forEach((p) => {
    if (p === "...") {
      const span = document.createElement("span");
      span.className = "page-ellipsis";
      span.textContent = "...";
      container.appendChild(span);
    } else {
      const btn = document.createElement("button");
      btn.className = "page-num" + (p === cur ? " active" : "");
      btn.textContent = p;
      if (p !== cur) btn.addEventListener("click", () => goTo(p));
      container.appendChild(btn);
    }
  });

  // 下一页
  container.appendChild(createBtn("›", () => goTo(cur + 1), "page-btn-new", cur === totalPages));

  // 跳转
  const jumpBtn = document.createElement("button");
  jumpBtn.className = "page-jump";
  jumpBtn.textContent = "跳转 >>";
  jumpBtn.addEventListener("click", () => {
    jumpBtn.style.display = "none";

    const box = document.createElement("span");
    box.className = "jump-box";
    box.innerHTML = `
      <input type="number" class="jump-input" min="1" max="${totalPages}" value="${cur}" />
      <button class="jump-go">Go</button>
    `;
    container.appendChild(box);

    const input = box.querySelector(".jump-input");
    const goBtn = box.querySelector(".jump-go");
    input.focus();
    input.select();

    const doJump = () => {
      let val = parseInt(input.value, 10);
      if (isNaN(val)) val = cur;
      val = Math.max(1, Math.min(totalPages, val));
      state.currentPage = val;
      render();
    };

    goBtn.addEventListener("click", doJump);
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") doJump();
      if (e.key === "Escape") renderPagination(totalPages);
    });
  });
  container.appendChild(jumpBtn);
}

function openModal(it) {
  $("m-title").textContent = it.title || "未命名";
  $("m-intro").textContent = it.intro || "暂无简介";
  
  const img = $("m-thumb");
  const mainImgSrc = it.image || it.thumb; 
  if (mainImgSrc) { img.src = mainImgSrc; img.hidden = false; } 
  else { img.hidden = true; }
  
  $("m-tags").innerHTML = (it.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
  
  const galleryContainer = $("m-gallery");
  galleryContainer.innerHTML = "";
  
  if (it.gallery && Array.isArray(it.gallery) && it.gallery.length > 0) {
    it.gallery.forEach((src) => {
      const imgNode = document.createElement("img");
      imgNode.src = src;
      imgNode.loading = "lazy";
      galleryContainer.appendChild(imgNode);
    });
    galleryContainer.style.display = "flex";
  } else {
    galleryContainer.style.display = "none";
  }
    
  const link = $("m-link");
  if (link) {
    if (it.link) {
      link.href = it.link;
      link.hidden = false;
      link.style.display = "inline-flex"; // 使用紧凑按钮
    } else {
      link.hidden = true;
      link.style.display = "none";
    }
  }
  
  $("modal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("modal").hidden = true;
  document.body.style.overflow = "";
}

function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escapeAttr(s = "") { return escapeHtml(s); }

// 🌌 深邃星空
//function initStarrySky() {
  const canvas = $("matrix-bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  let width = 0, height = 0;
  let stars = [];
  let meteors = [];

  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
    initStars();
  }

  function initStars() {
    stars = [];
    const count = Math.floor((width * height) / 9000);
    for (let i = 0; i < count; i++) {
      const tier = Math.random();
      let r, baseAlpha, blur;
      if (tier > 0.92) {
        r = Math.random() * 1.1 + 1.2; baseAlpha = 0.85; blur = 6;
      } else if (tier > 0.6) {
        r = Math.random() * 0.8 + 0.7; baseAlpha = 0.65; blur = 3;
      } else {
        r = Math.random() * 0.5 + 0.3; baseAlpha = 0.35; blur = 0;
      }

      const colorRoll = Math.random();
      let color = "#ffffff";
      if (colorRoll > 0.82) color = "#a9c8ff";
      else if (colorRoll > 0.72) color = "#ffeed4";

      stars.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r, baseAlpha, blur, color,
        twinkleSpeed: Math.random() * 0.012 + 0.003,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnMeteor() {
    const startX = Math.random() * width * 0.8 + width * 0.1;
    const startY = Math.random() * height * 0.35;
    const angle = Math.PI * 0.22 + (Math.random() * 0.08 - 0.04);
    const speed = Math.random() * 7 + 9;
    const length = Math.random() * 140 + 90;

    meteors.push({
      x: startX, y: startY,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      angle, length, life: 1,
      decay: Math.random() * 0.011 + 0.008
    });
  }

  resize();
  window.addEventListener("resize", resize);

  let meteorTimer = 0;

  function draw() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      s.phase += s.twinkleSpeed;
      const alpha = Math.max(0.08, Math.min(1, s.baseAlpha + Math.sin(s.phase) * 0.2));

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = alpha;
      if (s.blur > 0) {
        ctx.shadowColor = s.color;
        ctx.shadowBlur = s.blur;
      } else {
        ctx.shadowBlur = 0;
      }
      ctx.fill();
    }
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;

    meteorTimer++;
    if (meteorTimer > 300 && Math.random() < 0.02) {
      spawnMeteor();
      meteorTimer = 0;
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      m.x += m.vx;
      m.y += m.vy;
      m.life -= m.decay;

      if (m.life <= 0 || m.x > width + 200 || m.y > height + 200) {
        meteors.splice(i, 1);
        continue;
      }

      const tailX = m.x - Math.cos(m.angle) * m.length;
      const tailY = m.y - Math.sin(m.angle) * m.length;

      const grad = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      grad.addColorStop(0, `rgba(255, 255, 255, ${m.life})`);
      grad.addColorStop(0.25, `rgba(190, 220, 255, ${m.life * 0.65})`);
      grad.addColorStop(1, "rgba(140, 180, 255, 0)");

      ctx.beginPath();
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.lineCap = "round";
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(m.x, m.y, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${m.life})`;
      ctx.shadowColor = "#9cc5ff";
      ctx.shadowBlur = 8;
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(draw);
  }

  requestAnimationFrame(draw);
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}

init();
