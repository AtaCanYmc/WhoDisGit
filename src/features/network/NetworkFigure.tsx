import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, Copy, ExternalLink, Maximize, Minus, Plus, X } from 'lucide-react';
import { layoutApart, layoutConjunction, nearestMark, REGIONS, type ApartPlan, type ConjunctionPlan, type Disc, type Mark, type Region } from '../../domain/conjunction';
import { isComplete } from '../../domain/dataset';
import type { Relationships } from '../../domain/relationships';
import type { Language, TranslationSchema } from '../../i18n/translations';
import type { Analysis } from '../../services/github/analyzeProfile';
import { IconButton, iconButtonClass } from '../../shared/components/Button';
import { ApartMarks, ConjunctionMarks, DiscLabel, RelationGlyph } from '../../shared/components/ConjunctionFigure';
import { LABEL_SIZE, placeDiscLabel, placeName, type Box } from '../../shared/components/figureLabels';
import { formatNumber } from '../../shared/format';
import { useCopy } from '../../shared/hooks/useCopy';
import { prefersReducedMotion } from '../../shared/motion';
import { toSafeExternalUrl } from '../../shared/security/urls';
import type { GithubSimpleUser } from '../../types/github';

/** Zoom appears when marks are closer than this, in pixels, and stops when they are comfortable to hit. */
const CROWDED_GAP = 14;
const ROOMY_GAP = 28;
/** How far from a mark a press still counts, in pixels. */
const REACH = 24;
/** Movement that turns a press into a drag, in pixels. */
const DRAG_START = 5;
/** Ring around a chosen mark, in pixels. */
const RING = 11;
/** The same as --standard in index.css. */
const GLIDE_MS = 220;

/** `text` is the text size of the page, compared with the usual one. */
type Size = { width: number; height: number; text: number };
type View = { zoom: number; x: number; y: number };

function useSize(ref: React.RefObject<Element>): Size {
  const [size, setSize] = useState<Size>(() => ({ width: Math.min(800, window.innerWidth), height: 450, text: 1 })); // A guess for the first layout.
  useEffect(() => {
    if (!ref.current) return;
    const observer = new ResizeObserver(([{ contentRect: { width, height } }]) => {
      if (width > 0 && height > 0) setSize({ width, height, text: (parseFloat(getComputedStyle(document.documentElement).fontSize) || 16) / 16 });
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  return size;
}

// The comparison is shown once for each analysis, not again after a visit to another view.
interface Glide {
  /** Null shows everything. */
  view: View | null;
  /** Moves there in small steps, so that the eye can follow. A new goal or a jump replaces the old one. */
  glide: (from: View, to: View) => void;
  jump: (to: View) => void;
  /** Where the running movement ends. */
  goal: React.RefObject<View | null>;
}

function useGlide(): Glide {
  const [view, setView] = useState<View | null>(null);
  const goal = useRef<View | null>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const jump = (to: View): void => {
    cancelAnimationFrame(frame.current);
    goal.current = null;
    setView(to);
  };
  const glide = (from: View, to: View): void => {
    if (prefersReducedMotion()) return jump(to);
    cancelAnimationFrame(frame.current);
    goal.current = to;
    const start = performance.now();
    const step = (now: number): void => {
      const time = Math.min(1, Math.max(0, (now - start) / GLIDE_MS));
      if (time === 1) return jump(to);
      const part = 1 - (1 - time) ** 3;
      const between = (a: number, b: number): number => a + (b - a) * part;
      // Even steps of the visible width, so that every edge of the frame moves in a straight line.
      setView({ zoom: 1 / between(1 / from.zoom, 1 / to.zoom), x: between(from.x, to.x), y: between(from.y, to.y) });
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };
  return { view, glide, jump, goal };
}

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
const canSelectMarks = (plan: ConjunctionPlan | ApartPlan): plan is ConjunctionPlan => 'regions' in plan && plan.perMark === 1;

/** Without both complete lists the overlap is unknown, and the discs stay apart. */
function planNetwork({ followers, following }: Analysis, { fans, mutuals, mutualsComplete, notFollowingBack }: Relationships, tilt: number): ConjunctionPlan | ApartPlan {
  const size = (list: typeof followers): number => (isComplete(list) ? list.items.length : Math.max(list.expectedCount ?? 0, list.items.length));
  const plan = mutualsComplete
    ? layoutConjunction({ fans: fans?.length ?? 0, mutual: mutuals.length, following: notFollowingBack?.length ?? 0 }, tilt)
    : layoutApart({ followers: size(followers), following: size(following) });
  if (!plan) throw new Error('The figure needs at least one account.');
  return plan;
}

export const NetworkFigure: React.FC<NetworkFigureProps> = ({ analysis, relationships, highlight, selected, onSelect, lang, t }) => {
  const frameRef = useRef<HTMLDivElement>(null);
  const size = useSize(frameRef);
  const { view, glide, jump, goal } = useGlide();
  const [hovered, setHovered] = useState<{ region: Region; index: number; mark: Mark } | null>(null);
  const drag = useRef<{ x: number; y: number; view: View; hasMoved: boolean } | null>(null);
  const [isComparing, setIsComparing] = useState(() => !compared.has(analysis) && !prefersReducedMotion());
  useEffect(() => {
    compared.add(analysis);
  }, [analysis]);

  // A steeper axis uses the height of a narrow frame.
  const tilt = size.width > size.height * 1.15 ? -18 : -42;
  const plan = useMemo(() => planNetwork(analysis, relationships, tilt), [analysis, relationships, tilt]);
  const users = useMemo(() => regionUsers(relationships), [relationships]);
  const located = selected && canSelectMarks(plan) ? findMark(plan, users, selected) : null;

  const isSelectable = canSelectMarks(plan);
  const margin = (size.width < 560 ? 34 : 48) * size.text;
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

  const moveTo = (to: View): void => glide({ zoom, x: centerX, y: centerY }, clampView(to));
  const zoomBy = (factor: number): void => {
    // Quick presses add up, also while the figure is still moving.
    const from = goal.current ?? { zoom, x: centerX, y: centerY };
    const target = located?.mark ?? from;
    setHovered(null);
    moveTo({ zoom: from.zoom * factor, x: target.x, y: target.y });
  };

  // An account chosen in the list can be outside of a zoomed figure.
  const shown = useRef(selected);
  useEffect(() => {
    if (shown.current === selected) return;
    shown.current = selected;
    if (located && zoom > 1) moveTo({ zoom: goal.current?.zoom ?? zoom, x: located.mark.x, y: located.mark.y });
  });

  const toFigure = (event: React.MouseEvent<SVGSVGElement>): { x: number; y: number } => {
    const frame = event.currentTarget.getBoundingClientRect();
    return { x: box.x + (event.clientX - frame.left) * unit, y: box.y + (event.clientY - frame.top) * unit };
  };

  const onPointerDown = (event: React.PointerEvent<SVGSVGElement>): void => {
    if (!event.isPrimary) return; // A second finger must not move the view.
    // Always reset: after a drag on a touch screen no click follows that would do it.
    drag.current = zoom > 1 ? { x: event.clientX, y: event.clientY, view: { zoom, x: centerX, y: centerY }, hasMoved: false } : null;
  };
  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>): void => {
    if (!event.isPrimary) return;
    const start = drag.current;
    if (start && event.buttons > 0) {
      const dx = event.clientX - start.x;
      const dy = event.clientY - start.y;
      if (!start.hasMoved && Math.hypot(dx, dy) < DRAG_START) return;
      if (!start.hasMoved) event.currentTarget.setPointerCapture(event.pointerId);
      start.hasMoved = true;
      setHovered(null);
      jump(clampView({ zoom, x: start.view.x - dx * unit, y: start.view.y - dy * unit }));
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
    if (zoom > 1) moveTo({ zoom: goal.current?.zoom ?? zoom, x: hit?.mark.x ?? point.x, y: hit?.mark.y ?? point.y });
    setHovered(null);
    onSelect(hit ? users[hit.region][hit.index] : null, hit?.region ?? null);
  };

  const number = (value: number): string => formatNumber(value, lang);
  const count = (list: typeof analysis.followers): number => (isComplete(list) ? list.items.length : Math.max(list.expectedCount ?? 0, list.items.length));
  const followerText = t.discFollowers(number(count(analysis.followers)));
  const followingText = t.discFollowing(number(count(analysis.following)));
  const isApart = 'marks' in plan;
  const labelUnit = unit * size.text;
  const labels = [...placeDiscLabel(plan.followers, 'followers', followerText, labelUnit).covers, ...placeDiscLabel(plan.following, 'following', followingText, labelUnit).covers];
  const selectedRegion = REGIONS.find((region) => selected && users[region].includes(selected)) ?? null;
  const zoomButton = 'border border-line-strong bg-canvas disabled:opacity-50';

  return (
    <div className="flex h-[min(31rem,86svh)] flex-col lying:flex-row lying:gap-6 wide:h-[min(42rem,100svh)] wide:pb-4">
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
          {located && <Crosshair mark={located.mark} unit={labelUnit} box={box} />}
          {!isComparing && <DiscLabel disc={plan.followers} side="followers" text={followerText} unit={labelUnit} />}
          {!isComparing && <DiscLabel disc={plan.following} side="following" text={followingText} unit={labelUnit} />}
          {located && <Pointer mark={located.mark} text={selected!.login} unit={labelUnit} box={box} labels={labels} />}
          {hovered && hovered.mark !== located?.mark && <Pointer mark={hovered.mark} text={users[hovered.region][hovered.index].login} unit={labelUnit} box={box} labels={labels} />}
        </svg>
        {maxZoom > 1 && (
          <div className="absolute right-0 bottom-0 flex gap-1">
            <IconButton aria-label={t.zoomIn} onClick={() => zoomBy(2)} disabled={zoom >= maxZoom} className={zoomButton}>
              <Plus className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </IconButton>
            <IconButton aria-label={t.zoomOut} onClick={() => zoomBy(0.5)} disabled={zoom <= 1} className={zoomButton}>
              <Minus className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </IconButton>
            <IconButton aria-label={t.zoomReset} onClick={() => moveTo({ zoom: 1, x: 0, y: 0 })} disabled={zoom <= 1} className={zoomButton}>
              <Maximize className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </IconButton>
          </div>
        )}
      </div>
      <p role="status" className="sr-only">
        {selected && [selected.login, relationText(selectedRegion, t)].filter(Boolean).join('. ')}
      </p>
      <div className="mt-3 flex min-h-20 items-center border-y border-line py-2 text-small lying:mt-0 lying:w-64 lying:shrink-0 lying:border-y-0">
        {selected ? (
          <Preview user={selected} region={selectedRegion} onClose={() => onSelect(null, null)} t={t} />
        ) : (
          <p className="max-w-prose text-pretty text-muted">{isApart ? t.figureApartHint : plan.perMark > 1 ? t.figureGroupedHint(number(plan.perMark)) : t.figureHint}</p>
        )}
      </div>
    </div>
  );
};

const Crosshair: React.FC<{ mark: Mark; unit: number; box: Box }> = ({ mark: { x, y }, unit, box }) => {
  const r = RING * unit;
  return <path d={`M${x} ${box.y}V${y - r}M${x} ${y + r}V${box.y + box.height}M${box.x} ${y}H${x - r}M${x + r} ${y}H${box.x + box.width}`} className="pointer-events-none stroke-ink" strokeWidth={unit} />;
};

const Pointer: React.FC<{ mark: Mark; text: string; unit: number; box: Box; labels: readonly Disc[] }> = ({ mark, text, unit, box, labels }) => {
  const { x, y, anchor } = placeName(mark, text, unit, box, labels);
  return (
    <g className="pointer-events-none" aria-hidden="true">
      <circle cx={mark.x} cy={mark.y} r={RING * unit} className="stroke-ink" strokeWidth={2 * unit} />
      <text x={x} y={y} textAnchor={anchor} fontSize={LABEL_SIZE * unit} strokeWidth={6 * unit} paintOrder="stroke" className="fill-ink stroke-canvas font-semibold">
        {text}
      </text>
    </g>
  );
};

const relationText = (region: Region | null, t: TranslationSchema): string | null => region && { fans: t.relationFansText, mutual: t.relationMutualText, following: t.relationFollowingShort }[region];

const Preview: React.FC<{ user: GithubSimpleUser; region: Region | null; onClose: () => void; t: TranslationSchema }> = ({ user, region, onClose, t }) => {
  const [copied, copy] = useCopy();
  const profileUrl = toSafeExternalUrl(user.html_url);
  const relation = relationText(region, t);
  return (
    <div className="flex w-full min-w-0 items-center gap-3 lying:flex-wrap">
      <img src={user.avatar_url} alt="" className="size-12 shrink-0 rounded-full bg-raised object-cover" />
      <p role="status" className="sr-only">
        {copied && t.copiedUsername(copied)}
      </p>
      <div className="min-w-0 flex-1 lying:basis-[calc(100%-4rem)]">
        <p className="truncate font-mono lying:wrap-anywhere lying:whitespace-normal" title={user.login}>
          {user.login}
        </p>
        {region && relation && (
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
