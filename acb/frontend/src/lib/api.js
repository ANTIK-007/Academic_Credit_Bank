// Local dev: leave VITE_API_URL unset and Vite proxies /api and /uploads to the backend.
// Vercel: set VITE_API_URL to the Render backend URL, e.g. https://acb-backend.onrender.com
const ORIGIN = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
const BASE = `${ORIGIN}/api`;
/** Absolute URL for backend-served files such as claim documents ("/uploads/..."). */
export const fileUrl = (path) => (path ? ORIGIN + path : path);
export const getToken = () => localStorage.getItem("acb_token");

async function request(path, { method = "GET", body, form } = {}) {
  const headers = {};
  const t = getToken();
  if (t) headers.Authorization = `Bearer ${t}`;
  let payload;
  if (form) payload = form;
  else if (body) { headers["Content-Type"] = "application/json"; payload = JSON.stringify(body); }
  let res;
  try { res = await fetch(BASE + path, { method, headers, body: payload }); }
  catch { throw new Error("Cannot reach the server. Please check your connection and try again."); }
  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }
  if (!res.ok) {
    const d = data?.detail;
    const msg = typeof d === "string" ? d : d?.message || (Array.isArray(d) ? d.map((x) => `${x.loc?.slice(-1)[0]}: ${x.msg}`).join(", ") : "Something went wrong");
    const err = new Error(msg);
    err.status = res.status; err.steps = d?.steps;
    throw err;
  }
  return data;
}

export const api = {
  get: (p) => request(p),
  post: (p, body) => request(p, { method: "POST", body }),
  postForm: (p, form) => request(p, { method: "POST", form }),
};
