"""
Unit Tests for Federated Learning, HospitalNode & FedAvg Weighted Aggregation
"""

import pytest
import torch
from federated.hospital_node import HospitalNode
from federated.fedavg import FedAvgAggregator, run_fedavg


def test_hospital_node_lifecycle():
    node = HospitalNode(hospital_id="test_hosp", hospital_name="Test Hospital", local_sample_count=50)
    assert node.status == "unregistered"
    
    node.register()
    assert node.status == "registered"
    
    train_res = node.start_local_training(round_number=1, epochs=1, max_samples=2)
    assert train_res["training_status"] == "completed"
    assert "metrics" in train_res
    
    update = node.create_model_update(round_number=1)
    assert update["hospital_id"] == "test_hosp"
    assert update["sample_weight"] == 50
    assert "state_dict" in update


def test_fedavg_weighted_aggregation():
    # Setup 3 hospital nodes with weights 120, 100, 80
    h_a = HospitalNode("hosp_a", "Hospital A", 120)
    h_b = HospitalNode("hosp_b", "Hospital B", 100)
    h_c = HospitalNode("hosp_c", "Hospital C", 80)
    
    for h in (h_a, h_b, h_c):
        h.register()
        h.start_local_training(round_number=1, epochs=1, max_samples=2)
        
    updates = [h.create_model_update(round_number=1) for h in (h_a, h_b, h_c)]
    
    aggregator = FedAvgAggregator()
    names_map = {"hosp_a": "Hospital A", "hosp_b": "Hospital B", "hosp_c": "Hospital C"}
    round_summary = aggregator.aggregate(round_number=1, client_updates=updates, hospital_names_map=names_map)
    
    assert round_summary["round_number"] == 1
    assert round_summary["total_samples"] == 300
    assert len(round_summary["participating_hospitals"]) == 3
    assert "aggregated_metrics" in round_summary
    assert "dice_score" in round_summary["aggregated_metrics"]
    assert "accuracy" in round_summary["aggregated_metrics"]
    assert "loss" in round_summary["aggregated_metrics"]
