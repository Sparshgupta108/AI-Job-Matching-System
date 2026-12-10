"""Run ranking evaluation on a human-labelled JSON dataset.

Input schema:
{
  "queries": [{
    "id": "q1",
    "relevance": {"job-1": 2, "job-2": 1, "job-3": 0},
    "rankings": {
      "tfidf": ["job-2", "job-1", "job-3"],
      "embedding": ["job-1", "job-3", "job-2"],
      "hybrid": ["job-1", "job-2", "job-3"]
    }
  }]
}

Relevance grades: 0 = not relevant, 1 = somewhat relevant, 2 = highly relevant.
The script computes metrics; it never fabricates labels or rankings.
"""
from __future__ import annotations

import argparse
import csv
import json
from pathlib import Path

try:
    from .metrics import evaluate_rankings
except ImportError:  # direct script execution from backend directory
    from metrics import evaluate_rankings


def run(input_path: Path, output_dir: Path, k_values: tuple[int, ...]) -> dict:
    payload = json.loads(input_path.read_text(encoding="utf-8"))
    queries = payload.get("queries")
    if not isinstance(queries, list) or not queries:
        raise ValueError("Dataset must contain a non-empty 'queries' array")
    rows = []
    for query in queries:
        if not isinstance(query.get("relevance"), dict) or not isinstance(query.get("rankings"), dict):
            raise ValueError(f"Query {query.get('id', '<unknown>')} needs relevance and rankings objects")
        metrics = evaluate_rankings(query["rankings"], query["relevance"], k_values)
        for method, values in metrics.items():
            rows.append({"query_id": query.get("id", ""), "method": method, **values})
    metric_keys = [key for key in rows[0] if key not in ("query_id", "method")]
    summary = {}
    for method in sorted({row["method"] for row in rows}):
        method_rows = [row for row in rows if row["method"] == method]
        summary[method] = {
            key: round(sum(float(row[key]) for row in method_rows) / len(method_rows), 6)
            for key in metric_keys
        }
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "evaluation-results.json").write_text(
        json.dumps({"query_count": len(queries), "summary": summary, "per_query": rows},
                   indent=2), encoding="utf-8")
    with (output_dir / "evaluation-results.csv").open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]))
        writer.writeheader()
        writer.writerows(rows)
    return {"query_count": len(queries), "summary": summary,
            "json": str(output_dir / "evaluation-results.json"),
            "csv": str(output_dir / "evaluation-results.csv")}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--input", required=True, type=Path, help="Human-labelled evaluation JSON")
    parser.add_argument("--output-dir", default=Path("evaluation-output"), type=Path)
    parser.add_argument("--k", nargs="+", type=int, default=[5, 10])
    args = parser.parse_args()
    if any(k <= 0 for k in args.k):
        parser.error("--k values must be positive")
    print(json.dumps(run(args.input, args.output_dir, tuple(args.k)), indent=2))


if __name__ == "__main__":
    main()
