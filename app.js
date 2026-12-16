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
  initSnow();
  initMatrixRain();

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

  if (cur > 1) {
    container.appendChild(createBtn("‹", () => goTo(cur - 1)));
  }

  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    if (cur <= 3) {
      pages.push(1, 2, 3, 4, "...", totalPages);
    } else if (cur >= totalPages - 2) {
      pages.push(1, "...", totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
    } else {
      pages.push(1, "...", cur - 1, cur, cur + 1, "...", totalPages);
    }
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
      if (p !== cur) {
        btn.addEventListener("click", () => goTo(p));
      }
      container.appendChild(btn);
    }
  });

  container.appendChild(createBtn("›", () => goTo(cur + 1), "page-btn-new", cur === totalPages));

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
  if (it.link) { link.href = it.link; link.hidden = false; } 
  else { link.hidden = true; }

  // 👇 动态加载该资源的专属留言
  loadGiscus(it);
  
  $("modal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("modal").hidden = true;
  document.body.style.overflow = "";
  clearGiscus();
}

// ==========================================
// 💬 弹窗内动态加载 Giscus 留言
// ==========================================
function loadGiscus(it) {
  const container = $("giscus-container");
  if (!container) return;

  // 用 资源id 或 标题 作为唯一标识
  const term = it.id ? String(it.id) : (it.title || "unknown");

  container.innerHTML = "";

  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";

  script.setAttribute("data-repo", "gaoyao-star/gaoyao-game");
  script.setAttribute("data-repo-id", "R_kgDOWMY_Ag");
  script.setAttribute("data-category", "Announcements");
  script.setAttribute("data-category-id", "DIC_kwDOWMY_As4DNgyx");

  // 👇 核心：按资源专属 term 匹配讨论帖
  script.setAttribute("data-mapping", "specific");
  script.setAttribute("data-term", term);

  script.setAttribute("data-strict", "0");
  script.setAttribute("data-reactions-enabled", "1");
  script.setAttribute("data-emit-metadata", "0");
  script.setAttribute("data-input-position", "bottom");
  script.setAttribute("data-theme", "transparent_dark");
  script.setAttribute("data-lang", "zh-CN");

  container.appendChild(script);
}

function clearGiscus() {
  const container = $("giscus-container");
  if (container) {
    container.innerHTML = "";
  }
}

function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function escapeAttr(s = "") { return escapeHtml(s); }

function initSnow() {
  const snowLayer = $("snow-layer");
  if (!snowLayer) return;

  const floatingCount = 18;
  for (let i = 0; i < floatingCount; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake floating";
    const size = Math.random() * 14 + 12;
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 95}%`;
    flake.style.top = `${Math.random() * 75 + 5}%`;
    flake.style.opacity = Math.random() * 0.4 + 0.45;
    flake.style.animationDuration = `${Math.random() * 2 + 3}s, ${Math.random() * 8 + 10}s`;
    flake.style.animationDelay = `-${Math.random() * 3}s, -${Math.random() * 10}s`;
    snowLayer.appendChild(flake);
  }

  const fallingCount = 28;
  for (let i = 0; i < fallingCount; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake";
    const size = Math.random() * 14 + 11;
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.opacity = Math.random() * 0.4 + 0.5;
    const fallDuration = Math.random() * 5 + 5;
    const spinDuration = Math.random() * 6 + 6;
    flake.style.animationDuration = `${fallDuration}s, ${spinDuration}s`;
    flake.style.animationDelay = `-${Math.random() * 6}s, -${Math.random() * 6}s`;
    snowLayer.appendChild(flake);
  }
}

function initMatrixRain() {
  const canvas = $("matrix-bg");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  const chars = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ$+-*/=%\"'#&_(),.;:?!\\|{}<>[]^~";
  const fontSize = 18;
  let columns = 0;
  let drops = [];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    columns = Math.floor(canvas.width / fontSize);
    drops = [];
    for (let i = 0; i < columns; i++) {
      drops[i] = Math.floor(Math.random() * (canvas.height / fontSize));
    }
  }
// 强制同步 Giscus 主题为暗色，解决移动端变白问题
window.addEventListener("message", (event) => {
  if (event.origin !== "https://giscus.app") return;
  if (!(typeof event.data === "object" && event.data.giscus)) return;

  const giscusData = event.data.giscus;
  // 当 Giscus 首次加载完成时，强制发送暗色主题指令
  if ("resizeHeight" in giscusData) {
    const frame = document.querySelector(".giscus-frame");
    if (frame && frame.contentWindow) {
      frame.contentWindow.postMessage(
        { giscus: { setConfig: { theme: "dark" } } },
        "https://giscus.app"
      );
    }
  }
});
  resize();
  window.addEventListener("resize", resize);

  let lastTime = 0;
  const interval = 45;

  function draw(timestamp) {
    if (timestamp - lastTime >= interval) {
      lastTime = timestamp;

      ctx.fillStyle = "rgba(1, 5, 2, 0.14)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.font = `bold ${fontSize}px monospace`;

      for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        const x = i * fontSize;
        const y = drops[i] * fontSize;

        const rand = Math.random();
        if (rand > 0.94) {
          ctx.fillStyle = "#e8ffef";
          ctx.shadowColor = "#00ff66";
          ctx.shadowBlur = 8;
        } else if (rand > 0.6) {
          ctx.fillStyle = "#33ff77";
          ctx.shadowColor = "#00cc44";
          ctx.shadowBlur = 4;
        } else {
          ctx.fillStyle = "#0f8a38";
          ctx.shadowBlur = 0;
        }

        ctx.fillText(text, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
          drops[i] = 0;
        }
        drops[i]++;
      }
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
