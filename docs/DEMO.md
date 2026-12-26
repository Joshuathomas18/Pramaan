# Pramaan · Judge walkthrough

[Open the workspace](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/) · [Narrated demo](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/demo) · [Download MP4](Pramaan12_demo.mp4) · [Setup](../SETUP.md)

Start with **All 416**, switch to **Holdout 256** and select **Inspect 6 failures**. Return to Workspace for the examples below.

Open the local workspace at `ui/index.html` or use the running workspace. No account is needed for offline replay.

1. Choose Inspect example. Ask which number belongs to the Health Care Index in 2009. Compare 82.40 with 92.40 and zoom into the original. Disclose that the demo rectangle was hand-marked. The answer came from a row transcript.
2. Open Invoice check. Click the synthetic invoice, enlarge its total, then compare with the purchase order and receipt. All eleven readings match the source. Multiplication plus tax reveals a ₹27,000 discrepancy even with perfect transcription. The three records were linked in advance.
3. Select Stress lab. Switch between Kaveri occlusion and duplicate heading. Explain how a missing value differs from two possible values. Point out that the clean reference is only for evaluation.
4. In Reliability, choose Synthetic stress. Move support to 0.80, then require direct agreement. Correct releases fall from 277 to 262, and wrong releases fall from 11 to zero. Explain that two reads from the same model can still agree on a mistake. Reset and inspect an error.
5. Select Prior holdout to check the real-table comparison. The same pages were used in earlier experiments. Review the error list. Export decisions.
6. Open Review, select a pending field and inspect its source. Reject, correct or confirm it. Return to Review and export the history. No human edits affect the measured results.
7. Choose file and open [the sample table](../samples/depot11.png) or another permitted page. Enter Udupi | Feb and Mysuru | Total on separate lines for the sample. Include the synthetic page, download the generated notebook and import it into private Kaggle. Use T4 x2, Internet and your own HF_TOKEN with Patram access. Run All. Import Pramaan_run.json into the workspace. The expected sample values are 86 and 420. No expected values are provided to the model. Stop the session after saving your results.
