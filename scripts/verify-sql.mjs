/**
 * Runs every example query from the DBMS playground through real CPython
 * sqlite3 — the same stdlib module Pyodide ships — and checks each produces
 * rows without an error.
 *
 * Run: npm run verify:sql   (needs `python` on PATH)
 */
import { build } from 'esbuild';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(tmpdir(), 'ic-verify-sql');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

const outfile = join(tmp, 'sql.mjs');
await build({
  entryPoints: [join(root, 'src/lib/python/sql.ts')],
  bundle: true,
  format: 'esm',
  platform: 'node',
  outfile,
  logLevel: 'error',
});

const { SQL_EXAMPLES, buildSqlProgram } = await import(pathToFileURL(outfile).href);

let failures = 0;

for (const ex of SQL_EXAMPLES) {
  const file = join(tmp, `${ex.label.replace(/[^\w]+/g, '-')}.py`);
  writeFileSync(file, buildSqlProgram(ex.sql), 'utf8');

  let stdout = '';
  let crashed = null;
  try {
    stdout = execFileSync('python', [file], { encoding: 'utf8', timeout: 30000 });
  } catch (e) {
    stdout = String(e.stdout ?? '');
    crashed = String(e.stderr ?? '').trim().split('\n').slice(-4).join('\n');
  }

  const sqlError = /SQL error:/.test(stdout);
  const rowMatch = stdout.match(/(\d+) row\(s\)\./);
  const rows = rowMatch ? Number(rowMatch[1]) : -1;

  if (crashed) {
    failures++;
    console.log(`\n[CRASH] ${ex.label}\n${crashed}\n`);
  } else if (sqlError) {
    failures++;
    console.log(`\n[SQL]   ${ex.label}\n${stdout.trim()}\n`);
  } else if (rows <= 0) {
    // Every example is written to return something. Zero rows means the query
    // silently stopped demonstrating its point.
    failures++;
    console.log(`\n[EMPTY] ${ex.label} returned ${rows} rows\n${stdout.trim()}\n`);
  } else {
    console.log(`  ok    ${ex.label.padEnd(34)} ${String(rows).padStart(2)} rows`);
  }
}

console.log(`\n${SQL_EXAMPLES.length - failures}/${SQL_EXAMPLES.length} queries green.`);
process.exit(failures ? 1 : 0);
