/**
 * Runs every problem's reference solution against its own test suite in real
 * CPython. Run: npm run verify   (needs `python` on PATH)
 *
 * This guards the worst failure mode in the app: a wrong test telling you your
 * correct solution is broken. Run it after editing anything in src/data.
 */
import { build } from 'esbuild';
import { writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const tmp = join(tmpdir(), 'ic-verify');
rmSync(tmp, { recursive: true, force: true });
mkdirSync(tmp, { recursive: true });

async function bundle(entry, name) {
  const outfile = join(tmp, name);
  await build({
    entryPoints: [join(root, entry)],
    bundle: true,
    format: 'esm',
    platform: 'node',
    outfile,
    logLevel: 'error',
  });
  return import(pathToFileURL(outfile).href);
}

const { PROBLEMS } = await bundle('src/data/problems.ts', 'problems.mjs');
const { buildTestProgram, parseTestOutput } = await bundle(
  'src/lib/python/harness.ts',
  'harness.mjs',
);

let failures = 0;

for (const p of PROBLEMS) {
  const file = join(tmp, `${p.id}.py`);
  writeFileSync(file, buildTestProgram(p.solution, p.tests), 'utf8');

  let stdout = '';
  let crashed = null;
  try {
    stdout = execFileSync('python', [file], { encoding: 'utf8', timeout: 30000 });
  } catch (e) {
    stdout = String(e.stdout ?? '');
    crashed = String(e.stderr ?? '').trim().split('\n').slice(-5).join('\n');
  }

  const { passed, failed, display } = parseTestOutput(stdout);

  if (crashed) {
    failures++;
    console.log(`\n[CRASH] ${p.id}\n${crashed}\n`);
  } else if (failed > 0 || passed === 0) {
    failures++;
    console.log(`\n[FAIL]  ${p.id}  (${passed} passed, ${failed} failed)`);
    console.log(
      display
        .split('\n')
        .filter((l) => /FAIL|expected:|got:/.test(l))
        .join('\n'),
    );
  } else {
    console.log(`  ok    ${p.id.padEnd(28)} ${String(passed).padStart(2)} checks`);
  }
}

console.log(`\n${PROBLEMS.length - failures}/${PROBLEMS.length} problems green.`);
process.exit(failures ? 1 : 0);
