import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiArrowLeft, FiEdit3, FiCheckCircle } from "react-icons/fi";
import { getDoctorDashboard } from "../../services/doctorAuthService";
import { useToast } from "../../components/ui/ToastContext";

function DoctorProfile() {
    const { addToast } = useToast();
    const navigate = useNavigate();

    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getDoctorDashboard();
                setDoctor(data.doctor);
            } catch (err) {
                addToast(err.message || "Failed to load doctor profile.", "error");
                navigate("/doctor/login");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [addToast, navigate]);

    if (loading) {
        return (
            <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
                <div className="text-center">
                    <div className="spinner-border text-primary mb-3" role="status"></div>
                    <div className="fw-semibold text-muted">Loading Doctor Profile...</div>
                </div>
            </div>
        );
    }

    if (!doctor) return null;

    return (
        <div className="container-fluid p-4 min-vh-100 bg-light">
            <div className="max-w-3xl mx-auto">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <Link to="/doctor/dashboard" className="text-decoration-none text-muted small fw-semibold d-flex align-items-center gap-1">
                        <FiArrowLeft /> Back to Doctor Dashboard
                    </Link>
                    <Link to="/doctor/settings" className="btn btn-sm btn-primary rounded-3 px-3 fw-semibold">
                        <FiEdit3 className="me-1" /> Edit Profile Settings
                    </Link>
                </div>

                <div className="custom-card p-5 bg-white border-0 shadow-sm rounded-4">
                    <div className="d-flex align-items-center gap-4 border-bottom pb-4 mb-4">
                        <div className="doctor-avatar fs-2 bg-primary text-white p-4 rounded-circle" style={{ width: "80px", height: "80px", display: "grid", placeItems: "center" }}>
                            {doctor.full_name ? doctor.full_name.slice(0, 2).toUpperCase() : "DR"}
                        </div>
                        <div>
                            <div className="d-flex align-items-center gap-2 mb-1">
                                <h2 className="dashboard-title fs-3 m-0">{doctor.full_name}</h2>
                                <span className="badge bg-success-subtle text-success border border-success-subtle px-2.5 py-1 font-mono">
                                    <FiCheckCircle className="me-1" /> Authenticated
                                </span>
                            </div>
                            <div className="text-muted fw-semibold">{doctor.role} • {doctor.specialty}</div>
                            <div className="small text-primary font-mono fw-bold mt-1">Authoritative Doctor ID: #{doctor.doctor_id}</div>
                        </div>
                    </div>

                    <div className="row g-4">
                        <div className="col-12 col-md-6">
                            <span className="small text-muted d-block fw-semibold text-uppercase">Email Address</span>
                            <span className="fs-6 fw-semibold text-dark">{doctor.email}</span>
                        </div>
                        <div className="col-12 col-md-6">
                            <span className="small text-muted d-block fw-semibold text-uppercase">Contact Phone</span>
                            <span className="fs-6 fw-semibold text-dark">{doctor.phone_number}</span>
                        </div>
                        <div className="col-12 col-md-6">
                            <span className="small text-muted d-block fw-semibold text-uppercase">Department / Unit</span>
                            <span className="fs-6 fw-semibold text-dark">{doctor.department}</span>
                        </div>
                        <div className="col-12 col-md-6">
                            <span className="small text-muted d-block fw-semibold text-uppercase">Clinic Facility Name</span>
                            <span className="fs-6 fw-semibold text-dark">{doctor.clinic_facility_name}</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DoctorProfile;
