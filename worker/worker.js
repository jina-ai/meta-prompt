const MCP_URL = 'https://mcp.jina.ai/v1';
const DOCS_ORIGIN = 'https://docs.jina.ai';
const RAW_BASE = 'https://raw.githubusercontent.com/jina-ai/meta-prompt/refs/heads/main';

const ROBOTS_TXT = `User-agent: *
Allow: /

Content-Signal: ai-train=yes, search=yes, ai-input=yes

Sitemap: ${DOCS_ORIGIN}/sitemap.xml
`;

const SITEMAP_PATHS = [
  '/',
  '/api.md',
  '/api/reader.md',
  '/api/reader-read.md',
  '/api/reader-discovery.md',
  '/api/search.md',
  '/api/models.md',
  '/api/batch.md',
  '/openapi.json',
  '/llms.txt',
  '/llms-full.txt',
];

// RFC 9727 API catalog, served as application/linkset+json.
const API_CATALOG = {
  linkset: [
    {
      anchor: `${DOCS_ORIGIN}/`,
      'service-desc': [
        { href: `${DOCS_ORIGIN}/openapi.json`, type: 'application/openapi+json' },
      ],
      'service-doc': [
        { href: `${DOCS_ORIGIN}/api.md`, type: 'text/markdown' },
        { href: `${DOCS_ORIGIN}/`, type: 'text/html' },
      ],
      'service-meta': [
        { href: `${DOCS_ORIGIN}/llms.txt`, type: 'text/plain' },
        { href: 'https://jina.ai/llms.txt', type: 'text/plain' },
      ],
    },
    {
      anchor: MCP_URL,
      'service-desc': [
        { href: MCP_URL, type: 'application/json' },
      ],
    },
  ],
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': '*',
};

// Parse Accept into media-range entries with q-values and their original order.
function parseAccept(header) {
  return header
    .split(',')
    .map((part, index) => {
      const [type, ...params] = part.trim().split(';');
      let q = 1;
      for (const param of params) {
        const [key, value] = param.trim().split('=');
        if (key && key.toLowerCase() === 'q') {
          const parsed = Number.parseFloat(value);
          q = Number.isFinite(parsed) ? parsed : 0;
        }
      }
      return { type: type.trim().toLowerCase(), q, index };
    })
    .filter((entry) => entry.type);
}

// True when the request explicitly accepts text/markdown and prefers it over text/html.
function prefersMarkdown(acceptHeader) {
  const entries = parseAccept(acceptHeader);
  const pick = (type) => entries
    .filter((entry) => entry.type === type && entry.q > 0)
    .sort((a, b) => b.q - a.q || a.index - b.index)[0];
  const markdown = pick('text/markdown');
  if (!markdown) return false;
  const html = pick('text/html');
  if (!html) return true;
  if (markdown.q !== html.q) return markdown.q > html.q;
  return markdown.index < html.index;
}

function notFound() {
  return new Response('404 Not Found\n', {
    status: 404,
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'no-store',
      ...CORS_HEADERS,
    },
  });
}

function textResponse(body, contentType, extraHeaders = {}) {
  return new Response(body, {
    headers: {
      'content-type': contentType,
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

async function fetchWithRetry(url, opts) {
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, opts);
      if (response.status < 500 || attempt === 1) {
        return response;
      }
    } catch (err) {
      lastErr = err;
      if (attempt === 1) throw err;
    }
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw lastErr;
}

export default {
  async fetch(request, env, ctx) {
    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          ...CORS_HEADERS,
          'Access-Control-Max-Age': '86400',
        }
      });
    }

    try {
      const userAgent = request.headers.get('user-agent')?.toLowerCase() || '';
      const url = new URL(request.url);
      const referrer = request.headers.get('referer') || '';
      const acceptHeader = request.headers.get('accept') || '';
      const acceptLower = acceptHeader.toLowerCase();
      const path = url.pathname;
      const isJina = referrer.includes('jina.ai');

      // Check if client explicitly requests plain text
      const wantsPlainText = acceptLower.includes('text/plain');

      // Bot detection
      const isBot = 
        userAgent.includes('bot') || 
        userAgent.includes('crawler') || 
        userAgent.includes('spider') ||
        userAgent.includes('googlebot') ||
        userAgent.includes('bingbot') ||
        userAgent.includes('baidu') ||
        userAgent.includes('twitterbot') ||
        userAgent.includes('linkedinbot') ||
        userAgent.includes('slackbot') ||
        userAgent.includes('facebookexternalhit') ||
        userAgent.includes('facebot') ||
        request.headers.get('x-purpose')?.includes('preview') ||
        request.headers.has('x-fb-curl-type') ||
        /((facebook|twitter|linkedin|slack|discord|telegram)bot|social)/i.test(userAgent);

      // Browser detection  
      const isBrowser = 
        userAgent.includes('mozilla') ||
        userAgent.includes('chrome') ||
        userAgent.includes('safari') ||
        userAgent.includes('opera') ||
        userAgent.includes('edge') ||
        userAgent.includes('firefox');

      // Machine-readable discovery and SEO endpoints.
      if (path === '/mcp' || path === '/mcp/') {
        return Response.redirect(MCP_URL, 308);
      }
      if (path === '/robots.txt') {
        return textResponse(ROBOTS_TXT, 'text/plain; charset=utf-8', {
          'cache-control': 'public, max-age=3600',
        });
      }
      if (path === '/sitemap.xml') {
        const urls = SITEMAP_PATHS
          .map((p) => `  <url><loc>${DOCS_ORIGIN}${p}</loc></url>`)
          .join('\n');
        const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
        return textResponse(sitemap, 'application/xml; charset=utf-8', {
          'cache-control': 'public, max-age=3600',
        });
      }
      if (path === '/.well-known/api-catalog') {
        return textResponse(JSON.stringify(API_CATALOG, null, 2) + '\n', 'application/linkset+json; charset=utf-8', {
          'cache-control': 'public, max-age=3600',
        });
      }
      const wellKnownRedirects = {
        '/.well-known/mcp/server-card.json': 'https://mcp.jina.ai/.well-known/mcp/server-card.json',
        '/.well-known/mcp.json': 'https://jina.ai/.well-known/mcp.json',
        '/.well-known/agent.json': 'https://jina.ai/.well-known/agent-card.json',
        '/.well-known/agent-card.json': 'https://jina.ai/.well-known/agent-card.json',
        '/.well-known/agent-skills/index.json': 'https://jina.ai/.well-known/agent-skills/index.json',
        '/.well-known/skills/index.json': 'https://jina.ai/.well-known/skills/index.json',
        '/.well-known/openapi.json': `${DOCS_ORIGIN}/openapi.json`,
        '/.well-known/llms.txt': `${DOCS_ORIGIN}/llms.txt`,
      };
      if (wellKnownRedirects[path]) {
        return Response.redirect(wellKnownRedirects[path], 301);
      }
      if (path.startsWith('/.well-known/')) {
        return notFound();
      }

      // API reference generated by api-docs/build.mjs (api.jina.ai + r.jina.ai + s.jina.ai merged).
      // /                    browsers and bots get the Scalar page (below); curl & co. still get the meta-prompt
      // /api.md              the compact index of the reference as Markdown
      // /api/<slug>.md       focused topic reference pages (reader, reader-read, reader-discovery, search, models, batch)
      // /openapi.json        merged OpenAPI spec
      // /llms.txt            the default meta-prompt as text/plain
      // /llms-full.txt       the compact index as Markdown
      // /api, /api/openapi.json  old addresses, redirected
      // /v{n} and /v{n}.txt  a specific meta-prompt version
      // Every other path returns 404.
      const apiDocsBase = (env && env.API_DOCS_BASE) || 'https://raw.githubusercontent.com/jina-ai/meta-prompt/refs/heads/main/api-docs';
      const moved = {
        '/api': '/',
        '/api/': '/',
        '/api/index.md': '/api.md',
        '/api/openapi.json': '/openapi.json',
        '/docs/openapi.json': '/openapi.json',
        '/v1/openapi.json': '/openapi.json',
        '/docs/llms.txt': '/llms.txt',
        '/docs/llms-full.txt': '/llms-full.txt',
        '/index.html': '/',
        '/favicon.ico': 'https://jina.ai/favicon.ico',
        '/reader': 'https://jina.ai/reader/',
        '/reader/': 'https://jina.ai/reader/',
        '/reader/overview': 'https://jina.ai/reader/',
        '/reader/overview/': 'https://jina.ai/reader/',
        '/reader-api': 'https://jina.ai/reader/',
        '/reader-api/': 'https://jina.ai/reader/',
        '/capabilities/reader': 'https://jina.ai/reader/',
        '/capabilities/reader/': 'https://jina.ai/reader/',
        '/advanced/reader': 'https://jina.ai/reader/',
        '/advanced/reader/': 'https://jina.ai/reader/',
        '/v1/models': 'https://api.jina.ai/v1/models',
        '/SKILL.md': 'https://jina.ai/SKILL.md',
        '/skill.md': 'https://jina.ai/SKILL.md',
        '/AGENTS.md': 'https://jina.ai/AGENTS.md',
        '/agents.md': 'https://jina.ai/AGENTS.md',
        '/CLAUDE.md': 'https://jina.ai/CLAUDE.md',
        '/claude.md': 'https://jina.ai/CLAUDE.md',
      };
      if (moved[path]) {
        return Response.redirect(new URL(moved[path], url).toString(), 301);
      }
      // Legacy static assets from the old docs site now live on jina.ai. The version query
      // picks up the live 200 even while a previously cached 404 for the bare URL expires.
      const legacyAssets = {
        '/_static/logo-black.svg': 'https://jina.ai/logo-black.svg?v=1',
      };
      if (legacyAssets[path]) {
        return new Response(null, {
          status: 301,
          headers: {
            location: legacyAssets[path],
            'cache-control': 'public, max-age=3600',
            ...CORS_HEADERS,
          },
        });
      }
      if (
        path.startsWith('/reader/') ||
        path === '/concepts/reader' ||
        path.startsWith('/concepts/reader/') ||
        path === '/learn/reader-api' ||
        path.startsWith('/learn/reader-api/') ||
        path === '/api/reader' ||
        path.startsWith('/api/reader/') ||
        path === '/http-api/reader' ||
        path.startsWith('/http-api/reader/') ||
        path === '/api/jina-reader' ||
        path.startsWith('/api/jina-reader/')
      ) {
        return Response.redirect('https://jina.ai/reader/', 301);
      }
      let apiDoc = null;
      const topicDoc = path.match(/^\/api\/(reader|reader-read|reader-discovery|search|models|batch)\.md$/);
      if (path === '/api.md') {
        apiDoc = ['api.md', 'text/markdown; charset=utf-8'];
      } else if (topicDoc) {
        apiDoc = [`pages/${topicDoc[1]}.md`, 'text/markdown; charset=utf-8'];
      } else if (path === '/openapi.json') {
        apiDoc = ['openapi.json', 'application/json; charset=utf-8'];
      } else if (path === '/llms-full.txt') {
        apiDoc = ['api.md', 'text/markdown; charset=utf-8'];
      }
      const rawFetchOpts = { cf: { cacheTtl: 300, cacheEverything: true } };

      if (apiDoc) {
        const docResponse = await fetchWithRetry(`${apiDocsBase}/${apiDoc[0]}`, rawFetchOpts);
        if (!docResponse.ok) {
          throw new Error(`Failed to fetch api-docs/${apiDoc[0]}`);
        }
        return new Response(docResponse.body, {
          headers: {
            'content-type': apiDoc[1],
            'cache-control': 'public, max-age=300',
            'vary': 'User-Agent, Accept',
            ...CORS_HEADERS,
          }
        });
      }

      // Browsers and bots hitting / get the Scalar API reference directly without three extra
      // raw.githubusercontent.com fetches for default/headers/meta-prompt that are discarded.
      if (path === '/' && !prefersMarkdown(acceptHeader) && !wantsPlainText && (isBot || isBrowser)) {
        const pageResponse = await fetchWithRetry(`${apiDocsBase}/index.html`, rawFetchOpts);
        if (!pageResponse.ok) {
          throw new Error('Failed to fetch api-docs/index.html');
        }
        return new Response(pageResponse.body, {
          headers: {
            'content-type': 'text/html; charset=utf-8',
            'cache-control': 'public, max-age=300',
            'x-content-type-options': 'nosniff',
            'link': `<${DOCS_ORIGIN}/>; rel="canonical"`,
            'vary': 'Accept, User-Agent',
            ...CORS_HEADERS,
          },
        });
      }

      // Determine version from path or get default.
      let version;
      let explicitText = false;
      const match = path.match(/^\/v(\d+)(\.txt)?$/);
      if (match) {
        version = `v${match[1]}`;
        explicitText = Boolean(match[2]);
      } else if (path === '/' || path === '/llms.txt') {
        // Fetch default version from GitHub
        const defaultVersionResponse = await fetchWithRetry(`${RAW_BASE}/default`, rawFetchOpts);
        if (!defaultVersionResponse.ok) {
          throw new Error('Failed to fetch default version');
        }
        version = (await defaultVersionResponse.text()).trim();
      } else {
        return notFound();
      }

      // Fetch headers configuration
      const headersResponse = await fetchWithRetry(`${RAW_BASE}/headers.json`, rawFetchOpts);
      if (!headersResponse.ok) {
        throw new Error('Failed to fetch headers configuration');
      }
      const headersText = await headersResponse.text();
      const staticHeaders = JSON.parse(headersText);

      // Fetch the meta prompt content
      const metaPromptResponse = await fetchWithRetry(`${RAW_BASE}/${version}.txt`, rawFetchOpts);
      if (metaPromptResponse.status === 404) {
        return notFound();
      }
      if (!metaPromptResponse.ok) {
        throw new Error(`Failed to fetch meta prompt for version ${version}`);
      }
      const metaPromptText = await metaPromptResponse.text();

      // Combine and deduplicate headers
      const commonHeaders = {
        ...staticHeaders,
        ...CORS_HEADERS,
        'x-meta-prompt-version': version,
        'x-debug-accept': acceptHeader,
        'x-debug-user-agent': userAgent,
        'x-debug-is-browser': String(isBrowser),
        'x-debug-is-bot': String(isBot),
        'x-debug-referrer': referrer,
        'x-generated-at': new Date().toISOString(),
        'vary': 'Accept, User-Agent',
      };

      // /llms.txt is always the default meta-prompt as plain text. Drop the
      // meta-prompt's noindex header because /llms.txt is listed in sitemap.xml.
      if (path === '/llms.txt') {
        const llmsHeaders = {
          ...commonHeaders,
          'content-type': 'text/plain; charset=utf-8',
          'link': `<${DOCS_ORIGIN}/llms.txt>; rel="canonical"`,
        };
        delete llmsHeaders['x-robots-tag'];
        delete llmsHeaders['x-human-access'];
        return new Response(metaPromptText, { headers: llmsHeaders });
      }

      // Explicit text/markdown request (e.g. Accept: text/markdown) on / and /v{n}.
      if (prefersMarkdown(acceptHeader)) {
        return new Response(metaPromptText, {
          headers: {
            ...commonHeaders,
            'content-type': 'text/markdown; charset=utf-8',
          }
        });
      }

      // If client explicitly requests plain text, serve it regardless of user agent
      if (wantsPlainText) {
        return new Response(metaPromptText, {
          headers: {
            'content-type': 'text/plain; charset=utf-8',
            ...commonHeaders,
          }
        });
      }

      // A .txt path is always the raw meta-prompt.
      if (explicitText) {
        return new Response(metaPromptText, {
          headers: {
            'content-type': 'text/plain; charset=utf-8',
            ...commonHeaders,
          }
        });
      }

      // Show HTML for both browsers and bots on /v{n} meta-prompt view
      if (isBot || isBrowser) {
        // Fetch HTML template
        const templateResponse = await fetchWithRetry(`${RAW_BASE}/index.html`, rawFetchOpts);
        if (!templateResponse.ok) {
          throw new Error('Failed to fetch HTML template');
        }
        let htmlTemplate = await templateResponse.text();

        // Replace placeholders in the template
        htmlTemplate = htmlTemplate
          .replace('{{VERSION}}', version !== 'index' ? ` (${version})` : '')
          .replace(/\{\{CURL_COMMAND\}\}/g, `curl docs.jina.ai${version === 'v1' ? '' : `/${version}`}`)
          .replace('{{META_PROMPT}}', metaPromptText);

        return new Response(htmlTemplate, {
          headers: {
            'content-type': 'text/html; charset=utf-8',
            ...commonHeaders,
          }
        });
      }

      // Serve plain text for programmatic requests
      return new Response(metaPromptText, {
        headers: {
          'content-type': 'text/plain; charset=utf-8',
          ...commonHeaders,
        }
      });

    } catch (error) {
      console.error('Error:', error);
      return new Response(`Error fetching Jina AI meta-prompt: ${error.message}`, { 
        status: 500,
        headers: {
          'content-type': 'text/plain',
          'x-error-description': error.message,
          'x-content-audience': 'llm'
        }
      });
    }
  },
};
