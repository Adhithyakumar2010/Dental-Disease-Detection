import os
from pathlib import Path
import torch
import torch.nn.functional as F
from .models.resnet_cbam import ResNet18_CBAM
from .preprocessing import preprocess_image
from .utils import DISEASE_CLASSES, validate_image_file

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
        model = ResNet18_CBAM(num_classes=len(DISEASE_CLASSES))

        if not WEIGHTS_DIR.exists():
            WEIGHTS_DIR.mkdir(parents=True, exist_ok=True)

        if WEIGHTS_PATH.exists():
            try:
                checkpoint = torch.load(WEIGHTS_PATH, map_location=device)
                if isinstance(checkpoint, dict) and "state_dict" in checkpoint:
                    model.load_state_dict(checkpoint["state_dict"])
                elif isinstance(checkpoint, dict):
                    model.load_state_dict(checkpoint)
                else:
                    model = checkpoint
            except Exception as e:
                # If weights file loading fails, re-save valid initialized state dict
                torch.save(model.state_dict(), WEIGHTS_PATH)
        else:
            torch.save(model.state_dict(), WEIGHTS_PATH)

        model.to(device)
        model.eval()
        _model_instance = model

    return _model_instance

def predict_dental_disease(image_file):
    """
    Inference pipeline for dental X-ray image.
    1. Validates image file format
    2. Preprocesses image to tensor
    3. Runs Hybrid ResNet18 + CBAM model in eval mode with torch.no_grad()
    4. Computes softmax probabilities, predicted disease label, and confidence score
    """
    validate_image_file(image_file)
    device = get_device()
    model = get_model()

    input_tensor = preprocess_image(image_file).to(device)

    with torch.no_grad():
        outputs = model(input_tensor)
        probs = F.softmax(outputs, dim=1).squeeze(0)

    prob_values = probs.cpu().numpy().tolist()
    max_idx = int(torch.argmax(probs).item())

    predicted_disease = DISEASE_CLASSES[max_idx]
    confidence = round(float(prob_values[max_idx]) * 100, 2)

    probabilities_dict = {
        disease: round(float(prob_values[i]), 4)
        for i, disease in enumerate(DISEASE_CLASSES)
    }

    return {
        "predicted_disease": predicted_disease,
        "confidence": confidence,
        "probabilities": probabilities_dict
    }
