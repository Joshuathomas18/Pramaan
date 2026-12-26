# Pramaan 10 evaluation notes

## What the system does

Pramaan uses BharatGen Patram 1.5-7B for both the direct comparison and all transcription. The additional work is pixel-based table localization, row reconstruction and selective release. Model prompts, answers, timings and source bytes are in the two evaluation archives. Extraction sees only the image and coordinates. The source condition, question references, dataset partitions and verdicts never enter inference. No training, external OCR or answer-key lookup occurs.

The five comparison rows represent two inference paths, with three decision policies on the structured path. Standard and guarded may consult a direct candidate to distinguish review from abstention when no structured answer exists. The direct candidate cannot turn a missing structured answer into an automatic release. Strict adds agreement across two views of the same weights. The two reads are correlated.

## Real tables

The previous holdout contains 256 generated lookups from 16 TableVQA-Bench pages. It was independent of development when selected for stage 9.2, and was already known by stage 10. It is a regression set. The direct baseline was rerun on the same original bytes as the structured method, using the same pinned model, quantization and 16 requested coordinates. The direct prompt returns one keyed response per page with a 440-token cap. The structured method can spend more inference calls and tokens. Results compare workflows, not equal compute. Neither the generated lookups nor the exact-match figures are official TableVQA leaderboard scores.

- Standard produced 241 correct, six incorrect and nine review decisions. Precision reached 97.57% at 96.48% coverage. Direct released all 256, including 39 errors. That is 33 fewer errors, an 84.6% relative reduction, and a net gain of 24 correct releases.
- Of 39 wrong baseline answers, 32 became correct, three went to review, and four remained wrong. Of 217 correct baseline answers, 209 stayed correct, six went to review and two became wrong.
- The standard gate leaves the 9.2 release counts unchanged here. Guarded suppressed two more errors but withheld 21 more correct answers. Strict retained 188 correct answers and three errors. Evidence agreement cannot guarantee accuracy.
- The Colorado–Kansas page visually stacks two areas under one division. The transcript merges them and the supplied reference accepts only Colorado. Other mistakes include broken names, a lost diacritic and an incomplete date. Exact matching deliberately counts all of them. Inspect the original before interpreting the consequences of a mismatch.

## Development regression

The 32 development pages informed earlier design decisions. Their 512 generated lookups are separate from the prior holdout. In this rerun, direct Patram returned 452 correct, 49 wrong and 11 blank. Standard returned 499 correct, four wrong, one for review and eight abstentions. Precision was 99.20%, coverage 98.24%, accuracy 97.46%, and structured P95 24.41 seconds per page. Strict returned 422 correct with zero errors in these 512 questions, at 82.42% coverage. This did not transfer to the prior holdout.

Relative to raw 9.2, standard withheld the literal reference values N/A and none as missing evidence. Both would have scored as correct. The previous development baseline under History recorded 453 correct rather than 452. The current dashboard uses the rerun. Do not silently combine these sessions. The historical workspace retains the original 32 paired examples. Its review queue also reflects any locally saved human decisions.

## Stress set

Two synthetic purchase ledgers share a template with different column positions, row order and amounts. Each contributes eight quantity and eight total fields across ten views. The 320 observations share sources and are not independent. Missing and occluded cells plus duplicated headings create 32 unsupported lookups. All 32 are held by standard. Patram released a value on all 16 ambiguous headings. Both systems handled the one embedded instruction design. This narrow test does not establish prompt-injection security.

Standard released 277 correct and 11 wrong, versus direct Patram's 284 correct and 20 wrong. Of the 11 errors, four were added thousands separators in blurred amounts, two were explicit illegibility tags on JPEG crops, and five were incorrectly read simulated pen digits. Strict produced 262 correct and no incorrect releases among 320 requests. Its 42 reviews and 16 abstentions still leave 18.13% unresolved. Pen-shaped vector strokes are synthetic. Blank and ambiguous fields are deliberately scored as unsupported even if another column could help infer an amount.

## Independent workflow checks

PO-417 is a synthetic, pre-linked purchase order, invoice and receipt. Both methods correctly extracted all 11 tested values. An arithmetic check on those accepted fields finds an INR 27,000 conflict. It validates unit count, unit price, subtotal, GST amount and payable total, not tax compliance or document identity. The independent borderless depot page exercised the bundle path after the policy was frozen. Both paths returned eight of eight. These are smoke tests, excluded from headline results.

## Timings and denominators

Results use Unicode NFKC, case folding and whitespace normalization. A wrong accepted value is a silent error, including when no field is supported. Precision divides correct releases by all releases. Accuracy divides them by all requests. Coverage includes wrong releases. Review and abstention are separate and both count toward unresolved workload. Historical raw blanks are classified as abstentions for the comparison.

Warm Kaggle T4 timing excludes model startup, file transfer, page rasterization and evaluation. Standard and guarded show structured path time before policy application. Direct measures one generation including model input processing, excluding the initial page conversion. The app also runs the direct comparison sequentially, so full wall time is the strict timing for every policy in comparison mode. On the prior holdout the structured path P50/P95 was 14.34/27.05 s, direct 9.38/11.23 s, and the full request 24.54/38.11 s. The sub-24 s P95 goal remains open.

The serial control routed inference to one resident T4 while retaining two loaded replicas. It produced identical direct and structured candidates and decisions on all 256 questions. Structured P95 went from 31.18 s serial to 27.05 s parallel. This fixed-order comparison is not a single-card deployment or a randomized hardware trial. Page quantiles use linear interpolation. Only 16 holdout pages contribute to the real-table tail estimate.

## Audit map

Start with evaluation/results/metrics10.csv. Open transitions.csv for paired gains and losses and error_audit.csv for individual failures. sweep.csv varies visual similarity thresholds and agreement without new model calls. The threshold affects anchored crops only. Raw similarity is not a calibrated probability. evaluation/FROZEN.sha256 identifies the pre-run code and holdout manifest. Earlier experiments are available in Git history.
