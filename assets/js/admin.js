import { getPosts, savePosts, getSiteConfig, saveSiteConfig, applySiteTheme, esc } from "./db.js";

let cfg = await getSiteConfig();
let posts = await getPosts();
applySiteTheme(cfg);

const msg = document.getElementById("msg");
const postsSection = document.getElementById("postsSection");
const siteSection = document.getElementById("siteSection");
const tabPosts = document.getElementById("tabPosts");
const tabSite = document.getElementById("tabSite");

function setTab(which) {
  const isPosts = which === "posts";
  postsSection.hidden = !isPosts;
  siteSection.hidden = isPosts;
  tabPosts.classList.toggle("primary", isPosts);
  tabSite.classList.toggle("primary", !isPosts);
}
tabPosts.addEventListener("click", () => setTab("posts"));
tabSite.addEventListener("click", () => setTab("site"));

const postForm = document.getElementById("postForm");
const catSelect = document.getElementById("postCategory");
const manageList = document.getElementById("manageList");

function fillCategories() {
  const cats = Array.isArray(cfg.categories) && cfg.categories.length ? cfg.categories : ["مقالات", "ندوات", "أدب"];
  catSelect.innerHTML = cats.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join("");
}

function renderList() {
  manageList.innerHTML = posts.map((p) => `
    <article class="card glass">
      <span class="tag">${esc(p.category)}</span>
      <h3>${esc(p.title)}</h3>
      <p class="muted">${esc(p.summary)}</p>
      <div class="row">
        <button class="btn" data-edit="${esc(p.id)}">تعديل</button>
        <button class="btn danger" data-del="${esc(p.id)}">حذف</button>
      </div>
    </article>
  `).join("");

  manageList.querySelectorAll("[data-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = posts.find((x) => String(x.id) === btn.dataset.edit);
      if (!item) return;
      postForm.elements.id.value = item.id;
      postForm.elements.title.value = item.title;
      postForm.elements.author.value = item.author || "";
      postForm.elements.category.value = item.category;
      postForm.elements.summary.value = item.summary;
      postForm.elements.body.value = item.body || "";
      setTab("posts");
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });

  manageList.querySelectorAll("[data-del]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      posts = posts.filter((x) => String(x.id) !== btn.dataset.del);
      await savePosts(posts);
      msg.textContent = "تم حذف المادة.";
      renderList();
    });
  });
}

postForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(postForm);
  const id = String(fd.get("id") || "").trim();
  const item = {
    id: id || `ajwa-${Date.now()}`,
    title: String(fd.get("title") || "").trim(),
    author: String(fd.get("author") || "").trim(),
    category: String(fd.get("category") || "مقالات"),
    summary: String(fd.get("summary") || "").trim(),
    body: String(fd.get("body") || "").trim(),
    date: new Date().toISOString().slice(0, 10)
  };
  const idx = posts.findIndex((x) => String(x.id) === item.id);
  if (idx >= 0) posts[idx] = item; else posts.unshift(item);
  await savePosts(posts);
  postForm.reset(); postForm.elements.id.value = "";
  msg.textContent = "تم حفظ المادة بنجاح.";
  renderList();
});

document.getElementById("resetBtn").addEventListener("click", () => {
  postForm.reset(); postForm.elements.id.value = "";
});

const siteForm = document.getElementById("siteForm");
function fillSiteForm() {
  siteForm.elements.siteName.value = cfg.siteName || "";
  siteForm.elements.tagline.value = cfg.tagline || "";
  siteForm.elements.brandMark.value = cfg.brandMark || "أج";
  siteForm.elements.heroTitle.value = cfg.heroTitle || "";
  siteForm.elements.heroDesc.value = cfg.heroDesc || "";
  siteForm.elements.categories.value = (cfg.categories || []).join(", ");
  siteForm.elements.accent.value = cfg.accent || "#38bdf8";
  siteForm.elements.accent2.value = cfg.accent2 || "#2dd4bf";
  siteForm.elements.sbUrl.value = cfg.supabase?.url || "";
  siteForm.elements.sbKey.value = cfg.supabase?.anonKey || "";
}

siteForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(siteForm);
  const cats = String(fd.get("categories") || "").split(",").map((s) => s.trim()).filter(Boolean);
  cfg = {
    ...cfg,
    siteName: String(fd.get("siteName") || "").trim(),
    tagline: String(fd.get("tagline") || "").trim(),
    brandMark: String(fd.get("brandMark") || "أج").trim(),
    heroTitle: String(fd.get("heroTitle") || "").trim(),
    heroDesc: String(fd.get("heroDesc") || "").trim(),
    categories: cats.length ? cats : ["مقالات", "ندوات", "أدب"],
    accent: String(fd.get("accent") || "#38bdf8"),
    accent2: String(fd.get("accent2") || "#2dd4bf"),
    supabase: {
      url: String(fd.get("sbUrl") || "").trim(),
      anonKey: String(fd.get("sbKey") || "").trim()
    }
  };
  await saveSiteConfig(cfg);
  applySiteTheme(cfg);
  fillCategories();
  msg.textContent = "تم حفظ إعدادات الموقع وتطبيق الألوان.";
});

document.getElementById("resetSiteBtn").addEventListener("click", async () => {
  localStorage.removeItem("ajwa_council_site_v1");
  cfg = await getSiteConfig();
  applySiteTheme(cfg);
  fillSiteForm();
  fillCategories();
  msg.textContent = "تمت استعادة الإعدادات الافتراضية.";
});

document.getElementById("exportAllBtn").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify({ site: cfg, posts }, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "ajwa-backup.json"; a.click(); URL.revokeObjectURL(url);
});

document.getElementById("importFile").addEventListener("change", async (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  try {
    const data = JSON.parse(await file.text());
    if (data.site) { cfg = data.site; await saveSiteConfig(cfg); applySiteTheme(cfg); fillSiteForm(); fillCategories(); }
    if (Array.isArray(data.posts)) { posts = data.posts; await savePosts(posts); renderList(); }
    msg.textContent = "تم استيراد النسخة الاحتياطية بنجاح.";
  } catch {
    msg.textContent = "ملف JSON غير صالح.";
  }
});

fillCategories();
fillSiteForm();
renderList();
