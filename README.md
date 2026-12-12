# Mini Me
Open-source, local-first preference labeling and DPO training reference. No affiliation with Olesia. MIT licensed.

## Studio
Open studio.html directly in a browser (no installation), or visit the hosted site. No API, telemetry, cloud database or account. Browser storage is not encrypted: use a private OS account and export backups. Clear workspace removes labels from this browser. Notes never leave the browser. The download is a standalone HTML file; Wi-Fi is not needed for labeling. The Source links require internet.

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
Serve the studio HTML from your own web server or private network; e.g. `python -m http.server 8000 --bind 127.0.0.1`. On a remote server, bind to loopback and connect using an SSH tunnel: `ssh -L 8000:127.0.0.1:8000 user@host`. For GPU training, transfer approved JSONL via your own secure channel and run the training script on that server. Host and administrator trust still matter. The hosted public studio has no accounts, no remote compute, and no knowledge uploads. Managed isolated GPU workspaces are not implemented. See the MCP reference below.

## Security
No external assets, third-party scripts or analytics. CSP disables external connections. Never commit notes, data, adapters or model weights. The static hosting service can still receive ordinary HTTP request metadata. Do not consider browser storage encrypted or multi-user access control.


## Claude MCP integration
After training, install the MCP SDK in the same environment (`python -m pip install 'mcp>=1.12,<2'`). The reference server loads only local model and adapter paths. It is untested with a trained adapter in this release. Add this to a compatible MCP client's local configuration, replacing all paths with absolute paths:
```json
{"mcpServers":{"private-judgment":{"command":"/path/to/.venv/bin/python","args":["/path/to/judgment_mcp.py","--model","/path/to/model","--adapter","/path/to/adapter"]}}}
```
Ask Claude to consult the `consult_judgment` tool when it encounters a strategy decision. The specialist can run offline after dependencies and weights are installed. Claude itself is a cloud service; information sent to Claude or returned through the MCP tool may be processed by its provider. Do not send confidential details to an external client unless authorized. The trained adapter is not an authority: retain independent evaluation and risk controls.


## Private workspace (new)

Download the repository ZIP, unzip it, and run `python3 workspace.py` (Python 3.9+ with SQLite FTS5). Open http://127.0.0.1:8765. No account, cloud API, or external dependencies are required to import, review, search or export. `./start.sh` also launches the workspace on macOS/Linux.

1. Import ChatGPT `conversations.json`, Claude conversation JSON, exported Google Drive Docs as TXT/Markdown, Obsidian notes, pasted memory summaries and skill instructions. For large chat exports, use `python3 split_export.py conversations.json` first. The active ChatGPT branch is imported; unsupported formats are rejected. The correction heuristic proposes pairs, never automatically approves them. Skills are text context, not executable code.
2. Review and edit pairs. Export approved JSONL or save it to the workspace. Local SQLite data defaults to `~/.mini-me`; use `--data /path/to/private/folder` for a separate workspace.
3. Install Ollama, then `ollama pull qwen3:8b` and start Ollama if needed. The chat and draft generator call only localhost. `python3 workspace.py --model qwen3:8b` selects a model; other installed Ollama model tags work too. Qwen is a starting candidate, not proven less opinionated. The local chat retrieves relevant notes using SQLite FTS5 and adds recently approved preferences; it does not automatically fine-tune.
4. Train using the reference DPO script above, then use the local MCP bridge. To use a trained model in the chat, package the compatible model/adapter for Ollama separately and select that model tag. Training and adapter integration are not one-click yet.

### Private server
Run the same workspace on a user-controlled server with Python and Ollama, bound to loopback. Use `ssh -L 8765:127.0.0.1:8765 user@server` and open the local URL. Use a separate OS account/data directory per person; do not expose the server directly to the internet. There is no managed signup, multi-tenant account service, browser automation, or live Google OAuth sync yet. Import exports manually. Only the public demo is hosted on Vercel; never commit private data. The local workspace assumes trusted OS users and is not encrypted at rest. An external MCP client may transmit tool responses to its provider.

### Tests
`python3 -m unittest -v test_workspace` verifies parsing, draft extraction, review, local retrieval, export and a mocked model call. It does not verify real model inference or training.

### Compare and connect
In Chat, use **Compare to base model** for two actual responses from the same installed model: one without personal context, the other with retrieved notes and approved preferences. This is a retrieval comparison, not a fine-tuning benchmark. For a private MCP search tool, install the optional MCP SDK and launch `python knowledge_mcp.py --data ~/.mini-me` using a compatible stdio MCP client. Be aware that external clients may transmit returned content to their providers. The tool is read-only.

## Public free trial
The managed website creates a lightweight logistic preference profile and a portable personalized system prompt from three public synthetic decisions. The optional browser trial compares the same Qwen2.5-0.5B-Instruct weights and the same unseen question with and without that prompt. It downloads quantized public weights and uses local WASM inference through Transformers.js; no paid API or confidential files. This is not fine-tuning or evidence that the model is neutral. The remote MCP endpoint is https://mini-me-ai.vercel.app/mcp; it exposes the demo choices, profile, scores and system prompts. It can be added as a custom connector in compatible clients. Public directory approval is separate. The private workspace remains available from the open-source banner.


## Adaptive interview
The homepage asks up to 12 yes/no questions, branching on work context and SEO experience. It builds a local system prompt from explicit answers and presents deterministic, explicitly illustrative comparisons based on the interview. No model is called on the homepage. No interview answers or custom questions are transmitted by the homepage. The legacy MCP demo remains available independently.


## Cost policy
The public interview and comparison run entirely in the browser without LLM inference. Hosted language-model inference is disabled (`/api/compare` returns HTTP 410). No AI Gateway key, paid provider, auto top-up, or server-side model download is required. Optional real-model experiments use local inference only. The legacy connector endpoints are lightweight functions; normal hosting quotas still apply. Do not enable metered inference without explicit approval and a verified spending limit.
