import React, { useMemo, useState } from 'react';
import { ExternalLink, GitFork, Star } from 'lucide-react';
import { availableYears, filterAndSortRepos } from '../../domain/analytics';
import type { Language, TranslationSchema } from '../../i18n/translations';
import { Button } from '../../shared/components/Button';
import { ChoiceList } from '../../shared/components/ChoiceList';
import { EmptyState } from '../../shared/components/EmptyState';
import { ExportButtons } from '../../shared/components/ExportButtons';
import { SearchField, Select } from '../../shared/components/Field';
import { CountBadge, Section } from '../../shared/components/Section';
import { REPO_COLUMNS } from '../../shared/export/columns';
import { exportRows } from '../../shared/export/download';
import { formatNumber } from '../../shared/format';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { GithubRepo, RepoSortOption } from '../../types/github';

const MIN_STARS = [1, 5, 10, 50, 100];

const RepositoryCard: React.FC<{ repo: GithubRepo; lang: Language; t: TranslationSchema }> = ({ repo, lang, t }) => {
  const url = toSafeExternalUrl(repo.html_url);
  return (
    <div className="flex flex-col justify-between gap-3 border-b border-line py-4">
      <div className="space-y-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          {url ? (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              title={repo.name}
              className="inline-flex max-w-full items-center gap-1.5 font-semibold underline-offset-4 hover:text-accent hover:underline focus-visible:-outline-offset-2"
            >
              <span className="truncate">{repo.name}</span>
              <ExternalLink className="size-4 shrink-0 text-muted" strokeWidth={1.75} aria-hidden="true" />
            </a>
          ) : (
            <span className="truncate font-semibold">{repo.name}</span>
          )}
          {(repo.archived || repo.fork) && (
            <span className="flex gap-3 text-note text-muted">
              {repo.archived && <span className="text-warn">{t.archivedBadge}</span>}
              {repo.fork && <span>{t.forkBadge}</span>}
            </span>
          )}
        </div>
        {repo.description && <p className="line-clamp-2 text-small text-muted">{repo.description}</p>}
      </div>
      <div className="type-data flex items-center gap-4 text-small">
        <span className="inline-flex items-center gap-1" title={t.repoStars(formatNumber(repo.stargazers_count, lang))}>
          <Star className="size-4 text-muted" strokeWidth={1.75} aria-hidden="true" />
          <span>{formatNumber(repo.stargazers_count, lang)}</span>
        </span>
        {typeof repo.forks_count === 'number' && (
          <span className="inline-flex items-center gap-1" title={t.repoForks(formatNumber(repo.forks_count, lang))}>
            <GitFork className="size-4 text-muted" strokeWidth={1.75} aria-hidden="true" />
            <span>{formatNumber(repo.forks_count, lang)}</span>
          </span>
        )}
        <span className="truncate text-muted">{repo.language ?? '—'}</span>
      </div>
    </div>
  );
};

interface RepositorySectionProps {
  repos: GithubRepo[];
  username: string;
  isOpen: boolean;
  onToggle: () => void;
  lang: Language;
  t: TranslationSchema;
}

export const RepositorySection: React.FC<RepositorySectionProps> = ({ repos, username, isOpen, onToggle, lang, t }) => {
  const [searchFilter, setSearchFilter] = useState('');
  const [sortBy, setSortBy] = useState<RepoSortOption>('stars');
  const [minStars, setMinStars] = useState(0);
  const [createdYear, setCreatedYear] = useState('all');

  const years = useMemo(() => availableYears(repos), [repos]);
  const visible = useMemo(
    () => filterAndSortRepos(repos, { search: searchFilter, minStars, createdYear, sortBy }),
    [repos, searchFilter, minStars, createdYear, sortBy],
  );

  if (repos.length === 0) return null;

  return (
    <Section
      id="repositories-section"
      title={t.reposSectionTitle}
      badge={<CountBadge>{formatNumber(visible.length, lang)}</CountBadge>}
      subtitle={t.reposSectionSubtitle}
      isOpen={isOpen}
      onToggle={onToggle}
      t={t}
    >
      <div className="flex flex-wrap items-center gap-3">
        <SearchField label={t.repoSearchPlaceholder} value={searchFilter} onChange={setSearchFilter} />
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
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <ChoiceList
          label={t.reposSectionTitle}
          choices={[
            { value: 'stars', label: t.sortByStars },
            { value: 'forks', label: t.sortByForks },
            { value: 'updated', label: t.sortByUpdated },
            { value: 'name', label: t.sortByName },
          ]}
          value={sortBy}
          onChange={setSortBy}
        />
        <ExportButtons disabled={visible.length === 0} onExport={(format) => exportRows(format, `whodisgit-repos-${username}`, visible, REPO_COLUMNS)} />
      </div>

      {visible.length === 0 ? (
        <EmptyState title={t.noReposTitle} message={t.noReposMsg}>
          {(searchFilter || minStars > 0 || createdYear !== 'all') && (
            <Button
              className="mt-2"
              onClick={() => {
                setSearchFilter('');
                setMinStars(0);
                setCreatedYear('all');
              }}
            >
              {t.clearFilters}
            </Button>
          )}
        </EmptyState>
      ) : (
        <div
          tabIndex={0}
          role="group"
          aria-label={t.reposSectionTitle}
          className="grid max-h-[600px] grid-cols-1 gap-x-8 overflow-y-auto border-t border-line pr-2 focus-visible:-outline-offset-2 md:grid-cols-2 lg:grid-cols-3"
        >
          {visible.map((repo) => (
            <RepositoryCard key={repo.id} repo={repo} lang={lang} t={t} />
          ))}
        </div>
      )}
    </Section>
  );
};
