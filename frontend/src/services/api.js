/**
 * Centralized API Client for Federated MRI AI Network Backend
 */

const API_BASE_URL = 'http://127.0.0.1:8000';

async function request(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const defaultHeaders = {
    'Content-Type': 'application/json',
  };

  try {
    const res = await fetch(url, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `HTTP Error ${res.status}: ${res.statusText}`);
    }

    return await res.json();
  } catch (err) {
    console.warn(`[API] Failed request to ${endpoint}:`, err.message);
    throw err;
  }
}

export const api = {
  // Core & Health
  getRoot: () => request('/'),
  getHealth: () => request('/api/health'),

  // Hospital Network & Network Status
  getHospitals: () => request('/api/hospitals'),
  getNetworkStatus: () => request('/api/network/status'),

  // MRI AI Pipeline
  getMRIStatus: () => request('/api/mri/status'),
  generateDemoMRI: () => request('/api/mri/generate-demo', { method: 'POST' }),
  trainDemoMRI: () => request('/api/mri/train', { method: 'POST' }),
  getMRIMetrics: () => request('/api/mri/metrics'),

  // Federated Learning
  runFederatedRound: () => request('/api/federated/round', { method: 'POST' }),
  runFederatedTrainRound: () => request('/api/federated/train-round', { method: 'POST' }),
  getFederatedMetrics: () => request('/api/federated/metrics'),

  // Zero-Knowledge Proofs
  generateZKProof: (hospitalId = 'Hospital A') =>
    request('/api/zk/generate-proof', {
      method: 'POST',
      body: JSON.stringify({ hospital_id: hospitalId }),
    }),
  verifyZKProof: (proofPayload) =>
    request('/api/zk/verify', {
      method: 'POST',
      body: proofPayload ? JSON.stringify(proofPayload) : undefined,
    }),
  getZKStatus: () => request('/api/zk/status'),
};
