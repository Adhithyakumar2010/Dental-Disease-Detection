import { Navigate, Outlet } from "react-router-dom";
import { useDoctor } from "./ui/DoctorContext";

function RequireDoctorAuth() {
    const { isAuthenticated, currentDoctor, loading } = useDoctor();

    if (loading) {
        return (
            <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
                <div className="text-center">
                    <div className="spinner-border text-primary mb-2" role="status"></div>
                    <div className="small text-muted fw-semibold">Verifying Doctor Session...</div>
                </div>
            </div>
        );
    }

    if (!isAuthenticated || !currentDoctor) {
        return <Navigate to="/doctor/login" replace />;
    }

    return <Outlet />;
}

export default RequireDoctorAuth;
