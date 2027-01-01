# Reader discovery

Part of the [Jina AI API reference](https://docs.jina.ai/api.md).

Read a URL and get its content back in an LLM-friendly format.

#### GET https://r.jina.ai/llms.txt

**llmsTxt**

Concise Markdown index for LLMs and AI agents (llmstxt.org).

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/llms.txt

**llmsTxt**

Concise Markdown index for LLMs and AI agents (llmstxt.org).

Responses:
- `200`: OK

#### GET https://r.jina.ai/llms-full.txt

**llmsFullTxt**

Complete Markdown reference for AI agents covering endpoints, headers, MCP setup and error recovery.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/llms-full.txt

**llmsFullTxt**

Complete Markdown reference for AI agents covering endpoints, headers, MCP setup and error recovery.

Responses:
- `200`: OK

#### GET https://r.jina.ai/skill.md

**agentSkillMdLower**

Lowercase alias for SKILL.md.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/skill.md

**agentSkillMdLower**

Lowercase alias for SKILL.md.

Responses:
- `200`: OK

#### GET https://r.jina.ai/SKILL.md

**agentSkillMd**

Installable Agent Skill document (SKILL.md) for coding and research agents.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/SKILL.md

**agentSkillMd**

Installable Agent Skill document (SKILL.md) for coding and research agents.

Responses:
- `200`: OK

#### GET https://r.jina.ai/agents.md

**agentsMdLower**

Lowercase alias for AGENTS.md.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/agents.md

**agentsMdLower**

Lowercase alias for AGENTS.md.

Responses:
- `200`: OK

#### GET https://r.jina.ai/AGENTS.md

**agentsMd**

Concise integration instructions for coding agents (AGENTS.md).

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/AGENTS.md

**agentsMd**

Concise integration instructions for coding agents (AGENTS.md).

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/api-catalog

**wellKnownApiCatalog**

RFC 9727 API Catalog linkset describing this service.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/api-catalog

**wellKnownApiCatalog**

RFC 9727 API Catalog linkset describing this service.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/mcp/server-card.json

**wellKnownMcpServerCard**

MCP Server Card pointing to the official Jina AI MCP server (https://mcp.jina.ai/v1).

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/mcp/server-card.json

**wellKnownMcpServerCard**

MCP Server Card pointing to the official Jina AI MCP server (https://mcp.jina.ai/v1).

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/mcp.json

**wellKnownMcpJson**

MCP discovery manifest pointing to the official Jina AI MCP server (https://mcp.jina.ai/v1).

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/mcp.json

**wellKnownMcpJson**

MCP discovery manifest pointing to the official Jina AI MCP server (https://mcp.jina.ai/v1).

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/agent.json

**wellKnownAgentJson**

Alias for /.well-known/agent-card.json.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/agent.json

**wellKnownAgentJson**

Alias for /.well-known/agent-card.json.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/agent-card.json

**wellKnownAgentCard**

A2A Agent Card describing Jina Reader and Search capabilities.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/agent-card.json

**wellKnownAgentCard**

A2A Agent Card describing Jina Reader and Search capabilities.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/agent-skills/index.json

**wellKnownAgentSkillsIndex**

Agent Skills Discovery Index (0.2.0) listing this service skill with SHA-256 digest.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/agent-skills/index.json

**wellKnownAgentSkillsIndex**

Agent Skills Discovery Index (0.2.0) listing this service skill with SHA-256 digest.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/ai-catalog.json

**wellKnownAiCatalog**

Unified AI discovery catalog for Jina Reader, Search, MCP and companion APIs.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/ai-catalog.json

**wellKnownAiCatalog**

Unified AI discovery catalog for Jina Reader, Search, MCP and companion APIs.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/oauth-protected-resource/mcp

**wellKnownOAuthProtectedResourceMcp**

RFC 9728 OAuth Protected Resource metadata for MCP clients probing /mcp.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/oauth-protected-resource/mcp

**wellKnownOAuthProtectedResourceMcp**

RFC 9728 OAuth Protected Resource metadata for MCP clients probing /mcp.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/oauth-protected-resource

**wellKnownOAuthProtectedResource**

RFC 9728 OAuth Protected Resource metadata declaring Bearer API key authentication.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/oauth-protected-resource

**wellKnownOAuthProtectedResource**

RFC 9728 OAuth Protected Resource metadata declaring Bearer API key authentication.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/openid-configuration/mcp

**wellKnownOpenIdConfigMcp**

OIDC not-supported response for /mcp sub-path discovery.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/openid-configuration/mcp

**wellKnownOpenIdConfigMcp**

OIDC not-supported response for /mcp sub-path discovery.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/openid-configuration

**wellKnownOpenIdConfig**

OIDC not-supported response directing clients to Bearer API key authentication.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/openid-configuration

**wellKnownOpenIdConfig**

OIDC not-supported response directing clients to Bearer API key authentication.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/oauth-authorization-server/mcp

**wellKnownOAuthAuthServerMcp**

OAuth 2.1 not-supported response for /mcp sub-path discovery.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/oauth-authorization-server/mcp

**wellKnownOAuthAuthServerMcp**

OAuth 2.1 not-supported response for /mcp sub-path discovery.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/oauth-authorization-server

**wellKnownOAuthAuthServer**

Explains that OAuth 2.1 is not supported and directs clients to Bearer API key authentication.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/.well-known/oauth-authorization-server

**wellKnownOAuthAuthServer**

Explains that OAuth 2.1 is not supported and directs clients to Bearer API key authentication.

Responses:
- `200`: OK

#### GET https://r.jina.ai/mcp/

**mcpRedirectSlash**

Trailing-slash alias redirecting (308) to https://mcp.jina.ai/v1.

Responses:
- `200`: OK

#### POST https://r.jina.ai/mcp/

**mcpRedirectSlash**

Trailing-slash alias redirecting (308) to https://mcp.jina.ai/v1.

Request body (`application/json`):
- any

Responses:
- `200`: OK

#### DELETE https://r.jina.ai/mcp/

**mcpRedirectSlash**

Trailing-slash alias redirecting (308) to https://mcp.jina.ai/v1.

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/mcp/

**mcpRedirectSlash**

Trailing-slash alias redirecting (308) to https://mcp.jina.ai/v1.

Responses:
- `200`: OK

#### GET https://r.jina.ai/mcp

**mcpRedirect**

Permanent method-preserving redirect (308) to the official Jina AI MCP server (https://mcp.jina.ai/v1).

Responses:
- `200`: OK

#### POST https://r.jina.ai/mcp

**mcpRedirect**

Permanent method-preserving redirect (308) to the official Jina AI MCP server (https://mcp.jina.ai/v1).

Request body (`application/json`):
- any

Responses:
- `200`: OK

#### DELETE https://r.jina.ai/mcp

**mcpRedirect**

Permanent method-preserving redirect (308) to the official Jina AI MCP server (https://mcp.jina.ai/v1).

Responses:
- `200`: OK

#### HEAD https://r.jina.ai/mcp

**mcpRedirect**

Permanent method-preserving redirect (308) to the official Jina AI MCP server (https://mcp.jina.ai/v1).

Responses:
- `200`: OK

#### GET https://r.jina.ai/echo/{rest}

**echo**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Parameters:
- `rest` (path, any, required)

Responses:
- `200`: OK

#### PUT https://r.jina.ai/echo/{rest}

**echo**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Parameters:
- `rest` (path, any, required)

Request body (`application/json`):
- any

Responses:
- `200`: OK

#### POST https://r.jina.ai/echo/{rest}

**echo**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Parameters:
- `rest` (path, any, required)

Request body (`application/json`):
- any

Responses:
- `200`: OK

#### DELETE https://r.jina.ai/echo/{rest}

**echo**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Parameters:
- `rest` (path, any, required)

Responses:
- `200`: OK

#### PATCH https://r.jina.ai/echo/{rest}

**echo**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Parameters:
- `rest` (path, any, required)

Request body (`application/json`):
- any

Responses:
- `200`: OK

#### GET https://r.jina.ai/echo

**echoAtRoot**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Responses:
- `200`: OK

#### PUT https://r.jina.ai/echo

**echoAtRoot**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Request body (`application/json`):
- any

Responses:
- `200`: OK

#### POST https://r.jina.ai/echo

**echoAtRoot**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Request body (`application/json`):
- any

Responses:
- `200`: OK

#### DELETE https://r.jina.ai/echo

**echoAtRoot**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Responses:
- `200`: OK

#### PATCH https://r.jina.ai/echo

**echoAtRoot**

Echo back the details of the incoming HTTP request, with the Cloudflare-reported country of the client IP.

Request body (`application/json`):
- any

Responses:
- `200`: OK

#### GET https://r.jina.ai/security

**readerSecurityInfo**

For website owners and operators: anonymous access to Reader, accountability, and keeping a site safe.

Responses:
- `200`: OK

#### GET https://r.jina.ai/.well-known/http-message-signatures-directory

**webBotAuthDirectory**

Web Bot Auth key directory: the public keys Reader signs its outgoing requests with.

Responses:
- `200`: OK

#### GET https://r.jina.ai/bot

**jinaReaderBotInfo**

Describes the JinaReader bot: what it does, how to recognize it, and how it treats robots.txt.

Responses:
- `200`: OK
