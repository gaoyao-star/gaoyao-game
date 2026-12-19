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
    if (!res.ok) throw new Error("items.json 加载失败");
    state.data = await res.json();
  } catch (err) {
    console.error(err);
    // 如果 JS 加载失败，保留静态 HTML 内容，不清空，只在顶部加个提示
    const grid = $("grid");
    if (grid) {
      const tip = document.createElement("p");
      tip.className = "empty";
      tip.style.color = "#ffb84d";
      tip.style.padding = "10px";
      tip.textContent = "动态数据加载失败，当前显示静态列表。请检查网络后刷新。";
      grid.prepend(tip);
    }
    return;
  }

  state.items = state.data.items || [];

  // 分类切换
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

  // 关于我们弹窗
  const aboutBtn = $("about-btn");
  if (aboutBtn) {
    aboutBtn.addEventListener("click", (e) => {
      e.preventDefault();
      $("about-modal").hidden = false;
      document.body.style.overflow = "hidden";
    });
  }
  if ($("about-close")) $("about-close").addEventListener("click", closeAboutModal);
  if ($("about-backdrop")) $("about-backdrop").addEventListener("click", closeAboutModal);

  // 复制邮箱
  if ($("copy-email-btn")) {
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
  }

  // 搜索
  if ($("search")) {
    $("search").addEventListener("input", (e) => {
      state.keyword = e.target.value.trim().toLowerCase();
      state.currentPage = 1;
      render();
    });
  }

  // 弹窗关闭
  if ($("modal-close")) $("modal-close").addEventListener("click", closeModal);
  if ($("modal-backdrop")) $("modal-backdrop").addEventListener("click", closeModal);

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeModal();
      closeAboutModal();
    }
  });

  if ($("site-main-title")) {
    // 标题解码可以留给 home.js 或简单跳过
  }

  render();
}

function closeAboutModal() {
  const m = $("about-modal");
  if (m) m.hidden = true;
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
  if (!grid) return;

  const allItems = filteredItems();
  const totalPages = getTotalPages();

  if (state.currentPage > totalPages) state.currentPage = totalPages;
  if (state.currentPage < 1) state.currentPage = 1;

  const startIdx = (state.currentPage - 1) * state.pageSize;
  const pageItems = allItems.slice(startIdx, startIdx + state.pageSize);

  if ($("count-text")) $("count-text").textContent = `共 ${allItems.length} 项`;
  if ($("empty")) $("empty").hidden = allItems.length !== 0;

  grid.innerHTML = "";
  pageItems.forEach((it) => {
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      ${it.thumb
        ? `<img class="card-thumb" src="${escapeAttr(it.thumb)}" alt="${escapeAttr(it.title)}" loading="lazy" />`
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

  container.appendChild(createBtn("‹", () => goTo(cur - 1), "page-btn-new", cur === 1));

  const pages = [];
  if (totalPages <= 4) {
    for (let i = 1; i <= totalPages; i++) pages.push(i);
  } else {
    pages.push(1);
    if (cur > 3) pages.push("...");

    let start = Math.max(2, cur - 1);
    let end = Math.min(totalPages - 1, cur + 1);

    if (cur <= 3) { start = 2; end = 4; }
    else if (cur >= totalPages - 2) { start = totalPages - 3; end = totalPages - 1; }

    for (let i = start; i <= end; i++) pages.push(i);
    if (end < totalPages - 1) pages.push("...");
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
  if (mainImgSrc) {
    img.src = mainImgSrc;
    img.hidden = false;
  } else {
    img.hidden = true;
  }

  $("m-tags").innerHTML = (it.tags || [])
    .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
    .join("");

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
      link.style.display = "inline-flex";
    } else {
      link.hidden = true;
      link.style.display = "none";
    }
  }

  $("modal").hidden = false;
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const m = $("modal");
  if (m) m.hidden = true;
  document.body.style.overflow = "";
}

function escapeHtml(s = "") {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[c]));
}
function escapeAttr(s = "") { return escapeHtml(s); }

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(console.error);
  });
}

init();
