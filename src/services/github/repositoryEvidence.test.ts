import { describe, expect, it, vi } from 'vitest';
import { makeRepo } from '../../test/fakeGithub';
import { createGithubClient } from './client';
import { getRepositoryEvidence, parseLicense, parseReadme } from './repositoryEvidence';

const base64 = (text: string): string => btoa(Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join(''));
const readme = (text: string, overrides = {}) => ({ name: 'README.md', size: text.length, encoding: 'base64', content: base64(text), ...overrides });
const mit = { license: { spdx_id: 'MIT', name: 'MIT License' }, content: 'c2VjcmV0' };

describe('parseReadme', () => {
  it('counts headings and code blocks, also in other scripts', () => {
    expect(parseReadme(readme('# Başlık\r\ntext\n## Two\n#hashtag\n```sh\n# a comment\n```\n~~~\n# more\n```\n~~~\n### 三'))).toMatchObject({ outline: { headings: 3, codeBlocks: 2 } });
    expect(parseReadme(readme(''))).toEqual({ bytes: 0, outline: { headings: 0, codeBlocks: 0 } });
  });

  it('counts underlined headings, but no rules, lists, tables or metadata', () => {
    const headingsOf = (text: string) => parseReadme(readme(text)).outline?.headings;
    expect(headingsOf('Overview\n========\n\nUsage\n-----\n')).toBe(2);
    expect(headingsOf('Two lines\nof text\n---\n---\n')).toBe(1);
    expect(headingsOf('text\n\n---\n\n- item\n---\n> quote\n---\n1. one\n---\n| a |\n---\n# Title\n---\n')).toBe(1);
    expect(headingsOf('```\nUsage\n-----\n```\n---\n')).toBe(0);
    expect(headingsOf('    code\n---\n')).toBe(0);
    expect(headingsOf('---\ntitle: x\n---\nReal\n===\n')).toBe(1);
  });

  it('counts nothing inside of HTML blocks and comments', () => {
    const outlineOf = (text: string) => parseReadme(readme(text)).outline;
    expect(outlineOf('<!--\nHidden\n---\n\n# Hidden\n```\n-->\n# Real\n')).toEqual({ headings: 1, codeBlocks: 0 });
    expect(outlineOf('<pre>\nUsage\n-----\n\n# no\n</pre>\n# Real\n')).toEqual({ headings: 1, codeBlocks: 0 });
    expect(outlineOf('<div align="center">\nText\n---\n\n# Real\n\n</div>\n')).toEqual({ headings: 1, codeBlocks: 0 });
    expect(outlineOf('<!-- short -->\nReal\n---\n')).toEqual({ headings: 1, codeBlocks: 0 });
    // Browsers also end a comment here.
    expect(outlineOf('<!--\nHidden\n--!>\n# Real\n')).toEqual({ headings: 1, codeBlocks: 0 });
    expect(outlineOf('<b>Bold</b> title\n===\n')).toEqual({ headings: 1, codeBlocks: 0 });
    expect(outlineOf('```html\n<!--\n```\n# Real\n')).toEqual({ headings: 1, codeBlocks: 1 });
  });

  it('returns only counts for hostile markup', () => {
    const facts = parseReadme(readme('# <img src=x onerror=alert(1)>\n<script>alert(1)</script>\n[x](javascript:alert(1))'));
    expect(facts.outline).toEqual({ headings: 1, codeBlocks: 0 });
    expect(JSON.stringify(facts)).not.toContain('alert');
  });

  it('reads long lines and unclosed blocks in linear time', () => {
    const start = performance.now();
    expect(parseReadme(readme(`${'#'.repeat(60_000)}\n${' '.repeat(60_000)}\n${'`'.repeat(60_000)}\n# x`)).outline).toEqual({ headings: 0, codeBlocks: 1 });
    expect(performance.now() - start).toBeLessThan(1000);
  });

  it('does not read files that are too large, not Markdown or broken', () => {
    expect(parseReadme(readme('# x', { size: 300_000 }))).toEqual({ bytes: 300_000, outline: null });
    expect(parseReadme(readme('# x', { size: 5_000_000, encoding: 'none', content: '' })).outline).toBeNull();
    expect(parseReadme(readme('# x', { content: 'A'.repeat(400_000) })).outline).toBeNull();
    expect(parseReadme(readme('# x', { name: 'README.rst' })).outline).toBeNull();
    expect(parseReadme(readme('# x', { content: '%%%' })).outline).toBeNull();
    for (const value of [null, [], {}, { size: -1 }, { size: '5' }]) expect(() => parseReadme(value)).toThrow('invalid_response');
  });
});

describe('parseLicense', () => {
  it('names a recognized license and no other', () => {
    expect(parseLicense(mit)).toEqual({ name: 'MIT License' });
    expect(parseLicense({ license: { spdx_id: 'ISC' } })).toEqual({ name: 'ISC' });
    expect(parseLicense({ license: { spdx_id: 'NOASSERTION', name: 'Other' } })).toEqual({ name: null });
    expect(parseLicense({ license: { spdx_id: null, name: 'Other' } })).toEqual({ name: null });
    expect(parseLicense({ license: null })).toEqual({ name: null });
    expect(parseLicense({ license: { spdx_id: 'X', name: 'x'.repeat(5000) } }).name).toHaveLength(100);
    expect(() => parseLicense('MIT')).toThrow('invalid_response');
  });
});

describe('getRepositoryEvidence', () => {
  const setup = (respond: (path: string) => Response) => {
    const send = vi.fn((url: unknown, init?: RequestInit) => {
      void init;
      return Promise.resolve(respond(new URL(String(url)).pathname));
    });
    return { send, client: createGithubClient({ fetch: send as unknown as typeof fetch, sleep: async () => {} }) };
  };
  const load = (client: ReturnType<typeof createGithubClient>, signal = new AbortController().signal) => getRepositoryEvidence(client, 'octo', makeRepo(1, { name: 'a' }), signal);
  const ok = (path: string): Response => Response.json(path.endsWith('/readme') ? readme('# Hi') : mit, { headers: { etag: '"1"' } });

  it('asks for the two files of the selected repository and keeps neither of them', async () => {
    const { client, send } = setup(ok);
    expect(await load(client)).toMatchObject({ readme: { state: 'found', facts: { outline: { headings: 1 } } }, license: { state: 'found', facts: { name: 'MIT License' } } });
    expect(send.mock.calls.map(([url]) => url)).toEqual(['https://api.github.com/repos/octo/a/readme', 'https://api.github.com/repos/octo/a/license']);
    await load(client);
    // A kept response would be asked for again with its ETag.
    for (const [, init] of send.mock.calls) expect(init?.headers).not.toHaveProperty('If-None-Match');
  });

  it('tells a missing file from one that could not be read', async () => {
    const { client } = setup((path) => new Response('{}', { status: path.endsWith('/readme') ? 404 : 403 }));
    expect(await load(client)).toMatchObject({ readme: { state: 'missing' }, license: { state: 'unknown', error: { kind: 'forbidden' } } });
  });

  it('keeps some requests in reserve', async () => {
    const quota = (remaining: number) => ({ headers: { 'x-ratelimit-remaining': String(remaining), 'x-ratelimit-reset': '4102444800' } });
    const { client, send } = setup(() => Response.json(mit, quota(6)));
    await client.get('/users/octo');
    await expect(load(client)).rejects.toMatchObject({ kind: 'rate_limited', resetAt: 4102444800 });
    expect(send).toHaveBeenCalledOnce();
  });

  it('stops when it is cancelled', async () => {
    const controller = new AbortController();
    controller.abort();
    await expect(load(setup(ok).client, controller.signal)).rejects.toThrow('cancelled');
  });
});
