function ReportCard({ report, onDownload }) {
    if (!report) return null;

    const patientName = report.patient_name || report.patient_details?.full_name || `Patient #${report.patient}`;
    const disease = report.predicted_disease || report.prediction_details?.predicted_disease || "N/A";

    return (
        <div className="med-card h-100 p-3">
            <div className="d-flex justify-content-between align-items-start mb-2">
                <span className="fw-bold text-dark">#REP-{report.id}</span>
                <span className="badge-med-primary">{disease}</span>
            </div>
            <h6 className="fw-bold text-dark mb-1">{patientName}</h6>
            <p className="text-muted small mb-3">
                Generated: {report.generated_at ? new Date(report.generated_at).toLocaleDateString() : "N/A"}
            </p>

            <button className="btn btn-med-primary btn-sm w-100" onClick={() => onDownload && onDownload(report.id, report.pdf_file)}>
                📄 Download PDF
            </button>
        </div>
    );
}

export default ReportCard;
