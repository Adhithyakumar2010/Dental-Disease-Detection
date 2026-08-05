import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiSave, FiArrowLeft } from "react-icons/fi";
import { getDoctorDashboard } from "../../services/doctorAuthService";
import { updateDoctor } from "../../services/doctorService";
import { useToast } from "../../components/ui/ToastContext";

function DoctorSettings() {
    const { addToast } = useToast();
    const navigate = useNavigate();

    const [doctor, setDoctor] = useState(null);
    const [saving, setSaving] = useState(false);
    const [loading, setLoading] = useState(true);

    const [formData, setFormData] = useState({
        full_name: "",
        role: "",
        specialty: "",
        email: "",
        phone_number: "",
        department: "",
        clinic_facility_name: "",
    });

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getDoctorDashboard();
                if (data.doctor) {
                    setDoctor(data.doctor);
                    setFormData({
                        full_name: data.doctor.full_name || "",
                        role: data.doctor.role || "",
                        specialty: data.doctor.specialty || "",
                        email: data.doctor.email || "",
                        phone_number: data.doctor.phone_number || "",
                        department: data.doctor.department || "",
                        clinic_facility_name: data.doctor.clinic_facility_name || "",
                    });
                }
            } catch (err) {
                addToast(err.message || "Failed to load settings.", "error");
                navigate("/doctor/login");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [addToast, navigate]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!doctor || !doctor.id) return;

        setSaving(true);
        try {
            await updateDoctor(doctor.id, formData);
            addToast("Doctor profile settings saved successfully.", "success");
            navigate("/doctor/dashboard");
        } catch (err) {
            addToast(err.message || "Failed to update settings.", "error");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
                <div className="text-center">
                    <div className="spinner-border text-primary mb-3" role="status"></div>
                    <div className="fw-semibold text-muted">Loading Doctor Settings...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="container-fluid p-4 min-vh-100 bg-light">
            <div className="max-w-3xl mx-auto">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <Link to="/doctor/dashboard" className="text-decoration-none text-muted small fw-semibold d-flex align-items-center gap-1">
                        <FiArrowLeft /> Back to Doctor Dashboard
                    </Link>
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 small font-mono">
                        #{doctor?.doctor_id}
                    </span>
                </div>

                <form onSubmit={handleSave} className="custom-card p-5 bg-white border-0 shadow-sm rounded-4 d-flex flex-column gap-4">
                    <div>
                        <h2 className="dashboard-title fs-4 m-0">Doctor Settings</h2>
                        <span className="small text-muted">Update your professional role, specialty, department, and facility information.</span>
                    </div>

                    <div className="row g-3">
                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Authoritative Doctor ID</label>
                            <input type="text" value={doctor?.doctor_id || ""} disabled className="form-control-custom w-100 bg-light font-mono fw-bold" />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Full Name / Attending Physician</label>
                            <input type="text" name="full_name" value={formData.full_name} onChange={handleChange} required className="form-control-custom w-100" />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Professional Role</label>
                            <input type="text" name="role" value={formData.role} onChange={handleChange} required className="form-control-custom w-100" />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Clinical Specialty</label>
                            <input type="text" name="specialty" value={formData.specialty} onChange={handleChange} required className="form-control-custom w-100" />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Email Address</label>
                            <input type="email" name="email" value={formData.email} onChange={handleChange} required className="form-control-custom w-100" />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Contact Phone</label>
                            <input type="tel" name="phone_number" value={formData.phone_number} onChange={handleChange} required className="form-control-custom w-100" />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Department / Unit</label>
                            <input type="text" name="department" value={formData.department} onChange={handleChange} required className="form-control-custom w-100" />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Clinic Facility Name</label>
                            <input type="text" name="clinic_facility_name" value={formData.clinic_facility_name} onChange={handleChange} required className="form-control-custom w-100" />
                        </div>
                    </div>

                    <button type="submit" disabled={saving} className="btn btn-primary rounded-3 px-4 py-2.5 font-bold align-self-start d-flex align-items-center gap-2 shadow-sm">
                        {saving ? "Saving..." : <><FiSave /> Save Doctor Settings</>}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default DoctorSettings;
