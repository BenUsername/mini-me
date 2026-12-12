# Private Judgment
Open-source, local-first preference labeling and DPO training reference. No affiliation with Olesia. MIT licensed.

## Studio
Open index.html directly in a browser (no installation), or visit the hosted site. No API, telemetry, cloud database or account. Browser storage is not encrypted: use a private OS account and export backups. Clear workspace removes labels from this browser. Notes never leave the browser. The download is a standalone HTML file; Wi-Fi is not needed for labeling. The Source links require internet.

Import Markdown or text files, optionally an Obsidian folder. Template drafts are intentionally rough, not AI-generated or automatically approved. Edit both answers, choose one or skip. Export standard prompt/chosen/rejected JSONL. Use separate projects or browser profiles to isolate work.

## Local generation
Install Ollama and download a compatible model once (e.g. ollama pull qwen3:4b). Run `python generate.py /path/to/vault --output drafts.jsonl`. The local generator only calls 127.0.0.1. Import drafts with the **Import generated drafts** control. Review every pair; do not automatically label. Keep sensitive outputs out of Git.

## Training
Reference CUDA trainer (not benchmarked or hardware-tested yet). Install dependencies in a dedicated environment and download an instruction model to a local directory first. Example model: Qwen/Qwen3-4B. Review model and dependency licenses. Then:
```sh
python -m pip install -r requirements.txt
hf download Qwen/Qwen3-4B --local-dir ./models/qwen3-4b
python train.py --model ./models/qwen3-4b --data preferences.jsonl --output ./adapter
```
Trainer uses DPO with LoRA and groups identical prompts in a seeded holdout. Model weights, dependencies and GPU must already be available to run offline. Do not claim improved quality until evaluated against a held-out benchmark that includes cases where official documentation is correct. Keep related experiments grouped across splits manually. Apple Silicon training is not included in this version.

## Private server
Serve the HTML from your own web server or private network; e.g. `python -m http.server 8000 --bind 127.0.0.1`. On a remote server, bind to loopback and connect using an SSH tunnel: `ssh -L 8000:127.0.0.1:8000 user@host`. For GPU training, transfer approved JSONL via your own secure channel and run the training script on that server. Host and administrator trust still matter. The hosted public studio has no accounts, no remote compute, and no knowledge uploads. Managed isolated GPU workspaces are not implemented. See the MCP reference below.

## Security
No external assets, third-party scripts or analytics. CSP disables external connections. Never commit notes, data, adapters or model weights. The static hosting service can still receive ordinary HTTP request metadata. Do not consider browser storage encrypted or multi-user access control.


## Claude MCP integration
After training, install the MCP SDK in the same environment (`python -m pip install 'mcp>=1.12,<2'`). The reference server loads only local model and adapter paths. It is untested with a trained adapter in this release. Add this to a compatible MCP client's local configuration, replacing all paths with absolute paths:
```json
{"mcpServers":{"private-judgment":{"command":"/path/to/.venv/bin/python","args":["/path/to/judgment_mcp.py","--model","/path/to/model","--adapter","/path/to/adapter"]}}}
```
Ask Claude to consult the `consult_judgment` tool when it encounters a strategy decision. The specialist can run offline after dependencies and weights are installed. Claude itself is a cloud service; information sent to Claude or returned through the MCP tool may be processed by its provider. Do not send confidential details to an external client unless authorized. The trained adapter is not an authority: retain independent evaluation and risk controls.

