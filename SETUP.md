# Set up Pramaan

[Back to the project](README.md) · [Evaluation guide](evaluation/README.md) · [Demo walkthrough](docs/DEMO.md)

| Goal | Requirements | Start here |
| --- | --- | --- |
| Inspect examples | Browser | [Hosted workspace](https://pramaan-patram-92.lenskart-vis-3085.chatgpt.site/) |
| Test a new page online | Browser and available ZeroGPU quota | [Live upload](https://joshzuzuzzu-pramaan-patram.hf.space/) |
| Replay scores or run the local viewer | Python 3.11 or 3.12, CPU | [Local setup](#local-setup) |
| Run fresh inference locally | Two NVIDIA GPUs, compatible CUDA environment, model access | [GPU inference](#gpu-inference) |

## Local setup

Clone the repository or extract the source ZIP. Run all commands from the project root. An extracted ZIP already contains the project, so skip the first two lines in that case.

```bash
git clone https://github.com/Joshuathomas18/Pramaan.git
cd Pramaan
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
```

On Windows PowerShell, use `.venv\Scripts\Activate.ps1` to activate the environment. For engine tests and GPU runs use Linux or WSL with Liberation Sans installed. On Debian or Ubuntu install the `fonts-liberation2` package. If the fonts are outside the system font directory, set `PRAMAAN_FONTS` to the directory containing LiberationSans-Regular.ttf and its companion fonts.

### Reproduce the scores

```bash
python reproduce.py
```

This checks the frozen files, scores archived Kaggle responses and recounts ZeroGPU outcomes. No token or GPU is required. In the final two combined rows, expect 357 correct and 58 errors for direct Patram, then 400 correct and 7 errors for Pramaan.

To keep the generated CSV files, specify a **new** output directory. The script refuses an existing directory to avoid overwriting results.

```bash
python reproduce.py --output reproduction
```

Open `reproduction/evaluation/metrics10.csv` for Kaggle scores. The [evaluation guide](evaluation/README.md) explains why the two runtimes should be compared separately.

### Start the local viewer

```bash
python -m uvicorn server:app --host 127.0.0.1 --port 8000
```

Visit [localhost](http://127.0.0.1:8000). Choose **Inspect example** for a source comparison, **Invoice check** for a payment discrepancy, or **Live results** for the recorded ZeroGPU run. Local replay does not start a model. Stop the server with Ctrl+C.

For Docker, use the included CPU image and bind only to loopback.

```bash
docker build -t pramaan .
docker run --rm -p 127.0.0.1:8000:8000 pramaan
```

## Test a new page

Open [live upload](https://joshzuzuzzu-pramaan-patram.hf.space/). Upload only documents you can share with Hugging Face. Choose a PDF page or an image up to 15 MB. Try [depot11.png](samples/depot11.png) with these two lookups, one per line.

```text
Udupi | Feb
Mysuru | Total
```

Confirm the labels and choose **Run on ZeroGPU**. The reference values are 86 and 420. A request supports up to 16 lookups on one page. If quota is unavailable, use the recorded examples or [sample output](samples/Pramaan_run.json). Suggestions help select labels. They do not generate answers.

## GPU inference

The local backend expects two visible NVIDIA GPUs and uses 4-bit weights. The public Space uses a separate single-GPU BF16 runtime. Install a CUDA-compatible PyTorch build for your hardware, then install the additional dependencies.

```bash
python -m pip install -r gpu.txt
python -c "import torch; print(torch.cuda.device_count())"
```

Confirm that the count is at least two. Obtain access to [Patram 1.5-7B](https://huggingface.co/bharatgenai/Patram1.5-7B) and provide a read token through the HF_TOKEN environment variable or your platform’s secret manager. Keep credentials out of Git. The loader runs the model repository’s custom code at the pinned revision.

For fresh inference and evaluation, use a new directory. This downloads model and dataset files and consumes GPU time. The final ZeroGPU recount still describes the original recorded run.

```bash
python reproduce.py --gpu --output new-run
```

For a local live server, use one worker per GPU pair.

```bash
PRAMAAN_LIVE=1 python -m uvicorn server:app --host 127.0.0.1 --port 8000
```

### Kaggle and Hugging Face

- **Kaggle** — The browser builds a private notebook from the [template](notebooks/Pramaan_Kaggle.ipynb). Follow the [walkthrough](docs/DEMO.md). Run `python notebooks/build_notebook.py` to rebuild the template used by the UI.
- **Space** — Run the following from the root to build the UI archive and verify it locally. See the [Space instructions](space/README.md) for the hostname and server secret settings. The generated ZIP is ignored by Git.

```bash
python space/build_workspace.py
python space/evaluate.py
```

## Regression checks

Use the CPU environment, Liberation Sans and Node.js 20 or later for the notebook test. Leave PRAMAAN_LIVE unset.

```bash
python tests/test_app.py
python tests/test_policy.py
python tests/test_notebook.py
python tests/test_release.py
```

The checks cover PDF previews, request validation, saved inference responses, policy decisions, notebook packaging, documentation links and the homepage totals. They do not call a live GPU.
