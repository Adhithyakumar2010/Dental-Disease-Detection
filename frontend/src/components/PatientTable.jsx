function PatientTable({ patients, onView, onEdit, onDelete }) {
    return (
        <div className="table-responsive">
            <table className="table table-striped table-hover table-bordered align-middle">
                <thead className="table-dark">
                    <tr>
                        <th scope="col">Patient ID</th>
                        <th scope="col">Full Name</th>
                        <th scope="col">Age</th>
                        <th scope="col">Gender</th>
                        <th scope="col">Phone</th>
                        <th scope="col">Address</th>
                        <th scope="col" className="text-center">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {patients && patients.length > 0 ? (
                        patients.map((patient) => (
                            <tr key={patient.id}>
                                <td className="fw-semibold">{patient.id}</td>
                                <td>{patient.name}</td>
                                <td>{patient.age}</td>
                                <td>{patient.gender}</td>
                                <td>{patient.phone}</td>
                                <td>{patient.address}</td>
                                <td className="text-center">
                                    <div className="btn-group btn-group-sm" role="group" aria-label="Patient Actions">
                                        <button
                                            type="button"
                                            className="btn btn-outline-info"
                                            onClick={() => onView(patient)}
                                        >
                                            View
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-primary"
                                            onClick={() => onEdit(patient)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-danger"
                                            onClick={() => onDelete(patient)}
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="7" className="text-center py-4 text-muted">
                                No patients found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default PatientTable;
