import { useState, useEffect, useRef } from "react";
import {
    FiUploadCloud,
    FiX,
    FiRefreshCw,
    FiSliders,
    FiCpu,
    FiUser,
    FiZap,
    FiInfo,
    FiAlertTriangle,
    FiFileText,
} from "react-icons/fi";
import { getPatients } from "../services/patientService";
import { predictImage } from "../services/predictionService";
import { downloadReport } from "../services/reportService";
import { useToast } from "../components/ui/ToastContext";

const DISEASE_METADATA = {
    "Dental Caries": { icon: "🦷", risk: "Moderate Risk", severity: "Stage 2", desc: "Enamel demineralization detected near molar occlusal surfaces.", recommendation: "Perform localized restoration and apply topical fluoride treatment." },
    "Gingivitis": { icon: "🩸", risk: "Low Risk", severity: "Stage 1", desc: "Marginal gingival inflammation observed near anterior lower jaw.", recommendation: "Schedule professional prophylaxis and prescribe antibacterial oral rinse." },
    "Periodontitis": { icon: "⚠️", risk: "High Risk", severity: "Stage 3", desc: "Alveolar bone resorption and periodontal pocket depth extension detected.", recommendation: "Urgent deep scaling, root planing, and periodontist evaluation." },
    "Periapical Lesion": { icon: "🔴", risk: "High Risk", severity: "Stage 3", desc: "Radiolucent area around root apex indicating apical periodontitis or cyst.", recommendation: "Initiate endodontic root canal therapy or surgical apical curettage." },
    "Dental Calculus": { icon: "🧱", risk: "Low Risk", severity: "Stage 1", desc: "Calcified plaque deposit visualized along lower incisor lingual margins.", recommendation: "Perform ultrasonic scaling and oral hygiene instruction." },
    "Impacted Tooth": { icon: "🦷", risk: "Moderate Risk", severity: "Stage 2", desc: "Third molar eruption obstructed by adjacent second molar anatomical structure.", recommendation: "Evaluate panoramic radiograph for prophylactic surgical extraction." },
    "Healthy Teeth": { icon: "✅", risk: "No Risk", severity: "Normal", desc: "Intact enamel, healthy alveolar bone height, and no radiolucencies.", recommendation: "Continue routine 6-month preventive checkups and cleanings." },

    "BDC-BDR": { icon: "🔴", risk: "High Risk", severity: "Stage 3", desc: "Broken Dental Crown / Root defect observed.", recommendation: "Immediate restorative or prosthodontic evaluation." },
    "Caries": { icon: "🦷", risk: "Moderate Risk", severity: "Stage 2", desc: "Demineralized tooth structure detected.", recommendation: "Perform dental filling or composite restoration." },
    "Fractured Teeth": { icon: "⚡", risk: "High Risk", severity: "Stage 3", desc: "Structural fracture line visible on crown/root.", recommendation: "Endodontic or crown restoration assessment." },
    "Impacted teeth": { icon: "🦷", risk: "Moderate Risk", severity: "Stage 2", desc: "Unerupted or impinging tooth position.", recommendation: "Surgical consultation and panoramic tracking." },
    "Infection": { icon: "⚠️", risk: "High Risk", severity: "Stage 3", desc: "Apical radiolucency / inflammatory focus.", recommendation: "Endodontic therapy and antibiotic evaluation." },
};

const LOADING_STEPS = [
    "Loading AI Model...",
    "Processing Dental OPG Image...",
    "Extracting Features...",
    "Generating Heatmap...",
    "Analyzing Disease...",
    "Preparing Report...",
    "Almost Done...",
];

function Prediction() {
    const { addToast } = useToast();

    const [patients, setPatients] = useState([]);
    const [selectedPatientId, setSelectedPatientId] = useState("");
    const [selectedPatient, setSelectedPatient] = useState(null);

    const [selectedFile, setSelectedFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);

    const [loading, setLoading] = useState(false);
    const [loadingStepIndex, setLoadingStepIndex] = useState(0);

    const [predictionResult, setPredictionResult] = useState(null);
    const [heatmapOpacity, setHeatmapOpacity] = useState(0.5);

    const fileInputRef = useRef(null);

    useEffect(() => {
        getPatients()
            .then((data) => setPatients(Array.isArray(data) ? data : []))
            .catch(() => setPatients([]));
    }, []);

    const handlePatientSelect = (e) => {
        const pId = e.target.value;
        setSelectedPatientId(pId);
        const p = patients.find((pat) => String(pat.id) === String(pId) || String(pat.patient_id) === String(pId));
        setSelectedPatient(p || null);
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 50 * 1024 * 1024) {
                addToast("File size exceeds maximum limit of 50MB.", "error");
                return;
            }
            setSelectedFile(file);
            setImagePreview(URL.createObjectURL(file));
            setPredictionResult(null);
            addToast("Dental OPG X-ray uploaded successfully.", "success");
        }
    };

    const handleRunDiagnosis = async (e) => {
        e.preventDefault();
        if (!selectedFile) {
            addToast("Please upload a dental OPG X-ray image.", "warning");
            return;
        }

        setLoading(true);
        setLoadingStepIndex(0);
        setPredictionResult(null);

        const stepInterval = setInterval(() => {
            setLoadingStepIndex((prev) => (prev < LOADING_STEPS.length - 1 ? prev + 1 : prev));
        }, 600);

        try {
            const formData = new FormData();
            formData.append("image", selectedFile);
            if (selectedPatientId) {
                formData.append("patient_id", selectedPatientId);
            }

            const result = await predictImage(formData);
            clearInterval(stepInterval);
            setPredictionResult(result);
            addToast("AI Diagnostic Inference Completed!", "success");
        } catch (err) {
            clearInterval(stepInterval);
            addToast(err.message || "AI Inference failed.", "error");
        } finally {
            setLoading(false);
        }
    };

    const diseaseName = predictionResult?.predicted_disease || "Healthy Teeth";
    const meta = DISEASE_METADATA[diseaseName] || DISEASE_METADATA["Healthy Teeth"];

    const confidenceScore = predictionResult?.confidence || 0;
    const formattedConf = (confidenceScore > 1 ? confidenceScore : confidenceScore * 100).toFixed(1);
    const probsDict = predictionResult?.probability || predictionResult?.probabilities || {};

    return (
        <div className="d-flex flex-column gap-4">
            <div>
                <h1 className="dashboard-title">New AI Prediction</h1>
                <p className="small-text m-0">
                    Upload a Dental OPG X-ray for deep learning disease classification and Grad-CAM explainability
                </p>
            </div>

            {/* Two-Column Layout */}
            <div className="prediction-layout">
                {/* LEFT COLUMN: Patient Selection, Image Upload, Preview, Analyze Button */}
                <div className="d-flex flex-column gap-4">
                    {/* Patient Selection Card */}
                    <div className="custom-card">
                        <div className="d-flex align-items-center gap-2 mb-3">
                            <FiUser className="text-primary fs-5" />
                            <h2 className="card-title-custom m-0">Patient Selection</h2>
                        </div>
                        <select
                            value={selectedPatientId}
                            onChange={handlePatientSelect}
                            className="form-select-custom w-100 mb-3"
                        >
                            <option value="">-- Select Patient Profile --</option>
                            {patients.map((p) => (
                                <option key={p.id} value={p.id}>
                                    #{p.patient_id || p.id} - {p.full_name || p.name} ({p.gender}, {p.age}y)
                                </option>
                            ))}
                        </select>

                        {selectedPatient && (
                            <div className="p-3 bg-light rounded-3 small">
                                <div className="d-flex justify-content-between fw-bold text-dark mb-1">
                                    <span>#{selectedPatient.patient_id || selectedPatient.id} - {selectedPatient.name || selectedPatient.full_name}</span>
                                    <span className="text-primary">{selectedPatient.gender}, {selectedPatient.age}y</span>
                                </div>
                                <div className="text-muted">Phone: {selectedPatient.phone || selectedPatient.phone_number || "N/A"}</div>
                            </div>
                        )}
                    </div>

                    {/* Image Upload & Preview Card */}
                    <div className="custom-card d-flex flex-column gap-3">
                        <h2 className="card-title-custom m-0">Upload Dental OPG X-ray</h2>

                        <div
                            onClick={() => fileInputRef.current?.click()}
                            className="upload-dropzone"
                        >
                            <input
                                type="file"
                                ref={fileInputRef}
                                onChange={handleFileChange}
                                accept="image/*"
                                className="d-none"
                            />
                            <div className="upload-icon-wrapper">
                                <FiUploadCloud />
                            </div>
                            <div className="fw-bold text-dark mb-1">
                                {selectedFile ? selectedFile.name : "Click to Drag & Drop Dental OPG Image"}
                            </div>
                            <div className="small-text">Supports JPG, PNG, WEBP (Max 50MB)</div>
                        </div>

                        {/* Preview */}
                        {imagePreview && (
                            <div className="d-flex flex-column gap-2">
                                <div className="heatmap-comparison-viewer">
                                    <img src={imagePreview} alt="Preview" />
                                </div>
                                <div className="d-flex gap-2">
                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        className="btn btn-sm btn-light flex-grow-1 border fw-semibold d-flex align-items-center justify-content-center gap-2"
                                    >
                                        <FiRefreshCw /> Replace Image
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setSelectedFile(null);
                                            setImagePreview(null);
                                            setPredictionResult(null);
                                        }}
                                        className="btn btn-sm btn-outline-danger font-semibold d-flex align-items-center justify-content-center gap-2"
                                    >
                                        <FiX /> Remove
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Analyze Action Button */}
                        <button
                            type="button"
                            onClick={handleRunDiagnosis}
                            disabled={loading || !selectedFile}
                            className="btn btn-primary rounded-3 py-3 font-bold w-100 d-flex align-items-center justify-content-center gap-2 shadow"
                        >
                            {loading ? (
                                <>
                                    <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                    <span>Analyzing Radiograph...</span>
                                </>
                            ) : (
                                <>
                                    <FiZap /> Run AI Diagnosis
                                </>
                            )}
                        </button>

                        {/* Loading Messages Progress */}
                        {loading && (
                            <div className="p-3 bg-light rounded-3 border">
                                <div className="d-flex justify-content-between small fw-bold text-primary mb-1">
                                    <span>{LOADING_STEPS[loadingStepIndex]}</span>
                                    <span>{Math.round(((loadingStepIndex + 1) / LOADING_STEPS.length) * 100)}%</span>
                                </div>
                                <div className="progress" style={{ height: "6px" }}>
                                    <div
                                        className="progress-bar bg-primary progress-bar-striped progress-bar-animated"
                                        role="progressbar"
                                        style={{ width: `${((loadingStepIndex + 1) / LOADING_STEPS.length) * 100}%` }}
                                    ></div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* RIGHT COLUMN: Prediction Result Card */}
                <div className="d-flex flex-column gap-4">
                    {predictionResult ? (
                        <div className="custom-card d-flex flex-column gap-4">
                            {/* Result Summary */}
                            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 pb-3 border-bottom">
                                <div>
                                    <span className="small-text text-uppercase font-bold">Primary Diagnosis</span>
                                    <h2 className="dashboard-title text-primary m-0 mt-1">{diseaseName}</h2>
                                    <p className="small-text m-0 mt-1">{meta.desc}</p>
                                </div>

                                <div className="text-end">
                                    <span className="badge bg-success-subtle text-success fs-6 px-3 py-2 rounded-3 fw-bold">
                                        {formattedConf}% Confidence
                                    </span>
                                    <div className="small text-muted mt-1">{meta.risk} • {meta.severity}</div>
                                </div>
                            </div>

                            {/* Grad-CAM Viewer with Opacity Slider */}
                            <div>
                                <div className="d-flex align-items-center justify-content-between mb-2">
                                    <h3 className="card-title-custom m-0">Grad-CAM Heatmap (XAI)</h3>
                                    <div className="d-flex align-items-center gap-2 small text-muted">
                                        <FiSliders /> Blend: {Math.round(heatmapOpacity * 100)}%
                                        <input
                                            type="range"
                                            min="0"
                                            max="1"
                                            step="0.05"
                                            value={heatmapOpacity}
                                            onChange={(e) => setHeatmapOpacity(parseFloat(e.target.value))}
                                            style={{ width: "80px" }}
                                        />
                                    </div>
                                </div>

                                <div className="heatmap-comparison-viewer">
                                    {(imagePreview || predictionResult.uploaded_image) && (
                                        <img src={imagePreview || predictionResult.uploaded_image} alt="Original OPG" />
                                    )}

                                    {predictionResult.heatmap_image && (
                                        <img
                                            src={predictionResult.heatmap_image}
                                            alt="Grad-CAM Heatmap"
                                            className="heatmap-overlay"
                                            style={{ opacity: heatmapOpacity }}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Probabilities Breakdown */}
                            {Object.keys(probsDict).length > 0 && (
                                <div>
                                    <h3 className="card-title-custom mb-2">Probability Distribution</h3>
                                    <div className="row g-2">
                                        {Object.entries(probsDict).map(([lbl, val]) => (
                                            <div key={lbl} className="col-6">
                                                <div className="p-2 bg-light rounded-2 d-flex justify-content-between small">
                                                    <span className="fw-semibold text-secondary">{lbl}</span>
                                                    <span className="fw-bold text-primary">{(Number(val) * (val <= 1 ? 100 : 1)).toFixed(1)}%</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Recommendation & Generate PDF Button */}
                            <div className="p-3 bg-light rounded-3 border">
                                <h4 className="fw-bold text-dark fs-6 d-flex align-items-center gap-2 mb-1">
                                    <FiInfo className="text-primary" /> Clinical Recommendation
                                </h4>
                                <p className="small text-muted m-0 mb-3">{meta.recommendation}</p>

                                <button
                                    onClick={() => {
                                        if (predictionResult.report_id) {
                                            downloadReport(predictionResult.report_id);
                                        } else {
                                            addToast("Report file generated.", "info");
                                        }
                                    }}
                                    className="btn btn-outline-primary rounded-3 font-semibold w-100 d-flex align-items-center justify-content-center gap-2"
                                >
                                    <FiFileText /> Generate Official PDF Report
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="custom-card p-5 text-center d-flex flex-column align-items-center justify-content-center min-vh-50">
                            <div className="upload-icon-wrapper mb-3">
                                <FiCpu />
                            </div>
                            <h3 className="card-title-custom mb-2">Awaiting Diagnostic Input</h3>
                            <p className="small-text max-w-md m-0">
                                Select a patient profile and upload a Dental OPG X-ray image to view AI diagnostic output and heatmap overlays.
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Prediction;