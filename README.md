# Pramaan

**Verify a table value before it reaches a report or payment approval.** Pramaan uses BharatGen’s Patram 1.5-7B to read a document, locate the requested row and column, and decide whether to release an answer or ask for review.

[**Try the workspace**](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/) · [Watch the 2:15 demo](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/demo) · [Read the two-page report](docs/Pramaan12_submission.pdf) · [Set up locally](SETUP.md)

## One digit changes the answer

What was the S&P 500 Health Care Index in 2009? A direct read returned **82.40**. Reading the row in context recovered **92.40**. The source cell is highlighted by hand in this example so you can check the result.

[![Financial table with the 2009 Health Care cell highlighted alongside the direct and structured answers](docs/images/verification.jpg)](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/)

## How often did verification help?

On 416 adapted lookups across 26 previously tested [TableVQA-Bench](https://huggingface.co/datasets/terryoo/TableVQA-Bench) pages, **silent errors fell from 58 to 7**. A silent error is a wrong answer released without review. Both paths used the same model weights.

| Recorded ZeroGPU run | Direct Patram | Pramaan |
| :--- | ---: | ---: |
| Silent errors ↓ | 58 | **7** |
| Correct answers ↑ | 357 | **400** |
| Accuracy | 85.82% | **96.15%** |
| Precision among released answers | 86.02% | **98.28%** |
| Coverage | 99.76% | 97.84% |
| Withheld | 1 abstention | 9 reviews |
| P95 inference per 16 lookups | 4.28 s | 13.20 s |

Pramaan corrected 50 direct errors, held three for review and repeated five. It also introduced two errors. The full comparison took 20.51 seconds at P95 on successful page requests, including upload and queue time. Startup and failures are excluded.

**Check the split.** The combined result includes 160 development questions. On the original 256-question holdout, errors fell from 36 to 6 at 96.48% coverage. These pages were reused for regression testing. The scores describe our own lookups, not an official leaderboard evaluation.

[Inspect the outcome log](ui/live.txt) · [Understand the scoring](evaluation/README.md) · [Read the separate Kaggle analysis](docs/RESULTS.md)

## How an answer gets released

```mermaid
flowchart TD
    A["Page image and requested labels"] --> B["Patram 1.5-7B"]
    B --> C["Direct answer"]
    B --> D["Row transcript or cell crop"]
    D --> E["Check the row, column and value"]
    C --> F{"Release policy"}
    E --> F
    F --> G["Release with evidence"]
    F --> H["Request review"]
    F --> I["Abstain when unsupported"]
```

The standard policy can accept a unique row match without agreement from the direct read. A direct answer alone cannot authorize release. The [policy](backend/policy.py) also checks for ambiguous evidence, malformed numbers and instruction-like text. Human edits stay separate from model scores.

## Try the three-way invoice check

All eleven fields were read correctly. The order and receipt support 500 brackets at ₹250 each, plus ₹22,500 in tax. The invoice claims ₹1,74,500. Pramaan flags the **₹27,000 difference** before approval. This example uses three pre-linked synthetic documents.

<details>
<summary>View the purchase order, invoice and goods receipt</summary>

![The invoice check shows the three documents and holds the invoice for a ₹27,000 difference](docs/images/invoice.jpg)

</details>

## Run it

With dependencies installed, run `python reproduce.py` to rescore the archived Kaggle generations and recount the recorded ZeroGPU outcomes on CPU. The live run retained outcome labels only. Fresh uploads use a shared GPU and may queue.

[Setup and testing](SETUP.md) · [Judge walkthrough](docs/DEMO.md) · [Upload a table](https://joshzuzuzzu-pramaan-patram.hf.space/)

## Repository map

| Directory | What lives here |
| --- | --- |
| [backend/](backend/) | Frozen inference engine, release policy and result export |
| [ui/](ui/) | Browser workspace, document images and recorded examples |
| [evaluation/](evaluation/) | Scoring code, original archives, checksums and result tables |
| [space/](space/) | Standalone single-GPU Hugging Face deployment |
| [notebooks/](notebooks/) | Kaggle template and browser notebook builder |
| [samples/](samples/) | Synthetic logistics page and example outputs |
| [tests/](tests/) | API, replay, policy and notebook checks |
| [docs/](docs/) | Walkthrough, evaluation notes, screenshots, report and video |

### Credits

Built for BharatGen Patram Innovision, Track 3 · Zero Silent Errors. [Patram 1.5-7B](https://huggingface.co/bharatgenai/Patram1.5-7B) weights are excluded. Table images and adapted lookups come from terryoo’s [TableVQA-Bench](https://huggingface.co/datasets/terryoo/TableVQA-Bench) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Images were converted to WebP for the viewer. [Font license](ui/OFL.txt).
