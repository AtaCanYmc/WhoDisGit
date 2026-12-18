import React, { useState } from 'react';
import { nearestMark, type ConjunctionPlan, type Region } from '../../domain/conjunction';
import { ConjunctionFigure, figureViewBox } from '../../shared/components/ConjunctionFigure';

interface HeroFigureProps {
  plan: ConjunctionPlan;
  label: string;
  /** Text for the account under the pointer. */
  describe: (region: Region, index: number) => string;
  className: string;
}

/** The label under the pointer is an extra. Everything it says is also in the workspace lists. */
export const HeroFigure: React.FC<HeroFigureProps> = ({ plan, label, describe, className }) => {
  const [hovered, setHovered] = useState<{ text: string; left: string; top: string } | null>(null);
  const [minX, minY, width, height] = figureViewBox(plan);

  const onPointerMove = (event: React.PointerEvent<SVGSVGElement>): void => {
    const box = event.currentTarget.getBoundingClientRect();
    const scale = width / box.width;
    const hit = nearestMark(plan, (event.clientX - box.left) * scale + minX, (event.clientY - box.top) * scale + minY, 20 * scale);
    setHovered(
      hit && {
        text: describe(hit.region, hit.index),
        left: `${((hit.mark.x - minX) / width) * 100}%`,
        top: `${((hit.mark.y - minY) / height) * 100}%`,
      },
    );
  };

  return (
    <div className={className}>
      <ConjunctionFigure plan={plan} label={label} className="block w-full" onPointerMove={onPointerMove} onPointerLeave={() => setHovered(null)} />
      {hovered && (
        <p
          aria-hidden="true"
          className="pointer-events-none absolute -translate-x-1/2 translate-y-4 rounded-xs border border-line-strong bg-surface px-2.5 py-1 text-note whitespace-nowrap"
          style={{ left: hovered.left, top: hovered.top }}
        >
          {hovered.text}
        </p>
      )}
    </div>
  );
};
