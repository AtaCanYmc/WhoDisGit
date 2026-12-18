/** Returns an absolute http(s) URL, or null when the value cannot be linked safely. */
export function toSafeExternalUrl(raw: string | null | undefined): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const url = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    const safe = (url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password;
    return safe ? url.href : null;
  } catch {
    return null;
  }
}

const CREDENTIAL_PARAMS = new Set(['pat', 'token', 'access_token']);

/** Removes credential parameters from a URL. `found` tells whether any were present. */
export function stripCredentialParams(href: string): { href: string; found: boolean } {
  const url = new URL(href);
  const names = [...url.searchParams.keys()].filter((name) => CREDENTIAL_PARAMS.has(name.toLowerCase()));
  names.forEach((name) => url.searchParams.delete(name));
  return { href: url.href, found: names.length > 0 };
}
