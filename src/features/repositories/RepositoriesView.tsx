import React, { useMemo, useState } from 'react';
import { availableYears, computeRepoMetrics, filterAndSortRepos } from '../../domain/analytics';
import { isComplete, type Dataset } from '../../domain/dataset';
import type { LoadRepositoryDetails } from '../../services/github/repositoryDetails';
import { RepositoryDetailsDialog } from './RepositoryDetailsDialog';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { EmptyState } from '../../shared/components/EmptyState';
import { ExportButtons } from '../../shared/components/ExportButtons';
import { SearchField, Select } from '../../shared/components/Field';
import { REPO_COLUMNS } from '../../shared/export/columns';
import { exportRows } from '../../shared/export/download';
import { formatCount, formatNumber } from '../../shared/format';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { GithubRepo, RepoSortOption } from '../../types/github';

const MIN_STARS = [1, 5, 10, 50, 100];
const FIRST_ROWS = 100;

interface RepositoriesViewProps {
  repos: Dataset<GithubRepo>;
  login: string;
  loadDetails?: LoadRepositoryDetails;
  lang: Language;
  t: TranslationSchema;
}

export const RepositoriesView: React.FC<RepositoriesViewProps> = ({ repos, login, loadDetails, lang, t }) => {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<RepoSortOption>('stars');
  const [minStars, setMinStars] = useState(0);
  const [createdYear, setCreatedYear] = useState('all');
  const [showAll, setShowAll] = useState(false);
  const [selected, setSelected] = useState<GithubRepo | null>(null);

  const { items } = repos;
  const exact = isComplete(repos);
  const metrics = useMemo(() => computeRepoMetrics(items), [items]);
  const years = useMemo(() => availableYears(items), [items]);
  const visible = useMemo(() => filterAndSortRepos(items, { search, minStars, createdYear, sortBy }), [items, search, minStars, createdYear, sortBy]);
  const mostStars = useMemo(() => items.reduce((most, repo) => Math.max(most, repo.stargazers_count), 0), [items]);

  // Totals over a partial list are lower bounds and say so.
  const totals = [
    [t.metricTotalStars, metrics.totalStars],
    [t.metricTotalForks, metrics.totalForks],
    [t.metricRepos, items.length],
    [t.metricSources, metrics.sources],
  ] as const;
  const clearFilters = (): void => {
    setSearch('');
    setMinStars(0);
    setCreatedYear('all');
  };

  return (
    <div className="space-y-8">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-18">
        {totals.map(([label, value]) => (
          <div key={label}>
            <dt className="text-small text-muted">{label}</dt>
            <dd className="type-data text-title font-medium">{value === null || (!exact && items.length === 0) ? t.unknown : formatCount(value, lang, exact)}</dd>
          </div>
        ))}
      </dl>

      {items.length === 0 ? (
        <EmptyState title={exact ? t.noReposTitle : t.partialTitle} message={exact ? t.noPublicRepos : t.reposNotLoaded} />
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3">
            <SearchField label={t.repoSearchPlaceholder} value={search} onChange={setSearch} />
            <Select aria-label={t.minStarsFilterLabel} value={minStars} onChange={(event) => setMinStars(Number(event.target.value))}>
              <option value={0}>{t.allStarsOption}</option>
              {MIN_STARS.map((stars) => (
                <option key={stars} value={stars}>
                  {stars}+ ★
                </option>
              ))}
            </Select>
            {years.length > 0 && (
              <Select aria-label={t.createdAfterFilterLabel} value={createdYear} onChange={(event) => setCreatedYear(event.target.value)}>
                <option value="all">{t.allDatesOption}</option>
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </Select>
            )}
            <Select aria-label={t.sortLabel} value={sortBy} onChange={(event) => setSortBy(event.target.value as RepoSortOption)}>
              <option value="stars">{t.sortByStars}</option>
              <option value="forks">{t.sortByForks}</option>
              <option value="updated">{t.sortByUpdated}</option>
              <option value="name">{t.sortByName}</option>
            </Select>
            <ExportButtons disabled={visible.length === 0} onExport={(format) => exportRows(format, `whodisgit-repos-${login}`, visible, REPO_COLUMNS)} />
          </div>
          <p role="status" className="text-small text-muted">
            {t.reposShown(formatNumber(visible.length, lang), formatCount(items.length, lang, exact))}
          </p>

          {visible.length === 0 ? (
            <EmptyState title={t.noReposTitle} message={t.noReposMsg}>
              <Button className="mt-2" onClick={clearFilters}>
                {t.clearFilters}
              </Button>
            </EmptyState>
          ) : (
            <RepositoryTable repos={showAll ? visible : visible.slice(0, FIRST_ROWS)} onDetails={loadDetails ? setSelected : undefined} mostStars={mostStars} sortBy={sortBy} lang={lang} t={t} />
          )}
          {!showAll && visible.length > FIRST_ROWS && <Button onClick={() => setShowAll(true)}>{t.showAllRepos(formatNumber(visible.length, lang))}</Button>}
        </div>
      )}
      {selected && loadDetails && <RepositoryDetailsDialog repository={selected} loadDetails={loadDetails} onClose={() => setSelected(null)} lang={lang} t={t} />}
    </div>
  );
};

const cellClass = 'sm:table-cell sm:border-b sm:border-line sm:py-3 sm:align-baseline sm:not-last:pr-5';
const headClass = 'border-b border-line-strong py-2 text-left not-last:pr-5 text-small font-medium text-muted';
const numberClass = `${cellClass} type-data sm:text-right`;

interface RepositoryTableProps {
  repos: GithubRepo[];
  onDetails?: (repository: GithubRepo) => void;
  mostStars: number;
  sortBy: RepoSortOption;
  lang: Language;
  t: TranslationSchema;
}

/** On phones each row becomes a block. The roles are written out because some browsers drop them with the table layout. */
const RepositoryTable: React.FC<RepositoryTableProps> = ({ repos, onDetails, mostStars, sortBy, lang, t }) => {
  const date = new Intl.DateTimeFormat(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' });
  const formatDate = (value: string | undefined): string => (Number.isNaN(Date.parse(value ?? '')) ? t.unknown : date.format(new Date(value!)));
  const columns: { label: string; sort?: RepoSortOption; isNumber?: boolean }[] = [
    { label: t.columnName, sort: 'name' },
    { label: t.columnLanguage },
    { label: t.columnStars, sort: 'stars' },
    { label: t.columnForks, sort: 'forks', isNumber: true },
    { label: t.columnCreated, isNumber: true },
    { label: t.columnUpdated, sort: 'updated', isNumber: true },
  ];
  return (
    <table role="table" aria-label={t.viewRepositories} className="w-full border-collapse max-sm:block">
      <thead role="rowgroup" className="max-sm:sr-only">
        <tr role="row">
          {columns.map(({ label, sort, isNumber }) => (
            <th
              key={label}
              role="columnheader"
              scope="col"
              aria-sort={sort === sortBy ? (sort === 'name' ? 'ascending' : 'descending') : undefined}
              className={`${headClass} ${isNumber ? 'sm:text-right' : ''} aria-[sort]:text-ink`}
            >
              {label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="max-sm:block">
        {repos.map((repo) => {
          const url = toSafeExternalUrl(repo.html_url);
          return (
            <tr key={repo.id} role="row" className="max-sm:grid max-sm:grid-cols-[1fr_auto] max-sm:gap-x-4 max-sm:gap-y-1 max-sm:border-b max-sm:border-line max-sm:py-4">
              <td role="cell" className={`${cellClass} max-sm:col-span-2 sm:w-2/5`}>
                {url ? (
                  <a href={url} target="_blank" rel="noopener noreferrer" className="font-semibold wrap-anywhere max-sm:-my-2 max-sm:inline-block max-sm:py-2 underline-offset-4 hover:text-accent hover:underline">
                    {repo.name}
                  </a>
                ) : (
                  <span className="font-semibold wrap-anywhere">{repo.name}</span>
                )}
                {repo.archived && <span className="ml-3 text-small text-warn">{t.archivedBadge}</span>}
                {repo.fork && <span className="ml-3 text-small text-muted">{t.forkBadge}</span>}
                {onDetails && <Button variant="quiet" className="ml-2" aria-label={`${t.repoDetails}: ${repo.name}`} onClick={() => onDetails(repo)}>{t.repoDetails}</Button>}
                {repo.description && <span className="mt-0.5 block text-small text-muted">{repo.description}</span>}
              </td>
              <td role="cell" className={`${cellClass} text-small`}>
                {repo.language ?? t.unknown}
              </td>
              <td role="cell" className={`${cellClass} sm:w-1/4`}>
                <span className="type-data grid items-center gap-4 max-sm:text-right sm:grid-cols-[3.5rem_1fr]">
                  <span className="sm:text-right">
                    <span className="max-sm:hidden">{formatNumber(repo.stargazers_count, lang)}</span>
                    <span className="sm:hidden">{t.repoStars(formatNumber(repo.stargazers_count, lang))}</span>
                  </span>
                  {repo.stargazers_count > 0 && (
                    <span data-fill className="block h-2.5 min-w-px bg-measure max-sm:hidden" style={{ width: `${(repo.stargazers_count / mostStars) * 100}%` }} />
                  )}
                </span>
              </td>
              <td role="cell" className={numberClass}>
                <span className="max-sm:hidden">{repo.forks_count === undefined ? t.unknown : formatNumber(repo.forks_count, lang)}</span>
                <span className="text-small sm:hidden">{repo.forks_count === undefined ? t.unknown : t.repoForks(formatNumber(repo.forks_count, lang))}</span>
              </td>
              <td role="cell" className={`${numberClass} text-small max-sm:hidden sm:whitespace-nowrap`}>
                {formatDate(repo.created_at)}
              </td>
              <td role="cell" className={`${numberClass} text-small max-sm:text-right max-sm:text-muted sm:whitespace-nowrap`}>
                {formatDate(repo.updated_at)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};
