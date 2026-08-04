import os
from pathlib import Path
import torch
import torch.nn.functional as F
from ..models.resnet_cbam import ResNet18_CBAM
from .preprocessing import preprocess_image
from .labels import CLASS_NAMES

BASE_DIR = Path(__file__).resolve().parent.parent
WEIGHTS_PATH = BASE_DIR / "weights" / "hybrid_resnet_cbam.pth"

_MODEL = None

def get_model():
    """
    Singleton model loader to ensure weights are loaded once in memory.
    """
    global _MODEL
    if _MODEL is None:
        model = ResNet18_CBAM(num_classes=len(CLASS_NAMES))
        if os.path.exists(WEIGHTS_PATH):
            state_dict = torch.load(WEIGHTS_PATH, map_location=torch.device('cpu'))
            model_dict = model.state_dict()
            filtered_dict = {
                k: v for k, v in state_dict.items()
                if k in model_dict and model_dict[k].shape == v.shape
            }
            model_dict.update(filtered_dict)
            model.load_state_dict(model_dict)
        model.eval()
        _MODEL = model
    return _MODEL

def predict_image(image_input):
    """
    Runs AI inference using PyTorch ResNet18 + CBAM model.
    Returns predicted disease string, confidence score (0-100 float), and class probabilities dict.
    """
    model = get_model()
    tensor = preprocess_image(image_input)

    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    model = model.to(device)
    tensor = tensor.to(device)

    with torch.no_grad():
        outputs = model(tensor)
        probabilities = F.softmax(outputs, dim=1)[0]
        top_prob, top_class_idx = torch.max(probabilities, dim=0)

    predicted_disease = CLASS_NAMES[top_class_idx.item()]
    confidence_score = round(float(top_prob.item()) * 100, 2)

    probs_dict = {
        CLASS_NAMES[i]: round(float(probabilities[i].item()), 4)
        for i in range(len(CLASS_NAMES))
    }

    return predicted_disease, confidence_score, probs_dict
