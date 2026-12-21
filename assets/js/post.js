import { getPosts, esc } from "./db.js";
const box = document.getElementById("articleBox");
const id = new URLSearchParams(location.search).get("id");
const posts = await getPosts();
const post = posts.find((p) => String(p.id) === String(id)) || posts[0];
if (!post) {
  box.innerHTML = `<p class="muted">المادة غير متوفرة.</p>`;
} else {
  document.title = `${post.title} — مجلس أجواء`;
  box.innerHTML = `
    <span class="tag">${esc(post.category)}</span>
    <h1>${esc(post.title)}</h1>
    <div class="muted">${esc(post.author || "")} • ${esc(post.date || "")}</div>
    <p class="muted">${esc(post.summary)}</p>
    <hr style="border:0;border-top:1px solid var(--border)" />
    <div class="article-body">${esc(post.body || "")}</div>
    <div><a class="btn" href="index.html">العودة للرئيسية</a></div>
  `;
}
