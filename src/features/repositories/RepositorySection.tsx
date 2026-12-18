import React, { useMemo, useState } from 'react';
import { ArrowUpDown, Clock, ExternalLink, FolderGit2, GitFork, Search, Star } from 'lucide-react';
import { availableYears, filterAndSortRepos } from '../../domain/analytics';
import type { TranslationSchema } from '../../i18n/translations';
import { ExportButtons } from '../../shared/components/ExportButtons';
import { CountBadge, SectionHeader } from '../../shared/components/SectionHeader';
import { REPO_COLUMNS } from '../../shared/export/columns';
import { exportRows } from '../../shared/export/download';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { GithubRepo, RepoSortOption } from '../../types/github';

interface RepositorySectionProps {
  repos: GithubRepo[];
  username: string;
  isOpen: boolean;
  onToggle: () => void;
  t: TranslationSchema;
}

const LANGUAGE_COLORS: Record<string, string> = {
  TypeScript: '#3178c6',
  JavaScript: '#f1e05a',
  Python: '#3572A5',
  Go: '#00ADD8',
  Rust: '#dea584',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Java: '#b07219',
  'C++': '#f34b7d',
  C: '#555555',
  'C#': '#178600',
  PHP: '#4F5D95',
  Ruby: '#701516',
  Swift: '#F05138',
  Kotlin: '#A97BFF',
  Dart: '#00B4AB',
  Shell: '#89e051',
  Vue: '#41b883',
  Svelte: '#ff3e00'
};

export const RepositorySection: React.FC<RepositorySectionProps> = ({ repos, username, isOpen, onToggle, t }) => {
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
    <section
      id="repositories-section"
      className="bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 shadow-sm space-y-5"
    >
      <SectionHeader
        icon={
          <span className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            <FolderGit2 className="w-5 h-5" aria-hidden="true" />
          </span>
        }
        title={t.reposSectionTitle}
        badge={<CountBadge>{visible.length}</CountBadge>}
        subtitle={t.reposSectionSubtitle}
        isOpen={isOpen}
        onToggle={onToggle}
        t={t}
      />

      {/* Collapsible Body */}
      {isOpen && (
        <div className="space-y-5 pt-3 border-t border-slate-100 dark:border-slate-800">
          {/* Search, Filter & Sort Controls */}
          <div className="flex flex-col xl:flex-row items-stretch xl:items-center justify-between gap-3">
            {/* Left: Search & Filter Dropdowns */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              {/* Search Input */}
              <div className="relative w-full sm:w-56">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Search className="w-3.5 h-3.5" />
                </div>
                <input
                  type="search"
                  aria-label={t.repoSearchPlaceholder}
                  placeholder={t.repoSearchPlaceholder}
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 text-xs placeholder-slate-500 focus:outline-none focus:border-slate-400 dark:focus:border-slate-600 transition-colors"
                />
              </div>

              {/* Filter Dropdowns (Min Stars & Creation Year) */}
              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <select
                    value={minStars}
                    onChange={(e) => setMinStars(Number(e.target.value))}
                    aria-label={t.minStarsFilterLabel}
                    className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-slate-400 dark:focus:border-slate-600 transition-colors cursor-pointer"
                  >
                    <option value={0}>{t.allStarsOption}</option>
                    <option value={1}>1+ ★</option>
                    <option value={5}>5+ ★</option>
                    <option value={10}>10+ ★</option>
                    <option value={50}>50+ ★</option>
                    <option value={100}>100+ ★</option>
                  </select>
                </div>

                {years.length > 0 && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                    <select
                      value={createdYear}
                      onChange={(e) => setCreatedYear(e.target.value)}
                      aria-label={t.createdAfterFilterLabel}
                      className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 dark:text-slate-200 focus:outline-none focus:border-slate-400 dark:focus:border-slate-600 transition-colors cursor-pointer"
                    >
                      <option value="all">{t.allDatesOption}</option>
                      {years.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Right Actions: Sort & Export */}
            <div className="flex items-center gap-2 w-full xl:w-auto justify-end flex-wrap sm:flex-nowrap">
              {/* Sort Selector Segmented */}
              <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-0.5 text-xs font-medium">
                <button
                  type="button"
                  aria-pressed={sortBy === 'stars'}
                  onClick={() => setSortBy('stars')}
                  className={`px-2.5 py-1 rounded-md transition-colors inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                    sortBy === 'stars'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                  title={t.sortByStars}
                  aria-label={t.sortByStars}
                >
                  <Star className="w-3 h-3 text-amber-400" />
                  <span className="hidden md:inline">{t.sortByStars}</span>
                </button>

                <button
                  type="button"
                  aria-pressed={sortBy === 'forks'}
                  onClick={() => setSortBy('forks')}
                  className={`px-2.5 py-1 rounded-md transition-colors inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                    sortBy === 'forks'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                  title={t.sortByForks}
                  aria-label={t.sortByForks}
                >
                  <GitFork className="w-3 h-3 text-slate-400" />
                  <span className="hidden md:inline">{t.sortByForks}</span>
                </button>

                <button
                  type="button"
                  aria-pressed={sortBy === 'updated'}
                  onClick={() => setSortBy('updated')}
                  className={`px-2.5 py-1 rounded-md transition-colors inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                    sortBy === 'updated'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                  title={t.sortByUpdated}
                  aria-label={t.sortByUpdated}
                >
                  <Clock className="w-3 h-3" />
                  <span className="hidden md:inline">{t.sortByUpdated}</span>
                </button>

                <button
                  type="button"
                  aria-pressed={sortBy === 'name'}
                  onClick={() => setSortBy('name')}
                  className={`px-2.5 py-1 rounded-md transition-colors inline-flex items-center gap-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-slate-900 dark:focus-visible:outline-slate-100 ${
                    sortBy === 'name'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-950 font-semibold'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                  title={t.sortByName}
                  aria-label={t.sortByName}
                >
                  <ArrowUpDown className="w-3 h-3" />
                  <span className="hidden md:inline">{t.sortByName}</span>
                </button>
              </div>

              <ExportButtons
                disabled={visible.length === 0}
                onExport={(format) => exportRows(format, `whodisgit-repos-${username}`, visible, REPO_COLUMNS)}
              />
            </div>
          </div>

      {/* Repositories Grid */}
      {visible.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 dark:bg-slate-950/40 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 mx-auto flex items-center justify-center">
            <FolderGit2 className="w-5 h-5" />
          </div>
          <h3 className="text-slate-800 dark:text-slate-200 font-semibold text-sm">
            {t.noReposTitle}
          </h3>
          <p className="text-slate-600 dark:text-slate-400 text-xs max-w-sm mx-auto">
            {t.noReposMsg}
          </p>
          {(searchFilter || minStars > 0 || createdYear !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchFilter('');
                setMinStars(0);
                setCreatedYear('all');
              }}
              className="text-xs text-cyan-700 dark:text-cyan-400 hover:underline pt-1 cursor-pointer"
            >
              {t.clearFilters}
            </button>
          )}
        </div>
      ) : (
        <div tabIndex={0} role="group" aria-label={t.reposSectionTitle} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[600px] overflow-y-auto pr-1">
          {visible.map((repo) => {
            const langColor = repo.language
              ? LANGUAGE_COLORS[repo.language] || '#64748b'
              : undefined;

            return (
              <div
                key={repo.id}
                className="bg-slate-50/50 dark:bg-slate-950/40 hover:bg-white dark:hover:bg-slate-900 border border-slate-200/80 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 rounded-xl p-4 transition-all flex flex-col justify-between group shadow-2xs hover:shadow-xs"
              >
                {/* Top Row: Name & Links */}
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={toSafeExternalUrl(repo.html_url) ?? undefined}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono font-semibold text-xs text-slate-900 dark:text-slate-100 hover:text-cyan-700 dark:hover:text-cyan-400 inline-flex items-center gap-1.5 transition-colors truncate"
                      title={repo.name}
                    >
                      <span className="truncate">{repo.name}</span>
                      <ExternalLink className="w-3 h-3 shrink-0 opacity-40 group-hover:opacity-100 transition-opacity" />
                    </a>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {repo.archived && (
                        <span className="text-[10px] font-mono font-medium px-1.5 py-0.2 rounded border border-amber-300 dark:border-amber-800/80 bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400">
                          {t.archivedBadge}
                        </span>
                      )}
                      {repo.fork && (
                        <span className="text-[10px] font-mono px-1.5 py-0.2 rounded border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                          {t.forkBadge}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed min-h-[32px]">
                    {repo.description || (
                      <span className="text-slate-600 dark:text-slate-400 italic text-[11px]">
                        —
                      </span>
                    )}
                  </p>
                </div>

                {/* Bottom Row: Language & Metrics */}
                <div className="pt-3 mt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-600 dark:text-slate-400 font-mono">
                  {/* Primary Language */}
                  <div className="flex items-center gap-1.5 truncate pr-2">
                    {repo.language ? (
                      <>
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: langColor }}
                        />
                        <span className="truncate text-[11px] font-sans font-medium text-slate-700 dark:text-slate-300">
                          {repo.language}
                        </span>
                      </>
                    ) : (
                      <span className="text-[11px] text-slate-600 dark:text-slate-400 italic font-sans">—</span>
                    )}
                  </div>

                  {/* Stats: Stars & Forks */}
                  <div className="flex items-center gap-3 shrink-0 text-[11px]">
                    <div
                      className="flex items-center gap-1 text-slate-700 dark:text-slate-300"
                      title={`${repo.stargazers_count} stars`}
                    >
                      <Star className="w-3 h-3 text-amber-500 fill-amber-500/20" />
                      <span>{repo.stargazers_count}</span>
                    </div>

                    {typeof repo.forks_count === 'number' && (
                      <div
                        className="flex items-center gap-1 text-slate-600 dark:text-slate-400"
                        title={`${repo.forks_count} forks`}
                      >
                        <GitFork className="w-3 h-3" />
                        <span>{repo.forks_count}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
        </div>
      )}
    </section>
  );
};
