"""
MRI Preprocessing and Normalization Utilities

In multi-modal brain MRI processing (such as BraTS pipelines):
- Each modality (T1, T1Gd, T2, FLAIR) has different intensity scales and scanner characteristics.
- Z-score normalization (zero mean, unit variance) over non-zero brain voxels is standard.
- Min-Max scaling normalizes intensities to [0, 1].
"""

from typing import Tuple, Optional
import numpy as np


def z_score_normalize_channel(channel: np.ndarray, eps: float = 1e-8) -> np.ndarray:
    """
    Applies Z-score normalization to non-zero voxels in a single 3D MRI channel.
    Zero voxels (background) remain zero.
    """
    non_zero_mask = channel > 0
    if not np.any(non_zero_mask):
        return channel.copy()
    
    mean = np.mean(channel[non_zero_mask])
    std = np.std(channel[non_zero_mask])
    if std < eps:
        std = 1.0
        
    normalized = np.zeros_like(channel, dtype=np.float32)
    normalized[non_zero_mask] = (channel[non_zero_mask] - mean) / (std + eps)
    return normalized


def min_max_normalize_channel(channel: np.ndarray, eps: float = 1e-8) -> np.ndarray:
    """
    Normalizes a single 3D MRI channel into the range [0.0, 1.0].
    """
    c_min = np.min(channel)
    c_max = np.max(channel)
    if (c_max - c_min) < eps:
        return np.zeros_like(channel, dtype=np.float32)
    return ((channel - c_min) / (c_max - c_min + eps)).astype(np.float32)


def preprocess_multimodal_mri(
    image_tensor: np.ndarray,
    method: str = "min_max"
) -> np.ndarray:
    """
    Preprocesses a 4-channel 3D MRI volume (Shape: 4, D, H, W).
    
    Args:
        image_tensor: Shape (4, D, H, W)
        method: "min_max" or "z_score"
        
    Returns:
        np.ndarray: Preprocessed 4-channel volume of shape (4, D, H, W)
    """
    if image_tensor.ndim != 4 or image_tensor.shape[0] != 4:
        raise ValueError(f"Expected 4-channel input (4, D, H, W), got shape {image_tensor.shape}")
        
    processed = np.zeros_like(image_tensor, dtype=np.float32)
    
    for c in range(4):
        channel = image_tensor[c]
        if method == "z_score":
            processed[c] = z_score_normalize_channel(channel)
        else:
            processed[c] = min_max_normalize_channel(channel)
            
    return processed


def crop_or_pad_volume(
    volume: np.ndarray,
    target_shape: Tuple[int, int, int]
) -> np.ndarray:
    """
    Crops or zero-pads a 3D or 4D volume to match target spatial dimensions (D, H, W).
    """
    if volume.ndim == 3:
        curr_d, curr_h, curr_w = volume.shape
        t_d, t_h, t_w = target_shape
        
        # Calculate padding or slicing
        result = np.zeros(target_shape, dtype=volume.dtype)
        src_d = min(curr_d, t_d)
        src_h = min(curr_h, t_h)
        src_w = min(curr_w, t_w)
        
        result[:src_d, :src_h, :src_w] = volume[:src_d, :src_h, :src_w]
        return result
    elif volume.ndim == 4:
        c = volume.shape[0]
        result = np.zeros((c, *target_shape), dtype=volume.dtype)
        for i in range(c):
            result[i] = crop_or_pad_volume(volume[i], target_shape)
        return result
    else:
        raise ValueError(f"Unsupported volume shape: {volume.shape}")
