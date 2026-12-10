# Matching evaluation methodology

## Purpose
Compare the TF-IDF baseline, embedding ranker and hybrid ranker using the same human-labelled query set. The evaluation script computes ranking metrics only; it does not create relevance labels or pretend that demo listings are ground truth.

## Labels
For every resume/query and candidate job, assign a relevance grade:
- 0 — not relevant
- 1 — somewhat relevant
- 2 — highly relevant

Labels should be reviewed by a human using a documented rubric. Remove personal identifiers from evaluation material where practical. Keep the labelled dataset versioned and record who labelled it and when outside the public repository if it contains personal information.

## Input format
Create a private or sanitized JSON file following this shape:

```json
{
  "queries": [
    {
      "id": "query-001",
      "relevance": {
        "job-a": 2,
        "job-b": 1,
        "job-c": 0
      },
      "rankings": {
        "tfidf": ["job-b", "job-a", "job-c"],
        "embedding": ["job-a", "job-c", "job-b"],
        "hybrid": ["job-a", "job-b", "job-c"]
      }
    }
  ]
}
```

Each ranking is an ordered list of job IDs from most to least relevant. Every compared method must use the same query set and candidate pool.

## Run

From `talentiq/backend`:

```bash
python -m evaluation.run_evaluation --input path/to/labelled-evaluation.json --output-dir evaluation-output --k 5 10
```

The command writes:
- `evaluation-results.json`: macro-average summary and per-query metrics.
- `evaluation-results.csv`: one row per query and ranking method.

## Metrics
- Precision@K: fraction of the first K returned results that are relevant.
- Recall@K: fraction of all labelled relevant results retrieved in the first K.
- NDCG@K: graded ranking quality with higher relevance grades receiving more gain and earlier results receiving more weight.

The current implementation reports macro averages across queries. Report the dataset size, label rubric, K values, model versions, embedding model, matching weights and date alongside results. Do not compare scores from different datasets as if they were a controlled experiment.

## Current status
The metric functions, CLI and unit tests are implemented. No evaluation result is published yet because a human-labelled dataset and actual TF-IDF/embedding/hybrid ranked outputs have not been supplied. Do not put fabricated values in the project report.
