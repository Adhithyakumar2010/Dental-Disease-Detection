import { request } from "./api";

export const getPatients = async () => {
    return await request("/patients/");
};

export const getPatientById = async (id) => {
    return await request(`/patients/${id}/`);
};

export const createPatient = async (patientData) => {
    return await request("/patients/", {
        method: "POST",
        body: patientData,
    });
};

export const updatePatient = async (id, patientData) => {
    return await request(`/patients/${id}/`, {
        method: "PUT",
        body: patientData,
    });
};

export const patchPatient = async (id, patientData) => {
    return await request(`/patients/${id}/`, {
        method: "PATCH",
        body: patientData,
    });
};

export const deletePatient = async (id) => {
    return await request(`/patients/${id}/`, {
        method: "DELETE",
    });
};

export default {
    getPatients,
    getPatientById,
    createPatient,
    updatePatient,
    patchPatient,
    deletePatient,
};
