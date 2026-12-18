import React, { memo, useId, useMemo } from 'react';
import { startApart, type ApartPlan, type ConjunctionPlan, type Disc, type Mark, type MarkGroup, type Region } from '../../domain/conjunction';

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

export const figureViewBox = ({ width, height }: Pick<ConjunctionPlan, 'width' | 'height'>): [number, number, number, number] => [-EDGE, -EDGE, width + 2 * EDGE, height + 2 * EDGE];

const markPath = (region: Region, { marks, gap }: MarkGroup): string => marks.map((mark) => SHAPES[region].path(mark, Math.min(gap, MAX_GAP))).join('');

/** Nothing for an empty list, because a ring without accounts would look like one. */
const DiscOutline: React.FC<{ disc: Disc; color: string; isDashed?: boolean }> = ({ disc: { x, y, r }, color, isDashed }) =>
  r > 0 && (
    <>
      <circle cx={x} cy={y} r={r} className={color} strokeWidth={1.5} strokeDasharray={isDashed ? '3 6' : undefined} vectorEffect="non-scaling-stroke" />
      <circle cx={x} cy={y} r={r + EDGE - 2} className="stroke-line-strong" strokeWidth={0.75} vectorEffect="non-scaling-stroke" />
    </>
  );

const MarkPath: React.FC<{ d: string; region: Region; gap: number; className?: string }> = ({ d, region, gap, className = '' }) => (
  <path d={d} className={`${SHAPES[region].color} ${className}`} strokeWidth={SHAPES[region].strokeWidth(Math.min(gap, MAX_GAP))} strokeLinecap={region === 'mutual' ? 'round' : undefined} />
);

interface ConjunctionMarksProps {
  plan: ConjunctionPlan;
  /** Fades the other relations. */
  highlight?: readonly Region[] | null;
  /** Slides the discs together once. Called when they have arrived. */
  onArrived?: () => void;
}

/** One path per relation, so the number of elements does not grow with the number of accounts. */
export const ConjunctionMarks = memo(function ConjunctionMarks({ plan, highlight = null, onArrived }: ConjunctionMarksProps): React.ReactElement {
  const { regions, followers, following, width, height } = plan;
  const paths = useMemo(() => ({ fans: markPath('fans', regions.fans), mutual: markPath('mutual', regions.mutual), following: markPath('following', regions.following) }), [regions]);
  const start = onArrived ? startApart(plan) : null;
  const fade = (region: Region): string => `transition-opacity duration-200 motion-reduce:transition-none ${highlight && !highlight.includes(region) ? 'opacity-15' : ''}`;

  // While apart, an account on both lists has a mark in each disc. The two meet where the solid mark appears.
  const side = (name: 'fans' | 'following', disc: Disc, direction: 1 | -1): React.ReactElement => (
    <g className={start ? 'conjoin-slide' : undefined} style={start ? ({ '--from-x': `${direction * start.x}px`, '--from-y': `${direction * start.y}px` } as React.CSSProperties) : undefined}>
      <DiscOutline disc={disc} color={SHAPES[name].color} />
      <MarkPath d={paths[name]} region={name} gap={regions[name].gap} className={fade(name)} />
      {start && <MarkPath d={markPath(name, regions.mutual)} region={name} gap={regions.mutual.gap} className="conjoin-leave" />}
    </g>
  );
  return (
    <g
      className={start ? 'conjoin-scale' : undefined}
      style={start ? ({ '--from-scale': start.scale, transformOrigin: `${width / 2}px ${height / 2}px` } as React.CSSProperties) : undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onArrived?.();
      }}
    >
      {side('fans', followers, -1)}
      {side('following', following, 1)}
      <g className={start ? 'conjoin-arrive' : undefined}>
        <MarkPath d={paths.mutual} region="mutual" gap={regions.mutual.gap} className={fade('mutual')} />
      </g>
    </g>
  );
});

interface ApartMarksProps {
  plan: ApartPlan;
  /** How many accounts of each list are known. The rest of the disc stays empty. */
  loaded: { followers: number; following: number };
}

/** Two lists that have not been compared. All marks are alike, because their relation is not known. */
export const ApartMarks = memo(function ApartMarks({ plan, loaded }: ApartMarksProps): React.ReactElement {
  return (
    <>
      {([['followers', 'stroke-rel-in'], ['following', 'stroke-rel-out']] as const).map(([list, color]) => {
        const { marks, gap } = plan.marks[list];
        const known = marks.slice(0, Math.ceil(loaded[list] / plan.perMark));
        return (
          <g key={list}>
            <DiscOutline disc={plan[list]} color={color} isDashed={known.length < marks.length} />
            <path d={known.map(({ x, y }) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join('')} className="stroke-muted" strokeWidth={Math.min(gap, MAX_GAP) * 0.34} strokeLinecap="round" />
          </g>
        );
      })}
    </>
  );
});

interface DiscLabelProps {
  disc: Disc;
  side: 'followers' | 'following';
  text: string;
  /** Figure units per pixel, so that text keeps its size. */
  unit: number;
}

/** Follows the rim of the disc. A small disc gets a straight label instead. */
export const DiscLabel: React.FC<DiscLabelProps> = ({ disc: { x, y, r }, side, text, unit }) => {
  const id = `rim-${useId().replace(/\W/g, '')}`;
  if (r === 0) return null;
  const size = 15 * unit;
  const rim = r + EDGE + 6 * unit;
  const style = { className: 'fill-ink stroke-canvas font-semibold tabular-nums', fontSize: size, strokeWidth: 5 * unit, paintOrder: 'stroke', textAnchor: 'middle' } as const;
  const isCurved = text.length * size * 0.6 < r * 1.5;
  if (!isCurved) {
    return (
      <text x={x} y={side === 'followers' ? y + rim + size * 0.8 : y - rim} {...style}>
        {text}
      </text>
    );
  }
  const at = (angle: number): string => `${(x + Math.cos(angle) * rim).toFixed(1)} ${(y + Math.sin(angle) * rim).toFixed(1)}`;
  const middle = (side === 'followers' ? -0.75 : -0.25) * Math.PI;
  return (
    <>
      <path id={id} d={`M${at(middle - 1)}A${rim} ${rim} 0 0 1 ${at(middle + 1)}`} />
      <text {...style}>
        <textPath href={`#${id}`} startOffset="50%">
          {text}
        </textPath>
      </text>
    </>
  );
};

interface ConjunctionFigureProps extends React.SVGAttributes<SVGSVGElement> {
  plan: ConjunctionPlan;
  /** The figure in words. */
  label: string;
  highlight?: readonly Region[] | null;
}

export const ConjunctionFigure: React.FC<ConjunctionFigureProps> = ({ plan, label, highlight, ...props }) => (
  <svg role="img" aria-label={label} viewBox={figureViewBox(plan).join(' ')} fill="none" {...props}>
    <ConjunctionMarks plan={plan} highlight={highlight} />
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
