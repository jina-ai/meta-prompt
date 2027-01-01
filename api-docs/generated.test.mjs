import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = fileURLToPath(new URL('.', import.meta.url));
const PAGES = join(DIR, 'pages');
const MAX_CHARS = 100000;
const METHODS = ['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace'];
const TOPICS = ['reader', 'reader-read', 'reader-discovery', 'search', 'models', 'batch'];

const read = (name) => readFileSync(join(DIR, name), 'utf8');
const spec = JSON.parse(read('openapi.json'));

// Same server resolution as serverOf() in api-docs/build.mjs.
function serverOf(item, op) {
  return ((op.servers && op.servers[0].url) || (item.servers && item.servers[0].url) || spec.servers[0].url).replace(/\/$/, '');
}

function visibleOperations() {
  const operations = [];
  for (const [path, item] of Object.entries(spec.paths)) {
    for (const method of METHODS) {
      const op = item[method];
      if (!op || op['x-scalar-ignore']) continue;
      operations.push({ method: method.toUpperCase(), url: serverOf(item, op) + path });
    }
  }
  return operations;
}

function headings(markdown) {
  const found = [];
  for (const line of markdown.split('\n')) {
    const match = /^#### ([A-Z]+) (\S+)\s*$/.exec(line);
    if (match) found.push({ method: match[1], url: match[2] });
  }
  return found;
}

function indexLineMatches(line, { method, url }) {
  const prefix = `- \`${method}\` ${url}`;
  if (!line.startsWith(prefix)) return false;
  return line.length === prefix.length || line[prefix.length] === ' ';
}

test('api.md and every topic page stay at or below 100,000 characters', () => {
  const files = ['api.md', ...readdirSync(PAGES).filter((name) => name.endsWith('.md')).sort().map((name) => join('pages', name))];
  for (const file of files) {
    const length = read(file).length;
    assert.ok(length <= MAX_CHARS, `${file} is ${length} characters, limit is ${MAX_CHARS}`);
  }
});

test('the six topic pages exist and api.md links all of them', () => {
  const api = read('api.md');
  for (const slug of TOPICS) {
    const file = join(PAGES, `${slug}.md`);
    assert.ok(readdirSync(PAGES).includes(`${slug}.md`), `missing api-docs/pages/${slug}.md`);
    assert.ok(readFileSync(file, 'utf8').length > 0, `empty api-docs/pages/${slug}.md`);
    assert.ok(api.includes(`https://docs.jina.ai/api/${slug}.md`), `api.md does not link https://docs.jina.ai/api/${slug}.md`);
  }
});

test('every visible operation appears in exactly one topic page heading', () => {
  const operations = visibleOperations();
  assert.ok(operations.length > 0, 'no visible operations found in openapi.json');
  const pageFiles = readdirSync(PAGES).filter((name) => name.endsWith('.md')).sort();
  const seen = new Map();
  let total = 0;
  for (const file of pageFiles) {
    for (const heading of headings(readFileSync(join(PAGES, file), 'utf8'))) {
      const key = `${heading.method} ${heading.url}`;
      const list = seen.get(key) || [];
      list.push(file);
      seen.set(key, list);
      total++;
    }
  }
  for (const op of operations) {
    const key = `${op.method} ${op.url}`;
    const pages = seen.get(key) || [];
    assert.equal(pages.length, 1, `${key} appears ${pages.length} times in topic page headings${pages.length ? ` (${pages.join(', ')})` : ''}`);
  }
  assert.equal(total, operations.length, 'topic pages contain unexpected headings not tied to visible operations');
});

test('api.md contains an index line for every visible operation', () => {
  const lines = read('api.md').split('\n');
  for (const op of visibleOperations()) {
    const matches = lines.filter((line) => indexLineMatches(line, op));
    assert.ok(matches.length >= 1, `api.md index is missing ${op.method} ${op.url}`);
  }
});
