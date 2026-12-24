import { describe, expect, it } from 'vitest';
import { repositoryHealth, type HealthFacts } from './repositoryHealth';

const AT = '2026-12-24T12:00:00Z';
const good: HealthFacts = { archived: false, disabled: false, pushedAt: '2026-12-01T00:00:00Z', hasReadme: true, hasLicense: true };
const check = (facts: HealthFacts, days = 180) => repositoryHealth({ ...good, ...facts }, AT, days);

describe('repositoryHealth', () => {
  it('gives every check the same weight', () => {
    expect(check({})).toEqual({ checks: { active: 'met', push: 'met', readme: 'met', license: 'met' }, met: 4 });
    for (const facts of [{ archived: true }, { disabled: true }, { pushedAt: null }, { hasReadme: false }, { hasLicense: false }]) expect(check(facts).met).toBe(3);
    expect(check({ archived: true, pushedAt: '2020-01-01T00:00:00Z', hasReadme: false, hasLicense: false }).met).toBe(0);
  });

  it('includes the last moment of the chosen time', () => {
    expect(check({ pushedAt: '2026-06-27T12:00:00Z' }).checks.push).toBe('met');
    expect(check({ pushedAt: '2026-06-27T11:59:59Z' }).checks.push).toBe('unmet');
    expect(check({ pushedAt: '2026-06-27T11:59:59Z' }, 365).checks.push).toBe('met');
    expect(check({ pushedAt: '2026-12-25T00:00:00Z' }).checks.push).toBe('met');
  });

  it('gives no total while a check is unknown', () => {
    const unknown: [HealthFacts, string][] = [[{ archived: undefined }, 'active'], [{ disabled: undefined }, 'active'], [{ pushedAt: undefined }, 'push'], [{ pushedAt: 'soon' }, 'push'], [{ hasReadme: undefined }, 'readme'], [{ hasLicense: undefined }, 'license']];
    for (const [facts, name] of unknown) expect(check(facts)).toMatchObject({ checks: { [name]: 'unknown' }, met: null });
  });

  it('knows that an archived repository is not active, whatever else is unknown', () => {
    expect(check({ archived: true, disabled: undefined }).checks.active).toBe('unmet');
  });
});
