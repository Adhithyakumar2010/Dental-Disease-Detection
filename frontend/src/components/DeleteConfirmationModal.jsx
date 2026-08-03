function DeleteConfirmationModal({ isOpen, patient, onConfirm, onCancel }) {
    if (!isOpen || !patient) return null;

    return (
        <>
            <div className="modal fade show d-block" tabIndex="-1" role="dialog" aria-modal="true">
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content">
                        <div className="modal-header bg-danger text-white">
                            <h5 className="modal-title">Confirm Delete</h5>
                            <button
                                type="button"
                                className="btn-close btn-close-white"
                                onClick={onCancel}
                                aria-label="Close"
                            ></button>
                        </div>
                        <div className="modal-body">
                            <p className="mb-0">
                                Are you sure you want to delete patient{" "}
                                <strong>{patient.name}</strong> (ID: <strong>{patient.id}</strong>)?
                            </p>
                        </div>
                        <div className="modal-footer bg-light">
                            <button type="button" className="btn btn-secondary" onClick={onCancel}>
                                Cancel
                            </button>
                            <button type="button" className="btn btn-danger" onClick={onConfirm}>
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <div className="modal-backdrop fade show" onClick={onCancel}></div>
        </>
    );
}

export default DeleteConfirmationModal;
