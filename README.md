# Pramaan · Patram 1.5 · Track 3

[Website](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site) · [Live upload](https://joshzuzuzzu-pramaan-patram.hf.space/) · [Space code](https://huggingface.co/spaces/JOSHZUZUZZU/pramaan-patram/tree/main)

[Watch the 2 min 15 s demo](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/demo.html) · [Read the two-page report](Pramaan12_submission.pdf) · [Walkthrough](DEMO.md)

Pramaan checks whether a value belongs to the requested row and column before releasing it. Start with the Health Care Index example. A direct read gives 82.40 where the table says 92.40.

## Recorded ZeroGPU results

26 previously tested TableVQA-Bench pages, 16 lookups each. Both systems used Patram 1.5-7B.

| System | Correct | Silent errors | Held | Precision | Coverage | Accuracy |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Direct Patram | 357 | 58 | 1 abstention | 86.02% | 99.76% | 85.82% |
| Pramaan | 400 | 7 | 9 reviews | 98.28% | 97.84% | 96.15% |

Pramaan corrected 50 errors, held three and repeated five. It introduced two new mistakes. The original holdout accounts for 256 lookups and development for 160. Successful page requests took 20.51 seconds at P95 in the browser for both paths together. Startup and failed requests are excluded.

## Run the workspace locally

After installing the dependencies below, run `python -m uvicorn server:app --host 127.0.0.1 --port 8000` and open http://127.0.0.1:8000 for saved examples. New uploads on the public Space depend on shared GPU availability. The replay and CPU evaluation work independently of that quota.

## Reproduce in a clean Python 3.11 environment

Run from this directory. The default command scores saved generations locally. It needs no model token or GPU.

    python -m pip install -r requirements.txt
    python reproduce.py

For a fresh two-GPU run install Liberation Sans fonts and gpu.txt, provide HF_TOKEN via your environment with gated Patram access, and run python reproduce.py --gpu --output new-run in a new output directory. This reruns the pinned Kaggle pipeline including generated stress cases. The public Space uses a single GPU with BF16 instead of the dual T4 quantized runtime. Timing and predictions can differ. The live recount always reads the original outcome log.

## Judge walkthrough

1. Inspect example. Check 82.40 against 92.40 in the 2009 Health Care row. The example overlay is hand-marked.
2. Open Invoice check. The three pre-linked synthetic documents disagree by INR 27,000.
3. Open Stress lab and choose missing fields or duplicate headings. In Reliability, change the agreement requirement and watch how many correct answers get held.
4. Open Live results. Inspect the 256-question holdout and the seven observed live failures across 416 questions. Export the field audit.
5. Open live upload. Use only material permitted for cloud processing. Pick a PDF page or image. Ask “What was revenue in 2024?” or “What is the Budget for Design?” Confirm the proposed labels and click Add lookup. Run up to 16 questions on one page. Suggestions use simple grammar, PDF text where available and prior Patram transcripts. Images require manual labels before a first read. This is table lookup, not unrestricted document chat.

## Evidence and limitations

A silent error means a wrong nonempty direct answer or incorrect accepted structured answer. Accuracy counts correct releases over all questions. Precision counts correct over released. Coverage counts all released over all questions. Review and abstention remain separate. Text comparison uses NFKC, whitespace normalization and case-insensitive matching. Live scoring used JS lowercase, archived scoring uses Python casefold. See RESULTS.md for historical Kaggle evidence and diagnostics.

The evaluation folder contains the saved Kaggle images, prompts, generations and labelled lookups. The live.txt file contains page ID, direct time, structured time, browser time, direct outcomes and Pramaan outcomes in original order. C correct, E error, R review, A abstain. Live answer strings were not preserved. These outcomes can be counted but cannot be independently rescored from raw live answers. They overlap the Kaggle data. The live run completed 16 holdout pages and 10 development pages before quota stopped it. No stress page is included in that live score. The 320 synthetic cases use two ledgers with ten treatments, including simulated pen strokes. The live sample is not unseen.

Patram reads the image. The pipeline links labels to cells, reads cell crops or matching rows in context and applies the frozen standard policy. Field suggestions never populate answers. The single-GPU server uses a private token and an authenticated callback to its own Space. Configure your own hostname before self-hosting. GPU budget limits are in-memory and reset on process restart. Never commit credentials.

Source images and adapted questions from terryoo/TableVQA-Bench (CC BY 4.0), https://huggingface.co/datasets/terryoo/TableVQA-Bench . Original model at https://huggingface.co/bharatgenai/Patram1.5-7B . Weights excluded.

## Package the hosted interface

Run `python space/build_workspace.py` from the repository root to create space/workspace.zip from the tracked UI files. Run `python space/evaluate.py` to check the packaged evidence. See [Space setup](space/README.md) before deploying. The main CPU evaluation runs without this build step.
