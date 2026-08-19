import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PythonRunner } from '../components/PythonRunner';
import { IconChevronLeft } from '../components/Icons';

const STARTER = `# Scratchpad. Nothing here is graded.
# Handy for checking what a bit of Python actually does.

from collections import Counter, defaultdict, deque
import heapq

nums = [3, 1, 4, 1, 5, 9, 2, 6]

print("sorted    ", sorted(nums))
print("counter   ", Counter(nums).most_common(2))
print("3 largest ", heapq.nlargest(3, nums))
`;

const KEY = 'ic:playground';

export function Playground() {
  const [code, setCode] = useState(() => localStorage.getItem(KEY) ?? STARTER);

  // Small enough to belong in localStorage rather than the IndexedDB store —
  // it is scratch work, not tracked progress.
  useEffect(() => {
    localStorage.setItem(KEY, code);
  }, [code]);

  return (
    <>
      <div className="page-head">
        <Link to="/" className="back" style={{ paddingTop: 0 }}>
          <IconChevronLeft /> DSA
        </Link>
        <h1>Scratchpad</h1>
        <div className="sub">
          Real Python 3. Works offline once the runtime has been downloaded once.
        </div>
      </div>

      <div className="page stack-lg">
        <PythonRunner value={code} onChange={setCode} initial={STARTER} minRows={16} />

        <div className="card">
          <div className="section-label" style={{ marginTop: 0 }}>
            Worth knowing
          </div>
          <div className="card-sub">
            The whole Python standard library is here — <code>collections</code>,{' '}
            <code>heapq</code>, <code>itertools</code>, <code>functools</code>,{' '}
            <code>math</code>, <code>re</code>. <code>input()</code> is not
            available, since there is no terminal attached; assign your test values
            to variables instead.
          </div>
        </div>
      </div>
    </>
  );
}
