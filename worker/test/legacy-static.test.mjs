import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker.js';

// Paths under test never reach the GitHub raw fetches, so no network is used.
function request(path, init = {}) {
  return worker.fetch(new Request(`https://docs.jina.ai${path}`, init), {}, {});
}

test('GET /_static/logo-black.svg redirects to jina.ai with CORS', async () => {
  const response = await request('/_static/logo-black.svg');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://jina.ai/logo-black.svg?v=1');
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
});

test('HEAD /_static/logo-black.svg redirects to jina.ai with CORS', async () => {
  const response = await request('/_static/logo-black.svg', { method: 'HEAD' });
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://jina.ai/logo-black.svg?v=1');
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
});

test('unknown /_static/* paths still return 404', async () => {
  const response = await request('/_static/nope.svg');
  assert.equal(response.status, 404);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
});

test('/robots.txt still returns the robots text', async () => {
  const response = await request('/robots.txt');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'text/plain; charset=utf-8');
  const body = await response.text();
  assert.match(body, /Sitemap: https:\/\/docs\.jina\.ai\/sitemap\.xml/);
});

test('/mcp still returns 308 to the MCP endpoint', async () => {
  const response = await request('/mcp');
  assert.equal(response.status, 308);
  assert.equal(response.headers.get('location'), 'https://mcp.jina.ai/v1');
});

test('/reader/foo still redirects 301 to https://jina.ai/reader/', async () => {
  const response = await request('/reader/foo');
  assert.equal(response.status, 301);
  assert.equal(response.headers.get('location'), 'https://jina.ai/reader/');
});

test('agent discovery files redirect 301 to canonical URLs', async () => {
  const cases = [
    ['/SKILL.md', 'https://jina.ai/SKILL.md'],
    ['/skill.md', 'https://jina.ai/SKILL.md'],
    ['/AGENTS.md', 'https://jina.ai/AGENTS.md'],
    ['/agents.md', 'https://jina.ai/AGENTS.md'],
    ['/CLAUDE.md', 'https://jina.ai/CLAUDE.md'],
    ['/claude.md', 'https://jina.ai/CLAUDE.md'],
    ['/.well-known/mcp/server-card.json', 'https://mcp.jina.ai/.well-known/mcp/server-card.json'],
    ['/.well-known/mcp.json', 'https://jina.ai/.well-known/mcp.json'],
    ['/.well-known/agent.json', 'https://jina.ai/.well-known/agent-card.json'],
    ['/.well-known/agent-card.json', 'https://jina.ai/.well-known/agent-card.json'],
    ['/.well-known/agent-skills/index.json', 'https://jina.ai/.well-known/agent-skills/index.json'],
    ['/.well-known/skills/index.json', 'https://jina.ai/.well-known/skills/index.json'],
    ['/.well-known/openapi.json', 'https://docs.jina.ai/openapi.json'],
    ['/.well-known/llms.txt', 'https://docs.jina.ai/llms.txt'],
    ['/api/index.md', 'https://docs.jina.ai/api.md'],
    ['/docs/openapi.json', 'https://docs.jina.ai/openapi.json'],
    ['/v1/openapi.json', 'https://docs.jina.ai/openapi.json'],
    ['/docs/llms.txt', 'https://docs.jina.ai/llms.txt'],
    ['/docs/llms-full.txt', 'https://docs.jina.ai/llms-full.txt'],
  ];
  for (const [path, expected] of cases) {
    const response = await request(path);
    assert.equal(response.status, 301, path);
    assert.equal(response.headers.get('location'), expected, path);
  }
  const unknown = await request('/.well-known/unknown');
  assert.equal(unknown.status, 404);
});

test('OPTIONS preflight returns CORS headers', async () => {
  const response = await request('/robots.txt', { method: 'OPTIONS' });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.equal(response.headers.get('access-control-allow-methods'), 'GET, OPTIONS');
  assert.equal(response.headers.get('access-control-allow-headers'), '*');
  assert.equal(response.headers.get('access-control-max-age'), '86400');
});

test('browser GET / fetches only api-docs/index.html and retries once on upstream 503', async () => {
  const origFetch = globalThis.fetch;
  const calls = [];
  let attempts = 0;
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    attempts += 1;
    if (attempts === 1) return new Response('upstream error', { status: 503 });
    return new Response('<html><body>Jina API Docs</body></html>', { status: 200 });
  };
  try {
    const response = await request('/', {
      headers: {
        'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/146.0.0.0',
        accept: 'text/html,application/xhtml+xml',
      },
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'text/html; charset=utf-8');
    assert.equal(response.headers.get('link'), '<https://docs.jina.ai/>; rel="canonical"');
    assert.equal(response.headers.get('x-robots-tag'), null);
    assert.equal(calls.length, 2);
    assert.ok(calls.every((u) => u.endsWith('/api-docs/index.html')), `unexpected calls: ${calls}`);
    assert.match(await response.text(), /Jina API Docs/);
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('browser GET / with Accept: text/markdown still serves meta-prompt markdown', async () => {
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.endsWith('/default')) return new Response('v16\n', { status: 200 });
    if (u.endsWith('/headers.json')) return new Response('{"x-provider":"jina-ai"}', { status: 200 });
    if (u.endsWith('/v16.txt')) return new Response('# Jina Meta Prompt', { status: 200 });
    return new Response('not found', { status: 404 });
  };
  try {
    const response = await request('/', {
      headers: {
        'user-agent': 'Mozilla/5.0 Chrome/146.0.0.0',
        accept: 'text/markdown',
      },
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8');
    assert.equal(await response.text(), '# Jina Meta Prompt');
  } finally {
    globalThis.fetch = origFetch;
  }
});

const TOPIC_SLUGS = ['reader', 'reader-read', 'reader-discovery', 'search', 'models', 'batch'];

test('topic reference pages fetch api-docs/pages/<slug>.md and serve markdown with CORS', async () => {
  const origFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    const match = String(url).match(/\/api-docs\/pages\/([a-z-]+)\.md$/);
    if (match) return new Response(`# ${match[1]} topic page\n`, { status: 200 });
    return new Response('not found', { status: 404 });
  };
  try {
    for (const slug of TOPIC_SLUGS) {
      calls.length = 0;
      const response = await request(`/api/${slug}.md`);
      assert.equal(response.status, 200, slug);
      assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8', slug);
      assert.equal(response.headers.get('cache-control'), 'public, max-age=300', slug);
      assert.equal(response.headers.get('vary'), 'User-Agent, Accept', slug);
      assert.equal(response.headers.get('access-control-allow-origin'), '*', slug);
      assert.equal(response.headers.get('access-control-allow-methods'), 'GET, OPTIONS', slug);
      assert.equal(response.headers.get('access-control-allow-headers'), '*', slug);
      assert.equal(await response.text(), `# ${slug} topic page\n`, slug);
      assert.deepEqual(calls, [`https://raw.githubusercontent.com/jina-ai/meta-prompt/refs/heads/main/api-docs/pages/${slug}.md`], slug);
    }
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('topic reference page retries once on upstream 503', async () => {
  const origFetch = globalThis.fetch;
  const calls = [];
  let attempts = 0;
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    attempts += 1;
    if (attempts === 1) return new Response('upstream error', { status: 503 });
    return new Response('# reader\n', { status: 200 });
  };
  try {
    const response = await request('/api/reader.md');
    assert.equal(response.status, 200);
    assert.equal(await response.text(), '# reader\n');
    assert.equal(calls.length, 2);
    assert.ok(calls.every((u) => u.endsWith('/api-docs/pages/reader.md')));
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('/api.md and /llms-full.txt still serve api-docs/api.md', async () => {
  const origFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url) => {
    calls.push(String(url));
    return new Response('# API index\n', { status: 200 });
  };
  try {
    for (const path of ['/api.md', '/llms-full.txt']) {
      calls.length = 0;
      const response = await request(path);
      assert.equal(response.status, 200, path);
      assert.equal(response.headers.get('content-type'), 'text/markdown; charset=utf-8', path);
      assert.equal(await response.text(), '# API index\n', path);
      assert.deepEqual(calls, ['https://raw.githubusercontent.com/jina-ai/meta-prompt/refs/heads/main/api-docs/api.md'], path);
    }
  } finally {
    globalThis.fetch = origFetch;
  }
});

test('/api exact and legacy reader paths still redirect', async () => {
  for (const [path, expected] of [
    ['/api', 'https://docs.jina.ai/'],
    ['/api/', 'https://docs.jina.ai/'],
    ['/api/reader', 'https://jina.ai/reader/'],
    ['/api/reader/', 'https://jina.ai/reader/'],
  ]) {
    const response = await request(path);
    assert.equal(response.status, 301, path);
    assert.equal(response.headers.get('location'), expected, path);
  }
});

test('sitemap.xml lists the topic reference pages', async () => {
  const response = await request('/sitemap.xml');
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('content-type'), 'application/xml; charset=utf-8');
  const body = await response.text();
  for (const path of ['/api.md', '/llms-full.txt', ...TOPIC_SLUGS.map((s) => `/api/${s}.md`)]) {
    assert.ok(body.includes(`<loc>https://docs.jina.ai${path}</loc>`), path);
  }
});
