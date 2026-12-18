import { describe, expect, it } from 'vitest';
import { errorText } from '../features/analysis/errorText';
import type { AnalysisError } from '../features/analysis/useAnalysis';
import { translations, type Language } from './translations';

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
    const titles = kinds.map((kind) => errorText({ kind, status: null, resetAt: 1 }, 'octo', translations[language]).title);
    expect(new Set(titles).size).toBe(kinds.length);
  });
});
