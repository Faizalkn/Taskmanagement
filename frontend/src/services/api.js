
import axios from "axios";

const API = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api`,
  withCredentials: true,
});

let refreshPromise;

API.interceptors.request.use((config) => {
  const token = localStorage.getItem("accessToken");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl = originalRequest?.url?.split("?")[0] || "";
    const isAuthRequest = ["/login", "/reg", "/refresh"].some(
      (endpoint) => requestUrl.endsWith(endpoint),
    );

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRequest
    ) {
      originalRequest._retry = true;

      if (!refreshPromise) {
        refreshPromise = API.post("/refresh")
          .then((response) => {
            const newToken = response.data.accessToken;
            if (!newToken) {
              throw new Error("Access token was not returned by the server");
            }

            localStorage.setItem("accessToken", newToken);
            return newToken;
          })
          .catch((refreshError) => {
            localStorage.removeItem("accessToken");
            window.location.href = "/login";
            throw refreshError;
          })
          .finally(() => {
            refreshPromise = undefined;
          });
      }

      try {
        const newToken = await refreshPromise;
        originalRequest.headers = originalRequest.headers || {};
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return API(originalRequest);
      } catch (refreshError) {
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default API;
