---
title: Pramaan Patram
emoji: 📑
colorFrom: blue
colorTo: indigo
sdk: gradio
sdk_version: 5.49.1
python_version: "3.11"
app_file: app.py
pinned: false
---
# Pramaan · Track 3
[Judge walkthrough](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site) · [Full evaluation kit](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/Pramaan12_evaluation.zip)

From the GitHub repository root, run **python space/build_workspace.py** to package the public ui folder. Then enter the space directory. Run **python evaluate.py** using Python 3.11. No token or GPU is required for scoring. This reads the recorded direct and structured answers in workspace.zip and the live outcome log in workspace.zip. The full evaluation kit includes source images, generation traces, policies and the optional two-T4 inference command. The live outcome log records correctness and release status only, so it supports recounting but cannot reconstruct live output strings.

Upload a permitted table and confirm one row and column per lookup. A shared GPU handles explicit submissions only. The label helper uses text already embedded in PDFs or previous reads. No second OCR model runs. Review is not automatic approval. Recorded examples remain available when GPU quota is exhausted.

Patram 1.5-7B runs in BF16, one GPU. See engine.py and policy.py. The build script packages the current interface and outcome log together. HF_TOKEN is a server secret. The authenticated callback URL targets this deployment. Configure your own hostname and gated model access before self-hosting.

On 256 previously tested holdout lookups the live policy released 241 correct and 6 wrong, with 9 reviews. See Live results for the seven total live errors including development. The 20 synthetic stress pages are reported separately. Do not add overlapping runs together.

[TableVQA-Bench](https://huggingface.co/datasets/terryoo/TableVQA-Bench), terryoo, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Images converted to WebP and field lookups derived for this demo. Purchase examples are synthetic. See ui/OFL.txt for fonts.
