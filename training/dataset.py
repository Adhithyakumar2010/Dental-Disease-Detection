import os
import glob
import torch
from torch.utils.data import Dataset, DataLoader
from .preprocessing import preprocess_image
from .config import TRAIN_DIR, VAL_DIR, TEST_DIR, BATCH_SIZE, NUM_WORKERS, IMAGE_SIZE

class DentalDataset(Dataset):
    def __init__(self, root_dir, transform_flag=False, target_size=(224, 224)):
        self.root_dir = root_dir
        self.transform_flag = transform_flag
        self.target_size = target_size
        self.image_paths = []
        self.labels = []

        if not os.path.exists(root_dir):
            raise FileNotFoundError(f"Dataset directory not found: {root_dir}")

        # Automatically discover disease class folders in directory
        self.class_names = sorted([
            d for d in os.listdir(root_dir)
            if os.path.isdir(os.path.join(root_dir, d))
        ])
        self.class_to_idx = {cls_name: i for i, cls_name in enumerate(self.class_names)}

        valid_extensions = ("*.jpg", "*.jpeg", "*.png", "*.bmp", "*.webp", "*.JPG", "*.JPEG", "*.PNG")
        for cls_name in self.class_names:
            cls_dir = os.path.join(root_dir, cls_name)
            cls_idx = self.class_to_idx[cls_name]
            for ext in valid_extensions:
                for img_path in glob.glob(os.path.join(cls_dir, ext)):
                    self.image_paths.append(img_path)
                    self.labels.append(cls_idx)

    def __len__(self):
        return len(self.image_paths)

    def __getitem__(self, idx):
        img_path = self.image_paths[idx]
        label = self.labels[idx]
        tensor = preprocess_image(img_path, target_size=self.target_size, is_training=self.transform_flag)
        return tensor, label


def create_dataloaders():
    """
    Creates PyTorch DataLoaders for train, validation, and test datasets.
    """
    use_pin = torch.cuda.is_available()

    train_dataset = DentalDataset(TRAIN_DIR, transform_flag=True, target_size=IMAGE_SIZE)
    val_dataset = DentalDataset(VAL_DIR, transform_flag=False, target_size=IMAGE_SIZE)
    test_dataset = DentalDataset(TEST_DIR, transform_flag=False, target_size=IMAGE_SIZE)

    train_loader = DataLoader(
        train_dataset,
        batch_size=BATCH_SIZE,
        shuffle=True,
        num_workers=NUM_WORKERS,
        pin_memory=use_pin
    )
    val_loader = DataLoader(
        val_dataset,
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=NUM_WORKERS,
        pin_memory=use_pin
    )
    test_loader = DataLoader(
        test_dataset,
        batch_size=BATCH_SIZE,
        shuffle=False,
        num_workers=NUM_WORKERS,
        pin_memory=use_pin
    )

    class_names = train_dataset.class_names
    class_to_idx = train_dataset.class_to_idx

    return train_loader, val_loader, test_loader, class_names, class_to_idx
