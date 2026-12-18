import type React from 'react';
import type { Dataset } from '../../domain/dataset';
import type { TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { Notice } from '../../shared/components/Notice';

function explain(dataset: Dataset<unknown>, label: string, t: TranslationSchema): string | null {
  if (dataset.warnings.length === 0) return null;
  const reasons = dataset.warnings.map((warning) => {
    if (warning.kind === 'budget_exceeded') return t.partialBudget;
    return warning.kind === 'request_failed' ? t.partialFailed : t.countMismatch;
  });
  return [t.partialCount(label, dataset.fetchedCount, dataset.expectedCount ?? dataset.fetchedCount), ...reasons].join(' ');
}

export const CompletenessNotice: React.FC<{ analysis: Analysis; t: TranslationSchema }> = ({ analysis, t }) => {
  const { followers, following, repos } = analysis;
  const lines = [
    explain(followers, t.metricFollowers, t),
    explain(following, t.metricFollowing, t),
    explain(repos, t.metricRepos, t),
  ].filter((line) => line !== null);
  if (lines.length === 0) return null;
  const isPartial = [followers, following, repos].some((dataset) => dataset.status === 'partial');
  return (
    <Notice title={isPartial ? t.partialTitle : undefined}>
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </Notice>
  );
};
