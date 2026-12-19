import React, { useLayoutEffect, useRef } from 'react';

/** Open while mounted. */
export const Dialog: React.FC<{ labelledBy: string; onClose: () => void; isWide?: boolean; children: React.ReactNode }> = ({ labelledBy, onClose, isWide, children }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  // showModal() provides the focus trap, Escape handling and focus restoration.
  // A layout effect, because close() restores focus only while the dialog is still attached.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className={`m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] ${isWide ? 'max-w-5xl' : 'max-w-lg'} overflow-y-auto overscroll-contain rounded-xs border border-line-strong bg-surface text-ink backdrop:bg-canvas/80`}
    >
      <div className="space-y-8 p-5 sm:p-8">{children}</div>
    </dialog>
  );
};
