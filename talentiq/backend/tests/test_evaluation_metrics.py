import pytest

from evaluation.metrics import (
    evaluate_rankings,
    ndcg_at_k,
    precision_at_k,
    recall_at_k,
)


def test_precision_at_k_uses_returned_items():
    assert precision_at_k(["a", "x", "b"], {"a", "b"}, 2) == 0.5


def test_recall_at_k_uses_all_relevant_labels():
    assert recall_at_k(["a", "x", "b"], {"a", "b", "c"}, 2) == pytest.approx(1 / 3)


def test_ndcg_rewards_better_ordering():
    labels = {"best": 2, "okay": 1, "bad": 0}
    good = ndcg_at_k(["best", "okay", "bad"], labels, 3)
    poor = ndcg_at_k(["bad", "okay", "best"], labels, 3)
    assert good == pytest.approx(1.0)
    assert poor < good


def test_empty_relevance_returns_zero():
    assert recall_at_k(["a"], set(), 5) == 0.0
    assert ndcg_at_k(["a"], {}, 5) == 0.0


def test_evaluate_rankings_returns_each_ranker():
    result = evaluate_rankings(
        {"tfidf": ["a", "b"], "hybrid": ["b", "a"]},
        {"a": 2, "b": 1},
        (1,),
    )
    assert set(result) == {"tfidf", "hybrid"}
    assert result["tfidf"]["ndcg_at_1"] == 1.0
