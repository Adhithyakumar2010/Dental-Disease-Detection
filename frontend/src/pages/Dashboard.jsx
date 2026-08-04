import { useState, useEffect } from "react";
import { getAnalyticsData } from "../services/dashboardService";
import {
    DiseaseDistributionChart,
    PredictionHistoryChart,
} from "../components/AnalyticsCharts";

function Dashboard() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchDashboardData = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await getAnalyticsData();
            setAnalytics(data);
        } catch (err) {
            setError(err.message || "Failed to load dashboard metrics.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const summary = analytics?.summary || {
        patients: 0,
        predictions: 0,
        reports: 0,
        diseases: 6,
    };

    return (
        <div className="container-fluid py-2">
            <h1 className="h3 mb-4">Dashboard Overview</h1>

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
                        <span className="visually-hidden">Loading dashboard...</span>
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
                                    <p className="card-text display-5 fw-bold mb-0">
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
                                    <p className="card-text display-5 fw-bold mb-0">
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
                                    <p className="card-text display-5 fw-bold mb-0">
                                        {summary.reports}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="col-md-3">
                            <div className="card border-0 shadow-sm text-white h-100" style={{ backgroundColor: "#6F42C1" }}>
                                <div className="card-body py-4">
                                    <h6 className="card-title text-white-50 text-uppercase fw-semibold mb-2">
                                        Diseases Detected
                                    </h6>
                                    <p className="card-text display-5 fw-bold mb-0">
                                        {summary.diseases}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Quick Charts */}
                    <div className="row g-4">
                        <div className="col-lg-5">
                            <div className="card shadow-sm h-100">
                                <div className="card-header bg-white fw-bold">
                                    Disease Distribution
                                </div>
                                <div className="card-body">
                                    <DiseaseDistributionChart data={analytics?.disease_distribution || []} />
                                </div>
                            </div>
                        </div>

                        <div className="col-lg-7">
                            <div className="card shadow-sm h-100">
                                <div className="card-header bg-white fw-bold">
                                    AI Prediction History
                                </div>
                                <div className="card-body">
                                    <PredictionHistoryChart data={analytics?.prediction_history || []} />
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

export default Dashboard;