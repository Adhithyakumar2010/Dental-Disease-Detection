import { useState, useEffect } from "react";
import { getReports } from "../services/reportService";

function Reports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchReportsList = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getReports();
            setReports(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message || "Failed to load report records.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReportsList();
    }, []);

    return (
        <div className="container-fluid py-2">
            <h1 className="h3 mb-4">Reports</h1>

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

            <div className="card shadow-sm">
                <div className="card-header bg-light">
                    <h5 className="card-title mb-0">Generated Reports</h5>
                </div>
                <div className="card-body">
                    {loading ? (
                        <div className="d-flex justify-content-center align-items-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-striped table-hover table-bordered align-middle">
                                <thead className="table-dark">
                                    <tr>
                                        <th scope="col">Report ID</th>
                                        <th scope="col">Patient Name / ID</th>
                                        <th scope="col">Prediction ID</th>
                                        <th scope="col">Report Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {reports.length > 0 ? (
                                        reports.map((report) => (
                                            <tr key={report.id}>
                                                <td className="fw-semibold">#REP-{report.id}</td>
                                                <td>
                                                    {report.patient_name ||
                                                        (typeof report.patient === "object"
                                                            ? report.patient?.full_name
                                                            : `Patient #${report.patient}`)}
                                                </td>
                                                <td>
                                                    {typeof report.prediction === "object"
                                                        ? report.prediction?.predicted_disease || report.prediction?.id
                                                        : `#PRED-${report.prediction}`}
                                                </td>
                                                <td>
                                                    {report.generated_at
                                                        ? new Date(report.generated_at).toLocaleString()
                                                        : "N/A"}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center py-4 text-muted">
                                                No report records found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Reports;