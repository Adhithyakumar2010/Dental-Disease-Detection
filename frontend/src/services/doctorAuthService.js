import api from "./api";

export const getStoredDoctorToken = () => {
    return localStorage.getItem("doctor_token") || "";
};

export const getStoredDoctor = () => {
    try {
        const stored = localStorage.getItem("doctor_profile");
        return stored ? JSON.parse(stored) : null;
    } catch {
        return null;
    }
};

export const setDoctorSession = (token, doctor) => {
    if (token) localStorage.setItem("doctor_token", token);
    if (doctor) localStorage.setItem("doctor_profile", JSON.stringify(doctor));
};

export const clearDoctorSession = () => {
    localStorage.removeItem("doctor_token");
    localStorage.removeItem("doctor_profile");
};

export const fetchNextDoctorId = async () => {
    return api.get("/doctor/next-id/");
};

export const doctorSignup = async (signupData) => {
    const res = await api.post("/doctor/signup/", signupData);
    if (res.token) {
        setDoctorSession(res.token, res.doctor);
    }
    return res;
};

export const doctorLogin = async (credentials) => {
    const res = await api.post("/doctor/login/", credentials);
    if (res.token) {
        setDoctorSession(res.token, res.doctor);
    }
    return res;
};

export const doctorLogout = async () => {
    const token = getStoredDoctorToken();
    try {
        if (token) {
            await api.post("/doctor/logout/", {}, {
                headers: { Authorization: `Token ${token}` }
            });
        }
    } catch (err) {
        console.error("Logout error:", err);
    } finally {
        clearDoctorSession();
    }
};

export const getDoctorDashboard = async () => {
    const token = getStoredDoctorToken();
    const config = token ? { headers: { Authorization: `Token ${token}` } } : {};
    return api.get("/doctor/dashboard/", config);
};

export const createDoctorSchedule = async (data) => {
    const token = getStoredDoctorToken();
    return api.post("/doctor/schedules/", data, { headers: { Authorization: `Token ${token}` } });
};

export const createDoctorNote = async (data) => {
    const token = getStoredDoctorToken();
    return api.post("/doctor/notes/", data, { headers: { Authorization: `Token ${token}` } });
};

export const createDoctorLabCase = async (data) => {
    const token = getStoredDoctorToken();
    return api.post("/doctor/lab-cases/", data, { headers: { Authorization: `Token ${token}` } });
};

export const createDoctorPrescription = async (data) => {
    const token = getStoredDoctorToken();
    return api.post("/doctor/prescriptions/", data, { headers: { Authorization: `Token ${token}` } });
};

export const createDoctorReferral = async (data) => {
    const token = getStoredDoctorToken();
    return api.post("/doctor/referrals/", data, { headers: { Authorization: `Token ${token}` } });
};
