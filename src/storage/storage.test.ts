// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import type { NetworkSnapshot } from '../domain/snapshots';
import { makeUser } from '../test/fakeGithub';
import {
  addRecentSearch, deleteAllLocalData, loadLanguage, loadRecentSearches, loadThemeChoice, loadUsername, purgeLegacyToken, removeRecentSearch, saveLanguage, saveThemeChoice, saveUsername,
} from './preferences';
import { importBaselines, listBaselines, loadBaseline, saveBaseline } from './snapshotStore';

const now = '2026-01-01T00:00:00.000Z';
const snapshot: NetworkSnapshot = { version: 2, userId: 9, login: 'Octo', capturedAt: now, completeness: 'complete', followers: [{ id: 1, login: 'a' }], following: [] };

describe('preferences', () => {
  it('validates stored values', () => {
    localStorage.setItem('whodisgit_theme', 'purple');
    localStorage.setItem('whodisgit_lang', 'xx');
    expect(loadThemeChoice()).toBe('system');
    expect(loadLanguage()).toBe('tr');
    saveThemeChoice('dark');
    saveLanguage('de');
    expect([loadThemeChoice(), loadLanguage()]).toEqual(['dark', 'de']);
    saveThemeChoice('system');
    expect(localStorage.getItem('whodisgit_theme')).toBeNull();
  });
  it('keeps five recent searches, newest first, without case duplicates', () => {
    ['a', 'b', 'c', 'd', 'e', 'f', 'D'].forEach(addRecentSearch);
    expect(loadRecentSearches()).toEqual(['D', 'f', 'e', 'c', 'b']);
    expect(removeRecentSearch('f')).toEqual(['D', 'e', 'c', 'b']);
  });
  it.each(['{broken', '{"a":1}', '[1,null,"<b>"]'])('survives corrupted recent searches: %s', (value) => {
    localStorage.setItem('whodisgit_recent', value);
    expect(loadRecentSearches()).toEqual([]);
  });
  it('remembers and forgets the username', () => {
    saveUsername('octo');
    expect(loadUsername()).toBe('octo');
    saveUsername(null);
    expect(loadUsername()).toBeNull();
  });
  it('deletes a token saved by an earlier release', () => {
    localStorage.setItem('whodisgit_pat', 'ghp_old');
    expect(purgeLegacyToken()).toBe(true);
    expect(localStorage.getItem('whodisgit_pat')).toBeNull();
    expect(purgeLegacyToken()).toBe(false);
  });
  it('deletes only its own data', () => {
    localStorage.setItem('other_app', '1');
    saveThemeChoice('dark');
    saveBaseline(snapshot);
    deleteAllLocalData();
    expect(Object.keys(localStorage)).toEqual(['other_app']);
  });
});

describe('baselines', () => {
  it('finds a baseline by ID after a rename', () => {
    expect(saveBaseline(snapshot)).toBe(true);
    expect(loadBaseline(9, 'new-name')).toEqual(snapshot);
    expect(loadBaseline(10, 'Octo')).toBeNull();
    expect(listBaselines()).toEqual([snapshot]);
  });
  it('reads a 1.x baseline without changing it, and prefers v2 once saved', () => {
    const legacy = JSON.stringify({ timestamp: now, username: 'Octo', followers: [makeUser(1)], following: [] });
    localStorage.setItem('whodisgit_snapshot_octo', legacy);
    expect(loadBaseline(9, 'Octo')).toMatchObject({ userId: null, completeness: 'unknown' });
    expect(localStorage.getItem('whodisgit_snapshot_octo')).toBe(legacy);
    saveBaseline(snapshot);
    expect(loadBaseline(9, 'Octo')?.completeness).toBe('complete');
  });
  it('treats corrupted baselines as absent', () => {
    localStorage.setItem('whodisgit_snapshot_v2_9', '{"version":2');
    expect(loadBaseline(9, 'Octo')).toBeNull();
    expect(listBaselines()).toEqual([]);
  });
  it('imports baselines atomically, preserves existing keys and can update an imported baseline', () => {
    saveBaseline(snapshot);
    const updated = { ...snapshot, login: 'renamed' };
    const other = { ...snapshot, userId: 10, login: 'other' };
    expect(importBaselines([updated, other])).toBe(true);
    expect(loadBaseline(9, 'Octo')).toEqual(updated);
    expect(loadBaseline(10, 'other')).toEqual(other);
    expect(listBaselines()).toEqual([updated, other]);
    expect(JSON.parse(localStorage.getItem('whodisgit_snapshot_v2_9')!)).toEqual(snapshot);
    const newer = { ...updated, capturedAt: '2026-12-20T00:00:00.000Z' };
    expect(saveBaseline(newer)).toBe(true);
    expect(loadBaseline(9, 'renamed')).toEqual(newer);
  });
  it('keeps every existing baseline unchanged when an import exceeds quota', () => {
    saveBaseline(snapshot);
    const other = { ...snapshot, userId: 10, login: 'other' };
    expect(importBaselines([other])).toBe(true);
    const before = listBaselines();
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new DOMException('Disk full', 'QuotaExceededError'); });
    expect(importBaselines([{ ...snapshot, login: 'updated' }, { ...other, login: 'changed' }])).toBe(false);
    expect(write).toHaveBeenCalledTimes(1);
    expect(listBaselines()).toEqual(before);
  });
  it('ignores an entry whose content belongs to another user', () => {
    localStorage.setItem('whodisgit_snapshot_v2_9', JSON.stringify({ ...snapshot, userId: 5 }));
    expect(loadBaseline(9, 'Octo')).toBeNull();
  });
  it('does not save a baseline without a user ID', () => {
    expect(saveBaseline({ ...snapshot, userId: null })).toBe(false);
  });
});

describe('unavailable storage', () => {
  const fail = (): never => {
    throw new DOMException('denied', 'QuotaExceededError');
  };
  it('reports a full disk instead of throwing', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(fail);
    expect(saveBaseline(snapshot)).toBe(false);
    expect(addRecentSearch('octo')).toEqual(['octo']);
  });
  it('works when storage is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(fail);
    vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(fail);
    vi.spyOn(Storage.prototype, 'key').mockImplementation(fail);
    localStorage.setItem('whodisgit_x', '1');
    expect(loadUsername()).toBeNull();
    expect(listBaselines()).toEqual([]);
    expect(() => saveUsername(null)).not.toThrow();
  });
});
