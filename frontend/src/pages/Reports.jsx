import { useState, useEffect, useMemo } from "react";
import {
    FiDownload,
    FiPrinter,
    FiSearch,
    FiEye,
} from "react-icons/fi";
import { getReports, downloadReport } from "../services/reportService";
import { useToast } from "../components/ui/ToastContext";

function Reports() {
    const { addToast } = useToast();
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedReport, setSelectedReport] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    useEffect(() => {
        getReports()
            .then((data) => setReports(Array.isArray(data) ? data : []))
            .catch((err) => addToast(err.message || "Failed to load reports.", "error"))
            .finally(() => setLoading(false));
    }, [addToast]);

    const filteredReports = useMemo(() => {
        return reports.filter((rep) => {
            const q = searchQuery.toLowerCase();
            const pName = (rep.patient_name || rep.patient_details?.full_name || "").toLowerCase();
            const disease = (rep.predicted_disease || rep.prediction_details?.predicted_disease || "").toLowerCase();
            return pName.includes(q) || disease.includes(q) || String(rep.id).includes(q);
        });
    }, [reports, searchQuery]);

    const totalPages = Math.ceil(filteredReports.length / itemsPerPage) || 1;
    const paginatedReports = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredReports.slice(start, start + itemsPerPage);
    }, [filteredReports, currentPage]);

    const handleDownload = (reportId, pdfUrl) => {
        if (reportId) {
            downloadReport(reportId);
            addToast("Downloading PDF report...", "info");
        } else if (pdfUrl) {
            window.open(pdfUrl, "_blank");
        }
    };

    return (
        <div className="d-flex flex-column gap-4">
            {/* Top Header */}
            <div>
                <h1 className="dashboard-title m-0">Clinical Reports</h1>
                <span className="small-text">Official ReportLab PDF records generated for patients</span>
            </div>

            {/* Toolbar Search Bar */}
            <div className="custom-card p-3 d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div className="small-text font-semibold">
                    Showing {filteredReports.length} Available Reports
                </div>
                <div className="navbar-search patient-search-box">
                    <FiSearch className="navbar-search-icon" />
                    <input
                        type="text"
                        placeholder="Search report ID, patient..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            {/* Professional Table */}
            <div className="custom-table-responsive">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Report ID</th>
                                <th>Patient Name</th>
                                <th>Condition</th>
                                <th>Attending Physician</th>
                                <th>Generated Date</th>
                                <th className="text-center">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        Loading reports directory...
                                    </td>
                                </tr>
                            ) : paginatedReports.length > 0 ? (
                                paginatedReports.map((rep) => {
                                    const pName = rep.patient_name || rep.patient_details?.full_name || `Patient #${rep.patient}`;
                                    const disease = rep.predicted_disease || rep.prediction_details?.predicted_disease || "N/A";
                                    return (
                                        <tr key={rep.id}>
                                            <td className="fw-mono font-bold text-primary">#REP-{rep.id}</td>
                                            <td className="fw-bold">{pName}</td>
                                            <td>
                                                <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-2 px-2 py-1">
                                                    {disease}
                                                </span>
                                            </td>
                                            <td className="text-muted">Dr. Sarah Jenkins, MD</td>
                                            <td className="text-muted small">
                                                {new Date(rep.generated_at).toLocaleString()}
                                            </td>
                                            <td className="text-center">
                                                <button
                                                    onClick={() => setSelectedReport(rep)}
                                                    className="table-action-btn"
                                                    title="View Report Preview"
                                                >
                                                    <FiEye />
                                                </button>
                                                <button
                                                    onClick={() => handleDownload(rep.id, rep.pdf_file)}
                                                    className="btn btn-sm btn-primary rounded-2 px-3 ms-2 font-semibold"
                                                >
                                                    <FiDownload /> Download PDF
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        No reports found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="p-3 border-top d-flex align-items-center justify-content-between text-muted small">
                        <span>Page {currentPage} of {totalPages}</span>
                        <div className="d-flex gap-2">
                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                                className="btn btn-sm btn-outline-secondary rounded-2"
                            >
                                Previous
                            </button>
                            <button
                                disabled={currentPage === totalPages}
                                onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                                className="btn btn-sm btn-outline-secondary rounded-2"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Preview */}
            {selectedReport && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.6)" }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 p-3 shadow-lg">
                            <div className="modal-header border-bottom pb-3">
                                <h5 className="modal-title fw-bold text-primary">Report Preview #REP-{selectedReport.id}</h5>
                                <button type="button" className="btn-close" onClick={() => setSelectedReport(null)}></button>
                            </div>
                            <div className="modal-body py-4">
                                <div className="p-3 bg-light rounded-3 border mb-3">
                                    <div className="fw-bold text-dark mb-1">
                                        Patient: {selectedReport.patient_name || selectedReport.patient_details?.full_name}
                                    </div>
                                    <div className="small text-muted">Attending Physician: Dr. Sarah Jenkins, MD</div>
                                </div>

                                <div className="p-3 bg-primary-subtle text-primary border border-primary-subtle rounded-3 mb-3">
                                    <div className="small text-uppercase fw-bold">Diagnosed Condition</div>
                                    <div className="fs-4 fw-bold">{selectedReport.predicted_disease || selectedReport.prediction_details?.predicted_disease}</div>
                                </div>
                            </div>
                            <div className="modal-footer border-top pt-3 d-flex justify-content-between">
                                <button type="button" className="btn btn-light rounded-2" onClick={() => setSelectedReport(null)}>
                                    Close Preview
                                </button>
                                <div className="d-flex gap-2">
                                    <button type="button" className="btn btn-secondary rounded-2" onClick={() => window.print()}>
                                        <FiPrinter /> Print
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-primary rounded-2"
                                        onClick={() => handleDownload(selectedReport.id, selectedReport.pdf_file)}
                                    >
                                        <FiDownload /> Download PDF
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Reports;