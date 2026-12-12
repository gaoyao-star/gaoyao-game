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

  initCrawler();
  initSnow();
  updatePageViews(); // 启动访问量

  render();
}

// ==========================================
// 📈 访问量：最稳的方案（调用开源接口）
// ==========================================
async function updatePageViews() {
  const countEl = $("site_pv");
  if (!countEl) return;

  // 保持最开始的显示是 ...
  countEl.textContent = "...";

  try {
    // 我们请求这个接口，每次访问都会让数字 +1 并返回最新值
    const res = await fetch('https://api.counterapi.dev/v1/gaoyao-site/visits/up');
    const data = await res.json();
    
    if (data && data.count) {
      countEl.textContent = data.count;
    } else {
      throw new Error("数据格式错误");
    }
  } catch (error) {
    console.log("网络受限，启用本地计数");
    // 如果手机/电脑连不上这接口，就用本地数据
    let v = localStorage.getItem("gaoyao_views");
    v = v ? parseInt(v) + 1 : 109;
    localStorage.setItem("gaoyao_views", v);
    countEl.textContent = v;
    countEl.title = "由于网络原因，显示为本地数据";
    countEl.style.color = "#ff7e5f";
  }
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

function initSnow() {
  const snowLayer = $("snow-layer");
  if (!snowLayer) return;

  const count = 50; 
  for (let i = 0; i < count; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake";
    const size = Math.random() * 6 + 3; 
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.opacity = Math.random() * 0.5 + 0.4; 
    const duration = Math.random() * 4 + 3;
    flake.style.animationDuration = `${duration}s`;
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
