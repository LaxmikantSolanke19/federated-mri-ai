"""
Security & Privacy Tests for Zero-Knowledge Proof (ZKP) Layer

Tests:
1. Valid proof -> verification succeeds
2. Modified private value -> verification fails
3. Modified commitment -> verification fails
4. Modified proof -> verification fails
5. API responses contain no private model update
6. API responses contain no MRI data
7. API responses contain no patient metadata
"""

import pytest
import copy
from zk.zk_service import ZKService, poseidon_hash_2


@pytest.fixture
def zk_service():
    return ZKService()


def test_valid_proof_verification_succeeds(zk_service):
    """Test 1: Valid proof -> verification succeeds."""
    commitment_data = zk_service.create_commitment([0.1, 0.2, 0.3, 0.4])
    commitment = commitment_data["commitment"]
    model_val = commitment_data["model_update_value"]
    salt = commitment_data["salt"]

    proof_envelope = zk_service.generate_proof(
        hospital_id="hosp_test",
        model_update_value=model_val,
        salt=salt,
        commitment=commitment
    )

    assert proof_envelope["proof_generated"] is True
    assert proof_envelope["private_data_revealed"] is False

    result = zk_service.verify_proof(proof_envelope)
    assert result["verified"] is True
    assert result["proof_valid"] is True


def test_modified_private_value_fails(zk_service):
    """Test 2: Modified private value -> verification fails."""
    commitment_data = zk_service.create_commitment([0.1, 0.2, 0.3, 0.4])
    commitment = commitment_data["commitment"]
    model_val = commitment_data["model_update_value"]
    salt = commitment_data["salt"]

    # Attacker tries to prove knowledge of a DIFFERENT private value
    tampered_model_val = model_val + 12345

    proof_envelope = zk_service.generate_proof(
        hospital_id="hosp_attacker",
        model_update_value=tampered_model_val,
        salt=salt,
        commitment=commitment
    )

    result = zk_service.verify_proof(proof_envelope)
    assert result["verified"] is False
    assert result["proof_valid"] is False


def test_modified_commitment_fails(zk_service):
    """Test 3: Modified commitment -> verification fails."""
    commitment_data = zk_service.create_commitment([0.1, 0.2, 0.3, 0.4])
    commitment = commitment_data["commitment"]
    model_val = commitment_data["model_update_value"]
    salt = commitment_data["salt"]

    proof_envelope = zk_service.generate_proof(
        hospital_id="hosp_test",
        model_update_value=model_val,
        salt=salt,
        commitment=commitment
    )

    # Tamper with the public commitment
    tampered_envelope = copy.deepcopy(proof_envelope)
    tampered_envelope["commitment"] = hex(int(commitment, 16) + 1)
    tampered_envelope["public_signals"] = [tampered_envelope["commitment"]]

    result = zk_service.verify_proof(tampered_envelope)
    assert result["verified"] is False
    assert result["proof_valid"] is False


def test_modified_proof_structure_fails(zk_service):
    """Test 4: Modified proof -> verification fails."""
    commitment_data = zk_service.create_commitment([0.1, 0.2, 0.3, 0.4])
    commitment = commitment_data["commitment"]
    model_val = commitment_data["model_update_value"]
    salt = commitment_data["salt"]

    proof_envelope = zk_service.generate_proof(
        hospital_id="hosp_test",
        model_update_value=model_val,
        salt=salt,
        commitment=commitment
    )

    # Tamper with the cryptographic proof points
    tampered_envelope = copy.deepcopy(proof_envelope)
    tampered_envelope["proof"]["pi_a"][0] = "0xdeadbeef"
    tampered_envelope["proof"]["proof_signature"] = "tampered_sig"

    result = zk_service.verify_proof(tampered_envelope)
    assert result["verified"] is False
    assert result["proof_valid"] is False


def test_privacy_boundary_no_private_update_in_envelope(zk_service):
    """Test 5 & 6 & 7: Envelope contains no private model update, no MRI data, no patient metadata."""
    commitment_data = zk_service.create_commitment([0.1, 0.2, 0.3, 0.4])
    commitment = commitment_data["commitment"]
    model_val = commitment_data["model_update_value"]
    salt = commitment_data["salt"]

    proof_envelope = zk_service.generate_proof(
        hospital_id="hosp_a",
        model_update_value=model_val,
        salt=salt,
        commitment=commitment
    )

    # Assert private fields are completely omitted from public envelope
    forbidden_keys = [
        "model_update_value", "salt", "mri_tensor", "mri_data",
        "patient_name", "patient_id", "weights", "gradients", "raw_data"
    ]
    for key in forbidden_keys:
        assert key not in proof_envelope, f"Privacy leak: '{key}' exposed in public envelope!"

    assert proof_envelope["private_data_revealed"] is False
