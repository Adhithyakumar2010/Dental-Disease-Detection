import { useState, useEffect, useCallback } from "react";
import { FiBarChart2, FiRefreshCw } from "react-icons/fi";
import { getAnalyticsData } from "../services/dashboardService";
import DiseasePieChart from "../components/charts/PieChart";
import PredictionLineChart from "../components/charts/LineChart";
import ConfidenceBarChart from "../components/charts/BarChart";
import { useToast } from "../components/ui/ToastContext";

function Analytics() {
    const { addToast } = useToast();
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchAnalytics = useCallback(() => {
        setLoading(true);
        getAnalyticsData()
            .then((data) => setAnalytics(data))
            .catch((err) => addToast(err.message || "Failed to load analytics data.", "error"))
            .finally(() => setLoading(false));
    }, [addToast]);

    useEffect(() => {
        fetchAnalytics();
    }, [fetchAnalytics]);

    return (
        <div className="d-flex flex-column gap-4">
            {/* Top Header */}
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div>
                    <h1 className="dashboard-title m-0">Clinical Analytics & Metrics</h1>
                    <span className="small-text">Interactive Chart.js visualizations for dental diagnosis data</span>
                </div>
                <button
                    onClick={fetchAnalytics}
                    disabled={loading}
                    className="btn btn-outline-secondary rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2"
                >
                    <FiRefreshCw className={loading ? "spin" : ""} /> Refresh Analytics
                </button>
            </div>

            {/* Bootstrap Cards Grid with Chart.js */}
            <div className="row g-4">
                {/* 1. Monthly Predictions (Line Chart) */}
                <div className="col-12 col-lg-6">
                    <div className="custom-card h-100">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <h2 className="card-title-custom m-0">Monthly Prediction Trend</h2>
                            <span className="badge bg-primary-subtle text-primary">Chart.js Line</span>
                        </div>
                        <PredictionLineChart data={analytics?.prediction_history || []} />
                    </div>
                </div>

                {/* 2. Disease Distribution (Doughnut/Pie Chart) */}
                <div className="col-12 col-lg-6">
                    <div className="custom-card h-100">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <h2 className="card-title-custom m-0">Disease Distribution</h2>
                            <span className="badge bg-info-subtle text-info">Chart.js Doughnut</span>
                        </div>
                        <DiseasePieChart data={analytics?.disease_distribution || []} />
                    </div>
                </div>

                {/* 3. Prediction Accuracy / Confidence (Bar Chart) */}
                <div className="col-12 col-lg-6">
                    <div className="custom-card h-100">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <h2 className="card-title-custom m-0">Confidence Score Analysis</h2>
                            <span className="badge bg-success-subtle text-success">Chart.js Bar</span>
                        </div>
                        <ConfidenceBarChart data={analytics?.confidence_distribution || []} />
                    </div>
                </div>

                {/* 4. Patients by Age Group */}
                <div className="col-12 col-lg-6">
                    <div className="custom-card h-100">
                        <div className="d-flex align-items-center justify-content-between mb-3">
                            <h2 className="card-title-custom m-0">Patient Demographics (Age)</h2>
                            <span className="badge bg-warning-subtle text-warning">Chart.js Bar</span>
                        </div>
                        <ConfidenceBarChart
                            data={[
                                { disease: "18-25", avg_confidence: 24 },
                                { disease: "26-35", avg_confidence: 45 },
                                { disease: "36-50", avg_confidence: 38 },
                                { disease: "51-65", avg_confidence: 29 },
                                { disease: "65+", avg_confidence: 18 },
                            ]}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Analytics;