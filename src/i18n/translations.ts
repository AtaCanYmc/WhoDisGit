import tr from './locales/tr';

export type Language = 'tr' | 'en' | 'es' | 'de' | 'fr';

export interface TranslationSchema {
  usernameLabel: string;
  usernamePlaceholder: string;
  patLabel: string;
  patOptional: string;
  patCreateToken: string;
  patPlaceholder: string;
  recentSearches: string;
  rememberMe: string;
  rememberInfoTooltip: string;
  analyzeBtn: string;
  analyzingBtn: string;
  analysisStarted: (login: string) => string;
  analysisReady: (login: string) => string;
  fetchingProfile: string;
  copiedUsername: (login: string) => string;
  localDataDeleted: string;
  fetchingFollowers: (page: number, total: number) => string;
  fetchingFollowing: (page: number, total: number) => string;
  calculatingStars: string;
  themeDark: string;
  themeLight: string;
  themeSystem: string;
  settingsTitle: string;
  settingsDesc: string;
  themeSection: string;
  languageSection: string;
  languageFailed: string;
  closeBtn: string;
  
  // Errors
  errMissingUsernameTitle: string;
  errMissingUsernameMsg: string;
  errRateLimitTitle: string;
  errRateLimitMsg: (resetTime?: string) => string;
  errUnauthorizedTitle: string;
  errUnauthorizedMsg: string;
  errUserNotFoundTitle: string;
  errUserNotFoundMsg: (user: string) => string;
  errGenericTitle: string;
  errGenericMsg: (status?: number) => string;

  // Profile Card & Metrics
  openGithubProfile: string;
  metricTotalStars: string;
  metricFollowers: string;
  metricFollowing: string;
  metricRepos: string;

  // Tabs
  tabUnfollowers: string;
  tabFans: string;
  tabMutuals: string;
  tabFollowing: string;

  // Search & Filters
  searchPlaceholder: string;
  sortAsc: string;
  sortDesc: string;

  // Card & Empty State
  copyUsername: string;
  profileBtn: string;
  noUsersTitle: string;
  noUsersMsgSearch: string;
  noUsersMsgTab: string;

  // Footer
  footerRights: string;
  footerPrivacy: string;

  // Accordion Sections

  // Repositories Section
  repoSearchPlaceholder: string;
  repoDetails: string;
  repoDetailsLoading: string;
  repoDetailsUnavailable: string;
  repoDetailsRetry: string;
  repoDefaultBranch: string;
  repoLastPush: string;
  sortByStars: string;
  sortByForks: string;
  sortByUpdated: string;
  sortByName: string;
  noReposTitle: string;
  noReposMsg: string;
  forkBadge: string;
  archivedBadge: string;

  // Extended Profile & Activity Metrics
  commitActivityTitle: string;
  commitActivitySubtitle: string;
  viewOnGithub: string;
  metricGists: string;
  metricTotalForks: string;
  metricPrimaryLang: string;
  metricMemberSince: string;
  metricSources: string;

  // Rate Limit Live Countdown Banner
  rateLimitCountdownTitle: string;
  rateLimitCountdownDesc: (remaining: string) => string;
  rateLimitRetryBtn: string;
  rateLimitPatPrompt: string;
  rateLimitApplyPat: string;
  rateLimitResetReady: string;

  // Snapshot Comparison
  snapshotTabLost: string;
  snapshotTabGained: string;
  snapshotSaveBaseline: string;
  snapshotBaselineSaved: string;

  // Additional Export Formats

  // Repository Filtering
  minStarsFilterLabel: string;
  createdAfterFilterLabel: string;
  allStarsOption: string;
  allDatesOption: string;

  // Analysis engine, data completeness and local data
  cancelBtn: string;
  waitingForLimit: (seconds: number) => string;
  errForbiddenTitle: string;
  errForbiddenMsg: string;
  errNetworkTitle: string;
  errNetworkMsg: string;
  partialTitle: string;
  partialCount: (label: string, fetched: string, expected: string) => string;
  partialBudget: string;
  partialFailed: string;
  countMismatch: string;
  relationUnavailable: string;
  collectedAt: (date: string) => string;
  credentialLinkIgnored: string;
  legacyTokenRemoved: string;
  localDataTitle: string;
  historyCaptureTitle: string;
  historyCaptureDescription: string;
  historySave: string;
  historySaving: string;
  historySaved: string;
  historyFull: string;
  historyExport: string;
  historyImport: string;
  historyDeleteFailed: string;
  historyConflict: string;
  historyEmpty: string;
  historyListTitle: string;
  historyBaseline: string;
  historyBaselineNote: string;
  historyChangesTitle: string;
  historyChangesExplain: string;
  historySinceBaseline: string;
  historyWholePeriod: string;
  historyNewlyFollowed: string;
  historyNoLongerFollowed: string;
  historyChangesUnknown: string;
  historyNeedsTwo: string;
  historyShowAll: (count: string) => string;
  historyRepoTitle: string;
  historyRepoExplain: string;
  historyRepoNew: string;
  historyRepoGone: string;
  historyRepoNone: string;
  historyRepoMissing: string;
  historyRepoRenamed: (name: string) => string;
  historyCompare: string;
  historyCompareFrom: string;
  historyCompareTo: string;
  overviewSince: (date: string) => string;
  growthTitle: string;
  growthExplain: string;
  growthMetric: string;
  growthPeriod: string;
  growthDaily: string;
  growthWeekly: string;
  growthMonthly: string;
  growthChange: string;
  growthNone: string;
  growthObserved: (date: string) => string;
  growthGap: (duration: string) => string;
  historyPin: string;
  historyDelete: string;
  historyDeleteTitle: string;
  historyDeletesBaseline: string;
  historyKeepLabel: string;
  historyKeepBtn: string;
  historyDeleteAccount: string;
  historyReadFailed: string;
  historyCopied: string;
  historyAccounts: string;
  historyUsed: (count: number, max: number) => string;
  historyDeleteText: (count: number) => string;
  historyDeleted: (count: number) => string;
  historyCount: (count: number) => string;
  localDataDesc: string;
  exportSnapshots: string;
  importSnapshots: string;
  importSucceeded: (count: number) => string;
  importInvalid: string;
  importTooLarge: string;
  storageFailed: string;
  deleteLocalData: string;
  deleteLocalDataConfirm: string;
  snapshotUnverified: string;
  snapshotSkippedPartial: string;
  chartLoad: string;
  chartNotice: string;
  showToken: string;
  hideToken: string;
  removeRecent: (login: string) => string;
  clearFilters: string;
  hireable: string;
  repoStars: (count: string) => string;
  repoForks: (count: string) => string;

  // Landing page and demo
  pageTitle: string;
  pageDescription: string;
  landingTitle: string;
  landingLead: string;
  landingOptions: string;
  figureNote: string;
  figureAlt: (followers: string, following: string, mutual: string) => string;
  openDemo: string;
  demoNotice: string;
  demoExit: string;
  home: string;
  relationsTitle: string;
  relationMutualText: string;
  relationFansText: string;
  relationFollowingText: string;
  followersCount: (count: string) => string;
  followingCount: (count: string) => string;
  starsTitle: string;
  starsText: string;
  starsTotal: (stars: string, repos: string) => string;
  changesTitle: string;
  changesText: string;
  changesBetween: (days: string) => string;
  changesBetweenText: string;
  changesNew: (count: string) => string;
  changesLost: (count: string) => string;
  factsTitle: string;
  factDataTitle: string;
  factDataText: string;
  factTokenTitle: string;
  factTokenText: string;
  factMissingTitle: string;
  factMissingText: string;
  factCopyTitle: string;
  factCopyText: string;
  exampleData: string;
  closingTitle: string;
  closingAction: string;
  sourceCode: string;
  licenses: string;

  // Workspace
  viewsLabel: string;
  viewNetwork: string;
  viewChanges: string;
  viewRepositories: string;
  viewProfile: string;
  tabFollowers: string;
  unknown: string;
  stateComplete: string;
  accountsShown: (shown: string, total: string) => string;
  reposShown: (shown: string, total: string) => string;
  noUsersIncomplete: string;
  changesSince: (date: string) => string;
  changesNone: (date: string) => string;
  changesExplain: string;
  baselineFirstTitle: string;
  baselineFirstText: string;
  baselineMissingTitle: string;
  sortLabel: string;
  columnName: string;
  columnLanguage: string;
  columnStars: string;
  columnForks: string;
  columnCreated: string;
  columnUpdated: string;
  showAllRepos: (count: string) => string;
  noPublicRepos: string;
  reposNotLoaded: string;
  profileLocation: string;
  profileCompany: string;
  profileWebsite: string;
  quotaSavedTitle: string;
  quotaSavedText: (required: string, available: string) => string;
  loadFailedTitle: string;
  loadFailedText: string;
  reload: string;

  // Constellation
  discFollowers: (count: string) => string;
  discFollowing: (count: string) => string;
  networkFigureAlt: (followers: string, following: string, mutual: string) => string;
  figureApartAlt: (followers: string, following: string) => string;
  figureHint: string;
  figureGroupedHint: (count: string) => string;
  figureApartHint: string;
  relationFollowingShort: string;
  cardOpen: string;
  cardTitle: string;
  cardLead: string;
  cardOthers: string;
  cardPreview: string;
  cardFormat: string;
  cardLandscape: string;
  cardSquare: string;
  cardPortrait: string;
  cardShow: string;
  cardName: string;
  cardLogin: string;
  cardRelations: string;
  cardAvatar: string;
  cardRepos: string;
  cardStars: string;
  cardSince: string;
  cardFans: string;
  cardMutual: string;
  cardFollowing: string;
  cardSavePng: string;
  cardSaveSvg: string;
  cardSaved: string;
  cardSaveFailed: string;
  cardAvatarFailed: string;
  cardText: string;
  cardCopyText: string;
  cardCopied: string;
  cardFictional: string;
  cardFollowersIncomplete: (loaded: string, total: string) => string;
  cardFollowingIncomplete: (loaded: string, total: string) => string;
  cardReposIncomplete: (loaded: string, total: string) => string;
  showInFigure: string;
  zoomIn: string;
  zoomOut: string;
  zoomReset: string;
}

/** Turkish is the default, so it is part of the first file. It is also there when another language cannot be loaded. */
export const DEFAULT_LANGUAGE = 'tr';

const LOADERS: Record<Exclude<Language, typeof DEFAULT_LANGUAGE>, () => Promise<{ default: TranslationSchema }>> = {
  en: () => import('./locales/en'),
  es: () => import('./locales/es'),
  de: () => import('./locales/de'),
  fr: () => import('./locales/fr'),
};
const loaded: Partial<Record<Language, TranslationSchema>> = { [DEFAULT_LANGUAGE]: tr };

/** Null until `loadTexts` has finished for this language. */
export const loadedTexts = (language: Language): TranslationSchema | null => loaded[language] ?? null;

export async function loadTexts(language: Language): Promise<TranslationSchema> {
  if (language === DEFAULT_LANGUAGE) return tr;
  return (loaded[language] ??= (await LOADERS[language]()).default);
}
