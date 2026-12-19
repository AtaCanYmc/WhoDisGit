import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import type { StartupNotice } from './app/Dashboard';
import { scrubCredentialUrl } from './app/urlState';
import { loadTexts } from './i18n/translations';
import { loadLanguage, purgeLegacyToken } from './storage/preferences';
import './index.css';

// Both run before the first render, so no component ever sees a leaked token.
const startupNotices: StartupNotice[] = [];
if (scrubCredentialUrl()) startupNotices.push('credential_link');
if (purgeLegacyToken()) startupNotices.push('legacy_token');

const render = (): void =>
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <App startupNotices={startupNotices} />
    </React.StrictMode>,
  );

// Waits for the texts, so that the page never shows one language and then another. Without them it is in the default language.
loadTexts(loadLanguage()).then(render, render);
