import type { GithubRepo, GithubSimpleUser } from '../../types/github';
import type { RepositoryChange } from '../../domain/repositoryChanges';
import type { Column } from './formats';

export const USER_COLUMNS: Column<GithubSimpleUser>[] = [
  { header: 'Username', key: 'username', value: (user) => user.login },
  { header: 'Profile URL', key: 'profile_url', value: (user) => user.html_url, link: true },
  { header: 'Avatar URL', key: 'avatar_url', value: (user) => user.avatar_url, link: true },
];

export const REPO_COLUMNS: Column<GithubRepo>[] = [
  { header: 'Name', key: 'name', value: (repo) => repo.name },
  { header: 'Full Name', key: 'full_name', value: (repo) => repo.full_name, omitFromMarkdown: true },
  { header: 'Description', key: 'description', value: (repo) => repo.description },
  { header: 'Language', key: 'language', value: (repo) => repo.language },
  { header: 'Stars', key: 'stars', value: (repo) => repo.stargazers_count },
  { header: 'Forks', key: 'forks', value: (repo) => repo.forks_count },
  { header: 'Is Fork', key: 'is_fork', value: (repo) => repo.fork, omitFromMarkdown: true },
  { header: 'Is Archived', key: 'is_archived', value: (repo) => repo.archived, omitFromMarkdown: true },
  { header: 'URL', key: 'html_url', value: (repo) => repo.html_url, link: true },
  { header: 'Created At', key: 'created_at', value: (repo) => repo.created_at, omitFromMarkdown: true },
  { header: 'Updated At', key: 'updated_at', value: (repo) => repo.updated_at, omitFromMarkdown: true },
];

export const REPO_CHANGE_COLUMNS: Column<RepositoryChange>[] = [
  { header: 'Name', key: 'name', value: ({ before, after }) => (after ?? before)!.name },
  { header: 'Previous Name', key: 'previous_name', value: ({ before, after }) => (before && after && before.name !== after.name ? before.name : null) },
  { header: 'Status', key: 'status', value: ({ before, after }) => (!before ? 'new' : after ? 'changed' : 'gone') },
  { header: 'Stars Before', key: 'stars_before', value: ({ before }) => before?.stars },
  { header: 'Stars After', key: 'stars_after', value: ({ after }) => after?.stars },
  { header: 'Stars Change', key: 'stars_change', value: ({ stars }) => stars },
  { header: 'Forks Before', key: 'forks_before', value: ({ before }) => before?.forks },
  { header: 'Forks After', key: 'forks_after', value: ({ after }) => after?.forks },
  { header: 'Forks Change', key: 'forks_change', value: ({ forks }) => forks },
];
