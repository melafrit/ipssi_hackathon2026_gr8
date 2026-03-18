import api from "./apiService";

export function loginUser(email, password) {
  return api.post("/auth/login", { email, password });
}

export function registerUser(nom, prenom, email, password) {
  return api.post("/auth/register", { nom, prenom, email, password });
}

export function getCurrentUser() {
  return api.get("/auth/me");
}
