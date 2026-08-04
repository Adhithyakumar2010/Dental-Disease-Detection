import { request } from "./api";

const API_BASE_URL = "http://127.0.0.1:8000/api";

export const getReports = async () => {
    return await request("/reports/");
};

export const getReportById = async (id) => {
    return await request(`/reports/${id}/`);
};

export const downloadReport = (id) => {
    window.open(`${API_BASE_URL}/reports/${id}/download/`, "_blank");
};

export const createReport = async (reportData) => {
    return await request("/reports/", {
        method: "POST",
        body: reportData,
    });
};

export const deleteReport = async (id) => {
    return await request(`/reports/${id}/`, {
        method: "DELETE",
    });
};

export default {
    getReports,
    getReportById,
    downloadReport,
    createReport,
    deleteReport,
};
