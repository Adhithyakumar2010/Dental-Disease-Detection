const BASE_URL = "http://127.0.0.1:8000/api";

export const request = async (endpoint, options = {}) => {
    const url = `${BASE_URL}${endpoint}`;

    const defaultHeaders = {
        "Content-Type": "application/json",
        "Accept": "application/json",
    };

    const config = {
        method: options.method || "GET",
        headers: {
            ...defaultHeaders,
            ...options.headers,
        },
        ...options,
    };

    if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
        config.body = JSON.stringify(options.body);
    }

    try {
        const response = await fetch(url, config);

        if (response.status === 204) {
            return null;
        }

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            let errorMessage = "An error occurred";
            if (typeof data === "object" && data !== null) {
                if (data.detail) {
                    errorMessage = data.detail;
                } else if (data.message) {
                    errorMessage = data.message;
                } else {
                    errorMessage = Object.entries(data)
                        .map(([field, msgs]) => `${field}: ${Array.isArray(msgs) ? msgs.join(", ") : msgs}`)
                        .join(" | ") || "Server error";
                }
            }
            const error = new Error(errorMessage);
            error.status = response.status;
            error.data = data;
            throw error;
        }

        return data;
    } catch (error) {
        if (!error.status) {
            error.message = error.message || "Network failure. Unable to connect to backend server.";
        }
        throw error;
    }
};

export default {
    request,
    BASE_URL,
};
