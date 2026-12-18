const TOKEN_PATTERN = /\b(?:gh[a-z]_\w{10,}|github_pat_\w{10,})|\b(?:bearer|token)\s+[\w.~+/-]{10,}=*/gi;

/** Masks anything shaped like a GitHub credential. */
export const redactCredentials = (text: string): string => text.replace(TOKEN_PATTERN, '[REDACTED]');
