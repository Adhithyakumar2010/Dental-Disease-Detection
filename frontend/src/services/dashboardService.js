import api from "./api";

export const getAnalyticsData = async () => {
    return api.get("/dashboard/analytics/");
};
