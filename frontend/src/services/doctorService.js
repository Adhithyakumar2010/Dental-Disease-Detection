import api from "./api";

export const getDoctors = async (params) => {
    return api.get("/doctors/", { params });
};

export const getCurrentDoctor = async () => {
    return api.get("/doctors/me/");
};

export const getDoctorById = async (id) => {
    return api.get(`/doctors/${id}/`);
};

export const updateDoctor = async (id, doctorData) => {
    return api.put(`/doctors/${id}/`, doctorData);
};
