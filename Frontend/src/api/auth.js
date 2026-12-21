const API_ROOT = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

function readCookie(name) {
  const prefix = name + "=";
  const part = document.cookie.split(";").map((value) => value.trim()).find((value) => value.startsWith(prefix));
  return part ? decodeURIComponent(part.slice(prefix.length)) : "";
}

async function request(path, { method = "GET", body } = {}) {
  if (method !== "GET" && !readCookie("csrftoken")) {
    await fetch(API_ROOT + "/auth/session/", { credentials: "include", headers: { Accept: "application/json" } });
  }
  const response = await fetch(API_ROOT + path, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(method !== "GET" && readCookie("csrftoken") ? { "X-CSRFToken": readCookie("csrftoken") } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.detail || "Account service is unavailable. Please try again.");
  return payload;
}

export const getAuthSession = () => request("/auth/session/");
export const signUpWithEmail = (name, email, password) => request("/auth/signup/", { method: "POST", body: { name, email, password } });
export const signInWithEmail = (email, password) => request("/auth/login/", { method: "POST", body: { email, password } });
export const signInWithGoogle = (credential) => request("/auth/google/", { method: "POST", body: { credential } });
export const updateAccountProfile = (profile) => request("/auth/profile/", { method: "PUT", body: profile });
export const signOutFromAccount = () => request("/auth/logout/", { method: "POST", body: {} });
