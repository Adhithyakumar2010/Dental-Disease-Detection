import axios from "axios";

// Clean trailing slash handling for API_BASE_URL
const rawBaseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";
export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "");

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Accept": "application/json",
    },
    timeout: 30000,
});

api.interceptors.request.use((config) => {
    const doctorToken = localStorage.getItem("doctor_token");
    if (doctorToken && !config.headers.Authorization) {
        config.headers.Authorization = `Token ${doctorToken}`;
    }
    return config;
});

api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        let errorMessage = "An unexpected error occurred.";

        if (error.response) {
            const status = error.response.status;
            const data = error.response.data;

            if (status === 404) {
                errorMessage = `Resource not found (404): ${error.config?.url || 'Endpoint'}`;
            } else if (status === 401) {
                errorMessage = "Unauthorized access (401). Please log in.";
            } else if (status === 403) {
                errorMessage = "Forbidden (403). You do not have permission for this doctor profile.";
            } else if (status >= 500) {
                errorMessage = `Internal server error (${status}). Please try again later.`;
            } else if (typeof data === "object" && data !== null) {
                if (data.detail) {
                    errorMessage = data.detail;
                } else if (data.error) {
                    errorMessage = data.error;
                } else if (data.message) {
                    errorMessage = data.message;
                } else {
                    errorMessage = Object.entries(data)
                        .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(", ") : msgs}`)
                        .join(" | ") || `Request failed (${status})`;
                }
            }
        } else if (error.request) {
            errorMessage = "Network failure. Unable to connect to backend server. (Ensure Django is running on http://127.0.0.1:8000)";
        } else {
            errorMessage = error.message || errorMessage;
        }

        const customError = new Error(errorMessage);
        customError.status = error.response?.status;
        customError.data = error.response?.data;
        return Promise.reject(customError);
    }
);

export const request = async (endpoint, options = {}) => {
    const { method = "GET", body, headers, params, ...rest } = options;
    const cleanEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
    const config = {
        url: cleanEndpoint,
        method,
        headers,
        params,
        data: body,
        ...rest,
    };
    return api(config);
};

export default api;
