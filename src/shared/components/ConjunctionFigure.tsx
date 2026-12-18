import type React from 'react';
import { REGIONS, type ConjunctionPlan, type Mark, type Region } from '../../domain/conjunction';

// Shape repeats what color says: hollow follows you, solid is both ways, a dash is followed by you.
const SHAPES: Record<Region, { color: string; path: (mark: Mark, gap: number) => string; strokeWidth: (gap: number) => number }> = {
  fans: {
    color: 'stroke-rel-in',
    path: ({ x, y }, gap) => {
      const r = gap * 0.25;
      return `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(2 * r).toFixed(2)} 0a${r.toFixed(2)} ${r.toFixed(2)} 0 1 0 ${(-2 * r).toFixed(2)} 0`;
    },
    strokeWidth: (gap) => gap * 0.11,
  },
  mutual: { color: 'stroke-ink', path: ({ x, y }) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`, strokeWidth: (gap) => gap * 0.62 },
  following: {
    color: 'stroke-rel-out',
    path: ({ x, y, angle }, gap) => {
      const dx = Math.cos(angle) * gap * 0.3;
      const dy = Math.sin(angle) * gap * 0.3;
      return `M${(x - dx).toFixed(1)} ${(y - dy).toFixed(1)}L${(x + dx).toFixed(1)} ${(y + dy).toFixed(1)}`;
    },
    strokeWidth: (gap) => gap * 0.2,
  },
};

/** Keeps a handful of accounts from turning into giant marks. */
const MAX_GAP = 60;
/** Room for the outer ring. */
const EDGE = 12;

export const figureViewBox = ({ width, height }: ConjunctionPlan): [number, number, number, number] => [-EDGE, -EDGE, width + 2 * EDGE, height + 2 * EDGE];

interface ConjunctionFigureProps extends React.SVGAttributes<SVGSVGElement> {
  plan: ConjunctionPlan;
  /** The figure in words. */
  label: string;
  highlight?: Region | null;
}

/** One path per relation, so the number of elements does not grow with the number of accounts. */
export const ConjunctionFigure: React.FC<ConjunctionFigureProps> = ({ plan, label, highlight = null, ...props }) => (
  <svg role="img" aria-label={label} viewBox={figureViewBox(plan).join(' ')} fill="none" {...props}>
    {([[plan.followers, 'stroke-rel-in'], [plan.following, 'stroke-rel-out']] as const).map(([{ x, y, r }, color]) => (
      <g key={color}>
        <circle cx={x} cy={y} r={r} className={color} strokeWidth={1.5} vectorEffect="non-scaling-stroke" />
        <circle cx={x} cy={y} r={r + EDGE - 2} className="stroke-line-strong" strokeWidth={0.75} vectorEffect="non-scaling-stroke" />
      </g>
    ))}
    {REGIONS.map((region) => {
      const { color, path, strokeWidth } = SHAPES[region];
      const gap = Math.min(plan.regions[region].gap, MAX_GAP);
      return (
        <path
          key={region}
          d={plan.regions[region].marks.map((mark) => path(mark, gap)).join('')}
          className={`${color} transition-opacity duration-200 motion-reduce:transition-none ${highlight && highlight !== region ? 'opacity-15' : ''}`}
          strokeWidth={strokeWidth(gap)}
          strokeLinecap={region === 'mutual' ? 'round' : undefined}
        />
      );
    })}
  </svg>
);

/** The mark of one relation, for legends. */
export const RelationGlyph: React.FC<{ region: Region }> = ({ region }) => (
  <svg viewBox="0 0 16 16" className="size-5 shrink-0" fill="none" aria-hidden="true">
    {region === 'fans' && <circle cx="8" cy="8" r="5" className="stroke-rel-in" strokeWidth="2.2" />}
    {region === 'mutual' && <circle cx="8" cy="8" r="6" className="fill-ink" />}
    {region === 'following' && <path d="M2 11.5L14 4.5" className="stroke-rel-out" strokeWidth="3.4" />}
  </svg>
);
