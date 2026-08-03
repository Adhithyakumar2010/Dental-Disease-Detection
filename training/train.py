import os
import time
import shutil
import torch
import torch.nn as nn
import torch.optim as optim
from .config import (
    DEVICE,
    EPOCHS,
    LEARNING_RATE_ADAM,
    LEARNING_RATE_SGD,
    MOMENTUM,
    BEST_MODEL_PATH,
    BACKEND_WEIGHTS_PATH,
    LOG_DIR,
    SEED,
)
from .dataset import create_dataloaders
from .model import ResNet18_CBAM
from .utils import set_seed, save_json, format_time

def train_epoch(model, dataloader, criterion, optimizer, device):
    model.train()
    running_loss = 0.0
    correct = 0
    total = 0

    for inputs, labels in dataloader:
        inputs, labels = inputs.to(device), labels.to(device)

        optimizer.zero_grad()
        outputs = model(inputs)
        loss = criterion(outputs, labels)
        loss.backward()
        optimizer.step()

        running_loss += loss.item() * inputs.size(0)
        _, preds = torch.max(outputs, 1)
        correct += torch.sum(preds == labels.data).item()
        total += labels.size(0)

    epoch_loss = running_loss / max(1, total)
    epoch_acc = (correct / max(1, total)) * 100.0
    return epoch_loss, epoch_acc


def validate_epoch(model, dataloader, criterion, device):
    model.eval()
    running_loss = 0.0
    correct = 0
    total = 0

    with torch.no_grad():
        for inputs, labels in dataloader:
            inputs, labels = inputs.to(device), labels.to(device)

            outputs = model(inputs)
            loss = criterion(outputs, labels)

            running_loss += loss.item() * inputs.size(0)
            _, preds = torch.max(outputs, 1)
            correct += torch.sum(preds == labels.data).item()
            total += labels.size(0)

    epoch_loss = running_loss / max(1, total)
    epoch_acc = (correct / max(1, total)) * 100.0
    return epoch_loss, epoch_acc


def main():
    set_seed(SEED)
    print(f"=== Starting Hybrid ResNet18 + CBAM Model Training ===", flush=True)
    print(f"Device: {DEVICE}", flush=True)

    # Build DataLoaders
    train_loader, val_loader, _, class_names, class_to_idx = create_dataloaders()
    num_classes = len(class_names)
    print(f"Detected {num_classes} Disease Classes: {class_names}", flush=True)
    print(f"Train samples: {len(train_loader.dataset)}, Validation samples: {len(val_loader.dataset)}", flush=True)

    # Instantiate Model
    model = ResNet18_CBAM(num_classes=num_classes, pretrained=True).to(DEVICE)
    criterion = nn.CrossEntropyLoss()

    # Adam & SGD Optimizer Strategy
    adam_optimizer = optim.Adam(model.parameters(), lr=LEARNING_RATE_ADAM)
    sgd_optimizer = optim.SGD(model.parameters(), lr=LEARNING_RATE_SGD, momentum=MOMENTUM)

    best_val_acc = 0.0
    history = []
    start_time = time.time()

    for epoch in range(1, EPOCHS + 1):
        # Use Adam for initial epochs and SGD with Momentum for fine tuning
        optimizer = adam_optimizer if epoch <= max(1, EPOCHS // 2) else sgd_optimizer
        opt_name = "Adam" if epoch <= max(1, EPOCHS // 2) else "SGD"

        print(f"\n--- Epoch {epoch}/{EPOCHS} (Optimizer: {opt_name}) ---", flush=True)
        t0 = time.time()

        train_loss, train_acc = train_epoch(model, train_loader, criterion, optimizer, DEVICE)
        val_loss, val_acc = validate_epoch(model, val_loader, criterion, DEVICE)

        t1 = time.time()
        print(f"Train Loss: {train_loss:.4f} | Train Acc: {train_acc:.2f}%", flush=True)
        print(f"Val Loss:   {val_loss:.4f} | Val Acc:   {val_acc:.2f}% ({format_time(t1 - t0)})", flush=True)

        history.append({
            "epoch": epoch,
            "optimizer": opt_name,
            "train_loss": round(train_loss, 4),
            "train_acc": round(train_acc, 2),
            "val_loss": round(val_loss, 4),
            "val_acc": round(val_acc, 2)
        })

        # Save Best Model Checkpoint
        if val_acc >= best_val_acc:
            best_val_acc = val_acc
            os.makedirs(os.path.dirname(BEST_MODEL_PATH), exist_ok=True)
            checkpoint = {
                "epoch": epoch,
                "state_dict": model.state_dict(),
                "best_val_acc": best_val_acc,
                "class_names": class_names,
                "class_to_idx": class_to_idx
            }
            torch.save(checkpoint, BEST_MODEL_PATH)
            print(f" -> Saved best model checkpoint to '{BEST_MODEL_PATH}' (Val Acc: {best_val_acc:.2f}%)", flush=True)

            # Copy to backend/ai/weights/ for inference
            try:
                os.makedirs(os.path.dirname(BACKEND_WEIGHTS_PATH), exist_ok=True)
                shutil.copy2(BEST_MODEL_PATH, BACKEND_WEIGHTS_PATH)
                print(f" -> Synced weights to backend path '{BACKEND_WEIGHTS_PATH}'", flush=True)
            except Exception as e:
                print(f" -> Notice: backend weights sync skipped ({e})", flush=True)

    total_time = time.time() - start_time
    print(f"\n=== Training Complete ===", flush=True)
    print(f"Total Time: {format_time(total_time)} | Best Validation Accuracy: {best_val_acc:.2f}%", flush=True)

    # Save Logs
    os.makedirs(LOG_DIR, exist_ok=True)
    log_path = os.path.join(LOG_DIR, "training_log.json")
    save_json({"best_val_acc": best_val_acc, "history": history, "class_names": class_names}, log_path)
    print(f"Saved training log to '{log_path}'", flush=True)


if __name__ == "__main__":
    main()
