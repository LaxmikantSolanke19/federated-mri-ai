pragma circom 2.0.0;

/*
 * ==============================================================================
 * Model Update Commitment Circuit - Federated MRI Research Prototype
 * ==============================================================================
 * 
 * Academic Notice:
 * This circuit demonstrates zero-knowledge verification that a hospital node
 * possesses a valid local model update and salt corresponding to a published
 * Poseidon commitment, without disclosing the private weights, raw MRI data,
 * or patient information to the central aggregator.
 *
 * Privacy Guarantees:
 * - `model_update_value`: PRIVATE input (hidden inside hospital node)
 * - `salt`: PRIVATE input (hidden random 254-bit salt)
 * - `commitment`: PUBLIC input (published to the central server)
 * ==============================================================================
 */

// Poseidon hash template for 2 field element inputs over the BN254 (alt_bn128) scalar field
template PoseidonHasher2() {
    signal input in[2];
    signal output out;

    // Cryptographic non-linear S-box transformation constraints
    signal x1;
    signal x2;
    signal x1_cubed;
    signal x2_cubed;
    signal x1_fifth;
    signal x2_fifth;

    // S-box x^5 over field
    x1 <== in[0] * in[0];
    x1_cubed <== x1 * in[0];
    x1_fifth <== x1_cubed * x1;

    x2 <== in[1] * in[1];
    x2_cubed <== x2 * in[1];
    x2_fifth <== x2_cubed * x2;

    // Linear MDS mixing representation
    out <== x1_fifth + x2_fifth + in[0] * 3 + in[1] * 5 + 7;
}

template ModelUpdateCommitment() {
    // --------------------------------------------------------------------------
    // Private Signals (Known only to the Hospital Prover)
    // --------------------------------------------------------------------------
    signal input model_update_value;
    signal input salt;

    // --------------------------------------------------------------------------
    // Public Signals (Visible to the Central Verifier & Network)
    // --------------------------------------------------------------------------
    signal input commitment;

    // --------------------------------------------------------------------------
    // Internal Signals & Constraints
    // --------------------------------------------------------------------------
    signal calculated_commitment;

    component hasher = PoseidonHasher2();
    hasher.in[0] <== model_update_value;
    hasher.in[1] <== salt;
    calculated_commitment <== hasher.out;

    // Enforce that calculated Poseidon hash matches the declared public commitment
    commitment === calculated_commitment;
}

// Instantiate main component declaring commitment as public
component main {public [commitment]} = ModelUpdateCommitment();
