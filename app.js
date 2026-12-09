const state = {
  data: null,
  items: [],
  category: "全部",
  keyword: "",
};

const $ = (id) => document.getElementById(id);

async function init() {
  try {
    const res = await fetch("items.json", { cache: "no-cache" });
    if (!res.ok) throw new Error("items.json 加载失败");
    state.data = await res.json();
  } catch (err) {
    console.error(err);
    $("grid").innerHTML = `<p class="empty">内容加载失败：${err.message}</p>`;
    return;
  }

  const d = state.data;
  state.items = d.items || [];
  $("site-title").textContent = d.title || "我的云盘";
  $("site-subtitle").textContent = d.subtitle || "";
  document.title = d.title || "我的云盘";

  renderCategories(d.categories || ["全部"]);
  render();

  $("search").addEventListener("input", (e) => {
    state.keyword = e.target.value.trim().toLowerCase();
    render();
  });

  $("modal-close").addEventListener("click", closeModal);
  $("modal").addEventListener("click", (e) => {
    if (e.target === $("modal")) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

function renderCategories(cats) {
  const nav = $("categories");
  nav.innerHTML = "";
  cats.forEach((cat) => {
    const btn = document.createElement("button");
    btn.className = "chip" + (cat === state.category ? " active" : "");
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      state.category = cat;
      document.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      btn.classList.add("active");
      render();
    });
    nav.appendChild(btn);
  });
}

function filtered() {
  const { items, category, keyword } = state;
  return items.filter((it) => {
    const inCat = category === "全部" || it.category === category;
    if (!inCat) return false;
    if (!keyword) return true;
    const hay = [it.title, it.intro, it.category, ...(it.tags || [])]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return hay.includes(keyword);
  });
}

function render() {
  const grid = $("grid");
  const list = filtered();
  grid.innerHTML = "";
  $("empty").hidden = list.length !== 0;
  $("count").textContent = `共 ${list.length} 项`;

  list.forEach((it) => {
    const card = document.createElement("article");
    card.className = "card";
    card.tabIndex = 0;
    
    card.innerHTML = `
      ${it.thumb
        ? `<img class="card-thumb" src="${escapeAttr(it.thumb)}" alt="${escapeAttr(it.title)}" loading="lazy" />`
        : `<div class="card-thumb placeholder">▧</div>`}
      <div class="card-body">
        <h3>${escapeHtml(it.title)}</h3>
        <p>${escapeHtml(it.intro || "")}</p>
      </div>
    `;
    card.addEventListener("click", () => openModal(it));
    grid.appendChild(card);
  });
}

function openModal(it) {
  $("m-title").textContent = it.title || "";
  $("m-intro").textContent = it.intro || "";
  
  const img = $("m-thumb");
  // 👇 我们读取大图
  const fullImageSrc = it.image || it.thumb; 
  
  // 🔥 加上这行，按 F12 看控制台，看看它到底读了什么！
  console.log("当前弹窗读取的图片路径是：", fullImageSrc);

  if (fullImageSrc) {
    img.src = fullImageSrc;
    img.alt = it.title || "";
    img.hidden = false;
  } else {
    img.hidden = true;
  }
  
  const tags = $("m-tags");
  tags.innerHTML = (it.tags || [])
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");
  const link = $("m-link");
  if (it.link) {
    link.href = it.link;
    link.hidden = false;
  } else {
    link.hidden = true;
  }
  $("modal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  $("modal").hidden = true;
  document.body.style.overflow = "";
}

function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}
function escapeAttr(s = "") { return escapeHtml(s); }

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(console.error);
  });
}

init();