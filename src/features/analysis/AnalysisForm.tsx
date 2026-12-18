import type React from 'react';
import { Button } from '../../shared/components/Button';
import { fieldClass } from '../../shared/components/Field';
import { RecentSearches, RememberField, TokenField, type AnalysisFieldsProps } from './fields';

interface AnalysisFormProps extends AnalysisFieldsProps {
  loading: boolean;
  children?: React.ReactNode;
}

export const AnalysisForm: React.FC<AnalysisFormProps> = ({ loading, children, ...fields }) => {
  const { username, onUsernameChange, onSubmit, t } = fields;
  return (
    <section className="rounded-xs border border-line bg-surface p-5 sm:p-8">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit();
        }}
        className="space-y-6"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="github-username" className="block text-small font-semibold">
              {t.usernameLabel} <span className="text-bad">*</span>
            </label>
            <input
              id="github-username"
              type="text"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              placeholder={t.usernamePlaceholder}
              value={username}
              onChange={(event) => onUsernameChange(event.target.value)}
              className={fieldClass}
              required
            />
          </div>
          <TokenField {...fields} />
        </div>
        <RecentSearches {...fields} />
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <RememberField {...fields} />
          <Button type="submit" variant="primary" size="normal" disabled={loading} className="w-full shrink-0 sm:w-auto">
            {loading ? t.analyzingBtn : t.analyzeBtn}
          </Button>
        </div>
      </form>
      {children}
    </section>
  );
};
