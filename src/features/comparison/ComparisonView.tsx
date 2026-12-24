import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import { computeRepoMetrics } from '../../domain/analytics';
import { isComplete } from '../../domain/dataset';
import type { Language, WorkspaceTexts } from '../../i18n/translations';
import type { GithubClient } from '../../services/github/client';
import type { ProfileSummary } from '../../services/github/profileSummaries';
import { Button } from '../../shared/components/Button';
import { smallFieldClass } from '../../shared/components/Field';
import { Notice } from '../../shared/components/Notice';
import { formatCount } from '../../shared/format';
import { errorText } from '../analysis/errorText';
import { useComparison } from './useComparison';

interface ComparisonViewProps {
  /** From the address. An empty name is still to be entered. */
  logins: readonly [string, string];
  token: string;
  clientFor: (token: string) => GithubClient;
  onCompare: (logins: [string, string]) => void;
  lang: Language;
  t: WorkspaceTexts;
}

const cleanLogin = (value: FormDataEntryValue | null): string => (typeof value === 'string' ? value.trim().replace(/^@/, '') : '');

export const ComparisonView: React.FC<ComparisonViewProps> = ({ logins, token, clientFor, onCompare, lang, t }) => {
  const [first, second] = logins;
  const { sides, load, retry, cancel } = useComparison(clientFor);
  const [isIncomplete, setIsIncomplete] = useState(false);

  // The token is read when a request starts. Typing one must not start requests.
  const latestToken = useRef(token);
  useEffect(() => {
    latestToken.current = token;
  }, [token]);
  useEffect(() => {
    load(first && second ? [first, second] : [], latestToken.current);
  }, [first, second, load]);

  const submit = (event: React.FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const next: [string, string] = [cleanLogin(data.get('first')), cleanLogin(data.get('second'))];
    setIsIncomplete(next.includes(''));
    if (next.includes('')) return;
    if (next[0] === first && next[1] === second) load(next, token);
    else onCompare(next);
  };
  const field = (name: string, label: string, value: string) => (
    <label className="block min-w-0 flex-1 basis-52 space-y-1.5 text-small">
      <span className="font-semibold">{label}</span>
      {/* The key replaces the text when the address changes, for example with the back button. */}
      <input key={value} name={name} defaultValue={value} type="text" autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={t.usernamePlaceholder} className={`${smallFieldClass} w-full px-3`} />
    </label>
  );

  return (
    <div className="space-y-10">
      <div className="space-y-2">
        <h1 className="type-headline text-title">{t.compareTitle}</h1>
        <p className="max-w-prose text-muted">{t.compareExplain}</p>
      </div>
      <form onSubmit={submit} className="flex max-w-3xl flex-wrap items-end gap-4">
        {field('first', t.compareFirst, first)}
        {field('second', t.compareSecond, second)}
        <Button type="submit" variant="primary">{t.compareBtn}</Button>
      </form>
      {isIncomplete && <Notice tone="bad" role="alert"><p>{t.errMissingUsernameMsg}</p></Notice>}
      {sides.length > 0 && (
        <div className="grid gap-x-14 gap-y-10 sm:grid-cols-2">
          {sides.map((side, index) => (
            // The position is the identity of a side. Both can have the same name.
            <section key={index} aria-labelledby={`comparison-side-${index}`} className="min-w-0 space-y-4">
              <h2 id={`comparison-side-${index}`} className="type-wide text-heading font-semibold wrap-anywhere">{side.status === 'success' ? side.summary.profile.login : side.login}</h2>
              <p role="status" className={side.status === 'success' ? 'sr-only' : 'text-small text-muted'}>
                {side.status === 'loading' && t.analysisStarted(side.login)}
                {side.status === 'cancelled' && t.compareCancelled}
                {side.status === 'success' && t.analysisReady(side.summary.profile.login)}
              </p>
              {side.status === 'error' && <Notice tone="bad" role="alert" title={errorText(side.error, side.login, lang, t).title}><p>{errorText(side.error, side.login, lang, t).message}</p></Notice>}
              {side.status === 'success' && <Summary summary={side.summary} lang={lang} t={t} />}
              {side.status === 'loading' && <Button onClick={() => cancel(index)} aria-label={`${t.cancelBtn}: ${side.login}`}>{t.cancelBtn}</Button>}
              {(side.status === 'cancelled' || side.status === 'error') && <Button onClick={() => retry(index, token)} aria-label={`${t.repoDetailsRetry}: ${side.login}`}>{t.repoDetailsRetry}</Button>}
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

const Summary: React.FC<{ summary: ProfileSummary; lang: Language; t: WorkspaceTexts }> = ({ summary: { profile, profileCollectedAt, repos }, lang, t }) => {
  const exact = isComplete(repos);
  const isUnknown = !exact && repos.items.length === 0;
  const facts = [
    [t.metricFollowers, formatCount(profile.followers, lang)],
    [t.metricFollowing, formatCount(profile.following, lang)],
    [t.metricRepos, formatCount(profile.public_repos, lang)],
    // The sum over an incomplete list is a lower bound and says so.
    [t.metricTotalStars, isUnknown ? t.unknown : formatCount(computeRepoMetrics(repos.items).totalStars, lang, exact)],
  ];
  return (
    <>
      <dl className="border-t border-line">
        {facts.map(([label, value]) => (
          <div key={label} className="flex items-baseline justify-between gap-4 border-b border-line py-2.5">
            <dt className="text-muted">{label}</dt>
            <dd className="type-data font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      {!exact && <p className="text-small text-warn">{t.partialTitle}</p>}
      <p className="text-small text-muted">{t.collectedAt(new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(profileCollectedAt)))}</p>
    </>
  );
};
