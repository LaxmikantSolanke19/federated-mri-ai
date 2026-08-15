"""
Lightweight Training Pipeline for 3D U-Net MRI Segmentation

Features:
- Combined Dice Loss + BCE Loss
- Dice Score & Voxel Accuracy metrics
- Deterministic random seeding
- CPU fallback and small batch configuration for laptop execution
"""

from typing import Dict, Any, Optional, Tuple, List
import random
import numpy as np
import torch
import torch.nn as nn
import torch.nn.functional as F
from torch.utils.data import DataLoader, Dataset

from ml.model import Lightweight3DUNet


def set_seed(seed: int = 42) -> None:
    """Sets deterministic seeds for random, numpy, and torch."""
    random.seed(seed)
    np.random.seed(seed)
    torch.manual_seed(seed)
    if torch.cuda.is_available():
        torch.cuda.manual_seed_all(seed)


def compute_dice_score(
    pred_probs: torch.Tensor,
    targets: torch.Tensor,
    threshold: float = 0.5,
    eps: float = 1e-6
) -> float:
    """
    Computes the Sørensen-Dice coefficient for binary segmentation.
    
    Dice = (2 * |X ∩ Y| + eps) / (|X| + |Y| + eps)
    """
    preds_binary = (pred_probs >= threshold).float()
    
    intersection = (preds_binary * targets).sum().item()
    cardinality = preds_binary.sum().item() + targets.sum().item()
    
    dice = (2.0 * intersection + eps) / (cardinality + eps)
    return float(dice)


def compute_voxel_accuracy(
    pred_probs: torch.Tensor,
    targets: torch.Tensor,
    threshold: float = 0.5
) -> float:
    """Computes overall voxel classification accuracy."""
    preds_binary = (pred_probs >= threshold).float()
    correct = (preds_binary == targets).float().sum().item()
    total = float(targets.numel())
    return float(correct / max(total, 1.0))


class DiceLoss(nn.Module):
    """Soft Dice Loss for 3D binary segmentation."""

    def __init__(self, eps: float = 1e-6):
        super(DiceLoss, self).__init__()
        self.eps = eps

    def forward(self, logits: torch.Tensor, targets: torch.Tensor) -> torch.Tensor:
        probs = torch.sigmoid(logits)
        
        # Flatten tensors
        probs_flat = probs.view(-1)
        targets_flat = targets.view(-1)
        
        intersection = (probs_flat * targets_flat).sum()
        cardinality = probs_flat.sum() + targets_flat.sum()
        
        dice = (2.0 * intersection + self.eps) / (cardinality + self.eps)
        return 1.0 - dice


class CombinedDiceBCELoss(nn.Module):
    """Weighted sum of Binary Cross-Entropy with Logits and Soft Dice Loss."""

    def __init__(self, bce_weight: float = 0.5, dice_weight: float = 0.5, eps: float = 1e-6):
        super(CombinedDiceBCELoss, self).__init__()
        self.bce_weight = bce_weight
        self.dice_weight = dice_weight
        self.bce = nn.BCEWithLogitsLoss()
        self.dice = DiceLoss(eps=eps)

    def forward(self, logits: torch.Tensor, targets: torch.Tensor) -> torch.Tensor:
        loss_bce = self.bce(logits, targets)
        loss_dice = self.dice(logits, targets)
        return (self.bce_weight * loss_bce) + (self.dice_weight * loss_dice)


def train_local_model(
    model: Lightweight3DUNet,
    dataset: Dataset,
    epochs: int = 1,
    batch_size: int = 2,
    lr: float = 1e-3,
    device: str = "cpu",
    seed: int = 42
) -> Dict[str, Any]:
    """
    Executes local training on a hospital node's private dataset.

    Args:
        model: Lightweight3DUNet instance
        dataset: Local Dataset instance
        epochs: Number of training epochs (default 1 for fast demo)
        batch_size: Batch size (default 2)
        lr: Learning rate
        device: Device ("cpu" or "cuda")
        seed: Random seed

    Returns:
        Dict with training metrics and updated model state.
    """
    set_seed(seed)
    
    # Ensure CPU execution for lightweight compatibility
    target_device = torch.device("cuda" if (device == "cuda" and torch.cuda.is_available()) else "cpu")
    model = model.to(target_device)
    model.train()

    dataloader = DataLoader(dataset, batch_size=batch_size, shuffle=True)
    criterion = CombinedDiceBCELoss()
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)

    history: List[Dict[str, float]] = []

    for epoch in range(epochs):
        epoch_loss = 0.0
        all_pred_probs = []
        all_targets = []

        for images, masks in dataloader:
            images = images.to(target_device)
            masks = masks.to(target_device)

            optimizer.zero_grad()
            logits = model(images)
            loss = criterion(logits, masks)
            loss.backward()
            optimizer.step()

            epoch_loss += loss.item() * images.size(0)
            
            with torch.no_grad():
                probs = torch.sigmoid(logits).detach().cpu()
                all_pred_probs.append(probs)
                all_targets.append(masks.detach().cpu())

        total_samples = len(dataset)
        avg_loss = epoch_loss / max(total_samples, 1)

        combined_probs = torch.cat(all_pred_probs, dim=0)
        combined_targets = torch.cat(all_targets, dim=0)
        
        dice = compute_dice_score(combined_probs, combined_targets)
        accuracy = compute_voxel_accuracy(combined_probs, combined_targets)

        history.append({
            "epoch": epoch + 1,
            "loss": round(avg_loss, 4),
            "dice_score": round(dice, 4),
            "accuracy": round(accuracy, 4)
        })

    final_metrics = history[-1] if history else {"loss": 0.0, "dice_score": 0.0, "accuracy": 0.0}

    return {
        "trained_epochs": epochs,
        "loss": final_metrics.get("loss", 0.0),
        "dice_score": final_metrics.get("dice_score", 0.0),
        "accuracy": final_metrics.get("accuracy", 0.0),
        "history": history,
        "samples_trained": len(dataset),
        "disclaimer": "Academic research prototype. Synthetic MRI demonstration only."
    }
