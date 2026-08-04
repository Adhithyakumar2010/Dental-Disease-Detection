import api, { API_BASE_URL } from "./api";

export const getReports = async (params) => {
    return api.get("/reports/", { params });
};

export const getReportById = async (id) => {
    return api.get(`/reports/${id}/`);
};

export const downloadReport = (reportId) => {
    const downloadUrl = `${API_BASE_URL}/reports/${reportId}/download/`;
    window.open(downloadUrl, "_blank");
};
