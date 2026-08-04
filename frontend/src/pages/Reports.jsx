import { useState, useEffect, useMemo } from "react";
import { getReports, downloadReport } from "../services/reportService";

function Reports() {
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const [searchTerm, setSearchTerm] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;

    const [selectedReport, setSelectedReport] = useState(null);

    const fetchReportsList = async () => {
        setLoading(true);
        try {
            const data = await getReports();
            setReports(Array.isArray(data) ? data : []);
            setError(null);
        } catch (err) {
            setError(err.message || "Failed to load clinical PDF reports.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReportsList();
    }, []);

    // Filtered reports search
    const filteredReports = useMemo(() => {
        return reports.filter((rep) => {
            const term = searchTerm.toLowerCase();
            const patientName = (
                rep.patient_name ||
                rep.patient_details?.full_name ||
                ""
            ).toLowerCase();
            const disease = (
                rep.predicted_disease ||
                rep.prediction_details?.predicted_disease ||
                ""
            ).toLowerCase();
            const repId = String(rep.id || "");
            return (
                patientName.includes(term) ||
                disease.includes(term) ||
                repId.includes(term)
            );
        });
    }, [reports, searchTerm]);

    // Pagination
    const totalPages = Math.ceil(filteredReports.length / itemsPerPage) || 1;
    const paginatedReports = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        return filteredReports.slice(startIndex, startIndex + itemsPerPage);
    }, [filteredReports, currentPage]);

    const handleSearchChange = (e) => {
        setSearchTerm(e.target.value);
        setCurrentPage(1);
    };

    const handleDownload = (reportId, pdfFileUrl) => {
        if (reportId) {
            downloadReport(reportId);
        } else if (pdfFileUrl) {
            window.open(pdfFileUrl, "_blank");
        }
    };

    return (
        <div className="container-fluid py-2">
            <h1 className="h3 mb-4">Clinical PDF Reports</h1>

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

            {/* Search Bar & Actions */}
            <div className="card shadow-sm mb-4">
                <div className="card-body">
                    <div className="row g-3 align-items-center">
                        <div className="col-md-6">
                            <input
                                type="text"
                                className="form-control"
                                placeholder="Search by Report ID, Patient Name, or Disease..."
                                value={searchTerm}
                                onChange={handleSearchChange}
                            />
                        </div>
                        <div className="col-md-6 text-md-end">
                            <span className="text-muted small me-2">
                                Total Reports: <strong>{filteredReports.length}</strong>
                            </span>
                            <button
                                className="btn btn-outline-primary btn-sm me-2"
                                onClick={fetchReportsList}
                            >
                                Refresh
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Reports Table */}
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-primary text-white">
                    <h5 className="card-title mb-0">Generated Diagnostic PDF Reports</h5>
                </div>
                <div className="card-body">
                    {loading ? (
                        <div className="d-flex justify-content-center align-items-center py-5">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading reports...</span>
                            </div>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-striped table-hover table-bordered align-middle">
                                <thead className="table-dark">
                                    <tr>
                                        <th scope="col">Report ID</th>
                                        <th scope="col">Patient Name</th>
                                        <th scope="col">Predicted Disease</th>
                                        <th scope="col">Confidence</th>
                                        <th scope="col">Generation Date</th>
                                        <th scope="col" className="text-center">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {paginatedReports.length > 0 ? (
                                        paginatedReports.map((rep) => {
                                            const pName =
                                                rep.patient_name ||
                                                rep.patient_details?.full_name ||
                                                `Patient #${rep.patient}`;
                                            const disease =
                                                rep.predicted_disease ||
                                                rep.prediction_details?.predicted_disease ||
                                                "N/A";
                                            const conf =
                                                rep.confidence ??
                                                rep.prediction_details?.confidence;
                                            const formattedConf =
                                                conf !== undefined && conf !== null
                                                    ? `${(conf > 1 ? conf : conf * 100).toFixed(1)}%`
                                                    : "N/A";

                                            return (
                                                <tr key={rep.id}>
                                                    <td className="fw-bold">REP-{rep.id}</td>
                                                    <td className="fw-semibold">{pName}</td>
                                                    <td>
                                                        <span className="badge bg-info text-dark fs-6">
                                                            {disease}
                                                        </span>
                                                    </td>
                                                    <td className="fw-bold text-success">{formattedConf}</td>
                                                    <td>
                                                        {rep.generated_at
                                                            ? new Date(rep.generated_at).toLocaleString()
                                                            : "N/A"}
                                                    </td>
                                                    <td className="text-center">
                                                        <button
                                                            className="btn btn-sm btn-outline-primary me-2"
                                                            onClick={() => setSelectedReport(rep)}
                                                        >
                                                            View
                                                        </button>
                                                        <button
                                                            className="btn btn-sm btn-success"
                                                            onClick={() => handleDownload(rep.id, rep.pdf_file)}
                                                        >
                                                            Download PDF
                                                        </button>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr>
                                            <td colSpan="6" className="text-center py-4 text-muted">
                                                No PDF reports found matching your query.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <div className="d-flex justify-content-between align-items-center mt-3">
                            <span className="text-muted small">
                                Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                            </span>
                            <ul className="pagination mb-0">
                                <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
                                    <button
                                        className="page-link"
                                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                    >
                                        Previous
                                    </button>
                                </li>
                                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                                    <li
                                        key={pageNum}
                                        className={`page-item ${currentPage === pageNum ? "active" : ""}`}
                                    >
                                        <button
                                            className="page-link"
                                            onClick={() => setCurrentPage(pageNum)}
                                        >
                                            {pageNum}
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
                        </div>
                    )}
                </div>
            </div>

            {/* Report Detail Viewer Modal */}
            {selectedReport && (
                <div className="modal fade show d-block" style={{ backgroundColor: "rgba(0,0,0,0.6)" }} tabIndex="-1">
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content">
                            <div className="modal-header bg-primary text-white">
                                <h5 className="modal-title">
                                    Clinical Diagnostic Report #REP-{selectedReport.id}
                                </h5>
                                <button
                                    type="button"
                                    className="btn-close btn-close-white"
                                    onClick={() => setSelectedReport(null)}
                                ></button>
                            </div>
                            <div className="modal-body">
                                <div className="row g-3 mb-3">
                                    <div className="col-md-6">
                                        <div className="p-3 border rounded bg-light">
                                            <span className="text-muted d-block small">Patient Name</span>
                                            <strong className="fs-5">
                                                {selectedReport.patient_name || selectedReport.patient_details?.full_name}
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="p-3 border rounded bg-light">
                                            <span className="text-muted d-block small">Generated Date</span>
                                            <strong>{new Date(selectedReport.generated_at).toLocaleString()}</strong>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="p-3 border rounded bg-primary text-white">
                                            <span className="d-block small">AI Diagnosis</span>
                                            <strong className="fs-5">
                                                {selectedReport.predicted_disease || selectedReport.prediction_details?.predicted_disease}
                                            </strong>
                                        </div>
                                    </div>
                                    <div className="col-md-6">
                                        <div className="p-3 border rounded bg-success text-white">
                                            <span className="d-block small">Confidence Score</span>
                                            <strong className="fs-5">
                                                {selectedReport.confidence !== undefined
                                                    ? `${(selectedReport.confidence > 1 ? selectedReport.confidence : selectedReport.confidence * 100).toFixed(1)}%`
                                                    : "N/A"}
                                            </strong>
                                        </div>
                                    </div>
                                </div>

                                {/* Image Previews */}
                                <div className="row g-3 text-center">
                                    {selectedReport.prediction_details?.uploaded_image && (
                                        <div className="col-md-6">
                                            <div className="border rounded p-2 bg-dark text-white">
                                                <span className="small d-block mb-2">Original Dental X-Ray</span>
                                                <img
                                                    src={selectedReport.prediction_details.uploaded_image}
                                                    alt="Original Dental X-Ray"
                                                    className="img-fluid rounded"
                                                    style={{ maxHeight: "220px", objectFit: "contain" }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {selectedReport.prediction_details?.heatmap_image && (
                                        <div className="col-md-6">
                                            <div className="border rounded p-2 bg-dark text-white">
                                                <span className="small d-block mb-2">Grad-CAM Heatmap</span>
                                                <img
                                                    src={selectedReport.prediction_details.heatmap_image}
                                                    alt="Grad-CAM Heatmap"
                                                    className="img-fluid rounded"
                                                    style={{ maxHeight: "220px", objectFit: "contain" }}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="modal-footer justify-content-between">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    onClick={() => setSelectedReport(null)}
                                >
                                    Close
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-success"
                                    onClick={() => handleDownload(selectedReport.id, selectedReport.pdf_file)}
                                >
                                    Download PDF Report
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Reports;