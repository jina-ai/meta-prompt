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

test('OPTIONS preflight returns CORS headers', async () => {
  const response = await request('/robots.txt', { method: 'OPTIONS' });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('access-control-allow-origin'), '*');
  assert.equal(response.headers.get('access-control-allow-methods'), 'GET, OPTIONS');
  assert.equal(response.headers.get('access-control-allow-headers'), '*');
  assert.equal(response.headers.get('access-control-max-age'), '86400');
});
