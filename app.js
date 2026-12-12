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
  handlePageViews(); // 👈 启动访问量处理

  render();
}

// ==========================================
// 📈 访问量逻辑：优先真实全网，失败降级本地
// ==========================================
function handlePageViews() {
  const bsContainer = $("busuanzi_container_site_pv");
  const localContainer = $("local_views");
  const localCount = $("local_value_site_pv");

  let tries = 0;
  // 轮询检测全网接口是否加载成功
  const timer = setInterval(() => {
    tries++;
    const bsValue = $("busuanzi_value_site_pv");
    
    // 如果数字变了（不再是 "..."），说明真实数据回来了
    if (bsValue && bsValue.textContent !== "..." && bsValue.textContent.trim() !== "") {
      bsContainer.style.display = "inline-block";
      localContainer.style.display = "none";
      clearInterval(timer);
    }
    
    // 等了 2 秒还没出来，就说明接口被墙了，启用本地保底
    if (tries > 20) {
      bsContainer.style.display = "none";
      localContainer.style.display = "inline-block";
      
      let visits = localStorage.getItem("gaoyao_visits");
      if (visits) {
        visits = parseInt(visits, 10) + 1;
      } else {
        visits = 108;
      }
      localStorage.setItem("gaoyao_visits", visits);
      localCount.textContent = visits;
      
      clearInterval(timer);
    }
  }, 100);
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
