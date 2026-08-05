import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    FiUser, FiCalendar, FiFileText, FiLogOut,
    FiAlertCircle, FiSettings, FiActivity, FiTrendingUp, FiLayers, FiSend
} from "react-icons/fi";
import {
    getDoctorDashboard, doctorLogout, createDoctorNote,
    createDoctorLabCase, createDoctorPrescription, createDoctorReferral
} from "../../services/doctorAuthService";
import { downloadReport } from "../../services/reportService";
import { useToast } from "../../components/ui/ToastContext";

function DoctorDashboard() {
    const { addToast } = useToast();
    const navigate = useNavigate();

    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);

    // Modal/Form states
    const [activeTab, setActiveTab] = useState("schedule"); // schedule, patients, notes, lab, prescriptions, referrals, performance
    const [selectedPatientForRecord, setSelectedPatientForRecord] = useState(null);

    // Form inputs
    const [noteInput, setNoteInput] = useState({ patient_id: "", details: "" });
    const [labInput, setLabInput] = useState({ patient_id: "", case_type: "Crowns", status: "Impression Received" });
    const [rxInput, setRxInput] = useState({ patient_id: "", medicine_name: "", dosage: "", frequency: "Once daily", instructions: "", status: "Approved" });
    const [refInput, setRefInput] = useState({ patient_id: "", specialist_type: "Oral Surgeon", notes: "" });

    const fetchDashboard = useCallback(async () => {
        setLoading(true);
        try {
            const data = await getDoctorDashboard();
            setDashboardData(data);
        } catch (err) {
            addToast(err.message || "Failed to load Doctor Dashboard. Please log in.", "error");
            if (err.status === 401 || err.status === 403) {
                navigate("/doctor/login");
            }
        } finally {
            setLoading(false);
        }
    }, [addToast, navigate]);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    const handleLogout = async () => {
        await doctorLogout();
        addToast("Logged out of Doctor Portal.", "info");
        navigate("/doctor/login");
    };

    const handleAddNote = async (e) => {
        e.preventDefault();
        if (!noteInput.patient_id || !noteInput.details) {
            addToast("Please select a patient and enter treatment details.", "warning");
            return;
        }
        try {
            await createDoctorNote({ patient: noteInput.patient_id, treatment_details: noteInput.details });
            addToast("Progress note saved successfully.", "success");
            setNoteInput({ patient_id: "", details: "" });
            fetchDashboard();
        } catch (err) {
            addToast(err.message || "Failed to save progress note.", "error");
        }
    };

    const handleAddLabCase = async (e) => {
        e.preventDefault();
        if (!labInput.patient_id) {
            addToast("Please select a patient.", "warning");
            return;
        }
        try {
            await createDoctorLabCase({ patient: labInput.patient_id, case_type: labInput.case_type, status: labInput.status });
            addToast("Lab case record added.", "success");
            fetchDashboard();
        } catch (err) {
            addToast(err.message || "Failed to add lab case.", "error");
        }
    };

    const handleAddPrescription = async (e) => {
        e.preventDefault();
        if (!rxInput.patient_id || !rxInput.medicine_name) {
            addToast("Please select patient and medicine name.", "warning");
            return;
        }
        try {
            await createDoctorPrescription({
                patient: rxInput.patient_id,
                medicine_name: rxInput.medicine_name,
                dosage: rxInput.dosage,
                frequency: rxInput.frequency,
                instructions: rxInput.instructions,
                status: rxInput.status,
            });
            addToast("e-Prescription issued successfully.", "success");
            setRxInput({ patient_id: "", medicine_name: "", dosage: "", frequency: "Once daily", instructions: "", status: "Approved" });
            fetchDashboard();
        } catch (err) {
            addToast(err.message || "Failed to issue prescription.", "error");
        }
    };

    const handleAddReferral = async (e) => {
        e.preventDefault();
        if (!refInput.patient_id) {
            addToast("Please select patient.", "warning");
            return;
        }
        try {
            await createDoctorReferral({
                patient: refInput.patient_id,
                specialist_type: refInput.specialist_type,
                notes: refInput.notes,
            });
            addToast("Referral sent to outbox.", "success");
            setRefInput({ patient_id: "", specialist_type: "Oral Surgeon", notes: "" });
            fetchDashboard();
        } catch (err) {
            addToast(err.message || "Failed to create referral.", "error");
        }
    };

    if (loading) {
        return (
            <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light">
                <div className="text-center">
                    <div className="spinner-border text-primary mb-3" role="status"></div>
                    <div className="fw-semibold text-muted">Loading Doctor Dashboard...</div>
                </div>
            </div>
        );
    }

    const doctor = dashboardData?.doctor || {};
    const assignedPatients = dashboardData?.assigned_patients || [];
    const schedules = dashboardData?.schedules || [];
    const labCases = dashboardData?.lab_cases || [];
    const prescriptions = dashboardData?.prescriptions || [];
    const referrals = dashboardData?.referrals || [];
    const progressNotes = dashboardData?.progress_notes || [];
    const performance = dashboardData?.performance;

    return (
        <div className="container-fluid p-4 min-vh-100 bg-light">
            {/* Doctor Header Banner */}
            <div className="custom-card p-4 mb-4 bg-white border-0 shadow-sm rounded-4">
                <div className="d-flex align-items-center justify-content-between flex-wrap gap-3">
                    <div className="d-flex align-items-center gap-3">
                        <div className="doctor-avatar fs-3 bg-primary text-white p-3 rounded-circle" style={{ width: "56px", height: "56px", display: "grid", placeItems: "center" }}>
                            {doctor.full_name ? doctor.full_name.slice(0, 2).toUpperCase() : "DR"}
                        </div>
                        <div>
                            <div className="d-flex align-items-center gap-2">
                                <h1 className="dashboard-title fs-4 m-0">{doctor.full_name || "Doctor"}</h1>
                                <span className="badge bg-primary-subtle text-primary border border-primary-subtle px-2 py-1 font-mono">
                                    {doctor.doctor_id || "DOC-101"}
                                </span>
                            </div>
                            <span className="small text-muted">
                                {doctor.role} • {doctor.specialty} • {doctor.department}
                            </span>
                        </div>
                    </div>

                    <div className="d-flex align-items-center gap-2">
                        <Link to="/doctor/profile" className="btn btn-sm btn-outline-secondary rounded-3 px-3 fw-semibold">
                            <FiUser className="me-1" /> Profile
                        </Link>
                        <Link to="/doctor/settings" className="btn btn-sm btn-outline-secondary rounded-3 px-3 fw-semibold">
                            <FiSettings className="me-1" /> Settings
                        </Link>
                        <button onClick={handleLogout} className="btn btn-sm btn-outline-danger rounded-3 px-3 fw-semibold">
                            <FiLogOut className="me-1" /> Logout
                        </button>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="custom-card p-2 mb-4 bg-white border-0 shadow-sm rounded-4">
                <ul className="nav nav-pills gap-2 border-0">
                    <li className="nav-item">
                        <button className={`nav-link rounded-3 fw-semibold ${activeTab === "schedule" ? "active" : "text-muted"}`} onClick={() => setActiveTab("schedule")}>
                            <FiCalendar className="me-1" /> Schedule ({schedules.length})
                        </button>
                    </li>
                    <li className="nav-item">
                        <button className={`nav-link rounded-3 fw-semibold ${activeTab === "patients" ? "active" : "text-muted"}`} onClick={() => setActiveTab("patients")}>
                            <FiUser className="me-1" /> Patients & Imaging ({assignedPatients.length})
                        </button>
                    </li>
                    <li className="nav-item">
                        <button className={`nav-link rounded-3 fw-semibold ${activeTab === "notes" ? "active" : "text-muted"}`} onClick={() => setActiveTab("notes")}>
                            <FiFileText className="me-1" /> Progress Notes ({progressNotes.length})
                        </button>
                    </li>
                    <li className="nav-item">
                        <button className={`nav-link rounded-3 fw-semibold ${activeTab === "lab" ? "active" : "text-muted"}`} onClick={() => setActiveTab("lab")}>
                            <FiLayers className="me-1" /> Lab Cases ({labCases.length})
                        </button>
                    </li>
                    <li className="nav-item">
                        <button className={`nav-link rounded-3 fw-semibold ${activeTab === "prescriptions" ? "active" : "text-muted"}`} onClick={() => setActiveTab("prescriptions")}>
                            <FiActivity className="me-1" /> Prescriptions ({prescriptions.length})
                        </button>
                    </li>
                    <li className="nav-item">
                        <button className={`nav-link rounded-3 fw-semibold ${activeTab === "referrals" ? "active" : "text-muted"}`} onClick={() => setActiveTab("referrals")}>
                            <FiSend className="me-1" /> Referrals ({referrals.length})
                        </button>
                    </li>
                    <li className="nav-item">
                        <button className={`nav-link rounded-3 fw-semibold ${activeTab === "performance" ? "active" : "text-muted"}`} onClick={() => setActiveTab("performance")}>
                            <FiTrendingUp className="me-1" /> Performance
                        </button>
                    </li>
                </ul>
            </div>

            {/* TAB CONTENT */}

            {/* 1. CLINICAL SCHEDULE */}
            {activeTab === "schedule" && (
                <div className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                    <h2 className="card-title-custom mb-3 d-flex align-items-center gap-2">
                        <FiCalendar className="text-primary" /> Today's Clinical Schedule Timeline
                    </h2>
                    {schedules.length > 0 ? (
                        <div className="table-responsive">
                            <table className="table table-hover align-middle">
                                <thead className="table-light small text-uppercase">
                                    <tr>
                                        <th>Patient ID</th>
                                        <th>Patient Name</th>
                                        <th>Status Timeline</th>
                                        <th>Treatment Tag</th>
                                        <th>Scheduled Time</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {schedules.map((item) => (
                                        <tr key={item.id}>
                                            <td className="fw-mono text-primary font-bold">#{item.patient_id || item.patient}</td>
                                            <td className="fw-bold">{item.patient_name}</td>
                                            <td>
                                                <span className={`badge px-2.5 py-1 rounded-2 ${item.status === 'In Chair' ? 'bg-success text-white' : item.status === 'Waiting' ? 'bg-warning text-dark' : 'bg-secondary text-white'}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                            <td>
                                                <span className="badge bg-primary-subtle text-primary border border-primary-subtle rounded-2 px-2 py-1">
                                                    {item.treatment_type}
                                                </span>
                                            </td>
                                            <td className="text-muted small">{new Date(item.scheduled_time).toLocaleString()}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-4 text-center text-muted bg-light rounded-3 border">
                            No clinical schedule recorded for today.
                        </div>
                    )}
                </div>
            )}

            {/* 2. ASSIGNED PATIENTS, PREDICTIONS, REPORTS, X-RAYS, MEDICINES */}
            {activeTab === "patients" && (
                <div className="d-flex flex-column gap-4">
                    <div className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h2 className="card-title-custom mb-3 d-flex align-items-center gap-2">
                            <FiUser className="text-primary" /> Assigned Patients & Imaging Records
                        </h2>
                        {assignedPatients.length > 0 ? (
                            <div className="row g-3">
                                {assignedPatients.map((p) => (
                                    <div key={p.id} className="col-12 col-md-6 col-lg-4">
                                        <div className="p-3 border rounded-3 bg-light h-100 d-flex flex-column justify-content-between">
                                            <div>
                                                <div className="d-flex align-items-center justify-content-between mb-2">
                                                    <span className="fw-bold text-dark">{p.full_name}</span>
                                                    <span className="badge bg-primary-subtle text-primary font-mono">#{p.patient_id}</span>
                                                </div>
                                                <div className="small text-muted mb-2">{p.age} yrs • {p.gender} • {p.phone_number}</div>

                                                {/* Patient Alerts */}
                                                {p.alerts && p.alerts.length > 0 && (
                                                    <div className="mb-2">
                                                        {p.alerts.map((a, idx) => (
                                                            <span key={idx} className="badge bg-danger-subtle text-danger border border-danger-subtle me-1 mb-1 small">
                                                                <FiAlertCircle className="me-1" /> {a.alert_type}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}

                                                <div className="small text-muted">
                                                    <div>AI Predictions: <span className="fw-bold text-dark">{p.predictions.length}</span></div>
                                                    <div>Reports: <span className="fw-bold text-dark">{p.reports.length}</span></div>
                                                    <div>Medicines: <span className="fw-bold text-dark">{p.medicines.length}</span></div>
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => setSelectedPatientForRecord(p)}
                                                className="btn btn-sm btn-primary rounded-2 w-100 fw-semibold mt-3"
                                            >
                                                View Clinical Imaging & History
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-4 text-center text-muted bg-light rounded-3 border">
                                No patients currently assigned to {doctor.full_name || "your account"}.
                            </div>
                        )}
                    </div>

                    {/* Selected Patient Record Modal / Card */}
                    {selectedPatientForRecord && (
                        <div className="custom-card p-4 bg-white border border-primary shadow-sm rounded-4">
                            <div className="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2">
                                <h5 className="m-0 fw-bold text-primary">
                                    Patient Clinical Record — {selectedPatientForRecord.full_name} (#{selectedPatientForRecord.patient_id})
                                </h5>
                                <button onClick={() => setSelectedPatientForRecord(null)} className="btn btn-sm btn-outline-secondary rounded-2">
                                    Close Record
                                </button>
                            </div>

                            {/* X-Rays / Predictions */}
                            <h6 className="fw-bold text-dark mb-2">Previous AI Predictions & Dental X-Rays</h6>
                            {selectedPatientForRecord.predictions.length > 0 ? (
                                <div className="row g-3 mb-4">
                                    {selectedPatientForRecord.predictions.map((pred) => (
                                        <div key={pred.id} className="col-12 col-md-4">
                                            <div className="p-3 border rounded-3 bg-light text-center">
                                                {pred.heatmap_image ? (
                                                    <img src={pred.heatmap_image} alt="Heatmap" className="img-fluid rounded mb-2 shadow-sm" style={{ maxHeight: "140px", objectFit: "cover" }} />
                                                ) : pred.uploaded_image ? (
                                                    <img src={pred.uploaded_image} alt="X-Ray" className="img-fluid rounded mb-2 shadow-sm" style={{ maxHeight: "140px", objectFit: "cover" }} />
                                                ) : (
                                                    <div className="p-4 bg-secondary text-white rounded mb-2">X-Ray Media Stored</div>
                                                )}
                                                <div className="badge bg-primary text-white mb-1">{pred.predicted_disease}</div>
                                                <div className="small text-success fw-bold">{(pred.confidence > 1 ? pred.confidence : pred.confidence * 100).toFixed(1)}% Confidence</div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-3 bg-light rounded border text-muted small mb-4">No previous AI predictions found for this patient.</div>
                            )}

                            {/* Reports */}
                            <h6 className="fw-bold text-dark mb-2">Generated PDF Reports</h6>
                            {selectedPatientForRecord.reports.length > 0 ? (
                                <div className="table-responsive mb-4">
                                    <table className="table table-sm table-hover align-middle">
                                        <thead>
                                            <tr>
                                                <th>Report ID</th>
                                                <th>Generated Date</th>
                                                <th>Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedPatientForRecord.reports.map((rep) => (
                                                <tr key={rep.id}>
                                                    <td className="fw-mono fw-bold">#REP-{rep.id}</td>
                                                    <td className="small text-muted">{new Date(rep.generated_at).toLocaleString()}</td>
                                                    <td>
                                                        <button onClick={() => downloadReport(rep.id)} className="btn btn-sm btn-primary rounded-2">
                                                            Download PDF
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="p-3 bg-light rounded border text-muted small mb-4">No reports available for this patient.</div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {/* 3. PROGRESS NOTES */}
            {activeTab === "notes" && (
                <div className="d-flex flex-column gap-4">
                    <form onSubmit={handleAddNote} className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h5 className="fw-bold text-dark mb-3">Record Progress Note</h5>
                        <div className="row g-3">
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Select Patient</label>
                                <select
                                    value={noteInput.patient_id}
                                    onChange={(e) => setNoteInput((p) => ({ ...p, patient_id: e.target.value }))}
                                    className="form-select"
                                    required
                                >
                                    <option value="">-- Choose Patient --</option>
                                    {assignedPatients.map((pt) => (
                                        <option key={pt.id} value={pt.id}>{pt.full_name} (#{pt.patient_id})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-12 col-md-8">
                                <label className="form-label-custom">Treatment Details & Clinical Notes</label>
                                <input
                                    type="text"
                                    placeholder="Enter today's treatment details..."
                                    value={noteInput.details}
                                    onChange={(e) => setNoteInput((p) => ({ ...p, details: e.target.value }))}
                                    className="form-control"
                                    required
                                />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary rounded-3 px-4 py-2 mt-3 fw-semibold">
                            Save Note
                        </button>
                    </form>

                    <div className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h5 className="fw-bold text-dark mb-3">Recorded Progress Notes</h5>
                        {progressNotes.length > 0 ? (
                            <div className="d-flex flex-column gap-2">
                                {progressNotes.map((note) => (
                                    <div key={note.id} className="p-3 bg-light rounded-3 border">
                                        <div className="d-flex justify-content-between mb-1">
                                            <span className="fw-bold text-dark">{note.patient_name}</span>
                                            <span className="small text-muted">{new Date(note.created_at).toLocaleString()}</span>
                                        </div>
                                        <p className="m-0 small text-secondary">{note.treatment_details}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-4 text-center text-muted bg-light rounded-3 border">No progress notes recorded.</div>
                        )}
                    </div>
                </div>
            )}

            {/* 4. LAB CASES */}
            {activeTab === "lab" && (
                <div className="d-flex flex-column gap-4">
                    <form onSubmit={handleAddLabCase} className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h5 className="fw-bold text-dark mb-3">New Lab Case Order</h5>
                        <div className="row g-3">
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Select Patient</label>
                                <select
                                    value={labInput.patient_id}
                                    onChange={(e) => setLabInput((p) => ({ ...p, patient_id: e.target.value }))}
                                    className="form-select"
                                    required
                                >
                                    <option value="">-- Choose Patient --</option>
                                    {assignedPatients.map((pt) => (
                                        <option key={pt.id} value={pt.id}>{pt.full_name} (#{pt.patient_id})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Case Type</label>
                                <select value={labInput.case_type} onChange={(e) => setLabInput((p) => ({ ...p, case_type: e.target.value }))} className="form-select">
                                    <option value="Crowns">Crowns</option>
                                    <option value="Bridges">Bridges</option>
                                    <option value="Aligners">Aligners</option>
                                </select>
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Status</label>
                                <select value={labInput.status} onChange={(e) => setLabInput((p) => ({ ...p, status: e.target.value }))} className="form-select">
                                    <option value="Impression Received">Impression Received</option>
                                    <option value="In Fabrication">In Fabrication</option>
                                    <option value="Ready for Placement">Ready for Placement</option>
                                    <option value="Delivered">Delivered</option>
                                </select>
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary rounded-3 px-4 py-2 mt-3 fw-semibold">
                            Add Lab Case
                        </button>
                    </form>

                    <div className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h5 className="fw-bold text-dark mb-3">Lab Case Status Tracker</h5>
                        {labCases.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Patient</th>
                                            <th>Case Type</th>
                                            <th>Status</th>
                                            <th>Order Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {labCases.map((lc) => (
                                            <tr key={lc.id}>
                                                <td className="fw-bold">{lc.patient_name}</td>
                                                <td><span className="badge bg-primary-subtle text-primary border">{lc.case_type}</span></td>
                                                <td><span className="badge bg-success-subtle text-success border">{lc.status}</span></td>
                                                <td className="small text-muted">{lc.sent_date}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-4 text-center text-muted bg-light rounded-3 border">No lab cases ordered.</div>
                        )}
                    </div>
                </div>
            )}

            {/* 5. PRESCRIPTIONS */}
            {activeTab === "prescriptions" && (
                <div className="d-flex flex-column gap-4">
                    <form onSubmit={handleAddPrescription} className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h5 className="fw-bold text-dark mb-3">Create e-Prescription</h5>
                        <div className="row g-3">
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Select Patient</label>
                                <select value={rxInput.patient_id} onChange={(e) => setRxInput((p) => ({ ...p, patient_id: e.target.value }))} className="form-select" required>
                                    <option value="">-- Choose Patient --</option>
                                    {assignedPatients.map((pt) => (
                                        <option key={pt.id} value={pt.id}>{pt.full_name} (#{pt.patient_id})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Medicine Name</label>
                                <input type="text" placeholder="Amoxicillin / Ibuprofen" value={rxInput.medicine_name} onChange={(e) => setRxInput((p) => ({ ...p, medicine_name: e.target.value }))} className="form-control" required />
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Dosage</label>
                                <input type="text" placeholder="500mg" value={rxInput.dosage} onChange={(e) => setRxInput((p) => ({ ...p, dosage: e.target.value }))} className="form-control" required />
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Frequency</label>
                                <input type="text" placeholder="3x daily after meals" value={rxInput.frequency} onChange={(e) => setRxInput((p) => ({ ...p, frequency: e.target.value }))} className="form-control" />
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Internal Status</label>
                                <select value={rxInput.status} onChange={(e) => setRxInput((p) => ({ ...p, status: e.target.value }))} className="form-select">
                                    <option value="Draft">Draft</option>
                                    <option value="Approved">Approved</option>
                                    <option value="Signed">Signed</option>
                                    <option value="Sent">Sent</option>
                                </select>
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Special Instructions</label>
                                <input type="text" placeholder="Take with food" value={rxInput.instructions} onChange={(e) => setRxInput((p) => ({ ...p, instructions: e.target.value }))} className="form-control" />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary rounded-3 px-4 py-2 mt-3 fw-semibold">
                            Issue e-Prescription
                        </button>
                    </form>

                    <div className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h5 className="fw-bold text-dark mb-3">Issued Prescriptions</h5>
                        {prescriptions.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Patient</th>
                                            <th>Medicine</th>
                                            <th>Dosage</th>
                                            <th>Frequency</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {prescriptions.map((rx) => (
                                            <tr key={rx.id}>
                                                <td className="fw-bold">{rx.patient_name}</td>
                                                <td>{rx.medicine_name}</td>
                                                <td><span className="badge bg-light text-dark border">{rx.dosage}</span></td>
                                                <td className="small text-muted">{rx.frequency}</td>
                                                <td><span className="badge bg-success-subtle text-success border">{rx.status}</span></td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-4 text-center text-muted bg-light rounded-3 border">No e-prescriptions issued.</div>
                        )}
                    </div>
                </div>
            )}

            {/* 6. REFERRALS */}
            {activeTab === "referrals" && (
                <div className="d-flex flex-column gap-4">
                    <form onSubmit={handleAddReferral} className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h5 className="fw-bold text-dark mb-3">Create Specialist Referral</h5>
                        <div className="row g-3">
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Select Patient</label>
                                <select value={refInput.patient_id} onChange={(e) => setRefInput((p) => ({ ...p, patient_id: e.target.value }))} className="form-select" required>
                                    <option value="">-- Choose Patient --</option>
                                    {assignedPatients.map((pt) => (
                                        <option key={pt.id} value={pt.id}>{pt.full_name} (#{pt.patient_id})</option>
                                    ))}
                                </select>
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Specialist Type</label>
                                <select value={refInput.specialist_type} onChange={(e) => setRefInput((p) => ({ ...p, specialist_type: e.target.value }))} className="form-select">
                                    <option value="Oral Surgeon">Oral Surgeon</option>
                                    <option value="Orthodontist">Orthodontist</option>
                                    <option value="Periodontist">Periodontist</option>
                                </select>
                            </div>
                            <div className="col-12 col-md-4">
                                <label className="form-label-custom">Clinical Note</label>
                                <input type="text" placeholder="Reason for referral..." value={refInput.notes} onChange={(e) => setRefInput((p) => ({ ...p, notes: e.target.value }))} className="form-control" />
                            </div>
                        </div>
                        <button type="submit" className="btn btn-primary rounded-3 px-4 py-2 mt-3 fw-semibold">
                            Send Referral
                        </button>
                    </form>

                    <div className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                        <h5 className="fw-bold text-dark mb-3">Referral Outbox</h5>
                        {referrals.length > 0 ? (
                            <div className="table-responsive">
                                <table className="table table-hover align-middle">
                                    <thead className="table-light">
                                        <tr>
                                            <th>Patient</th>
                                            <th>Specialist</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {referrals.map((rf) => (
                                            <tr key={rf.id}>
                                                <td className="fw-bold">{rf.patient_name}</td>
                                                <td><span className="badge bg-primary-subtle text-primary border">{rf.specialist_type}</span></td>
                                                <td><span className="badge bg-warning-subtle text-dark border">{rf.status}</span></td>
                                                <td className="small text-muted">{new Date(rf.created_at).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="p-4 text-center text-muted bg-light rounded-3 border">No referrals in outbox.</div>
                        )}
                    </div>
                </div>
            )}

            {/* 7. PERFORMANCE */}
            {activeTab === "performance" && (
                <div className="custom-card p-4 bg-white border-0 shadow-sm rounded-4">
                    <h2 className="card-title-custom mb-3 d-flex align-items-center gap-2">
                        <FiTrendingUp className="text-success" /> Personal Performance Metrics & Clinical Hours
                    </h2>
                    {performance ? (
                        <div className="row g-3">
                            <div className="col-6 col-md-3">
                                <div className="p-3 bg-light rounded-3 border text-center">
                                    <span className="small text-muted d-block">Daily Production</span>
                                    <span className="fs-5 fw-bold text-success">${performance.daily_production}</span>
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="p-3 bg-light rounded-3 border text-center">
                                    <span className="small text-muted d-block">Monthly Production</span>
                                    <span className="fs-5 fw-bold text-primary">${performance.monthly_production}</span>
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="p-3 bg-light rounded-3 border text-center">
                                    <span className="small text-muted d-block">Production Goal</span>
                                    <span className="fs-5 fw-bold text-dark">${performance.production_goal}</span>
                                </div>
                            </div>
                            <div className="col-6 col-md-3">
                                <div className="p-3 bg-light rounded-3 border text-center">
                                    <span className="small text-muted d-block">Clinical Hours</span>
                                    <span className="fs-5 fw-bold text-info">{performance.active_treatment_hours} / {performance.scheduled_hours} hrs</span>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="p-4 text-center text-muted bg-light rounded-3 border">
                            No performance metrics recorded for this doctor profile.
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default DoctorDashboard;
