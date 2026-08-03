import { request } from "./api";

export const getDashboardStats = async () => {
    return await request("/dashboard/");
};

export default {
    getDashboardStats,
};
