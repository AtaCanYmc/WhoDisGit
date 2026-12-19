import type { Language } from '../i18n/translations';

export const formatNumber = (value: number, lang: Language): string => new Intl.NumberFormat(lang).format(value);

/** A difference with its sign. */
export const formatChange = (value: number, lang: Language): string => `${value > 0 ? '+' : value < 0 ? '−' : ''}${formatNumber(Math.abs(value), lang)}`;

/** Counts for screens: "—" means unknown and "≥" a lower bound. Neither may ever read as an exact number. */
export function formatCount(value: number | null | undefined, lang: Language, exact = true): string {
  if (value === null || value === undefined) return '—';
  return exact ? formatNumber(value, lang) : `≥ ${formatNumber(value, lang)}`;
}
