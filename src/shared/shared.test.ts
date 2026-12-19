import { describe, expect, it } from 'vitest';
import { makeRepo, makeUser } from '../test/fakeGithub';
import { REPO_COLUMNS, USER_COLUMNS } from './export/columns';
import { csvCell, markdownCell, serialize } from './export/formats';
import { redactCredentials } from './security/redact';
import { stripCredentialParams, toSafeExternalUrl } from './security/urls';

const TOKEN = `ghp_${'a1B2'.repeat(9)}`;

describe('toSafeExternalUrl', () => {
  it('accepts http(s) and adds a missing scheme', () => {
    expect(toSafeExternalUrl('example.com')).toBe('https://example.com/');
    expect(toSafeExternalUrl(' HTTP://example.com/a ')).toBe('http://example.com/a');
  });
  it.each([null, '', '   ', 'javascript:alert(1)', 'https://user:pass@evil.test', 'http://', 'data:text/html,<b>'])('rejects %j', (value) => {
    expect(toSafeExternalUrl(value)).toBeNull();
  });
});

describe('stripCredentialParams', () => {
  it('removes every credential spelling and keeps the rest', () => {
    const { href, found } = stripCredentialParams(`https://x.test/app/?username=octo&PAT=${TOKEN}&token=b&access_token=c&raw=1#top`);
    expect(href).toBe('https://x.test/app/?username=octo&raw=1#top');
    expect(found).toBe(true);
  });
  it('leaves clean URLs alone', () => {
    expect(stripCredentialParams('https://x.test/?username=pat')).toEqual({ href: 'https://x.test/?username=pat', found: false });
  });
});

describe('redactCredentials', () => {
  it.each([TOKEN, `github_pat_${'x1_'.repeat(10)}`, `Bearer ${'z'.repeat(40)}`, `token ${'z'.repeat(40)}`])('masks %s', (secret) => {
    expect(redactCredentials(`a ${secret} b`)).toBe('a [REDACTED] b');
  });
  it('leaves ordinary text alone', () => {
    expect(redactCredentials('A token parser for ghosts')).toBe('A token parser for ghosts');
  });
});

describe('csvCell', () => {
  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '\t=1', '  =1', '\r=1', '\nx'])('neutralises %j', (value) => {
    expect(csvCell(value)).toBe(`"'${value}"`);
  });
  it('escapes quotes and keeps plain values', () => {
    expect(csvCell('say "hi", ok')).toBe('"say ""hi"", ok"');
    expect(csvCell(-5)).toBe('-5');
    expect(csvCell(null)).toBe('""');
  });
});

describe('markdownCell', () => {
  it('keeps hostile text inert and inside its cell', () => {
    expect(markdownCell('a|b\n<img src=x> [x](javascript:1) `c`')).toBe('a\\|b &lt;img src=x&gt; \\[x\\](javascript:1) \\`c\\`');
  });
  it('only links safe URLs', () => {
    expect(markdownCell('https://github.com/a|b', true)).toBe('<https://github.com/a%7Cb>');
    expect(markdownCell('javascript:alert(1)', true)).toBe('-');
    expect(markdownCell('')).toBe('-');
  });
});

describe('serialize', () => {
  const user = makeUser(1, 'octo');
  const repo = makeRepo(1, { name: '=cmd', description: `leak ${TOKEN}`, archived: true });

  it('writes each format', () => {
    expect(serialize('csv', [user], USER_COLUMNS)).toBe(
      'Username,Profile URL,Avatar URL\n"octo","https://github.com/octo","https://avatars.githubusercontent.com/u/1?v=4"',
    );
    expect(JSON.parse(serialize('json', [user], USER_COLUMNS))).toEqual([{ username: 'octo', profile_url: user.html_url, avatar_url: user.avatar_url }]);
    expect(serialize('ndjson', [user, user], USER_COLUMNS).trimEnd().split('\n').map((line) => JSON.parse(line).username)).toEqual(['octo', 'octo']);
    expect(serialize('md', [user], USER_COLUMNS).split('\n')).toHaveLength(3);
  });
  it('redacts credentials in every format', () => {
    for (const format of ['csv', 'json', 'md', 'ndjson'] as const) {
      const output = serialize(format, [repo], REPO_COLUMNS);
      expect(output).not.toContain(TOKEN);
      expect(output).toContain('REDACTED');
    }
  });
  it('keeps repository metadata and guards formula names', () => {
    expect(JSON.parse(serialize('json', [repo], REPO_COLUMNS))[0]).toMatchObject({ is_archived: true, stars: 1 });
    expect(serialize('csv', [repo], REPO_COLUMNS)).toContain(`"'=cmd"`);
  });
});


it('keeps repository export columns and distinguishes unknown fields from zero and false', () => {
  const unknown = makeRepo(1, { forks_count: undefined, fork: undefined, archived: undefined });
  const known = makeRepo(2, { forks_count: 0, fork: false, archived: false });
  const rows = JSON.parse(serialize('json', [unknown, known], REPO_COLUMNS));
  expect(rows[0]).toMatchObject({ forks: null, is_fork: null, is_archived: null });
  expect(rows[1]).toMatchObject({ forks: 0, is_fork: false, is_archived: false });
  expect(Object.keys(rows[0])).toEqual(Object.keys(rows[1]));
});
