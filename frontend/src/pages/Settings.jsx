import { useState, useEffect } from "react";
import { FiSliders, FiShield, FiSave, FiUserCheck } from "react-icons/fi";
import { useToast } from "../components/ui/ToastContext";
import { useDoctor } from "../components/ui/DoctorContext";

function Settings() {
    const { addToast } = useToast();
    const { currentDoctor, updateProfile } = useDoctor();

    const [saving, setSaving] = useState(false);
    const [formData, setFormData] = useState({
        doctor_id: "",
        full_name: "",
        role: "",
        specialty: "",
        email: "",
        phone_number: "",
        department: "",
        target_layer: "cbam4",
        confidence_threshold: "75",
    });

    useEffect(() => {
        if (currentDoctor) {
            setFormData((prev) => ({
                ...prev,
                doctor_id: currentDoctor.doctor_id || "DOC-101",
                full_name: currentDoctor.full_name || "Dr. Sarah Jenkins",
                role: currentDoctor.role || "Chief Radiologist",
                specialty: currentDoctor.specialty || "Maxillofacial Radiology",
                email: currentDoctor.email || "sarah.jenkins@clinic.org",
                phone_number: currentDoctor.phone_number || "+1 (555) 234-5678",
                department: currentDoctor.department || "Department of Dental Radiology",
            }));
        }
    }, [currentDoctor]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateProfile({
                doctor_id: formData.doctor_id,
                full_name: formData.full_name,
                role: formData.role,
                specialty: formData.specialty,
                email: formData.email,
                phone_number: formData.phone_number,
                department: formData.department,
            });
        } catch (err) {
            addToast(err.message || "Failed to update settings.", "error");
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="d-flex flex-column gap-4 max-w-4xl">
            <div>
                <h1 className="dashboard-title m-0">System & Doctor Settings</h1>
                <span className="small-text">Manage doctor profile credentials, clinic facilities, and AI inference parameters</span>
            </div>

            <form onSubmit={handleSave} className="d-flex flex-column gap-4">
                {/* Doctor Profile Information */}
                <div className="custom-card">
                    <h2 className="card-title-custom mb-3 d-flex align-items-center gap-2">
                        <FiUserCheck className="text-primary" /> Doctor Profile Credentials
                    </h2>

                    <div className="row g-3">
                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Doctor ID</label>
                            <input
                                type="text"
                                name="doctor_id"
                                value={formData.doctor_id}
                                onChange={handleChange}
                                disabled
                                className="form-control-custom w-100 bg-light"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Full Name / Attending Physician</label>
                            <input
                                type="text"
                                name="full_name"
                                value={formData.full_name}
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
                                value={formData.specialty}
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
                                value={formData.email}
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
                                value={formData.phone_number}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>
                    </div>
                </div>

                {/* Facility & Department */}
                <div className="custom-card">
                    <h2 className="card-title-custom mb-3 d-flex align-items-center gap-2">
                        <FiShield className="text-success" /> Facility & Department Information
                    </h2>

                    <div className="row g-3">
                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Department / Unit</label>
                            <input
                                type="text"
                                name="department"
                                value={formData.department}
                                onChange={handleChange}
                                required
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Clinic Facility Name</label>
                            <input
                                type="text"
                                defaultValue="Dental Healthcare AI Center"
                                className="form-control-custom w-100"
                            />
                        </div>
                    </div>
                </div>

                {/* AI Model Parameters */}
                <div className="custom-card">
                    <h2 className="card-title-custom mb-3 d-flex align-items-center gap-2">
                        <FiSliders className="text-warning" /> AI Model & Inference Parameters
                    </h2>

                    <div className="row g-3">
                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Grad-CAM Target Layer</label>
                            <input
                                type="text"
                                name="target_layer"
                                value={formData.target_layer}
                                onChange={handleChange}
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Confidence Threshold (%)</label>
                            <input
                                type="number"
                                name="confidence_threshold"
                                value={formData.confidence_threshold}
                                onChange={handleChange}
                                className="form-control-custom w-100"
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={saving}
                    className="btn btn-primary rounded-3 px-4 py-2.5 font-bold align-self-start d-flex align-items-center gap-2 shadow-sm"
                >
                    {saving ? (
                        <>
                            <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                            Saving Changes...
                        </>
                    ) : (
                        <>
                            <FiSave /> Save Doctor Configuration
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}

export default Settings;
