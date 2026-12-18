import type React from 'react';

interface Choice<T extends string> {
  value: T;
  label: string;
  /** Shown after the label, such as a count. */
  detail?: string;
}

interface ChoiceListProps<T extends string> {
  label: string;
  choices: Choice<T>[];
  value: T;
  onChange: (value: T) => void;
}

/** One choice out of a few: tabs, sort orders, theme and language. */
export function ChoiceList<T extends string>({ label, choices, value, onChange }: ChoiceListProps<T>): React.ReactElement {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {choices.map((choice) => (
        <button
          key={choice.value}
          type="button"
          aria-pressed={choice.value === value}
          onClick={() => onChange(choice.value)}
          className="inline-flex min-h-10 items-center gap-2 rounded-xs border border-line px-3 py-1 text-left text-small font-medium text-ink transition-colors duration-100 hover:border-line-strong hover:bg-raised motion-reduce:transition-none aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-canvas"
        >
          <span>{choice.label}</span>
          {choice.detail !== undefined && <span className="type-data">{choice.detail}</span>}
        </button>
      ))}
    </div>
  );
}
