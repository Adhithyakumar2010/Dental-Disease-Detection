function PatientCard({ patient, onView, onEdit, onDelete, onPredict }) {
    if (!patient) return null;

    return (
        <div className="med-card h-100 p-3">
            <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="fw-bold text-primary">#{patient.patient_id || patient.id}</span>
                <span className="badge-med-primary">{patient.gender}</span>
            </div>
            <h5 className="fw-bold text-dark mb-1">{patient.name || patient.full_name}</h5>
            <p className="text-muted small mb-2">{patient.age} years old • {patient.phone || patient.phone_number || "No Phone"}</p>

            <div className="border-top pt-2 mt-2 d-flex justify-content-between align-items-center">
                <div className="btn-group btn-group-sm">
                    {onView && <button className="btn btn-med-secondary btn-sm" onClick={() => onView(patient)}>View</button>}
                    {onEdit && <button className="btn btn-outline-primary btn-sm" onClick={() => onEdit(patient)}>Edit</button>}
                    {onDelete && <button className="btn btn-outline-danger btn-sm" onClick={() => onDelete(patient)}>Delete</button>}
                </div>
                {onPredict && (
                    <button className="btn btn-med-primary btn-sm ms-2" onClick={() => onPredict(patient)}>
                        ⚡ Predict
                    </button>
                )}
            </div>
        </div>
    );
}

export default PatientCard;
