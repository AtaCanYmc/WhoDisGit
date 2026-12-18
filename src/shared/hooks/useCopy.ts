import { useCallback, useEffect, useRef, useState } from 'react';

/** Copies text and exposes what was last copied, for two seconds. */
export function useCopy(): [copied: string | null, copy: (text: string, id?: string) => void] {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = useCallback((text: string, id = text) => {
    navigator.clipboard.writeText(text).then(
      () => {
        setCopied(id);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(null), 2000);
      },
      () => setCopied(null),
    );
  }, []);
  return [copied, copy];
}
