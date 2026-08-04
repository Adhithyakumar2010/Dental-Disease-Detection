import axios from "axios";

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000/api";

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        "Accept": "application/json",
    },
    timeout: 30000,
});

api.interceptors.response.use(
    (response) => response.data,
    (error) => {
        let errorMessage = "An error occurred while connecting to server.";
        if (error.response) {
            const data = error.response.data;
            if (typeof data === "object" && data !== null) {
                if (data.detail) {
                    errorMessage = data.detail;
                } else if (data.error) {
                    errorMessage = data.error;
                } else if (data.message) {
                    errorMessage = data.message;
                } else {
                    errorMessage = Object.entries(data)
                        .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(", ") : msgs}`)
                        .join(" | ") || `Server error (${error.response.status})`;
                }
            }
        } else if (error.request) {
            errorMessage = "Network failure. Unable to connect to backend server.";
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
    const config = {
        url: endpoint,
        method,
        headers,
        params,
        data: body,
        ...rest,
    };
    return api(config);
};

export default api;
