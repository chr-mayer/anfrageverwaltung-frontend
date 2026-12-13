// src/api/axios.js
import axios from "axios";
import {
    getAccessToken,
    setAccessToken,
    clearAuth,
    getCsrfToken,
    setCsrfToken,
} from "./authStore";

export function getBaseUrl() {
    return import.meta.env.VITE_API_BASE_URL;
}
const baseURL = getBaseUrl();
const prodDomString =import.meta.env.VITE_PROD_DOM_STRING;

export function usesTestDB() {
    return !(getBaseUrl().includes(prodDomString) || getBaseUrl().includes("backend/api"))
}

export const api = axios.create({
    baseURL,
    withCredentials: true,
    headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
    },
});

let isRefreshing = false;
let refreshSubscribers = [];
let csrfFetchPromise = null;

function subscribeTokenRefresh(cb) {
    refreshSubscribers.push(cb);
}

function onRefreshed(token) {
    refreshSubscribers.forEach((cb) => cb(token));
    refreshSubscribers = [];
}

async function fetchCsrfToken() {
    const { data } = await axios.get(`${baseURL}/auth/csrf`, {
        withCredentials: true,
    });
    if (data?.token) {
        setCsrfToken(data.token);
        return data.token;
    }
    return getCsrfToken();
}

/** Single CSRF refresh in flight; concurrent 403s wait for this and then retry. */
function getOrCreateCsrfFetch() {
    if (!csrfFetchPromise) {
        csrfFetchPromise = fetchCsrfToken()
            .then((t) => {
                csrfFetchPromise = null;
                return t;
            })
            .catch((e) => {
                csrfFetchPromise = null;
                throw e;
            });
    }
    return csrfFetchPromise;
}

// Exportiert, damit der App-Start gezielt refreshen kann (ohne erst /auth/me 401 zu provozieren)
export async function refreshAccessToken() {
    const csrf = getCsrfToken();
    if (!csrf) await fetchCsrfToken();

    const res = await axios.post(`${baseURL}/auth/refresh`, null, {
        withCredentials: true,
        headers: {
            "X-CSRF-TOKEN": getCsrfToken() ?? "",
        },
    });

    const token = res.data?.access_token;
    if (token) setAccessToken(token);
    return token;
}

api.interceptors.request.use(
    async (config) => {
        const token = getAccessToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        const method = (config.method ?? "").toUpperCase();
        if (["POST", "PUT", "PATCH", "DELETE"].includes(method)) {
            let csrf = getCsrfToken();
            if (!csrf) {
                csrf = await fetchCsrfToken();
            }
            if (csrf) {
                config.headers["X-CSRF-TOKEN"] = csrf;
            }
        }
        return config;
    },
    (err) => Promise.reject(err)
);

api.interceptors.response.use(
    (response) => {
        const token =
            response.data?.csrf_token ??
            response.data?.token ??
            response.headers?.["x-csrf-token"];
        if (token) setCsrfToken(token);
        return response;
    },
    async (err) => {
        const original = err.config;

        if (err.response?.status === 401 && !original._retry) {
            if (isRefreshing) {
                return new Promise((resolve) => {
                    subscribeTokenRefresh((token) => {
                        original.headers.Authorization = `Bearer ${token}`;
                        resolve(api(original));
                    });
                });
            }

            original._retry = true;
            isRefreshing = true;

            try {
                const newToken = await refreshAccessToken();
                if (newToken) {
                    onRefreshed(newToken);
                    original.headers.Authorization = `Bearer ${newToken}`;
                    return api(original);
                }
            } catch (refreshErr) {
                clearAuth();
                onRefreshed(null);
            } finally {
                isRefreshing = false;
            }
        }

        if (err.response?.status === 403 && !original._csrfRetry) {
            original._csrfRetry = true;
            try {
                //await fetchCsrfToken();
                await getOrCreateCsrfFetch();
                original.headers["X-CSRF-TOKEN"] = getCsrfToken();
                return api(original);
            } catch (e) {
                // ignore
            }
        }

        return Promise.reject(err);
    }
);

export default api;


