"""
Lightweight 3D U-Net Model for Multi-Modal MRI Segmentation

This is a compact 3D convolutional neural network designed specifically for fast CPU execution
and demonstration on standard laptops (~8GB RAM).
"""

import torch
import torch.nn as nn
import torch.nn.functional as F
from typing import Dict, Any


class Lightweight3DUNet(nn.Module):
    """
    Lightweight 3D U-Net Architecture.
    
    Input:
        - Shape: (B, 4, D, H, W) representing 4 MRI modalities [T1, T1Gd, T2, FLAIR]
    Output:
        - Shape: (B, out_channels, D, H, W) representing predicted segmentation logits
    """

    def __init__(self, in_channels: int = 4, out_channels: int = 1, base_channels: int = 8):
        super(Lightweight3DUNet, self).__init__()
        self.in_channels = in_channels
        self.out_channels = out_channels
        self.base_channels = base_channels

        # Encoder Level 1
        self.enc1 = nn.Sequential(
            nn.Conv3d(in_channels, base_channels, kernel_size=3, padding=1),
            nn.BatchNorm3d(base_channels),
            nn.ReLU(inplace=True)
        )
        self.pool1 = nn.MaxPool3d(kernel_size=2, stride=2)

        # Encoder Level 2
        self.enc2 = nn.Sequential(
            nn.Conv3d(base_channels, base_channels * 2, kernel_size=3, padding=1),
            nn.BatchNorm3d(base_channels * 2),
            nn.ReLU(inplace=True)
        )
        self.pool2 = nn.MaxPool3d(kernel_size=2, stride=2)

        # Bottleneck
        self.bottleneck = nn.Sequential(
            nn.Conv3d(base_channels * 2, base_channels * 4, kernel_size=3, padding=1),
            nn.BatchNorm3d(base_channels * 4),
            nn.ReLU(inplace=True)
        )

        # Decoder Level 2
        self.up2 = nn.ConvTranspose3d(base_channels * 4, base_channels * 2, kernel_size=2, stride=2)
        self.dec2 = nn.Sequential(
            nn.Conv3d(base_channels * 4, base_channels * 2, kernel_size=3, padding=1),
            nn.BatchNorm3d(base_channels * 2),
            nn.ReLU(inplace=True)
        )

        # Decoder Level 1
        self.up1 = nn.ConvTranspose3d(base_channels * 2, base_channels, kernel_size=2, stride=2)
        self.dec1 = nn.Sequential(
            nn.Conv3d(base_channels * 2, base_channels, kernel_size=3, padding=1),
            nn.BatchNorm3d(base_channels),
            nn.ReLU(inplace=True)
        )

        # Final 1x1x1 Conv output layer
        self.final_conv = nn.Conv3d(base_channels, out_channels, kernel_size=1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward pass.
        
        Args:
            x: Input tensor of shape (B, 4, D, H, W)
            
        Returns:
            logits: Output tensor of shape (B, out_channels, D, H, W)
        """
        # Encoder
        e1 = self.enc1(x)       # (B, base_channels, D, H, W)
        p1 = self.pool1(e1)     # (B, base_channels, D/2, H/2, W/2)
        
        e2 = self.enc2(p1)      # (B, base_channels*2, D/2, H/2, W/2)
        p2 = self.pool2(e2)     # (B, base_channels*2, D/4, H/4, W/4)
        
        # Bottleneck
        b = self.bottleneck(p2) # (B, base_channels*4, D/4, H/4, W/4)
        
        # Decoder
        d2 = self.up2(b)        # (B, base_channels*2, D/2, H/2, W/2)
        # Ensure dimensions match before concatenation if odd dimensions
        if d2.shape != e2.shape:
            d2 = F.interpolate(d2, size=e2.shape[2:], mode="trilinear", align_corners=False)
        c2 = torch.cat([d2, e2], dim=1) # (B, base_channels*4, D/2, H/2, W/2)
        d2_out = self.dec2(c2)
        
        d1 = self.up1(d2_out)   # (B, base_channels, D, H, W)
        if d1.shape != e1.shape:
            d1 = F.interpolate(d1, size=e1.shape[2:], mode="trilinear", align_corners=False)
        c1 = torch.cat([d1, e1], dim=1) # (B, base_channels*2, D, H, W)
        d1_out = self.dec1(c1)
        
        logits = self.final_conv(d1_out) # (B, out_channels, D, H, W)
        return logits

    def get_parameter_count(self) -> int:
        """Returns total trainable parameter count."""
        return sum(p.numel() for p in self.parameters() if p.requires_grad)

    def get_model_summary(self) -> Dict[str, Any]:
        """Returns lightweight architecture summary metadata."""
        return {
            "model_type": "Lightweight 3D U-Net",
            "in_channels": self.in_channels,
            "out_channels": self.out_channels,
            "base_channels": self.base_channels,
            "trainable_parameters": self.get_parameter_count(),
            "target_device": "CPU"
        }
