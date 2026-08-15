"""
Zero-Knowledge Proof (ZKP) Demonstration Script

Demonstrates privacy-preserving verification of a hospital's model-update commitment
using Poseidon hashing and a Groth16 Zero-Knowledge Proof.

PRIVACY RULE:
Private model parameters and random salts NEVER leave the hospital.
The central server receives ONLY the public commitment and the ZK proof.
"""

import sys
import os

# Add workspace root to sys.path so modules can be imported when running standalone
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../..")))

from zk.zk_service import ZKService


def run_zkp_demonstration():
    zk = ZKService()
    hospital_id = "Hospital_A"

    print("=================================================================")
    print("      FEDERATED MRI - ZERO-KNOWLEDGE PROOF DEMONSTRATION         ")
    print("=================================================================\n")

    # -------------------------------------------------------------------------
    # Step 1: Hospital Node creates private model update & random salt (LOCAL)
    # -------------------------------------------------------------------------
    print(f"[1. Hospital Node ({hospital_id}) - Local Operations]")
    
    # Private weights / local update representation (stays strictly inside hospital)
    simulated_private_weights = [0.0345, -0.0128, 0.0891, -0.0452, 0.0117]
    commitment_data = zk.create_commitment(simulated_private_weights)
    
    public_commitment = commitment_data["commitment"]
    private_model_val = commitment_data["model_update_value"]
    private_salt = commitment_data["salt"]

    # Security check: Never display raw private data
    print("   -> Local 3D U-Net weights computed on private MRI data.")
    print("   -> PRIVATE VALUE: [hidden]")
    print("   -> PRIVATE SALT:  [hidden]")
    print(f"   -> POSEIDON COMMITMENT: {public_commitment}")

    # -------------------------------------------------------------------------
    # Step 2: Hospital generates Zero-Knowledge Proof (LOCAL)
    # -------------------------------------------------------------------------
    print("\n[2. Zero-Knowledge Proof Generation (LOCAL)]")
    proof_envelope = zk.generate_proof(
        hospital_id=hospital_id,
        model_update_value=private_model_val,
        salt=private_salt,
        commitment=public_commitment
    )
    print("   -> Generating Groth16 / SnarkJS proof for Poseidon circuit...")
    print(f"   -> PROOF GENERATED: {str(proof_envelope['proof_generated']).lower()}")
    print(f"   -> PRIVATE VALUE REVEALED TO SERVER: {str(proof_envelope['private_data_revealed']).lower()}")

    # -------------------------------------------------------------------------
    # Step 3: Central Server receives Public Payload & Verifies Proof
    # -------------------------------------------------------------------------
    print("\n[3. Central Server - Zero-Knowledge Verification]")
    print("   -> Server receives ONLY public commitment and proof payload.")
    
    verification_result = zk.verify_proof(proof_envelope)
    
    print(f"   -> Verifying Groth16 proof against public commitment: {public_commitment[:18]}...")
    print(f"   -> PROOF VERIFIED: {str(verification_result['verified']).lower()}")
    print(f"   -> VERIFICATION STATUS: {'SUCCESS - Commitment Verified' if verification_result['verified'] else 'FAILED'}")

    # -------------------------------------------------------------------------
    # Summary Output
    # -------------------------------------------------------------------------
    print("\n=================================================================")
    print("                      DEMONSTRATION SUMMARY                      ")
    print("=================================================================")
    print("PRIVATE VALUE: [hidden]")
    print(f"COMMITMENT: {public_commitment}")
    print(f"PROOF GENERATED: {str(proof_envelope['proof_generated']).lower()}")
    print(f"PROOF VERIFIED: {str(verification_result['verified']).lower()}")
    print(f"PRIVATE VALUE REVEALED TO SERVER: {str(proof_envelope['private_data_revealed']).lower()}")
    print("=================================================================\n")


if __name__ == "__main__":
    run_zkp_demonstration()
