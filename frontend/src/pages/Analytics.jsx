import { useState, useEffect } from "react";
import { getAnalyticsData } from "../services/dashboardService";
import {
    DiseaseDistributionChart,
    PredictionHistoryChart,
    ConfidenceDistributionChart,
    ReportHistoryChart,
} from "../components/AnalyticsCharts";

function Analytics() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchAnalytics = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getAnalyticsData();
            setAnalytics(data);
        } catch (err) {
            setError(err.message || "Failed to load analytics dashboard data.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAnalytics();
    }, []);

    const summary = analytics?.summary || {
        patients: 0,
        predictions: 0,
        reports: 0,
        diseases: 6,
    };

    return (
        <div className="container-fluid py-2">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="h3 mb-0">Analytics Dashboard</h1>
                <button
                    className="btn btn-outline-primary btn-sm"
                    onClick={fetchAnalytics}
                    disabled={loading}
                >
                    {loading ? "Refreshing..." : "Refresh Analytics"}
                </button>
            </div>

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

            {loading ? (
                <div className="d-flex justify-content-center align-items-center py-5">
                    <div className="spinner-border text-primary" role="status">
                        <span className="visually-hidden">Loading analytics...</span>
                    </div>
                </div>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="row g-4 mb-4">
                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm bg-primary text-white h-100">
                                <div className="card-body py-4">
                                    <h6 className="card-title text-white-50 text-uppercase fw-semibold mb-2">
                                        Total Patients
                                    </h6>
                                    <p className="card-text display-6 fw-bold mb-0">
                                        {summary.patients}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm bg-success text-white h-100">
                                <div className="card-body py-4">
                                    <h6 className="card-title text-white-50 text-uppercase fw-semibold mb-2">
                                        Total Predictions
                                    </h6>
                                    <p className="card-text display-6 fw-bold mb-0">
                                        {summary.predictions}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm bg-info text-white h-100">
                                <div className="card-body py-4">
                                    <h6 className="card-title text-white-50 text-uppercase fw-semibold mb-2">
                                        Total Reports
                                    </h6>
                                    <p className="card-text display-6 fw-bold mb-0">
                                        {summary.reports}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm bg-purple text-white h-100" style={{ backgroundColor: "#6F42C1" }}>
                                <div className="card-body py-4">
                                    <h6 className="card-title text-white-50 text-uppercase fw-semibold mb-2">
                                        Diseases Detected
                                    </h6>
                                    <p className="card-text display-6 fw-bold mb-0">
                                        {summary.diseases}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Chart Row 1: Pie Chart & Line Chart */}
                    <div className="row g-4 mb-4">
                        <div className="col-lg-5">
                            <div className="card shadow-sm h-100">
                                <div className="card-header bg-white fw-bold">
                                    Disease Distribution (Pie Chart)
                                </div>
                                <div className="card-body">
                                    <DiseaseDistributionChart data={analytics?.disease_distribution || []} />
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-7">
                            <div className="card shadow-sm h-100">
                                <div className="card-header bg-white fw-bold">
                                    Prediction Frequency (Line Chart)
                                </div>
                                <div className="card-body">
                                    <PredictionHistoryChart data={analytics?.prediction_history || []} />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Chart Row 2: Bar Chart 1 & Bar Chart 2 */}
                    <div className="row g-4 mb-4">
                        <div className="col-lg-6">
                            <div className="card shadow-sm h-100">
                                <div className="card-header bg-white fw-bold">
                                    Average AI Confidence (Bar Chart)
                                </div>
                                <div className="card-body">
                                    <ConfidenceDistributionChart data={analytics?.confidence_distribution || []} />
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-6">
                            <div className="card shadow-sm h-100">
                                <div className="card-header bg-white fw-bold">
                                    PDF Reports Generated (Bar Chart)
                                </div>
                                <div className="card-body">
                                    <ReportHistoryChart data={analytics?.report_history || []} />
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Analytics;