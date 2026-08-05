import { useState, useEffect, useCallback } from "react";
import {
    FiPlus,
    FiSearch,
    FiPhone,
    FiEdit2,
    FiTrash2,
    FiCpu,
    FiEye,
    FiFilter,
    FiUserCheck,
} from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import {
    getPatients,
    createPatient,
    updatePatient,
    deletePatient,
} from "../services/patientService";
import PatientForm from "../components/PatientForm";
import PatientModal from "../components/PatientModal";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";
import { useToast } from "../components/ui/ToastContext";

function Patients() {
    const { addToast } = useToast();
    const navigate = useNavigate();

    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [genderFilter, setGenderFilter] = useState("ALL");
    const [loading, setLoading] = useState(true);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState(null);
    const [viewingPatient, setViewingPatient] = useState(null);
    const [deletingPatient, setDeletingPatient] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    const normalizePatient = (patient) => ({
        ...patient,
        name: patient.full_name || patient.name || "",
        phone: patient.phone_number || patient.phone || "",
    });

    const fetchPatientsList = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getPatients();
            const normalizedList = Array.isArray(data) ? data.map(normalizePatient) : [];
            setPatients(normalizedList);
        } catch (err) {
            addToast(err.message || "Failed to fetch patients.", "error");
        } finally {
            setLoading(false);
        }
    }, [addToast]);

    useEffect(() => {
        fetchPatientsList();
    }, [fetchPatientsList]);

    const filteredPatients = patients.filter((patient) => {
        const term = searchTerm.toLowerCase().trim();
        const matchesTerm =
            !term ||
            (patient.patient_id && patient.patient_id.toLowerCase().includes(term)) ||
            (patient.name && patient.name.toLowerCase().includes(term)) ||
            (patient.phone && patient.phone.toLowerCase().includes(term));

        const matchesGender = genderFilter === "ALL" || (patient.gender && patient.gender.toLowerCase() === genderFilter.toLowerCase());

        return matchesTerm && matchesGender;
    });

    const totalPages = Math.ceil(filteredPatients.length / itemsPerPage) || 1;
    const paginatedPatients = filteredPatients.slice(
        (currentPage - 1) * itemsPerPage,
        currentPage * itemsPerPage
    );

    const handleAddClick = () => {
        setEditingPatient(null);
        setIsFormOpen(true);
    };

    const handleEditClick = (patient) => {
        setEditingPatient(patient);
        setIsFormOpen(true);
    };

    const handleSavePatient = async (formData) => {
        setLoading(true);
        try {
            const payload = {
                patient_id: formData.id || formData.patient_id,
                full_name: formData.name || formData.full_name,
                age: Number(formData.age),
                gender: formData.gender,
                phone_number: formData.phone || formData.phone_number,
                address: formData.address,
                attending_doctor: formData.attending_doctor || null,
            };

            if (editingPatient && editingPatient.id) {
                await updatePatient(editingPatient.id, payload);
                addToast("Patient profile updated successfully.", "success");
            } else {
                await createPatient(payload);
                addToast("New patient registered successfully.", "success");
            }

            setIsFormOpen(false);
            setEditingPatient(null);
            await fetchPatientsList();
        } catch (err) {
            addToast(err.message || "Failed to save patient.", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingPatient || !deletingPatient.id) return;
        setLoading(true);
        try {
            await deletePatient(deletingPatient.id);
            addToast("Patient profile deleted.", "info");
            setDeletingPatient(null);
            await fetchPatientsList();
        } catch (err) {
            addToast(err.message || "Failed to delete patient.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex flex-column gap-4">
            {/* Top: Title & Right Add Patient Button */}
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div>
                    <h1 className="dashboard-title m-0">Patient Directory</h1>
                    <span className="small-text">Manage patient records and medical histories</span>
                </div>
                <button
                    onClick={handleAddClick}
                    className="btn btn-primary rounded-3 px-4 py-2 fw-semibold d-flex align-items-center gap-2 shadow-sm"
                >
                    <FiPlus /> Add Patient
                </button>
            </div>

            {/* Toolbar: Filters & Right-Aligned Search Bar */}
            <div className="custom-card p-3 d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div className="d-flex align-items-center gap-3">
                    <span className="small-text fw-semibold">
                        Showing {filteredPatients.length} Registered Patients
                    </span>
                    <div className="d-flex align-items-center gap-2 ms-2">
                        <FiFilter className="text-muted" />
                        <select
                            value={genderFilter}
                            onChange={(e) => {
                                setGenderFilter(e.target.value);
                                setCurrentPage(1);
                            }}
                            className="form-select-custom py-1 px-3"
                            style={{ height: "36px", fontSize: "13px" }}
                        >
                            <option value="ALL">All Genders</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                </div>

                <div className="navbar-search patient-search-box">
                    <FiSearch className="navbar-search-icon" />
                    <input
                        type="text"
                        placeholder="Search patient name, ID, phone..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>
            </div>

            {/* Below: Professional Bootstrap Table */}
            <div className="custom-table-responsive">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Patient ID</th>
                                <th>Patient Name</th>
                                <th>Age / Gender</th>
                                <th>Attending Doctor</th>
                                <th>Contact Phone</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        Loading patient directory...
                                    </td>
                                </tr>
                            ) : paginatedPatients.length > 0 ? (
                                paginatedPatients.map((patient) => (
                                    <tr key={patient.id}>
                                        <td className="fw-mono fw-bold text-primary">
                                            #{patient.patient_id || patient.id}
                                        </td>
                                        <td>
                                            <div className="d-flex align-items-center gap-3">
                                                <div className="patient-avatar-circle">
                                                    {(patient.name || "P")[0].toUpperCase()}
                                                </div>
                                                <div className="fw-bold">{patient.name}</div>
                                            </div>
                                        </td>
                                        <td>{patient.age} yrs / {patient.gender}</td>
                                        <td>
                                            {patient.attending_doctor_details ? (
                                                <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-2 px-2 py-1">
                                                    <FiUserCheck className="me-1" /> {patient.attending_doctor_details.full_name}
                                                </span>
                                            ) : (
                                                <span className="text-muted small">No attending doctor</span>
                                            )}
                                        </td>
                                        <td>
                                            <div className="d-flex align-items-center gap-2 text-muted">
                                                <FiPhone /> {patient.phone || "N/A"}
                                            </div>
                                        </td>
                                        <td className="text-center">
                                            <button
                                                onClick={() => setViewingPatient(patient)}
                                                className="table-action-btn"
                                                title="View Clinical Record"
                                            >
                                                <FiEye />
                                            </button>
                                            <button
                                                onClick={() => handleEditClick(patient)}
                                                className="table-action-btn text-primary"
                                                title="Edit Patient"
                                            >
                                                <FiEdit2 />
                                            </button>
                                            <button
                                                onClick={() => setDeletingPatient(patient)}
                                                className="table-action-btn text-danger"
                                                title="Delete Patient"
                                            >
                                                <FiTrash2 />
                                            </button>
                                            <button
                                                onClick={() => navigate("/prediction")}
                                                className="btn btn-sm btn-outline-primary rounded-2 ms-2 fw-semibold"
                                            >
                                                <FiCpu /> Predict
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        No patient records found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Bottom Right */}
                {totalPages > 1 && (
                    <div className="p-3 border-top d-flex align-items-center justify-content-between text-muted small">
                        <span>Page {currentPage} of {totalPages}</span>
                        <div className="d-flex gap-2">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                className="btn btn-sm btn-outline-secondary rounded-2"
                            >
                                Previous
                            </button>
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                className="btn btn-sm btn-outline-secondary rounded-2"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modals */}
            <PatientForm
                isOpen={isFormOpen}
                patient={editingPatient}
                onSave={handleSavePatient}
                onCancel={() => setIsFormOpen(false)}
            />

            <PatientModal
                isOpen={!!viewingPatient}
                patient={viewingPatient}
                onClose={() => setViewingPatient(null)}
                onRefreshPatient={fetchPatientsList}
            />

            <DeleteConfirmationModal
                isOpen={!!deletingPatient}
                patient={deletingPatient}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeletingPatient(null)}
            />
        </div>
    );
}

export default Patients;