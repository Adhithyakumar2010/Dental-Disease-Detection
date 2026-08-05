import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiUserPlus, FiArrowLeft, FiShield, FiCheckCircle } from "react-icons/fi";
import { fetchNextDoctorId, doctorSignup } from "../../services/doctorAuthService";
import { useToast } from "../../components/ui/ToastContext";
import { useDoctor } from "../../components/ui/DoctorContext";

function DoctorSignup() {
    const { addToast } = useToast();
    const doctorContext = useDoctor() || {};
    const onLoginSuccess = doctorContext.onLoginSuccess;
    const navigate = useNavigate();

    const [nextDoctorId, setNextDoctorId] = useState("DOC-101");
    const [loadingId, setLoadingId] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [formData, setFormData] = useState({
        full_name: "",
        role: "Chief Radiologist",
        specialty: "Maxillofacial Radiology",
        email: "",
        phone_number: "+1 (555) 234-5678",
        department: "Department of Dental Radiology",
        clinic_facility_name: "Dental Healthcare AI Center",
        password: "",
        confirm_password: "",
    });

    useEffect(() => {
        const loadNextId = async () => {
            try {
                const res = await fetchNextDoctorId();
                if (res.next_doctor_id) setNextDoctorId(res.next_doctor_id);
            } catch (err) {
                console.error("Error fetching next doctor id:", err);
            } finally {
                setLoadingId(false);
            }
        };
        loadNextId();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.password !== formData.confirm_password) {
            addToast("Passwords do not match.", "warning");
            return;
        }

        setSubmitting(true);
        try {
            const res = await doctorSignup(formData);
            if (typeof onLoginSuccess === "function" && res.token && res.doctor) {
                onLoginSuccess(res.token, res.doctor);
            }
            addToast(res.message || `Doctor account registered as ${nextDoctorId}.`, "success");
            navigate("/doctor/dashboard");
        } catch (err) {
            addToast(err.message || "Failed to register doctor account.", "error");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light p-4">
            <div className="custom-card p-4 p-md-5 max-w-2xl shadow-lg rounded-4 w-100">
                <div className="d-flex align-items-center justify-content-between mb-3">
                    <Link to="/doctor/login" className="text-decoration-none text-muted small fw-semibold d-flex align-items-center gap-1">
                        <FiArrowLeft /> Back to Login
                    </Link>
                    <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1 small">
                        <FiShield className="me-1" /> DRF Account Creation
                    </span>
                </div>

                <div className="text-center mb-4">
                    <h2 className="dashboard-title fs-4 mb-1">Doctor Registration</h2>
                    <p className="small-text">Register a new physician profile. Unique Doctor ID is authoritative and assigned by Django backend.</p>
                </div>

                <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                    {/* Authoritative Doctor ID Preview */}
                    <div className="p-3 bg-primary-subtle text-primary border border-primary-subtle rounded-3 d-flex align-items-center justify-content-between">
                        <div>
                            <span className="small d-block fw-semibold text-uppercase">Assigned Authoritative Doctor ID</span>
                            <span className="fs-5 fw-mono fw-bold">
                                {loadingId ? "Generating..." : nextDoctorId}
                            </span>
                        </div>
                        <FiCheckCircle className="fs-3 text-primary" />
                    </div>

                    <div className="row g-3">
                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Full Name / Attending Physician</label>
                            <input
                                type="text"
                                name="full_name"
                                placeholder="Dr. Aditi Rajashekar"
                                value={formData.full_name}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Email Address</label>
                            <input
                                type="email"
                                name="email"
                                placeholder="aditik34@gmail.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Professional Role</label>
                            <input
                                type="text"
                                name="role"
                                placeholder="Endodontist"
                                value={formData.role}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Clinical Specialty</label>
                            <input
                                type="text"
                                name="specialty"
                                placeholder="Primary Root Canal Therapy"
                                value={formData.specialty}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Contact Phone</label>
                            <input
                                type="tel"
                                name="phone_number"
                                placeholder="+91 9865781230"
                                value={formData.phone_number}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Department / Unit</label>
                            <input
                                type="text"
                                name="department"
                                placeholder="Department of Endodontics"
                                value={formData.department}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12">
                            <label className="form-label-custom">Clinic Facility Name</label>
                            <input
                                type="text"
                                name="clinic_facility_name"
                                placeholder="Dental Healthcare AI Center"
                                value={formData.clinic_facility_name}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Password</label>
                            <input
                                type="password"
                                name="password"
                                placeholder="••••••••"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Confirm Password</label>
                            <input
                                type="password"
                                name="confirm_password"
                                placeholder="••••••••"
                                value={formData.confirm_password}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="btn btn-primary rounded-3 py-2.5 fw-bold w-100 d-flex align-items-center justify-content-center gap-2 mt-3 shadow-sm"
                    >
                        {submitting ? (
                            <>
                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                Creating Account...
                            </>
                        ) : (
                            <>
                                <FiUserPlus /> Register Doctor Profile
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default DoctorSignup;
