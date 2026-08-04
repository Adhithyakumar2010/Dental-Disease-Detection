import os
from pathlib import Path
import torch
import torch.nn.functional as F
from .models.resnet_cbam import ResNet18_CBAM
from .preprocessing import preprocess_image
from .labels import CLASS_NAMES
from .utils import validate_image_file
from .gradcam import GradCAM
from .heatmap import generate_and_save_heatmap

BASE_DIR = Path(__file__).resolve().parent.parent
WEIGHTS_DIR = BASE_DIR / "ai" / "weights"
WEIGHTS_PATH = WEIGHTS_DIR / "hybrid_resnet_cbam.pth"

_model_instance = None
_device_instance = None

def get_device():
    global _device_instance
    if _device_instance is None:
        _device_instance = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    return _device_instance

def get_model():
    global _model_instance
    if _model_instance is None:
        device = get_device()
        model = ResNet18_CBAM(num_classes=len(CLASS_NAMES), pretrained=False)

        if not WEIGHTS_DIR.exists():
            WEIGHTS_DIR.mkdir(parents=True, exist_ok=True)

        if WEIGHTS_PATH.exists():
            try:
                checkpoint = torch.load(WEIGHTS_PATH, map_location=device)
                if isinstance(checkpoint, dict) and "state_dict" in checkpoint:
                    state_dict = checkpoint["state_dict"]
                elif isinstance(checkpoint, dict):
                    state_dict = checkpoint
                else:
                    state_dict = checkpoint.state_dict() if hasattr(checkpoint, "state_dict") else {}

                model_dict = model.state_dict()
                filtered_dict = {k: v for k, v in state_dict.items() if k in model_dict and model_dict[k].shape == v.shape}
                model_dict.update(filtered_dict)
                model.load_state_dict(model_dict)
            except Exception:
                torch.save(model.state_dict(), WEIGHTS_PATH)
        else:
            torch.save(model.state_dict(), WEIGHTS_PATH)

        model.to(device)
        model.eval()
        _model_instance = model

    return _model_instance

def predict_image(image_file):
    """
    Main AI prediction function for dental X-ray image file.
    1. Preprocesses input image.
    2. Executes Hybrid ResNet18 + CBAM inference.
    3. Computes Softmax confidence and class probability distribution.
    4. Generates Grad-CAM heatmap highlighting critical decision regions.
    5. Saves heatmap overlay image into media/heatmaps/.
    6. Returns predicted_disease, confidence score, probabilities, and heatmap_image URL.
    """
    validate_image_file(image_file)
    device = get_device()
    model = get_model()

    input_tensor = preprocess_image(image_file).to(device)

    # Forward pass for prediction probabilities
    with torch.no_grad():
        outputs = model(input_tensor)
        probs = F.softmax(outputs, dim=1).squeeze(0)

    prob_values = probs.cpu().numpy().tolist()
    max_idx = int(torch.argmax(probs).item())

    predicted_disease = CLASS_NAMES[max_idx]
    confidence = round(float(prob_values[max_idx]) * 100, 2)

    probabilities_dict = {
        disease: round(float(prob_values[i]), 4)
        for i, disease in enumerate(CLASS_NAMES)
    }

    # Generate Grad-CAM Heatmap
    heatmap_url = ""
    try:
        gradcam = GradCAM(model, target_layer=getattr(model, "layer4", None) or getattr(model, "cbam4", None))
        cam_2d = gradcam.generate_heatmap(input_tensor, target_class=max_idx)
        gradcam.remove_hooks()
        heatmap_url = generate_and_save_heatmap(cam_2d, image_file)
    except Exception as e:
        print(f"Grad-CAM generation notice: {e}")
        heatmap_url = ""

    return {
        "predicted_disease": predicted_disease,
        "confidence": confidence,
        "probabilities": probabilities_dict,
        "heatmap_image": heatmap_url
    }

# Alias for backward compatibility
predict_dental_disease = predict_image
