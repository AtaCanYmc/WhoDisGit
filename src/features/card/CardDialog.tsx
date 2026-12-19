import React, { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { Button, IconButton } from '../../shared/components/Button';
import { ChoiceList } from '../../shared/components/ChoiceList';
import { Dialog } from '../../shared/components/Dialog';
import { Notice } from '../../shared/components/Notice';
import { cardText, drawCard, type CardFormat } from '../../shared/export/card';
import { cardFile, readAvatar } from '../../shared/export/cardImage';
import { downloadBlob } from '../../shared/export/download';
import { useCopy } from '../../shared/hooks/useCopy';
import type { ThemeMode } from '../../types/github';
import { cardContent, type CardPart } from './cardContent';

interface CardDialogProps {
  analysis: Analysis;
  isDemo: boolean;
  theme: ThemeMode;
  onClose: () => void;
  lang: Language;
  t: TranslationSchema;
}

/** The picture is loaded from GitHub once more, and only after someone asks for it. */
type Avatar = { status: 'idle' | 'loading' | 'failed' } | { status: 'ready'; image: string };

export const CardDialog: React.FC<CardDialogProps> = ({ analysis, isDemo, theme: pageTheme, onClose, lang, t }) => {
  const { profile } = analysis;
  const hasName = Boolean(profile.name?.trim());
  const [format, setFormat] = useState<CardFormat>('landscape');
  const [theme, setTheme] = useState(pageTheme);
  const [shown, setShown] = useState<ReadonlySet<CardPart>>(() => new Set<CardPart>([...(hasName ? (['name'] as const) : []), 'login', 'relations', 'repos', 'stars', 'since']));
  const [avatar, setAvatar] = useState<Avatar>({ status: 'idle' });
  const [saving, setSaving] = useState<'idle' | 'busy' | 'saved' | 'failed'>('idle');
  const [copied, copy] = useCopy();

  const isMounted = React.useRef(true);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const content = useMemo(
    () => cardContent(analysis, { isDemo, shown, avatarImage: avatar.status === 'ready' ? avatar.image : null, lang, t }),
    [analysis, isDemo, shown, avatar, lang, t],
  );
  const svg = useMemo(() => drawCard(content, format, theme), [content, format, theme]);
  const text = cardText(content);

  const toggle = (part: CardPart): void => {
    const next = new Set(shown);
    if (!next.delete(part)) next.add(part);
    setShown(next);
    setSaving('idle');
    if (part === 'avatar' && next.has('avatar') && (avatar.status === 'idle' || avatar.status === 'failed')) {
      setAvatar({ status: 'loading' });
      void readAvatar(profile.avatar_url).then((image) => isMounted.current && setAvatar(image ? { status: 'ready', image } : { status: 'failed' }));
    }
  };

  const save = async (type: 'png' | 'svg'): Promise<void> => {
    setSaving('busy');
    try {
      downloadBlob(`whodisgit-card-${profile.login}-${format}.${type}`, await cardFile(type, content, format, theme));
      if (isMounted.current) setSaving('saved');
    } catch {
      if (isMounted.current) setSaving('failed');
    }
  };

  const parts: [CardPart, string][] = [
    ...(hasName ? [['name', t.cardName] as [CardPart, string]] : []),
    ['login', t.cardLogin],
    ['relations', t.cardRelations],
    ['repos', t.cardRepos],
    ['stars', t.cardStars],
    ['since', t.cardSince],
    ['avatar', t.cardAvatar],
  ];
  /** A card always says whose it is. */
  const isLastName = (part: CardPart): boolean => (part === 'login' && !shown.has('name')) || (part === 'name' && !shown.has('login'));
  const isBusy = saving === 'busy' || (shown.has('avatar') && avatar.status === 'loading');

  return (
    <Dialog labelledBy="card-title" onClose={onClose} isWide>
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 id="card-title" className="type-wide text-heading font-semibold">
            {t.cardTitle}
          </h2>
          <p className="mt-1 max-w-prose text-small text-muted">
            {t.cardLead} {!isDemo && t.cardOthers}
          </p>
        </div>
        <IconButton onClick={onClose} aria-label={t.closeBtn} className="-mt-1 -mr-2">
          <X className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </IconButton>
      </div>

      <div className="grid gap-8 wide:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="min-w-0 space-y-6">
          {/* The same drawing as in the file. All values in it are escaped. */}
          <div
            role="img"
            aria-label={`${t.cardPreview}. ${text.replace(/\n/g, '. ')}`}
            className="border border-line bg-raised *:mx-auto *:block *:h-auto *:max-h-[min(34rem,60svh)] *:w-auto *:max-w-full"
            dangerouslySetInnerHTML={{ __html: svg }}
          />
          <details className="text-small">
            <summary className="min-h-6 text-muted hover:text-ink">{t.cardText}</summary>
            <div className="space-y-3 pt-3">
              <p className="whitespace-pre-line wrap-anywhere">{text}</p>
              <Button onClick={() => copy(text)}>{t.cardCopyText}</Button>
            </div>
          </details>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <h3 className="text-body font-semibold">{t.cardFormat}</h3>
            <ChoiceList
              label={t.cardFormat}
              choices={[
                { value: 'landscape', label: t.cardLandscape },
                { value: 'square', label: t.cardSquare },
                { value: 'portrait', label: t.cardPortrait },
              ]}
              value={format}
              onChange={setFormat}
            />
            <ChoiceList
              label={t.themeSection}
              choices={[
                { value: 'dark', label: t.themeDark },
                { value: 'light', label: t.themeLight },
              ]}
              value={theme}
              onChange={setTheme}
            />
          </div>

          <fieldset>
            <legend className="text-body font-semibold">{t.cardShow}</legend>
            <div className="mt-2 grid gap-x-4 sm:grid-cols-2 wide:grid-cols-1">
              {parts.map(([part, label]) => (
                <label key={part} className="flex min-h-9 cursor-pointer items-center gap-2.5 text-small pointer-coarse:min-h-11 has-disabled:cursor-not-allowed has-disabled:text-muted">
                  <input type="checkbox" checked={shown.has(part)} disabled={isLastName(part)} onChange={() => toggle(part)} className="size-5 shrink-0 accent-accent-fill" />
                  {label}
                </label>
              ))}
            </div>
          </fieldset>

          {shown.has('avatar') && avatar.status === 'failed' && (
            <Notice tone="warn" role="status">
              <p>{t.cardAvatarFailed}</p>
            </Notice>
          )}

          <div className="flex flex-wrap gap-2">
            <Button variant="primary" onClick={() => void save('png')} disabled={isBusy}>
              {t.cardSavePng}
            </Button>
            <Button onClick={() => void save('svg')} disabled={isBusy}>
              {t.cardSaveSvg}
            </Button>
          </div>
          {saving === 'failed' && (
            <Notice tone="bad" role="alert">
              <p>{t.cardSaveFailed}</p>
            </Notice>
          )}
          <p role="status" className="min-h-6 text-small text-muted">
            {saving === 'saved' ? t.cardSaved : copied ? t.cardCopied : ''}
          </p>
        </div>
      </div>
    </Dialog>
  );
};
