
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8000";

export async function checkServer() {
  try {
    const response = await fetch(`${API_URL}/api/health_check`);

    if (!response.ok) {
      throw new Error("Помилка відповіді сервера");
    }

    return await response.json();
  } catch (error) {
    console.error("Сервер недоступний:", error);
    throw error;
  }
}


interface AuthData {
  email: string;
  password: string;
}

export async function login(data: AuthData) {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Не вдалося увійти в систему");
  }

  const result = await response.json();

  localStorage.setItem("token", result.token);

  return result;
}

export async function register(data: AuthData & { name: string }) {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    throw new Error("Не вдалося зареєструватися");
  }

  return await response.json();
}
