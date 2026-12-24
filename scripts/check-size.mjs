// Fails when the production build is larger than agreed. Run after `npm run build`.
import { readdirSync, readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const DIR = 'dist/assets';
/** Limits in KB, gzipped. Reasons: docs/design/PERFORMANCE_BUDGET.md. */
const LIMITS = [
  { name: 'JavaScript, first view', pattern: /^index-.*\.js$/, limit: 94 },
  { name: 'JavaScript, four other languages', pattern: /^(en|es|de|fr)-.*\.js$/, limit: 20 },
  { name: 'JavaScript, texts of results, five languages', pattern: /^workspace-(tr|en|es|de|fr)-.*\.js$/, limit: 30 },
  { name: 'JavaScript, results', pattern: /^ResultView-.*\.js$/, limit: 15 },
  { name: 'JavaScript, shared by results and comparison', pattern: /^useWorkspaceTexts-.*\.js$/, limit: 3 },
  { name: 'JavaScript, comparison', pattern: /^ComparisonPage-.*\.js$/, limit: 6 },
  { name: 'JavaScript, repository details', pattern: /^RepositoryDetailsDialog-.*\.js$/, limit: 5 },
  { name: 'JavaScript, history view', pattern: /^ObservationHistory-.*\.js$/, limit: 9 },
  { name: 'JavaScript, history storage', pattern: /^historyOperations-.*\.js$/, limit: 10 },
  { name: 'JavaScript, identity card', pattern: /^CardDialog-.*\.js$/, limit: 12 },
  { name: 'Fonts inside of saved cards', pattern: /^cardFonts-.*\.js$/, limit: 90 },
  { name: 'CSS', pattern: /\.css$/, limit: 12 },
  { name: 'Fonts', pattern: /\.woff2$/, limit: 95 },
];

const files = readdirSync(DIR);
const unknown = files.filter((file) => !LIMITS.some(({ pattern }) => pattern.test(file)));
let failed = unknown.length > 0;
for (const { name, pattern, limit } of LIMITS) {
  const matches = files.filter((file) => pattern.test(file));
  const size = matches.reduce((sum, file) => sum + gzipSync(readFileSync(`${DIR}/${file}`)).length, 0) / 1000;
  const isOk = matches.length > 0 && size <= limit;
  failed ||= !isOk;
  console.log(`${isOk ? 'ok  ' : 'FAIL'} ${name}: ${size.toFixed(1)} of ${limit} KB`);
}
if (unknown.length > 0) console.log(`FAIL no limit for: ${unknown.join(', ')}`);
process.exit(failed ? 1 : 0);
