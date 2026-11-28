/* 作品渲染逻辑。加作品不需要改这个文件，改 works.json 就行。 */

const TYPE_LABEL = { video: "视频", image: "图像", text: "文字", code: "代码" };

const grid = document.getElementById("grid");
const dlg = document.getElementById("detail");
const dlgTitle = document.getElementById("dlg-title");
const dlgBody = document.getElementById("dlg-body");
const countEl = document.getElementById("work-count");

function isLive(status = "") {
  return /完成|已发布|上线|已归档/.test(status);
}

function cardEl(item) {
  const btn = document.createElement("button");
  btn.className = "card";
  btn.type = "button";
  btn.setAttribute("aria-label", `查看作品：${item.title}`);

  const status = item.status || "";
  const meta = [TYPE_LABEL[item.type] || item.type, item.year]
    .filter(Boolean)
    .join(" · ");

  btn.innerHTML = `
    <div class="thumb">
      <img src="${item.cover || ""}" alt="" loading="lazy" decoding="async">
      ${status ? `<span class="badge${isLive(status) ? " is-live" : ""}">${status}</span>` : ""}
    </div>
    <div class="card-body">
      <p class="card-title">${item.title || "未命名"}</p>
      <p class="card-meta">${meta}</p>
      ${item.desc ? `<p class="card-desc">${item.desc}</p>` : ""}
    </div>
  `;

  btn.addEventListener("click", () => openDetail(item));
  return btn;
}

function mediaEl(item) {
  if (!item.media) {
    return `<div class="dlg-empty">作品尚未发布</div>`;
  }
  if (item.type === "video") {
    return `<video src="${item.media}" controls playsinline preload="metadata"
      ${item.cover ? `poster="${item.cover}"` : ""}></video>`;
  }
  if (item.type === "image") {
    return `<img src="${item.media}" alt="${item.title || ""}" loading="lazy">`;
  }
  return `<div class="dlg-empty">${TYPE_LABEL[item.type] ? "此类型用正文展示" : "无媒体"}</div>`;
}

function openDetail(item) {
  const meta = [TYPE_LABEL[item.type] || item.type, item.year, item.status]
    .filter(Boolean)
    .join(" · ");

  dlgTitle.textContent = item.title || "未命名";
  dlgBody.innerHTML = `
    <div class="dlg-media">${mediaEl(item)}</div>
    ${item.desc ? `<p class="dlg-desc">${item.desc}</p>` : ""}
    ${meta ? `<p class="card-meta" style="margin-bottom:.9rem">${meta}</p>` : ""}
    ${
      Array.isArray(item.tags) && item.tags.length
        ? `<ul class="dlg-tags">${item.tags.map((t) => `<li>${t}</li>`).join("")}</ul>`
        : ""
    }
  `;
  dlg.showModal();
}

// 点遮罩关闭
dlg.addEventListener("click", (e) => {
  if (e.target === dlg) dlg.close();
});

async function init() {
  let items = [];
  try {
    const res = await fetch("works.json", { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    items = await res.json();
  } catch (err) {
    grid.innerHTML =
      '<p class="hint">works.json 没读到。直接双击 index.html 会被浏览器拦截，' +
      "请在 site 目录下执行 python -m http.server 8000 再访问 localhost:8000。</p>";
    return;
  }

  if (!items.length) {
    grid.innerHTML = '<p class="hint">还没有作品。在 works.json 里加第一条即可。</p>';
    return;
  }

  const frag = document.createDocumentFragment();
  items.forEach((it) => frag.appendChild(cardEl(it)));
  grid.appendChild(frag);

  if (countEl) {
    const active = items.filter((it) => !isLive(it.status)).length;
    countEl.parentElement.innerHTML =
      `<span class="dot"></span>作品整理中 · ${active} 项进行中`;
  }
}

init();
