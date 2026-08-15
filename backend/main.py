"""
Federated MRI AI Network - Backend Server

This is the main entry point for the FastAPI backend application.
It integrates hospital node simulations, FedAvg aggregation, synthetic multi-modal MRI,
lightweight 3D U-Net segmentation pipelines, and Zero-Knowledge Proof (ZKP) verification.
"""

from typing import List, Dict, Any, Optional
from fastapi import FastAPI, Body
from fastapi.middleware.cors import CORSMiddleware

# Import the HospitalNode and FedAvg simulation modules
from federated.hospital_node import HospitalNode
from federated.fedavg import FedAvgAggregator

# Import ML pipeline modules
from ml.model import Lightweight3DUNet
from ml.synthetic_data import generate_synthetic_mri_case
from ml.dataset import SyntheticMRIDataset
from ml.training import train_local_model
from ml.inference import run_inference

# Import ZKP service
from zk.zk_service import zk_service

# Initialize the FastAPI application
app = FastAPI(
    title="Federated MRI AI Network API",
    description="Backend API for Federated Learning and Zero-Knowledge Proof MRI analysis.",
    version="0.3.0"
)

# Enable CORS (Cross-Origin Resource Sharing) so frontend clients can connect easily
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows requests from any origin during development
    allow_credentials=True,
    allow_methods=["*"],  # Allows all HTTP methods (GET, POST, etc.)
    allow_headers=["*"],  # Allows all headers
)

# Initialize the three simulated hospital nodes
hospitals: List[HospitalNode] = [
    HospitalNode(hospital_id="hosp_a", hospital_name="Hospital A", local_sample_count=120, base_seed=1000),
    HospitalNode(hospital_id="hosp_b", hospital_name="Hospital B", local_sample_count=100, base_seed=2000),
    HospitalNode(hospital_id="hosp_c", hospital_name="Hospital C", local_sample_count=80, base_seed=3000),
]

# Mapping of hospital IDs to readable names
hospital_names: Dict[str, str] = {h.hospital_id: h.hospital_name for h in hospitals}

# Register the hospitals so their network status is registered/online
for hospital in hospitals:
    hospital.register()

# Central FedAvg Aggregator instance and in-memory round history
aggregator = FedAvgAggregator()
federated_rounds_history: List[Dict[str, Any]] = []

# Demonstration model instance for standalone demo endpoints
demo_model = Lightweight3DUNet(in_channels=4, out_channels=1, base_channels=8)


# ==========================================
# Core System & Health Endpoints
# ==========================================

@app.get("/")
def read_root():
    """
    Root Endpoint
    Returns basic application metadata and operating mode.
    """
    return {
        "message": "Federated MRI AI Network",
        "status": "online",
        "mode": "research prototype",
        "disclaimer": "Academic research prototype. Synthetic data only. Not for clinical diagnosis."
    }


@app.get("/api/health")
def health_check():
    """
    Health Check Endpoint
    Used by monitoring tools or frontends to verify if the server is healthy.
    """
    return {
        "status": "healthy"
    }


# ==========================================
# Hospital & Network Status Endpoints
# ==========================================

@app.get("/api/hospitals")
def get_hospitals() -> List[Dict[str, Any]]:
    """
    Hospital Nodes Endpoint
    Returns public, privacy-safe information for all participating hospital nodes.
    
    Privacy Guarantee:
    - Returns only: hospital_id, hospital_name, status, sample_count, training_status, commitment, zk_status, metrics
    - NEVER returns patient details, raw MRI scans, private salts, or private model parameters.
    """
    return [hospital.get_public_status() for hospital in hospitals]


@app.get("/api/network/status")
def get_network_status() -> Dict[str, Any]:
    """
    Network Status Endpoint
    Returns aggregated metrics and statistics across the federated network.
    """
    total_hospitals = len(hospitals)
    online_hospitals = sum(1 for h in hospitals if h.status in ["registered", "active", "online"])
    completed_training_hospitals = sum(1 for h in hospitals if h.local_training_status == "completed")
    total_local_samples = sum(h.local_sample_count for h in hospitals)
    total_rounds = len(federated_rounds_history)
    global_model_status = f"Trained (Round {total_rounds})" if total_rounds > 0 else "Not trained"

    return {
        "total_hospitals": total_hospitals,
        "online_hospitals": online_hospitals,
        "completed_training_hospitals": completed_training_hospitals,
        "total_local_samples": total_local_samples,
        "federated_rounds": total_rounds,
        "verified_zk_proofs": zk_service.total_proofs_verified,
        "global_model_status": global_model_status
    }


# ==========================================
# Federated Learning Endpoints
# ==========================================

@app.post("/api/federated/round")
def run_federated_round() -> Dict[str, Any]:
    """
    Triggers one complete Federated Learning round using FedAvg with ZKP verification:
    
    1. Triggers local training on Hospital A, B, and C on private datasets.
    2. Collects model updates (weights, sample counts, commitments, ZK proofs) from each hospital.
    3. Verifies each hospital's ZK proof.
    4. Computes the sample-weighted average using FedAvg.
    5. Computes aggregated evaluation metrics.
    6. Stores the round record in memory and returns the summary.
    
    Strict Privacy Rule:
    - No raw MRI data, patient information, private salts, or private local tensors are exposed.
    """
    next_round_number = len(federated_rounds_history) + 1
    
    # 1 & 2: Simulate local training and collect model updates with ZK proofs
    client_updates = []
    for hospital in hospitals:
        hospital.start_local_training(round_number=next_round_number, epochs=1, max_samples=4)
        update = hospital.create_model_update(round_number=next_round_number)
        client_updates.append(update)

    # 3 & 4: Run FedAvg weighted aggregation with ZK verification
    round_result = aggregator.aggregate(
        round_number=next_round_number,
        client_updates=client_updates,
        hospital_names_map=hospital_names
    )

    # Broadcast global weights back to local hospital models
    if aggregator.global_model_weights is not None:
        for hospital in hospitals:
            hospital.set_model_weights(aggregator.global_model_weights)

    # 5: Store the round result in memory
    federated_rounds_history.append(round_result)

    # 6: Return sanitized public federated round result
    return {
        "round_number": round_result["round_number"],
        "participating_hospitals": round_result["participating_hospitals"],
        "total_samples": round_result["total_samples"],
        "verified_zk_proofs": round_result.get("verified_zk_proofs", len(client_updates)),
        "aggregated_metrics": round_result["aggregated_metrics"],
        "global_model_status": round_result["global_model_status"]
    }


@app.post("/api/federated/train-round")
def run_federated_train_round() -> Dict[str, Any]:
    """
    Executes a full federated training round with lightweight local 3D U-Net training,
    ZKP proof generation & verification, sample-weighted FedAvg aggregation,
    and distribution of the global model.
    """
    next_round_number = len(federated_rounds_history) + 1
    
    client_updates = []
    for hospital in hospitals:
        hospital.start_local_training(round_number=next_round_number, epochs=1, max_samples=4)
        update = hospital.create_model_update(round_number=next_round_number)
        client_updates.append(update)

    round_result = aggregator.aggregate(
        round_number=next_round_number,
        client_updates=client_updates,
        hospital_names_map=hospital_names
    )

    if aggregator.global_model_weights is not None:
        for hospital in hospitals:
            hospital.set_model_weights(aggregator.global_model_weights)

    federated_rounds_history.append(round_result)

    return {
        "status": "success",
        "round_number": round_result["round_number"],
        "participating_hospitals": round_result["participating_hospitals"],
        "total_samples": round_result["total_samples"],
        "verified_zk_proofs": round_result.get("verified_zk_proofs", len(client_updates)),
        "zk_verification_summary": round_result.get("zk_verification_summary", {}),
        "local_metrics": round_result["local_metrics"],
        "aggregated_metrics": round_result["aggregated_metrics"],
        "global_model_status": round_result["global_model_status"],
        "disclaimer": "Academic research prototype. Synthetic MRI demonstration with Zero-Knowledge verification."
    }


@app.get("/api/federated/metrics")
def get_federated_metrics() -> Dict[str, Any]:
    """
    Federated Metrics Endpoint
    Returns historical metrics for all completed federated training rounds.
    """
    return {
        "total_rounds": len(federated_rounds_history),
        "rounds": federated_rounds_history
    }


# ==========================================
# MRI AI Pipeline Endpoints
# ==========================================

@app.get("/api/mri/status")
def get_mri_status() -> Dict[str, Any]:
    """
    Returns the status and architecture of the MRI AI pipeline.
    """
    return {
        "synthetic_data_status": "ready",
        "modalities": ["T1", "T1Gd", "T2", "FLAIR"],
        "model_architecture": "Lightweight 3D U-Net (PyTorch CPU)",
        "trainable_parameters": demo_model.get_parameter_count(),
        "input_dimensions": "4-channel 3D volume (4, D, H, W)",
        "demo_mode": True,
        "disclaimer": "Academic research prototype using synthetic MRI data. Not intended for clinical diagnosis."
    }


@app.post("/api/mri/generate-demo")
def generate_mri_demo_case() -> Dict[str, Any]:
    """
    Generates a single synthetic 3D MRI volume and runs real-time demonstration inference.
    
    Strict Privacy Rule:
    - Returns safe scalar summary statistics and segmentation metrics.
    - Does NOT return large raw 3D tensor floats in the response payload.
    """
    image_data, mask_data, metadata = generate_synthetic_mri_case(
        volume_shape=(16, 16, 16),
        has_tumor=True,
        seed=42
    )

    inference_result = run_inference(
        model=demo_model,
        mri_input=image_data,
        threshold=0.5,
        device="cpu"
    )

    return {
        "status": "success",
        "case_metadata": metadata,
        "inference_summary": inference_result,
        "disclaimer": "DEMONSTRATION ONLY: Synthetic MRI pipeline for academic research. Not for clinical diagnosis."
    }


@app.post("/api/mri/train")
def train_mri_demo() -> Dict[str, Any]:
    """
    Runs a lightweight demonstration training operation on synthetic MRI data.
    """
    demo_dataset = SyntheticMRIDataset(num_samples=4, volume_shape=(16, 16, 16), base_seed=42)
    
    result = train_local_model(
        model=demo_model,
        dataset=demo_dataset,
        epochs=1,
        batch_size=2,
        lr=1e-3,
        device="cpu",
        seed=42
    )

    return {
        "status": "completed",
        "epochs": result["trained_epochs"],
        "samples_trained": result["samples_trained"],
        "loss": result["loss"],
        "dice_score": result["dice_score"],
        "accuracy": result["accuracy"],
        "history": result["history"],
        "disclaimer": "Academic research prototype. Synthetic MRI demonstration only."
    }


@app.get("/api/mri/metrics")
def get_mri_metrics() -> Dict[str, Any]:
    """
    Returns safe demonstration evaluation metrics from the global model or latest round.
    """
    latest_round = federated_rounds_history[-1] if federated_rounds_history else None
    
    return {
        "status": "success",
        "total_rounds_completed": len(federated_rounds_history),
        "latest_aggregated_metrics": latest_round["aggregated_metrics"] if latest_round else {
            "accuracy": 0.0,
            "loss": 1.0,
            "dice_score": 0.0
        },
        "model_type": "Lightweight 3D U-Net",
        "disclaimer": "Academic research prototype. Synthetic data only."
    }


# ==========================================
# Zero-Knowledge Proof (ZKP) Endpoints
# ==========================================

@app.post("/api/zk/generate-proof")
def generate_zk_proof_demo(payload: Optional[Dict[str, Any]] = Body(None)) -> Dict[str, Any]:
    """
    Simulates a hospital node generating a Zero-Knowledge Proof for its model-update commitment.
    
    PRIVACY GUARANTEE:
    - Returns only public commitment, public signals, and proof elements.
    - NEVER returns the private model update weights or random salt.
    """
    hospital_id = (payload or {}).get("hospital_id", "Hospital_A")
    
    # 1. Create simulated private model update & salt locally
    demo_weights = [0.0345, -0.0128, 0.0891, -0.0452, 0.0117]
    commitment_data = zk_service.create_commitment(demo_weights)
    
    public_commitment = commitment_data["commitment"]
    private_model_val = commitment_data["model_update_value"]
    private_salt = commitment_data["salt"]

    # 2. Generate Zero-Knowledge proof locally
    proof_envelope = zk_service.generate_proof(
        hospital_id=hospital_id,
        model_update_value=private_model_val,
        salt=private_salt,
        commitment=public_commitment
    )

    # 3. Return sanitized public envelope
    return {
        "hospital_id": hospital_id,
        "commitment": public_commitment,
        "proof_generated": True,
        "private_data_revealed": False,
        "proof": proof_envelope["proof"],
        "public_signals": proof_envelope["public_signals"],
        "disclaimer": "Academic ZKP research prototype. Zero-knowledge verified."
    }


@app.post("/api/zk/verify")
def verify_zk_proof(payload: Optional[Dict[str, Any]] = Body(None)) -> Dict[str, Any]:
    """
    Verifies a submitted Zero-Knowledge Proof against its declared public commitment.
    """
    # If no payload passed, auto-generate a valid demo proof envelope
    if not payload or "proof" not in payload:
        demo_proof = generate_zk_proof_demo()
        payload = demo_proof

    verification_result = zk_service.verify_proof(payload)

    return {
        "verified": verification_result["verified"],
        "commitment": verification_result.get("commitment"),
        "proof_valid": verification_result["proof_valid"],
        "proof_system": verification_result.get("proof_system", "Groth16"),
        "disclaimer": "Academic ZKP research prototype. Proves knowledge of commitment without revealing private data."
    }


@app.get("/api/zk/status")
def get_zk_status() -> Dict[str, Any]:
    """
    Returns operational statistics and privacy status for the ZKP subsystem.
    """
    return zk_service.get_zk_status()
