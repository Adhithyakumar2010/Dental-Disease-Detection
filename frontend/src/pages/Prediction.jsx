import { useState, useEffect, useRef } from "react";
import { getPredictions, predictImage } from "../services/predictionService";
import { getPatients } from "../services/patientService";

function Prediction() {
    const [patients, setPatients] = useState([]);
    const [selectedPatientId, setSelectedPatientId] = useState("");
    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [predictionResult, setPredictionResult] = useState(null);
    const [predictionsList, setPredictionsList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [historyLoading, setHistoryLoading] = useState(true);
    const [error, setError] = useState(null);

    const fileInputRef = useRef(null);

    const loadData = async () => {
        setHistoryLoading(true);
        try {
            const [patientsData, predictionsData] = await Promise.all([
                getPatients().catch(() => []),
                getPredictions().catch(() => []),
            ]);
            setPatients(Array.isArray(patientsData) ? patientsData : []);
            setPredictionsList(Array.isArray(predictionsData) ? predictionsData : []);
        } catch (err) {
            setError(err.message || "Failed to load prediction page data.");
        } finally {
            setHistoryLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setImagePreview(URL.createObjectURL(file));
            setPredictionResult(null);
        }
    };

    const handlePredictSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
            setError("Please select a dental X-ray image file to upload.");
            return;
        }

        setLoading(true);
        setError(null);
        setPredictionResult(null);

        try {
            const formData = new FormData();
            formData.append("image", selectedFile);
            if (selectedPatientId) {
                formData.append("patient_id", selectedPatientId);
            }

            const result = await predictImage(formData);
            setPredictionResult(result);

            // Refresh prediction history
            const updatedHistory = await getPredictions().catch(() => []);
            setPredictionsList(Array.isArray(updatedHistory) ? updatedHistory : []);
        } catch (err) {
            setError(err.message || "AI Inference failed. Please check the image and try again.");
        } finally {
            setLoading(false);
        }
    };

    const probabilitiesDict = predictionResult
        ? predictionResult.probability || predictionResult.probabilities || {}
        : {};

    return (
        <div className="container-fluid py-2">
            <h1 className="h3 mb-4">AI Prediction</h1>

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

            {/* Inference Card Form */}
            <div className="card shadow-sm mb-4">
                <div className="card-header bg-primary text-white">
                    <h5 className="card-title mb-0">Dental X-Ray Inference (Hybrid ResNet18 + CBAM)</h5>
                </div>
                <div className="card-body">
                    <form onSubmit={handlePredictSubmit}>
                        <div className="row g-3 align-items-end">
                            <div className="col-md-5">
                                <label className="form-label fw-semibold">Select Patient</label>
                                <select
                                    className="form-select"
                                    value={selectedPatientId}
                                    onChange={(e) => setSelectedPatientId(e.target.value)}
                                >
                                    <option value="">-- Choose Patient --</option>
                                    {patients.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.patient_id || p.id} - {p.full_name || p.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="col-md-5">
                                <label className="form-label fw-semibold">Upload Dental X-Ray Image</label>
                                <input
                                    type="file"
                                    className="form-control"
                                    accept="image/*"
                                    ref={fileInputRef}
                                    onChange={handleFileChange}
                                    required
                                />
                            </div>

                            <div className="col-md-2">
                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={loading || !selectedFile}
                                >
                                    {loading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Predicting...
                                        </>
                                    ) : (
                                        "Predict"
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>

                    {/* Prediction Result Display */}
                    {predictionResult && (
                        <div className="mt-4 p-4 border rounded bg-light">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <h5 className="text-success fw-bold mb-0">Prediction Result</h5>
                                {predictionResult.patient && (
                                    <span className="badge bg-secondary">
                                        Patient ID: {predictionResult.patient}
                                    </span>
                                )}
                            </div>

                            <div className="row g-4 align-items-center">
                                {(imagePreview || predictionResult.uploaded_image) && (
                                    <div className="col-md-4 text-center">
                                        <img
                                            src={imagePreview || predictionResult.uploaded_image}
                                            alt="Uploaded Dental X-Ray"
                                            className="img-fluid rounded border shadow-sm"
                                            style={{ maxHeight: "220px", objectFit: "cover" }}
                                        />
                                        <small className="text-muted d-block mt-2">Uploaded Dental X-Ray</small>
                                    </div>
                                )}

                                <div className={imagePreview || predictionResult.uploaded_image ? "col-md-8" : "col-md-12"}>
                                    <div className="mb-3">
                                        <span className="text-muted d-block small">Predicted Disease</span>
                                        <span className="fs-4 fw-bold text-primary">
                                            {predictionResult.predicted_disease}
                                        </span>
                                    </div>

                                    <div className="mb-3">
                                        <span className="text-muted d-block small">Confidence Score</span>
                                        <div className="d-flex align-items-center">
                                            <div className="progress flex-grow-1 me-3" style={{ height: "22px" }}>
                                                <div
                                                    className="progress-bar bg-success fw-semibold"
                                                    role="progressbar"
                                                    style={{ width: `${predictionResult.confidence}%` }}
                                                    aria-valuenow={predictionResult.confidence}
                                                    aria-valuemin="0"
                                                    aria-valuemax="100"
                                                >
                                                    {predictionResult.confidence}%
                                                </div>
                                            </div>
                                            <span className="fw-bold fs-6">{predictionResult.confidence}%</span>
                                        </div>
                                    </div>

                                    {typeof probabilitiesDict === "object" && Object.keys(probabilitiesDict).length > 0 && (
                                        <div>
                                            <span className="text-muted d-block small mb-2">Probability Distribution</span>
                                            <div className="row g-2">
                                                {Object.entries(probabilitiesDict).map(([label, prob]) => (
                                                    <div key={label} className="col-sm-6">
                                                        <div className="p-2 border rounded bg-white d-flex justify-content-between align-items-center">
                                                            <span className="small fw-semibold">{label}</span>
                                                            <span className="badge bg-secondary">
                                                                {(Number(prob) * (prob <= 1 ? 100 : 1)).toFixed(2)}%
                                                            </span>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Prediction History Table */}
            <div className="card shadow-sm">
                <div className="card-header bg-light">
                    <h5 className="card-title mb-0">Prediction History</h5>
                </div>
                <div className="card-body">
                    {historyLoading ? (
                        <div className="d-flex justify-content-center align-items-center py-4">
                            <div className="spinner-border text-primary" role="status">
                                <span className="visually-hidden">Loading...</span>
                            </div>
                        </div>
                    ) : (
                        <div className="table-responsive">
                            <table className="table table-striped table-hover table-bordered align-middle">
                                <thead className="table-dark">
                                    <tr>
                                        <th scope="col">#</th>
                                        <th scope="col">Patient</th>
                                        <th scope="col">Predicted Disease</th>
                                        <th scope="col">Confidence</th>
                                        <th scope="col">Prediction Date</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {predictionsList.length > 0 ? (
                                        predictionsList.map((pred, index) => (
                                            <tr key={pred.id || index}>
                                                <td>{index + 1}</td>
                                                <td className="fw-semibold">
                                                    {pred.patient_name ||
                                                        (typeof pred.patient_details === "object"
                                                            ? pred.patient_details?.patient_id || pred.patient_details?.full_name
                                                            : `Patient #${pred.patient || "N/A"}`)}
                                                </td>
                                                <td>
                                                    <span className="badge bg-primary fs-6">
                                                        {pred.predicted_disease || "Pending"}
                                                    </span>
                                                </td>
                                                <td>
                                                    {pred.confidence !== undefined && pred.confidence !== null
                                                        ? `${(pred.confidence > 1 ? pred.confidence : pred.confidence * 100).toFixed(1)}%`
                                                        : "N/A"}
                                                </td>
                                                <td>
                                                    {pred.prediction_date
                                                        ? new Date(pred.prediction_date).toLocaleString()
                                                        : "N/A"}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="5" className="text-center py-4 text-muted">
                                                No prediction records found.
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

export default Prediction;