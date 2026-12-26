# Reading the evaluation

Run `python reproduce.py` from the repository root. See [setup](../SETUP.md) for dependencies and fresh inference.

## Two runs, two kinds of evidence

| Evidence | What you can verify |
| --- | --- |
| [ZeroGPU log](../ui/live.txt) | Recount recorded outcomes and page timings. Raw answer strings were not retained. |
| [Kaggle archives](archives/) | Rescore the original generations against reference values. |
| [Release checksums](FROZEN.sha256) | Check frozen inference, policy, benchmark and manifest files before scoring. |

These runs overlap. Keep their totals separate. The original holdout has 16 pages of 16 adapted lookups each. The direct model made 36 errors in the ZeroGPU run and 39 in the Kaggle run. Both structured runs made six errors there. Runtime, precision format and inference settings differ.

In each log line the columns are page ID, direct seconds, structured seconds, browser seconds, direct outcomes and Pramaan outcomes. Each outcome string contains 16 ordered letters. C means correct, E means wrong release, R means review and A means abstain. Page prefixes h and d identify original holdout and development. The ZeroGPU run completed 16 holdout and 10 development pages before quota ran out.

| Metric | Calculation |
| --- | --- |
| Accuracy | Correct / all lookups |
| Precision | Correct / released |
| Coverage | Released / all lookups |
| Review rate | Reviews / all lookups |
| Silent errors | Incorrect released answers |
| P95 | 95th percentile across pages, with linear interpolation |

Text comparison normalizes Unicode and whitespace. The live scorer uses JavaScript lowercase and the archived scorer uses Python casefold. Formatting and accent differences can count as errors.

## Archive inventory

| File | Purpose |
| --- | --- |
| [Final10.zip](archives/Final10.zip) | Prior holdout, synthetic stress cases and purchase example |
| [Development10.zip](archives/Development10.zip) | Recorded development responses for 512 lookups |
| [Final86.zip](archives/Final86.zip) | Original development definitions and direct replay fixture |
| [Stage92.zip](archives/Stage92.zip) | Structured responses needed by the API regression test |

## Inspect the Kaggle results

[Metrics](results/metrics10.csv) · [Error audit](results/error_audit.csv) · [Paired transitions](results/transitions.csv) · [Threshold sweep](results/sweep.csv) · [Analysis and limitations](../docs/RESULTS.md)

The synthetic test reuses two ledgers under ten conditions. Its 320 lookups are correlated. Stricter agreement produced zero silent errors there while withholding 58 answers. That result did not generalize to the prior holdout.
