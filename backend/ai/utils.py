import os

DISEASE_CLASSES = [
    "Caries",
    "Gingivitis",
    "Periodontitis",
    "Tooth Discoloration",
    "Normal"
]

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}

def validate_image_file(file_obj):
    if not file_obj:
        raise ValueError("No image file provided.")

    filename = getattr(file_obj, "name", str(file_obj))
    ext = os.path.splitext(filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise ValueError(f"Invalid image format '{ext}'. Allowed formats: {', '.join(sorted(ALLOWED_EXTENSIONS))}")

    return True
