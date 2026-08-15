"""
PyTorch Dataset for Multi-Modal Synthetic 3D MRI Volumes

This dataset loads synthetic 3D MRI volumes and masks for demonstration and federated learning training.
"""

from typing import Tuple, List, Dict, Any, Optional
import torch
from torch.utils.data import Dataset
import numpy as np

from ml.synthetic_data import generate_synthetic_mri_case
from ml.preprocessing import preprocess_multimodal_mri


class SyntheticMRIDataset(Dataset):
    """
    Synthetic 3D MRI Dataset for PyTorch.
    
    Generates 4-channel MRI volumes (T1, T1Gd, T2, FLAIR) and binary segmentation masks.
    """

    def __init__(
        self,
        num_samples: int = 10,
        volume_shape: Tuple[int, int, int] = (16, 16, 16),
        tumor_ratio: float = 0.8,
        base_seed: int = 42,
        preprocessing_method: Optional[str] = "min_max"
    ):
        self.num_samples = num_samples
        self.volume_shape = volume_shape
        self.tumor_ratio = tumor_ratio
        self.base_seed = base_seed
        self.preprocessing_method = preprocessing_method
        
        # Pre-generate synthetic data in memory (lightweight: ~65KB per sample)
        self.samples: List[Tuple[np.ndarray, np.ndarray, Dict[str, Any]]] = []
        for i in range(num_samples):
            seed = base_seed + i
            rng = np.random.RandomState(seed)
            has_tumor = bool(rng.rand() < tumor_ratio)
            
            img, mask, meta = generate_synthetic_mri_case(
                volume_shape=volume_shape,
                has_tumor=has_tumor,
                seed=seed
            )
            
            if self.preprocessing_method:
                img = preprocess_multimodal_mri(img, method=self.preprocessing_method)
                
            self.samples.append((img, mask, meta))

    def __len__(self) -> int:
        return self.num_samples

    def __getitem__(self, idx: int) -> Tuple[torch.Tensor, torch.Tensor]:
        """
        Returns:
            image_tensor (torch.FloatTensor): Shape (4, D, H, W)
            mask_tensor (torch.FloatTensor): Shape (1, D, H, W)
        """
        img, mask, _ = self.samples[idx]
        
        image_tensor = torch.from_numpy(img).float()
        # Add channel dimension to mask: (1, D, H, W)
        mask_tensor = torch.from_numpy(mask[np.newaxis, ...]).float()
        
        return image_tensor, mask_tensor

    def get_metadata(self, idx: int) -> Dict[str, Any]:
        """
        Returns metadata for a given sample index.
        """
        return self.samples[idx][2]
