import { useState, useEffect } from "react";
import { getDashboardStats } from "../services/dashboardService";
import { getPatients } from "../services/patientService";
import { getPredictions } from "../services/predictionService";
import { getReports } from "../services/reportService";

function Dashboard() {
    const [stats, setStats] = useState({
        total_patients: 0,
        total_predictions: 0,
        total_reports: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchStats = async () => {
        setLoading(true);
        setError(null);
        try {
            const [dashData, patientsData, predictionsData, reportsData] = await Promise.all([
                getDashboardStats().catch(() => null),
                getPatients().catch(() => []),
                getPredictions().catch(() => []),
                getReports().catch(() => []),
            ]);

            const patientsCount = Array.isArray(patientsData) ? patientsData.length : 0;
            const predictionsCount = Array.isArray(predictionsData) ? predictionsData.length : 0;
            const reportsCount = Array.isArray(reportsData) ? reportsData.length : 0;

            setStats({
                total_patients: patientsCount || dashData?.total_patients || 0,
                total_predictions: predictionsCount || dashData?.total_predictions || 0,
                total_reports: reportsCount || dashData?.total_reports || 0,
            });
        } catch (err) {
            setError(err.message || "Failed to load dashboard statistics.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStats();
    }, []);

    return (
        <div className="container-fluid py-2">
            <h1 className="h3 mb-4">Dashboard</h1>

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
                        <span className="visually-hidden">Loading...</span>
                    </div>
                </div>
            ) : (
                <div className="row g-4">
                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm bg-primary text-white h-100">
                            <div className="card-body py-4">
                                <h5 className="card-title text-white-50 fs-6 text-uppercase fw-semibold mb-2">
                                    Total Patients
                                </h5>
                                <p className="card-text display-5 fw-bold mb-0">
                                    {stats.total_patients}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm bg-success text-white h-100">
                            <div className="card-body py-4">
                                <h5 className="card-title text-white-50 fs-6 text-uppercase fw-semibold mb-2">
                                    Total Predictions
                                </h5>
                                <p className="card-text display-5 fw-bold mb-0">
                                    {stats.total_predictions}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-4">
                        <div className="card border-0 shadow-sm bg-info text-white h-100">
                            <div className="card-body py-4">
                                <h5 className="card-title text-white-50 fs-6 text-uppercase fw-semibold mb-2">
                                    Total Reports
                                </h5>
                                <p className="card-text display-5 fw-bold mb-0">
                                    {stats.total_reports}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Dashboard;