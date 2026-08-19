/**
 * Wraps a solution plus its test suite into one runnable program.
 *
 * Tests are written as plain `check(actual, expected, label)` calls. Failures
 * print a readable diff instead of a bare AssertionError, because the point is
 * to learn what went wrong, not to prove something did.
 */

const SENTINEL = '__IC_RESULT__';

const PRELUDE = `import sys as _sys

_ic_passed = 0
_ic_failed = 0

def check(actual, expected, label=""):
    """Compare a result against the expected value and report readably."""
    global _ic_passed, _ic_failed
    if actual == expected:
        _ic_passed += 1
        print("  PASS  " + (label or repr(expected)))
    else:
        _ic_failed += 1
        print("  FAIL  " + (label or ""))
        print("        expected: " + repr(expected))
        print("        got:      " + repr(actual))
`;

const EPILOGUE = `
print("")
if _ic_failed == 0:
    print("All " + str(_ic_passed) + " checks passed.")
else:
    print(str(_ic_failed) + " of " + str(_ic_passed + _ic_failed) + " checks failed.")
print("${SENTINEL}" + str(_ic_passed) + ":" + str(_ic_failed))
`;

export interface TestOutcome {
  passed: number;
  failed: number;
  /** Output with the machine-readable sentinel line removed. */
  display: string;
}

export function buildTestProgram(userCode: string, tests: string): string {
  return [
    PRELUDE,
    '# --- your solution ---',
    userCode,
    '',
    '# --- tests ---',
    'print("Running checks...")',
    'print("")',
    tests,
    EPILOGUE,
  ].join('\n');
}

/** Pulls the counts back out of the program's stdout. */
export function parseTestOutput(output: string): TestOutcome {
  const match = output.match(new RegExp(`${SENTINEL}(\\d+):(\\d+)`));
  const display = output
    .split('\n')
    .filter((l) => !l.includes(SENTINEL))
    .join('\n')
    .trimEnd();

  if (!match) return { passed: 0, failed: 0, display };
  return { passed: Number(match[1]), failed: Number(match[2]), display };
}

/** Just runs the code as-is, for the scratch playground. */
export function buildScratchProgram(userCode: string): string {
  return userCode;
}
