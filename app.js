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

  $("prev-btn").addEventListener("click", () => {
    if (state.currentPage > 1) { state.currentPage--; render(); }
  });
  $("next-btn").addEventListener("click", () => {
    if (state.currentPage < getTotalPages()) { state.currentPage++; render(); }
  });

  $("modal-close").addEventListener("click", closeModal);
  $("modal-backdrop").addEventListener("click", closeModal); 
  
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeAboutModal();
    }
  });

  initCrawler();
  initSnow();

  render();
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
  const startIdx = (state.currentPage - 1) * state.pageSize;
  const pageItems = allItems.slice(startIdx, startIdx + state.pageSize);

  $("count-text").textContent = `共 ${allItems.length} 项`;
  $("page-info").textContent = `第 ${state.currentPage} 页 / 共 ${totalPages} 页`;
  $("prev-btn").disabled = state.currentPage === 1;
  $("next-btn").disabled = state.currentPage === totalPages;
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

  window.scrollTo({ top: 0, behavior: 'smooth' });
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

function initCrawler() {
  const zone = $("crawler-zone");
  const butterfly = $("crawler");
  if (!zone || !butterfly) return;

  let time = Math.random() * 100; 
  let posX = 0;
  let direction = 1; 
  const speed = 0.6; 
  const amplitude = 8; 

  butterfly.classList.add("facing-right");

  function move() {
    time += 0.03; 
    const maxX = zone.clientWidth - butterfly.clientWidth;
    
    if (posX >= maxX) {
      direction = -1;
      butterfly.classList.remove("facing-right");
      butterfly.classList.add("facing-left");
    } else if (posX <= 0) {
      direction = 1;
      butterfly.classList.remove("facing-left");
      butterfly.classList.add("facing-right");
    }

    posX += speed * direction;
    if (posX < 0) posX = 0;
    if (posX > maxX) posX = maxX;

    const posY = Math.sin(time) * amplitude;

    butterfly.style.left = `${posX}px`;
    butterfly.style.bottom = `${5 + posY}px`; 

    requestAnimationFrame(move);
  }
  requestAnimationFrame(move);
}

// ==========================================
// ❄️ 全新冰晶雪花：散落悬浮 + 旋转飘落
// ==========================================
function initSnow() {
  const snowLayer = $("snow-layer");
  if (!snowLayer) return;

  // 1. 生成 18 个散落在四周的悬浮冰晶（参考截图效果）
  const floatingCount = 18;
  for (let i = 0; i < floatingCount; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake floating";
    
    const size = Math.random() * 14 + 12; // 12px ~ 26px 清晰可见的晶体
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 95}%`;
    flake.style.top = `${Math.random() * 75 + 5}%`;
    flake.style.opacity = Math.random() * 0.4 + 0.45;
    flake.style.animationDuration = `${Math.random() * 2 + 3}s, ${Math.random() * 8 + 10}s`;
    flake.style.animationDelay = `-${Math.random() * 3}s, -${Math.random() * 10}s`;
    
    snowLayer.appendChild(flake);
  }

  // 2. 生成 28 个飘落旋转的冰晶雪花
  const fallingCount = 28;
  for (let i = 0; i < fallingCount; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake";
    
    const size = Math.random() * 14 + 11; // 11px ~ 25px
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.opacity = Math.random() * 0.4 + 0.5;
    
    const fallDuration = Math.random() * 5 + 5; // 5s ~ 10s 慢慢飘落
    const spinDuration = Math.random() * 6 + 6;
    flake.style.animationDuration = `${fallDuration}s, ${spinDuration}s`;
    flake.style.animationDelay = `-${Math.random() * 6}s, -${Math.random() * 6}s`;
    
    snowLayer.appendChild(flake);
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}

init();
