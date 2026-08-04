import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
    FiUsers,
    FiCpu,
    FiFileText,
    FiActivity,
    FiArrowUpRight,
    FiPlusCircle,
} from "react-icons/fi";
import { getAnalyticsData } from "../services/dashboardService";
import { getPredictions } from "../services/predictionService";
import DiseasePieChart from "../components/charts/PieChart";
import PredictionLineChart from "../components/charts/LineChart";
import ConfidenceBarChart from "../components/charts/BarChart";

function Dashboard() {
    const [analytics, setAnalytics] = useState(null);
    const [recentPredictions, setRecentPredictions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([
            getAnalyticsData().catch(() => null),
            getPredictions().catch(() => []),
        ]).then(([analyticsData, predictionsData]) => {
            setAnalytics(analyticsData);
            setRecentPredictions(Array.isArray(predictionsData) ? predictionsData.slice(0, 5) : []);
            setLoading(false);
        });
    }, []);

    const summary = analytics?.summary || {
        patients: 128,
        predictions: 342,
        reports: 290,
        diseases: 6,
    };

    const cards = [
        {
            title: "Total Patients",
            value: summary.patients || 128,
            trend: "+12% this month",
            icon: FiUsers,
            iconClass: "stat-icon-blue",
        },
        {
            title: "Total Predictions",
            value: summary.predictions || 342,
            trend: "+18% active GPU",
            icon: FiCpu,
            iconClass: "stat-icon-sky",
        },
        {
            title: "Generated Reports",
            value: summary.reports || 290,
            trend: "ReportLab A4",
            icon: FiFileText,
            iconClass: "stat-icon-green",
        },
        {
            title: "Detected Diseases",
            value: summary.diseases || 6,
            trend: "ResNet18 + CBAM",
            icon: FiActivity,
            iconClass: "stat-icon-amber",
        },
    ];

    return (
        <div className="d-flex flex-column gap-4">
            {/* Header Title Section */}
            <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                <div>
                    <h1 className="dashboard-title m-0">Clinical AI Command Center</h1>
                    <p className="small-text m-0 mt-1">
                        Manage AI-powered dental diagnosis and patient workflows.
                    </p>
                </div>
                <div>
                    <Link to="/prediction" className="btn btn-primary rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2 shadow-sm">
                        <FiPlusCircle /> Run New AI Prediction
                    </Link>
                </div>
            </div>

            {/* Summary Cards: 4 columns Desktop, 2 Tablet, 1 Mobile */}
            <div className="row g-4">
                {cards.map((c) => {
                    const Icon = c.icon;
                    return (
                        <div key={c.title} className="col-12 col-sm-6 col-lg-3">
                            <div className="custom-card stat-card hover-lift">
                                <div className="stat-content">
                                    <div className="stat-label">{c.title}</div>
                                    <div className="stat-value">{loading ? "..." : c.value}</div>
                                    <div className="stat-trend">
                                        <FiArrowUpRight /> {c.trend}
                                    </div>
                                </div>
                                <div className={`stat-icon-wrapper ${c.iconClass}`}>
                                    <Icon />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Charts Section: Desktop 2 per row, Tablet 1 per row */}
            <div className="row g-4">
                <div className="col-12 col-lg-6">
                    <div className="custom-card h-100">
                        <h2 className="card-title-custom">Disease Distribution</h2>
                        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
                            <DiseasePieChart data={analytics?.disease_distribution || []} />
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-6">
                    <div className="custom-card h-100">
                        <h2 className="card-title-custom">Prediction Trend Over Time</h2>
                        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
                            <PredictionLineChart data={analytics?.prediction_history || []} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Row 3: Confidence Analysis & Recent Predictions Table */}
            <div className="row g-4">
                <div className="col-12 col-lg-5">
                    <div className="custom-card h-100">
                        <h2 className="card-title-custom">AI Confidence Analysis</h2>
                        <div className="flex-grow-1 d-flex align-items-center justify-content-center">
                            <ConfidenceBarChart data={analytics?.confidence_distribution || []} />
                        </div>
                    </div>
                </div>

                <div className="col-12 col-lg-7">
                    <div className="custom-table-responsive h-100">
                        <div className="p-3 border-bottom d-flex align-items-center justify-content-between">
                            <div>
                                <h2 className="card-title-custom m-0">Recent Predictions</h2>
                                <span className="small-text">Latest AI diagnostic inferences</span>
                            </div>
                            <Link to="/history" className="btn btn-sm btn-outline-primary rounded-pill px-3 fw-semibold">
                                View History
                            </Link>
                        </div>
                        <div className="table-responsive">
                            <table className="custom-table">
                                <thead>
                                    <tr>
                                        <th>Case ID</th>
                                        <th>Patient</th>
                                        <th>Condition</th>
                                        <th>Confidence</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentPredictions.length > 0 ? (
                                        recentPredictions.map((pred) => (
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
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="4" className="text-center py-4 text-muted">
                                                No recent predictions found.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;