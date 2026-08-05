import api from "./api";

export const getMedicines = async (params) => {
    return api.get("/medicines/", { params });
};

export const createMedicine = async (medicineData) => {
    return api.post("/medicines/", medicineData);
};

export const updateMedicine = async (id, medicineData) => {
    return api.put(`/medicines/${id}/`, medicineData);
};

export const deleteMedicine = async (id) => {
    return api.delete(`/medicines/${id}/`);
};
