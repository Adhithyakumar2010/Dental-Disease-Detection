import { Routes, Route } from "react-router-dom";

import Layout from "./components/Layout";
import RequireDoctorAuth from "./components/RequireDoctorAuth";
import Dashboard from "./pages/Dashboard";
import Patients from "./pages/Patients";
import Prediction from "./pages/Prediction";
import PredictionHistory from "./pages/PredictionHistory";
import Reports from "./pages/Reports";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";
import Help from "./pages/Help";
import NotFound from "./pages/NotFound";

import DoctorLogin from "./pages/doctor/DoctorLogin";
import DoctorSignup from "./pages/doctor/DoctorSignup";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import DoctorProfile from "./pages/doctor/DoctorProfile";
import DoctorSettings from "./pages/doctor/DoctorSettings";

import { ToastProvider } from "./components/ui/ToastContext";
import { DoctorProvider } from "./components/ui/DoctorContext";

function App() {
    return (
        <ToastProvider>
            <DoctorProvider>
                <Routes>
                    {/* PUBLIC CLINIC ROUTES (UNAUTHENTICATED) */}
                    <Route element={<Layout />}>
                        <Route path="/" element={<Dashboard />} />
                        <Route path="/analytics" element={<Analytics />} />
                        <Route path="/settings" element={<Settings />} />
                        <Route path="/help" element={<Help />} />

                        {/* PROTECTED DOCTOR ROUTES (REQUIRE AUTHENTICATED DOCTOR TOKEN) */}
                        <Route element={<RequireDoctorAuth />}>
                            <Route path="/patients" element={<Patients />} />
                            <Route path="/prediction" element={<Prediction />} />
                            <Route path="/history" element={<PredictionHistory />} />
                            <Route path="/reports" element={<Reports />} />
                            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
                            <Route path="/doctor/profile" element={<DoctorProfile />} />
                            <Route path="/doctor/settings" element={<DoctorSettings />} />
                        </Route>
                    </Route>

                    {/* DOCTOR AUTHENTICATION ROUTES */}
                    <Route path="/doctor/login" element={<DoctorLogin />} />
                    <Route path="/doctor/signup" element={<DoctorSignup />} />

                    <Route path="*" element={<NotFound />} />
                </Routes>
            </DoctorProvider>
        </ToastProvider>
    );
}

export default App;