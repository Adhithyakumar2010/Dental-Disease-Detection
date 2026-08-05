import { useState, useEffect, useCallback } from "react";
import { FiUser, FiCalendar, FiClock, FiFileText, FiPlus, FiTrash2, FiDownload, FiCheckCircle } from "react-icons/fi";
import { getPredictions } from "../services/predictionService";
import { getReports, downloadReport } from "../services/reportService";
import { getMedicines, createMedicine, deleteMedicine } from "../services/medicineService";
import { assignDoctorToPatient } from "../services/patientService";
import { useDoctor } from "./ui/DoctorContext";
import { useToast } from "./ui/ToastContext";

function PatientModal({ isOpen, patient, onClose, onRefreshPatient }) {
    const { addToast } = useToast();
    const { doctorsList } = useDoctor();

    const [activeTab, setActiveTab] = useState("overview"); // overview, predictions, reports, medicines
    const [predictions, setPredictions] = useState([]);
    const [reports, setReports] = useState([]);
    const [medicines, setMedicines] = useState([]);

    // Selected doctor state for assignment
    const [selectedDoctorId, setSelectedDoctorId] = useState("");
    const [assigningDoctor, setAssigningDoctor] = useState(false);

    // New Medicine Form State
    const [showMedForm, setShowMedForm] = useState(false);
    const [medData, setMedData] = useState({
        name: "",
        dosage: "",
        frequency: "",
        notes: "",
    });

    const fetchPatientClinicalHistory = useCallback(async () => {
        if (!patient || !patient.id) return;
        try {
            const [predList, repList, medList] = await Promise.all([
                getPredictions().catch(() => []),
                getReports().catch(() => []),
                getMedicines({ patient: patient.id }).catch(() => []),
            ]);

            const pId = String(patient.id);
            const filteredPreds = Array.isArray(predList)
                ? predList.filter((p) => String(p.patient) === pId || String(p.patient_details?.id) === pId)
                : [];
            const filteredReps = Array.isArray(repList)
                ? repList.filter((r) => String(r.patient) === pId || String(r.patient_details?.id) === pId)
                : [];
            const filteredMeds = Array.isArray(medList)
                ? medList.filter((m) => String(m.patient) === pId)
                : [];

            setPredictions(filteredPreds);
            setReports(filteredReps);
            setMedicines(filteredMeds);
        } catch (err) {
            console.error("Error fetching clinical record:", err);
        }
    }, [patient]);

    useEffect(() => {
        if (isOpen && patient) {
            setSelectedDoctorId(patient.attending_doctor || patient.attending_doctor_details?.id || "");
            fetchPatientClinicalHistory();
        }
    }, [isOpen, patient, fetchPatientClinicalHistory]);

    if (!isOpen || !patient) return null;

    const handleAssignDoctor = async () => {
        if (!selectedDoctorId) {
            addToast("Please select a doctor to assign.", "warning");
            return;
        }
        setAssigningDoctor(true);
        try {
            await assignDoctorToPatient(patient.id, selectedDoctorId);
            addToast("Attending Doctor assigned successfully.", "success");
            if (onRefreshPatient) await onRefreshPatient();
        } catch (err) {
            addToast(err.message || "Failed to assign doctor.", "error");
        } finally {
            setAssigningDoctor(false);
        }
    };

    const handleAddMedicine = async (e) => {
        e.preventDefault();
        if (!medData.name || !medData.dosage) {
            addToast("Please provide medicine name and dosage.", "warning");
            return;
        }
        try {
            await createMedicine({
                patient: patient.id,
                name: medData.name,
                dosage: medData.dosage,
                frequency: medData.frequency || "Once daily",
                notes: medData.notes || "",
            });
            addToast("Medicine added to patient clinical record.", "success");
            setMedData({ name: "", dosage: "", frequency: "", notes: "" });
            setShowMedForm(false);
            await fetchPatientClinicalHistory();
        } catch (err) {
            addToast(err.message || "Failed to add medicine record.", "error");
        }
    };

    const handleDeleteMedicine = async (medId) => {
        try {
            await deleteMedicine(medId);
            addToast("Medicine record removed.", "info");
            await fetchPatientClinicalHistory();
        } catch (err) {
            addToast(err.message || "Failed to remove medicine.", "error");
        }
    };

    const attendingDoc = patient.attending_doctor_details || doctorsList.find((d) => String(d.id) === String(selectedDoctorId));

    return (
        <>
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
                <div className="modal-dialog modal-dialog-centered modal-xl">
                    <div className="modal-content rounded-4 border-0 shadow-lg">
                        {/* Header */}
                        <div className="modal-header bg-primary text-white p-4">
                            <div>
                                <h5 className="modal-title fs-4 fw-bold">
                                    Patient Clinical Record — {patient.name || patient.full_name}
                                </h5>
                                <span className="small opacity-75">
                                    Patient ID: #{patient.patient_id || patient.id} • {patient.age} yrs • {patient.gender}
                                </span>
                            </div>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                onClick={onClose}
                                aria-label="Close"
                            ></button>
                        </div>

                        {/* Navigation Tabs */}
                        <div className="border-bottom bg-light px-4 pt-2">
                            <ul className="nav nav-tabs border-0 gap-2">
                                <li className="nav-item">
                                    <button
                                        className={`nav-link fw-bold border-0 ${activeTab === "overview" ? "active bg-white text-primary border-bottom border-primary border-3" : "text-muted"}`}
                                        onClick={() => setActiveTab("overview")}
                                    >
                                        <FiUser className="me-1" /> Clinical Overview
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button
                                        className={`nav-link fw-bold border-0 ${activeTab === "predictions" ? "active bg-white text-primary border-bottom border-primary border-3" : "text-muted"}`}
                                        onClick={() => setActiveTab("predictions")}
                                    >
                                        <FiClock className="me-1" /> Previous Predictions ({predictions.length})
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button
                                        className={`nav-link fw-bold border-0 ${activeTab === "reports" ? "active bg-white text-primary border-bottom border-primary border-3" : "text-muted"}`}
                                        onClick={() => setActiveTab("reports")}
                                    >
                                        <FiFileText className="me-1" /> Previous Reports ({reports.length})
                                    </button>
                                </li>
                                <li className="nav-item">
                                    <button
                                        className={`nav-link fw-bold border-0 ${activeTab === "medicines" ? "active bg-white text-primary border-bottom border-primary border-3" : "text-muted"}`}
                                        onClick={() => setActiveTab("medicines")}
                                    >
                                        <FiCalendar className="me-1" /> Medicine Records ({medicines.length})
                                    </button>
                                </li>
                            </ul>
                        </div>

                        {/* Modal Body */}
                        <div className="modal-body p-4">
                            {activeTab === "overview" && (
                                <div className="d-flex flex-column gap-4">
                                    {/* Patient Demographics */}
                                    <div className="p-3 bg-light rounded-3 border">
                                        <h6 className="fw-bold text-dark mb-3">Demographic Details</h6>
                                        <div className="row g-3">
                                            <div className="col-6 col-md-3">
                                                <span className="text-muted d-block small">Patient ID</span>
                                                <span className="fw-bold text-primary">#{patient.patient_id || patient.id}</span>
                                            </div>
                                            <div className="col-6 col-md-3">
                                                <span className="text-muted d-block small">Full Name</span>
                                                <span className="fw-bold">{patient.name || patient.full_name}</span>
                                            </div>
                                            <div className="col-6 col-md-3">
                                                <span className="text-muted d-block small">Age / Gender</span>
                                                <span>{patient.age} yrs / {patient.gender}</span>
                                            </div>
                                            <div className="col-6 col-md-3">
                                                <span className="text-muted d-block small">Phone Number</span>
                                                <span>{patient.phone || patient.phone_number || "N/A"}</span>
                                            </div>
                                            <div className="col-12">
                                                <span className="text-muted d-block small">Address</span>
                                                <span>{patient.address || "N/A"}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Attending Doctor Section */}
                                    <div className="p-3 bg-light rounded-3 border">
                                        <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-3">
                                            <h6 className="fw-bold text-dark m-0">Attending Doctor Information</h6>
                                            {attendingDoc && (
                                                <span className="badge bg-success-subtle text-success border border-success-subtle px-2 py-1">
                                                    <FiCheckCircle className="me-1" /> Assigned
                                                </span>
                                            )}
                                        </div>

                                        {attendingDoc ? (
                                            <div className="p-3 bg-white rounded-3 border mb-3">
                                                <div className="fw-bold text-dark fs-6">{attendingDoc.full_name}</div>
                                                <div className="small text-primary fw-semibold">{attendingDoc.role} • {attendingDoc.specialty}</div>
                                                <div className="small text-muted mt-1">Department: {attendingDoc.department || "Dental Radiology"}</div>
                                                <div className="small text-muted">Email: {attendingDoc.email} | Phone: {attendingDoc.phone_number}</div>
                                            </div>
                                        ) : (
                                            <div className="p-3 bg-warning-subtle text-warning border border-warning-subtle rounded-3 mb-3 small fw-semibold">
                                                No attending doctor assigned.
                                            </div>
                                        )}

                                        {/* Assign / Update Attending Doctor */}
                                        <div className="d-flex align-items-center gap-2">
                                            <select
                                                value={selectedDoctorId}
                                                onChange={(e) => setSelectedDoctorId(e.target.value)}
                                                className="form-select form-select-sm"
                                                style={{ maxWidth: "320px" }}
                                            >
                                                <option value="">-- Select Doctor to Assign --</option>
                                                {doctorsList.map((doc) => (
                                                    <option key={doc.id} value={doc.id}>
                                                        {doc.full_name} ({doc.specialty})
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                onClick={handleAssignDoctor}
                                                disabled={assigningDoctor || !selectedDoctorId}
                                                className="btn btn-sm btn-primary rounded-2 fw-semibold"
                                            >
                                                {assigningDoctor ? "Assigning..." : "Save Attending Doctor"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {activeTab === "predictions" && (
                                <div>
                                    {predictions.length > 0 ? (
                                        <div className="table-responsive">
                                            <table className="table table-hover align-middle">
                                                <thead className="table-light small text-uppercase">
                                                    <tr>
                                                        <th>Case ID</th>
                                                        <th>Condition</th>
                                                        <th>Confidence</th>
                                                        <th>Date</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {predictions.map((pred) => (
                                                        <tr key={pred.id}>
                                                            <td className="fw-mono fw-bold text-primary">#CAS-{pred.id}</td>
                                                            <td>
                                                                <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-2 px-2 py-1">
                                                                    {pred.predicted_disease}
                                                                </span>
                                                            </td>
                                                            <td className="fw-bold text-success">
                                                                {(pred.confidence > 1 ? pred.confidence : pred.confidence * 100).toFixed(1)}%
                                                            </td>
                                                            <td className="text-muted small">
                                                                {new Date(pred.prediction_date).toLocaleString()}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="p-4 text-center text-muted bg-light rounded-3 border">
                                            No previous predictions found.
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "reports" && (
                                <div>
                                    {reports.length > 0 ? (
                                        <div className="table-responsive">
                                            <table className="table table-hover align-middle">
                                                <thead className="table-light small text-uppercase">
                                                    <tr>
                                                        <th>Report ID</th>
                                                        <th>Condition</th>
                                                        <th>Generated Date</th>
                                                        <th className="text-center">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {reports.map((rep) => (
                                                        <tr key={rep.id}>
                                                            <td className="fw-mono fw-bold text-primary">#REP-{rep.id}</td>
                                                            <td>
                                                                <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">
                                                                    {rep.predicted_disease || rep.prediction_details?.predicted_disease || "Completed"}
                                                                </span>
                                                            </td>
                                                            <td className="text-muted small">
                                                                {new Date(rep.generated_at).toLocaleString()}
                                                            </td>
                                                            <td className="text-center">
                                                                <button
                                                                    onClick={() => downloadReport(rep.id)}
                                                                    className="btn btn-sm btn-primary rounded-2 px-3 fw-semibold"
                                                                >
                                                                    <FiDownload /> Download PDF
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="p-4 text-center text-muted bg-light rounded-3 border">
                                            No reports available.
                                        </div>
                                    )}
                                </div>
                            )}

                            {activeTab === "medicines" && (
                                <div className="d-flex flex-column gap-3">
                                    <div className="d-flex align-items-center justify-content-between">
                                        <h6 className="fw-bold text-dark m-0">Patient Prescribed Medicines</h6>
                                        <button
                                            onClick={() => setShowMedForm((prev) => !prev)}
                                            className="btn btn-sm btn-outline-primary rounded-2 fw-semibold d-flex align-items-center gap-1"
                                        >
                                            <FiPlus /> Add Medicine
                                        </button>
                                    </div>

                                    {/* Add Medicine Inline Form */}
                                    {showMedForm && (
                                        <form onSubmit={handleAddMedicine} className="p-3 bg-light rounded-3 border">
                                            <div className="row g-2 mb-2">
                                                <div className="col-md-4">
                                                    <input
                                                        type="text"
                                                        placeholder="Medicine Name (e.g. Amoxicillin)"
                                                        value={medData.name}
                                                        onChange={(e) => setMedData((p) => ({ ...p, name: e.target.value }))}
                                                        className="form-control form-control-sm"
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <input
                                                        type="text"
                                                        placeholder="Dosage (e.g. 500mg)"
                                                        value={medData.dosage}
                                                        onChange={(e) => setMedData((p) => ({ ...p, dosage: e.target.value }))}
                                                        className="form-control form-control-sm"
                                                        required
                                                    />
                                                </div>
                                                <div className="col-md-4">
                                                    <input
                                                        type="text"
                                                        placeholder="Frequency (e.g. 3x daily after meals)"
                                                        value={medData.frequency}
                                                        onChange={(e) => setMedData((p) => ({ ...p, frequency: e.target.value }))}
                                                        className="form-control form-control-sm"
                                                    />
                                                </div>
                                                <div className="col-12">
                                                    <input
                                                        type="text"
                                                        placeholder="Special Notes / Instructions"
                                                        value={medData.notes}
                                                        onChange={(e) => setMedData((p) => ({ ...p, notes: e.target.value }))}
                                                        className="form-control form-control-sm"
                                                    />
                                                </div>
                                            </div>
                                            <div className="d-flex justify-content-end gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowMedForm(false)}
                                                    className="btn btn-sm btn-light border"
                                                >
                                                    Cancel
                                                </button>
                                                <button type="submit" className="btn btn-sm btn-primary fw-semibold">
                                                    Save Medicine
                                                </button>
                                            </div>
                                        </form>
                                    )}

                                    {/* Medicine Table */}
                                    {medicines.length > 0 ? (
                                        <div className="table-responsive">
                                            <table className="table table-hover align-middle">
                                                <thead className="table-light small text-uppercase">
                                                    <tr>
                                                        <th>Medicine Name</th>
                                                        <th>Dosage</th>
                                                        <th>Frequency</th>
                                                        <th>Notes</th>
                                                        <th className="text-center">Action</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {medicines.map((med) => (
                                                        <tr key={med.id}>
                                                            <td className="fw-bold">{med.name}</td>
                                                            <td><span className="badge bg-light text-dark border px-2 py-1">{med.dosage}</span></td>
                                                            <td className="text-muted small">{med.frequency}</td>
                                                            <td className="text-muted small">{med.notes || "—"}</td>
                                                            <td className="text-center">
                                                                <button
                                                                    onClick={() => handleDeleteMedicine(med.id)}
                                                                    className="btn btn-sm btn-outline-danger rounded-2 py-1 px-2"
                                                                    title="Remove Medicine"
                                                                >
                                                                    <FiTrash2 />
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div className="p-4 text-center text-muted bg-light rounded-3 border">
                                            No medicines recorded.
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="modal-footer bg-light p-3">
                            <button type="button" className="btn btn-secondary rounded-2" onClick={onClose}>
                                Close Record
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="modal-backdrop fade show" onClick={onClose}></div>
        </>
    );
}

export default PatientModal;
