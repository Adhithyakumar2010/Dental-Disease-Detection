import os
import uuid
import cv2
import numpy as np
from pathlib import Path
from django.conf import settings

def generate_and_save_heatmap(heatmap_2d, original_image_input):
    """
    Resizes Grad-CAM 2D heatmap to original image dimensions, applies OpenCV JET colormap,
    superimposes it over the original image, and saves to media/heatmaps/.
    Returns relative media URL path (e.g., '/media/heatmaps/heatmap_abc123.png').
    """
    media_root = Path(settings.MEDIA_ROOT)
    heatmaps_dir = media_root / "heatmaps"
    os.makedirs(heatmaps_dir, exist_ok=True)

    img = None

    if isinstance(original_image_input, bytes):
        nparr = np.frombuffer(original_image_input, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    elif hasattr(original_image_input, 'read'):
        image_bytes = original_image_input.read()
        if hasattr(original_image_input, 'seek'):
            original_image_input.seek(0)
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    elif isinstance(original_image_input, (str, Path)):
        img = cv2.imread(str(original_image_input))
    elif isinstance(original_image_input, np.ndarray):
        img = original_image_input

    if img is None:
        # Fallback canvas if original image decoding fails
        img = np.zeros((224, 224, 3), dtype=np.uint8)

    h, w = img.shape[:2]

    # Resize 2D heatmap to match original image dimensions
    heatmap_resized = cv2.resize(heatmap_2d, (w, h), interpolation=cv2.INTER_CUBIC)
    heatmap_uint8 = np.uint8(255 * heatmap_resized)

    # Apply Jet Colormap (blue -> green -> yellow -> red)
    color_heatmap = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)

    # Superimpose heatmap onto original image (60% original image + 40% heatmap overlay)
    overlay = cv2.addWeighted(img, 0.6, color_heatmap, 0.4, 0)

    # Unique filename
    unique_filename = f"heatmap_{uuid.uuid4().hex[:12]}.png"
    save_path = heatmaps_dir / unique_filename

    cv2.imwrite(str(save_path), overlay)

    media_url = settings.MEDIA_URL.rstrip('/')
    return f"{media_url}/heatmaps/{unique_filename}"
