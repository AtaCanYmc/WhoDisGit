import type { Language, TranslationSchema } from '../../i18n/translations';
import type { AnalysisError } from './useAnalysis';

/** Text is built at render time, so it follows a language change. */
export function errorText(error: AnalysisError, username: string, lang: Language, t: TranslationSchema): { title: string; message: string } {
  switch (error.kind) {
    case 'missing_username':
      return { title: t.errMissingUsernameTitle, message: t.errMissingUsernameMsg };
    case 'not_found':
      return { title: t.errUserNotFoundTitle, message: t.errUserNotFoundMsg(username) };
    case 'unauthorized':
      return { title: t.errUnauthorizedTitle, message: t.errUnauthorizedMsg };
    case 'forbidden':
      return { title: t.errForbiddenTitle, message: t.errForbiddenMsg };
    case 'rate_limited':
    case 'secondary_rate_limited':
      return {
        title: t.errRateLimitTitle,
        message: t.errRateLimitMsg(error.resetAt ? new Intl.DateTimeFormat(lang, { timeStyle: 'short' }).format(new Date(error.resetAt * 1000)) : undefined),
      };
    case 'network':
      return { title: t.errNetworkTitle, message: t.errNetworkMsg };
    default:
      return { title: t.errGenericTitle, message: t.errGenericMsg(error.status && error.status >= 400 ? error.status : undefined) };
  }
}
