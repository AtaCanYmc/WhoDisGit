import { stripCredentialParams } from '../shared/security/urls';

export interface UrlState {
  username: string;
  raw: boolean;
}

export function readUrlState(search: string): UrlState {
  const params = new URLSearchParams(search);
  return {
    username: (params.get('username') ?? params.get('user') ?? '').trim(),
    raw: ['1', 'true'].includes(params.get('raw') ?? ''),
  };
}

/** Drops credentials from the address bar and history without reading them. Returns whether any were found. */
export function scrubCredentialUrl(): boolean {
  const { href, found } = stripCredentialParams(window.location.href);
  if (found) window.history.replaceState(window.history.state, '', href);
  return found;
}

export function removeRawParam(): void {
  const url = new URL(window.location.href);
  url.searchParams.delete('raw');
  window.history.pushState({}, '', url);
}
