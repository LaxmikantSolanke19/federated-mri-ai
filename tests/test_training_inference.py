"""
Unit Tests for Training Loop and Inference Pipeline
"""

import numpy as np
import torch
import pytest
from ml.model import Lightweight3DUNet
from ml.dataset import SyntheticMRIDataset
from ml.training import train_local_model, compute_dice_score, compute_voxel_accuracy
from ml.inference import run_inference


def test_metrics_computation():
    preds = torch.tensor([[[[1.0, 1.0], [0.0, 0.0]]]])
    targets = torch.tensor([[[[1.0, 0.0], [0.0, 0.0]]]])
    
    dice = compute_dice_score(preds, targets)
    accuracy = compute_voxel_accuracy(preds, targets)
    
    assert 0.0 <= dice <= 1.0
    assert accuracy == 0.75


def test_local_training_loop():
    dataset = SyntheticMRIDataset(num_samples=2, volume_shape=(16, 16, 16), base_seed=42)
    model = Lightweight3DUNet(in_channels=4, out_channels=1, base_channels=4)
    
    result = train_local_model(
        model=model,
        dataset=dataset,
        epochs=1,
        batch_size=2,
        lr=1e-3,
        device="cpu",
        seed=42
    )
    
    assert result["trained_epochs"] == 1
    assert result["samples_trained"] == 2
    assert "loss" in result
    assert "dice_score" in result
    assert "accuracy" in result


def test_inference_pipeline():
    model = Lightweight3DUNet(in_channels=4, out_channels=1, base_channels=4)
    dummy_mri = np.random.rand(4, 16, 16, 16).astype(np.float32)
    
    inference_result = run_inference(model=model, mri_input=dummy_mri, threshold=0.5, device="cpu")
    
    assert inference_result["status"] == "success"
    assert inference_result["demo_mode"] is True
    assert "tumor_detected" in inference_result
    assert "mean_confidence" in inference_result
    assert "disclaimer" in inference_result
