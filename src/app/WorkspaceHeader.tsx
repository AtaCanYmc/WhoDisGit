import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { RecentSearches, RememberField, TokenField, type AnalysisFieldsProps } from '../features/analysis/fields';
import { BrandSymbol } from '../shared/components/BrandSymbol';
import { Button } from '../shared/components/Button';
import { smallFieldClass } from '../shared/components/Field';

export const edgeClass = 'mx-auto w-full max-w-[100rem] px-[clamp(1rem,2.6vw,2.5rem)]';

interface WorkspaceHeaderProps extends AnalysisFieldsProps {
  loading: boolean;
  onGoHome: () => void;
  onOpenSettings: () => void;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({ loading, onGoHome, onOpenSettings, ...fields }) => {
  const [showOptions, setShowOptions] = useState(false);
  const { username, onUsernameChange, onSubmit, t } = fields;
  return (
    <header className="border-b border-line">
      <div className={`${edgeClass} flex flex-wrap items-center lying:flex-nowrap justify-between gap-x-6 gap-y-3 py-3`}>
        <button type="button" onClick={onGoHome} title={t.home} className="type-wide flex min-h-10 items-center [view-transition-name:brand] gap-3 text-heading font-semibold whitespace-nowrap">
          <BrandSymbol className="size-8 shrink-0 max-[22.49rem]:hidden" />
          WhoDisGit
        </button>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            onSubmit();
          }}
          className="flex gap-2 max-wide:order-1 max-wide:w-full lying:order-none lying:w-auto lying:min-w-0 lying:flex-1 wide:mr-auto"
        >
          <input
            id="github-username"
            type="text"
            aria-label={t.usernameLabel}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            placeholder={t.usernamePlaceholder}
            value={username}
            onChange={(event) => onUsernameChange(event.target.value)}
            className={`${smallFieldClass} w-full min-w-0 px-3 [view-transition-name:username] wide:w-64`}
            required
          />
          <Button type="submit" variant="primary" disabled={loading} className="shrink-0">
            {loading ? t.analyzingBtn : t.analyzeBtn}
          </Button>
          <Button
            aria-expanded={showOptions}
            aria-controls="analysis-options"
            aria-label={t.landingOptions}
            title={t.landingOptions}
            onClick={() => setShowOptions((shown) => !shown)}
            className="shrink-0"
          >
            <ChevronDown className={`size-4 transition-transform ${showOptions ? 'rotate-180' : ''}`} strokeWidth={1.75} aria-hidden="true" />
          </Button>
        </form>
        <Button onClick={onOpenSettings}>{t.settingsTitle}</Button>
      </div>
      {showOptions && (
        <div id="analysis-options" className={`${edgeClass} grid gap-x-14 gap-y-6 pt-2 pb-6 wide:grid-cols-3`}>
          <TokenField {...fields} />
          <RememberField {...fields} />
          <RecentSearches {...fields} />
        </div>
      )}
    </header>
  );
};
