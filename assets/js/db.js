const KEY = "ajwa_council_items_v1";
export async function getPosts() {
  const local = localStorage.getItem(KEY);
  if (local) {
    try { const parsed = JSON.parse(local); if (Array.isArray(parsed)) return parsed; } catch {}
  }
  const res = await fetch("./data/seed.json");
  const seed = res.ok ? await res.json() : [];
  localStorage.setItem(KEY, JSON.stringify(seed));
  return seed;
}
export async function savePosts(posts) {
  localStorage.setItem(KEY, JSON.stringify(posts));
}
export function esc(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}
