function PatientTable({ patients, onView, onEdit, onDelete, onPredict, onSort, sortField, sortDirection }) {
    const renderSortArrow = (field) => {
        if (sortField !== field) return null;
        return sortDirection === "asc" ? " ▲" : " ▼";
    };

    return (
        <div className="med-table-container">
            <table className="med-table">
                <thead>
                    <tr>
                        <th onClick={() => onSort && onSort("patient_id")} style={{ cursor: onSort ? "pointer" : "default" }}>
                            Patient ID{renderSortArrow("patient_id")}
                        </th>
                        <th onClick={() => onSort && onSort("full_name")} style={{ cursor: onSort ? "pointer" : "default" }}>
                            Patient Name{renderSortArrow("full_name")}
                        </th>
                        <th onClick={() => onSort && onSort("age")} style={{ cursor: onSort ? "pointer" : "default" }}>
                            Age{renderSortArrow("age")}
                        </th>
                        <th>Gender</th>
                        <th>Phone Number</th>
                        <th>Total Predictions</th>
                        <th>Last Prediction Date</th>
                        <th className="text-center">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {patients && patients.length > 0 ? (
                        patients.map((patient) => (
                            <tr key={patient.id}>
                                <td className="fw-bold text-primary">#{patient.patient_id || patient.id}</td>
                                <td className="fw-semibold">{patient.name || patient.full_name}</td>
                                <td>{patient.age} yrs</td>
                                <td>
                                    <span className="badge-med-primary">{patient.gender}</span>
                                </td>
                                <td>{patient.phone || patient.phone_number || "N/A"}</td>
                                <td className="fw-bold text-dark">{patient.total_predictions ?? 0}</td>
                                <td>{patient.last_prediction_date ? new Date(patient.last_prediction_date).toLocaleDateString() : "N/A"}</td>
                                <td className="text-center">
                                    <div className="btn-group btn-group-sm" role="group">
                                        {onView && (
                                            <button className="btn btn-sm btn-med-secondary" onClick={() => onView(patient)}>
                                                View
                                            </button>
                                        )}
                                        {onEdit && (
                                            <button className="btn btn-sm btn-outline-primary" onClick={() => onEdit(patient)}>
                                                Edit
                                            </button>
                                        )}
                                        {onDelete && (
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => onDelete(patient)}>
                                                Delete
                                            </button>
                                        )}
                                        {onPredict && (
                                            <button className="btn btn-sm btn-med-primary ms-1" onClick={() => onPredict(patient)}>
                                                ⚡ Predict
                                            </button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="8" className="text-center py-5 text-muted">
                                No patient records found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default PatientTable;
