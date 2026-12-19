import React, { useEffect, useRef, useState } from 'react';

const ROW_REM = 3.5;
const MIN_COLUMN_REM = 20;
/** Rows kept ready above and below the visible ones. */
const SPARE_ROWS = 12;

interface VirtualListProps<T> {
  label: string;
  items: readonly T[];
  getKey: (item: T) => React.Key;
  renderItem: (item: T) => React.ReactNode;
}

/**
 * Keeps only the visible rows and some around them in the document.
 * The list scrolls with the page on small screens. On wide ones it has its own scroll area, so that the page stays short.
 * Each item reports its position, so screen readers still know the size of the whole list.
 */
export function VirtualList<T>({ label, items, getKey, renderItem }: VirtualListProps<T>): React.ReactElement {
  const areaRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const [layout, setLayout] = useState({ columns: 1, rowHeight: ROW_REM * 16, first: 0, last: 2 * SPARE_ROWS });
  // The focused item and its neighbors always stay. Otherwise the Tab key could outrun scrolling and leave the list.
  // Not cleared on blur: that would remove the next item in the moment before it receives focus.
  const [focused, setFocused] = useState<number | null>(null);

  useEffect(() => {
    const measure = (): void => {
      const list = listRef.current;
      const area = areaRef.current?.getBoundingClientRect();
      if (!list || !area) return;
      const { top, width } = list.getBoundingClientRect();
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
      const rowHeight = ROW_REM * rem;
      const visibleTop = Math.max(0, area.top) - top;
      const visibleBottom = Math.min(window.innerHeight, area.bottom) - top;
      const next = {
        columns: Math.min(3, Math.max(1, Math.floor(width / (MIN_COLUMN_REM * rem)))),
        rowHeight,
        // Steps of four rows, so that not every scroll event renders.
        first: Math.max(0, Math.floor(visibleTop / rowHeight / 4) * 4 - SPARE_ROWS),
        // Never below the first rows, so that the Tab key can enter a list that starts far down the page.
        last: Math.max(0, Math.ceil(visibleBottom / rowHeight / 4) * 4) + SPARE_ROWS,
      };
      setLayout((previous) => (Object.entries(next).every(([key, value]) => previous[key as keyof typeof next] === value) ? previous : next));
    };
    measure();
    const area = areaRef.current;
    area?.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      area?.removeEventListener('scroll', measure);
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
    };
  }, [items.length]);

  // A new search or order starts at the top.
  useEffect(() => {
    if (areaRef.current) areaRef.current.scrollTop = 0;
  }, [items]);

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
    // Nine and a half rows: the cut row shows that there is more.
    <div ref={areaRef} className="-mb-px border-t border-line wide:max-h-[min(33.25rem,75svh)] wide:overflow-y-auto">
      <ul ref={listRef} aria-label={label} className="relative" style={{ height: Math.ceil(items.length / columns) * rowHeight }}>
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
    </div>
  );
}
