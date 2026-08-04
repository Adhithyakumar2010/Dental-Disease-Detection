import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiSearch, FiX, FiUser, FiCpu } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { getPatients } from "../../services/patientService";
import { getPredictions } from "../../services/predictionService";

function GlobalSearchModal({ isOpen, onClose }) {
    const [query, setQuery] = useState("");
    const [patients, setPatients] = useState([]);
    const [predictions, setPredictions] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (isOpen) {
            setLoading(true);
            Promise.all([
                getPatients().catch(() => []),
                getPredictions().catch(() => []),
            ]).then(([patientsData, predictionsData]) => {
                setPatients(Array.isArray(patientsData) ? patientsData : []);
                setPredictions(Array.isArray(predictionsData) ? predictionsData : []);
                setLoading(false);
            });
        }
    }, [isOpen]);

    const filteredPatients = patients.filter((p) => {
        const q = query.toLowerCase();
        return (
            (p.patient_id && p.patient_id.toLowerCase().includes(q)) ||
            (p.full_name && p.full_name.toLowerCase().includes(q)) ||
            (p.name && p.name.toLowerCase().includes(q))
        );
    }).slice(0, 3);

    const filteredPredictions = predictions.filter((p) => {
        const q = query.toLowerCase();
        return (
            (p.predicted_disease && p.predicted_disease.toLowerCase().includes(q)) ||
            (p.patient_name && p.patient_name.toLowerCase().includes(q)) ||
            String(p.id).includes(q)
        );
    }).slice(0, 3);

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden z-10"
                >
                    <div className="flex items-center px-4 py-3 border-b border-slate-200 dark:border-slate-800">
                        <FiSearch className="w-5 h-5 text-slate-400 me-3" />
                        <input
                            type="text"
                            placeholder="Search Patients, Disease Predictions, Reports..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            autoFocus
                            className="w-full bg-transparent border-none outline-none text-slate-900 dark:text-white placeholder-slate-400 text-base"
                        />
                        <button
                            onClick={onClose}
                            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                        >
                            <FiX className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="max-h-96 overflow-y-auto p-4 space-y-4">
                        {loading ? (
                            <p className="text-center text-sm text-slate-400 py-4">Searching database...</p>
                        ) : (
                            <>
                                {filteredPatients.length > 0 && (
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">Patients</p>
                                        <div className="space-y-1">
                                            {filteredPatients.map((p) => (
                                                <div
                                                    key={p.id}
                                                    onClick={() => {
                                                        navigate("/patients");
                                                        onClose();
                                                    }}
                                                    className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <FiUser className="w-4 h-4 text-blue-500" />
                                                        <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                                                            {p.full_name || p.name} (#{p.patient_id || p.id})
                                                        </span>
                                                    </div>
                                                    <span className="text-xs text-slate-400">{p.gender}, {p.age}y</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {filteredPredictions.length > 0 && (
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">AI Diagnostics</p>
                                        <div className="space-y-1">
                                            {filteredPredictions.map((pred) => (
                                                <div
                                                    key={pred.id}
                                                    onClick={() => {
                                                        navigate("/history");
                                                        onClose();
                                                    }}
                                                    className="flex items-center justify-between p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <FiCpu className="w-4 h-4 text-emerald-500" />
                                                        <span className="font-semibold text-sm text-slate-800 dark:text-slate-200">
                                                            {pred.predicted_disease}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                                                        {(pred.confidence > 1 ? pred.confidence : pred.confidence * 100).toFixed(1)}%
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {filteredPatients.length === 0 && filteredPredictions.length === 0 && (
                                    <p className="text-center text-sm text-slate-400 py-6">No matching records found.</p>
                                )}
                            </>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}

export default GlobalSearchModal;
