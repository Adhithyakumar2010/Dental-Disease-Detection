import { request } from "./api";

export const getDashboardStats = async () => {
    return await request("/dashboard/");
};

export const getAnalyticsData = async () => {
    return await request("/dashboard/analytics/");
};

export default {
    getDashboardStats,
    getAnalyticsData,
};
