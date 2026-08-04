function PredictionTable({ predictions, onViewDetails }) {
    return (
        <div className="med-table-container">
            <table className="med-table">
                <thead>
                    <tr>
                        <th>Prediction ID</th>
                        <th>Patient</th>
                        <th>Disease</th>
                        <th>Confidence</th>
                        <th>Prediction Date</th>
                        <th className="text-center">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {predictions && predictions.length > 0 ? (
                        predictions.map((pred) => (
                            <tr key={pred.id}>
                                <td className="fw-bold">#CAS-{pred.id}</td>
                                <td className="fw-semibold">
                                    {pred.patient_name || pred.patient_details?.full_name || `Patient #${pred.patient}`}
                                </td>
                                <td>
                                    <span className="badge-med-primary">{pred.predicted_disease}</span>
                                </td>
                                <td className="fw-bold text-success">
                                    {(pred.confidence > 1 ? pred.confidence : pred.confidence * 100).toFixed(1)}%
                                </td>
                                <td>{new Date(pred.prediction_date).toLocaleString()}</td>
                                <td className="text-center">
                                    {onViewDetails && (
                                        <button
                                            className="btn btn-sm btn-med-secondary"
                                            onClick={() => onViewDetails(pred)}
                                        >
                                            View Details
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" className="text-center py-5 text-muted">
                                No prediction history records found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
}

export default PredictionTable;
