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
  // 🎵 启动 8-bit 背景音乐
  initMusic();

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
// 🐛 爬虫动画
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
// ❄️ 下雪特效
// ==========================================
function initSnow() {
  const snowLayer = $("snow-layer");
  if (!snowLayer) return;

  const count = 50; 

  for (let i = 0; i < count; i++) {
    const flake = document.createElement("div");
    flake.className = "snowflake";
    
    const size = Math.random() * 2.5 + 1;
    flake.style.width = `${size}px`;
    flake.style.height = `${size}px`;
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.opacity = Math.random() * 0.5 + 0.3;
    
    const duration = Math.random() * 4 + 3;
    flake.style.animationDuration = `${duration}s`;
    
    const delay = Math.random() * 5;
    flake.style.animationDelay = `-${delay}s`;
    
    snowLayer.appendChild(flake);
  }
}

// ==========================================
// 🎵 核心功能：纯代码生成 8-bit 背景音乐
// ==========================================
let audioCtx = null;
let isMusicPlaying = false;
let musicTimer = null;
let noteIndex = 0;

// 简单的 8-bit 乐谱 (频率, 持续时间倍数)
// 这是一段经典的复古游戏循环旋律
const melody = [
  { f: 523.25, d: 1 }, { f: 523.25, d: 1 }, { f: 783.99, d: 1 }, { f: 783.99, d: 1 }, // C5 C5 G5 G5
  { f: 880.00, d: 1 }, { f: 880.00, d: 1 }, { f: 783.99, d: 2 },                         // A5 A5 G5
  { f: 698.46, d: 1 }, { f: 698.46, d: 1 }, { f: 659.25, d: 1 }, { f: 659.25, d: 1 }, // F5 F5 E5 E5
  { f: 587.33, d: 1 }, { f: 587.33, d: 1 }, { f: 523.25, d: 2 },                         // D5 D5 C5
  { f: 783.99, d: 1 }, { f: 783.99, d: 1 }, { f: 698.46, d: 1 }, { f: 698.46, d: 1 }, // G5 G5 F5 F5
  { f: 659.25, d: 1 }, { f: 659.25, d: 1 }, { f: 587.33, d: 2 },                         // E5 E5 D5
  { f: 783.99, d: 1 }, { f: 783.99, d: 1 }, { f: 698.46, d: 1 }, { f: 698.46, d: 1 }, // G5 G5 F5 F5
  { f: 659.25, d: 1 }, { f: 659.25, d: 1 }, { f: 587.33, d: 2 }                          // E5 E5 D5
];

const tempo = 150; // 速度 (毫秒/拍)
const noteLength = 60000 / tempo / 2; // 单拍时长

function initMusic() {
  const btn = $("music-btn");
  if (!btn) return;

  btn.addEventListener("click", () => {
    if (!audioCtx) {
      // 初始化 Web Audio API
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }
    
    if (isMusicPlaying) {
      stopMusic();
      btn.classList.remove("playing");
    } else {
      startMusic();
      btn.classList.add("playing");
    }
  });

  // 尝试在用户第一次点击网页时自动开始
  const playOnFirstClick = () => {
    if (!isMusicPlaying && !audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      startMusic();
      btn.classList.add("playing");
    }
    document.removeEventListener("click", playOnFirstClick);
  };
  document.addEventListener("click", playOnFirstClick);
}

function startMusic() {
  if (!audioCtx) return;
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  isMusicPlaying = true;
  noteIndex = 0;
  playNextNote();
}

function stopMusic() {
  isMusicPlaying = false;
  clearTimeout(musicTimer);
}

function playNextNote() {
  if (!isMusicPlaying) return;

  const note = melody[noteIndex];
  const duration = note.d * noteLength;

  // 创建一个振荡器 (Oscillator)
  const osc = audioCtx.createOscillator();
  // 创建一个增益节点 (用来控制音量和防止爆音)
  const gain = audioCtx.createGain();

  // 设置波形：'square' 会产生经典的 8-bit 像素音色
  osc.type = "square";
  osc.frequency.value = note.f;

  // 设置音量和包络 (Attack & Release)
  gain.gain.setValueAtTime(0, audioCtx.currentTime);
  gain.gain.linearRampToValueAtTime(0.05, audioCtx.currentTime + 0.05); // 渐入
  gain.gain.setValueAtTime(0.05, audioCtx.currentTime + duration / 1000 - 0.05);
  gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + duration / 1000); // 渐出

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + duration / 1000);

  noteIndex = (noteIndex + 1) % melody.length;

  // 循环播放下一个音符
  musicTimer = setTimeout(playNextNote, duration);
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}

init();