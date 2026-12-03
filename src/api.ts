import axios from "axios";

export const authTokenStorageKey = "aoka.access-token";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL?.trim() || "http://127.0.0.1:8000/api/v1",
  timeout: 15000,
  headers: {
    Accept: "application/json",
  },
});

export function readAuthToken() {
  return sessionStorage.getItem(authTokenStorageKey);
}

export function storeAuthToken(token: string) {
  sessionStorage.setItem(authTokenStorageKey, token);
}

export function clearAuthToken() {
  sessionStorage.removeItem(authTokenStorageKey);
}

api.interceptors.request.use((config) => {
  const token = readAuthToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      readAuthToken()
    ) {
      clearAuthToken();
      window.dispatchEvent(new Event("aoka:unauthorized"));
    }

    return Promise.reject(error);
  },
);

interface LaravelErrorResponse {
  message?: unknown;
  errors?: Record<string, string[]>;
}

export function getApiErrorMessage(error: unknown, language: "fr" | "mg" = "fr") {
  if (axios.isAxiosError<LaravelErrorResponse>(error)) {
    const validationMessage = Object.values(error.response?.data?.errors ?? {})
      .flat()
      .find((message) => typeof message === "string");

    if (validationMessage) {
      return validationMessage;
    }

    const serverMessage = error.response?.data?.message;

    if (typeof serverMessage === "string") {
      return serverMessage;
    }

    if (!error.response) {
      return language === "fr"
        ? "Impossible de joindre l’API. Vérifiez que Laravel est démarré et que son URL est correcte."
        : "Tsy tratra ny API. Hamarino fa mandeha i Laravel ary marina ny URL.";
    }
  }

  if (error instanceof Error) {
    return error.message;
  }

  return language === "fr"
    ? "Une erreur inattendue est survenue. Veuillez réessayer."
    : "Nisy hadisoana tsy nampoizina. Andramo indray azafady.";
}

export { api };
