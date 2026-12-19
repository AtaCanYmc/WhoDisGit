// @vitest-environment jsdom

import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { layoutConjunction } from '../../domain/conjunction';
import { ConjunctionFigure } from './ConjunctionFigure';

const outlines = (counts: { fans: number; mutual: number; following: number }) => {
  const { container } = render(<ConjunctionFigure plan={layoutConjunction(counts)!} label="figure" />);
  return ['stroke-rel-in', 'stroke-rel-out'].map((color) => container.querySelector(`circle.${color}`)!);
};

describe('ConjunctionFigure', () => {
  it('shows both outlines when both lists have the same accounts', () => {
    const [followers, following] = outlines({ fans: 0, mutual: 90, following: 0 });
    expect(followers.getAttribute('r')).toBe(following.getAttribute('r')); // Equal areas stay equal.
    expect(followers).toHaveAttribute('stroke-dasharray', '14 14');
    expect(following).toHaveAttribute('stroke-dasharray', '14 14');
    expect(followers.getAttribute('stroke-dashoffset')).not.toBe(following.getAttribute('stroke-dashoffset'));
  });

  it('draws whole outlines for different lists', () => {
    for (const outline of outlines({ fans: 10, mutual: 90, following: 5 })) expect(outline).not.toHaveAttribute('stroke-dasharray');
  });
});
