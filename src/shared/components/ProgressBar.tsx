import type React from 'react';

/** With a label it is announced. Without one it repeats text that is already on the page. */
export const ProgressBar: React.FC<{ percent: number; label?: string }> = ({ percent, label }) => (
  <div
    {...(label ? { role: 'progressbar', 'aria-label': label, 'aria-valuenow': Math.round(percent), 'aria-valuemin': 0, 'aria-valuemax': 100 } : { 'aria-hidden': true })}
    className="h-1.5 w-full overflow-hidden rounded-xs border border-line-strong"
  >
    <div data-fill className="h-full bg-ink transition-[width] duration-200 motion-reduce:transition-none" style={{ width: `${percent}%` }} />
  </div>
);
