import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { getCurrentDoctor, getDoctors, updateDoctor } from "../../services/doctorService";
import { getStoredDoctorToken, getStoredDoctor, clearDoctorSession, doctorLogout } from "../../services/doctorAuthService";
import { useToast } from "./ToastContext";

const DoctorContext = createContext();

export function DoctorProvider({ children }) {
    const { addToast } = useToast();
    const [currentDoctor, setCurrentDoctor] = useState(() => getStoredDoctor());
    const [doctorsList, setDoctorsList] = useState([]);
    const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(getStoredDoctorToken() && getStoredDoctor()));
    const [loading, setLoading] = useState(true);

    const fetchCurrentDoctor = useCallback(async () => {
        const token = getStoredDoctorToken();
        if (!token) {
            setCurrentDoctor(null);
            setIsAuthenticated(false);
            setLoading(false);
            return;
        }

        try {
            const doc = await getCurrentDoctor();
            if (doc && doc.id) {
                setCurrentDoctor(doc);
                setIsAuthenticated(true);
            } else {
                clearDoctorSession();
                setCurrentDoctor(null);
                setIsAuthenticated(false);
            }
        } catch (err) {
            console.warn("Invalid or expired doctor session:", err.message);
            clearDoctorSession();
            setCurrentDoctor(null);
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchDoctorsList = useCallback(async () => {
        try {
            const list = await getDoctors();
            setDoctorsList(Array.isArray(list) ? list : []);
        } catch (err) {
            console.error("Failed to fetch doctors list:", err);
        }
    }, []);

    useEffect(() => {
        fetchCurrentDoctor();
        fetchDoctorsList();
    }, [fetchCurrentDoctor, fetchDoctorsList]);

    const handleUpdateProfile = async (updatedData) => {
        if (!currentDoctor || !currentDoctor.id) return;
        try {
            const saved = await updateDoctor(currentDoctor.id, updatedData);
            setCurrentDoctor(saved);
            localStorage.setItem("doctor_profile", JSON.stringify(saved));
            addToast("Doctor profile updated successfully.", "success");
            await fetchDoctorsList();
            return saved;
        } catch (err) {
            addToast(err.message || "Failed to update profile.", "error");
            throw err;
        }
    };

    const handleLogout = async () => {
        await doctorLogout();
        setIsAuthenticated(false);
        setCurrentDoctor(null);
        addToast("Logged out of clinical doctor portal.", "info");
    };

    const handleLoginSuccess = (token, doctorData) => {
        setIsAuthenticated(true);
        setCurrentDoctor(doctorData);
    };

    return (
        <DoctorContext.Provider
            value={{
                currentDoctor,
                doctorsList,
                isAuthenticated,
                loading,
                updateProfile: handleUpdateProfile,
                logout: handleLogout,
                onLoginSuccess: handleLoginSuccess,
                refreshDoctors: fetchDoctorsList,
            }}
        >
            {children}
        </DoctorContext.Provider>
    );
}

export function useDoctor() {
    return useContext(DoctorContext);
}
