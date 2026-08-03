import cv2
import numpy as np
import torch

def preprocess_image(image_input, target_size=(224, 224)):
    """
    Preprocesses dental X-ray image input for the Hybrid ResNet18 + CBAM model.
    Accepts bytes, file-like object, file path, or numpy array.
    Steps:
    1. Read and decode image into BGR numpy array
    2. Convert BGR to RGB
    3. Resize to target input size (224, 224)
    4. Normalize with ImageNet mean and standard deviation
    5. Convert HWC format to PyTorch tensor format (1, 3, 224, 224)
    """
    img = None

    if isinstance(image_input, bytes):
        nparr = np.frombuffer(image_input, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    elif hasattr(image_input, 'read'):
        image_bytes = image_input.read()
        if hasattr(image_input, 'seek'):
            image_input.seek(0)
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    elif isinstance(image_input, str):
        img = cv2.imread(image_input)
    elif isinstance(image_input, np.ndarray):
        img = image_input
    else:
        raise ValueError("Unsupported image input format.")

    if img is None:
        raise ValueError("Could not decode image file. Please provide a valid dental image.")

    # Convert BGR to RGB
    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)

    # Resize to target size
    img = cv2.resize(img, target_size, interpolation=cv2.INTER_AREA)

    # Normalize image values
    img = img.astype(np.float32) / 255.0
    mean = np.array([0.485, 0.456, 0.406], dtype=np.float32)
    std = np.array([0.229, 0.224, 0.225], dtype=np.float32)
    img = (img - mean) / std

    # Re-order dimensions (H, W, C) -> (C, H, W) and add batch dimension (1, C, H, W)
    img = img.transpose((2, 0, 1))
    tensor = torch.from_numpy(img).unsqueeze(0).float()

    return tensor
