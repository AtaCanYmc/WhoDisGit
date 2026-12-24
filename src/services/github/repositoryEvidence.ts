import type { GithubRepo } from '../../types/github';
import type { GithubClient } from './client';
import { GithubApiError, isAbortError } from './errors';

/** Counts only. The text of the file is dropped after reading. */
export interface ReadmeFacts {
  bytes: number;
  /** Null when the file is too large, not Markdown or not readable. */
  outline: { headings: number; codeBlocks: number } | null;
}

export interface LicenseFacts {
  /** Null when GitHub found a file but does not recognize the license. */
  name: string | null;
}

export type Evidence<T> = { state: 'found'; facts: T } | { state: 'missing' } | { state: 'unknown'; error: GithubApiError };

export interface RepositoryEvidence {
  readme: Evidence<ReadmeFacts>;
  license: Evidence<LicenseFacts>;
  collectedAt: string;
}

export type LoadRepositoryEvidence = (repository: GithubRepo, signal: AbortSignal) => Promise<RepositoryEvidence>;

const REQUESTS = 2;
/** Left over for retries and for the next action of the user. */
const RESERVED_REQUESTS = 5;
const MAX_README_BYTES = 256 * 1024;
const MAX_NAME_LENGTH = 100;

const fieldsOf = (value: unknown): Record<string, unknown> => {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new GithubApiError('invalid_response');
  return value as Record<string, unknown>;
};

const HTML_BLOCK = /^ {0,3}<\/?(?:address|article|aside|blockquote|body|center|dd|details|dialog|div|dl|dt|fieldset|figcaption|figure|footer|form|h[1-6]|head|header|hr|html|iframe|li|link|main|menu|nav|ol|p|section|summary|table|tbody|td|tfoot|th|thead|title|tr|ul)(?:[ \t]|\/?>|$)/i;
const HTML_TAG_ALONE = /^ {0,3}<\/?[a-z][a-z0-9-]*(?:[ \t][^<>]*)?\/?>[ \t]*$/i;

/** What ends the HTML that starts in this line, or null when the line starts none. Follows the rules of Markdown. */
function htmlEndOf(line: string, followsParagraph: boolean): RegExp | null {
  if (/^ {0,3}<!--/.test(line)) return /--!?>/;
  if (/^ {0,3}<(?:pre|script|style|textarea)(?:[ \t>]|$)/i.test(line)) return /<\/(?:pre|script|style|textarea)>/i;
  return HTML_BLOCK.test(line) || (!followsParagraph && HTML_TAG_ALONE.test(line)) ? /^[ \t]*$/ : null;
}

/** Reads line by line and never interprets the text as HTML. */
function outlineOf(markdown: string): { headings: number; codeBlocks: number } {
  let headings = 0;
  let codeBlocks = 0;
  let fence: string | null = null;
  let isParagraph = false;
  let htmlEnd: RegExp | null = null;
  const lines = markdown.split(/\r\n|\r|\n/);
  // Metadata between two lines of dashes at the start is not part of the text.
  const metadataEnd = lines[0] === '---' ? lines.indexOf('---', 1) : -1;
  for (const line of lines.slice(metadataEnd + 1)) {
    const followsParagraph: boolean = isParagraph;
    isParagraph = false;
    if (!fence) htmlEnd ??= htmlEndOf(line, followsParagraph);
    if (htmlEnd) {
      if (htmlEnd.test(line)) htmlEnd = null;
      continue;
    }
    const marker = /^ {0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      if (marker?.startsWith(fence) && line.trim() === marker) fence = null;
    } else if (marker) {
      fence = marker;
      codeBlocks++;
    } else if (/^ {0,3}#{1,6}[ \t]+\S/.test(line)) {
      headings++;
    } else if (/^ {0,3}(?:=+|-+)[ \t]*$/.test(line)) {
      // An underline makes the paragraph above it a heading. Without a paragraph, it is a rule.
      if (followsParagraph) headings++;
    } else {
      const isBlock = /^ {0,3}(?:[>|]|[-*+][ \t]|\d{1,9}[.)][ \t])/.test(line);
      const isIndentedCode: boolean = !followsParagraph && /^(?: {4}|\t)/.test(line);
      isParagraph = /\S/.test(line) && !isBlock && !isIndentedCode;
    }
  }
  return { headings, codeBlocks };
}

export function parseReadme(value: unknown): ReadmeFacts {
  const { size, name, encoding, content } = fieldsOf(value);
  if (typeof size !== 'number' || !Number.isSafeInteger(size) || size < 0) throw new GithubApiError('invalid_response');
  const isReadable = typeof name === 'string' && /\.(md|markdown)$/i.test(name) && size <= MAX_README_BYTES && encoding === 'base64' && typeof content === 'string' && content.length <= MAX_README_BYTES * 1.5;
  if (!isReadable) return { bytes: size, outline: null };
  try {
    const bytes = Uint8Array.from(atob(content), (character) => character.charCodeAt(0));
    return { bytes: size, outline: outlineOf(new TextDecoder().decode(bytes)) };
  } catch {
    return { bytes: size, outline: null };
  }
}

export function parseLicense(value: unknown): LicenseFacts {
  const { license } = fieldsOf(value);
  if (license === null || license === undefined) return { name: null };
  const { spdx_id: spdx, name } = fieldsOf(license);
  if (typeof spdx !== 'string' || !spdx || spdx === 'NOASSERTION') return { name: null };
  return { name: (typeof name === 'string' && name ? name : spdx).slice(0, MAX_NAME_LENGTH) };
}

/** Reads two facts about one selected repository. One can fail without the other. */
export async function getRepositoryEvidence(client: GithubClient, owner: string, selected: GithubRepo, signal: AbortSignal): Promise<RepositoryEvidence> {
  const quota = client.rateLimit();
  if (quota && quota.remaining < REQUESTS + RESERVED_REQUESTS) throw new GithubApiError('rate_limited', null, quota.resetAt);

  const read = async <T>(file: string, parse: (value: unknown) => T): Promise<Evidence<T>> => {
    try {
      const { data } = await client.get(`/repos/${encodeURIComponent(owner)}/${encodeURIComponent(selected.name)}/${file}`, { signal, keep: false });
      return { state: 'found', facts: parse(data) };
    } catch (error) {
      if (isAbortError(error)) throw error;
      const known = error instanceof GithubApiError ? error : new GithubApiError('invalid_response');
      return known.kind === 'not_found' ? { state: 'missing' } : { state: 'unknown', error: known };
    }
  };
  const [readme, license] = await Promise.all([read('readme', parseReadme), read('license', parseLicense)]);
  return { readme, license, collectedAt: new Date().toISOString() };
}
