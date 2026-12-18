import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Maximize, Minus, Plus, X } from 'lucide-react';
import { layoutApart, layoutConjunction, nearestMark, REGIONS, type ApartPlan, type ConjunctionPlan, type Mark, type Region } from '../../domain/conjunction';
import { isComplete } from '../../domain/dataset';
import type { Relationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { IconButton, iconButtonClass } from '../../shared/components/Button';
import { ApartMarks, ConjunctionMarks, DiscLabel, RelationGlyph } from '../../shared/components/ConjunctionFigure';
import { formatNumber } from '../../shared/format';
import { useCopy } from '../../shared/hooks/useCopy';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { GithubSimpleUser } from '../../types/github';

/** Zoom appears when marks are closer than this, in pixels, and stops when they are comfortable to hit. */
const CROWDED_GAP = 14;
const ROOMY_GAP = 28;
/** How far from a mark a press still counts, in pixels. */
const REACH = 24;
/** Movement that turns a press into a drag, in pixels. */
const DRAG_START = 5;

type Size = { width: number; height: number };
type View = { zoom: number; x: number; y: number };

function useSize(ref: React.RefObject<Element>): Size {
  const [size, setSize] = useState<Size>(() => ({ width: Math.min(800, window.innerWidth), height: 450 })); // A guess for the first layout.
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (width > 0 && height > 0) setSize({ width, height });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

// The comparison is shown once for each analysis, not again after a visit to another view.
const compared = new WeakSet<Analysis>();

const regionUsers = ({ fans, mutuals, notFollowingBack }: Relationships): Record<Region, GithubSimpleUser[]> => ({ fans: fans ?? [], mutual: mutuals, following: notFollowingBack ?? [] });

function findMark(plan: ConjunctionPlan, users: Record<Region, GithubSimpleUser[]>, user: GithubSimpleUser): { region: Region; index: number; mark: Mark } | null {
  for (const region of REGIONS) {
    const index = users[region].indexOf(user);
    if (index >= 0) return { region, index, mark: plan.regions[region].marks[index] };
  }
  return null;
}

interface NetworkFigureProps {
  analysis: Analysis;
  relationships: Relationships;
  highlight: readonly Region[] | null;
  selected: GithubSimpleUser | null;
  onSelect: (user: GithubSimpleUser | null, region: Region | null) => void;
  lang: Language;
  t: TranslationSchema;
}

/** Whether marks stand for single accounts of known relation, so that one can be selected. */
const canSelectMarks = (plan: ConjunctionPlan | ApartPlan | null): plan is ConjunctionPlan => plan !== null && 'regions' in plan && plan.perMark === 1;

/** Without both complete lists the overlap is unknown, and the discs stay apart. */
function planNetwork({ followers, following }: Analysis, { fans, mutuals, mutualsComplete, notFollowingBack }: Relationships, tilt?: number): ConjunctionPlan | ApartPlan | null {
  if (mutualsComplete) return layoutConjunction({ fans: fans?.length ?? 0, mutual: mutuals.length, following: notFollowingBack?.length ?? 0 }, tilt);
  const size = (list: typeof followers): number => (isComplete(list) ? list.items.length : Math.max(list.expectedCount ?? 0, list.items.length));
  return layoutApart({ followers: size(followers), following: size(following) });
}

export const NetworkFigure: React.FC<NetworkFigureProps> = ({ analysis, relationships, highlight, selected, onSelect, lang, t }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const size = useSize(frameRef);
  const [view, setView] = useState<View | null>(null);
  const [hovered, setHovered] = useState<{ region: Region; index: number; mark: Mark } | null>(null);
  const drag = useRef<{ x: number; y: number; view: View; hasMoved: boolean } | null>(null);
  const [isComparing, setIsComparing] = useState(() => !compared.has(analysis) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    compared.add(analysis);
  }, [analysis]);

  // A steeper axis uses the height of a narrow frame.
  const tilt = size.width > size.height * 1.15 ? -18 : -42;
  const plan = useMemo(() => planNetwork(analysis, relationships, tilt), [analysis, relationships, tilt]);
  const users = useMemo(() => regionUsers(relationships), [relationships]);
  const located = selected && canSelectMarks(plan) ? findMark(plan, users, selected) : null;
  if (!plan) return null;

  const isSelectable = canSelectMarks(plan);
  const margin = size.width < 560 ? 34 : 48;
  const scale = Math.max(0.01, Math.min((size.width - 2 * margin) / plan.width, (size.height - 2 * margin) / plan.height));
  const gap = isSelectable ? Math.min(...REGIONS.map((region) => plan.regions[region]).filter(({ marks }) => marks.length > 0).map((group) => group.gap)) * scale : Infinity;
  const maxZoom = gap < CROWDED_GAP ? ROOMY_GAP / gap : 1;

  const full = { width: size.width / scale, height: size.height / scale };
  const clampView = ({ zoom, x, y }: View): View => {
    const limited = Math.min(maxZoom, Math.max(1, zoom));
    const clamp = (value: number, middle: number, whole: number): number => {
      const room = (whole - whole / limited) / 2;
      return Math.min(middle + room, Math.max(middle - room, value));
    };
    return { zoom: limited, x: clamp(x, plan.width / 2, full.width), y: clamp(y, plan.height / 2, full.height) };
  };
  const { zoom, x: centerX, y: centerY } = clampView(view ?? { zoom: 1, x: plan.width / 2, y: plan.height / 2 });
  const unit = 1 / (scale * zoom);
  const box = { x: centerX - (size.width * unit) / 2, y: centerY - (size.height * unit) / 2, width: size.width * unit, height: size.height * unit };

  const zoomBy = (factor: number): void => {
    const target = located?.mark ?? { x: centerX, y: centerY };
    setHovered(null);
    setView(clampView({ zoom: zoom * factor, x: target.x, y: target.y }));
  };
  const toFigure = (event: React.MouseEvent<SVGSVGElement>): { x: number; y: number } => {
    const frame = event.currentTarget.getBoundingClientRect();
    return { x: box.x + (event.clientX - frame.left) * unit, y: box.y + (event.clientY - frame.top) * unit };
  };

  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>): void => {
    if (zoom > 1) drag.current = { x: event.clientX, y: event.clientY, view: { zoom, x: centerX, y: centerY }, hasMoved: false };
  };
  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>): void => {
    const start = drag.current;
    if (start && event.buttons > 0) {
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!start.hasMoved && Math.hypot(dx, dy) < DRAG_START) return;
      if (!start.hasMoved) event.currentTarget.setPointerCapture(event.pointerId);
      start.hasMoved = true;
      setHovered(null);
      setView(clampView({ zoom, x: start.view.x - dx * unit, y: start.view.y - dy * unit }));
    } else if (isSelectable && event.pointerType === 'mouse') {
      const point = toFigure(event);
      setHovered(nearestMark(plan, point.x, point.y, REACH * unit));
    }
  };
  const onClick = (event: React.MouseEvent<SVGSVGElement>): void => {
    const wasDrag = drag.current?.hasMoved;
    drag.current = null;
    if (wasDrag || !isSelectable) return;
    const point = toFigure(event);
    const hit = nearestMark(plan, point.x, point.y, REACH * unit);
    // Pressing also moves the view, so dragging is never the only way to get somewhere.
    if (zoom > 1) setView(clampView({ zoom, x: hit?.mark.x ?? point.x, y: hit?.mark.y ?? point.y }));
    setHovered(null);
    onSelect(hit ? users[hit.region][hit.index] : null, hit?.region ?? null);
  };

  const number = (value: number): string => formatNumber(value, lang);
  const count = (list: typeof analysis.followers): number => (isComplete(list) ? list.items.length : (list.expectedCount ?? list.items.length));
  const followerText = t.discFollowers(number(count(analysis.followers)));
  const followingText = t.discFollowing(number(count(analysis.following)));
  const isApart = 'marks' in plan;
  const zoomButton = 'border border-line-strong bg-canvas disabled:opacity-50';

  return (
    <div className="flex h-[min(31rem,86svh)] flex-col wide:h-[min(42rem,100svh)] wide:pb-4">
      <div ref={frameRef} className="relative min-h-0 flex-1">
        <svg
          role="img"
          aria-label={isApart ? t.figureApartAlt(followerText, followingText) : t.networkFigureAlt(followerText, followingText, number(relationships.mutuals.length))}
          viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
          fill="none"
          className={`absolute inset-0 size-full ${isSelectable ? 'cursor-pointer' : ''} ${zoom > 1 ? 'touch-none' : ''}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerLeave={() => setHovered(null)}
          onClick={onClick}
        >
          {isApart ? (
            <ApartMarks plan={plan} loaded={{ followers: analysis.followers.items.length, following: analysis.following.items.length }} />
          ) : (
            <ConjunctionMarks plan={plan} highlight={highlight} onArrived={isComparing ? () => setIsComparing(false) : undefined} />
          )}
          {!isComparing && <DiscLabel disc={plan.followers} side="followers" text={followerText} unit={unit} />}
          {!isComparing && <DiscLabel disc={plan.following} side="following" text={followingText} unit={unit} />}
          {located && <Pointer mark={located.mark} text={selected!.login} unit={unit} box={box} hasLines />}
          {hovered && hovered.mark !== located?.mark && <Pointer mark={hovered.mark} text={users[hovered.region][hovered.index].login} unit={unit} box={box} />}
        </svg>
        {maxZoom > 1 && (
          <div className="absolute right-0 bottom-0 flex gap-1">
            <IconButton aria-label={t.zoomIn} onClick={() => zoomBy(2)} disabled={zoom >= maxZoom} className={zoomButton}>
              <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </IconButton>
            <IconButton aria-label={t.zoomOut} onClick={() => zoomBy(0.5)} disabled={zoom <= 1} className={zoomButton}>
              <Minus className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </IconButton>
            <IconButton aria-label={t.zoomReset} onClick={() => setView(null)} disabled={zoom <= 1} className={zoomButton}>
              <Maximize className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </IconButton>
          </div>
        )}
      </div>
      <div className="mt-3 flex min-h-20 items-center border-y border-line py-2 text-small">
        {selected ? (
          <Preview user={selected} region={REGIONS.find((region) => users[region].includes(selected)) ?? null} onClose={() => onSelect(null, null)} t={t} />
        ) : (
          <p className="max-w-prose text-muted">{isApart ? t.figureApartHint : plan.perMark > 1 ? t.figureGroupedHint(number(plan.perMark)) : t.figureHint}</p>
        )}
      </div>
    </div>
  );
};

const Pointer: React.FC<{ mark: Mark; text: string; unit: number; box: { x: number; y: number; width: number; height: number }; hasLines?: boolean }> = ({ mark: { x, y }, text, unit, box, hasLines }) => {
  const r = 11 * unit;
  const isRight = x < box.x + box.width * 0.6;
  const isBelow = y < box.y + 48 * unit;
  return (
    <g className="pointer-events-none" aria-hidden="true">
      {hasLines && (
        <path d={`M${x} ${box.y}V${y - r}M${x} ${y + r}V${box.y + box.height}M${box.x} ${y}H${x - r}M${x + r} ${y}H${box.x + box.width}`} className="stroke-ink" strokeWidth={unit} />
      )}
      <circle cx={x} cy={y} r={r} className="stroke-ink" strokeWidth={2 * unit} />
      <text
        x={x + (isRight ? 18 : -18) * unit}
        y={y + (isBelow ? 28 : -16) * unit}
        textAnchor={isRight ? 'start' : 'end'}
        fontSize={15 * unit}
        strokeWidth={6 * unit}
        paintOrder="stroke"
        className="fill-ink stroke-canvas font-semibold"
      >
        {text}
      </text>
    </g>
  );
};

const Preview: React.FC<{ user: GithubSimpleUser; region: Region | null; onClose: () => void; t: TranslationSchema }> = ({ user, region, onClose, t }) => {
  const [copied, copy] = useCopy();
  const profileUrl = toSafeExternalUrl(user.html_url);
  const relation = region && { fans: t.relationFansText, mutual: t.relationMutualText, following: t.relationFollowingShort }[region];
  return (
    <div className="flex w-full min-w-0 items-center gap-3">
      <img src={user.avatar_url} alt="" className="size-12 shrink-0 rounded-full bg-raised object-cover" />
      <div role="status" className="min-w-0 flex-1">
        <p className="truncate font-mono" title={user.login}>
          {user.login}
        </p>
        {relation && (
          <p className="flex items-center gap-2 text-note text-muted">
            <RelationGlyph region={region} />
            {relation}
          </p>
        )}
      </div>
      <IconButton onClick={() => copy(user.login)} aria-label={`${t.copyUsername}: ${user.login}`}>
        {copied === user.login ? <Check className="size-4 text-good" strokeWidth={1.75} aria-hidden="true" /> : <Copy className="size-4" strokeWidth={1.75} aria-hidden="true" />}
      </IconButton>
      {profileUrl && (
        <a href={profileUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t.profileBtn}: ${user.login}`} className={iconButtonClass}>
          <ExternalLink className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </a>
      )}
      <IconButton onClick={onClose} aria-label={t.closeBtn}>
        <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
      </IconButton>
    </div>
  );
};
