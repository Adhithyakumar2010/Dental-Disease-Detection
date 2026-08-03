function PatientModal({ isOpen, patient, onClose }) {
    if (!isOpen || !patient) return null;

    return (
        <>
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header bg-info text-white">
                            <h5 className="modal-title">Patient Details</h5>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                onClick={onClose}
                                aria-label="Close"
                            ></button>
                        </div>
                        <div className="modal-body">
                            <div className="row g-3">
                                <div className="col-6">
                                    <span className="text-muted d-block small">Patient ID</span>
                                    <span className="fw-bold">{patient.id}</span>
                                </div>
                                <div className="col-6">
                                    <span className="text-muted d-block small">Full Name</span>
                                    <span className="fw-bold">{patient.name}</span>
                                </div>
                                <div className="col-6">
                                    <span className="text-muted d-block small">Age</span>
                                    <span>{patient.age}</span>
                                </div>
                                <div className="col-6">
                                    <span className="text-muted d-block small">Gender</span>
                                    <span>{patient.gender}</span>
                                </div>
                                <div className="col-6">
                                    <span className="text-muted d-block small">Phone Number</span>
                                    <span>{patient.phone}</span>
                                </div>
                                <div className="col-12">
                                    <span className="text-muted d-block small">Address</span>
                                    <span>{patient.address}</span>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer bg-light">
                            <button type="button" className="btn btn-secondary" onClick={onClose}>
                                Close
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
