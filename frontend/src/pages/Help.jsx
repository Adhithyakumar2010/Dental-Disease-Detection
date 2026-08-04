import { FiHelpCircle, FiBookOpen, FiCpu } from "react-icons/fi";

function Help() {
    return (
        <div className="d-flex flex-column gap-4 max-w-4xl">
            <div>
                <h1 className="dashboard-title m-0">Help & Clinical Documentation</h1>
                <span className="small-text">Operation instructions for Hybrid ResNet18 + CBAM and Grad-CAM XAI</span>
            </div>

            <div className="row g-4">
                <div className="col-12 col-md-6">
                    <div className="custom-card h-100">
                        <div className="stat-icon-wrapper stat-icon-blue mb-3">
                            <FiCpu />
                        </div>
                        <h2 className="card-title-custom mb-2">How to Run AI Inferences</h2>
                        <p className="small-text m-0">
                            Navigate to "New Prediction", select a patient profile, upload a clear Dental OPG X-ray radiograph, and click "Run AI Diagnosis". The system generates disease classification, confidence percentages, and Grad-CAM heatmaps.
                        </p>
                    </div>
                </div>

                <div className="col-12 col-md-6">
                    <div className="custom-card h-100">
                        <div className="stat-icon-wrapper stat-icon-green mb-3">
                            <FiBookOpen />
                        </div>
                        <h2 className="card-title-custom mb-2">Understanding Grad-CAM Heatmaps</h2>
                        <p className="small-text m-0">
                            Grad-CAM highlights localized image regions that contributed most to the AI decision. Red/warm areas indicate strongest diagnostic activation, while blue/cool areas represent background regions.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Help;
