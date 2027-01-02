Jina AI APIs on three hosts: Reader (`r.jina.ai`), Search (`s.jina.ai`) and the Search Foundation models (`api.jina.ai`). Agents can also connect to the Jina MCP server at `https://mcp.jina.ai/v1`.

| I want to | Endpoint |
|---|---|
| Read a web page or PDF as LLM-friendly Markdown | [GET r.jina.ai/{url}](#tag/reader/GET/{url}) · [POST r.jina.ai](#tag/reader/POST/) |
| Search the web and get the result pages as text | [GET s.jina.ai/{q}](#tag/search/GET/{q}) · [POST s.jina.ai/search](#tag/search/POST/search) |
| Embed text, images, audio, video or PDFs | [POST /v1/embeddings](#tag/search-foundation-models/POST/v1/embeddings) |
| Rerank candidates against a query | [POST /v1/rerank](#tag/search-foundation-models/POST/v1/rerank) |
| Transcribe a document image (OCR) with jina-ocr-v1 | [POST /v1/chat/completions](#tag/generative-models/POST/v1/chat/completions) |
| Answer a choice, yes/no or score question with jina-decision-v1 | [POST /v1/decisions](#tag/decision-models/POST/v1/decisions) |
| Run prompt-injection or tool-safety guardrail checks | [MCP security_check](https://mcp.jina.ai/v1) · [POST /v1/decisions](#tag/decision-models/POST/v1/decisions) |
| Gate risky bash commands or proposed tool calls before execution | [MCP security_check](https://mcp.jina.ai/v1) (`command-safety`, `tool-guardrails`) · [POST /v1/decisions](#tag/decision-models/POST/v1/decisions) |
| Inspect charts, figures or tables fail-closed | [MCP read_url / capture_screenshot_url / extract_pdf / decide](https://mcp.jina.ai/v1) · [POST /v1/chat/completions](#tag/generative-models/POST/v1/chat/completions) |
| Run multi-step web research and get a cited Markdown answer | [MCP deep_research](https://mcp.jina.ai/v1?include_tags=research) (opt-in: `?include_tools=deep_research` or `?include_tags=research`) |
| Call search, read, rerank, dedup, decide, security_check and deep_research (opt-in) as agent tools | [MCP server](https://mcp.jina.ai/v1) |
| Read MCP server/tool guides or workflow prompts (`web_research`, `verify_claim`, `content_safety_review`) | [MCP resources & prompts](https://mcp.jina.ai/v1) (`jina://docs/server`, `jina://docs/tools`, `jina://docs/api-key`, `jina://tools/{tool}`) |
| Embed a large dataset asynchronously | [POST /v1/batch/embeddings](#tag/batch-embeddings/POST/v1/batch/embeddings) |
| See which models exist and what they cost | [GET /v1/models](#tag/model-list/GET/v1/models) |

**Models.** `jina-embeddings-v5.1-omni-small` and `jina-embeddings-v5.1-omni-nano` embed text, images, audio, video and PDFs into one vector space; `jina-embeddings-v5-text-small` and `jina-embeddings-v5-text-nano` cover text. `jina-reranker-v3.5` reranks, `jina-ocr-v1` parses page images into Markdown, and `jina-decision-v1` answers closed decision and guardrail questions.

**Authentication.** Send `Authorization: Bearer <your Jina API key>`. Get a free key with 10M free tokens at https://jina.ai/?sui=apikey. Reader also answers without a key, at a lower rate limit; Search needs one. The MCP server works without a key for `primer`, `read_url` (full page), `capture_screenshot_url`, `guess_datetime_url` and `search_jina_blog`.

**Guardrails.** `jina-decision-v1` returns a probability for every offered answer and no generated text. Use `decide` for your own choice (2 to 255 options), yes/no or score (2 to 10 levels) questions, and `security_check` for the named packs (prompt injection, tool and command guardrails, secret exfiltration, malicious skills, policy refusal, security triage). On MCP, `?safety_filter=on` or `safety_filter: true` screens returned web text, and `?verify=on` or `verify: true` checks that a passage answers a `question`. For pre-execution command/tool gating and fail-closed chart or table verification, combine `jina-decision-v1` intent and safety probabilities with deterministic code invariants and hold when confidence is low.

**EU.** `eu.r.jina.ai` and `eu.s.jina.ai` keep all processing inside the EU.

**For LLMs.** `curl docs.jina.ai` returns the meta-prompt, a plain-text guide to these APIs written for coding agents; `https://docs.jina.ai/llms.txt` serves the same guide and `Accept: text/markdown` returns Markdown. This reference as Markdown: `https://docs.jina.ai/llms-full.txt` or `https://docs.jina.ai/api.md`. OpenAPI: `https://docs.jina.ai/openapi.json`. API catalog: `https://docs.jina.ai/.well-known/api-catalog`.

**Rate limits.** r.jina.ai 500 RPM (5k premium), s.jina.ai 100 RPM (1k premium).
