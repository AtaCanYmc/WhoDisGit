import type React from 'react';
import { useState } from 'react';
import type { GrowthGap, GrowthPoint } from '../../domain/growth';
import type { Language } from '../../i18n/translations';
import { formatNumber } from '../../shared/format';

const WIDTH = 1000;
const HEIGHT = 200;

/** Points at their real times. A gap breaks the line. The table below has the same numbers. */
export const GrowthChart: React.FC<{ series: (GrowthPoint | GrowthGap)[]; label: string; formatDate: (iso: string) => string; lang: Language }> = ({ series, label, formatDate, lang }) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const points = series.filter((row) => row.kind === 'point');
  const times = points.map(({ observedAt }) => Date.parse(observedAt));
  const values = points.map(({ value }) => value);
  const [low, high] = [Math.min(...values), Math.max(...values)];
  const [first, last] = [times[0], times[times.length - 1]];
  const x = (index: number): number => ((times[index] - first) / (last - first)) * WIDTH;
  const y = (index: number): number => (high === low ? HEIGHT / 2 : ((high - values[index]) / (high - low)) * HEIGHT);

  const line = points.map(({ change }, index) => `${change === null ? 'M' : 'L'}${x(index)} ${y(index)}`).join('');
  const dots = points.map((_, index) => `M${x(index)} ${y(index)}h0`).join('');
  const onPointerMove = (event: React.PointerEvent): void => {
    const box = event.currentTarget.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * WIDTH;
    setHovered(points.reduce((nearest, _, index) => (Math.abs(x(index) - at) < Math.abs(x(nearest) - at) ? index : nearest), 0));
  };

  return (
    <div className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-3 text-note text-muted">
      <div aria-hidden="true" className={`type-data flex flex-col text-right ${high === low ? 'justify-center' : 'justify-between'}`}>
        <span className="-my-2">{formatNumber(high, lang)}</span>
        {high !== low && <span className="-my-2">{formatNumber(low, lang)}</span>}
      </div>
      <div className="relative mr-2 h-40" onPointerMove={onPointerMove} onPointerLeave={() => setHovered(null)}>
        <svg role="img" aria-label={label} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" className="size-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
          <path d={high === low ? `M0 ${HEIGHT / 2}h${WIDTH}` : `M0 0h${WIDTH}M0 ${HEIGHT}h${WIDTH}`} className="stroke-line" strokeWidth={1} vectorEffect="non-scaling-stroke" />
          {hovered !== null && points[hovered] && <path d={`M${x(hovered)} 0v${HEIGHT}`} className="stroke-line-strong" strokeWidth={1} vectorEffect="non-scaling-stroke" />}
          <path d={line} className="stroke-measure" strokeWidth={2} vectorEffect="non-scaling-stroke" />
          <path d={dots} className="stroke-surface" strokeWidth={12} vectorEffect="non-scaling-stroke" />
          <path d={dots} className="stroke-measure" strokeWidth={8} vectorEffect="non-scaling-stroke" />
        </svg>
        {hovered !== null && points[hovered] && (
          <p
            aria-hidden="true"
            className={`pointer-events-none absolute -top-2 rounded-xs border border-line-strong bg-surface px-2.5 py-1 whitespace-nowrap text-ink ${x(hovered) > WIDTH / 2 ? '-translate-x-full' : ''}`}
            style={{ left: `${x(hovered) / 10}%` }}
          >
            <span className="type-data font-semibold">{formatNumber(points[hovered].value, lang)}</span> {formatDate(points[hovered].observedAt)}
          </p>
        )}
      </div>
      <p aria-hidden="true" className="col-start-2 flex justify-between gap-4">
        <span>{formatDate(points[0].observedAt)}</span>
        <span className="text-right">{formatDate(points[points.length - 1].observedAt)}</span>
      </p>
    </div>
  );
};
