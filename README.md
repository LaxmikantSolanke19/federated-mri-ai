# Federated MRI AI Network

> **Disclaimer:** This implementation is an academic and research prototype using synthetic multi-modal MRI data. It is NOT a clinical medical device and is NOT intended for medical diagnosis or clinical decision-making.

---

## Architecture Overview

1. **Synthetic Multi-Modal MRI**: Generates 4-channel 3D volumes (T1, T1Gd, T2, FLAIR) and synthetic lesion masks.
2. **Lightweight 3D U-Net**: CPU-friendly 3D segmentation network (<35,000 parameters) engineered for laptop execution (~8GB RAM).
3. **Hospital Node Simulation**:
   - Hospital A: 120 samples
   - Hospital B: 100 samples
   - Hospital C: 80 samples
4. **Strict Privacy Boundary**: Raw MRI tensors, patient metadata, and private files stay strictly local to each hospital node.
5. **Zero-Knowledge Proofs (Circom & SnarkJS / Groth16)**:
   - Proves knowledge of private model update values and random salts corresponding to a Poseidon commitment without revealing secrets.
6. **Federated Averaging (FedAvg)**: Sample-weighted parameter aggregation verifying ZK proofs before merging weights into a shared global model.
7. **FastAPI Backend**: Real-time network status, federated round execution, MRI inference, and ZKP verification endpoints.

---

## Getting Started

### 1. Environment Setup
Activate your Python virtual environment:
```powershell
.\.venv\Scripts\activate
```

### 2. Running the Backend Server
```powershell
uvicorn backend.main:app --reload --port 8000
```

### 3. Running the ZKP Demonstration
```powershell
python zk/scripts/demo_zkp.py
```

### 4. Running the Complete Test Suite
```powershell
pytest -v
```

---

## API Summary

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/` | Root metadata & prototype status |
| `GET` | `/api/health` | Service health check |
| `GET` | `/api/hospitals` | Privacy-safe hospital node public info & commitments |
| `GET` | `/api/network/status` | Network, federated training & ZKP statistics |
| `GET` | `/api/mri/status` | MRI pipeline architecture & modalities |
| `POST` | `/api/mri/generate-demo` | Generate synthetic 3D case & run demo inference |
| `POST` | `/api/mri/train` | Run lightweight local demonstration training |
| `GET` | `/api/mri/metrics` | Latest aggregated model metrics |
| `POST` | `/api/federated/round` | Run FedAvg round with ZKP verification |
| `POST` | `/api/federated/train-round` | Run full federated 3D U-Net training with ZKP proofs |
| `GET` | `/api/federated/metrics` | History of all completed federated rounds |
| `POST` | `/api/zk/generate-proof` | Simulate local hospital ZK proof generation |
| `POST` | `/api/zk/verify` | Verify submitted ZK proof against commitment |
| `GET` | `/api/zk/status` | View ZKP system status & verification counts |

---

## Documentation

- [ML Pipeline Architecture](docs/ml-pipeline.md)
- [Zero-Knowledge Proof (ZKP) Architecture](docs/zkp.md)
