"""
Hospital Node Simulation with Local Synthetic MRI Dataset, 3D U-Net & ZKP Commitments

PRIVACY PRINCIPLE:
In Federated Learning with Zero-Knowledge Proofs:
1. Raw MRI scans and patient records remain strictly within the hospital boundary.
2. The hospital computes a cryptographic Poseidon commitment of its local model update.
3. The hospital generates a Zero-Knowledge Proof proving knowledge of its valid update.
4. Only non-sensitive model weights/deltas, commitment, and ZK proofs are shared.
"""

from typing import Dict, Any, List, Optional
import copy
import torch

from ml.model import Lightweight3DUNet
from ml.dataset import SyntheticMRIDataset
from ml.training import train_local_model
from zk.zk_service import zk_service


class HospitalNode:
    """
    Simulates an individual hospital participating in the Federated MRI AI Network.
    
    Attributes:
        hospital_id (str): Unique hospital identifier.
        hospital_name (str): Readable name.
        local_sample_count (int): Number of local synthetic MRI cases.
        status (str): "unregistered", "registered", "active".
        local_training_status (str): "idle", "training", "completed".
    """

    def __init__(
        self,
        hospital_id: str,
        hospital_name: str,
        local_sample_count: int,
        base_seed: int = 1000
    ):
        self.hospital_id: str = hospital_id
        self.hospital_name: str = hospital_name
        self.local_sample_count: int = local_sample_count
        self.base_seed: int = base_seed
        self.status: str = "unregistered"
        self.local_training_status: str = "idle"
        
        # Local 3D U-Net Model (Private to this hospital node)
        self.local_model: Lightweight3DUNet = Lightweight3DUNet(in_channels=4, out_channels=1, base_channels=8)
        
        # Local Private Synthetic MRI Dataset (Private to this hospital node)
        self._dataset: Optional[SyntheticMRIDataset] = None
        
        # Local evaluation metrics
        self._last_metrics: Dict[str, Any] = {
            "accuracy": 0.0,
            "loss": 1.0,
            "dice_score": 0.0,
            "trained_epochs": 0
        }

        # Local ZKP state
        self._last_commitment: Optional[str] = None
        self._last_zk_proof: Optional[Dict[str, Any]] = None

    def register(self) -> Dict[str, Any]:
        """Registers this hospital node with the federated network."""
        self.status = "registered"
        return {
            "hospital_id": self.hospital_id,
            "status": self.status,
            "message": f"{self.hospital_name} successfully registered to the network."
        }

    def get_status(self) -> Dict[str, Any]:
        """Returns node internal operational status."""
        return {
            "hospital_id": self.hospital_id,
            "hospital_name": self.hospital_name,
            "status": self.status,
            "local_training_status": self.local_training_status,
            "local_sample_count": self.local_sample_count,
            "commitment": self._last_commitment
        }

    def _get_or_create_dataset(self, max_training_samples: Optional[int] = None) -> SyntheticMRIDataset:
        """Loads or creates the local private synthetic MRI dataset."""
        num_samples = max_training_samples if max_training_samples is not None else min(self.local_sample_count, 10)
        if self._dataset is None or len(self._dataset) != num_samples:
            self._dataset = SyntheticMRIDataset(
                num_samples=num_samples,
                volume_shape=(16, 16, 16),
                tumor_ratio=0.8,
                base_seed=self.base_seed
            )
        return self._dataset

    def start_local_training(
        self,
        round_number: int = 1,
        epochs: int = 1,
        batch_size: int = 2,
        max_samples: Optional[int] = 4
    ) -> Dict[str, Any]:
        """
        Runs local training of the 3D U-Net on private synthetic MRI scans.
        
        Uses a lightweight sample subset for rapid demonstration on 8GB RAM laptops.
        """
        self.local_training_status = "training"
        
        dataset = self._get_or_create_dataset(max_training_samples=max_samples)
        
        train_result = train_local_model(
            model=self.local_model,
            dataset=dataset,
            epochs=epochs,
            batch_size=batch_size,
            lr=1e-3,
            device="cpu",
            seed=self.base_seed + round_number
        )

        self._last_metrics = {
            "accuracy": train_result["accuracy"],
            "loss": train_result["loss"],
            "dice_score": train_result["dice_score"],
            "trained_epochs": epochs,
            "samples_processed": self.local_sample_count
        }
        
        # Generate Poseidon commitment for local model update
        state_dict_copy = copy.deepcopy(self.local_model.state_dict())
        comm_data = zk_service.create_commitment(state_dict_copy)
        self._last_commitment = comm_data["commitment"]

        # Generate ZK proof locally (Private inputs remain inside this method)
        self._last_zk_proof = zk_service.generate_proof(
            hospital_id=self.hospital_id,
            model_update_value=comm_data["model_update_value"],
            salt=comm_data["salt"],
            commitment=comm_data["commitment"]
        )

        self.local_training_status = "completed"

        return {
            "hospital_id": self.hospital_id,
            "round_number": round_number,
            "training_status": self.local_training_status,
            "commitment": self._last_commitment,
            "metrics": self._last_metrics
        }

    def get_local_metrics(self) -> Dict[str, Any]:
        """Returns the latest metrics from the most recent local training run."""
        return self._last_metrics

    def create_model_update(self, round_number: int = 1) -> Dict[str, Any]:
        """
        Produces a model weight update and attached ZK proof for central aggregation.
        
        PRIVACY GUARANTEE:
        - Transfers only model state dict weights, sample counts, commitment, and ZK proof.
        - NEVER includes raw MRI tensors, MRI files, patient data, or private salts.
        """
        state_dict_copy = copy.deepcopy(self.local_model.state_dict())
        
        # Ensure commitment & proof exist
        if self._last_commitment is None or self._last_zk_proof is None:
            comm_data = zk_service.create_commitment(state_dict_copy)
            self._last_commitment = comm_data["commitment"]
            self._last_zk_proof = zk_service.generate_proof(
                hospital_id=self.hospital_id,
                model_update_value=comm_data["model_update_value"],
                salt=comm_data["salt"],
                commitment=comm_data["commitment"]
            )

        # Summary parameter vector for backward-compatible inspections
        sample_params = [
            round(float(p.mean().item()), 6)
            for p in self.local_model.parameters()
        ][:5]

        return {
            "hospital_id": self.hospital_id,
            "round_number": round_number,
            "sample_weight": self.local_sample_count,
            "weight_deltas": sample_params,
            "state_dict": state_dict_copy,
            "commitment": self._last_commitment,
            "zk_proof": self._last_zk_proof,
            "metrics": self.get_local_metrics()
        }

    def set_model_weights(self, state_dict: Dict[str, torch.Tensor]) -> None:
        """Updates the local model with the global aggregated weights."""
        self.local_model.load_state_dict(state_dict)

    def get_public_status(self) -> Dict[str, Any]:
        """
        Returns safe, public information about the hospital node.
        
        PRIVACY GUARANTEE:
        - Returns ONLY: hospital_id, hospital_name, sample_count, status, training_status, metrics, commitment, zk_status.
        - NEVER returns raw MRI tensors, patient names, private salts, or private files.
        """
        return {
            "hospital_id": self.hospital_id,
            "hospital_name": self.hospital_name,
            "sample_count": self.local_sample_count,
            "status": self.status,
            "training_status": self.local_training_status,
            "commitment": self._last_commitment,
            "zk_status": "proof_ready" if self._last_zk_proof else "none",
            "metrics": self.get_local_metrics()
        }


# ==========================================
# Pre-configured Hospital Nodes (Demo Setup)
# ==========================================

hospital_a = HospitalNode(
    hospital_id="hosp_a",
    hospital_name="Hospital A",
    local_sample_count=120,
    base_seed=1000
)

hospital_b = HospitalNode(
    hospital_id="hosp_b",
    hospital_name="Hospital B",
    local_sample_count=100,
    base_seed=2000
)

hospital_c = HospitalNode(
    hospital_id="hosp_c",
    hospital_name="Hospital C",
    local_sample_count=80,
    base_seed=3000
)

# List of all available demo hospital nodes
DEFAULT_HOSPITALS: List[HospitalNode] = [hospital_a, hospital_b, hospital_c]


def create_demo_hospitals() -> List[HospitalNode]:
    """Helper function to instantiate a fresh set of demo hospital nodes."""
    return [
        HospitalNode(hospital_id="hosp_a", hospital_name="Hospital A", local_sample_count=120, base_seed=1000),
        HospitalNode(hospital_id="hosp_b", hospital_name="Hospital B", local_sample_count=100, base_seed=2000),
        HospitalNode(hospital_id="hosp_c", hospital_name="Hospital C", local_sample_count=80, base_seed=3000)
    ]


if __name__ == "__main__":
    print("--- Testing HospitalNode Local AI & ZKP Pipeline ---")
    for hospital in DEFAULT_HOSPITALS:
        hospital.register()
        print(f"\nTraining {hospital.hospital_name} locally...")
        hospital.start_local_training(round_number=1, epochs=1, max_samples=4)
        public_info = hospital.get_public_status()
        print(f"[Public Status] {public_info['hospital_name']}: {public_info}")
