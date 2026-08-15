"""
Unit Tests for Synthetic Multi-Modal MRI Data Generation & Preprocessing
"""

import numpy as np
import pytest
from ml.synthetic_data import generate_synthetic_mri_case, generate_synthetic_dataset
from ml.preprocessing import preprocess_multimodal_mri, crop_or_pad_volume
from ml.dataset import SyntheticMRIDataset


def test_generate_single_case():
    volume_shape = (16, 16, 16)
    image, mask, meta = generate_synthetic_mri_case(volume_shape=volume_shape, has_tumor=True, seed=42)
    
    # Verify shape: 4 channels (T1, T1Gd, T2, FLAIR) x D x H x W
    assert image.shape == (4, 16, 16, 16)
    assert mask.shape == (16, 16, 16)
    assert image.dtype == np.float32
    assert mask.dtype == np.float32
    
    # Verify intensity ranges
    assert np.all(image >= 0.0) and np.all(image <= 1.0)
    assert np.all((mask == 0.0) | (mask == 1.0))
    
    # Verify metadata
    assert meta["is_synthetic"] is True
    assert meta["modalities"] == ["T1", "T1Gd", "T2", "FLAIR"]
    assert "disclaimer" in meta


def test_synthetic_dataset_batch():
    images, masks, meta_list = generate_synthetic_dataset(num_samples=3, volume_shape=(16, 16, 16), base_seed=10)
    assert images.shape == (3, 4, 16, 16, 16)
    assert masks.shape == (3, 1, 16, 16, 16)
    assert len(meta_list) == 3


def test_preprocessing():
    raw_image, _, _ = generate_synthetic_mri_case(volume_shape=(16, 16, 16), seed=1)
    normalized = preprocess_multimodal_mri(raw_image, method="min_max")
    assert normalized.shape == (4, 16, 16, 16)
    assert np.all(normalized >= 0.0) and np.all(normalized <= 1.0)


def test_pytorch_mri_dataset():
    dataset = SyntheticMRIDataset(num_samples=3, volume_shape=(16, 16, 16), base_seed=42)
    assert len(dataset) == 3
    
    img_t, mask_t = dataset[0]
    assert img_t.shape == (4, 16, 16, 16)
    assert mask_t.shape == (1, 16, 16, 16)
