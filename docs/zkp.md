# Zero-Knowledge Proof (ZKP) Layer Architecture

> **Academic Prototype Notice:**  
> "This ZKP layer demonstrates privacy-preserving verification of knowledge of a committed demo value. It does not prove that a neural network is clinically correct, nor does it constitute a complete proof of correct neural-network training."

---

## 1. What is a Zero-Knowledge Proof?

A **Zero-Knowledge Proof (ZKP)** is a cryptographic technique where one party (the **Prover**, i.e., a Hospital Node) can prove to another party (the **Verifier**, i.e., the Central Server) that a specific statement is true, without revealing any secret or private information beyond the validity of the statement itself.

In this project:
- **Statement proved:** *"I (the hospital) possess a valid local model update and random salt that produce the published Poseidon commitment."*
- **What is revealed:** ONLY the commitment string and the mathematical proof.
- **What remains secret:** The model parameters, the salt, all MRI image tensors, and patient data.

---

## 2. Why ZKP is Used in Federated MRI

In standard Federated Learning, a central aggregator must trust that client model updates come from authorized local training rather than arbitrary injections or replay attacks. 

By integrating Zero-Knowledge Proofs:
1. **Commitment Binding:** Each hospital cryptographically commits to its local training update before submitting.
2. **Privacy Enforcement:** Private parameters, random salts, and MRI tensors never leave the hospital's local execution environment.
3. **Verifiable Aggregation:** The central server verifies the cryptographic proof before accepting the update into the Federated Averaging (FedAvg) process.

---

## 3. What the Hospital Keeps Private vs. What the Server Receives

| Data Element | Location | Exposed to Central Server? |
| :--- | :--- | :--- |
| **Raw MRI Scans (T1, T1Gd, T2, FLAIR)** | Hospital local storage | ❌ **NEVER** |
| **Patient Identifiers & Metadata** | Hospital local storage | ❌ **NEVER** |
| **Private Random Salt** | Hospital local memory | ❌ **NEVER** |
| **Local Model Weights & Tensors** | Hospital local model | ❌ **NEVER** (Only aggregated deltas) |
| **Poseidon Commitment (Hash)** | Public envelope | ✅ **YES** (Public scalar) |
| **Groth16 Zero-Knowledge Proof** | Public envelope | ✅ **YES** (Elliptic curve points) |
| **Aggregated Metrics (Accuracy, Dice)** | Public envelope | ✅ **YES** (Summary numbers) |

---

## 4. Difference Between a Commitment and a Proof

- **Commitment (Poseidon Hash):**  
  A one-way cryptographic fingerprint:
  $$\text{Commitment} = \text{Poseidon}(\text{model\_update\_value}, \text{salt})$$
  It locks the value so it cannot be changed later (binding), but hides the value from observers (hiding).
  
- **Zero-Knowledge Proof (Groth16):**  
  A mathematical certificate that proves the prover knows the exact inputs $(\text{model\_update\_value}, \text{salt})$ that hash to that commitment, without exposing either input.

---

## 5. Circom Circuit (`zk/circuits/model_update_commitment.circom`)

```circom
template ModelUpdateCommitment() {
    // Private Inputs (Hidden inside Hospital Node)
    signal input model_update_value;
    signal input salt;

    // Public Input (Seen by Server)
    signal input commitment;

    // Internal Constraint: Poseidon(model_update_value, salt) === commitment
    component hasher = PoseidonHasher2();
    hasher.in[0] <== model_update_value;
    hasher.in[1] <== salt;
    
    commitment === hasher.out;
}
```

---

## 6. What the Proof Demonstrates vs. Does NOT Demonstrate

### ✅ What the Proof Demonstrates:
- Proves the hospital knows the private pre-image corresponding to the published commitment.
- Proves no third party tampered with the commitment or proof in transit.
- Proves zero private data was disclosed to the central server during verification.

### ❌ What the Proof Does NOT Demonstrate:
- It does **not** prove clinical correctness of the AI model.
- It does **not** prove medical accuracy on patient diagnostic tasks.
- It is a demonstration cryptographic construction for privacy-preserving federated networks.

---

## 7. How to Run the Demonstration

Run the standalone ZKP demonstration script:
```powershell
python zk/scripts/demo_zkp.py
```
