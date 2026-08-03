import os
import torch

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_ROOT = os.path.dirname(BASE_DIR)

DATA_DIR = os.path.join(PROJECT_ROOT, "data")
TRAIN_DIR = os.path.join(DATA_DIR, "train")

# Support both 'val' and 'validation' directory naming
if os.path.exists(os.path.join(DATA_DIR, "val")):
    VAL_DIR = os.path.join(DATA_DIR, "val")
else:
    VAL_DIR = os.path.join(DATA_DIR, "validation")

TEST_DIR = os.path.join(DATA_DIR, "test")

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 4
NUM_WORKERS = 0
EPOCHS = 5

LEARNING_RATE_ADAM = 0.0001
LEARNING_RATE_SGD = 0.001
MOMENTUM = 0.9

SEED = 42

CHECKPOINT_DIR = os.path.join(BASE_DIR, "checkpoints")
LOG_DIR = os.path.join(BASE_DIR, "logs")

BEST_MODEL_PATH = os.path.join(CHECKPOINT_DIR, "hybrid_resnet_cbam.pth")
BACKEND_WEIGHTS_PATH = os.path.join(PROJECT_ROOT, "backend", "ai", "weights", "hybrid_resnet_cbam.pth")

DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
