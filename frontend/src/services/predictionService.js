import { request } from "./api";

export const getPredictions = async () => {
    return await request("/predictions/");
};

export const getPredictionById = async (id) => {
    return await request(`/predictions/${id}/`);
};

export const createPrediction = async (predictionData) => {
    return await request("/predictions/", {
        method: "POST",
        body: predictionData,
    });
};

export const predictImage = async (formData) => {
    const BASE_URL = "http://127.0.0.1:8000/api";
    const response = await fetch(`${BASE_URL}/predict/`, {
        method: "POST",
        body: formData,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.error || data.detail || data.message || "Prediction failed.");
    }
    return data;
};

export const deletePrediction = async (id) => {
    return await request(`/predictions/${id}/`, {
        method: "DELETE",
    });
};

export default {
    getPredictions,
    getPredictionById,
    createPrediction,
    predictImage,
    deletePrediction,
};
