import type React from 'react';
import { Dashboard, type StartupNotice } from './Dashboard';

export const App: React.FC<{ startupNotices?: StartupNotice[] }> = ({ startupNotices }) => (
  <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 motion-reduce:transition-none selection:bg-cyan-500 selection:text-slate-950">
    <Dashboard startupNotices={startupNotices} />
  </div>
);
