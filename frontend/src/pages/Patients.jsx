import { useState } from "react";
import PatientForm from "../components/PatientForm";
import PatientTable from "../components/PatientTable";
import PatientModal from "../components/PatientModal";
import DeleteConfirmationModal from "../components/DeleteConfirmationModal";

const initialPatients = [
    {
        id: "P-1001",
        name: "John Doe",
        age: 34,
        gender: "Male",
        phone: "555-0192",
        address: "123 Maple St, Springfield"
    },
    {
        id: "P-1002",
        name: "Sarah Jenkins",
        age: 28,
        gender: "Female",
        phone: "555-0143",
        address: "456 Oak Ave, Metropolis"
    },
    {
        id: "P-1003",
        name: "Robert Smith",
        age: 52,
        gender: "Male",
        phone: "555-0188",
        address: "789 Pine Rd, Gotham"
    },
    {
        id: "P-1004",
        name: "Emily Davis",
        age: 41,
        gender: "Female",
        phone: "555-0177",
        address: "321 Elm St, Star City"
    },
    {
        id: "P-1005",
        name: "Michael Brown",
        age: 65,
        gender: "Male",
        phone: "555-0122",
        address: "654 Cedar Ln, Central City"
    }
];

function Patients() {
    const [patients, setPatients] = useState(initialPatients);
    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPatient, setEditingPatient] = useState(null);
    const [viewingPatient, setViewingPatient] = useState(null);
    const [deletingPatient, setDeletingPatient] = useState(null);

    const itemsPerPage = 5;

    // Search filtering (Patient ID or Full Name)
    const filteredPatients = patients.filter((patient) => {
        const term = searchTerm.toLowerCase().trim();
        if (!term) return true;
        return (
            patient.id.toLowerCase().includes(term) ||
            patient.name.toLowerCase().includes(term)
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

    // Save Patient (Add or Edit)
    const handleSavePatient = (formData) => {
        if (editingPatient) {
            setPatients((prev) =>
                prev.map((p) => (p.id === editingPatient.id ? formData : p))
            );
        } else {
            setPatients((prev) => [formData, ...prev]);
        }
        setIsFormOpen(false);
        setEditingPatient(null);
    };

    // View Patient Details
    const handleViewClick = (patient) => {
        setViewingPatient(patient);
    };

    // Open Delete Confirmation
    const handleDeleteClick = (patient) => {
        setDeletingPatient(patient);
    };

    // Confirm Delete Patient
    const handleConfirmDelete = () => {
        if (deletingPatient) {
            setPatients((prev) => prev.filter((p) => p.id !== deletingPatient.id));
            setDeletingPatient(null);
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

                    <PatientTable
                        patients={paginatedPatients}
                        onView={handleViewClick}
                        onEdit={handleEditClick}
                        onDelete={handleDeleteClick}
                    />

                    {/* Pagination */}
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