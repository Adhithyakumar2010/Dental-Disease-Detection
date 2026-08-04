import os
from pathlib import Path
from django.conf import settings

def get_reports_media_dir():
    media_root = Path(settings.MEDIA_ROOT)
    reports_dir = media_root / "reports"
    os.makedirs(reports_dir, exist_ok=True)
    return reports_dir

def resolve_file_path(file_field_or_path):
    """
    Resolves absolute filesystem path for Django FileField, relative media path, or absolute path string.
    """
    if not file_field_or_path:
        return None

    path_str = str(file_field_or_path)
    if hasattr(file_field_or_path, 'path'):
        try:
            if os.path.exists(file_field_or_path.path):
                return file_field_or_path.path
        except Exception:
            pass

    if path_str.startswith('http://') or path_str.startswith('https://'):
        # Extract relative media path from URL
        if '/media/' in path_str:
            path_str = path_str.split('/media/', 1)[1]
            path_str = os.path.join('media', path_str)

    if path_str.startswith('/media/'):
        path_str = path_str.replace('/media/', '', 1)

    abs_path = os.path.join(settings.MEDIA_ROOT, path_str)
    if os.path.exists(abs_path):
        return abs_path

    if os.path.exists(path_str):
        return path_str

    return None
