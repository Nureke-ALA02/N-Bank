const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export async function apiRequest(path, options = {}) {
  const token = sessionStorage.getItem("token");

  const headers = {
    ...(options.body ? { "Content-Type": "application/json" } : {}),
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
  });

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof data === "string"
        ? data
        : data.message || data.error || `Ошибка сервера: ${response.status}`;

    if (response.status === 401 && !path.startsWith("/auth/")) {
      sessionStorage.removeItem("token");
      sessionStorage.removeItem("user");
    }

    throw new Error(message);
  }

  return data;
}

export function saveSession(data, email = "") {
  const token = data?.token || data?.accessToken || data?.jwt;

  if (!token) {
    throw new Error("Сервер не вернул JWT-токен. Проверь ответ /auth/login.");
  }

  const user = {
    email: data.email || email,
    firstName: data.firstName || "",
    lastName: data.lastName || "",
    name:
      data.name ||
      [data.firstName, data.lastName].filter(Boolean).join(" ") ||
      email,
  };

  sessionStorage.setItem("token", token);
  sessionStorage.setItem("user", JSON.stringify(user));

  return user;
}

export function getSavedUser() {
  try {
    return JSON.parse(sessionStorage.getItem("user") || "{}");
  } catch {
    return {};
  }
}

export function logout() {
  sessionStorage.removeItem("token");
  sessionStorage.removeItem("user");
}