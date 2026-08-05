import { useState, useEffect } from "react";
import { useDoctor } from "./ui/DoctorContext";

function PatientForm({ isOpen, patient, onSave, onCancel }) {
    const { doctorsList } = useDoctor();

    const [formData, setFormData] = useState({
        id: "",
        name: "",
        age: "",
        gender: "Male",
        phone: "",
        address: "",
        attending_doctor: "",
    });
    const [validated, setValidated] = useState(false);

    useEffect(() => {
        if (patient) {
            setFormData({
                id: patient.id || "",
                name: patient.name || patient.full_name || "",
                age: patient.age || "",
                gender: patient.gender || "Male",
                phone: patient.phone || patient.phone_number || "",
                address: patient.address || "",
                attending_doctor: patient.attending_doctor || patient.attending_doctor_details?.id || "",
            });
        } else {
            setFormData({
                id: `P-${Math.floor(1000 + Math.random() * 9000)}`,
                name: "",
                age: "",
                gender: "Male",
                phone: "",
                address: "",
                attending_doctor: doctorsList[0]?.id || "",
            });
        }
        setValidated(false);
    }, [patient, isOpen, doctorsList]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleClear = () => {
        setFormData({
            id: patient ? patient.id : `P-${Math.floor(1000 + Math.random() * 9000)}`,
            name: "",
            age: "",
            gender: "Male",
            phone: "",
            address: "",
            attending_doctor: "",
        });
        setValidated(false);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        if (form.checkValidity() === false) {
            e.stopPropagation();
            setValidated(true);
            return;
        }

        onSave({
            ...formData,
            age: Number(formData.age),
            attending_doctor: formData.attending_doctor ? Number(formData.attending_doctor) : null,
        });
        setValidated(false);
    };

    return (
        <>
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
                <div className="modal-dialog modal-dialog-centered modal-lg">
                    <div className="modal-content">
                        <div className="modal-header bg-primary text-white">
                            <h5 className="modal-title">
                                {patient ? "Edit Patient Record" : "Add New Patient Record"}
                            </h5>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                onClick={onCancel}
                                aria-label="Close"
                            ></button>
                        </div>
                        <form className={validated ? "was-validated" : ""} onSubmit={handleSubmit} noValidate>
                            <div className="modal-body">
                                <div className="row g-3">
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Patient ID</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="id"
                                            value={formData.id}
                                            onChange={handleChange}
                                            required
                                            disabled={!!patient}
                                        />
                                        <div className="invalid-feedback">Please provide a Patient ID.</div>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Full Name</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            name="name"
                                            value={formData.name}
                                            onChange={handleChange}
                                            required
                                        />
                                        <div className="invalid-feedback">Please enter full name.</div>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Age</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            name="age"
                                            value={formData.age}
                                            onChange={handleChange}
                                            min="0"
                                            max="120"
                                            required
                                        />
                                        <div className="invalid-feedback">Please enter a valid age.</div>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Gender</label>
                                        <select
                                            className="form-select"
                                            name="gender"
                                            value={formData.gender}
                                            onChange={handleChange}
                                            required
                                        >
                                            <option value="Male">Male</option>
                                            <option value="Female">Female</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Attending Doctor</label>
                                        <select
                                            className="form-select"
                                            name="attending_doctor"
                                            value={formData.attending_doctor}
                                            onChange={handleChange}
                                        >
                                            <option value="">-- No Doctor Assigned --</option>
                                            {doctorsList.map((doc) => (
                                                <option key={doc.id} value={doc.id}>
                                                    {doc.full_name} ({doc.specialty})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="col-md-6">
                                        <label className="form-label fw-semibold">Phone Number</label>
                                        <input
                                            type="tel"
                                            className="form-control"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            required
                                        />
                                        <div className="invalid-feedback">Please enter phone number.</div>
                                    </div>
                                    <div className="col-12">
                                        <label className="form-label fw-semibold">Address</label>
                                        <textarea
                                            className="form-control"
                                            name="address"
                                            rows="2"
                                            value={formData.address}
                                            onChange={handleChange}
                                            required
                                        ></textarea>
                                        <div className="invalid-feedback">Please enter address.</div>
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer bg-light">
                                <button type="button" className="btn btn-outline-secondary" onClick={handleClear}>
                                    Clear
                                </button>
                                <button type="button" className="btn btn-secondary" onClick={onCancel}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary">
                                    Save Patient Record
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
            <div className="modal-backdrop fade show" onClick={onCancel}></div>
        </>
    );
}

export default PatientForm;
