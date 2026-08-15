"""
Synthetic Multi-Modal MRI Dataset Generator

Academic/Research Prototype Notice:
This module generates synthetic mathematical 3D brain MRI volumes for testing and demonstration.
It does NOT contain or download any real patient data, and is NOT intended for clinical diagnosis.

Modalities generated:
1. T1: Anatomical structural reference (brain parenchyma, CSF)
2. T1Gd: T1 with Gadolinium contrast (hyperintense enhancing tumor core)
3. T2: Hyperintense CSF and peritumoral edema
4. FLAIR: Fluid-attenuated inversion recovery (suppressed CSF, hyperintense edema/lesion)
"""

from typing import Tuple, Dict, Any, Optional
import numpy as np


def generate_synthetic_mri_case(
    volume_shape: Tuple[int, int, int] = (16, 16, 16),
    has_tumor: bool = True,
    seed: Optional[int] = None
) -> Tuple[np.ndarray, np.ndarray, Dict[str, Any]]:
    """
    Generates a single synthetic 4-channel 3D MRI volume and ground truth segmentation mask.

    Args:
        volume_shape: 3D spatial dimensions (Depth, Height, Width). Default: (16, 16, 16).
        has_tumor: Whether to embed a synthetic tumor/lesion.
        seed: Random seed for deterministic reproducibility.

    Returns:
        tuple:
            - image_data (np.ndarray): Shape (4, D, H, W), float32, channels [T1, T1Gd, T2, FLAIR]
            - mask_data (np.ndarray): Shape (D, H, W), float32, binary segmentation mask (0=bg, 1=tumor)
            - metadata (dict): Descriptive metadata clearly marked as synthetic demonstration data.
    """
    if seed is not None:
        rng = np.random.RandomState(seed)
    else:
        rng = np.random.RandomState()

    d, h, w = volume_shape
    
    # 3D coordinate grids with exact shape (D, H, W)
    z_grid, y_grid, x_grid = np.meshgrid(
        np.arange(d, dtype=np.float32),
        np.arange(h, dtype=np.float32),
        np.arange(w, dtype=np.float32),
        indexing="ij"
    )
    center_z, center_y, center_x = d / 2.0, h / 2.0, w / 2.0
    
    # Normalized distances from center for brain parenchyma ellipsoid
    radius_z, radius_y, radius_x = d * 0.40, h * 0.42, w * 0.42
    brain_dist = (
        ((z_grid - center_z) / radius_z) ** 2 +
        ((y_grid - center_y) / radius_y) ** 2 +
        ((x_grid - center_x) / radius_x) ** 2
    )
    
    brain_mask = (brain_dist <= 1.0)
    
    # Initialize 4 modalities: 0=T1, 1=T1Gd, 2=T2, 3=FLAIR
    t1 = np.zeros(volume_shape, dtype=np.float32)
    t1gd = np.zeros(volume_shape, dtype=np.float32)
    t2 = np.zeros(volume_shape, dtype=np.float32)
    flair = np.zeros(volume_shape, dtype=np.float32)
    
    # Base brain tissue intensities with smooth variation (shape: D, H, W)
    parenchyma_intensity = 0.5 + 0.1 * np.sin(z_grid * 0.5) * np.cos(y_grid * 0.5)
    t1[brain_mask] = parenchyma_intensity[brain_mask] * 0.6
    t1gd[brain_mask] = parenchyma_intensity[brain_mask] * 0.6
    t2[brain_mask] = parenchyma_intensity[brain_mask] * 0.4
    flair[brain_mask] = parenchyma_intensity[brain_mask] * 0.45
    
    # Initialize ground truth binary tumor mask
    tumor_mask = np.zeros(volume_shape, dtype=np.float32)
    
    if has_tumor:
        # Place synthetic lesion within the brain
        tumor_radius = max(2.0, min(d, h, w) * 0.18)
        # Shift slightly off-center
        tumor_cz = center_z + rng.uniform(-d * 0.12, d * 0.12)
        tumor_cy = center_y + rng.uniform(-h * 0.12, h * 0.12)
        tumor_cx = center_x + rng.uniform(-w * 0.12, w * 0.12)
        
        tumor_dist = (
            ((z_grid - tumor_cz) / tumor_radius) ** 2 +
            ((y_grid - tumor_cy) / tumor_radius) ** 2 +
            ((x_grid - tumor_cx) / tumor_radius) ** 2
        )
        
        raw_tumor_voxels = (tumor_dist <= 1.0) & brain_mask
        tumor_mask[raw_tumor_voxels] = 1.0
        
        # Surrounding peritumoral edema region
        edema_radius = tumor_radius * 1.5
        edema_dist = (
            ((z_grid - tumor_cz) / edema_radius) ** 2 +
            ((y_grid - tumor_cy) / edema_radius) ** 2 +
            ((x_grid - tumor_cx) / edema_radius) ** 2
        )
        edema_voxels = (edema_dist <= 1.0) & brain_mask & (~raw_tumor_voxels)
        
        # Modality signature for brain tumor simulation:
        # T1: hypointense core
        t1[raw_tumor_voxels] = 0.25
        # T1Gd: hyperintense enhancing core
        t1gd[raw_tumor_voxels] = 0.95
        # T2: hyperintense edema and tumor
        t2[raw_tumor_voxels] = 0.85
        t2[edema_voxels] = 0.70
        # FLAIR: hyperintense edema and tumor
        flair[raw_tumor_voxels] = 0.90
        flair[edema_voxels] = 0.80

    # Add subtle Gaussian noise to mimic scanner noise
    noise_sigma = 0.02
    t1 += rng.normal(0, noise_sigma, volume_shape).astype(np.float32)
    t1gd += rng.normal(0, noise_sigma, volume_shape).astype(np.float32)
    t2 += rng.normal(0, noise_sigma, volume_shape).astype(np.float32)
    flair += rng.normal(0, noise_sigma, volume_shape).astype(np.float32)
    
    # Clip intensities to valid [0.0, 1.0] range
    t1 = np.clip(t1, 0.0, 1.0)
    t1gd = np.clip(t1gd, 0.0, 1.0)
    t2 = np.clip(t2, 0.0, 1.0)
    flair = np.clip(flair, 0.0, 1.0)
    
    # Stack into 4-channel tensor: (4, D, H, W)
    image_data = np.stack([t1, t1gd, t2, flair], axis=0).astype(np.float32)
    
    metadata = {
        "is_synthetic": True,
        "mode": "academic_demonstration",
        "modalities": ["T1", "T1Gd", "T2", "FLAIR"],
        "volume_shape": list(volume_shape),
        "has_tumor": has_tumor,
        "tumor_voxel_count": int(np.sum(tumor_mask)),
        "disclaimer": "DEMONSTRATION ONLY: Not for clinical or diagnostic use."
    }
    
    return image_data, tumor_mask, metadata


def generate_synthetic_dataset(
    num_samples: int = 10,
    volume_shape: Tuple[int, int, int] = (16, 16, 16),
    tumor_ratio: float = 0.8,
    base_seed: int = 42
) -> Tuple[np.ndarray, np.ndarray, list]:
    """
    Generates a batch of synthetic multi-modal MRI cases.
    
    Returns:
        images: np.ndarray of shape (N, 4, D, H, W)
        masks: np.ndarray of shape (N, 1, D, H, W)
        metadata_list: List of metadata dicts
    """
    images_list = []
    masks_list = []
    meta_list = []
    
    for i in range(num_samples):
        seed = base_seed + i
        rng = np.random.RandomState(seed)
        has_tumor = bool(rng.rand() < tumor_ratio)
        
        img, mask, meta = generate_synthetic_mri_case(
            volume_shape=volume_shape,
            has_tumor=has_tumor,
            seed=seed
        )
        images_list.append(img)
        masks_list.append(mask[np.newaxis, ...])  # Add channel dim: (1, D, H, W)
        meta_list.append(meta)
        
    return np.array(images_list, dtype=np.float32), np.array(masks_list, dtype=np.float32), meta_list
