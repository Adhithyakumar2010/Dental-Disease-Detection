import api from "./api";

export const getPredictions = async (params) => {
    return api.get("/predictions/", { params });
};

export const getPredictionById = async (id) => {
    return api.get(`/predictions/${id}/`);
};

export const predictImage = async (formData) => {
    return api.post("/predict/", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    });
};
