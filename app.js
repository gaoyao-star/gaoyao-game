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
    alert("高尧的资源网站\n\n这里是关于我们的说明介绍...\n\n可以随便修改这段文字。");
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
    if (e.key === "Escape") closeModal(); 
  });

  // 🐛 启动小虫子
  initCrawler();

  // ❄️ 启动下雪特效
  initSnow();

  render();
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
  const fullImageSrc = it.image || it.thumb; 
  if (fullImageSrc) { img.src = fullImageSrc; img.hidden = false; } 
  else { img.hidden = true; }
  
  $("m-tags").innerHTML = (it.tags || []).map((t) => `<span class="tag">${escapeHtml(t)}</span>`).join("");
    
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

// ==========================================
// 🐛 核心动画：让小虫子爬来爬去
// ==========================================
function initCrawler() {
  const zone = $("crawler-zone");
  const bug = $("crawler");
  if (!zone || !bug) return;

  let posX = 0;
  let direction = 1; 
  const speed = 1.5; 
  
  bug.classList.add("facing-right");

  function move() {
    const maxX = zone.clientWidth - bug.clientWidth;
    if (posX >= maxX) {
      direction = -1;
      bug.classList.remove("facing-right");
      bug.classList.add("facing-left");
    } else if (posX <= 0) {
      direction = 1;
      bug.classList.remove("facing-left");
      bug.classList.add("facing-right");
    }
    posX += speed * direction;
    if (posX < 0) posX = 0;
    if (posX > maxX) posX = maxX;
    bug.style.left = `${posX}px`;
    requestAnimationFrame(move);
  }
  requestAnimationFrame(move);
}

// ==========================================
// ❄️ 核心动画：生成下雪特效
// ==========================================
function initSnow() {
  const snowLayer = $("snow-layer");
  if (!snowLayer) return;

  const count = 50; // 雪花数量

  for (let i = 0; i < count; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake";
    
    // 随机大小 (1px - 3.5px)
    const size = Math.random() * 2.5 + 1;
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    
    // 随机水平位置
    flake.style.left = `${Math.random() * 100}%`;
    
    // 随机透明度 (0.3 - 0.8)
    flake.style.opacity = Math.random() * 0.5 + 0.3;
    
    // 随机下落时间 (3s - 7s)
    const duration = Math.random() * 4 + 3;
    flake.style.animationDuration = `${duration}s`;
    
    // 随机延迟，负值让页面刚加载时就已经有雪花在各个位置，不用等
    const delay = Math.random() * 5;
    flake.style.animationDelay = `-${delay}s`;
    
    snowLayer.appendChild(flake);
  }
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}

init();