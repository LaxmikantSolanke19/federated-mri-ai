"""
Inference Pipeline for 3D U-Net MRI Segmentation

Performs segmentation on synthetic multi-modal MRI scans and outputs
safe summary statistics, tumor presence predictions, and demonstration metrics.

IMPORTANT:
This module is for academic and demonstration purposes only and must not be used
for clinical or medical decision making.
"""

from typing import Dict, Any, Union
import numpy as np
import torch
import torch.nn.functional as F

from ml.model import Lightweight3DUNet


def run_inference(
    model: Lightweight3DUNet,
    mri_input: Union[np.ndarray, torch.Tensor],
    threshold: float = 0.5,
    device: str = "cpu"
) -> Dict[str, Any]:
    """
    Executes inference on a single 4-channel 3D MRI volume.

    Args:
        model: Trained Lightweight3DUNet model.
        mri_input: Input volume of shape (4, D, H, W) or (1, 4, D, H, W).
        threshold: Confidence threshold for binary segmentation (default: 0.5).
        device: Execution device ("cpu").

    Returns:
        Dict containing segmentation statistics and safe non-identifying summary.
    """
    target_device = torch.device("cuda" if (device == "cuda" and torch.cuda.is_available()) else "cpu")
    model = model.to(target_device)
    model.eval()

    # Convert numpy to torch tensor if necessary
    if isinstance(mri_input, np.ndarray):
        tensor_in = torch.from_numpy(mri_input).float()
    else:
        tensor_in = mri_input.float()

    # Ensure shape is (1, 4, D, H, W)
    if tensor_in.ndim == 4:
        tensor_in = tensor_in.unsqueeze(0)
    elif tensor_in.ndim != 5:
        raise ValueError(f"Expected 4D or 5D input tensor, got shape {tensor_in.shape}")

    tensor_in = tensor_in.to(target_device)

    with torch.no_grad():
        logits = model(tensor_in)
        probabilities = torch.sigmoid(logits)
        
    probs_np = probabilities.squeeze().cpu().numpy()  # (D, H, W)
    pred_mask = (probs_np >= threshold).astype(np.uint8)

    total_voxels = int(pred_mask.size)
    tumor_voxels = int(np.sum(pred_mask))
    tumor_presence = bool(tumor_voxels > 0)
    volume_ratio = float(tumor_voxels / max(total_voxels, 1))

    mean_confidence = float(np.mean(probs_np[pred_mask > 0])) if tumor_presence else float(np.mean(probs_np))
    peak_confidence = float(np.max(probs_np))

    return {
        "status": "success",
        "demo_mode": True,
        "tumor_detected": tumor_presence,
        "predicted_tumor_voxels": tumor_voxels,
        "total_voxels": total_voxels,
        "tumor_volume_ratio": round(volume_ratio, 6),
        "mean_confidence": round(mean_confidence, 4),
        "peak_confidence": round(peak_confidence, 4),
        "confidence_threshold": threshold,
        "volume_shape": list(probs_np.shape),
        "disclaimer": "DEMONSTRATION ONLY: Synthetic MRI pipeline for academic research. Not for clinical diagnosis."
    }
