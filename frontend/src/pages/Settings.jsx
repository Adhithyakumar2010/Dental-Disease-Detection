import { FiSliders, FiShield, FiSave } from "react-icons/fi";
import { useToast } from "../components/ui/ToastContext";

function Settings() {
    const { addToast } = useToast();

    const handleSave = (e) => {
        e.preventDefault();
        addToast("Settings updated successfully.", "success");
    };

    return (
        <div className="d-flex flex-column gap-4 max-w-4xl">
            <div>
                <h1 className="dashboard-title m-0">System Settings</h1>
                <span className="small-text">Manage AI inference parameters, target layers, and clinic settings</span>
            </div>

            <form onSubmit={handleSave} className="d-flex flex-column gap-4">
                <div className="custom-card">
                    <h2 className="card-title-custom mb-3 d-flex align-items-center gap-2">
                        <FiSliders className="text-primary" /> AI Model & Inference Parameters
                    </h2>

                    <div className="row g-3">
                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Grad-CAM Target Layer</label>
                            <input
                                type="text"
                                defaultValue="cbam4"
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Confidence Threshold (%)</label>
                            <input
                                type="number"
                                defaultValue="75"
                                className="form-control-custom w-100"
                            />
                        </div>
                    </div>
                </div>

                <div className="custom-card">
                    <h2 className="card-title-custom mb-3 d-flex align-items-center gap-2">
                        <FiShield className="text-success" /> Facility & Doctor Information
                    </h2>

                    <div className="row g-3">
                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Clinic Facility Name</label>
                            <input
                                type="text"
                                defaultValue="Dental Healthcare AI Center"
                                className="form-control-custom w-100"
                            />
                        </div>

                        <div className="col-12 col-md-6">
                            <label className="form-label-custom">Attending Physician</label>
                            <input
                                type="text"
                                defaultValue="Dr. Sarah Jenkins, MD"
                                className="form-control-custom w-100"
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    className="btn btn-primary rounded-3 px-4 py-2.5 font-bold self-start d-flex align-items-center gap-2"
                >
                    <FiSave /> Save Configuration
                </button>
            </form>
        </div>
    );
}

export default Settings;
