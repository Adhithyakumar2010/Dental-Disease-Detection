import { request } from "./api";

export const getReports = async () => {
    return await request("/reports/");
};

export const getReportById = async (id) => {
    return await request(`/reports/${id}/`);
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
    createReport,
    deleteReport,
};
