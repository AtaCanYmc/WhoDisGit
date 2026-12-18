import type React from 'react';
import { Dashboard, type StartupNotice } from './Dashboard';

export const App: React.FC<{ startupNotices?: StartupNotice[] }> = ({ startupNotices }) => <Dashboard startupNotices={startupNotices} />;
