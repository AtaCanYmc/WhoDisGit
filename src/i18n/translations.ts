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

export const translations: Record<Language, TranslationSchema> = {
  tr: {
    usernameLabel: 'GitHub Kullanıcı Adı',
    usernamePlaceholder: 'Örn: octocat',
    patLabel: 'Personal Access Token (PAT)',
    patOptional: '(Opsiyonel)',
    patCreateToken: 'Token Oluştur (yetki gerekmez)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Son Aramalar:',
    rememberMe: 'Kullanıcı Adını Hatırla',
    rememberInfoTooltip: 'Yalnızca kullanıcı adı bu tarayıcıda saklanır. Token hiçbir zaman saklanmaz, sayfa kapanınca silinir.',
    analyzeBtn: 'Analizi Başlat',
    analyzingBtn: 'Analiz Ediliyor...',
    analysisStarted: (login) => `${login} analiz ediliyor.`,
    analysisReady: (login) => `${login} analizi hazır.`,
    fetchingProfile: 'GitHub profili sorgulanıyor...',
    copiedUsername: (login) => `${login} kopyalandı.`,
    localDataDeleted: 'Yerel veriler silindi.',
    fetchingFollowers: (page, total) => `Takipçiler çekiliyor... (Sayfa ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Takip Edilenler çekiliyor... (Sayfa ${page} / ${total})`,
    calculatingStars: 'Kamuya açık repoların yıldız sayıları hesaplanıyor...',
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
    metricTotalStars: 'Toplam Yıldız',
    metricFollowers: 'Takipçi',
    metricFollowing: 'Takip Edilen',
    metricRepos: 'Repolar',

    tabUnfollowers: 'Yalnızca sizin takip ettikleriniz',
    tabFans: 'Yalnızca sizi takip edenler',
    tabMutuals: 'Karşılıklı takip',
    tabFollowing: 'Tüm takip edilenler',

    searchPlaceholder: 'Kullanıcı adı ara...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',

    copyUsername: 'Kullanıcı adını kopyala',
    profileBtn: 'Profil',
    noUsersTitle: 'Hiç Kullanıcı Bulunamadı',
    noUsersMsgSearch: 'Arama kriterlerinize uygun kullanıcı eşleşmedi.',
    noUsersMsgTab: 'Bu sekmede görüntülenecek herhangi bir kullanıcı bulunmuyor.',

    footerRights: 'Tüm hakları saklıdır. GitHub REST API v3 kullanılarak oluşturulmuştur.',
    footerPrivacy: 'Token yalnızca bellekte tutulur ve yalnızca api.github.com adresine gönderilir. WhoDisGit\'in kendi sunucusu yoktur.',

    repoSearchPlaceholder: 'Ad veya açıklama ara...',
    repoDetails: 'Ayrıntılar',
    repoDetailsLoading: 'Depo ayrıntıları yükleniyor…',
    repoDetailsUnavailable: 'Depo ayrıntıları kullanılamıyor.',
    repoDetailsRetry: 'Tekrar dene',
    repoDefaultBranch: 'Varsayılan dal',
    repoLastPush: 'Son push',
    sortByStars: 'En Çok Yıldız',
    sortByForks: 'En Çok Fork',
    sortByUpdated: 'Son Güncellenen',
    sortByName: 'İsim (A-Z)',
    noReposTitle: 'Depo Bulunamadı',
    noReposMsg: 'Arama kriterlerinize uygun herhangi bir depo bulunamadı.',
    forkBadge: 'Fork',
    archivedBadge: 'Arşivlendi',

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
    snapshotTabLost: 'Artık sizi takip etmeyenler',
    snapshotTabGained: 'Yeni takipçiler',
    snapshotSaveBaseline: 'Bu analizi karşılaştırma noktası yap',
    snapshotBaselineSaved: 'Karşılaştırma noktası olarak kaydedildi',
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
    historyCaptureTitle: 'Gözlem geçmişi',
    historyCaptureDescription: 'Mevcut takipçi kimliklerini, depo ölçümlerini ve veri kapsamını bu tarayıcıda sakla. İlk kayıtta bu hesabın eski karşılaştırma noktası da kopyalanır. Yalnızca bu düğmeye bastığında kaydedilir.',
    historySave: 'Gözlemi kaydet',
    historySaving: 'Kaydediliyor…',
    historySaved: 'Gözlem kaydedildi.',
    historyFull: 'Geçmiş kapasitesi dolu. Yer açmak için eski gözlemleri sil. Önce Ayarlar’dan dışa aktarabilirsin.',
    historyExport: 'Geçmişi dışa aktar',
    historyImport: 'Geçmişi içe aktar',
    historyDeleteFailed: 'Tüm yerel veriler silinemedi. Lütfen yeniden dene.',
    historyConflict: 'Geçmişte çakışan kayıt veya temel görüntü var. İçe aktarma yapılmadı.',
    historyEmpty: 'Bu hesap için kayıtlı gözlem yok.',
    historyListTitle: 'Kayıtlı gözlemler',
    historyBaseline: 'Temel',
    historyBaselineNote: 'Temel gözlem, tarihler arası karşılaştırmaların başlangıç noktası olacak. Yukarıdaki değişiklikler kendi karşılaştırma noktasını kullanmaya devam eder.',
    historyPin: 'Temel yap',
    historyDelete: 'Sil',
    historyDeleteTitle: 'Gözlemler silinsin mi?',
    historyDeletesBaseline: 'Temel gözlem de silinecek. Yerine başka bir gözlem seçilmez.',
    historyKeepLabel: 'Saklanacak en yeni gözlem sayısı',
    historyKeepBtn: 'Eskileri sil',
    historyDeleteAccount: 'Bu hesabın tümünü sil',
    historyReadFailed: 'Gözlem geçmişi okunamadı. Tarayıcı depolaması kapalı olabilir.',
    historyCopied: 'Eski karşılaştırma noktasından kopyalandı',
    historyAccounts: 'Hesaplara göre gözlem geçmişi',
    historyUsed: (count, max) => `${max} gözlemden ${count} tanesi kullanılıyor`,
    historyDeleteText: (count) => `${count} gözlem bu tarayıcıdan silinecek. Bu işlem geri alınamaz.`,
    historyDeleted: (count) => `${count} gözlem silindi.`,
    historyCount: (count) => `${count} gözlem`,
    localDataDesc: 'Tercihler, son aramalar, anlık görüntüler ve gözlem geçmişi yalnızca bu tarayıcıda durur.',
    exportSnapshots: 'Anlık görüntüleri dışa aktar',
    importSnapshots: 'Anlık görüntüleri içe aktar',
    importSucceeded: (count) => `${count} anlık görüntü içe aktarıldı.`,
    importInvalid: 'Bu dosya geçerli bir WhoDisGit anlık görüntüsü değil. Hiçbir şey değiştirilmedi.',
    importTooLarge: 'Dosya 20 MB sınırını aşıyor.',
    storageFailed: 'Tarayıcı veriyi kaydetmedi. Depolama dolu veya kapalı olabilir.',
    deleteLocalData: 'Tüm yerel verileri sil',
    deleteLocalDataConfirm: 'Tüm anlık görüntüler, gözlem geçmişi, son aramalar ve tercihler silinecek. Bu işlem geri alınamaz.',
    snapshotUnverified: 'Bu temel görüntünün tamlığı doğrulanmadı. Yeni takipçiler gösterilemiyor.',
    snapshotSkippedPartial: 'Veriler eksik olduğu için karşılaştırma yapılmadı ve karşılaştırma noktası kaydedilmedi.',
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
    licenses: 'Üçüncü taraf lisansları',

    viewsLabel: 'Görünümler',
    viewNetwork: 'Ağ',
    viewChanges: 'Değişiklikler',
    viewRepositories: 'Depolar',
    viewProfile: 'Profil',
    tabFollowers: 'Tüm takipçiler',
    unknown: 'Bilinmiyor',
    stateComplete: 'Tüm listeler eksiksiz',
    accountsShown: (shown, total) => `${total} hesaptan ${shown} tanesi gösteriliyor`,
    reposShown: (shown, total) => `${total} depodan ${shown} tanesi bulundu`,
    noUsersIncomplete: 'Yüklenen hesapların hiçbiri bu gruba uymuyor. Liste eksik, bu yüzden başka hesaplar olabilir.',
    changesSince: (date) => `${date} tarihinden beri`,
    changesNone: (date) => `${date} tarihinden beri takipçi değişikliği yok`,
    changesExplain: 'Bu tarayıcıda saklanan karşılaştırma noktasıyla karşılaştırıldı. Siz değiştirene kadar aynı kalır.',
    baselineFirstTitle: 'Bu analiz karşılaştırma noktanız',
    baselineFirstText: 'Bu tarayıcıda saklandı. Kimlerin yeni geldiğini ve kimlerin artık takip etmediğini görmek için bu hesabı daha sonra yeniden analiz edin.',
    baselineMissingTitle: 'Karşılaştırma yapılamadı',
    sortLabel: 'Sırala',
    columnName: 'Ad',
    columnLanguage: 'Dil',
    columnStars: 'Yıldız',
    columnForks: 'Fork',
    columnCreated: 'Oluşturulma',
    columnUpdated: 'Güncelleme',
    showAllRepos: (count) => `${count} deponun tümünü göster`,
    noPublicRepos: 'Bu profilin herkese açık deposu yok.',
    reposNotLoaded: 'Depolar yüklenemedi, bu yüzden yıldız ve depo sayıları bilinmiyor.',
    profileLocation: 'Konum',
    profileCompany: 'Şirket',
    profileWebsite: 'Web sitesi',
    quotaSavedTitle: 'Kalan istekler tüm listelere yetmiyor',
    quotaSavedText: (required, available) => `Listelerin tümü ${required} istek gerektiriyor, GitHub ise sıfırlanana kadar yalnızca ${available} isteğe izin veriyordu. Tamamlanamayacak listeler istenmedi.`,
    loadFailedTitle: 'Uygulamanın bir bölümü yüklenemedi',
    loadFailedText: 'Bağlantınız kesilmiş veya yeni bir sürüm yayımlanmış olabilir. Sayfayı yeniden yükleyin.',
    reload: 'Yeniden yükle',

    discFollowers: (count) => `Takipçi: ${count}`,
    discFollowing: (count) => `Takip edilen: ${count}`,
    networkFigureAlt: (followers, following, mutual) => `İç içe geçen iki daire: ${followers}, ${following}, karşılıklı: ${mutual}. Listeler aynı hesapları içerir.`,
    figureApartAlt: (followers, following) => `Ayrı duran iki daire: ${followers}, ${following}. Kaç hesabın ortak olduğu bilinmiyor.`,
    figureHint: 'Her işaret bir hesaptır. Alanlar sayıları gösterir, konumun anlamı yoktur. Kim olduğunu görmek için bir işaret seçin.',
    figureGroupedHint: (count) => `Her işaret yaklaşık ${count} hesabı temsil eder. Alanlar sayıları gösterir, konumun anlamı yoktur. Tek tek hesaplar listededir.`,
    figureApartHint: 'Listeler eksik olduğu için ortak hesaplar bilinmiyor ve daireler ayrı duruyor. Her gri işaret yüklenmiş bir hesaptır, boş alan yüklenmemiş olanları gösterir.',
    relationFollowingShort: 'Siz takip ediyorsunuz. O sizi takip etmiyor.',
    cardOpen: 'Kart oluştur',
    cardTitle: 'Kimlik kartı',
    cardLead: 'Kart tarayıcınızda oluşturulur ve hiçbir yere gönderilmez. Yalnızca sayıları gösterir, başka hesapların adını göstermez.',
    cardOthers: 'Bu sizin profiliniz değilse paylaşmadan önce sahibine sorun.',
    cardPreview: 'Kart önizlemesi',
    cardFormat: 'Biçim',
    cardLandscape: 'Yatay',
    cardSquare: 'Kare',
    cardPortrait: 'Dikey',
    cardShow: 'Kartta göster',
    cardName: 'Ad',
    cardLogin: 'Kullanıcı adı',
    cardRelations: 'Takip ilişkileri',
    cardAvatar: 'Profil resmi',
    cardRepos: 'Depolar',
    cardStars: 'Yıldızlar',
    cardSince: 'GitHub\'a katılma',
    cardFans: 'Yalnızca takipçi',
    cardMutual: 'Karşılıklı',
    cardFollowing: 'Yalnızca takip edilen',
    cardSavePng: 'PNG olarak kaydet',
    cardSaveSvg: 'SVG olarak kaydet',
    cardSaved: 'Kart kaydedildi.',
    cardSaveFailed: 'Kart kaydedilemedi. Tekrar deneyin veya diğer dosya türünü seçin.',
    cardAvatarFailed: 'Profil resmi bu dosyaya eklenemiyor. Yerine ilk harf gösteriliyor.',
    cardText: 'Metin olarak kart',
    cardCopyText: 'Metni kopyala',
    cardCopied: 'Metin kopyalandı.',
    cardFictional: 'Bu profil kurgusaldır.',
    cardFollowersIncomplete: (loaded, total) => `Takipçi listesi eksik: ${total} hesaptan ${loaded} tanesi.`,
    cardFollowingIncomplete: (loaded, total) => `Takip edilenler listesi eksik: ${total} hesaptan ${loaded} tanesi.`,
    cardReposIncomplete: (loaded, total) => `Depo listesi eksik: ${total} depodan ${loaded} tanesi.`,
    showInFigure: 'Şekilde göster',
    zoomIn: 'Yakınlaştır',
    zoomOut: 'Uzaklaştır',
    zoomReset: 'Tüm şekli göster',
  },
  en: {
    usernameLabel: 'GitHub Username',
    usernamePlaceholder: 'e.g. octocat',
    patLabel: 'Personal Access Token (PAT)',
    patOptional: '(Optional)',
    patCreateToken: 'Create Token (no scopes needed)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Recent Searches:',
    rememberMe: 'Remember username',
    rememberInfoTooltip: 'Only the username is stored in this browser. The token is never stored and is gone when you close the page.',
    analyzeBtn: 'Start Analysis',
    analyzingBtn: 'Analyzing...',
    analysisStarted: (login) => `Analyzing ${login}.`,
    analysisReady: (login) => `The analysis of ${login} is ready.`,
    fetchingProfile: 'Fetching GitHub profile...',
    copiedUsername: (login) => `Copied ${login}.`,
    localDataDeleted: 'Local data deleted.',
    fetchingFollowers: (page, total) => `Fetching followers... (Page ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Fetching following... (Page ${page} / ${total})`,
    calculatingStars: 'Calculating total stargazers across public repos...',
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
    metricTotalStars: 'Total Stars',
    metricFollowers: 'Followers',
    metricFollowing: 'Following',
    metricRepos: 'Repos',

    tabUnfollowers: 'You follow only',
    tabFans: 'Follow you only',
    tabMutuals: 'Both ways',
    tabFollowing: 'All followed',

    searchPlaceholder: 'Search username...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',

    copyUsername: 'Copy username',
    profileBtn: 'Profile',
    noUsersTitle: 'No Users Found',
    noUsersMsgSearch: 'No users matched your search criteria.',
    noUsersMsgTab: 'There are no users to display in this tab.',

    footerRights: 'All rights reserved. Built using GitHub REST API v3.',
    footerPrivacy: 'Your token is kept in memory and sent only to api.github.com. WhoDisGit has no server of its own.',

    repoSearchPlaceholder: 'Search name or description...',
    repoDetails: 'Details',
    repoDetailsLoading: 'Loading repository details…',
    repoDetailsUnavailable: 'Repository details are unavailable.',
    repoDetailsRetry: 'Try again',
    repoDefaultBranch: 'Default branch',
    repoLastPush: 'Last push',
    sortByStars: 'Most Stars',
    sortByForks: 'Most Forks',
    sortByUpdated: 'Recently Updated',
    sortByName: 'Name (A-Z)',
    noReposTitle: 'No Repositories Found',
    noReposMsg: 'No repositories matched your search query.',
    forkBadge: 'Fork',
    archivedBadge: 'Archived',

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
    snapshotTabLost: 'No longer follow you',
    snapshotTabGained: 'New followers',
    snapshotSaveBaseline: 'Use this analysis as the baseline',
    snapshotBaselineSaved: 'Saved as the baseline',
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
    historyCaptureTitle: 'Observation history',
    historyCaptureDescription: 'Save the current follower and following identities, repository metrics and data coverage in this browser. The first save also copies the older baseline of this account. Saving happens only when you choose to save.',
    historySave: 'Save observation',
    historySaving: 'Saving…',
    historySaved: 'Observation saved.',
    historyFull: 'History storage is full. Delete older observations to free space. You can export them in Settings first.',
    historyExport: 'Export history',
    historyImport: 'Import history',
    historyDeleteFailed: 'Some local data could not be deleted. Please try again.',
    historyConflict: 'A capture or baseline conflicts with existing history. Nothing was imported.',
    historyEmpty: 'No observations saved for this account.',
    historyListTitle: 'Saved observations',
    historyBaseline: 'Baseline',
    historyBaselineNote: 'The baseline observation will be the starting point for comparisons between dates. The changes above still use their own baseline.',
    historyPin: 'Use as baseline',
    historyDelete: 'Delete',
    historyDeleteTitle: 'Delete observations?',
    historyDeletesBaseline: 'The baseline observation is deleted too. No other observation takes its place.',
    historyKeepLabel: 'Number of newest observations to keep',
    historyKeepBtn: 'Delete older ones',
    historyDeleteAccount: 'Delete all of this account',
    historyReadFailed: 'The observation history could not be read. Browser storage may be disabled.',
    historyCopied: 'Copied from the older baseline',
    historyAccounts: 'Observation history by account',
    historyUsed: (count, max) => `${count} of ${max} observations used`,
    historyDeleteText: (count) => `${count === 1 ? '1 observation' : `${count} observations`} will be deleted from this browser. This cannot be undone.`,
    historyDeleted: (count) => `${count === 1 ? '1 observation' : `${count} observations`} deleted.`,
    historyCount: (count) => count === 1 ? '1 observation' : `${count} observations`,
    localDataDesc: 'Preferences, recent searches, snapshots and observation history are stored only in this browser.',
    exportSnapshots: 'Export snapshots',
    importSnapshots: 'Import snapshots',
    importSucceeded: (count) => `Snapshots imported: ${count}.`,
    importInvalid: 'This file is not a valid WhoDisGit snapshot export. Nothing was changed.',
    importTooLarge: 'The file is larger than the 20 MB limit.',
    storageFailed: 'The browser did not save the data. Storage may be full or disabled.',
    deleteLocalData: 'Delete all local data',
    deleteLocalDataConfirm: 'All snapshots, observation history, recent searches and preferences will be deleted. This cannot be undone.',
    snapshotUnverified: 'The completeness of this baseline is unverified. New followers cannot be determined.',
    snapshotSkippedPartial: 'No baseline was saved or compared because the data is incomplete.',
    chartLoad: 'Load contribution chart',
    chartNotice: 'The chart comes from ghchart.rshah.org. Loading it shows that third party the username and your IP address.',
    showToken: 'Show token',
    hideToken: 'Hide token',
    removeRecent: (login) => `Remove ${login} from recent searches`,
    clearFilters: 'Clear filters',
    hireable: 'Available for hire',
    repoStars: (count) => `Stars: ${count}`,
    repoForks: (count) => `Forks: ${count}`,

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
    licenses: 'Third-party licenses',

    viewsLabel: 'Views',
    viewNetwork: 'Network',
    viewChanges: 'Changes',
    viewRepositories: 'Repositories',
    viewProfile: 'Profile',
    tabFollowers: 'All followers',
    unknown: 'Unknown',
    stateComplete: 'All lists complete',
    accountsShown: (shown, total) => `Accounts shown: ${shown} of ${total}`,
    reposShown: (shown, total) => `Repositories: ${shown} of ${total}`,
    noUsersIncomplete: 'None of the loaded accounts belong here. The list is incomplete, so there may be others.',
    changesSince: (date) => `Since ${date}`,
    changesNone: (date) => `No follower changes since ${date}`,
    changesExplain: 'Compared with the baseline stored in this browser. It stays the same until you replace it.',
    baselineFirstTitle: 'This analysis is your baseline',
    baselineFirstText: 'It was saved in this browser. Analyze this account again later to see who is new and who no longer follows.',
    baselineMissingTitle: 'Nothing to compare',
    sortLabel: 'Sort by',
    columnName: 'Name',
    columnLanguage: 'Language',
    columnStars: 'Stars',
    columnForks: 'Forks',
    columnCreated: 'Created',
    columnUpdated: 'Updated',
    showAllRepos: (count) => `Show all ${count} repositories`,
    noPublicRepos: 'This profile has no public repositories.',
    reposNotLoaded: 'The repositories could not be loaded, so their number and stars are unknown.',
    profileLocation: 'Location',
    profileCompany: 'Company',
    profileWebsite: 'Website',
    quotaSavedTitle: 'Not enough requests left for every list',
    quotaSavedText: (required, available) => `All lists together need ${required} requests, but GitHub allowed only ${available} more before the reset. Lists that could not finish were not requested.`,
    loadFailedTitle: 'Part of the app could not be loaded',
    loadFailedText: 'The connection may have dropped, or a new version was released. Reload the page.',
    reload: 'Reload',

    discFollowers: (count) => `Followers: ${count}`,
    discFollowing: (count) => `Followed: ${count}`,
    networkFigureAlt: (followers, following, mutual) => `Two overlapping discs: ${followers}, ${following}, both ways: ${mutual}. The lists contain the same accounts.`,
    figureApartAlt: (followers, following) => `Two separate discs: ${followers}, ${following}. How many accounts they share is unknown.`,
    figureHint: 'Each mark is one account. Areas show the counts, and position has no meaning. Select a mark to see who it is.',
    figureGroupedHint: (count) => `Each mark stands for about ${count} accounts. Areas show the counts, and position has no meaning. The list has every account.`,
    figureApartHint: 'The discs stay apart because a list is incomplete and the overlap is unknown. Gray marks are loaded accounts, and empty space stands for the rest.',
    relationFollowingShort: 'You follow them. They do not follow you.',
    cardOpen: 'Create card',
    cardTitle: 'Identity card',
    cardLead: 'The card is made in your browser and is not sent anywhere. It shows counts only, and no names of other accounts.',
    cardOthers: 'If this is not your profile, ask its owner before you share the card.',
    cardPreview: 'Preview of the card',
    cardFormat: 'Format',
    cardLandscape: 'Landscape',
    cardSquare: 'Square',
    cardPortrait: 'Portrait',
    cardShow: 'Show on the card',
    cardName: 'Name',
    cardLogin: 'Username',
    cardRelations: 'Follow relations',
    cardAvatar: 'Profile picture',
    cardRepos: 'Repositories',
    cardStars: 'Stars',
    cardSince: 'On GitHub since',
    cardFans: 'Followers only',
    cardMutual: 'Both ways',
    cardFollowing: 'Followed only',
    cardSavePng: 'Save as PNG',
    cardSaveSvg: 'Save as SVG',
    cardSaved: 'Card saved.',
    cardSaveFailed: 'The card could not be saved. Try again, or choose the other file type.',
    cardAvatarFailed: 'The profile picture cannot be put into the file. The first letter is shown instead.',
    cardText: 'The card as text',
    cardCopyText: 'Copy text',
    cardCopied: 'Text copied.',
    cardFictional: 'This profile is fictional.',
    cardFollowersIncomplete: (loaded, total) => `The list of followers is incomplete: ${loaded} of ${total}.`,
    cardFollowingIncomplete: (loaded, total) => `The list of followed accounts is incomplete: ${loaded} of ${total}.`,
    cardReposIncomplete: (loaded, total) => `The list of repositories is incomplete: ${loaded} of ${total}.`,
    showInFigure: 'Show in figure',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    zoomReset: 'Show the whole figure',
  },
  es: {
    usernameLabel: 'Usuario de GitHub',
    usernamePlaceholder: 'Ej: octocat',
    patLabel: 'Personal Access Token (PAT)',
    patOptional: '(Opcional)',
    patCreateToken: 'Crear token (sin permisos)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Búsquedas recientes:',
    rememberMe: 'Recordar usuario',
    rememberInfoTooltip: 'Solo el nombre de usuario se guarda en este navegador. El token nunca se guarda y desaparece al cerrar la página.',
    analyzeBtn: 'Iniciar análisis',
    analyzingBtn: 'Analizando...',
    analysisStarted: (login) => `Analizando ${login}.`,
    analysisReady: (login) => `El análisis de ${login} está listo.`,
    fetchingProfile: 'Consultando perfil de GitHub...',
    copiedUsername: (login) => `${login} copiado.`,
    localDataDeleted: 'Datos locales eliminados.',
    fetchingFollowers: (page, total) => `Obteniendo seguidores... (Página ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Obteniendo seguidos... (Página ${page} / ${total})`,
    calculatingStars: 'Calculando estrellas totales en repositorios públicos...',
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
    metricTotalStars: 'Estrellas',
    metricFollowers: 'Seguidores',
    metricFollowing: 'Siguiendo',
    metricRepos: 'Repos',

    tabUnfollowers: 'Solo tú sigues',
    tabFans: 'Solo te siguen',
    tabMutuals: 'Seguimiento mutuo',
    tabFollowing: 'Todos los seguidos',

    searchPlaceholder: 'Buscar usuario...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',

    copyUsername: 'Copiar usuario',
    profileBtn: 'Perfil',
    noUsersTitle: 'No se encontraron usuarios',
    noUsersMsgSearch: 'Ningún usuario coincide con los criterios de búsqueda.',
    noUsersMsgTab: 'No hay usuarios para mostrar en esta pestaña.',

    footerRights: 'Todos los derechos reservados. Desarrollado con GitHub REST API v3.',
    footerPrivacy: 'Su token se mantiene en memoria y solo se envía a api.github.com. WhoDisGit no tiene servidor propio.',

    repoSearchPlaceholder: 'Nombre o descripción...',
    repoDetails: 'Detalles',
    repoDetailsLoading: 'Cargando detalles del repositorio…',
    repoDetailsUnavailable: 'Los detalles del repositorio no están disponibles.',
    repoDetailsRetry: 'Reintentar',
    repoDefaultBranch: 'Rama predeterminada',
    repoLastPush: 'Último push',
    sortByStars: 'Más estrellas',
    sortByForks: 'Más bifurcaciones',
    sortByUpdated: 'Recientemente actualizado',
    sortByName: 'Nombre (A-Z)',
    noReposTitle: 'No se encontraron repositorios',
    noReposMsg: 'Ningún repositorio coincide con tu búsqueda.',
    forkBadge: 'Bifurcación',
    archivedBadge: 'Archivado',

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
    snapshotTabLost: 'Ya no te siguen',
    snapshotTabGained: 'Nuevos seguidores',
    snapshotSaveBaseline: 'Usar este análisis como referencia',
    snapshotBaselineSaved: 'Guardado como referencia',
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
    historyCaptureTitle: 'Historial de observaciones',
    historyCaptureDescription: 'Guarda las identidades de seguidores, métricas de repositorios y cobertura actuales en este navegador. La primera vez también se copia la referencia anterior de esta cuenta. Solo se guarda cuando lo eliges.',
    historySave: 'Guardar observación',
    historySaving: 'Guardando…',
    historySaved: 'Observación guardada.',
    historyFull: 'El historial está lleno. Elimina observaciones antiguas para liberar espacio. Antes puedes exportarlas en Ajustes.',
    historyExport: 'Exportar historial',
    historyImport: 'Importar historial',
    historyDeleteFailed: 'No se pudieron eliminar todos los datos locales. Inténtalo de nuevo.',
    historyConflict: 'Una captura o referencia entra en conflicto con el historial existente. No se importó nada.',
    historyEmpty: 'No hay observaciones guardadas de esta cuenta.',
    historyListTitle: 'Observaciones guardadas',
    historyBaseline: 'Referencia',
    historyBaselineNote: 'La observación de referencia será el punto de partida para comparar fechas. Los cambios de arriba siguen usando su propia referencia.',
    historyPin: 'Usar como referencia',
    historyDelete: 'Eliminar',
    historyDeleteTitle: '¿Eliminar observaciones?',
    historyDeletesBaseline: 'También se elimina la observación de referencia. Ninguna otra ocupa su lugar.',
    historyKeepLabel: 'Número de observaciones recientes que conservar',
    historyKeepBtn: 'Eliminar las anteriores',
    historyDeleteAccount: 'Eliminar todas las de esta cuenta',
    historyReadFailed: 'No se pudo leer el historial de observaciones. El almacenamiento del navegador puede estar desactivado.',
    historyCopied: 'Copiada de la referencia anterior',
    historyAccounts: 'Historial de observaciones por cuenta',
    historyUsed: (count, max) => `${count} de ${max} observaciones usadas`,
    historyDeleteText: (count) => `Se ${count === 1 ? 'eliminará 1 observación' : `eliminarán ${count} observaciones`} de este navegador. Esta acción no se puede deshacer.`,
    historyDeleted: (count) => count === 1 ? '1 observación eliminada.' : `${count} observaciones eliminadas.`,
    historyCount: (count) => count === 1 ? '1 observación' : `${count} observaciones`,
    localDataDesc: 'Las preferencias, búsquedas recientes, capturas e historial solo se guardan en este navegador.',
    exportSnapshots: 'Exportar capturas',
    importSnapshots: 'Importar capturas',
    importSucceeded: (count) => `Capturas importadas: ${count}.`,
    importInvalid: 'Este archivo no es una exportación válida de capturas de WhoDisGit. No se cambió nada.',
    importTooLarge: 'El archivo supera el límite de 20 MB.',
    storageFailed: 'El navegador no guardó los datos. El almacenamiento puede estar lleno o desactivado.',
    deleteLocalData: 'Eliminar todos los datos locales',
    deleteLocalDataConfirm: 'Se eliminarán todas las capturas, el historial, las búsquedas recientes y las preferencias. No se puede deshacer.',
    snapshotUnverified: 'No se ha verificado que esta referencia esté completa. No se pueden determinar los nuevos seguidores.',
    snapshotSkippedPartial: 'No se guardó ni se comparó ninguna referencia porque los datos están incompletos.',
    chartLoad: 'Cargar gráfico de contribuciones',
    chartNotice: 'El gráfico proviene de ghchart.rshah.org. Al cargarlo, ese tercero verá el nombre de usuario y su dirección IP.',
    showToken: 'Mostrar token',
    hideToken: 'Ocultar token',
    removeRecent: (login) => `Quitar ${login} de las búsquedas recientes`,
    clearFilters: 'Borrar filtros',
    hireable: 'Disponible para trabajar',
    repoStars: (count) => `Estrellas: ${count}`,
    repoForks: (count) => `Forks: ${count}`,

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
    licenses: 'Licencias de terceros',

    viewsLabel: 'Vistas',
    viewNetwork: 'Red',
    viewChanges: 'Cambios',
    viewRepositories: 'Repositorios',
    viewProfile: 'Perfil',
    tabFollowers: 'Todos los seguidores',
    unknown: 'Desconocido',
    stateComplete: 'Todas las listas completas',
    accountsShown: (shown, total) => `Cuentas mostradas: ${shown} de ${total}`,
    reposShown: (shown, total) => `Repositorios: ${shown} de ${total}`,
    noUsersIncomplete: 'Ninguna de las cuentas cargadas pertenece a este grupo. La lista está incompleta, así que puede haber otras.',
    changesSince: (date) => `Desde el ${date}`,
    changesNone: (date) => `Sin cambios de seguidores desde el ${date}`,
    changesExplain: 'Comparado con la referencia guardada en este navegador. No cambia hasta que la sustituyas.',
    baselineFirstTitle: 'Este análisis es tu referencia',
    baselineFirstText: 'Se guardó en este navegador. Analiza esta cuenta más adelante para ver quién es nuevo y quién ya no la sigue.',
    baselineMissingTitle: 'No hay nada que comparar',
    sortLabel: 'Ordenar por',
    columnName: 'Nombre',
    columnLanguage: 'Lenguaje',
    columnStars: 'Estrellas',
    columnForks: 'Forks',
    columnCreated: 'Creado',
    columnUpdated: 'Actualizado',
    showAllRepos: (count) => `Mostrar los ${count} repositorios`,
    noPublicRepos: 'Este perfil no tiene repositorios públicos.',
    reposNotLoaded: 'No se pudieron cargar los repositorios, así que se desconocen su número y sus estrellas.',
    profileLocation: 'Ubicación',
    profileCompany: 'Empresa',
    profileWebsite: 'Sitio web',
    quotaSavedTitle: 'No quedan peticiones para todas las listas',
    quotaSavedText: (required, available) => `Todas las listas juntas necesitan ${required} peticiones, pero GitHub solo permitía ${available} más antes del reinicio. No se pidieron las listas que no cabían.`,
    loadFailedTitle: 'No se pudo cargar una parte de la aplicación',
    loadFailedText: 'Puede que se haya cortado la conexión o que haya una versión nueva. Recarga la página.',
    reload: 'Recargar',

    discFollowers: (count) => `Seguidores: ${count}`,
    discFollowing: (count) => `Seguidos: ${count}`,
    networkFigureAlt: (followers, following, mutual) => `Dos discos superpuestos: ${followers}, ${following}, en ambos sentidos: ${mutual}. Las listas contienen las mismas cuentas.`,
    figureApartAlt: (followers, following) => `Dos discos separados: ${followers}, ${following}. No se sabe cuántas cuentas comparten.`,
    figureHint: 'Cada marca es una cuenta. Las áreas muestran las cantidades y la posición no significa nada. Elige una marca para ver quién es.',
    figureGroupedHint: (count) => `Cada marca representa unas ${count} cuentas. Las áreas muestran las cantidades y la posición no significa nada. La lista contiene todas las cuentas.`,
    figureApartHint: 'Los discos están separados porque falta parte de una lista y no se sabe cuánto se superponen. Las marcas grises son cuentas cargadas y el espacio vacío representa el resto.',
    relationFollowingShort: 'Tú sigues la cuenta. La cuenta no te sigue.',
    cardOpen: 'Crear tarjeta',
    cardTitle: 'Tarjeta de identidad',
    cardLead: 'La tarjeta se crea en tu navegador y no se envía a ningún sitio. Solo muestra cantidades, sin nombres de otras cuentas.',
    cardOthers: 'Si este no es tu perfil, pregunta a su dueño antes de compartir la tarjeta.',
    cardPreview: 'Vista previa de la tarjeta',
    cardFormat: 'Formato',
    cardLandscape: 'Horizontal',
    cardSquare: 'Cuadrado',
    cardPortrait: 'Vertical',
    cardShow: 'Mostrar en la tarjeta',
    cardName: 'Nombre',
    cardLogin: 'Usuario',
    cardRelations: 'Relaciones de seguimiento',
    cardAvatar: 'Foto de perfil',
    cardRepos: 'Repositorios',
    cardStars: 'Estrellas',
    cardSince: 'En GitHub desde',
    cardFans: 'Solo seguidores',
    cardMutual: 'Mutuos',
    cardFollowing: 'Solo seguidos',
    cardSavePng: 'Guardar como PNG',
    cardSaveSvg: 'Guardar como SVG',
    cardSaved: 'Tarjeta guardada.',
    cardSaveFailed: 'No se pudo guardar la tarjeta. Inténtalo de nuevo o elige el otro tipo de archivo.',
    cardAvatarFailed: 'La foto de perfil no se puede incluir en el archivo. En su lugar se muestra la primera letra.',
    cardText: 'La tarjeta como texto',
    cardCopyText: 'Copiar texto',
    cardCopied: 'Texto copiado.',
    cardFictional: 'Este perfil es ficticio.',
    cardFollowersIncomplete: (loaded, total) => `La lista de seguidores está incompleta: ${loaded} de ${total}.`,
    cardFollowingIncomplete: (loaded, total) => `La lista de cuentas seguidas está incompleta: ${loaded} de ${total}.`,
    cardReposIncomplete: (loaded, total) => `La lista de repositorios está incompleta: ${loaded} de ${total}.`,
    showInFigure: 'Mostrar en la figura',
    zoomIn: 'Acercar',
    zoomOut: 'Alejar',
    zoomReset: 'Mostrar toda la figura',
  },
  de: {
    usernameLabel: 'GitHub-Benutzername',
    usernamePlaceholder: 'z. B. octocat',
    patLabel: 'Personal Access Token (PAT)',
    patOptional: '(Optional)',
    patCreateToken: 'Token erstellen (ohne Berechtigungen)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Letzte Suchen:',
    rememberMe: 'Benutzername merken',
    rememberInfoTooltip: 'Nur der Benutzername wird in diesem Browser gespeichert. Das Token wird nie gespeichert und verschwindet beim Schließen der Seite.',
    analyzeBtn: 'Analyse starten',
    analyzingBtn: 'Analysiere...',
    analysisStarted: (login) => `${login} wird analysiert.`,
    analysisReady: (login) => `Die Analyse von ${login} ist fertig.`,
    fetchingProfile: 'GitHub-Profil wird abgefragt...',
    copiedUsername: (login) => `${login} kopiert.`,
    localDataDeleted: 'Lokale Daten gelöscht.',
    fetchingFollowers: (page, total) => `Follower werden geladen... (Seite ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Gefolgte werden geladen... (Seite ${page} / ${total})`,
    calculatingStars: 'Gesamtanzahl der Sterne in öffentlichen Repositories wird berechnet...',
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
    metricTotalStars: 'Gesamtsterne',
    metricFollowers: 'Follower',
    metricFollowing: 'Gefolgt',
    metricRepos: 'Repos',

    tabUnfollowers: 'Nur du folgst',
    tabFans: 'Nur sie folgen',
    tabMutuals: 'Gegenseitig',
    tabFollowing: 'Alle Gefolgten',

    searchPlaceholder: 'Benutzername suchen...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',

    copyUsername: 'Benutzernamen kopieren',
    profileBtn: 'Profil',
    noUsersTitle: 'Keine Benutzer gefunden',
    noUsersMsgSearch: 'Keine Benutzer entsprechen deinen Suchkriterien.',
    noUsersMsgTab: 'In diesem Tab sind keine Benutzer vorhanden.',

    footerRights: 'Alle Rechte vorbehalten. Erstellt mit der GitHub REST API v3.',
    footerPrivacy: 'Ihr Token bleibt im Arbeitsspeicher und wird nur an api.github.com gesendet. WhoDisGit hat keinen eigenen Server.',

    repoSearchPlaceholder: 'Name oder Beschreibung...',
    repoDetails: 'Details',
    repoDetailsLoading: 'Repository-Details werden geladen…',
    repoDetailsUnavailable: 'Repository-Details sind nicht verfügbar.',
    repoDetailsRetry: 'Erneut versuchen',
    repoDefaultBranch: 'Standardbranch',
    repoLastPush: 'Letzter Push',
    sortByStars: 'Meiste Sterne',
    sortByForks: 'Meiste Forks',
    sortByUpdated: 'Zuletzt aktualisiert',
    sortByName: 'Name (A-Z)',
    noReposTitle: 'Keine Repositories gefunden',
    noReposMsg: 'Keine Repositories entsprechen deiner Suchanfrage.',
    forkBadge: 'Fork',
    archivedBadge: 'Archiviert',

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
    snapshotTabLost: 'Folgen dir nicht mehr',
    snapshotTabGained: 'Neue Follower',
    snapshotSaveBaseline: 'Diese Analyse als Vergleichsstand nehmen',
    snapshotBaselineSaved: 'Als Vergleichsstand gespeichert',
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
    historyCaptureTitle: 'Beobachtungsverlauf',
    historyCaptureDescription: 'Speichere aktuelle Follower-Identitäten, Repository-Messwerte und Datenabdeckung in diesem Browser. Beim ersten Mal wird auch der ältere Vergleichsstand dieses Kontos kopiert. Gespeichert wird nur auf deine Anforderung.',
    historySave: 'Beobachtung speichern',
    historySaving: 'Wird gespeichert…',
    historySaved: 'Beobachtung gespeichert.',
    historyFull: 'Der Verlaufsspeicher ist voll. Lösche ältere Beobachtungen, um Platz zu schaffen. Vorher kannst du sie in den Einstellungen exportieren.',
    historyExport: 'Verlauf exportieren',
    historyImport: 'Verlauf importieren',
    historyDeleteFailed: 'Einige lokale Daten konnten nicht gelöscht werden. Bitte erneut versuchen.',
    historyConflict: 'Eine Aufnahme oder Basis steht im Konflikt mit dem vorhandenen Verlauf. Es wurde nichts importiert.',
    historyEmpty: 'Für dieses Konto sind keine Beobachtungen gespeichert.',
    historyListTitle: 'Gespeicherte Beobachtungen',
    historyBaseline: 'Basis',
    historyBaselineNote: 'Die Basis wird der Ausgangspunkt für Vergleiche zwischen Daten sein. Die Änderungen oben nutzen weiterhin ihren eigenen Vergleichsstand.',
    historyPin: 'Als Basis nehmen',
    historyDelete: 'Löschen',
    historyDeleteTitle: 'Beobachtungen löschen?',
    historyDeletesBaseline: 'Auch die Basis wird gelöscht. Keine andere Beobachtung tritt an ihre Stelle.',
    historyKeepLabel: 'Anzahl der neuesten Beobachtungen, die bleiben',
    historyKeepBtn: 'Ältere löschen',
    historyDeleteAccount: 'Alle dieses Kontos löschen',
    historyReadFailed: 'Der Beobachtungsverlauf konnte nicht gelesen werden. Der Browserspeicher ist möglicherweise deaktiviert.',
    historyCopied: 'Aus dem älteren Vergleichsstand kopiert',
    historyAccounts: 'Beobachtungsverlauf nach Konto',
    historyUsed: (count, max) => `${count} von ${max} Beobachtungen belegt`,
    historyDeleteText: (count) => `${count === 1 ? '1 Beobachtung wird' : `${count} Beobachtungen werden`} aus diesem Browser gelöscht. Das lässt sich nicht rückgängig machen.`,
    historyDeleted: (count) => `${count === 1 ? '1 Beobachtung' : `${count} Beobachtungen`} gelöscht.`,
    historyCount: (count) => count === 1 ? '1 Beobachtung' : `${count} Beobachtungen`,
    localDataDesc: 'Einstellungen, letzte Suchen, Snapshots und Beobachtungsverlauf liegen nur in diesem Browser.',
    exportSnapshots: 'Snapshots exportieren',
    importSnapshots: 'Snapshots importieren',
    importSucceeded: (count) => `Importierte Snapshots: ${count}.`,
    importInvalid: 'Diese Datei ist kein gültiger WhoDisGit-Snapshot-Export. Es wurde nichts geändert.',
    importTooLarge: 'Die Datei überschreitet das Limit von 20 MB.',
    storageFailed: 'Der Browser hat die Daten nicht gespeichert. Der Speicher ist möglicherweise voll oder deaktiviert.',
    deleteLocalData: 'Alle lokalen Daten löschen',
    deleteLocalDataConfirm: 'Alle Snapshots, der Beobachtungsverlauf, die letzten Suchen und die Einstellungen werden gelöscht. Das kann nicht rückgängig gemacht werden.',
    snapshotUnverified: 'Die Vollständigkeit dieser Basis ist nicht bestätigt. Neue Follower lassen sich nicht bestimmen.',
    snapshotSkippedPartial: 'Es wurde kein Vergleichsstand gespeichert oder verglichen, weil die Daten unvollständig sind.',
    chartLoad: 'Beitragsdiagramm laden',
    chartNotice: 'Das Diagramm kommt von ghchart.rshah.org. Beim Laden sieht dieser Dritte den Benutzernamen und Ihre IP-Adresse.',
    showToken: 'Token anzeigen',
    hideToken: 'Token verbergen',
    removeRecent: (login) => `${login} aus den letzten Suchen entfernen`,
    clearFilters: 'Filter zurücksetzen',
    hireable: 'Offen für Jobangebote',
    repoStars: (count) => `Sterne: ${count}`,
    repoForks: (count) => `Forks: ${count}`,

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
    licenses: 'Lizenzen Dritter',

    viewsLabel: 'Ansichten',
    viewNetwork: 'Netzwerk',
    viewChanges: 'Änderungen',
    viewRepositories: 'Repositories',
    viewProfile: 'Profil',
    tabFollowers: 'Alle Follower',
    unknown: 'Unbekannt',
    stateComplete: 'Alle Listen vollständig',
    accountsShown: (shown, total) => `Angezeigte Konten: ${shown} von ${total}`,
    reposShown: (shown, total) => `Repositories: ${shown} von ${total}`,
    noUsersIncomplete: 'Keines der geladenen Konten gehört hierher. Die Liste ist unvollständig, es kann also weitere geben.',
    changesSince: (date) => `Seit ${date}`,
    changesNone: (date) => `Keine Änderungen bei den Followern seit ${date}`,
    changesExplain: 'Verglichen mit dem Vergleichsstand in diesem Browser. Er bleibt gleich, bis du ihn ersetzt.',
    baselineFirstTitle: 'Diese Analyse ist dein Vergleichsstand',
    baselineFirstText: 'Er wurde in diesem Browser gespeichert. Analysiere dieses Konto später noch einmal, um zu sehen, wer neu ist und wer nicht mehr folgt.',
    baselineMissingTitle: 'Kein Vergleich möglich',
    sortLabel: 'Sortieren nach',
    columnName: 'Name',
    columnLanguage: 'Sprache',
    columnStars: 'Sterne',
    columnForks: 'Forks',
    columnCreated: 'Erstellt',
    columnUpdated: 'Aktualisiert',
    showAllRepos: (count) => `Alle ${count} Repositories anzeigen`,
    noPublicRepos: 'Dieses Profil hat keine öffentlichen Repositories.',
    reposNotLoaded: 'Die Repositories konnten nicht geladen werden. Ihre Anzahl und Sterne sind daher unbekannt.',
    profileLocation: 'Ort',
    profileCompany: 'Firma',
    profileWebsite: 'Website',
    quotaSavedTitle: 'Zu wenige Anfragen für alle Listen übrig',
    quotaSavedText: (required, available) => `Alle Listen zusammen brauchen ${required} Anfragen, GitHub erlaubte bis zum Zurücksetzen aber nur noch ${available}. Listen, die nicht fertig geworden wären, wurden nicht angefragt.`,
    loadFailedTitle: 'Ein Teil der App konnte nicht geladen werden',
    loadFailedText: 'Vielleicht war die Verbindung weg, oder es gibt eine neue Version. Lade die Seite neu.',
    reload: 'Neu laden',

    discFollowers: (count) => `Follower: ${count}`,
    discFollowing: (count) => `Gefolgt: ${count}`,
    networkFigureAlt: (followers, following, mutual) => `Zwei sich überlappende Kreise: ${followers}, ${following}, gegenseitig: ${mutual}. Die Listen enthalten dieselben Konten.`,
    figureApartAlt: (followers, following) => `Zwei getrennte Kreise: ${followers}, ${following}. Wie viele Konten sie gemeinsam haben, ist unbekannt.`,
    figureHint: 'Jede Markierung ist ein Konto. Die Flächen zeigen die Anzahl, die Position hat keine Bedeutung. Wähle eine Markierung, um zu sehen, wer es ist.',
    figureGroupedHint: (count) => `Jede Markierung steht für etwa ${count} Konten. Die Flächen zeigen die Anzahl, die Position hat keine Bedeutung. Die Liste enthält jedes Konto.`,
    figureApartHint: 'Die Kreise bleiben getrennt, weil eine Liste unvollständig und die Überschneidung unbekannt ist. Graue Markierungen sind geladene Konten, leere Fläche steht für den Rest.',
    relationFollowingShort: 'Du folgst dem Konto. Es folgt dir nicht.',
    cardOpen: 'Karte erstellen',
    cardTitle: 'Identitätskarte',
    cardLead: 'Die Karte entsteht in deinem Browser und wird nirgendwohin gesendet. Sie zeigt nur Anzahlen und keine Namen anderer Konten.',
    cardOthers: 'Wenn das nicht dein Profil ist, frag vor dem Teilen die Person, der es gehört.',
    cardPreview: 'Vorschau der Karte',
    cardFormat: 'Format',
    cardLandscape: 'Querformat',
    cardSquare: 'Quadrat',
    cardPortrait: 'Hochformat',
    cardShow: 'Auf der Karte zeigen',
    cardName: 'Name',
    cardLogin: 'Benutzername',
    cardRelations: 'Folgebeziehungen',
    cardAvatar: 'Profilbild',
    cardRepos: 'Repositories',
    cardStars: 'Sterne',
    cardSince: 'Auf GitHub seit',
    cardFans: 'Nur Follower',
    cardMutual: 'Gegenseitig',
    cardFollowing: 'Nur gefolgt',
    cardSavePng: 'Als PNG speichern',
    cardSaveSvg: 'Als SVG speichern',
    cardSaved: 'Karte gespeichert.',
    cardSaveFailed: 'Die Karte konnte nicht gespeichert werden. Versuche es noch einmal oder wähle den anderen Dateityp.',
    cardAvatarFailed: 'Das Profilbild lässt sich nicht in die Datei aufnehmen. Stattdessen steht dort der erste Buchstabe.',
    cardText: 'Die Karte als Text',
    cardCopyText: 'Text kopieren',
    cardCopied: 'Text kopiert.',
    cardFictional: 'Dieses Profil ist erfunden.',
    cardFollowersIncomplete: (loaded, total) => `Die Liste der Follower ist unvollständig: ${loaded} von ${total}.`,
    cardFollowingIncomplete: (loaded, total) => `Die Liste der gefolgten Konten ist unvollständig: ${loaded} von ${total}.`,
    cardReposIncomplete: (loaded, total) => `Die Liste der Repositories ist unvollständig: ${loaded} von ${total}.`,
    showInFigure: 'In der Grafik zeigen',
    zoomIn: 'Vergrößern',
    zoomOut: 'Verkleinern',
    zoomReset: 'Ganze Grafik zeigen',
  },
  fr: {
    usernameLabel: 'Nom d\'utilisateur GitHub',
    usernamePlaceholder: 'ex. octocat',
    patLabel: 'Jeton d\'accès personnel (PAT)',
    patOptional: '(Optionnel)',
    patCreateToken: 'Créer un jeton (sans permission)',
    patPlaceholder: 'ghp_xxxxxxxxxxxxxxxxxxxx',
    recentSearches: 'Recherches récentes :',
    rememberMe: 'Mémoriser le nom d’utilisateur',
    rememberInfoTooltip: 'Seul le nom d’utilisateur est stocké dans ce navigateur. Le jeton n’est jamais stocké et disparaît à la fermeture de la page.',
    analyzeBtn: 'Lancer l\'analyse',
    analyzingBtn: 'Analyse en cours...',
    analysisStarted: (login) => `Analyse de ${login} en cours.`,
    analysisReady: (login) => `L’analyse de ${login} est prête.`,
    fetchingProfile: 'Récupération du profil GitHub...',
    copiedUsername: (login) => `${login} copié.`,
    localDataDeleted: 'Données locales supprimées.',
    fetchingFollowers: (page, total) => `Chargement des abonnés... (Page ${page} / ${total})`,
    fetchingFollowing: (page, total) => `Chargement des abonnements... (Page ${page} / ${total})`,
    calculatingStars: 'Calcul du nombre total d\'étoiles des dépôts publics...',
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
    metricTotalStars: 'Total Étoiles',
    metricFollowers: 'Abonnés',
    metricFollowing: 'Abonnements',
    metricRepos: 'Dépôts',

    tabUnfollowers: 'Suivis sans retour',
    tabFans: 'Abonnés non suivis',
    tabMutuals: 'Abonnements réciproques',
    tabFollowing: 'Tous les abonnements',

    searchPlaceholder: 'Rechercher un utilisateur...',
    sortAsc: 'A - Z',
    sortDesc: 'Z - A',

    copyUsername: 'Copier l\'identifiant',
    profileBtn: 'Profil',
    noUsersTitle: 'Aucun utilisateur trouvé',
    noUsersMsgSearch: 'Aucun utilisateur ne correspond à vos critères de recherche.',
    noUsersMsgTab: 'Aucun utilisateur à afficher dans cet onglet.',

    footerRights: 'Tous droits réservés. Conçu avec l\'API REST GitHub v3.',
    footerPrivacy: 'Votre jeton reste en mémoire et n’est envoyé qu’à api.github.com. WhoDisGit n’a pas de serveur propre.',

    repoSearchPlaceholder: 'Nom ou description...',
    repoDetails: 'Détails',
    repoDetailsLoading: 'Chargement des détails du dépôt…',
    repoDetailsUnavailable: 'Les détails du dépôt sont indisponibles.',
    repoDetailsRetry: 'Réessayer',
    repoDefaultBranch: 'Branche par défaut',
    repoLastPush: 'Dernier push',
    sortByStars: 'Plus d\'étoiles',
    sortByForks: 'Plus de forks',
    sortByUpdated: 'Récemment mis à jour',
    sortByName: 'Nom (A-Z)',
    noReposTitle: 'Aucun dépôt trouvé',
    noReposMsg: 'Aucun dépôt ne correspond à votre recherche.',
    forkBadge: 'Fork',
    archivedBadge: 'Archivé',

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
    snapshotTabLost: 'Ne vous suivent plus',
    snapshotTabGained: 'Nouveaux abonnés',
    snapshotSaveBaseline: 'Prendre cette analyse comme référence',
    snapshotBaselineSaved: 'Enregistrée comme référence',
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
    historyCaptureTitle: 'Historique des observations',
    historyCaptureDescription: 'Enregistre les identités des abonnés, les mesures des dépôts et la couverture actuelles dans ce navigateur. La première fois, l’ancienne référence de ce compte est aussi copiée. Enregistrement uniquement à ta demande.',
    historySave: 'Enregistrer l’observation',
    historySaving: 'Enregistrement…',
    historySaved: 'Observation enregistrée.',
    historyFull: 'Le stockage de l’historique est plein. Supprime d’anciennes observations pour libérer de l’espace. Tu peux d’abord les exporter dans les paramètres.',
    historyExport: 'Exporter l’historique',
    historyImport: 'Importer l’historique',
    historyDeleteFailed: 'Certaines données locales n’ont pas pu être supprimées. Réessaie.',
    historyConflict: 'Une capture ou référence est en conflit avec l’historique existant. Rien n’a été importé.',
    historyEmpty: 'Aucune observation enregistrée pour ce compte.',
    historyListTitle: 'Observations enregistrées',
    historyBaseline: 'Référence',
    historyBaselineNote: 'L’observation de référence sera le point de départ des comparaisons entre dates. Les changements ci-dessus gardent leur propre référence.',
    historyPin: 'Prendre comme référence',
    historyDelete: 'Supprimer',
    historyDeleteTitle: 'Supprimer des observations ?',
    historyDeletesBaseline: 'L’observation de référence est aussi supprimée. Aucune autre ne la remplace.',
    historyKeepLabel: 'Nombre d’observations récentes à garder',
    historyKeepBtn: 'Supprimer les plus anciennes',
    historyDeleteAccount: 'Supprimer toutes celles de ce compte',
    historyReadFailed: 'L’historique des observations n’a pas pu être lu. Le stockage du navigateur est peut-être désactivé.',
    historyCopied: 'Copiée de l’ancienne référence',
    historyAccounts: 'Historique des observations par compte',
    historyUsed: (count, max) => `${count} observations utilisées sur ${max}`,
    historyDeleteText: (count) => `${count === 1 ? '1 observation sera supprimée' : `${count} observations seront supprimées`} de ce navigateur. Cette action est irréversible.`,
    historyDeleted: (count) => count === 1 ? '1 observation supprimée.' : `${count} observations supprimées.`,
    historyCount: (count) => count === 1 ? '1 observation' : `${count} observations`,
    localDataDesc: 'Préférences, recherches récentes, captures et historique sont stockés uniquement dans ce navigateur.',
    exportSnapshots: 'Exporter les captures',
    importSnapshots: 'Importer des captures',
    importSucceeded: (count) => `Captures importées : ${count}.`,
    importInvalid: 'Ce fichier n’est pas un export de captures WhoDisGit valide. Rien n’a été modifié.',
    importTooLarge: 'Le fichier dépasse la limite de 20 Mo.',
    storageFailed: 'Le navigateur n’a pas enregistré les données. Le stockage est peut-être plein ou désactivé.',
    deleteLocalData: 'Supprimer toutes les données locales',
    deleteLocalDataConfirm: 'Toutes les captures, l’historique, les recherches récentes et les préférences seront supprimés. Cette action est irréversible.',
    snapshotUnverified: 'L’exhaustivité de cette référence n’est pas vérifiée. Les nouveaux abonnés ne peuvent pas être déterminés.',
    snapshotSkippedPartial: 'Aucune référence n’a été enregistrée ni comparée, car les données sont incomplètes.',
    chartLoad: 'Charger le graphique de contributions',
    chartNotice: 'Le graphique provient de ghchart.rshah.org. En le chargeant, ce tiers voit le nom d’utilisateur et votre adresse IP.',
    showToken: 'Afficher le jeton',
    hideToken: 'Masquer le jeton',
    removeRecent: (login) => `Retirer ${login} des recherches récentes`,
    clearFilters: 'Effacer les filtres',
    hireable: 'Disponible pour un emploi',
    repoStars: (count) => `Étoiles : ${count}`,
    repoForks: (count) => `Forks : ${count}`,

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
    licenses: 'Licences tierces',

    viewsLabel: 'Vues',
    viewNetwork: 'Réseau',
    viewChanges: 'Changements',
    viewRepositories: 'Dépôts',
    viewProfile: 'Profil',
    tabFollowers: 'Tous les abonnés',
    unknown: 'Inconnu',
    stateComplete: 'Toutes les listes sont complètes',
    accountsShown: (shown, total) => `Comptes affichés : ${shown} sur ${total}`,
    reposShown: (shown, total) => `Dépôts : ${shown} sur ${total}`,
    noUsersIncomplete: 'Aucun des comptes chargés ne correspond. La liste est incomplète, il peut donc y en avoir d’autres.',
    changesSince: (date) => `Depuis le ${date}`,
    changesNone: (date) => `Aucun changement d’abonnés depuis le ${date}`,
    changesExplain: 'Comparé à la référence enregistrée dans ce navigateur. Elle reste la même jusqu’à ce que vous la remplaciez.',
    baselineFirstTitle: 'Cette analyse est votre référence',
    baselineFirstText: 'Elle a été enregistrée dans ce navigateur. Analysez à nouveau ce compte plus tard pour voir qui est nouveau et qui ne le suit plus.',
    baselineMissingTitle: 'Aucune comparaison possible',
    sortLabel: 'Trier par',
    columnName: 'Nom',
    columnLanguage: 'Langage',
    columnStars: 'Étoiles',
    columnForks: 'Forks',
    columnCreated: 'Créé',
    columnUpdated: 'Mis à jour',
    showAllRepos: (count) => `Afficher les ${count} dépôts`,
    noPublicRepos: 'Ce profil n’a aucun dépôt public.',
    reposNotLoaded: 'Les dépôts n’ont pas pu être chargés. Leur nombre et leurs étoiles sont donc inconnus.',
    profileLocation: 'Lieu',
    profileCompany: 'Entreprise',
    profileWebsite: 'Site web',
    quotaSavedTitle: 'Pas assez de requêtes pour toutes les listes',
    quotaSavedText: (required, available) => `Toutes les listes demandent ${required} requêtes, mais GitHub n’en autorisait plus que ${available} avant la réinitialisation. Les listes impossibles à terminer n’ont pas été demandées.`,
    loadFailedTitle: 'Une partie de l’application n’a pas pu être chargée',
    loadFailedText: 'La connexion a peut-être été coupée, ou une nouvelle version est sortie. Rechargez la page.',
    reload: 'Recharger',

    discFollowers: (count) => `Abonnés : ${count}`,
    discFollowing: (count) => `Suivis : ${count}`,
    networkFigureAlt: (followers, following, mutual) => `Deux disques qui se chevauchent : ${followers}, ${following}, dans les deux sens : ${mutual}. Les listes contiennent les mêmes comptes.`,
    figureApartAlt: (followers, following) => `Deux disques séparés : ${followers}, ${following}. Le nombre de comptes en commun est inconnu.`,
    figureHint: 'Chaque marque est un compte. Les surfaces indiquent les nombres, la position n’a pas de sens. Choisissez une marque pour voir qui c’est.',
    figureGroupedHint: (count) => `Chaque marque représente environ ${count} comptes. Les surfaces indiquent les nombres, la position n’a pas de sens. La liste contient tous les comptes.`,
    figureApartHint: 'Les disques restent séparés, car une liste est incomplète et le recoupement inconnu. Les marques grises sont les comptes chargés, l’espace vide représente le reste.',
    relationFollowingShort: 'Vous suivez ce compte. Il ne vous suit pas.',
    cardOpen: 'Créer une carte',
    cardTitle: 'Carte d’identité',
    cardLead: 'La carte est créée dans votre navigateur et n’est envoyée nulle part. Elle montre seulement des nombres, sans le nom d’autres comptes.',
    cardOthers: 'Si ce profil n’est pas le vôtre, demandez l’accord de son propriétaire avant de partager la carte.',
    cardPreview: 'Aperçu de la carte',
    cardFormat: 'Format',
    cardLandscape: 'Paysage',
    cardSquare: 'Carré',
    cardPortrait: 'Portrait',
    cardShow: 'Afficher sur la carte',
    cardName: 'Nom',
    cardLogin: 'Identifiant',
    cardRelations: 'Relations de suivi',
    cardAvatar: 'Photo de profil',
    cardRepos: 'Dépôts',
    cardStars: 'Étoiles',
    cardSince: 'Sur GitHub depuis',
    cardFans: 'Abonnés seulement',
    cardMutual: 'Réciproques',
    cardFollowing: 'Suivis seulement',
    cardSavePng: 'Enregistrer en PNG',
    cardSaveSvg: 'Enregistrer en SVG',
    cardSaved: 'Carte enregistrée.',
    cardSaveFailed: 'La carte n’a pas pu être enregistrée. Réessayez ou choisissez l’autre type de fichier.',
    cardAvatarFailed: 'La photo de profil ne peut pas être ajoutée au fichier. La première lettre est affichée à la place.',
    cardText: 'La carte en texte',
    cardCopyText: 'Copier le texte',
    cardCopied: 'Texte copié.',
    cardFictional: 'Ce profil est fictif.',
    cardFollowersIncomplete: (loaded, total) => `La liste des abonnés est incomplète : ${loaded} sur ${total}.`,
    cardFollowingIncomplete: (loaded, total) => `La liste des comptes suivis est incomplète : ${loaded} sur ${total}.`,
    cardReposIncomplete: (loaded, total) => `La liste des dépôts est incomplète : ${loaded} sur ${total}.`,
    showInFigure: 'Montrer dans la figure',
    zoomIn: 'Zoomer',
    zoomOut: 'Dézoomer',
    zoomReset: 'Afficher toute la figure',
  }
};
