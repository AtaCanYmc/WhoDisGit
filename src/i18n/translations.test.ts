import { describe, expect, it } from 'vitest';
import { errorText } from '../features/analysis/errorText';
import type { AnalysisError } from '../features/analysis/useAnalysis';
import { translations } from '../test/translations';
import { loadWorkspaceTexts, type Language } from './translations';

const languages = Object.keys(translations) as Language[];

describe.each(languages)('%s', (language) => {
  it('fills every placeholder and leaves no text empty', () => {
    for (const [key, value] of Object.entries(translations[language])) {
      if (typeof value === 'string') {
        expect(value.trim(), key).not.toBe('');
        continue;
      }
      const args = Array.from({ length: value.length }, (_, index) => 7001 + index);
      const text = (value as (...values: unknown[]) => string)(...args);
      for (const argument of args) expect(text, key).toContain(String(argument));
    }
  });

  it('gives each failure its own explanation', () => {
    const kinds: AnalysisError['kind'][] = ['missing_username', 'not_found', 'unauthorized', 'forbidden', 'rate_limited', 'network', 'server'];
    const titles = kinds.map((kind) => errorText({ kind, status: null, resetAt: 1 }, 'octo', language, translations[language]).title);
    expect(new Set(titles).size).toBe(kinds.length);
  });

  it('reads correctly for one and for many', () => {
    const t = translations[language];
    // Turkish nouns stay singular after a number. In the other languages the label comes first.
    if (language === 'tr') return expect(t.repoStars('1')).toBe('1 yıldız');
    for (const text of [t.repoStars('1'), t.repoForks('1'), t.accountsShown('1', '1'), t.reposShown('1', '1')]) expect(text).toMatch(/^\p{L}[^\d]*: 1/u);
  });

  it('writes the reset time of the limit the way the language does', () => {
    const resetAt = Date.UTC(2026, 0, 5, 18, 30) / 1000;
    const { message } = errorText({ kind: 'rate_limited', status: 403, resetAt }, 'octo', language, translations[language]);
    expect(message).toContain(new Intl.DateTimeFormat(language, { timeStyle: 'short' }).format(new Date(resetAt * 1000)));
  });
});

it('reuses an in-flight workspace translation load for concurrent callers', async () => {
  const first = loadWorkspaceTexts('en');
  const second = loadWorkspaceTexts('en');
  expect(second).toBe(first);
  await first;
});
