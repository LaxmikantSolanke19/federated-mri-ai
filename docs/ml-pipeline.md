# Federated MRI AI Pipeline Architecture

> **Notice:** This implementation is a research demonstration using synthetic MRI data and is not intended for clinical diagnosis.

---

## 1. Overview & Flow

The federated MRI machine learning architecture preserves privacy by training local 3D segmentation networks inside private hospital nodes and aggregating model weights using Federated Averaging (FedAvg).

```
+-------------------------------------------------------------------------------+
|                             HOSPITAL NODES (Private)                          |
|                                                                               |
|  [Synthetic 4-Channel MRI] -> [Local Preprocessing] -> [Local 3D U-Net]      |
|  (T1, T1Gd, T2, FLAIR)        (Z-Score/Min-Max)        (Forward & Backward)   |
|                                                                |              |
|                                                                v              |
|                                                      [Local Model Update]     |
|                                                      (State Dict / Deltas)    |
+---------------------------------------+---------------------------------------+
                                        | (Weights Only - No Raw Data)
                                        v
+-------------------------------------------------------------------------------+
|                           CENTRAL SERVER (Public)                             |
|                                                                               |
|                               [FedAvg Aggregation]                            |
|                            W_global = sum( (n_k/N) * W_k )                    |
|                                       |                                       |
|                                       v                                       |
|                             [Global 3D U-Net Model]                           |
+-------------------------------------------------------------------------------+
```

---

## 2. Pipeline Components

### A. Synthetic Multi-Modal MRI (`ml/synthetic_data.py`)
- Generates 4-channel 3D volumes `(4, D, H, W)`:
  - **T1**: Anatomical brain structure
  - **T1Gd**: Contrast-enhanced tumor core
  - **T2**: Peritumoral edema and hyperintensity
  - **FLAIR**: Fluid suppression with lesion highlighting
- Accompanied by ground truth binary masks `(D, H, W)`.

### B. Local Preprocessing (`ml/preprocessing.py`)
- Independent per-channel Min-Max normalization or non-zero voxel Z-score standardization.
- Volume cropping / zero-padding to target spatial dimensions.

### C. Lightweight 3D U-Net (`ml/model.py`)
- Input: `(B, 4, D, H, W)`
- Encoder-decoder with skip connections and transposed 3D convolutions.
- Highly optimized for CPU and ~8GB RAM laptops (<40,000 parameters).

### D. Local Training & Metrics (`ml/training.py`)
- Loss: Combined Soft Dice Loss + Binary Cross-Entropy with Logits (`CombinedDiceBCELoss`).
- Metrics: Sørensen-Dice coefficient, voxel accuracy, loss tracking.

### E. Model Updates & Privacy Boundary (`federated/hospital_node.py`)
- Hospital nodes generate PyTorch `state_dict` parameters.
- **Privacy Rule**: Raw MRI tensors, patient names, and private files NEVER cross the hospital boundary.

### F. FedAvg Aggregator (`federated/fedavg.py`)
- Aggregates client parameter tensors using sample-weighted averaging:
  $$\mathbf{W}_{\text{global}} = \sum_{k=1}^{K} \left(\frac{n_k}{N}\right) \mathbf{W}_k$$
- Calculates global weighted Dice score, loss, and accuracy.

---

## 3. API Endpoints

- `GET /api/mri/status`: View MRI pipeline status, modalities, and model parameters.
- `POST /api/mri/generate-demo`: Generate a single synthetic demo volume and run 3D inference.
- `POST /api/mri/train`: Run a lightweight local demonstration training loop.
- `GET /api/mri/metrics`: View latest global model evaluation metrics.
- `POST /api/federated/train-round`: Run a full federated training round across all connected hospitals.
