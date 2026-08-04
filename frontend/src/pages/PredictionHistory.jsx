import { useState, useEffect, useMemo } from "react";
import {
    FiSearch,
    FiDownload,
    FiPrinter,
    FiEye,
    FiFilter,
    FiX,
    FiClock,
} from "react-icons/fi";
import { getPredictions } from "../services/predictionService";
import { useToast } from "../components/ui/ToastContext";

function PredictionHistory() {
    const { addToast } = useToast();
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(true);

    const [searchQuery, setSearchQuery] = useState("");
    const [diseaseFilter, setDiseaseFilter] = useState("ALL");
    const [selectedPrediction, setSelectedPrediction] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 8;

    useEffect(() => {
        getPredictions()
            .then((data) => setPredictions(Array.isArray(data) ? data : []))
            .catch((err) => addToast(err.message || "Failed to load prediction history.", "error"))
            .finally(() => setLoading(false));
    }, [addToast]);

    const filteredPredictions = useMemo(() => {
        return predictions.filter((pred) => {
            const matchesQuery =
                !searchQuery ||
                (pred.predicted_disease && pred.predicted_disease.toLowerCase().includes(searchQuery.toLowerCase())) ||
                (pred.patient_name && pred.patient_name.toLowerCase().includes(searchQuery.toLowerCase())) ||
                String(pred.id).includes(searchQuery);

            const matchesDisease = diseaseFilter === "ALL" || pred.predicted_disease === diseaseFilter;

            return matchesQuery && matchesDisease;
        });
    }, [predictions, searchQuery, diseaseFilter]);

    const totalPages = Math.ceil(filteredPredictions.length / itemsPerPage) || 1;
    const paginatedPredictions = useMemo(() => {
        const start = (currentPage - 1) * itemsPerPage;
        return filteredPredictions.slice(start, start + itemsPerPage);
    }, [filteredPredictions, currentPage]);

    const handleExportCSV = () => {
        if (filteredPredictions.length === 0) return;
        const headers = ["Prediction ID,Patient,Disease,Confidence,Date\n"];
        const rows = filteredPredictions.map(
            (p) => `${p.id},"${p.patient_name || p.patient}","${p.predicted_disease}",${p.confidence},"${p.prediction_date}"\n`
        );
        const blob = new Blob([...headers, ...rows], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `Prediction_History_${Date.now()}.csv`;
        a.click();
        addToast("Exported prediction history to CSV.", "success");
    };

    const probabilitiesDict = selectedPrediction
        ? selectedPrediction.probability || selectedPrediction.probabilities || {}
        : {};

    return (
        <div className="d-flex flex-column gap-4">
            {/* Title Header & Export Actions */}
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div>
                    <h1 className="dashboard-title m-0 d-flex align-items-center gap-2">
                        <FiClock className="text-primary" /> Prediction History
                    </h1>
                    <span className="small-text">
                        Comprehensive archives of past AI diagnostic inferences and heatmap visualizations
                    </span>
                </div>

                <div className="d-flex align-items-center gap-2">
                    <button
                        onClick={handleExportCSV}
                        className="btn btn-sm btn-outline-secondary rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2"
                    >
                        <FiDownload /> Export CSV
                    </button>
                    <button
                        onClick={() => window.print()}
                        className="btn btn-sm btn-primary rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2"
                    >
                        <FiPrinter /> Print Archive
                    </button>
                </div>
            </div>

            {/* Filter Toolbar */}
            <div className="custom-card p-3 d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div className="navbar-search patient-search-box">
                    <FiSearch className="navbar-search-icon" />
                    <input
                        type="text"
                        placeholder="Search by ID, patient, condition..."
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setCurrentPage(1);
                        }}
                    />
                </div>

                <div className="d-flex align-items-center gap-2">
                    <FiFilter className="text-muted" />
                    <select
                        value={diseaseFilter}
                        onChange={(e) => {
                            setDiseaseFilter(e.target.value);
                            setCurrentPage(1);
                        }}
                        className="form-select-custom"
                    >
                        <option value="ALL">All Conditions</option>
                        <option value="Caries">Caries</option>
                        <option value="Gingivitis">Gingivitis</option>
                        <option value="Periodontitis">Periodontitis</option>
                        <option value="Impacted Teeth">Impacted Teeth</option>
                        <option value="Healthy Teeth">Healthy Teeth</option>
                    </select>
                </div>
            </div>

            {/* History Table */}
            <div className="custom-table-responsive">
                <div className="table-responsive">
                    <table className="custom-table">
                        <thead>
                            <tr>
                                <th>Prediction ID</th>
                                <th>Patient</th>
                                <th>Condition</th>
                                <th>Confidence</th>
                                <th>Date</th>
                                <th className="text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        Loading history...
                                    </td>
                                </tr>
                            ) : paginatedPredictions.length > 0 ? (
                                paginatedPredictions.map((pred) => (
                                    <tr key={pred.id}>
                                        <td className="fw-mono fw-bold text-primary">#CAS-{pred.id}</td>
                                        <td className="fw-semibold">
                                            {pred.patient_name || pred.patient_details?.full_name || `Patient #${pred.patient}`}
                                        </td>
                                        <td>
                                            <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-2 px-2 py-1">
                                                {pred.predicted_disease}
                                            </span>
                                        </td>
                                        <td className="fw-bold text-success">
                                            {(pred.confidence > 1 ? pred.confidence : pred.confidence * 100).toFixed(1)}%
                                        </td>
                                        <td className="text-muted small">
                                            {new Date(pred.prediction_date).toLocaleString()}
                                        </td>
                                        <td className="text-center">
                                            <button
                                                onClick={() => setSelectedPrediction(pred)}
                                                className="table-action-btn"
                                                title="View Case Details"
                                            >
                                                <FiEye />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6" className="text-center py-4 text-muted">
                                        No predictions matching filter criteria.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Footer */}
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

            {/* Case Details Modal */}
            {selectedPrediction && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: "rgba(15,23,42,0.6)" }}>
                    <div className="modal-dialog modal-lg modal-dialog-centered">
                        <div className="modal-content rounded-4 border-0 p-3 shadow-lg">
                            <div className="modal-header border-bottom pb-3">
                                <div>
                                    <h5 className="modal-title fw-bold text-primary">Prediction Details #CAS-{selectedPrediction.id}</h5>
                                    <span className="small-text">Patient: {selectedPrediction.patient_name || selectedPrediction.patient}</span>
                                </div>
                                <button type="button" className="btn-close" onClick={() => setSelectedPrediction(null)}></button>
                            </div>
                            <div className="modal-body py-3 d-flex flex-column gap-3">
                                <div className="row g-3">
                                    <div className="col-6">
                                        <div className="p-3 bg-light rounded-3 border">
                                            <span className="small-text">Condition</span>
                                            <h4 className="fw-bold text-primary m-0 mt-1">{selectedPrediction.predicted_disease}</h4>
                                        </div>
                                    </div>
                                    <div className="col-6">
                                        <div className="p-3 bg-light rounded-3 border">
                                            <span className="small-text">Confidence</span>
                                            <h4 className="fw-bold text-success m-0 mt-1">
                                                {(selectedPrediction.confidence > 1 ? selectedPrediction.confidence : selectedPrediction.confidence * 100).toFixed(1)}%
                                            </h4>
                                        </div>
                                    </div>
                                </div>

                                <div className="row g-3 text-center">
                                    <div className="col-12 col-md-6">
                                        <span className="small-text fw-bold text-muted d-block mb-2">Original Dental OPG X-Ray</span>
                                        <div className="heatmap-comparison-viewer p-2">
                                            {selectedPrediction.uploaded_image ? (
                                                <img src={selectedPrediction.uploaded_image} alt="Original" />
                                            ) : (
                                                <span className="small text-muted">No Image</span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="col-12 col-md-6">
                                        <span className="small-text fw-bold text-danger d-block mb-2">Grad-CAM Heatmap</span>
                                        <div className="heatmap-comparison-viewer p-2">
                                            {selectedPrediction.heatmap_image ? (
                                                <img src={selectedPrediction.heatmap_image} alt="Heatmap" />
                                            ) : (
                                                <span className="small text-muted">No Heatmap Image</span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {Object.keys(probabilitiesDict).length > 0 && (
                                    <div>
                                        <span className="small-text fw-bold text-muted d-block mb-2">Probability Distribution</span>
                                        <div className="row g-2">
                                            {Object.entries(probabilitiesDict).map(([label, val]) => (
                                                <div key={label} className="col-4">
                                                    <div className="p-2 bg-light rounded-2 d-flex justify-content-between small">
                                                        <span className="fw-semibold text-secondary">{label}</span>
                                                        <span className="fw-bold text-primary">{(Number(val) * (val <= 1 ? 100 : 1)).toFixed(1)}%</span>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                            <div className="modal-footer border-top pt-2">
                                <button type="button" className="btn btn-secondary rounded-2" onClick={() => setSelectedPrediction(null)}>
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default PredictionHistory;
