# Models

Part of the [Jina AI API reference](https://docs.jina.ai/api.md).

## Model List

Every model this API serves, in OpenRouter-compatible form: identifiers, input and output modalities, context lengths and prices. Read it before hardcoding a model name — the catalogue moves.

#### GET https://api.jina.ai/v1/models

**List Models**

Every model in the catalogue, with its modalities, limits and price.

Responses:
- `200`: Successful Response
- `400`: Bad Request: `INPUT_INVALID_LABELS`, `INPUT_LABEL_LIMIT_EXCEEDED`, `INPUT_MODEL_NOT_FOUND`, `INPUT_TOKEN_LIMIT_EXCEEDED`
- `401`: Unauthorized: `AUTH_INVALID_API_KEY`, `AUTH_INVALID_FORMAT`, `AUTH_MISSING_API_KEY`
- `402`: Payment Required: `AUTHZ_CREDIT_LIMIT_REACHED`, `AUTHZ_INSUFFICIENT_BALANCE`
- `403`: Forbidden: `AUTHZ_RESOURCE_LIMIT_EXCEEDED`
- `404`: Not Found: `RESOURCE_NOT_FOUND`
- `409`: Conflict: `CONFLICT_RESOURCE_BUSY`
- `422`: The request body failed schema validation. `errors` names each field.
- `429`: Too Many Requests: `RATE_CONCURRENCY_LIMIT_EXCEEDED`, `RATE_IP_LIMIT_EXCEEDED`, `RATE_REQUEST_LIMIT_EXCEEDED`, `RATE_TOKEN_LIMIT_EXCEEDED`
- `500`: Internal Server Error: `INTERNAL_ERROR`
- `503`: Service Unavailable: `SERVICE_UNAVAILABLE`
- `504`: Gateway Timeout: `SERVICE_TIMEOUT`

#### GET https://api.jina.ai/v1/models/{model_id}

**Get Model**

One model by id, in full (`jina-ai/jina-embeddings-v3`) or short
(`jina-embeddings-v3`) form.

Parameters:
- `model_id` (path, string, required)

Responses:
- `200`: Successful Response
- `400`: Bad Request: `INPUT_INVALID_LABELS`, `INPUT_LABEL_LIMIT_EXCEEDED`, `INPUT_MODEL_NOT_FOUND`, `INPUT_TOKEN_LIMIT_EXCEEDED`
- `401`: Unauthorized: `AUTH_INVALID_API_KEY`, `AUTH_INVALID_FORMAT`, `AUTH_MISSING_API_KEY`
- `402`: Payment Required: `AUTHZ_CREDIT_LIMIT_REACHED`, `AUTHZ_INSUFFICIENT_BALANCE`
- `403`: Forbidden: `AUTHZ_RESOURCE_LIMIT_EXCEEDED`
- `404`: Not Found: `RESOURCE_NOT_FOUND`
- `409`: Conflict: `CONFLICT_RESOURCE_BUSY`
- `422`: The request body failed schema validation. `errors` names each field.
- `429`: Too Many Requests: `RATE_CONCURRENCY_LIMIT_EXCEEDED`, `RATE_IP_LIMIT_EXCEEDED`, `RATE_REQUEST_LIMIT_EXCEEDED`, `RATE_TOKEN_LIMIT_EXCEEDED`
- `500`: Internal Server Error: `INTERNAL_ERROR`
- `503`: Service Unavailable: `SERVICE_UNAVAILABLE`
- `504`: Gateway Timeout: `SERVICE_TIMEOUT`

## Search Foundation Models

**Embeddings** turn text, images, audio, video and PDFs into dense vectors for semantic search, RAG, clustering and classification. Task-specific variants (`retrieval.query`, `retrieval.passage`, `text-matching`, `clustering`, `classification`) are selected per request rather than per model, and `dimensions` truncates the output where a model supports it.

**Reranking** scores a query against a candidate set and returns it reordered, which is more accurate than embedding similarity and slower — the usual shape is embeddings to retrieve, reranking to refine.

Each endpoint's `model` field lists the models it accepts.

#### POST https://api.jina.ai/v1/embeddings

**Embeddings**

Embed text, images, audio, video or PDFs as dense vectors.

`model` selects the request shape as well as the model: each one below
lists the inputs and options it accepts.

Request body (`application/json`, required):
One of 10 shapes:
- `EmbeddingsV2Request`: Jina Embeddings v2 text embedding models.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `normalized` (boolean | null, default true): If true (default), embeddings are L2-normalized to unit length.
  - `truncate` (boolean | null, default false): If true, truncates input exceeding the model's max token limit instead of returning an error.
  - `model` ("jina-embeddings-v2-base-en" | "jina-embeddings-v2-base-zh" | "jina-embeddings-v2-base-de" | "jina-embeddings-v2-base-es" | "jina-embeddings-v2-base-code", required): The embedding model to use.
  - `input` (string | TextDoc | array<string | TextDoc>, required): Text to embed: a string, `TextDoc`, or a list of items.
- `EmbeddingsV3Request`: Jina Embeddings v3 with task-specific optimization and flexible dimensions.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `normalized` (boolean | null, default true): If true (default), embeddings are L2-normalized to unit length.
  - `truncate` (boolean | null, default false): If true, truncates input exceeding the model's max token limit instead of returning an error.
  - `model` (string, required): The embedding model to use.
  - `input` (string | TextDoc | array<string | TextDoc>, required): Text to embed: a string, `TextDoc`, or a list of items.
  - `task` ("retrieval.query" | "retrieval.passage" | "text-matching" | "classification" | "separation" | null): Task optimization: `retrieval.query` for queries, `retrieval.passage` for documents, `text-matching` for similarity, `classification`, or `separation` for clustering.
  - `late_chunking` (boolean | null): If true, concatenates all inputs and processes as one sequence before splitting. Useful for context across chunks.
  - `dimensions` (integer | null): Number of dimensions for the output embedding. Range: 1-1024.
- `EmbeddingsV4Request`: Jina Embeddings v4 multimodal model for text, images, and PDFs.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `model` (string, required): The embedding model to use.
  - `input` (string | TextDoc | ImageDoc | PDFDoc | array<string | TextDoc | ImageDoc>, required): Content to embed: a string, `TextDoc`, `ImageDoc`, `PDFDoc`, or a list of items. PDFs must be sent individually. Images up to 8MB; PDFs up to 8MB.
  - `truncate` (boolean | null, default false): If true, truncates input exceeding the model's max token limit instead of returning an error.
  - `late_chunking` (boolean | null): If true, concatenates all text inputs and processes as one sequence before splitting. Only works with text.
  - `dimensions` (integer | null): Number of dimensions for the output embedding. Range: 1-2048.
  - `task` ("text-matching" | "retrieval.query" | "retrieval.passage" | "code.query" | "code.passage" | null, default "text-matching"): Task optimization: `text-matching` (default), `retrieval.query`, `retrieval.passage`, `code.query`, or `code.passage`.
  - `return_multivector` (boolean | null, default false): If true, returns one embedding per token. Cannot be used with `dimensions`.
  - `return_tokenized_input` (boolean | null, default false): If true, returns tokens alongside multi-vector embeddings. Requires `return_multivector=true`.
- `EmbeddingsV5Request`: Jina Embeddings v5, with task-specific adapters and truncatable dimensions.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `normalized` (boolean | null, default true): If true (default), embeddings are L2-normalized to unit length.
  - `truncate` (boolean | null, default false): If true, truncates input exceeding the model's max token limit instead of returning an error.
  - `model` ("jina-embeddings-v5-text-nano" | "jina-embeddings-v5-text-small" | "jina-embeddings-v5-omni-small" | "jina-embeddings-v5-omni-nano" | "jina-embeddings-v5.1-omni-small" | "jina-embeddings-v5.1-omni-nano", required): The embedding model to use.
  - `input` (string | TextDoc | ImageDoc | VideoDoc | AudioDoc | PDFDoc | array<string | TextDoc | ImageDoc | VideoDoc | AudioDoc | MergedContentGroup>, required): Content to embed: a string, `TextDoc`, `ImageDoc`, `VideoDoc`, `AudioDoc`, `PDFDoc`, or a list of these. A list item may also be a `{content: [...]}` group, fused into one embedding. A PDF must be sent on its own, not inside a list.
  - `task` ("retrieval.query" | "retrieval.passage" | "text-matching" | "clustering" | "classification" | null, default "text-matching"): Task optimization: `retrieval.query` for queries, `retrieval.passage` for documents, `text-matching` for similarity, `clustering`, or `classification`.
  - `dimensions` (integer | null): Number of dimensions for the output embedding. Range: 1-1024.
- `CodeEmbeddings500MRequest`: Code embeddings (0.5b) for search over source, and between source and prose.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `model` (string, required): The code embedding model to use.
  - `input` (string | TextDoc | array<string | TextDoc>, required): Code or text to embed: a string, `TextDoc`, or a list of items.
  - `truncate` (boolean | null, default false): If true, truncates input exceeding the model's max token limit instead of returning an error.
  - `dimensions` (integer | null): Number of dimensions for the output embedding. Range: 1-896.
  - `task` ("nl2code.query" | "nl2code.passage" | "qa.query" | "qa.passage" | "code2code.query" | "code2code.passage" | "code2nl.query" | "code2nl.passage" | "code2completion.query" | "code2completion.passage" | null, default "nl2code.query"): Task type: `nl2code`, `qa`, `code2code`, `code2nl`, or `code2completion`. Use `.query` for queries, `.passage` for documents.
- `CodeEmbeddings1500MRequest`: Code embeddings (1.5b) for search over source, and between source and prose.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `model` (string, required): The code embedding model to use.
  - `input` (string | TextDoc | array<string | TextDoc>, required): Code or text to embed: a string, `TextDoc`, or a list of items.
  - `truncate` (boolean | null, default false): If true, truncates input exceeding the model's max token limit instead of returning an error.
  - `dimensions` (integer | null): Number of dimensions for the output embedding. Range: 1-1536.
  - `task` ("nl2code.query" | "nl2code.passage" | "qa.query" | "qa.passage" | "code2code.query" | "code2code.passage" | "code2nl.query" | "code2nl.passage" | "code2completion.query" | "code2completion.passage" | null, default "nl2code.query"): Task type: `nl2code`, `qa`, `code2code`, `code2nl`, or `code2completion`. Use `.query` for queries, `.passage` for documents.
- `ClipV1Request`: CLIP v1 multimodal model for images and text in a shared vector space.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `normalized` (boolean | null, default true): If true (default), embeddings are L2-normalized to unit length.
  - `truncate` (boolean | null, default false): If true, truncates input exceeding the model's max token limit instead of returning an error.
  - `model` (string, required): The CLIP model to use.
  - `input` (string | TextDoc | ImageDoc | PDFDoc | array<string | TextDoc | ImageDoc>, required): Content to embed: a string, `TextDoc`, `ImageDoc`, `PDFDoc`, or a list of items. PDFs must be sent individually. Images up to 8MB.
- `ClipV2Request`: CLIP v2 with Matryoshka representation learning for flexible dimensions.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `normalized` (boolean | null, default true): If true (default), embeddings are L2-normalized to unit length.
  - `truncate` (boolean | null, default false): If true, truncates input exceeding the model's max token limit instead of returning an error.
  - `model` (string, required): The CLIP model to use.
  - `input` (string | TextDoc | ImageDoc | PDFDoc | array<string | TextDoc | ImageDoc>, required): Content to embed: a string, `TextDoc`, `ImageDoc`, `PDFDoc`, or a list of items. PDFs must be sent individually. Images up to 8MB.
  - `task` (string | null): Set to `retrieval.query` to optimize for search queries. Leave unset for documents.
  - `dimensions` (integer | null): Number of dimensions for the output embedding. Range: 1-1024.
- `ColbertV1Request`: ColBERT v1 for token-level late interaction retrieval.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `model` (string, required): The ColBERT model to use.
  - `input` (string | TextDoc | array<string | TextDoc>, required): Text to embed: a string, `TextDoc`, or a list of items.
  - `input_type` ("query" | "document" | null, default "document"): Role of the input: `query` for search queries, `document` for passages.
- `ColbertV2Request`: ColBERT v2 with Matryoshka representation learning for flexible dimensions.
  - `embedding_type` ("float" | "base64" | "binary" | "ubinary" | array<"float" | "base64" | "binary" | "ubinary"> | null): Output encoding format: `float`, `base64`, `binary`, `ubinary`, or a list of these.
  - `model` (string, required): The ColBERT model to use.
  - `input` (string | TextDoc | array<string | TextDoc>, required): Text to embed: a string, `TextDoc`, or a list of items.
  - `input_type` ("query" | "document" | null, default "document"): Role of the input: `query` for search queries, `document` for passages.
  - `dimensions` (64 | 96 | 128 | null): Dimensions per token: `64`, `96`, or `128`. Defaults to 128.

Responses:
- `200`: Successful Response
- `400`: Bad Request: `INPUT_INVALID_LABELS`, `INPUT_LABEL_LIMIT_EXCEEDED`, `INPUT_MODEL_NOT_FOUND`, `INPUT_TOKEN_LIMIT_EXCEEDED`
- `401`: Unauthorized: `AUTH_INVALID_API_KEY`, `AUTH_INVALID_FORMAT`, `AUTH_MISSING_API_KEY`
- `402`: Payment Required: `AUTHZ_CREDIT_LIMIT_REACHED`, `AUTHZ_INSUFFICIENT_BALANCE`
- `403`: Forbidden: `AUTHZ_RESOURCE_LIMIT_EXCEEDED`
- `404`: Not Found: `RESOURCE_NOT_FOUND`
- `409`: Conflict: `CONFLICT_RESOURCE_BUSY`
- `422`: The request body failed schema validation. `errors` names each field.
- `429`: Too Many Requests: `RATE_CONCURRENCY_LIMIT_EXCEEDED`, `RATE_IP_LIMIT_EXCEEDED`, `RATE_REQUEST_LIMIT_EXCEEDED`, `RATE_TOKEN_LIMIT_EXCEEDED`
- `500`: Internal Server Error: `INTERNAL_ERROR`
- `503`: Service Unavailable: `SERVICE_UNAVAILABLE`
- `504`: Gateway Timeout: `SERVICE_TIMEOUT`

#### POST https://api.jina.ai/v1/rerank

**Rerank**

Score documents against a query and return them reordered.

Results come back sorted by `relevance_score`, each carrying the index
it held in the request so the caller can map them back.

Request body (`application/json`, required):
One of 3 shapes:
- `TextRerankerRequest`: Pointwise text reranker: scores each document against the query.
  - `query` (string, required): The search query to rank documents against.
  - `top_n` (integer | null): Number of top results to return. If not set, returns all documents.
  - `return_documents` (boolean | null, default true): If true (default), includes document content in each result.
  - `model` ("jina-reranker-v2-base-multilingual" | "jina-reranker-v1-tiny-en" | "jina-reranker-v1-turbo-en" | "jina-reranker-v1-base-en" | "jina-colbert-v1-en" | "jina-colbert-v2", required): The reranking model to use.
  - `documents` (array<string | TextDoc>, required): Documents to rank: strings or `TextDoc` objects.
- `RerankerM0Request`: Multimodal reranker: the query and the documents may each be text or an image.
  - `query` (string | ImageDoc, required): The query to rank documents against: a text string, or an image object (`{"image": <url|base64>}`) for a visual query.
  - `top_n` (integer | null): Number of top results to return. If not set, returns all documents.
  - `return_documents` (boolean | null, default true): If true (default), includes document content in each result.
  - `model` (string, required): The multimodal reranking model to use.
  - `documents` (array<string | TextDoc | ImageDoc>, required): Documents to rank: strings, `TextDoc`, or `ImageDoc` objects.
- `RerankerV3Request`: Listwise multilingual reranker: scores the candidate set as a whole rather than one document at a time.
  - `query` (string, required): The search query to rank documents against.
  - `top_n` (integer | null): Number of top results to return. If not set, returns all documents.
  - `return_documents` (boolean | null, default true): If true (default), includes document content in each result.
  - `model` ("jina-reranker-v3" | "jina-reranker-v3.5", required): The reranking model to use.
  - `documents` (array<string | TextDoc>, required): Documents to rank: strings or `TextDoc` objects.
  - `max_doc_length` (integer | null): Maximum tokens per document (1-8192). Omit to use the model's default (2048 for jina-reranker-v3, 8192 for jina-reranker-v3.5).
  - `return_embeddings` (boolean | null): If true, returns the document embedding alongside the relevance score.

Responses:
- `200`: Successful Response
- `400`: Bad Request: `INPUT_INVALID_LABELS`, `INPUT_LABEL_LIMIT_EXCEEDED`, `INPUT_MODEL_NOT_FOUND`, `INPUT_TOKEN_LIMIT_EXCEEDED`
- `401`: Unauthorized: `AUTH_INVALID_API_KEY`, `AUTH_INVALID_FORMAT`, `AUTH_MISSING_API_KEY`
- `402`: Payment Required: `AUTHZ_CREDIT_LIMIT_REACHED`, `AUTHZ_INSUFFICIENT_BALANCE`
- `403`: Forbidden: `AUTHZ_RESOURCE_LIMIT_EXCEEDED`
- `404`: Not Found: `RESOURCE_NOT_FOUND`
- `409`: Conflict: `CONFLICT_RESOURCE_BUSY`
- `422`: The request body failed schema validation. `errors` names each field.
- `429`: Too Many Requests: `RATE_CONCURRENCY_LIMIT_EXCEEDED`, `RATE_IP_LIMIT_EXCEEDED`, `RATE_REQUEST_LIMIT_EXCEEDED`, `RATE_TOKEN_LIMIT_EXCEEDED`
- `500`: Internal Server Error: `INTERNAL_ERROR`
- `503`: Service Unavailable: `SERVICE_UNAVAILABLE`
- `504`: Gateway Timeout: `SERVICE_TIMEOUT`

## Generative Models

Document transcription over the OpenAI chat completions schema. Point any OpenAI-compatible client at the server URL above with `/v1` appended, set `model`, and send a page image; the response is the page as text or markdown, tables and layout preserved.

`stream: true` returns server-sent events. `response_format` with a `json_schema` constrains the output to that schema instead of prose. Parameters outside the supported set are accepted and ignored rather than rejected, so an SDK-generated payload always works.

#### POST https://api.jina.ai/v1/chat/completions

**Chat Completions**

Transcribe a document image. Send the page as an `image_url` content part and the reply is its text; `response_format` with a `json_schema` constrains that to a schema instead.

Request body (`application/json`, required):
- `messages` (array<ChatMessage>, required)
  - `role` ("system" | "developer" | "user" | "assistant", required)
  - `content` (string | array<TextContentPart | ImageContentPart> | null)
- `model` (string, required): The model to use.
- `stream` (boolean, default false)
- `stream_options` (StreamOptions | null)
- `max_completion_tokens` (integer | null)
- `temperature` (number | null)
- `top_p` (number | null)
- `presence_penalty` (number | null)
- `frequency_penalty` (number | null)
- `stop` (string | array<string> | null)
- `seed` (integer | null)
- `logprobs` (boolean | null)
- `top_logprobs` (integer | null)
- `logit_bias` (object | null)
- `response_format` (ResponseFormatText | ResponseFormatJSONObject | ResponseFormatJSONSchema | null)

Responses:
- `200`: An OpenAI chat completion, or a stream of `chat.completion.chunk` events when `stream` is true.
- `400`: Bad Request: `INPUT_INVALID_LABELS`, `INPUT_LABEL_LIMIT_EXCEEDED`, `INPUT_MODEL_NOT_FOUND`, `INPUT_TOKEN_LIMIT_EXCEEDED`
- `401`: Unauthorized: `AUTH_INVALID_API_KEY`, `AUTH_INVALID_FORMAT`, `AUTH_MISSING_API_KEY`
- `402`: Payment Required: `AUTHZ_CREDIT_LIMIT_REACHED`, `AUTHZ_INSUFFICIENT_BALANCE`
- `403`: Forbidden: `AUTHZ_RESOURCE_LIMIT_EXCEEDED`
- `404`: Not Found: `RESOURCE_NOT_FOUND`
- `409`: Conflict: `CONFLICT_RESOURCE_BUSY`
- `422`: The request body failed schema validation. `errors` names each field.
- `429`: Too Many Requests: `RATE_CONCURRENCY_LIMIT_EXCEEDED`, `RATE_IP_LIMIT_EXCEEDED`, `RATE_REQUEST_LIMIT_EXCEEDED`, `RATE_TOKEN_LIMIT_EXCEEDED`
- `500`: Internal Server Error: `INTERNAL_ERROR`
- `503`: Service Unavailable: `SERVICE_UNAVAILABLE`
- `504`: Gateway Timeout: `SERVICE_TIMEOUT`

## Decision Models

Ask named questions about one state and get a probability for every option. A question is a `choice` among named options, a `noul` (a yes/no question), or a `score` against criteria; one request can ask many, and the answers come back under the same names.

The request and response follow the System One schema, and the same endpoint also answers at `POST /v1/systemone`, the path typesafe-sdk calls: an SDK client works by pointing its base URL here and setting `model` to `jina-decision-v1`. Only `usage.input_tokens` is billed, counting the state once per request plus each question's own text; output tokens are free.

#### POST https://api.jina.ai/v1/decisions

**Decisions**

Answer named `choice`, `noul` (yes/no) and `score` questions about one state, with a probability for every option.

Request body (`application/json`, required):
- `state` (string | object | array<any>, required)
- `model` (string, required): The model to use.
- `questions` (object, required)

Responses:
- `200`: Successful Response
- `400`: Bad Request: `INPUT_INVALID_LABELS`, `INPUT_LABEL_LIMIT_EXCEEDED`, `INPUT_MODEL_NOT_FOUND`, `INPUT_TOKEN_LIMIT_EXCEEDED`
- `401`: Unauthorized: `AUTH_INVALID_API_KEY`, `AUTH_INVALID_FORMAT`, `AUTH_MISSING_API_KEY`
- `402`: Payment Required: `AUTHZ_CREDIT_LIMIT_REACHED`, `AUTHZ_INSUFFICIENT_BALANCE`
- `403`: Forbidden: `AUTHZ_RESOURCE_LIMIT_EXCEEDED`
- `404`: Not Found: `RESOURCE_NOT_FOUND`
- `409`: Conflict: `CONFLICT_RESOURCE_BUSY`
- `422`: The request body failed schema validation. `errors` names each field.
- `429`: Too Many Requests: `RATE_CONCURRENCY_LIMIT_EXCEEDED`, `RATE_IP_LIMIT_EXCEEDED`, `RATE_REQUEST_LIMIT_EXCEEDED`, `RATE_TOKEN_LIMIT_EXCEEDED`
- `500`: Internal Server Error: `INTERNAL_ERROR`
- `503`: Service Unavailable: `SERVICE_UNAVAILABLE`
- `504`: Gateway Timeout: `SERVICE_TIMEOUT`
