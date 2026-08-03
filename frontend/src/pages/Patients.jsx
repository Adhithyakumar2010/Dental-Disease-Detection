import { useState, useEffect, useCallback } from "react";
import PatientForm from "../components/PatientForm";
import PatientTable from "../components/PatientTable";
import PatientModal from "../components/PatientModal";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";
import {
    getPatients,
    createPatient,
    updatePatient,
    deletePatient,
} from "../services/patientService";

function Patients() {
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState(null);
    const [viewingPatient, setViewingPatient] = useState(null);
    const [deletingPatient, setDeletingPatient] = useState(null);

    const itemsPerPage = 5;

    // Helper to format backend records for frontend components
    const normalizePatient = (patient) => ({
        ...patient,
        name: patient.full_name || patient.name || "",
        phone: patient.phone_number || patient.phone || "",
    });

    const fetchPatientsList = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getPatients();
            const normalizedList = Array.isArray(data) ? data.map(normalizePatient) : [];
            setPatients(normalizedList);
        } catch (err) {
            setError(err.message || "Failed to fetch patients from server.");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchPatientsList();
    }, [fetchPatientsList]);

    // Search filtering (Patient ID or Name)
    const filteredPatients = patients.filter((patient) => {
        const term = searchTerm.toLowerCase().trim();
        if (!term) return true;
        return (
            (patient.patient_id && patient.patient_id.toLowerCase().includes(term)) ||
            (patient.name && patient.name.toLowerCase().includes(term))
        );
    });

    // Pagination logic
    const totalPages = Math.ceil(filteredPatients.length / itemsPerPage) || 1;
    const startIndex = (currentPage - 1) * itemsPerPage;
    const paginatedPatients = filteredPatients.slice(startIndex, startIndex + itemsPerPage);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
    };

    // Open Add Patient Form
    const handleAddClick = () => {
        setEditingPatient(null);
        setIsFormOpen(true);
    };

    // Open Edit Patient Form
    const handleEditClick = (patient) => {
        setEditingPatient(patient);
        setIsFormOpen(true);
    };

    // Save Patient (Add or Edit) via Backend API
    const handleSavePatient = async (formData) => {
        setLoading(true);
        setError(null);
        try {
            const payload = {
                patient_id: formData.id || formData.patient_id,
                full_name: formData.name || formData.full_name,
                age: Number(formData.age),
                gender: formData.gender,
                phone_number: formData.phone || formData.phone_number,
                address: formData.address,
            };

            if (editingPatient && editingPatient.id) {
                await updatePatient(editingPatient.id, payload);
            } else {
                await createPatient(payload);
            }

            setIsFormOpen(false);
            setEditingPatient(null);
            await fetchPatientsList();
        } catch (err) {
            setError(err.message || "Failed to save patient. Please check input values.");
        } finally {
            setLoading(false);
        }
    };

    // View Patient Details
    const handleViewClick = (patient) => {
        setViewingPatient(patient);
    };

    // Open Delete Confirmation
    const handleDeleteClick = (patient) => {
        setDeletingPatient(patient);
    };

    // Confirm Delete Patient via Backend API
    const handleConfirmDelete = async () => {
        if (!deletingPatient || !deletingPatient.id) return;
        setLoading(true);
        setError(null);
        try {
            await deletePatient(deletingPatient.id);
            setDeletingPatient(null);
            await fetchPatientsList();
        } catch (err) {
            setError(err.message || "Failed to delete patient.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container-fluid py-2">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="h3 mb-0">Patients</h1>
                <button type="button" className="btn btn-primary" onClick={handleAddClick}>
                    + Add Patient
                </button>
            </div>

            {error && (
                <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
                    {error}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setError(null)}
                        aria-label="Close"
                    ></button>
                </div>
            )}

            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3 mb-3 align-items-center">
                        <div className="col-md-6 col-lg-4">
                            <div className="input-group">
                                <span className="input-group-text bg-light text-muted">
                                    Search
                                </span>
                                <input
                                    type="text"
                                    className="form-control"
                                    placeholder="Search by Patient ID or Name..."
                                    value={searchTerm}
                                    onChange={handleSearchChange}
                                />
                            </div>
                        </div>
                    </div>

                    {loading ? (
                        <div className="d-flex justify-content-center align-items-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : (
                        <>
                            <PatientTable
                                patients={paginatedPatients}
                                onView={handleViewClick}
                                onEdit={handleEditClick}
                                onDelete={handleDeleteClick}
                            />

                            {totalPages > 1 && (
                                <div className="d-flex justify-content-between align-items-center mt-3">
                                    <span className="text-muted small">
                                        Showing {startIndex + 1} to{" "}
                                        {Math.min(startIndex + itemsPerPage, filteredPatients.length)} of{" "}
                                        {filteredPatients.length} patients
                                    </span>
                                    <nav aria-label="Patient table pagination">
                                        <ul className="pagination pagination-sm mb-0">
                                            <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                                <button
                                                    className="page-link"
                                                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                                >
                                                    Previous
                                                </button>
                                            </li>
                                            {Array.from({ length: totalPages }, (_, index) => (
                                                <li
                                                    key={index + 1}
                                                    className={`page-item ${currentPage === index + 1 ? "active" : ""}`}
                                                >
                                                    <button
                                                        className="page-link"
                                                        onClick={() => setCurrentPage(index + 1)}
                                                    >
                                                        {index + 1}
                                                    </button>
                                                </li>
                                            ))}
                                            <li className={`page-item ${currentPage === totalPages ? "disabled" : ""}`}>
                                                <button
                                                    className="page-link"
                                                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                                                >
                                                    Next
                                                </button>
                                            </li>
                                        </ul>
                                    </nav>
                                </div>
                            )}
                        </>
                    )}
                </div>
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