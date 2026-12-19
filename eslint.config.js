import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import tseslint from 'typescript-eslint';

const reactImports = [{ group: ['react', 'react-dom', 'react-dom/*'], message: 'Keep this layer independent of React.' }];
const uiImports = [{ group: ['**/features/*', '**/app/*', '**/shared/components/*', '**/shared/hooks/*'], message: 'Lower layers must not import UI code.' }];

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'playwright-report', 'test-results', 'brag-output/work/'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-explicit-any': 'error',
      'no-console': 'error',
    },
  },
  {
    // UI code goes through services/github and storage, never the browser primitives directly.
    files: ['src/app/**', 'src/features/**', 'src/shared/components/**'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: { 'no-restricted-globals': ['error', 'fetch', 'localStorage', 'sessionStorage'] },
  },
  {
    files: ['src/domain/**', 'src/services/**', 'src/storage/**', 'src/shared/security/**', 'src/shared/export/**'],
    rules: { 'no-restricted-imports': ['error', { patterns: [...reactImports, ...uiImports] }] },
  },
  { files: ['public/**'], languageOptions: { globals: globals.browser } },
  { files: ['*.{js,ts}', 'e2e/**', 'e2e-visual/**', 'scripts/**'], languageOptions: { globals: globals.node } },
  // Capture scripts run in Node.js and pass functions to the page.
  { files: ['docs/design/tools/**'], languageOptions: { globals: { ...globals.node, ...globals.browser } } },
);
