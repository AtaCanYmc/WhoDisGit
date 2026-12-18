export type Language = 'tr' | 'en' | 'es' | 'de' | 'fr';

export interface TranslationSchema {
  heroBadge: string;
  heroSubtitle: string;
  usernameLabel: string;
  usernamePlaceholder: string;
  patLabel: string;
  patOptional: string;
  patCreateToken: string;
  patPlaceholder: string;
  recentSearches: string;
  rememberMe: string;
  rememberInfoTooltip: string;
  clearRecords: string;
  analyzeBtn: string;
  analyzingBtn: string;
  fetchingProfile: string;
  fetchingFollowers: (page: number, total: number) => string;
  fetchingFollowing: (page: number, total: number) => string;
  calculatingStars: string;
  analysisComplete: string;
  themeDark: string;
  themeLight: string;
  themeSystem: string;
  settingsTitle: string;
  settingsDesc: string;
  themeSection: string;
  languageSection: string;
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
  metricUnfollowers: string;
  metricUnfollowersDesc: string;
  metricTotalStars: string;
  metricTotalStarsDesc: string;
  metricFollowers: string;
  metricFollowersDesc: string;
  metricFollowing: string;
  metricFollowingDesc: string;
  metricMutuals: string;
  metricMutualsDesc: string;
  metricRepos: string;
  metricReposDesc: string;

  // Tabs
  tabUnfollowers: string;
  tabFans: string;
  tabMutuals: string;
  tabFollowing: string;

  // Search & Filters
  searchPlaceholder: string;
  sortAsc: string;
  sortDesc: string;
  exportCsv: string;
  exportJson: string;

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
  profileSectionTitle: string;
  profileSectionSubtitle: string;
  networkSectionTitle: string;
  networkSectionSubtitle: string;
  expandSection: string;
  collapseSection: string;

  // Repositories Section
  reposSectionTitle: string;
  reposSectionSubtitle: string;
  repoSearchPlaceholder: string;
  sortByStars: string;
  sortByForks: string;
  sortByUpdated: string;
  sortByName: string;
  noReposTitle: string;
  noReposMsg: string;
  forkBadge: string;
  archivedBadge: string;
  repoCountLabel: (count: number) => string;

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
  snapshotDiffTitle: string;
  snapshotComparedWith: (date: string) => string;
  snapshotNewFollowersCount: (count: number) => string;
  snapshotLostFollowersCount: (count: number) => string;
  snapshotUnchanged: string;
  snapshotTabLost: string;
  snapshotTabGained: string;
  snapshotSaveBaseline: string;
  snapshotBaselineSaved: string;

  // Additional Export Formats
  exportMd: string;
  exportNdjson: string;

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
}

export const translations: Record<Language, TranslationSchema> = {
  tr: {
    heroBadge: 'GitHub Takip Etmeyenler & Profil Analizi',
    heroSubtitle: 'Sizi takip etmeyen GitHub kullanıcılarını anında tespit edin, profil istatistiklerinizi analiz edin ve takipçi dengenizi yönetin.',
    usernameLabel: 'GitHub Kullanıcı Adı',
    usernamePlaceholder: 'Örn: octocat',
    patLabel: 'Personal Access Token (PAT)',
    patOptional: '(Opsiyonel)',
    patCreateToken: 'Token Oluştur (yetki gerekmez)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Son Aramalar:',
    rememberMe: 'Kullanıcı Adını Hatırla',
    rememberInfoTooltip: 'Yalnızca kullanıcı adı bu tarayıcıda saklanır. Token hiçbir zaman saklanmaz, sayfa kapanınca silinir.',
    clearRecords: 'Kayıtları Sil',
    analyzeBtn: 'Analizi Başlat',
    analyzingBtn: 'Analiz Ediliyor...',
    fetchingProfile: 'GitHub profili sorgulanıyor...',
    fetchingFollowers: (page, total) => `Takipçiler çekiliyor... (Sayfa ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Takip Edilenler çekiliyor... (Sayfa ${page} / ${total})`,
    calculatingStars: 'Kamuya açık repoların yıldız sayıları hesaplanıyor...',
    analysisComplete: 'Analiz başarıyla tamamlandı!',
    themeDark: 'Koyu Tema',
    themeLight: 'Açık Tema',
    themeSystem: 'Sistem Teması',
    settingsTitle: 'Ayarlar',
    settingsDesc: 'Görünüm ve dil tercihlerini yönetin',
    themeSection: 'Tema Tercihi',
    languageSection: 'Dil / Language',
    closeBtn: 'Kapat',

    errMissingUsernameTitle: 'Eksik Kullanıcı Adı',
    errMissingUsernameMsg: 'Lütfen analiz etmek istediğiniz GitHub kullanıcı adını girin.',
    errRateLimitTitle: 'API Limitine Ulaşıldı (Rate Limit Exceeded)',
    errRateLimitMsg: (resetTime) =>
      `GitHub API istek limitiniz doldu.${resetTime ? ` Limit sıfırlanma zamanı: ${resetTime}.` : ''} İstek limitini 60'tan 5.000'e çıkarmak için bir Personal Access Token (PAT) girin.`,
    errUnauthorizedTitle: 'Geçersiz Token (Unauthorized)',
    errUnauthorizedMsg: 'Girdiğiniz Personal Access Token (PAT) geçersiz veya süresi dolmuş.',
    errUserNotFoundTitle: 'Kullanıcı Bulunamadı',
    errUserNotFoundMsg: (user) => `"${user}" kullanıcı adına sahip bir GitHub profili bulunamadı. Lütfen kullanıcı adını kontrol edin.`,
    errGenericTitle: 'Sunucu Hatası',
    errGenericMsg: (status) => `GitHub API yanıt vermedi${status ? ` (HTTP ${status})` : ''}.`,

    openGithubProfile: 'GitHub Profilini Aç',
    metricUnfollowers: 'Yalnızca sizin takip ettikleriniz',
    metricUnfollowersDesc: 'Sizi takip etmeyenler',
    metricTotalStars: 'Toplam Yıldız',
    metricTotalStarsDesc: 'Kamusal repolardaki',
    metricFollowers: 'Takipçi',
    metricFollowersDesc: 'Sizi takip edenler',
    metricFollowing: 'Takip Edilen',
    metricFollowingDesc: 'Sizin takip ettikleriniz',
    metricMutuals: 'Karşılıklı',
    metricMutualsDesc: 'Karşılıklı takipleşme',
    metricRepos: 'Repolar',
    metricReposDesc: 'Kamusal depolar',

    tabUnfollowers: 'Yalnızca sizin takip ettikleriniz',
    tabFans: 'Yalnızca sizi takip edenler',
    tabMutuals: 'Karşılıklı takip',
    tabFollowing: 'Tüm Takip Edilenler',

    searchPlaceholder: 'Kullanıcı adı ara...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',
    exportCsv: 'CSV',
    exportJson: 'JSON',

    copyUsername: 'Kullanıcı adını kopyala',
    profileBtn: 'Profil',
    noUsersTitle: 'Hiç Kullanıcı Bulunamadı',
    noUsersMsgSearch: 'Arama kriterlerinize uygun kullanıcı eşleşmedi.',
    noUsersMsgTab: 'Bu sekmede görüntülenecek herhangi bir kullanıcı bulunmuyor.',

    footerRights: 'Tüm hakları saklıdır. GitHub REST API v3 kullanılarak oluşturulmuştur.',
    footerPrivacy: 'Token yalnızca bellekte tutulur ve yalnızca api.github.com adresine gönderilir. WhoDisGit\'in kendi sunucusu yoktur.',

    profileSectionTitle: 'Profil & İstatistikler',
    profileSectionSubtitle: 'Kullanıcı künyesi ve temel hesap metrikleri',
    networkSectionTitle: 'Bağlantı & Takipçi Analizi',
    networkSectionSubtitle: 'Kimin kimi takip ettiğini görün, arayın, sıralayın ve dışa aktarın',
    expandSection: 'Bölümü Genişlet',
    collapseSection: 'Bölümü Daralt',

    reposSectionTitle: 'Depolar & Kamusal Projeler',
    reposSectionSubtitle: 'Kullanıcının geliştirdiği kamusal depolar, yıldız sayıları ve diller',
    repoSearchPlaceholder: 'Repo adı veya açıklama ara...',
    sortByStars: 'En Çok Yıldız',
    sortByForks: 'En Çok Fork',
    sortByUpdated: 'Son Güncellenen',
    sortByName: 'İsim (A-Z)',
    noReposTitle: 'Depo Bulunamadı',
    noReposMsg: 'Arama kriterlerinize uygun herhangi bir depo bulunamadı.',
    forkBadge: 'Fork',
    archivedBadge: 'Arşivlendi',
    repoCountLabel: (count) => `${count} Depo`,

    commitActivityTitle: 'Yıllık Commit & Katkı Grafiği',
    commitActivitySubtitle: 'Son 1 yıldaki kamuya açık commit, PR ve katkı yoğunluğu',
    viewOnGithub: 'GitHub\'da İncele',
    metricGists: 'Kamu Gistleri',
    metricTotalForks: 'Alınan Forklar',
    metricPrimaryLang: 'Baskın Dil',
    metricMemberSince: 'Katılma Tarihi',
    metricSources: 'Kaynak / Özgün',

    rateLimitCountdownTitle: 'GitHub API İstek Limiti Doldu',
    rateLimitCountdownDesc: (remaining) => `Kota sıfırlanmasına kalan süre: ${remaining}.`,
    rateLimitRetryBtn: 'Yeniden Dene',
    rateLimitPatPrompt: 'Beklemek istemiyor musunuz? Kişisel Erişim Tokeni (PAT) girerek 5.000 istek/saat kotasına hemen geçin:',
    rateLimitApplyPat: 'Uygula ve Başlat',
    rateLimitResetReady: 'İstek kotanız sıfırlandı! Analizi tekrar başlatabilirsiniz.',
    snapshotDiffTitle: 'Oturumlar Arası Takipçi Değişimi',
    snapshotComparedWith: (date) => `Önceki tarama ile karşılaştırıldı (${date}):`,
    snapshotNewFollowersCount: (count) => `+${count} Yeni Takipçi`,
    snapshotLostFollowersCount: (count) => `-${count} Takipten Çıkan`,
    snapshotUnchanged: 'Önceki taramadan bu yana takipçi ağınızda değişiklik tespit edilmedi.',
    snapshotTabLost: 'Takipten Çıkanlar (Son Taramadan Beri)',
    snapshotTabGained: 'Yeni Takipçiler (Son Taramadan Beri)',
    snapshotSaveBaseline: 'Temel Anlık Görüntüyü Güncelle',
    snapshotBaselineSaved: 'Anlık görüntü başarıyla kaydedildi!',
    exportMd: 'Markdown (.md)',
    exportNdjson: 'NDJSON (.ndjson)',
    minStarsFilterLabel: 'Min. Yıldız:',
    createdAfterFilterLabel: 'Oluşturulma Tarihi:',
    allStarsOption: 'Tüm Yıldızlar',
    allDatesOption: 'Tüm Zamanlar',

    cancelBtn: 'İptal',
    waitingForLimit: (seconds) => `GitHub yavaşlamamızı istedi. ${seconds} saniye bekleniyor...`,
    errForbiddenTitle: 'Erişim Reddedildi',
    errForbiddenMsg: 'GitHub bu isteği reddetti. Token kullanıyorsanız kuruluş veya SSO kısıtlamalarını kontrol edin.',
    errNetworkTitle: 'Bağlantı Hatası',
    errNetworkMsg: 'GitHub API\'ye ulaşılamadı. Bağlantınızı kontrol edip yeniden deneyin.',
    partialTitle: 'Veriler eksik',
    partialCount: (label, fetched, expected) => `${label}: ${fetched} / ${expected} alındı.`,
    partialBudget: 'Kalan API kotası tüm liste için yeterli değil.',
    partialFailed: 'Bir istek başarısız oldu, bu yüzden liste yarım kaldı.',
    countMismatch: 'GitHub\'ın bildirdiği sayı listeyle birebir aynı değil. Askıya alınmış hesaplar buna yol açabilir.',
    relationUnavailable: 'Liste tam yüklenemediği için bu ilişki hesaplanamıyor.',
    collectedAt: (date) => `Veri zamanı: ${date}`,
    credentialLinkIgnored: 'Bu bağlantıda bir token vardı. Güvenlik için yok sayıldı ve adresten silindi. Token sunucu kayıtlarında kalmış olabilir, GitHub\'dan iptal edin.',
    legacyTokenRemoved: 'Önceki sürümün bu tarayıcıda sakladığı token silindi. Tokenlar artık yalnızca bellekte tutulur.',
    localDataTitle: 'Yerel Veriler',
    localDataDesc: 'Tercihler, son aramalar ve anlık görüntüler yalnızca bu tarayıcıda durur.',
    exportSnapshots: 'Anlık görüntüleri dışa aktar',
    importSnapshots: 'Anlık görüntüleri içe aktar',
    importSucceeded: (count) => `${count} anlık görüntü içe aktarıldı.`,
    importInvalid: 'Bu dosya geçerli bir WhoDisGit anlık görüntüsü değil. Hiçbir şey değiştirilmedi.',
    importTooLarge: 'Dosya 20 MB sınırını aşıyor.',
    storageFailed: 'Tarayıcı veriyi kaydetmedi. Depolama dolu veya kapalı olabilir.',
    deleteLocalData: 'Tüm yerel verileri sil',
    deleteLocalDataConfirm: 'Tüm anlık görüntüler, son aramalar ve tercihler silinecek. Bu işlem geri alınamaz.',
    snapshotUnverified: 'Bu temel görüntü eski bir sürümden geliyor ve eksik olabilir. "Yeni" listesinde eski takipçiler görünebilir.',
    snapshotSkippedPartial: 'Veriler eksik olduğu için anlık görüntü kaydedilmedi ve karşılaştırma yapılmadı.',
    chartLoad: 'Katkı grafiğini yükle',
    chartNotice: 'Grafik ghchart.rshah.org adresinden gelir. Yüklerseniz bu üçüncü taraf, kullanıcı adını ve IP adresinizi görür.',
    showToken: 'Token\'ı göster',
    hideToken: 'Token\'ı gizle',
    removeRecent: (login) => `${login} aramasını kaldır`,
    clearFilters: 'Filtreleri temizle',
    hireable: 'İşe açık',
    repoStars: (count) => `${count} yıldız`,
    repoForks: (count) => `${count} fork`,

    pageTitle: 'WhoDisGit: GitHub\'da sizi kim geri takip ediyor?',
    pageDescription: 'GitHub\'da sizi kimin geri takip ettiğini, kimin etmediğini, son ziyaretinizden beri neyin değiştiğini ve depolarınızın toplamını görün. Tarayıcınızda çalışır, hesap gerekmez.',
    landingTitle: 'Kullanıcı adının ötesinde.',
    landingLead: 'Sizi kimin geri takip ettiğini, kimin etmediğini ve depolarınızın toplamını görün.',
    landingOptions: 'Token ve seçenekler',
    figureNote: 'Şekil kurgusal bir profili gösterir. Her işaret bir hesaptır.',
    figureAlt: (followers, following, mutual) => `Kurgusal bir profilin kesişen iki diski: ${followers} takipçi, ${following} takip edilen hesap, ${mutual} karşılıklı takip.`,
    openDemo: 'Örnek profili aç',
    demoNotice: 'Bu profil ve içindeki tüm hesaplar kurgusaldır. GitHub\'a istek gönderilmedi.',
    demoExit: 'Gerçek bir profili analiz et',
    home: 'WhoDisGit başlangıç sayfası',
    relationsTitle: 'Takibin bir yönü vardır.',
    relationMutualText: 'Birbirinizi takip ediyorsunuz.',
    relationFansText: 'Onlar sizi takip ediyor, siz onları etmiyorsunuz.',
    relationFollowingText: 'Siz onları takip ediyorsunuz, onlar sizi etmiyor. Bu, bir zamanlar ettikleri anlamına gelmez.',
    followersCount: (count) => `${count} takipçi`,
    followingCount: (count) => `${count} takip edilen`,
    starsTitle: 'Her yıldız depolardan sayılır.',
    starsText: 'Bir nokta bir yıldızdır. Çalışma alanında arama yapabilir, yıla veya yıldıza göre süzebilir ve gördüğünüz listeyi dışa aktarabilirsiniz.',
    starsTotal: (stars, repos) => `${repos} kurgusal depoda ${stars} yıldız. En büyük yedisi gösteriliyor.`,
    changesTitle: 'Neyin, ne zamandan beri değiştiğini bilin.',
    changesText: 'GitHub, sizi takip etmeyi kimin bıraktığını kaydetmez. WhoDisGit ilk eksiksiz analizinizi bu tarayıcıda saklar ve sonrakileri onunla karşılaştırır.',
    changesBetween: (days) => `${days} gün`,
    changesBetweenText: 'Bu günlerden birinde oldu. Hangisi olduğunu kimse söyleyemez.',
    changesNew: (count) => `${count} yeni`,
    changesLost: (count) => `${count} kişi artık sizi takip etmiyor`,
    factsTitle: 'Kontrol edebilmeniz için yapıldı.',
    factDataTitle: 'Veriler nereye gider',
    factDataText: 'Tarayıcınız api.github.com ile konuşur. WhoDisGit\'in sunucusu yoktur. Katkı grafiği üçüncü taraftan gelir ve yalnızca onay verirseniz yüklenir.',
    factTokenTitle: 'Token\'ınız',
    factTokenText: 'İsteğe bağlıdır ve izin gerektirmez. Sayfayı kapatana kadar bellekte kalır; bağlantılara, dosyalara veya depolamaya yazılmaz.',
    factMissingTitle: 'Eksik veri',
    factMissingText: 'Tam okunamayan listeler eksik olarak işaretlenir. Kanıtlanamayan bir değer asla sıfır olarak gösterilmez.',
    factCopyTitle: 'Kendi kopyanız',
    factCopyText: 'Her listeyi CSV, JSON, Markdown veya NDJSON olarak dışa aktarın. Kaynak kodu MIT lisansıyla açıktır.',
    exampleData: 'Kurgusal profilden örnek veri.',
    closingTitle: 'Bu kimin gökyüzü?',
    closingAction: 'Kullanıcı adı girin',
    sourceCode: 'GitHub\'da kaynak kodu',
  },
  en: {
    heroBadge: 'GitHub Unfollowers & Profile Analytics',
    heroSubtitle: 'Instantly identify GitHub users who don\'t follow you back, analyze your profile metrics, and manage your follower balance.',
    usernameLabel: 'GitHub Username',
    usernamePlaceholder: 'e.g. octocat',
    patLabel: 'Personal Access Token (PAT)',
    patOptional: '(Optional)',
    patCreateToken: 'Create Token (no scopes needed)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Recent Searches:',
    rememberMe: 'Remember username',
    rememberInfoTooltip: 'Only the username is stored in this browser. The token is never stored and is gone when you close the page.',
    clearRecords: 'Clear Records',
    analyzeBtn: 'Start Analysis',
    analyzingBtn: 'Analyzing...',
    fetchingProfile: 'Fetching GitHub profile...',
    fetchingFollowers: (page, total) => `Fetching followers... (Page ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Fetching following... (Page ${page} / ${total})`,
    calculatingStars: 'Calculating total stargazers across public repos...',
    analysisComplete: 'Analysis completed successfully!',
    themeDark: 'Dark Theme',
    themeLight: 'Light Theme',
    themeSystem: 'System Theme',
    settingsTitle: 'Settings',
    settingsDesc: 'Manage appearance and language preferences',
    themeSection: 'Theme Preference',
    languageSection: 'Language / Dil',
    closeBtn: 'Close',

    errMissingUsernameTitle: 'Missing Username',
    errMissingUsernameMsg: 'Please enter the GitHub username you wish to analyze.',
    errRateLimitTitle: 'API Rate Limit Exceeded',
    errRateLimitMsg: (resetTime) =>
      `Your GitHub API rate limit has been reached.${resetTime ? ` Limit resets at: ${resetTime}.` : ''} Enter a Personal Access Token (PAT) to increase your limit from 60 to 5,000 requests/hr.`,
    errUnauthorizedTitle: 'Invalid Token (Unauthorized)',
    errUnauthorizedMsg: 'The Personal Access Token (PAT) provided is invalid or expired.',
    errUserNotFoundTitle: 'User Not Found',
    errUserNotFoundMsg: (user) => `No GitHub profile found for username "${user}". Please check the spelling.`,
    errGenericTitle: 'Server Error',
    errGenericMsg: (status) => `GitHub API failed to respond${status ? ` (HTTP ${status})` : ''}.`,

    openGithubProfile: 'Open GitHub Profile',
    metricUnfollowers: 'You follow only',
    metricUnfollowersDesc: 'Users not following back',
    metricTotalStars: 'Total Stars',
    metricTotalStarsDesc: 'In public repositories',
    metricFollowers: 'Followers',
    metricFollowersDesc: 'Users following you',
    metricFollowing: 'Following',
    metricFollowingDesc: 'Users you follow',
    metricMutuals: 'Mutuals',
    metricMutualsDesc: 'Mutual connections',
    metricRepos: 'Repos',
    metricReposDesc: 'Public repositories',

    tabUnfollowers: 'You follow only',
    tabFans: 'Follow you only',
    tabMutuals: 'Both ways',
    tabFollowing: 'All Following',

    searchPlaceholder: 'Search username...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',
    exportCsv: 'CSV',
    exportJson: 'JSON',

    copyUsername: 'Copy username',
    profileBtn: 'Profile',
    noUsersTitle: 'No Users Found',
    noUsersMsgSearch: 'No users matched your search criteria.',
    noUsersMsgTab: 'There are no users to display in this tab.',

    footerRights: 'All rights reserved. Built using GitHub REST API v3.',
    footerPrivacy: 'Your token is kept in memory and sent only to api.github.com. WhoDisGit has no server of its own.',

    profileSectionTitle: 'Profile & Metrics',
    profileSectionSubtitle: 'Account overview and core profile metrics',
    networkSectionTitle: 'Network & Follower Analytics',
    networkSectionSubtitle: 'See who follows whom, search, sort and export',
    expandSection: 'Expand section',
    collapseSection: 'Collapse section',

    reposSectionTitle: 'Repositories & Public Projects',
    reposSectionSubtitle: 'Public repositories, star counts, and primary languages',
    repoSearchPlaceholder: 'Search repository name or description...',
    sortByStars: 'Most Stars',
    sortByForks: 'Most Forks',
    sortByUpdated: 'Recently Updated',
    sortByName: 'Name (A-Z)',
    noReposTitle: 'No Repositories Found',
    noReposMsg: 'No repositories matched your search query.',
    forkBadge: 'Fork',
    archivedBadge: 'Archived',
    repoCountLabel: (count) => `${count} Repositories`,

    commitActivityTitle: 'Annual Commit & Contribution Graph',
    commitActivitySubtitle: 'Public contribution density and commits over the past year',
    viewOnGithub: 'View on GitHub',
    metricGists: 'Public Gists',
    metricTotalForks: 'Total Forks',
    metricPrimaryLang: 'Primary Language',
    metricMemberSince: 'Member Since',
    metricSources: 'Source Repos',

    rateLimitCountdownTitle: 'GitHub API Rate Limit Exhausted',
    rateLimitCountdownDesc: (remaining) => `Quota resets in: ${remaining}.`,
    rateLimitRetryBtn: 'Retry Now',
    rateLimitPatPrompt: 'Do not want to wait? Supply a Personal Access Token (PAT) for 5,000 requests/hour right now:',
    rateLimitApplyPat: 'Apply & Run',
    rateLimitResetReady: 'Your API quota has reset! You can rerun the analysis now.',
    snapshotDiffTitle: 'Cross-Session Follower Network Changes',
    snapshotComparedWith: (date) => `Compared with previous session (${date}):`,
    snapshotNewFollowersCount: (count) => `+${count} New Followers`,
    snapshotLostFollowersCount: (count) => `-${count} Lost Followers`,
    snapshotUnchanged: 'No follower changes detected since your last session.',
    snapshotTabLost: 'Unfollowed You (Since Last Scan)',
    snapshotTabGained: 'New Followers (Since Last Scan)',
    snapshotSaveBaseline: 'Update Baseline Snapshot',
    snapshotBaselineSaved: 'Snapshot saved successfully!',
    exportMd: 'Markdown (.md)',
    exportNdjson: 'NDJSON (.ndjson)',
    minStarsFilterLabel: 'Min. Stars:',
    createdAfterFilterLabel: 'Creation Date:',
    allStarsOption: 'All Stars',
    allDatesOption: 'All Time',

    cancelBtn: 'Cancel',
    waitingForLimit: (seconds) => `GitHub asked us to slow down. Waiting ${seconds}s...`,
    errForbiddenTitle: 'Access Denied',
    errForbiddenMsg: 'GitHub refused this request. If you use a token, check its organization or SSO restrictions.',
    errNetworkTitle: 'Connection Problem',
    errNetworkMsg: 'Could not reach the GitHub API. Check your connection and try again.',
    partialTitle: 'Incomplete data',
    partialCount: (label, fetched, expected) => `${label}: ${fetched} of ${expected} loaded.`,
    partialBudget: 'The remaining API quota is too small for the full list.',
    partialFailed: 'A request failed, so the list was cut short.',
    countMismatch: 'GitHub\'s reported count differs from the list. Suspended accounts can cause this.',
    relationUnavailable: 'This cannot be worked out because the list it depends on is incomplete.',
    collectedAt: (date) => `Data from ${date}`,
    credentialLinkIgnored: 'This link contained a token. It was ignored and removed from the address. It may remain in server logs, so revoke it on GitHub.',
    legacyTokenRemoved: 'A token saved in this browser by an earlier version was deleted. Tokens are now kept in memory only.',
    localDataTitle: 'Local Data',
    localDataDesc: 'Preferences, recent searches and snapshots are stored only in this browser.',
    exportSnapshots: 'Export snapshots',
    importSnapshots: 'Import snapshots',
    importSucceeded: (count) => `Snapshots imported: ${count}.`,
    importInvalid: 'This file is not a valid WhoDisGit snapshot export. Nothing was changed.',
    importTooLarge: 'The file is larger than the 20 MB limit.',
    storageFailed: 'The browser did not save the data. Storage may be full or disabled.',
    deleteLocalData: 'Delete all local data',
    deleteLocalDataConfirm: 'All snapshots, recent searches and preferences will be deleted. This cannot be undone.',
    snapshotUnverified: 'This baseline comes from an older version and may be incomplete, so "new" may include earlier followers.',
    snapshotSkippedPartial: 'No snapshot was saved or compared because the data is incomplete.',
    chartLoad: 'Load contribution chart',
    chartNotice: 'The chart comes from ghchart.rshah.org. Loading it shows that third party the username and your IP address.',
    showToken: 'Show token',
    hideToken: 'Hide token',
    removeRecent: (login) => `Remove ${login} from recent searches`,
    clearFilters: 'Clear filters',
    hireable: 'Available for hire',
    repoStars: (count) => `${count} stars`,
    repoForks: (count) => `${count} forks`,

    pageTitle: 'WhoDisGit: who follows you back on GitHub',
    pageDescription: 'See who follows you back on GitHub, who does not, what changed since your last visit, and what your repositories add up to. Runs in your browser, without an account.',
    landingTitle: 'Beyond the username.',
    landingLead: 'See who follows you back, who does not, and what your repositories add up to.',
    landingOptions: 'Token and options',
    figureNote: 'The figure shows a fictional profile. Each mark is one account.',
    figureAlt: (followers, following, mutual) => `Two overlapping discs of a fictional profile: ${followers} followers, ${following} accounts followed, ${mutual} of them mutual.`,
    openDemo: 'Open the demo profile',
    demoNotice: 'This profile and all its accounts are fictional. No request was sent to GitHub.',
    demoExit: 'Analyze a real profile',
    home: 'WhoDisGit start page',
    relationsTitle: 'A follow has a direction.',
    relationMutualText: 'You follow each other.',
    relationFansText: 'They follow you. You do not follow them.',
    relationFollowingText: 'You follow them and they do not follow you. This does not mean that they ever did.',
    followersCount: (count) => `${count} followers`,
    followingCount: (count) => `${count} followed`,
    starsTitle: 'Every star, counted from the repositories.',
    starsText: 'One dot is one star. In the workspace you can search, filter by year or stars, and export what you see.',
    starsTotal: (stars, repos) => `${stars} stars in ${repos} fictional repositories. The seven largest are shown.`,
    changesTitle: 'Know what changed, and since when.',
    changesText: 'GitHub does not record who stopped following you. WhoDisGit keeps your first complete analysis in this browser and compares later ones with it.',
    changesBetween: (days) => `${days} days`,
    changesBetweenText: 'It happened on one of these days. Nobody can tell you which.',
    changesNew: (count) => `${count} new`,
    changesLost: (count) => `${count} no longer follow you`,
    factsTitle: 'Built so you can check it.',
    factDataTitle: 'Where data goes',
    factDataText: 'Your browser talks to api.github.com. There is no WhoDisGit server. The contribution chart comes from a third party and loads only if you agree.',
    factTokenTitle: 'Your token',
    factTokenText: 'It is optional and needs no permissions. It stays in memory until you close the page and never reaches a link, a file or storage.',
    factMissingTitle: 'Missing data',
    factMissingText: 'Lists that could not be read completely are marked as incomplete. What cannot be proven is never shown as zero.',
    factCopyTitle: 'Your copy',
    factCopyText: 'Export any list as CSV, JSON, Markdown or NDJSON. The source code is open under the MIT license.',
    exampleData: 'Example data from the fictional profile.',
    closingTitle: 'Whose sky is it?',
    closingAction: 'Enter a username',
    sourceCode: 'Source code on GitHub',
  },
  es: {
    heroBadge: 'No Seguidores y Analizador de Perfil de GitHub',
    heroSubtitle: 'Detecta al instante quién no te sigue en GitHub, analiza las métricas de tu perfil y gestiona tu balance de seguidores.',
    usernameLabel: 'Usuario de GitHub',
    usernamePlaceholder: 'Ej: octocat',
    patLabel: 'Personal Access Token (PAT)',
    patOptional: '(Opcional)',
    patCreateToken: 'Crear token (sin permisos)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Búsquedas recientes:',
    rememberMe: 'Recordar usuario',
    rememberInfoTooltip: 'Solo el nombre de usuario se guarda en este navegador. El token nunca se guarda y desaparece al cerrar la página.',
    clearRecords: 'Borrar registros',
    analyzeBtn: 'Iniciar análisis',
    analyzingBtn: 'Analizando...',
    fetchingProfile: 'Consultando perfil de GitHub...',
    fetchingFollowers: (page, total) => `Obteniendo seguidores... (Página ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Obteniendo seguidos... (Página ${page} / ${total})`,
    calculatingStars: 'Calculando estrellas totales en repositorios públicos...',
    analysisComplete: '¡Análisis completado con éxito!',
    themeDark: 'Tema Oscuro',
    themeLight: 'Tema Claro',
    themeSystem: 'Tema del Sistema',
    settingsTitle: 'Configuración',
    settingsDesc: 'Gestiona tus preferencias de apariencia e idioma',
    themeSection: 'Preferencia de Tema',
    languageSection: 'Idioma / Language',
    closeBtn: 'Cerrar',

    errMissingUsernameTitle: 'Falta el nombre de usuario',
    errMissingUsernameMsg: 'Por favor, ingresa el nombre de usuario de GitHub que deseas analizar.',
    errRateLimitTitle: 'Límite de peticiones excedido',
    errRateLimitMsg: (resetTime) =>
      `Has alcanzado el límite de peticiones de GitHub API.${resetTime ? ` Se restablece a las: ${resetTime}.` : ''} Ingresa un Token de Acceso Personal (PAT) para aumentar tu límite de 60 a 5.000 peticiones/hora.`,
    errUnauthorizedTitle: 'Token no válido (No autorizado)',
    errUnauthorizedMsg: 'El Token de Acceso Personal (PAT) proporcionado no es válido o ha expirado.',
    errUserNotFoundTitle: 'Usuario no encontrado',
    errUserNotFoundMsg: (user) => `No se encontró ningún perfil de GitHub para el usuario "${user}". Por favor verifica la ortografía.`,
    errGenericTitle: 'Error del servidor',
    errGenericMsg: (status) => `La API de GitHub no respondió${status ? ` (HTTP ${status})` : ''}.`,

    openGithubProfile: 'Abrir perfil de GitHub',
    metricUnfollowers: 'Solo tú sigues',
    metricUnfollowersDesc: 'Usuarios que no te siguen',
    metricTotalStars: 'Estrellas',
    metricTotalStarsDesc: 'En repositorios públicos',
    metricFollowers: 'Seguidores',
    metricFollowersDesc: 'Usuarios que te siguen',
    metricFollowing: 'Siguiendo',
    metricFollowingDesc: 'Usuarios que sigues',
    metricMutuals: 'Mutuos',
    metricMutualsDesc: 'Conexiones mutuas',
    metricRepos: 'Repos',
    metricReposDesc: 'Repositorios públicos',

    tabUnfollowers: 'Solo tú sigues',
    tabFans: 'Solo te siguen',
    tabMutuals: 'Seguimiento mutuo',
    tabFollowing: 'Todos los seguidos',

    searchPlaceholder: 'Buscar usuario...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',
    exportCsv: 'CSV',
    exportJson: 'JSON',

    copyUsername: 'Copiar usuario',
    profileBtn: 'Perfil',
    noUsersTitle: 'No se encontraron usuarios',
    noUsersMsgSearch: 'Ningún usuario coincide con los criterios de búsqueda.',
    noUsersMsgTab: 'No hay usuarios para mostrar en esta pestaña.',

    footerRights: 'Todos los derechos reservados. Desarrollado con GitHub REST API v3.',
    footerPrivacy: 'Su token se mantiene en memoria y solo se envía a api.github.com. WhoDisGit no tiene servidor propio.',

    profileSectionTitle: 'Perfil y Métricas',
    profileSectionSubtitle: 'Resumen de la cuenta y métricas clave',
    networkSectionTitle: 'Análisis de Red y Seguidores',
    networkSectionSubtitle: 'Mira quién sigue a quién, busca, ordena y exporta',
    expandSection: 'Expandir sección',
    collapseSection: 'Contraer sección',

    reposSectionTitle: 'Repositorios y Proyectos Públicos',
    reposSectionSubtitle: 'Repositorios públicos, recuento de estrellas y lenguajes',
    repoSearchPlaceholder: 'Buscar por nombre o descripción...',
    sortByStars: 'Más estrellas',
    sortByForks: 'Más bifurcaciones',
    sortByUpdated: 'Recientemente actualizado',
    sortByName: 'Nombre (A-Z)',
    noReposTitle: 'No se encontraron repositorios',
    noReposMsg: 'Ningún repositorio coincide con tu búsqueda.',
    forkBadge: 'Bifurcación',
    archivedBadge: 'Archivado',
    repoCountLabel: (count) => `${count} Repositorios`,

    commitActivityTitle: 'Gráfico Anual de Commits y Contribuciones',
    commitActivitySubtitle: 'Densidad de contribuciones públicas y commits durante el último año',
    viewOnGithub: 'Ver en GitHub',
    metricGists: 'Gists Públicos',
    metricTotalForks: 'Total Bifurcaciones',
    metricPrimaryLang: 'Lenguaje Principal',
    metricMemberSince: 'Miembro Desde',
    metricSources: 'Repositorios Fuente',

    rateLimitCountdownTitle: 'Límite de solicitudes de la API de GitHub agotado',
    rateLimitCountdownDesc: (remaining) => `Tiempo restante para restablecer la cuota: ${remaining}.`,
    rateLimitRetryBtn: 'Reintentar ahora',
    rateLimitPatPrompt: '¿No quieres esperar? Proporciona un token de acceso personal (PAT) para 5.000 solicitudes/hora:',
    rateLimitApplyPat: 'Aplicar e iniciar',
    rateLimitResetReady: '¡Tu cuota de API se ha restablecido! Puedes volver a ejecutar el análisis.',
    snapshotDiffTitle: 'Cambios en la red entre sesiones',
    snapshotComparedWith: (date) => `Comparado con la sesión anterior (${date}):`,
    snapshotNewFollowersCount: (count) => `+${count} Nuevos seguidores`,
    snapshotLostFollowersCount: (count) => `-${count} Dejaron de seguir`,
    snapshotUnchanged: 'No se detectaron cambios en tus seguidores desde la última sesión.',
    snapshotTabLost: 'Dejaron de seguirte (desde último escaneo)',
    snapshotTabGained: 'Nuevos seguidores (desde último escaneo)',
    snapshotSaveBaseline: 'Actualizar instantánea base',
    snapshotBaselineSaved: '¡Instantánea guardada con éxito!',
    exportMd: 'Markdown (.md)',
    exportNdjson: 'NDJSON (.ndjson)',
    minStarsFilterLabel: 'Estrellas mín.:',
    createdAfterFilterLabel: 'Fecha de creación:',
    allStarsOption: 'Todas las estrellas',
    allDatesOption: 'Todo el tiempo',

    cancelBtn: 'Cancelar',
    waitingForLimit: (seconds) => `GitHub pidió ir más despacio. Esperando ${seconds} s...`,
    errForbiddenTitle: 'Acceso denegado',
    errForbiddenMsg: 'GitHub rechazó la solicitud. Si usa un token, revise las restricciones de organización o SSO.',
    errNetworkTitle: 'Problema de conexión',
    errNetworkMsg: 'No se pudo acceder a la API de GitHub. Compruebe su conexión e inténtelo de nuevo.',
    partialTitle: 'Datos incompletos',
    partialCount: (label, fetched, expected) => `${label}: ${fetched} de ${expected} cargados.`,
    partialBudget: 'La cuota restante de la API no alcanza para la lista completa.',
    partialFailed: 'Falló una solicitud y la lista quedó incompleta.',
    countMismatch: 'El número indicado por GitHub difiere de la lista. Puede deberse a cuentas suspendidas.',
    relationUnavailable: 'No se puede calcular porque la lista necesaria está incompleta.',
    collectedAt: (date) => `Datos del ${date}`,
    credentialLinkIgnored: 'Este enlace contenía un token. Se ignoró y se quitó de la dirección. Puede seguir en registros de servidores, así que revóquelo en GitHub.',
    legacyTokenRemoved: 'Se eliminó un token guardado en este navegador por una versión anterior. Ahora los tokens solo se guardan en memoria.',
    localDataTitle: 'Datos locales',
    localDataDesc: 'Las preferencias, búsquedas recientes y capturas solo se guardan en este navegador.',
    exportSnapshots: 'Exportar capturas',
    importSnapshots: 'Importar capturas',
    importSucceeded: (count) => `Capturas importadas: ${count}.`,
    importInvalid: 'Este archivo no es una exportación válida de capturas de WhoDisGit. No se cambió nada.',
    importTooLarge: 'El archivo supera el límite de 20 MB.',
    storageFailed: 'El navegador no guardó los datos. El almacenamiento puede estar lleno o desactivado.',
    deleteLocalData: 'Eliminar todos los datos locales',
    deleteLocalDataConfirm: 'Se eliminarán todas las capturas, búsquedas recientes y preferencias. No se puede deshacer.',
    snapshotUnverified: 'Esta referencia procede de una versión anterior y puede estar incompleta, por lo que "nuevos" puede incluir seguidores antiguos.',
    snapshotSkippedPartial: 'No se guardó ni comparó ninguna captura porque los datos están incompletos.',
    chartLoad: 'Cargar gráfico de contribuciones',
    chartNotice: 'El gráfico proviene de ghchart.rshah.org. Al cargarlo, ese tercero verá el nombre de usuario y su dirección IP.',
    showToken: 'Mostrar token',
    hideToken: 'Ocultar token',
    removeRecent: (login) => `Quitar ${login} de las búsquedas recientes`,
    clearFilters: 'Borrar filtros',
    hireable: 'Disponible para trabajar',
    repoStars: (count) => `${count} estrellas`,
    repoForks: (count) => `${count} forks`,

    pageTitle: 'WhoDisGit: quién te sigue de vuelta en GitHub',
    pageDescription: 'Descubre quién te sigue de vuelta en GitHub, quién no, qué cambió desde tu última visita y cuánto suman tus repositorios. Funciona en tu navegador, sin cuenta.',
    landingTitle: 'Más allá del nombre de usuario.',
    landingLead: 'Descubre quién te sigue de vuelta, quién no y cuánto suman tus repositorios.',
    landingOptions: 'Token y opciones',
    figureNote: 'La figura muestra un perfil ficticio. Cada marca es una cuenta.',
    figureAlt: (followers, following, mutual) => `Dos discos superpuestos de un perfil ficticio: ${followers} seguidores, ${following} cuentas seguidas, ${mutual} de ellas mutuas.`,
    openDemo: 'Abrir el perfil de ejemplo',
    demoNotice: 'Este perfil y todas sus cuentas son ficticios. No se envió ninguna petición a GitHub.',
    demoExit: 'Analizar un perfil real',
    home: 'Página de inicio de WhoDisGit',
    relationsTitle: 'Seguir tiene una dirección.',
    relationMutualText: 'Os seguís mutuamente.',
    relationFansText: 'Te siguen y tú no los sigues.',
    relationFollowingText: 'Los sigues y no te siguen. Eso no significa que alguna vez lo hicieran.',
    followersCount: (count) => `${count} seguidores`,
    followingCount: (count) => `${count} seguidos`,
    starsTitle: 'Cada estrella, contada desde los repositorios.',
    starsText: 'Un punto es una estrella. En el espacio de trabajo puedes buscar, filtrar por año o estrellas y exportar lo que ves.',
    starsTotal: (stars, repos) => `${stars} estrellas en ${repos} repositorios ficticios. Se muestran los siete mayores.`,
    changesTitle: 'Qué cambió y desde cuándo.',
    changesText: 'GitHub no registra quién dejó de seguirte. WhoDisGit guarda tu primer análisis completo en este navegador y compara con él los siguientes.',
    changesBetween: (days) => `${days} días`,
    changesBetweenText: 'Ocurrió uno de estos días. Nadie puede decirte cuál.',
    changesNew: (count) => `${count} nuevos`,
    changesLost: (count) => `${count} ya no te siguen`,
    factsTitle: 'Hecho para que puedas comprobarlo.',
    factDataTitle: 'Adónde van los datos',
    factDataText: 'Tu navegador habla con api.github.com. WhoDisGit no tiene servidor. El gráfico de contribuciones viene de un tercero y solo se carga si lo aceptas.',
    factTokenTitle: 'Tu token',
    factTokenText: 'Es opcional y no necesita permisos. Permanece en memoria hasta que cierras la página y nunca llega a un enlace, un archivo o el almacenamiento.',
    factMissingTitle: 'Datos que faltan',
    factMissingText: 'Las listas que no se pudieron leer por completo se marcan como incompletas. Lo que no se puede demostrar nunca aparece como cero.',
    factCopyTitle: 'Tu copia',
    factCopyText: 'Exporta cualquier lista como CSV, JSON, Markdown o NDJSON. El código fuente es abierto, con licencia MIT.',
    exampleData: 'Datos de ejemplo del perfil ficticio.',
    closingTitle: '¿De quién es este cielo?',
    closingAction: 'Escribir un usuario',
    sourceCode: 'Código fuente en GitHub',
  },
  de: {
    heroBadge: 'GitHub Entfolger & Profil-Analytics',
    heroSubtitle: 'Erkenne sofort GitHub-Nutzer, die dir nicht zurückfolgen, analysiere deine Profilstatistiken und verwalte dein Follower-Gleichgewicht.',
    usernameLabel: 'GitHub-Benutzername',
    usernamePlaceholder: 'z. B. octocat',
    patLabel: 'Personal Access Token (PAT)',
    patOptional: '(Optional)',
    patCreateToken: 'Token erstellen (ohne Berechtigungen)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Letzte Suchen:',
    rememberMe: 'Benutzername merken',
    rememberInfoTooltip: 'Nur der Benutzername wird in diesem Browser gespeichert. Das Token wird nie gespeichert und verschwindet beim Schließen der Seite.',
    clearRecords: 'Einträge löschen',
    analyzeBtn: 'Analyse starten',
    analyzingBtn: 'Analysiere...',
    fetchingProfile: 'GitHub-Profil wird abgefragt...',
    fetchingFollowers: (page, total) => `Follower werden geladen... (Seite ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Gefolgte werden geladen... (Seite ${page} / ${total})`,
    calculatingStars: 'Gesamtanzahl der Sterne in öffentlichen Repositories wird berechnet...',
    analysisComplete: 'Analyse erfolgreich abgeschlossen!',
    themeDark: 'Dunkles Design',
    themeLight: 'Helles Design',
    themeSystem: 'Systemdesign',
    settingsTitle: 'Einstellungen',
    settingsDesc: 'Erscheinungsbild und Spracheinstellungen verwalten',
    themeSection: 'Design-Einstellung',
    languageSection: 'Sprache / Language',
    closeBtn: 'Schließen',

    errMissingUsernameTitle: 'Benutzername fehlt',
    errMissingUsernameMsg: 'Bitte gib den GitHub-Benutzernamen ein, den du analysieren möchtest.',
    errRateLimitTitle: 'API-Ratenbegrenzung überschritten',
    errRateLimitMsg: (resetTime) =>
      `Dein GitHub-API-Limit wurde erreicht.${resetTime ? ` Limit wird zurückgesetzt um: ${resetTime}.` : ''} Gib ein Personal Access Token (PAT) ein, um dein Limit von 60 auf 5.000 Anfragen/Std. zu erhöhen.`,
    errUnauthorizedTitle: 'Ungültiges Token (Nicht autorisiert)',
    errUnauthorizedMsg: 'Das angegebene Personal Access Token (PAT) ist ungültig oder abgelaufen.',
    errUserNotFoundTitle: 'Benutzer nicht gefunden',
    errUserNotFoundMsg: (user) => `Kein GitHub-Profil für den Benutzernamen "${user}" gefunden. Bitte überprüfe die Schreibweise.`,
    errGenericTitle: 'Serverfehler',
    errGenericMsg: (status) => `GitHub-API hat nicht geantwortet${status ? ` (HTTP ${status})` : ''}.`,

    openGithubProfile: 'GitHub-Profil öffnen',
    metricUnfollowers: 'Nur du folgst',
    metricUnfollowersDesc: 'Folgen dir nicht zurück',
    metricTotalStars: 'Gesamtsterne',
    metricTotalStarsDesc: 'In öffentlichen Repositories',
    metricFollowers: 'Follower',
    metricFollowersDesc: 'Nutzer, die dir folgen',
    metricFollowing: 'Gefolgt',
    metricFollowingDesc: 'Nutzer, denen du folgst',
    metricMutuals: 'Gegenseitig',
    metricMutualsDesc: 'Gegenseitige Verbindungen',
    metricRepos: 'Repos',
    metricReposDesc: 'Öffentliche Repositories',

    tabUnfollowers: 'Nur du folgst',
    tabFans: 'Nur sie folgen',
    tabMutuals: 'Gegenseitig',
    tabFollowing: 'Alle Gefolgten',

    searchPlaceholder: 'Benutzername suchen...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',
    exportCsv: 'CSV',
    exportJson: 'JSON',

    copyUsername: 'Benutzernamen kopieren',
    profileBtn: 'Profil',
    noUsersTitle: 'Keine Benutzer gefunden',
    noUsersMsgSearch: 'Keine Benutzer entsprechen deinen Suchkriterien.',
    noUsersMsgTab: 'In diesem Tab sind keine Benutzer vorhanden.',

    footerRights: 'Alle Rechte vorbehalten. Erstellt mit der GitHub REST API v3.',
    footerPrivacy: 'Ihr Token bleibt im Arbeitsspeicher und wird nur an api.github.com gesendet. WhoDisGit hat keinen eigenen Server.',

    profileSectionTitle: 'Profil & Metriken',
    profileSectionSubtitle: 'Kontoübersicht und Profilmetriken',
    networkSectionTitle: 'Netzwerk- & Follower-Analyse',
    networkSectionSubtitle: 'Sieh, wer wem folgt, suche, sortiere und exportiere',
    expandSection: 'Bereich erweitern',
    collapseSection: 'Bereich einklappen',

    reposSectionTitle: 'Repositories & Öffentliche Projekte',
    reposSectionSubtitle: 'Öffentliche Repositories, Sterne und primäre Sprachen',
    repoSearchPlaceholder: 'Repository nach Name oder Beschreibung suchen...',
    sortByStars: 'Meiste Sterne',
    sortByForks: 'Meiste Forks',
    sortByUpdated: 'Zuletzt aktualisiert',
    sortByName: 'Name (A-Z)',
    noReposTitle: 'Keine Repositories gefunden',
    noReposMsg: 'Keine Repositories entsprechen deiner Suchanfrage.',
    forkBadge: 'Fork',
    archivedBadge: 'Archiviert',
    repoCountLabel: (count) => `${count} Repositories`,

    commitActivityTitle: 'Jährliches Commit- & Beitragsdiagramm',
    commitActivitySubtitle: 'Öffentliche Beitragsdichte und Commits im vergangenen Jahr',
    viewOnGithub: 'Auf GitHub ansehen',
    metricGists: 'Öffentliche Gists',
    metricTotalForks: 'Gesamt-Forks',
    metricPrimaryLang: 'Hauptsprache',
    metricMemberSince: 'Mitglied seit',
    metricSources: 'Quell-Repos',

    rateLimitCountdownTitle: 'GitHub-API-Ratenlimit erschöpft',
    rateLimitCountdownDesc: (remaining) => `Verbleibende Zeit bis zum Zurücksetzen des Kontingents: ${remaining}.`,
    rateLimitRetryBtn: 'Jetzt wiederholen',
    rateLimitPatPrompt: 'Keine Lust zu warten? Geben Sie ein Personal Access Token (PAT) für 5.000 Anfragen/Stunde ein:',
    rateLimitApplyPat: 'Anwenden & Starten',
    rateLimitResetReady: 'Ihr API-Kontingent wurde zurückgesetzt! Sie können die Analyse jetzt erneut ausführen.',
    snapshotDiffTitle: 'Sitzungsübergreifende Follower-Änderungen',
    snapshotComparedWith: (date) => `Verglichen mit der vorherigen Sitzung (${date}):`,
    snapshotNewFollowersCount: (count) => `+${count} Neue Follower`,
    snapshotLostFollowersCount: (count) => `-${count} Verlorene Follower`,
    snapshotUnchanged: 'Keine Änderungen an Ihren Followern seit der letzten Sitzung festgestellt.',
    snapshotTabLost: 'Entfolgt (seit letztem Scan)',
    snapshotTabGained: 'Neue Follower (seit letztem Scan)',
    snapshotSaveBaseline: 'Basis-Schnappschuss aktualisieren',
    snapshotBaselineSaved: 'Schnappschuss erfolgreich gespeichert!',
    exportMd: 'Markdown (.md)',
    exportNdjson: 'NDJSON (.ndjson)',
    minStarsFilterLabel: 'Min. Sterne:',
    createdAfterFilterLabel: 'Erstellungsdatum:',
    allStarsOption: 'Alle Sterne',
    allDatesOption: 'Gesamte Zeit',

    cancelBtn: 'Abbrechen',
    waitingForLimit: (seconds) => `GitHub bittet um eine Pause. Warte ${seconds} s...`,
    errForbiddenTitle: 'Zugriff verweigert',
    errForbiddenMsg: 'GitHub hat die Anfrage abgelehnt. Prüfen Sie bei Token-Nutzung die Organisations- oder SSO-Beschränkungen.',
    errNetworkTitle: 'Verbindungsproblem',
    errNetworkMsg: 'Die GitHub-API ist nicht erreichbar. Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.',
    partialTitle: 'Unvollständige Daten',
    partialCount: (label, fetched, expected) => `${label}: ${fetched} von ${expected} geladen.`,
    partialBudget: 'Das verbleibende API-Kontingent reicht nicht für die ganze Liste.',
    partialFailed: 'Eine Anfrage ist fehlgeschlagen, daher ist die Liste unvollständig.',
    countMismatch: 'Die von GitHub gemeldete Anzahl weicht von der Liste ab. Gesperrte Konten können die Ursache sein.',
    relationUnavailable: 'Dies lässt sich nicht berechnen, weil die benötigte Liste unvollständig ist.',
    collectedAt: (date) => `Daten vom ${date}`,
    credentialLinkIgnored: 'Dieser Link enthielt ein Token. Es wurde ignoriert und aus der Adresse entfernt. Es kann in Serverprotokollen stehen, widerrufen Sie es daher auf GitHub.',
    legacyTokenRemoved: 'Ein von einer früheren Version in diesem Browser gespeichertes Token wurde gelöscht. Tokens bleiben jetzt nur im Arbeitsspeicher.',
    localDataTitle: 'Lokale Daten',
    localDataDesc: 'Einstellungen, letzte Suchen und Snapshots liegen nur in diesem Browser.',
    exportSnapshots: 'Snapshots exportieren',
    importSnapshots: 'Snapshots importieren',
    importSucceeded: (count) => `Importierte Snapshots: ${count}.`,
    importInvalid: 'Diese Datei ist kein gültiger WhoDisGit-Snapshot-Export. Es wurde nichts geändert.',
    importTooLarge: 'Die Datei überschreitet das Limit von 20 MB.',
    storageFailed: 'Der Browser hat die Daten nicht gespeichert. Der Speicher ist möglicherweise voll oder deaktiviert.',
    deleteLocalData: 'Alle lokalen Daten löschen',
    deleteLocalDataConfirm: 'Alle Snapshots, letzten Suchen und Einstellungen werden gelöscht. Das kann nicht rückgängig gemacht werden.',
    snapshotUnverified: 'Diese Basis stammt aus einer älteren Version und ist evtl. unvollständig. "Neu" kann daher frühere Follower enthalten.',
    snapshotSkippedPartial: 'Wegen unvollständiger Daten wurde kein Snapshot gespeichert oder verglichen.',
    chartLoad: 'Beitragsdiagramm laden',
    chartNotice: 'Das Diagramm kommt von ghchart.rshah.org. Beim Laden sieht dieser Dritte den Benutzernamen und Ihre IP-Adresse.',
    showToken: 'Token anzeigen',
    hideToken: 'Token verbergen',
    removeRecent: (login) => `${login} aus den letzten Suchen entfernen`,
    clearFilters: 'Filter zurücksetzen',
    hireable: 'Offen für Jobangebote',
    repoStars: (count) => `${count} Sterne`,
    repoForks: (count) => `${count} Forks`,

    pageTitle: 'WhoDisGit: Wer folgt dir auf GitHub zurück?',
    pageDescription: 'Sieh, wer dir auf GitHub zurückfolgt, wer nicht, was sich seit deinem letzten Besuch geändert hat und was deine Repositories zusammen ergeben. Läuft im Browser, ohne Konto.',
    landingTitle: 'Mehr als ein Benutzername.',
    landingLead: 'Sieh, wer dir zurückfolgt, wer nicht, und was deine Repositories zusammen ergeben.',
    landingOptions: 'Token und Optionen',
    figureNote: 'Die Abbildung zeigt ein erfundenes Profil. Jede Markierung ist ein Konto.',
    figureAlt: (followers, following, mutual) => `Zwei überlappende Scheiben eines erfundenen Profils: ${followers} Follower, ${following} gefolgte Konten, davon ${mutual} gegenseitig.`,
    openDemo: 'Beispielprofil öffnen',
    demoNotice: 'Dieses Profil und alle seine Konten sind erfunden. Es wurde keine Anfrage an GitHub gesendet.',
    demoExit: 'Echtes Profil analysieren',
    home: 'WhoDisGit-Startseite',
    relationsTitle: 'Folgen hat eine Richtung.',
    relationMutualText: 'Ihr folgt einander.',
    relationFansText: 'Sie folgen dir. Du folgst ihnen nicht.',
    relationFollowingText: 'Du folgst ihnen, sie folgen dir nicht. Das heißt nicht, dass sie es je getan haben.',
    followersCount: (count) => `${count} Follower`,
    followingCount: (count) => `${count} gefolgt`,
    starsTitle: 'Jeder Stern, aus den Repositories gezählt.',
    starsText: 'Ein Punkt ist ein Stern. Im Arbeitsbereich kannst du suchen, nach Jahr oder Sternen filtern und exportieren, was du siehst.',
    starsTotal: (stars, repos) => `${stars} Sterne in ${repos} erfundenen Repositories. Gezeigt werden die sieben größten.`,
    changesTitle: 'Was sich geändert hat, und seit wann.',
    changesText: 'GitHub hält nicht fest, wer dir nicht mehr folgt. WhoDisGit speichert deine erste vollständige Analyse in diesem Browser und vergleicht spätere damit.',
    changesBetween: (days) => `${days} Tage`,
    changesBetweenText: 'An einem dieser Tage ist es passiert. An welchem, kann dir niemand sagen.',
    changesNew: (count) => `${count} neu`,
    changesLost: (count) => `${count} folgen dir nicht mehr`,
    factsTitle: 'Gebaut, damit du es prüfen kannst.',
    factDataTitle: 'Wohin Daten gehen',
    factDataText: 'Dein Browser spricht mit api.github.com. Einen WhoDisGit-Server gibt es nicht. Das Beitragsdiagramm kommt von einem Drittanbieter und lädt nur, wenn du zustimmst.',
    factTokenTitle: 'Dein Token',
    factTokenText: 'Es ist optional und braucht keine Berechtigungen. Es bleibt im Arbeitsspeicher, bis du die Seite schließt, und gelangt nie in einen Link, eine Datei oder den Browserspeicher.',
    factMissingTitle: 'Fehlende Daten',
    factMissingText: 'Listen, die nicht vollständig gelesen werden konnten, sind als unvollständig markiert. Was sich nicht belegen lässt, erscheint nie als Null.',
    factCopyTitle: 'Deine Kopie',
    factCopyText: 'Exportiere jede Liste als CSV, JSON, Markdown oder NDJSON. Der Quellcode ist offen und steht unter der MIT-Lizenz.',
    exampleData: 'Beispieldaten aus dem erfundenen Profil.',
    closingTitle: 'Wessen Himmel ist das?',
    closingAction: 'Benutzernamen eingeben',
    sourceCode: 'Quellcode auf GitHub',
  },
  fr: {
    heroBadge: 'Désabonnements & Analyse de Profil GitHub',
    heroSubtitle: 'Identifiez instantanément les utilisateurs GitHub qui ne vous suivent pas en retour, analysez vos métriques et gérez votre communauté.',
    usernameLabel: 'Nom d\'utilisateur GitHub',
    usernamePlaceholder: 'ex. octocat',
    patLabel: 'Jeton d\'accès personnel (PAT)',
    patOptional: '(Optionnel)',
    patCreateToken: 'Créer un jeton (sans permission)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Recherches récentes :',
    rememberMe: 'Mémoriser le nom d’utilisateur',
    rememberInfoTooltip: 'Seul le nom d’utilisateur est stocké dans ce navigateur. Le jeton n’est jamais stocké et disparaît à la fermeture de la page.',
    clearRecords: 'Effacer les entrées',
    analyzeBtn: 'Lancer l\'analyse',
    analyzingBtn: 'Analyse en cours...',
    fetchingProfile: 'Récupération du profil GitHub...',
    fetchingFollowers: (page, total) => `Chargement des abonnés... (Page ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Chargement des abonnements... (Page ${page} / ${total})`,
    calculatingStars: 'Calcul du nombre total d\'étoiles des dépôts publics...',
    analysisComplete: 'Analyse terminée avec succès !',
    themeDark: 'Thème Sombre',
    themeLight: 'Thème Clair',
    themeSystem: 'Thème du Système',
    settingsTitle: 'Paramètres',
    settingsDesc: 'Gérer les préférences d\'affichage et de langue',
    themeSection: 'Préférence de thème',
    languageSection: 'Langue / Language',
    closeBtn: 'Fermer',

    errMissingUsernameTitle: 'Nom d\'utilisateur manquant',
    errMissingUsernameMsg: 'Veuillez saisir le nom d\'utilisateur GitHub à analyser.',
    errRateLimitTitle: 'Limite de requêtes API atteinte',
    errRateLimitMsg: (resetTime) =>
      `Votre limite de requêtes GitHub API a été atteinte.${resetTime ? ` Réinitialisation prévue à : ${resetTime}.` : ''} Renseignez un jeton personnel (PAT) pour passer de 60 à 5 000 requêtes/heure.`,
    errUnauthorizedTitle: 'Jeton invalide (Non autorisé)',
    errUnauthorizedMsg: 'Le jeton d\'accès personnel (PAT) fourni est invalide ou a expiré.',
    errUserNotFoundTitle: 'Utilisateur introuvable',
    errUserNotFoundMsg: (user) => `Aucun profil GitHub trouvé pour le nom d'utilisateur "${user}". Veuillez vérifier l'orthographe.`,
    errGenericTitle: 'Erreur de serveur',
    errGenericMsg: (status) => `L'API GitHub n'a pas répondu${status ? ` (HTTP ${status})` : ''}.`,

    openGithubProfile: 'Ouvrir le profil GitHub',
    metricUnfollowers: 'Suivis sans retour',
    metricUnfollowersDesc: 'Ne vous suivent pas en retour',
    metricTotalStars: 'Total Étoiles',
    metricTotalStarsDesc: 'Sur les dépôts publics',
    metricFollowers: 'Abonnés',
    metricFollowersDesc: 'Utilisateurs qui vous suivent',
    metricFollowing: 'Abonnements',
    metricFollowingDesc: 'Utilisateurs que vous suivez',
    metricMutuals: 'Réciproques',
    metricMutualsDesc: 'Connexions mutuelles',
    metricRepos: 'Dépôts',
    metricReposDesc: 'Dépôts publics',

    tabUnfollowers: 'Suivis sans retour',
    tabFans: 'Abonnés non suivis',
    tabMutuals: 'Abonnements réciproques',
    tabFollowing: 'Tous les abonnements',

    searchPlaceholder: 'Rechercher un utilisateur...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',
    exportCsv: 'CSV',
    exportJson: 'JSON',

    copyUsername: 'Copier l\'identifiant',
    profileBtn: 'Profil',
    noUsersTitle: 'Aucun utilisateur trouvé',
    noUsersMsgSearch: 'Aucun utilisateur ne correspond à vos critères de recherche.',
    noUsersMsgTab: 'Aucun utilisateur à afficher dans cet onglet.',

    footerRights: 'Tous droits réservés. Conçu avec l\'API REST GitHub v3.',
    footerPrivacy: 'Votre jeton reste en mémoire et n’est envoyé qu’à api.github.com. WhoDisGit n’a pas de serveur propre.',

    profileSectionTitle: 'Profil & Métriques',
    profileSectionSubtitle: 'Aperçu du compte et métriques principales',
    networkSectionTitle: 'Analyse du Réseau & Abonnés',
    networkSectionSubtitle: 'Voyez qui suit qui, cherchez, triez et exportez',
    expandSection: 'Développer la section',
    collapseSection: 'Réduire la section',

    reposSectionTitle: 'Dépôts & Projets Publics',
    reposSectionSubtitle: 'Dépôts publics, nombre d\'étoiles et langages',
    repoSearchPlaceholder: 'Rechercher par nom ou description...',
    sortByStars: 'Plus d\'étoiles',
    sortByForks: 'Plus de forks',
    sortByUpdated: 'Récemment mis à jour',
    sortByName: 'Nom (A-Z)',
    noReposTitle: 'Aucun dépôt trouvé',
    noReposMsg: 'Aucun dépôt ne correspond à votre recherche.',
    forkBadge: 'Fork',
    archivedBadge: 'Archivé',
    repoCountLabel: (count) => `${count} Dépôts`,

    commitActivityTitle: 'Graphique Annuel des Commits et Contributions',
    commitActivitySubtitle: 'Densité des contributions publiques et commits au cours de l\'année écoulée',
    viewOnGithub: 'Voir sur GitHub',
    metricGists: 'Gists Publics',
    metricTotalForks: 'Total Forks',
    metricPrimaryLang: 'Langage Principal',
    metricMemberSince: 'Membre depuis',
    metricSources: 'Dépôts Sources',

    rateLimitCountdownTitle: 'Limite de requêtes API GitHub atteinte',
    rateLimitCountdownDesc: (remaining) => `Temps restant avant réinitialisation: ${remaining}.`,
    rateLimitRetryBtn: 'Réessayer maintenant',
    rateLimitPatPrompt: 'Vous ne voulez pas attendre ? Fournissez un jeton d’accès personnel (PAT) pour 5 000 requêtes/heure :',
    rateLimitApplyPat: 'Appliquer et lancer',
    rateLimitResetReady: 'Votre quota API a été réinitialisé ! Vous pouvez relancer l’analyse.',
    snapshotDiffTitle: 'Évolution du réseau entre sessions',
    snapshotComparedWith: (date) => `Comparé avec la session précédente (${date}) :`,
    snapshotNewFollowersCount: (count) => `+${count} Nouveaux abonnés`,
    snapshotLostFollowersCount: (count) => `-${count} Désabonnements`,
    snapshotUnchanged: 'Aucun changement détecté dans votre réseau depuis votre dernière session.',
    snapshotTabLost: 'Désabonnés (depuis le dernier scan)',
    snapshotTabGained: 'Nouveaux abonnés (depuis le dernier scan)',
    snapshotSaveBaseline: 'Mettre à jour la capture de référence',
    snapshotBaselineSaved: 'Capture enregistrée avec succès !',
    exportMd: 'Markdown (.md)',
    exportNdjson: 'NDJSON (.ndjson)',
    minStarsFilterLabel: 'Étoiles min. :',
    createdAfterFilterLabel: 'Date de création :',
    allStarsOption: 'Toutes les étoiles',
    allDatesOption: 'Toutes dates',

    cancelBtn: 'Annuler',
    waitingForLimit: (seconds) => `GitHub demande de ralentir. Attente de ${seconds} s...`,
    errForbiddenTitle: 'Accès refusé',
    errForbiddenMsg: 'GitHub a refusé la requête. Si vous utilisez un jeton, vérifiez ses restrictions d’organisation ou SSO.',
    errNetworkTitle: 'Problème de connexion',
    errNetworkMsg: 'Impossible de joindre l’API GitHub. Vérifiez votre connexion et réessayez.',
    partialTitle: 'Données incomplètes',
    partialCount: (label, fetched, expected) => `${label} : ${fetched} sur ${expected} chargés.`,
    partialBudget: 'Le quota API restant ne suffit pas pour la liste complète.',
    partialFailed: 'Une requête a échoué, la liste est donc tronquée.',
    countMismatch: 'Le nombre indiqué par GitHub diffère de la liste. Des comptes suspendus peuvent en être la cause.',
    relationUnavailable: 'Calcul impossible, car la liste nécessaire est incomplète.',
    collectedAt: (date) => `Données du ${date}`,
    credentialLinkIgnored: 'Ce lien contenait un jeton. Il a été ignoré et retiré de l’adresse. Il peut subsister dans des journaux de serveur : révoquez-le sur GitHub.',
    legacyTokenRemoved: 'Un jeton enregistré dans ce navigateur par une version antérieure a été supprimé. Les jetons restent désormais uniquement en mémoire.',
    localDataTitle: 'Données locales',
    localDataDesc: 'Préférences, recherches récentes et captures sont stockées uniquement dans ce navigateur.',
    exportSnapshots: 'Exporter les captures',
    importSnapshots: 'Importer des captures',
    importSucceeded: (count) => `Captures importées : ${count}.`,
    importInvalid: 'Ce fichier n’est pas un export de captures WhoDisGit valide. Rien n’a été modifié.',
    importTooLarge: 'Le fichier dépasse la limite de 20 Mo.',
    storageFailed: 'Le navigateur n’a pas enregistré les données. Le stockage est peut-être plein ou désactivé.',
    deleteLocalData: 'Supprimer toutes les données locales',
    deleteLocalDataConfirm: 'Toutes les captures, recherches récentes et préférences seront supprimées. Cette action est irréversible.',
    snapshotUnverified: 'Cette référence vient d’une ancienne version et peut être incomplète : « nouveaux » peut inclure d’anciens abonnés.',
    snapshotSkippedPartial: 'Aucune capture n’a été enregistrée ni comparée, car les données sont incomplètes.',
    chartLoad: 'Charger le graphique de contributions',
    chartNotice: 'Le graphique provient de ghchart.rshah.org. En le chargeant, ce tiers voit le nom d’utilisateur et votre adresse IP.',
    showToken: 'Afficher le jeton',
    hideToken: 'Masquer le jeton',
    removeRecent: (login) => `Retirer ${login} des recherches récentes`,
    clearFilters: 'Effacer les filtres',
    hireable: 'Disponible pour un emploi',
    repoStars: (count) => `${count} étoiles`,
    repoForks: (count) => `${count} forks`,

    pageTitle: 'WhoDisGit : qui vous suit en retour sur GitHub',
    pageDescription: 'Découvrez qui vous suit en retour sur GitHub, qui ne le fait pas, ce qui a changé depuis votre dernière visite et le total de vos dépôts. Fonctionne dans votre navigateur, sans compte.',
    landingTitle: 'Au-delà du nom d’utilisateur.',
    landingLead: 'Découvrez qui vous suit en retour, qui ne le fait pas, et le total de vos dépôts.',
    landingOptions: 'Jeton et options',
    figureNote: 'La figure montre un profil fictif. Chaque marque est un compte.',
    figureAlt: (followers, following, mutual) => `Deux disques superposés d’un profil fictif : ${followers} abonnés, ${following} comptes suivis, dont ${mutual} réciproques.`,
    openDemo: 'Ouvrir le profil d’exemple',
    demoNotice: 'Ce profil et tous ses comptes sont fictifs. Aucune requête n’a été envoyée à GitHub.',
    demoExit: 'Analyser un vrai profil',
    home: 'Page d’accueil de WhoDisGit',
    relationsTitle: 'Un abonnement a un sens.',
    relationMutualText: 'Vous vous suivez mutuellement.',
    relationFansText: 'Ces comptes vous suivent, vous ne les suivez pas.',
    relationFollowingText: 'Vous suivez ces comptes, ils ne vous suivent pas. Cela ne signifie pas qu’ils l’aient déjà fait.',
    followersCount: (count) => `${count} abonnés`,
    followingCount: (count) => `${count} suivis`,
    starsTitle: 'Chaque étoile, comptée depuis les dépôts.',
    starsText: 'Un point est une étoile. Dans l’espace de travail, vous pouvez chercher, filtrer par année ou par étoiles et exporter ce que vous voyez.',
    starsTotal: (stars, repos) => `${stars} étoiles dans ${repos} dépôts fictifs. Les sept plus grands sont affichés.`,
    changesTitle: 'Ce qui a changé, et depuis quand.',
    changesText: 'GitHub n’enregistre pas qui a cessé de vous suivre. WhoDisGit garde votre première analyse complète dans ce navigateur et y compare les suivantes.',
    changesBetween: (days) => `${days} jours`,
    changesBetweenText: 'C’est arrivé l’un de ces jours. Personne ne peut dire lequel.',
    changesNew: (count) => `${count} nouveaux`,
    changesLost: (count) => `${count} ne vous suivent plus`,
    factsTitle: 'Conçu pour que vous puissiez vérifier.',
    factDataTitle: 'Où vont les données',
    factDataText: 'Votre navigateur parle à api.github.com. WhoDisGit n’a pas de serveur. Le graphique de contributions vient d’un tiers et ne se charge que si vous l’acceptez.',
    factTokenTitle: 'Votre jeton',
    factTokenText: 'Il est facultatif et ne demande aucune permission. Il reste en mémoire jusqu’à la fermeture de la page et n’atteint jamais un lien, un fichier ou le stockage.',
    factMissingTitle: 'Données manquantes',
    factMissingText: 'Les listes qui n’ont pas pu être lues en entier sont signalées comme incomplètes. Ce qui ne peut être prouvé n’apparaît jamais comme zéro.',
    factCopyTitle: 'Votre copie',
    factCopyText: 'Exportez chaque liste en CSV, JSON, Markdown ou NDJSON. Le code source est ouvert, sous licence MIT.',
    exampleData: 'Données d’exemple du profil fictif.',
    closingTitle: 'À qui est ce ciel ?',
    closingAction: 'Saisir un nom d’utilisateur',
    sourceCode: 'Code source sur GitHub',
  }
};
