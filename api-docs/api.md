# Jina AI API reference

Jina AI APIs on three hosts: Reader (`r.jina.ai`), Search (`s.jina.ai`) and the Search Foundation models (`api.jina.ai`). Agents can also connect to the Jina MCP server at `https://mcp.jina.ai/v1`.

| I want to | Endpoint |
|---|---|
| Read a web page or PDF as LLM-friendly Markdown | [GET r.jina.ai/{url}](https://docs.jina.ai/#tag/reader/GET/{url}) · [POST r.jina.ai](https://docs.jina.ai/#tag/reader/POST/) |
| Search the web and get the result pages as text | [GET s.jina.ai/{q}](https://docs.jina.ai/#tag/search/GET/{q}) · [POST s.jina.ai/search](https://docs.jina.ai/#tag/search/POST/search) |
| Embed text, images, audio, video or PDFs | [POST /v1/embeddings](https://docs.jina.ai/#tag/search-foundation-models/POST/v1/embeddings) |
| Rerank candidates against a query | [POST /v1/rerank](https://docs.jina.ai/#tag/search-foundation-models/POST/v1/rerank) |
| Transcribe a document image (OCR) with jina-ocr-v1 | [POST /v1/chat/completions](https://docs.jina.ai/#tag/generative-models/POST/v1/chat/completions) |
| Answer a choice, yes/no or score question with jina-decision-v1 | [POST /v1/decisions](https://docs.jina.ai/#tag/decision-models/POST/v1/decisions) |
| Run prompt-injection or tool-safety guardrail checks | [MCP security_check](https://mcp.jina.ai/v1) · [POST /v1/decisions](https://docs.jina.ai/#tag/decision-models/POST/v1/decisions) |
| Gate risky bash commands or proposed tool calls before execution | [MCP security_check](https://mcp.jina.ai/v1) (`command-safety`, `tool-guardrails`) · [POST /v1/decisions](https://docs.jina.ai/#tag/decision-models/POST/v1/decisions) |
| Inspect charts, figures or tables fail-closed | [MCP read_url / capture_screenshot_url / extract_pdf / decide](https://mcp.jina.ai/v1) · [POST /v1/chat/completions](https://docs.jina.ai/#tag/generative-models/POST/v1/chat/completions) |
| Run multi-step web research and get a cited Markdown answer | [MCP deep_research](https://mcp.jina.ai/v1?include_tags=research) (opt-in: `?include_tools=deep_research` or `?include_tags=research`) |
| Call search, read, rerank, dedup, decide, security_check and deep_research (opt-in) as agent tools | [MCP server](https://mcp.jina.ai/v1) |
| Read MCP server/tool guides or workflow prompts (`web_research`, `verify_claim`, `content_safety_review`) | [MCP resources & prompts](https://mcp.jina.ai/v1) (`jina://docs/server`, `jina://docs/tools`, `jina://docs/api-key`, `jina://tools/{tool}`) |
| Embed a large dataset asynchronously | [POST /v1/batch/embeddings](https://docs.jina.ai/#tag/batch-embeddings/POST/v1/batch/embeddings) |
| See which models exist and what they cost | [GET /v1/models](https://docs.jina.ai/#tag/model-list/GET/v1/models) |

**Models.** `jina-embeddings-v5.1-omni-small` and `jina-embeddings-v5.1-omni-nano` embed text, images, audio, video and PDFs into one vector space; `jina-embeddings-v5-text-small` and `jina-embeddings-v5-text-nano` cover text. `jina-reranker-v3.5` reranks, `jina-ocr-v1` parses page images into Markdown, and `jina-decision-v1` answers closed decision and guardrail questions.

**Authentication.** Send `Authorization: Bearer <your Jina API key>`. Get a free key with 10M free tokens at https://jina.ai/?sui=apikey. Reader also answers without a key, at a lower rate limit; Search needs one. The MCP server works without a key for `primer`, `read_url` (full page), `capture_screenshot_url`, `guess_datetime_url` and `search_jina_blog`.

**Guardrails.** `jina-decision-v1` returns a probability for every offered answer and no generated text. Use `decide` for your own choice (2 to 255 options), yes/no or score (2 to 10 levels) questions, and `security_check` for the named packs (prompt injection, tool and command guardrails, secret exfiltration, malicious skills, policy refusal, security triage). On MCP, `?safety_filter=on` or `safety_filter: true` screens returned web text, and `?verify=on` or `verify: true` checks that a passage answers a `question`. For pre-execution command/tool gating and fail-closed chart or table verification, combine `jina-decision-v1` intent and safety probabilities with deterministic code invariants and hold when confidence is low.

**EU.** `eu.r.jina.ai` and `eu.s.jina.ai` keep all processing inside the EU.

**For LLMs.** `curl docs.jina.ai` returns the meta-prompt, a plain-text guide to these APIs written for coding agents; `https://docs.jina.ai/llms.txt` serves the same guide and `Accept: text/markdown` returns Markdown. This reference as Markdown: `https://docs.jina.ai/llms-full.txt` or `https://docs.jina.ai/api.md`. OpenAPI: `https://docs.jina.ai/openapi.json`. API catalog: `https://docs.jina.ai/.well-known/api-catalog`.

**Rate limits.** r.jina.ai 500 RPM (5k premium), s.jina.ai 100 RPM (1k premium).

_Merged from https://api.jina.ai/openapi.json, https://r.jina.ai/openapi.json, https://s.jina.ai/openapi.json. Plain text: https://docs.jina.ai/api.md. Spec: https://docs.jina.ai/openapi.json._

Best-in-class embeddings, rerankers and document models for multilingual and multimodal search.

### Capabilities

- **Text embeddings** — dense vectors for semantic search, similarity, clustering and classification, in 100+ languages.
- **Multimodal embeddings** — images, video, audio and PDFs embedded into the same space as text, so a query in one modality retrieves another.
- **Reranking** — score a query against a candidate set and reorder it; more accurate than embedding similarity, and the usual second stage after it.
- **Document OCR** — read a page image and return its content as text or markdown, with tables and layout preserved, over the OpenAI chat completions schema.
- **Batch embeddings** — the same embedding models over JSONL, asynchronously, for workloads too large to send inline.

### Authentication

Every endpoint except `GET /v1/models` requires a key:

```
Authorization: Bearer jina_YOUR_API_KEY
```

Get one at [jina.ai/api-dashboard/key-manager](https://jina.ai/api-dashboard/key-manager).

### Rate limits

Requests per minute and tokens per minute. Anything over a limit answers `429`. The same limits are on [jina.ai/api-dashboard/rate-limit](https://jina.ai/api-dashboard/rate-limit/).

| Endpoint | Free | Paid | Premium |
|---|---|---|---|
| `/v1/embeddings` | 100 RPM · 100,000 TPM | 500 RPM · 2,000,000 TPM | 5,000 RPM · 50,000,000 TPM |
| `/v1/rerank` | 100 RPM · 100,000 TPM | 500 RPM · 2,000,000 TPM | 5,000 RPM · 50,000,000 TPM |
| `/v1/chat/completions` | 100 RPM · 500,000 TPM | 100 RPM · 5,000,000 TPM | 1,000 RPM · 50,000,000 TPM |

### Errors

Failures carry a `detail`, a `code` from the table below and the `request_id` to quote in a support request. `/v1/chat/completions` is the exception: it answers in OpenAI's error envelope, with the same code inside it.

| Code | Status | Meaning |
|---|---|---|
| `INPUT_INVALID_LABELS` | 400 | Invalid training labels |
| `INPUT_LABEL_LIMIT_EXCEEDED` | 400 | Label limit exceeded: <current> labels provided, maximum <limit> allowed for your plan |
| `INPUT_MODEL_NOT_FOUND` | 400 | Model '<model>' not found |
| `INPUT_TOKEN_LIMIT_EXCEEDED` | 400 | Input text exceeds the model's maximum of <max_tokens> tokens |
| `AUTH_INVALID_API_KEY` | 401 | Invalid API key |
| `AUTH_INVALID_FORMAT` | 401 | Invalid authorization format |
| `AUTH_MISSING_API_KEY` | 401 | Authentication required |
| `AUTHZ_CREDIT_LIMIT_REACHED` | 402 | Credit limit reached |
| `AUTHZ_INSUFFICIENT_BALANCE` | 402 | Insufficient account balance |
| `AUTHZ_RESOURCE_LIMIT_EXCEEDED` | 403 | Resource limit exceeded for your plan |
| `RESOURCE_NOT_FOUND` | 404 | <resource_type> '<resource_id>' not found or access denied |
| `CONFLICT_RESOURCE_BUSY` | 409 | <resource_type> '<resource_id>' is currently being modified |
| `RATE_CONCURRENCY_LIMIT_EXCEEDED` | 429 | Concurrency limit exceeded: <current>/<limit> concurrent requests |
| `RATE_IP_LIMIT_EXCEEDED` | 429 | IP rate limit exceeded |
| `RATE_REQUEST_LIMIT_EXCEEDED` | 429 | Request rate limit exceeded: <current>/<limit> requests per minute |
| `RATE_TOKEN_LIMIT_EXCEEDED` | 429 | Token rate limit exceeded: <current>/<limit> tokens per minute |
| `INTERNAL_ERROR` | 500 | An unexpected error occurred |
| `SERVICE_UNAVAILABLE` | 503 | Service temporarily unavailable |
| `SERVICE_TIMEOUT` | 504 | Service request timed out |

## Reference index

Full request and response details are on the topic pages: [Reader](https://docs.jina.ai/api/reader.md) · [Reader /read](https://docs.jina.ai/api/reader-read.md) · [Reader discovery](https://docs.jina.ai/api/reader-discovery.md) · [Search](https://docs.jina.ai/api/search.md) · [Models](https://docs.jina.ai/api/models.md) · [Batch Embeddings](https://docs.jina.ai/api/batch.md).

### Reader

- `POST` https://r.jina.ai/ — Read a URL (JSON body) · [reader](https://docs.jina.ai/api/reader.md)
- `GET` https://r.jina.ai/{url} — Read a URL · [reader](https://docs.jina.ai/api/reader.md)

### Reader /read

- `GET` https://r.jina.ai/read — readDedicatedEntrypoint · [reader-read](https://docs.jina.ai/api/reader-read.md)
- `POST` https://r.jina.ai/read — readDedicatedEntrypoint · [reader-read](https://docs.jina.ai/api/reader-read.md)

### Reader discovery

- `GET` https://r.jina.ai/llms.txt — llmsTxt · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/llms.txt — llmsTxt · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/llms-full.txt — llmsFullTxt · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/llms-full.txt — llmsFullTxt · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/skill.md — agentSkillMdLower · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/skill.md — agentSkillMdLower · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/SKILL.md — agentSkillMd · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/SKILL.md — agentSkillMd · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/agents.md — agentsMdLower · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/agents.md — agentsMdLower · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/AGENTS.md — agentsMd · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/AGENTS.md — agentsMd · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/api-catalog — wellKnownApiCatalog · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/api-catalog — wellKnownApiCatalog · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/mcp/server-card.json — wellKnownMcpServerCard · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/mcp/server-card.json — wellKnownMcpServerCard · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/mcp.json — wellKnownMcpJson · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/mcp.json — wellKnownMcpJson · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/agent.json — wellKnownAgentJson · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/agent.json — wellKnownAgentJson · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/agent-card.json — wellKnownAgentCard · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/agent-card.json — wellKnownAgentCard · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/agent-skills/index.json — wellKnownAgentSkillsIndex · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/agent-skills/index.json — wellKnownAgentSkillsIndex · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/ai-catalog.json — wellKnownAiCatalog · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/ai-catalog.json — wellKnownAiCatalog · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/oauth-protected-resource/mcp — wellKnownOAuthProtectedResourceMcp · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/oauth-protected-resource/mcp — wellKnownOAuthProtectedResourceMcp · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/oauth-protected-resource — wellKnownOAuthProtectedResource · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/oauth-protected-resource — wellKnownOAuthProtectedResource · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/openid-configuration/mcp — wellKnownOpenIdConfigMcp · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/openid-configuration/mcp — wellKnownOpenIdConfigMcp · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/openid-configuration — wellKnownOpenIdConfig · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/openid-configuration — wellKnownOpenIdConfig · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/oauth-authorization-server/mcp — wellKnownOAuthAuthServerMcp · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/oauth-authorization-server/mcp — wellKnownOAuthAuthServerMcp · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/oauth-authorization-server — wellKnownOAuthAuthServer · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/.well-known/oauth-authorization-server — wellKnownOAuthAuthServer · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/mcp/ — mcpRedirectSlash · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `POST` https://r.jina.ai/mcp/ — mcpRedirectSlash · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `DELETE` https://r.jina.ai/mcp/ — mcpRedirectSlash · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/mcp/ — mcpRedirectSlash · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/mcp — mcpRedirect · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `POST` https://r.jina.ai/mcp — mcpRedirect · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `DELETE` https://r.jina.ai/mcp — mcpRedirect · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `HEAD` https://r.jina.ai/mcp — mcpRedirect · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/echo/{rest} — echo · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `PUT` https://r.jina.ai/echo/{rest} — echo · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `POST` https://r.jina.ai/echo/{rest} — echo · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `DELETE` https://r.jina.ai/echo/{rest} — echo · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `PATCH` https://r.jina.ai/echo/{rest} — echo · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/echo — echoAtRoot · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `PUT` https://r.jina.ai/echo — echoAtRoot · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `POST` https://r.jina.ai/echo — echoAtRoot · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `DELETE` https://r.jina.ai/echo — echoAtRoot · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `PATCH` https://r.jina.ai/echo — echoAtRoot · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/security — readerSecurityInfo · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/.well-known/http-message-signatures-directory — webBotAuthDirectory · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)
- `GET` https://r.jina.ai/bot — jinaReaderBotInfo · [reader-discovery](https://docs.jina.ai/api/reader-discovery.md)

### Search

- `GET` https://s.jina.ai/{q} — Search the web · [search](https://docs.jina.ai/api/search.md)
- `POST` https://s.jina.ai/search — Search the web (JSON body) · [search](https://docs.jina.ai/api/search.md)

### Models

- `POST` https://api.jina.ai/v1/embeddings — Embeddings · [models](https://docs.jina.ai/api/models.md)
- `POST` https://api.jina.ai/v1/rerank — Rerank · [models](https://docs.jina.ai/api/models.md)
- `GET` https://api.jina.ai/v1/models — List Models · [models](https://docs.jina.ai/api/models.md)
- `GET` https://api.jina.ai/v1/models/{model_id} — Get Model · [models](https://docs.jina.ai/api/models.md)
- `POST` https://api.jina.ai/v1/chat/completions — Chat Completions · [models](https://docs.jina.ai/api/models.md)
- `POST` https://api.jina.ai/v1/decisions — Decisions · [models](https://docs.jina.ai/api/models.md)

### Batch Embeddings

- `POST` https://api.jina.ai/v1/batch/embeddings — Create a batch embedding job · [batch](https://docs.jina.ai/api/batch.md)
- `GET` https://api.jina.ai/v1/batch/{batch_id} — Get batch job status · [batch](https://docs.jina.ai/api/batch.md)
- `DELETE` https://api.jina.ai/v1/batch/{batch_id} — Cancel a batch job · [batch](https://docs.jina.ai/api/batch.md)
- `GET` https://api.jina.ai/v1/batches — List batch jobs · [batch](https://docs.jina.ai/api/batch.md)
- `GET` https://api.jina.ai/v1/batch/{batch_id}/output — Download batch job output · [batch](https://docs.jina.ai/api/batch.md)
- `GET` https://api.jina.ai/v1/batch/{batch_id}/errors — Download batch job error file · [batch](https://docs.jina.ai/api/batch.md)
