// Runs before first paint to avoid a theme flash. A separate file, because the CSP forbids inline scripts.
// Keep the key and fallback in sync with loadThemeChoice() in src/storage/preferences.ts.
try {
  const saved = localStorage.getItem('whodisgit_theme');
  const theme = saved === 'dark' || saved === 'light' ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="color-scheme"]').content = theme;
} catch {
  // Storage can be blocked. The app then starts in the light theme.
}
