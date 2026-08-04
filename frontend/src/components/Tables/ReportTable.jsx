function ReportTable({ reports, onView, onDownload, onSort, sortField, sortDirection }) {
    const renderSortArrow = (field) => {
        if (sortField !== field) return null;
        return sortDirection === "asc" ? " ▲" : " ▼";
    };

    return (
        <div className="med-table-container">
            <table className="med-table">
                <thead>
                    <tr>
                        <th onClick={() => onSort && onSort("id")} style={{ cursor: onSort ? "pointer" : "default" }}>
                            Report ID{renderSortArrow("id")}
                        </th>
                        <th onClick={() => onSort && onSort("patient_name")} style={{ cursor: onSort ? "pointer" : "default" }}>
                            Patient Name{renderSortArrow("patient_name")}
                        </th>
                        <th onClick={() => onSort && onSort("predicted_disease")} style={{ cursor: onSort ? "pointer" : "default" }}>
                            Predicted Disease{renderSortArrow("predicted_disease")}
                        </th>
                        <th>Doctor</th>
                        <th onClick={() => onSort && onSort("generated_at")} style={{ cursor: onSort ? "pointer" : "default" }}>
                            Generation Date{renderSortArrow("generated_at")}
                        </th>
                        <th className="text-center">Download PDF</th>
                    </tr>
                </thead>
                <tbody>
                    {reports && reports.length > 0 ? (
                        reports.map((rep) => {
                            const pName =
                                rep.patient_name ||
                                rep.patient_details?.full_name ||
                                `Patient #${rep.patient}`;
                            const disease =
                                rep.predicted_disease ||
                                rep.prediction_details?.predicted_disease ||
                                "N/A";
                            const doctorName = rep.doctor_name || "Dr. Sarah Jenkins";

                            return (
                                <tr key={rep.id}>
                                    <td className="fw-bold">#REP-{rep.id}</td>
                                    <td className="fw-semibold">{pName}</td>
                                    <td>
                                        <span className="badge-med-primary">{disease}</span>
                                    </td>
                                    <td className="text-secondary">{doctorName}</td>
                                    <td>
                                        {rep.generated_at
                                            ? new Date(rep.generated_at).toLocaleString()
                                            : "N/A"}
                                    </td>
                                    <td className="text-center">
                                        <div className="btn-group btn-group-sm" role="group">
                                            {onView && (
                                                <button
                                                    className="btn btn-sm btn-med-secondary me-1"
                                                    onClick={() => onView(rep)}
                                                >
                                                    View Details
                                                </button>
                                            )}
                                            {onDownload && (
                                                <button
                                                    className="btn btn-sm btn-med-primary"
                                                    onClick={() => onDownload(rep.id, rep.pdf_file)}
                                                >
                                                    📄 Download PDF
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan="6" className="text-center py-5 text-muted">
                                No PDF reports found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default ReportTable;
