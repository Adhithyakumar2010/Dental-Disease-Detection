import os
import torch
import torch.nn as nn
from .config import DEVICE, BEST_MODEL_PATH, BACKEND_WEIGHTS_PATH, LOG_DIR
from .dataset import create_dataloaders
from .model import ResNet18_CBAM
from .utils import save_json

def evaluate_model():
    print(f"=== Evaluating Hybrid ResNet18 + CBAM Model ===", flush=True)
    print(f"Device: {DEVICE}", flush=True)

    # Build DataLoaders
    _, _, test_loader, class_names, _ = create_dataloaders()
    num_classes = len(class_names)

    ckpt_path = BEST_MODEL_PATH if os.path.exists(BEST_MODEL_PATH) else BACKEND_WEIGHTS_PATH

    if not os.path.exists(ckpt_path):
        raise FileNotFoundError(f"Checkpoint file not found at '{ckpt_path}'. Please run training/train.py first.")

    print(f"Loading checkpoint from: {ckpt_path}", flush=True)

    # Instantiate Model
    model = ResNet18_CBAM(num_classes=num_classes, pretrained=False)
    checkpoint = torch.load(ckpt_path, map_location=DEVICE)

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

    model.to(DEVICE)
    model.eval()

    criterion = nn.CrossEntropyLoss()
    running_loss = 0.0
    all_preds = []
    all_targets = []

    with torch.no_grad():
        for inputs, labels in test_loader:
            inputs, labels = inputs.to(DEVICE), labels.to(DEVICE)
            outputs = model(inputs)
            loss = criterion(outputs, labels)

            running_loss += loss.item() * inputs.size(0)
            _, preds = torch.max(outputs, 1)

            all_preds.extend(preds.cpu().numpy().tolist())
            all_targets.extend(labels.cpu().numpy().tolist())

    total_samples = len(all_targets)
    test_loss = running_loss / max(1, total_samples)

    # Compute Accuracies
    correct = sum(1 for p, t in zip(all_preds, all_targets) if p == t)
    test_acc = (correct / max(1, total_samples)) * 100.0

    # Per-class Accuracies & Confusion Matrix
    conf_matrix = [[0] * num_classes for _ in range(num_classes)]
    class_totals = [0] * num_classes
    class_correct = [0] * num_classes

    for p, t in zip(all_preds, all_targets):
        conf_matrix[t][p] += 1
        class_totals[t] += 1
        if p == t:
            class_correct[t] += 1

    per_class_acc = {}
    for i, cls_name in enumerate(class_names):
        tot = class_totals[i]
        cor = class_correct[i]
        acc = (cor / tot * 100.0) if tot > 0 else 0.0
        per_class_acc[cls_name] = round(acc, 2)

    print(f"\n--- Test Set Evaluation Results ---", flush=True)
    print(f"Total Test Samples: {total_samples}", flush=True)
    print(f"Test Loss:        {test_loss:.4f}", flush=True)
    print(f"Test Accuracy:    {test_acc:.2f}%\n", flush=True)

    print("Per-Class Accuracy:", flush=True)
    for cls_name, acc in per_class_acc.items():
        print(f" - {cls_name:22s}: {acc:.2f}%", flush=True)

    print("\nConfusion Matrix (Rows: Actual, Cols: Predicted):", flush=True)
    header = "       " + " ".join([f"{name[:8]:>8}" for name in class_names])
    print(header, flush=True)
    for i, row in enumerate(conf_matrix):
        row_str = " ".join([f"{val:8d}" for val in row])
        print(f"{class_names[i][:6]:6s} [{row_str}]", flush=True)

    # Try optional scikit-learn metrics if installed
    try:
        from sklearn.metrics import classification_report
        report = classification_report(all_targets, all_preds, target_names=class_names, output_dict=True)
        print("\nClassification Report:", flush=True)
        print(classification_report(all_targets, all_preds, target_names=class_names), flush=True)
    except Exception:
        report = "sklearn classification_report not available"

    results = {
        "test_loss": round(test_loss, 4),
        "test_accuracy": round(test_acc, 2),
        "per_class_accuracy": per_class_acc,
        "confusion_matrix": conf_matrix,
        "class_names": class_names,
        "classification_report": report
    }

    os.makedirs(LOG_DIR, exist_ok=True)
    eval_log_path = os.path.join(LOG_DIR, "evaluation_results.json")
    save_json(results, eval_log_path)
    print(f"\nSaved evaluation results to '{eval_log_path}'", flush=True)


if __name__ == "__main__":
    evaluate_model()
