import os
import uuid
import cv2
import numpy as np
from pathlib import Path
from django.conf import settings
from .gradcam import GradCAM

def generate_and_save_heatmap(model, input_tensor, original_image_input, alpha=0.4):
    """
    Computes Grad-CAM heatmap, overlays it on top of the original image,
    saves the image to backend/media/heatmaps/, and returns the relative path.
    """
    cam_generator = GradCAM(model)
    heatmap_raw = cam_generator.generate_heatmap(input_tensor)
    cam_generator.remove_hooks()

    orig_img = None
    if isinstance(original_image_input, bytes):
        nparr = np.frombuffer(original_image_input, np.uint8)
        orig_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    elif hasattr(original_image_input, 'read'):
        if hasattr(original_image_input, 'seek'):
            original_image_input.seek(0)
        image_bytes = original_image_input.read()
        nparr = np.frombuffer(image_bytes, np.uint8)
        orig_img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    elif isinstance(original_image_input, str) and os.path.exists(original_image_input):
        orig_img = cv2.imread(original_image_input)
    elif isinstance(original_image_input, np.ndarray):
        orig_img = original_image_input

    if orig_img is None:
        orig_img = np.zeros((224, 224, 3), dtype=np.uint8)

    h, w = orig_img.shape[:2]
    heatmap_resized = cv2.resize(heatmap_raw, (w, h))

    heatmap_uint8 = np.uint8(255 * heatmap_resized)
    heatmap_color = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)

    overlay = cv2.addWeighted(orig_img, 1 - alpha, heatmap_color, alpha, 0)

    heatmaps_dir = Path(settings.MEDIA_ROOT) / "heatmaps"
    heatmaps_dir.mkdir(parents=True, exist_ok=True)

    filename = f"heatmap_{uuid.uuid4().hex[:12]}.jpg"
    save_path = heatmaps_dir / filename
    cv2.imwrite(str(save_path), overlay)

    return f"heatmaps/{filename}"
