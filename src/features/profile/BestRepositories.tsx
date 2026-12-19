import type React from 'react';
import { useMemo, useState } from 'react';
import { isComplete, type Dataset } from '../../domain/dataset';
import { rankRepositories, RANKINGS, type Ranking } from '../../domain/repositoryRanking';
import type { Language, WorkspaceTexts } from '../../i18n/translations';
import { Select } from '../../shared/components/Field';
import { formatNumber } from '../../shared/format';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { GithubRepo } from '../../types/github';

/** The first five by one public value that the reader chooses. */
export const BestRepositories: React.FC<{ repos: Dataset<GithubRepo>; lang: Language; t: WorkspaceTexts }> = ({ repos, lang, t }) => {
  const [by, setBy] = useState<Ranking>('stars');
  const [scope, setScope] = useState({ forks: false, archived: false });
  const { items, moreTied, unknown } = useMemo(() => rankRepositories(repos.items, by, scope), [repos, by, scope]);
  const labels: Record<Ranking, string> = { stars: t.columnStars, forks: t.columnForks, push: t.repoLastPush };
  const date = new Intl.DateTimeFormat(lang, { dateStyle: 'medium', timeZone: 'UTC' });
  const valueOf = (repo: GithubRepo): string => (by === 'push' ? date.format(new Date(repo.pushed_at!)) : formatNumber(by === 'stars' ? repo.stargazers_count : repo.forks_count!, lang));
  const toggle = (key: keyof typeof scope, label: string) => (
    <label className="flex min-h-10 cursor-pointer items-center gap-2.5 text-small pointer-coarse:min-h-11">
      <input type="checkbox" checked={scope[key]} onChange={(event) => setScope({ ...scope, [key]: event.target.checked })} className="size-5 shrink-0 accent-accent-fill" />
      {label}
    </label>
  );

  return (
    <section className="space-y-4">
      <h2 className="type-wide text-heading font-semibold">{t.bestTitle}</h2>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
        <Select aria-label={t.sortLabel} value={by} onChange={(event) => setBy(event.target.value as Ranking)}>
          {RANKINGS.map((value) => <option key={value} value={value}>{labels[value]}</option>)}
        </Select>
        {toggle('forks', t.bestForks)}
        {toggle('archived', t.bestArchived)}
      </div>
      {(!isComplete(repos) || unknown > 0) && <p className="text-small text-warn">{t.bestIncomplete}</p>}
      {items.length === 0 ? (
        <p className="text-small text-muted">{t.bestNone}</p>
      ) : (
        <ol aria-label={t.bestTitle} className="border-t border-line">
          {items.map(({ repo, rank }) => {
            const url = toSafeExternalUrl(repo.html_url);
            return (
              <li key={repo.id} className="flex items-baseline gap-4 border-b border-line py-2.5">
                <span className="type-data w-6 shrink-0 text-muted">{rank}.</span>
                <span className="min-w-0 flex-1 wrap-anywhere">
                  {url ? (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="-my-2 inline-block py-2 font-semibold underline-offset-4 hover:text-accent hover:underline">{repo.name}</a>
                  ) : (
                    <span className="font-semibold">{repo.name}</span>
                  )}
                  {repo.fork && <span className="ml-3 text-small text-muted">{t.forkBadge}</span>}
                  {repo.archived && <span className="ml-3 text-small text-warn">{t.archivedBadge}</span>}
                </span>
                <span className="type-data shrink-0">{valueOf(repo)}</span>
              </li>
            );
          })}
        </ol>
      )}
      {moreTied > 0 && <p className="text-small text-muted">{t.bestTied(formatNumber(moreTied, lang))}</p>}
    </section>
  );
};
