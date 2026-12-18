import React, { useEffect, useRef, useState } from 'react';

const ROW_REM = 3.5;
const MIN_COLUMN_REM = 20;
/** Rows kept ready above and below the screen. */
const SPARE_ROWS = 12;

interface VirtualListProps<T> {
  label: string;
  items: readonly T[];
  getKey: (item: T) => React.Key;
  renderItem: (item: T) => React.ReactNode;
}

/**
 * A list that scrolls with the page and keeps only the rows near the screen in the document.
 * Each item reports its position, so screen readers still know the size of the whole list.
 */
export function VirtualList<T>({ label, items, getKey, renderItem }: VirtualListProps<T>): React.ReactElement {
  const listRef = useRef<HTMLUListElement>(null);
  const [layout, setLayout] = useState({ columns: 1, rowHeight: ROW_REM * 16, first: 0, last: 2 * SPARE_ROWS });
  // The focused item and its neighbors always stay. Otherwise the Tab key could outrun scrolling and leave the list.
  // Not cleared on blur: that would remove the next item in the moment before it receives focus.
  const [focused, setFocused] = useState<number | null>(null);

  useEffect(() => {
    const measure = (): void => {
      const list = listRef.current;
      if (!list) return;
      const { top, width } = list.getBoundingClientRect();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const rowHeight = ROW_REM * rem;
      const next = {
        columns: Math.min(3, Math.max(1, Math.floor(width / (MIN_COLUMN_REM * rem)))),
        rowHeight,
        // Steps of four rows, so that not every scroll event renders.
        first: Math.max(0, Math.floor(-top / rowHeight / 4) * 4 - SPARE_ROWS),
        // Never below the first rows, so that the Tab key can enter a list that starts far down the page.
        last: Math.max(0, Math.ceil((window.innerHeight - top) / rowHeight / 4) * 4) + SPARE_ROWS,
      };
      setLayout((previous) => (Object.entries(next).every(([key, value]) => previous[key as keyof typeof next] === value) ? previous : next));
    };
    measure();
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [items.length]);

  const { columns, rowHeight, first, last } = layout;
  const indexes = new Set<number>();
  const addRange = (from: number, to: number): void => {
    for (let index = Math.max(0, from); index < Math.min(items.length, to); index++) indexes.add(index);
  };
  addRange(first * columns, last * columns);
  // Nor past the last ones, for moving back into the list from below.
  addRange(items.length - SPARE_ROWS, items.length);
  if (focused !== null) addRange(focused - 3, focused + 4);

  return (
    <ul ref={listRef} aria-label={label} className="relative border-t border-line" style={{ height: Math.ceil(items.length / columns) * rowHeight }}>
      {[...indexes]
        .sort((a, b) => a - b)
        .map((index) => (
          <li
            key={getKey(items[index])}
            aria-setsize={items.length}
            aria-posinset={index + 1}
            onFocus={() => setFocused(index)}
            className="absolute flex items-center border-b border-line"
            style={{ top: Math.floor(index / columns) * rowHeight, left: `${((index % columns) / columns) * 100}%`, width: `${100 / columns}%`, height: rowHeight }}
          >
            {renderItem(items[index])}
          </li>
        ))}
    </ul>
  );
}
