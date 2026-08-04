function PredictionCard({ prediction, onGeneratePDF }) {
    if (!prediction) return null;

    const probabilitiesDict = prediction.probability || prediction.probabilities || {};

    return (
        <div className="med-card">
            <div className="med-card-header">
                <h3 className="card-header-title">Diagnostic Results</h3>
                <span className="badge-med-success">
                    {(prediction.confidence > 1 ? prediction.confidence : prediction.confidence * 100).toFixed(1)}% Confidence
                </span>
            </div>
            <div className="med-card-body">
                <div className="row g-3 mb-4">
                    <div className="col-md-6">
                        <div className="p-3 border rounded bg-light">
                            <span className="text-muted small d-block">Predicted Disease</span>
                            <h4 className="fw-bold text-primary mb-0">{prediction.predicted_disease}</h4>
                        </div>
                    </div>
                    <div className="col-md-6">
                        <div className="p-3 border rounded bg-light">
                            <span className="text-muted small d-block">Patient Reference</span>
                            <strong className="text-dark">
                                {prediction.patient_name || prediction.patient_details?.full_name || `Patient #${prediction.patient}`}
                            </strong>
                        </div>
                    </div>
                </div>

                <div className="row g-3 text-center mb-4">
                    {prediction.uploaded_image && (
                        <div className="col-md-6">
                            <span className="text-muted small fw-bold d-block mb-2">Original Dental X-Ray</span>
                            <div className="image-preview-frame">
                                <img src={prediction.uploaded_image} alt="Original Dental X-Ray" />
                            </div>
                        </div>
                    )}
                    {prediction.heatmap_image && (
                        <div className="col-md-6">
                            <span className="text-danger small fw-bold d-block mb-2">Grad-CAM Heatmap</span>
                            <div className="image-preview-frame">
                                <img src={prediction.heatmap_image} alt="Grad-CAM Heatmap" />
                            </div>
                        </div>
                    )}
                </div>

                {Object.keys(probabilitiesDict).length > 0 && (
                    <div className="mb-4">
                        <span className="text-muted small fw-bold d-block mb-2">Probability Distribution</span>
                        <div className="row g-2">
                            {Object.entries(probabilitiesDict).map(([label, prob]) => (
                                <div key={label} className="col-6 col-md-4">
                                    <div className="p-2 border rounded bg-white d-flex justify-content-between align-items-center">
                                        <span className="small fw-semibold">{label}</span>
                                        <span className="badge-med-primary">
                                            {(Number(prob) * (prob <= 1 ? 100 : 1)).toFixed(1)}%
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {onGeneratePDF && (
                    <button className="btn btn-med-primary w-100 py-2" onClick={onGeneratePDF}>
                        📄 Generate & Download PDF Report
                    </button>
                )}
            </div>
        </div>
    );
}

export default PredictionCard;
