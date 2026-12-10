"""Ranking metrics for evaluating job/candidate retrieval against human labels.

Relevance judgments must come from a labelled dataset. This module deliberately
does not generate synthetic scores or claim that example data is ground truth.
"""
from __future__ import annotations

import math
from collections.abc import Iterable, Mapping, Sequence


def precision_at_k(ranked_ids: Sequence[str], relevant_ids: Iterable[str], k: int) -> float:
    if k <= 0:
        raise ValueError("k must be greater than zero")
    relevant = set(relevant_ids)
    if not ranked_ids:
        return 0.0
    top_k = ranked_ids[:k]
    return sum(item in relevant for item in top_k) / min(k, len(top_k))


def recall_at_k(ranked_ids: Sequence[str], relevant_ids: Iterable[str], k: int) -> float:
    if k <= 0:
        raise ValueError("k must be greater than zero")
    relevant = set(relevant_ids)
    if not relevant:
        return 0.0
    return sum(item in relevant for item in ranked_ids[:k]) / len(relevant)


def ndcg_at_k(ranked_ids: Sequence[str], relevance: Mapping[str, float], k: int) -> float:
    if k <= 0:
        raise ValueError("k must be greater than zero")
    def dcg(values: Sequence[float]) -> float:
        return sum((2 ** max(0.0, value) - 1) / math.log2(index + 2)
                   for index, value in enumerate(values))
    actual = [float(relevance.get(item, 0.0)) for item in ranked_ids[:k]]
    ideal = sorted((max(0.0, float(v)) for v in relevance.values()), reverse=True)[:k]
    denominator = dcg(ideal)
    return dcg(actual) / denominator if denominator else 0.0


def evaluate_rankings(rankings: Mapping[str, Sequence[str]],
                      relevance: Mapping[str, float],
                      k_values: Sequence[int] = (5, 10)) -> dict:
    """Evaluate multiple named rankers against one query's graded labels."""
    relevant = {item for item, grade in relevance.items() if float(grade) > 0}
    output = {}
    for method, ranked_ids in rankings.items():
        output[method] = {}
        for k in k_values:
            output[method][f"precision_at_{k}"] = round(
                precision_at_k(ranked_ids, relevant, k), 6)
            output[method][f"recall_at_{k}"] = round(
                recall_at_k(ranked_ids, relevant, k), 6)
            output[method][f"ndcg_at_{k}"] = round(
                ndcg_at_k(ranked_ids, relevance, k), 6)
    return output
