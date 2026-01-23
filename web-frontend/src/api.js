const API_BASE = "http://127.0.0.1:8000";

export function getAccessToken() {
  return localStorage.getItem("access_token");
}
export function getRefreshToken() {
  return localStorage.getItem("refresh_token");
}

export function setTokens({ access, refresh }) {
  localStorage.setItem("access_token", access);
  localStorage.setItem("refresh_token", refresh);
}

export function clearTokens() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}

export async function login(username, password) {
  const res = await fetch(`${API_BASE}/api/token/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("Błędny login lub hasło");
  const data = await res.json();
  setTokens(data);
  return data;
}

export async function registerUser({ username, password, email = "" }) {
  const res = await fetch(`${API_BASE}/api/users/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, email }),
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Register failed: ${res.status} ${txt}`);
  }

  return res.json().catch(() => ({}));
}

export async function apiFetch(path, options = {}) {
  const headers = options.headers ? { ...options.headers } : {};
  const token = getAccessToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // 204 No Content (np. like toggle)
  if (res.status === 204) return null;

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    // dorzucamy status żeby łatwiej obsłużyć walidacje 400 w UI:
    const err = new Error(`HTTP ${res.status} ${res.statusText} ${txt}`);
    err.status = res.status;
    err.details = txt;
    throw err;
  }

  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) return res.json();
  return res.text();
}

// POSTS
export async function getPosts(pagePath = "/api/posts/") {
  return apiFetch(pagePath);
}

export async function getPost(postId) {
  return apiFetch(`/api/posts/${postId}/`);
}

export async function createPost({ content, file }) {
  const fd = new FormData();
  fd.append("content", content);
  if (file) fd.append("attachments", file);

  const token = getAccessToken();
  const res = await fetch(`${API_BASE}/api/posts/`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: fd,
  });

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Create post failed: ${res.status} ${txt}`);
  }
  return res.json().catch(() => ({}));
}

// LIKE toggle: POST /api/posts/<id>/like/
export async function likePost(postId) {
  return apiFetch(`/api/posts/${postId}/like/`, { method: "POST" });
}

// COMMENTS: POST /api/comments/ z polem relatedPost (tak masz w JSON)
export async function addComment({ postId, content }) {
  return apiFetch(`/api/comments/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ relatedPost: postId, content }),
  });
}

/* ============================
   NOWE FUNKCJE (Settings/Profile)
   ============================ */

// PROFILE: pobranie aktualnego usera
// W Twoim backendzie działa endpoint /api/profile/ (list() -> retrieve current user)
export async function getMyProfile() {
  return apiFetch(`/api/profile/`);
}

// UPDATE PROFILE (email/username/password) JSON
export async function updateMyProfileJson(payload) {
  // payload przykłady:
  // { email, username }
  // { password: "nowehaslo" }
  return apiFetch(`/api/profile/0/`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

// UPDATE AVATAR: multipart (tak jak mobilka)
// UWAGA: tutaj mogą być 2 warianty pola - zależy jak serializer jest zrobiony.
// Najpierw próbujemy "userprofile.image" (jak w mobilce), a jeśli backend zwróci 400,
// to wtedy powiesz mi błąd i damy drugi wariant.
export async function updateMyAvatar(file) {
  const fd = new FormData();
  fd.append("userprofile.image", file);

  return apiFetch(`/api/profile/0/`, {
    method: "PUT",
    body: fd,
  });
}

// LOGOUT: blacklist refresh token
export async function logoutApi() {
  const refresh = getRefreshToken();
  if (!refresh) return;

  // w backendzie masz: path('api/logout/', api_views.Logout.as_view()
  return apiFetch(`/api/logout/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refresh }),
  });
}
