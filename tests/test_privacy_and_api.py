"""
Unit Tests for Privacy Boundaries and FastAPI Endpoints
"""

import pytest
from starlette.testclient import TestClient
from backend.main import app, hospitals
from federated.hospital_node import HospitalNode


@pytest.fixture
def client():
    return TestClient(app)


def test_hospital_node_privacy_boundary():
    """
    CRITICAL PRIVACY TEST:
    Verifies that the public status returned by HospitalNode NEVER includes
    raw MRI tensors, patient identifiers, MRI paths, or raw medical data.
    """
    node = HospitalNode("hosp_private", "Hospital Private", 100)
    node.register()
    node.start_local_training(round_number=1, epochs=1, max_samples=2)
    
    public_status = node.get_public_status()
    
    # Check forbidden keys are absent
    forbidden_keys = [
        "raw_data", "mri_tensor", "mri_images", "patient_id", "salt",
        "patient_name", "scans", "tensors", "file_paths", "images", "model_update_value"
    ]
    for key in forbidden_keys:
        assert key not in public_status, f"Privacy violation: '{key}' found in public status!"
        
    # Check that returned keys match the privacy-safe set
    allowed_keys = {"hospital_id", "hospital_name", "sample_count", "status", "training_status", "commitment", "zk_status", "metrics"}
    assert set(public_status.keys()) == allowed_keys


def test_api_health_and_root(client):
    res_root = client.get("/")
    assert res_root.status_code == 200
    assert res_root.json()["status"] == "online"
    
    res_health = client.get("/api/health")
    assert res_health.status_code == 200
    assert res_health.json()["status"] == "healthy"


def test_api_hospitals_and_network_status(client):
    res_hosp = client.get("/api/hospitals")
    assert res_hosp.status_code == 200
    hospitals_data = res_hosp.json()
    assert len(hospitals_data) == 3
    
    # Check privacy on API response
    for hosp in hospitals_data:
        assert "mri_tensor" not in hosp
        assert "patient_name" not in hosp
        assert "salt" not in hosp
        assert "sample_count" in hosp

    res_net = client.get("/api/network/status")
    assert res_net.status_code == 200
    net_data = res_net.json()
    assert net_data["total_hospitals"] == 3
    assert net_data["total_local_samples"] == 300


def test_api_mri_endpoints(client):
    # MRI Status
    res_status = client.get("/api/mri/status")
    assert res_status.status_code == 200
    assert res_status.json()["demo_mode"] is True
    assert "T1Gd" in res_status.json()["modalities"]

    # MRI Generate Demo Case
    res_gen = client.post("/api/mri/generate-demo")
    assert res_gen.status_code == 200
    gen_data = res_gen.json()
    assert gen_data["status"] == "success"
    assert "inference_summary" in gen_data
    assert "tumor_detected" in gen_data["inference_summary"]
    # Ensure no massive raw array floats in response
    assert "raw_image" not in gen_data

    # MRI Local Train Demo
    res_train = client.post("/api/mri/train")
    assert res_train.status_code == 200
    assert res_train.json()["status"] == "completed"
    assert "dice_score" in res_train.json()

    # MRI Metrics
    res_metrics = client.get("/api/mri/metrics")
    assert res_metrics.status_code == 200


def test_api_federated_rounds(client):
    res_round = client.post("/api/federated/round")
    assert res_round.status_code == 200
    round_data = res_round.json()
    assert round_data["round_number"] >= 1
    assert round_data["total_samples"] == 300
    assert "aggregated_metrics" in round_data

    res_train_round = client.post("/api/federated/train-round")
    assert res_train_round.status_code == 200
    train_round_data = res_train_round.json()
    assert train_round_data["status"] == "success"
    assert "local_metrics" in train_round_data
    assert "verified_zk_proofs" in train_round_data

    res_metrics = client.get("/api/federated/metrics")
    assert res_metrics.status_code == 200
    assert res_metrics.json()["total_rounds"] >= 2


def test_api_zk_endpoints(client):
    # 1. ZK Status
    res_status = client.get("/api/zk/status")
    assert res_status.status_code == 200
    status_data = res_status.json()
    assert "proof_system" in status_data
    assert "Poseidon" in status_data["hash_function"]

    # 2. Generate ZK Proof
    res_gen = client.post("/api/zk/generate-proof", json={"hospital_id": "Hospital A"})
    assert res_gen.status_code == 200
    gen_data = res_gen.json()
    assert gen_data["proof_generated"] is True
    assert gen_data["private_data_revealed"] is False
    assert "commitment" in gen_data
    assert "proof" in gen_data
    # Assert private fields are absent
    assert "model_update_value" not in gen_data
    assert "salt" not in gen_data

    # 3. Verify ZK Proof
    res_verify = client.post("/api/zk/verify", json=gen_data)
    assert res_verify.status_code == 200
    verify_data = res_verify.json()
    assert verify_data["verified"] is True
    assert verify_data["proof_valid"] is True
