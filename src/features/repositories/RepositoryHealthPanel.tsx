import { useEffect, useRef, useState } from 'react';
import { Check, CircleHelp, Minus } from 'lucide-react';
import { DEFAULT_PUSH_THRESHOLD, HEALTH_CHECKS, HEALTH_VERSION, PUSH_THRESHOLDS, repositoryHealth, type HealthCheck, type PushThreshold } from '../../domain/repositoryHealth';
import type { Language, WorkspaceTexts } from '../../i18n/translations';
import { GithubApiError } from '../../services/github/errors';
import type { RepositoryDetails } from '../../services/github/repositoryDetails';
import type { Evidence, LicenseFacts, LoadRepositoryEvidence, ReadmeFacts, RepositoryEvidence } from '../../services/github/repositoryEvidence';
import { Button } from '../../shared/components/Button';
import { Select } from '../../shared/components/Field';
import { Notice } from '../../shared/components/Notice';
import { formatNumber } from '../../shared/format';
import type { GithubRepo } from '../../types/github';
import { errorText } from '../analysis/errorText';

type State = { status: 'idle' } | { status: 'loading' } | { status: 'success'; evidence: RepositoryEvidence } | { status: 'error'; error: GithubApiError };

const ICONS = { met: Check, unmet: Minus, unknown: CircleHelp };

const isFound = (part: Evidence<unknown> | undefined): boolean | undefined => (!part || part.state === 'unknown' ? undefined : part.state === 'found');

/** Shows each check with its reason. Two of them need more requests, which are sent only after a click. */
export function RepositoryHealthPanel({ repository, details, loadEvidence, lang, t }: { repository: GithubRepo; details: RepositoryDetails; loadEvidence: LoadRepositoryEvidence; lang: Language; t: WorkspaceTexts }) {
  const [state, setState] = useState<State>({ status: 'idle' });
  const [threshold, setThreshold] = useState<PushThreshold>(DEFAULT_PUSH_THRESHOLD);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);

  const check = (): void => {
    if (state.status === 'loading') return;
    const { signal } = (controller.current = new AbortController());
    setState({ status: 'loading' });
    loadEvidence(repository, signal).then(
      (evidence) => {
        if (!signal.aborted) setState({ status: 'success', evidence });
      },
      (error: unknown) => {
        if (!signal.aborted) setState({ status: 'error', error: error instanceof GithubApiError ? error : new GithubApiError('invalid_response') });
      },
    );
  };

  const evidence = state.status === 'success' ? state.evidence : null;
  const failure = state.status === 'error' ? state.error : [evidence?.readme, evidence?.license].find((part) => part?.state === 'unknown')?.error;
  const text = <T,>(part: Evidence<T> | undefined, found: (facts: T) => string): string | null => (!part ? t.healthNotChecked : part.state === 'found' ? found(part.facts) : part.state === 'missing' ? t.evidenceMissing : null);
  const readmeText = ({ bytes, outline }: ReadmeFacts): string => {
    if (bytes === 0) return t.evidenceEmpty;
    const size = new Intl.NumberFormat(lang, { style: 'unit', unit: 'kilobyte', maximumFractionDigits: 1 }).format(Math.max(0.1, bytes / 1000));
    return outline ? t.evidenceOutline(size, formatNumber(outline.headings, lang), formatNumber(outline.codeBlocks, lang)) : t.evidenceUnread(size);
  };
  const licenseText = ({ name }: LicenseFacts): string => name ?? t.evidenceUnrecognized;

  const { archived } = details.repository;
  const { checks, met } = repositoryHealth(
    { archived, disabled: details.disabled, pushedAt: details.pushedAt, hasReadme: isFound(evidence?.readme), hasLicense: isFound(evidence?.license) },
    details.collectedAt,
    threshold,
  );
  const days = formatNumber(threshold, lang);
  const dayFormat = new Intl.NumberFormat(lang, { style: 'unit', unit: 'day', unitDisplay: 'long' });
  const labels: Record<HealthCheck, string> = { active: t.healthActive, push: t.healthPush(days), readme: t.healthReadme, license: t.healthLicense };
  const reasons: Record<HealthCheck, string | null> = {
    active: archived ? t.healthArchived : details.disabled ? t.healthDisabled : null,
    push: details.pushedAt ? new Intl.DateTimeFormat(lang, { dateStyle: 'medium' }).format(new Date(details.pushedAt)) : details.pushedAt === null ? t.healthNoPush : null,
    readme: text(evidence?.readme, readmeText),
    license: text(evidence?.license, licenseText),
  };
  const states = { met: t.healthMet, unmet: t.healthUnmet, unknown: t.unknown };

  return (
    <section aria-labelledby="repository-health-title" className="space-y-4 border-t border-line pt-6">
      <div className="space-y-1">
        <h3 id="repository-health-title" className="font-semibold">{t.healthTitle}</h3>
        <p className="text-small text-muted">{t.healthExplain(String(HEALTH_VERSION))}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-small">
        <span aria-hidden="true">{t.healthThreshold}</span>
        <Select aria-label={t.healthThreshold} value={threshold} onChange={(event) => setThreshold(Number(event.target.value) as PushThreshold)}>
          {PUSH_THRESHOLDS.map((value) => <option key={value} value={value}>{dayFormat.format(value)}</option>)}
        </Select>
      </div>
      <ul aria-label={t.healthTitle} className="border-t border-line">
        {HEALTH_CHECKS.map((name) => {
          const state = checks[name];
          const Icon = ICONS[state];
          return (
            <li key={name} className="flex items-start gap-3 border-b border-line py-2.5">
              <Icon className={`mt-1 size-4 shrink-0 ${state === 'met' ? 'text-good' : 'text-muted'}`} strokeWidth={1.75} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="block">{labels[name]}</span>
                {reasons[name] && <span className="block text-small text-muted wrap-anywhere">{reasons[name]}</span>}
              </span>
              <span className="shrink-0 text-small text-muted">{states[state]}</span>
            </li>
          );
        })}
      </ul>
      {details.isEmpty && <p className="text-small text-muted">{t.healthEmpty}</p>}
      <p role="status" className="font-semibold">
        {state.status === 'loading' ? t.evidenceLoading : met === null ? t.healthNoTotal : t.healthTotal(formatNumber(met, lang), formatNumber(HEALTH_CHECKS.length, lang))}
      </p>
      <p className="text-small text-muted">{t.evidenceExplain}</p>
      {failure && <Notice tone="bad" role="alert"><p>{errorText(failure, repository.name, lang, t).message}</p></Notice>}
      {/* The button stays while loading, so that the focus is not lost. */}
      <Button aria-disabled={state.status === 'loading'} onClick={check}>{t.evidenceCheck}</Button>
    </section>
  );
}
