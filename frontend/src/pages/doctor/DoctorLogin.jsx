import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiLock, FiMail, FiLogIn, FiArrowLeft, FiShield } from "react-icons/fi";
import { doctorLogin } from "../../services/doctorAuthService";
import { useToast } from "../../components/ui/ToastContext";
import { useDoctor } from "../../components/ui/DoctorContext";

function DoctorLogin() {
    const { addToast } = useToast();
    const doctorContext = useDoctor() || {};
    const onLoginSuccess = doctorContext.onLoginSuccess;
    const navigate = useNavigate();

    const [identifier, setIdentifier] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!identifier || !password) {
            addToast("Please enter your Doctor ID or Email and password.", "warning");
            return;
        }

        setLoading(true);
        try {
            const res = await doctorLogin({ identifier, password });
            if (typeof onLoginSuccess === "function" && res.token && res.doctor) {
                onLoginSuccess(res.token, res.doctor);
            }
            addToast(`Welcome back, ${res.doctor?.full_name || "Doctor"}!`, "success");
            navigate("/doctor/dashboard");
        } catch (err) {
            addToast(err.message || "Invalid Doctor ID/Email or password.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light p-4">
            <div className="custom-card p-5 max-w-md shadow-lg rounded-4 w-100">
                <div className="d-flex align-items-center justify-content-between mb-4">
                    <Link to="/" className="text-decoration-none text-muted small fw-semibold d-flex align-items-center gap-1">
                        <FiArrowLeft /> Clinic Main Dashboard
                    </Link>
                    <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 small">
                        <FiShield className="me-1" /> DRF Auth
                    </span>
                </div>

                <div className="text-center mb-4">
                    <div className="brand-icon mx-auto mb-2 fs-1">🦷</div>
                    <h2 className="dashboard-title fs-4 mb-1">Doctor Portal Sign In</h2>
                    <p className="small-text">Enter your Doctor ID (e.g. DOC-101) or registered email to access your individual clinical dashboard.</p>
                </div>

                <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
                    <div>
                        <label className="form-label-custom">Doctor ID or Email Address</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><FiMail className="text-muted" /></span>
                            <input
                                type="text"
                                className="form-control-custom border-start-0 w-100"
                                placeholder="DOC-101 or doctor@clinic.org"
                                value={identifier}
                                onChange={(e) => setIdentifier(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="form-label-custom">Password</label>
                        <div className="input-group">
                            <span className="input-group-text bg-white border-end-0"><FiLock className="text-muted" /></span>
                            <input
                                type="password"
                                className="form-control-custom border-start-0 w-100"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary rounded-3 py-2.5 fw-bold w-100 d-flex align-items-center justify-content-center gap-2 mt-2 shadow-sm"
                    >
                        {loading ? (
                            <>
                                <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                                Authenticating...
                            </>
                        ) : (
                            <>
                                <FiLogIn /> Authenticate Doctor Session
                            </>
                        )}
                    </button>
                </form>

                <div className="text-center mt-4 pt-3 border-top small text-muted">
                    New physician at this facility?{" "}
                    <Link to="/doctor/signup" className="text-primary fw-bold text-decoration-none">
                        Create Doctor Account
                    </Link>
                </div>
            </div>
        </div>
    );
}

export default DoctorLogin;
