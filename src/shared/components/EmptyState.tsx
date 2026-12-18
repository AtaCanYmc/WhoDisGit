import type React from 'react';

export const EmptyState: React.FC<{ title: string; message: string; children?: React.ReactNode }> = ({ title, message, children }) => (
  <div className="max-w-prose space-y-2 py-10">
    <h3 className="text-body font-semibold">{title}</h3>
    <p className="text-small text-muted">{message}</p>
    {children}
  </div>
);
