import { getPosts, esc } from "./db.js";
const grid = document.getElementById("postsGrid");
const searchInput = document.getElementById("searchInput");
const chips = document.getElementById("chips");
let posts = [], category = "all";
function updateStats(all) {
  document.getElementById("statTotal").textContent = all.length;
  document.getElementById("statArticles").textContent = all.filter((p) => p.category === "مقالات").length;
  document.getElementById("statEvents").textContent = all.filter((p) => p.category === "ندوات").length;
  document.getElementById("statLit").textContent = all.filter((p) => p.category === "أدب").length;
}
function render() {
  const q = searchInput.value.trim().toLowerCase();
  const list = posts.filter((p) => {
    const okCat = category === "all" || p.category === category;
    const okQ = !q || p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q) || (p.author || "").toLowerCase().includes(q);
    return okCat && okQ;
  });
  grid.innerHTML = list.length ? list.map((p) => `
    <article class="card glass">
      <span class="tag">${esc(p.category)}</span>
      <h3>${esc(p.title)}</h3>
      <p class="muted">${esc(p.summary)}</p>
      <div class="muted">${esc(p.author || "")} • ${esc(p.date || "")}</div>
      <a class="btn" href="post.html?id=${encodeURIComponent(p.id)}">قراءة المادة</a>
    </article>
  `).join("") : `<article class="card glass"><p class="muted">لا توجد مواد مطابقة.</p></article>`;
}
chips.addEventListener("click", (e) => {
  const btn = e.target.closest(".chip");
  if (!btn) return;
  category = btn.dataset.cat;
  chips.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c === btn));
  render();
});
searchInput.addEventListener("input", render);
posts = await getPosts();
updateStats(posts);
render();
