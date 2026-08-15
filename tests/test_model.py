"""
Unit Tests for Lightweight 3D U-Net Model
"""

import torch
import pytest
from ml.model import Lightweight3DUNet


def test_model_instantiation_and_parameter_count():
    model = Lightweight3DUNet(in_channels=4, out_channels=1, base_channels=8)
    param_count = model.get_parameter_count()
    
    # Model should be very lightweight (under 100k parameters for laptop CPU execution)
    assert 1000 < param_count < 100000
    summary = model.get_model_summary()
    assert summary["in_channels"] == 4
    assert summary["out_channels"] == 1


def test_model_forward_pass_dimensions():
    model = Lightweight3DUNet(in_channels=4, out_channels=1, base_channels=8)
    model.eval()
    
    # Test batch of 2 with volume (16, 16, 16)
    dummy_input = torch.randn(2, 4, 16, 16, 16)
    with torch.no_grad():
        output = model(dummy_input)
        
    assert output.shape == (2, 1, 16, 16, 16)
