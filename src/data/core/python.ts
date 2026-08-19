import type { CoreTopic } from './types';

export const PYTHON: CoreTopic = {
  id: 'python',
  name: 'Python Internals',
  glyph: '🐍',
  oneLiner: 'The GIL, threads vs processes, and the mutability traps.',
  estMinutes: 50,
  priority: 1,
  why: 'This is the "tricky question" bucket — cold facts, fast to learn, and the interviewer knows most candidates only half-understand the GIL. Every snippet here runs in the scratchpad.',
  sections: [
    {
      id: 'gil',
      title: 'The GIL',
      body: `**Global Interpreter Lock: a mutex in CPython that allows only one thread to execute Python bytecode at a time**, even on a multi-core machine.

That's the definition. Now the parts that get you marks.

### Why does it exist?

CPython manages memory with **reference counting**. Every object holds a count of how many things point at it, and when the count hits zero the object is freed. Updating that counter from multiple threads without protection would corrupt it — objects freed while still in use, or leaked forever.

The GIL is one coarse lock that makes reference counting safe. The alternative — a lock per object — would be correct but slower for single-threaded code, which is the overwhelmingly common case, and would create deadlock risk.

**So the GIL is a deliberate tradeoff: it makes single-threaded Python fast and the interpreter simple, at the cost of multi-core CPU parallelism.**

### The crucial nuance

The GIL is **released during I/O**. When a thread waits on a network call, a disk read, or \`time.sleep()\`, it hands the GIL over.

So:

- **CPU-bound work** — threads do *not* help. They take turns, and you pay context-switch overhead for nothing. Sometimes it's slower than single-threaded.
- **I/O-bound work** — threads help enormously, because the waiting threads aren't holding the GIL anyway.

That distinction is the actual interview question. "The GIL makes threading useless" is wrong and interviewers listen for it.

Also: NumPy, and most C extensions doing heavy numeric work, release the GIL around their compute. So CPU-bound NumPy code *does* parallelise across threads.

### Getting real parallelism

\`multiprocessing\` — separate processes, each with its own interpreter and its own GIL. True multi-core, at the cost of process startup and needing to pickle data between them.

### Is it going away?

Python 3.13 shipped an experimental **free-threaded build** (PEP 703) with no GIL, behind a build flag. It's opt-in and not yet the default. Mentioning this is a nice "I follow the ecosystem" signal — just don't overstate it as standard.`,
    },
    {
      id: 'concurrency',
      title: 'Threading vs multiprocessing vs asyncio',
      body: `The decision table. Learn which to reach for and, more importantly, *why*.

| | threading | multiprocessing | asyncio |
| --- | --- | --- | --- |
| Parallelism | No (GIL) | **Yes** — separate GILs | No — single thread |
| Best for | I/O-bound | **CPU-bound** | I/O-bound, very high concurrency |
| Memory | Shared | Separate; needs pickling | Shared |
| Overhead | Low | High (process spawn) | Very low |
| Risk | Race conditions | IPC complexity | One blocking call stalls everything |

### The rule

> **CPU-bound → multiprocessing. I/O-bound → threading or asyncio.**

Say it exactly like that; it's the answer they want.

### asyncio, briefly

Cooperative concurrency in a single thread. Tasks voluntarily yield at \`await\` points, and an event loop runs whichever is ready.

No GIL problem — there's only one thread — and no locking needed, because switches only happen at \`await\`, which you can see in the source.

The catch: **one blocking call freezes the entire loop.** A synchronous \`requests.get()\` inside an async function blocks every other task. Everything in the path must be async-aware.

Scales to tens of thousands of concurrent connections, where a thread each would exhaust memory.

\`\`\`python
import asyncio

async def fetch(n):
    await asyncio.sleep(1)      # yields control here
    return n * 2

async def main():
    # ~1 second total, not 3 — they overlap
    results = await asyncio.gather(fetch(1), fetch(2), fetch(3))
    print(results)

asyncio.run(main())
\`\`\`

### The interview framing

If asked "how would you speed up a script that downloads 1000 URLs?" — that's I/O-bound, so \`asyncio\` or a \`ThreadPoolExecutor\`. If asked about resizing 1000 images or a heavy computation, that's CPU-bound, so \`multiprocessing\` or a \`ProcessPoolExecutor\`.

Getting the classification right matters more than the syntax.`,
    },
    {
      id: 'mutability',
      title: 'Mutability traps',
      body: `The favourite "gotcha" material. Every snippet here runs in the scratchpad — **run them**, because seeing the output once is worth more than reading it three times.

### 1. Mutable default argument

The most-asked Python trap, by a distance.

\`\`\`python
def add_item(item, basket=[]):     # BUG
    basket.append(item)
    return basket

print(add_item("a"))    # ['a']
print(add_item("b"))    # ['a', 'b']  ← surprise
\`\`\`

**Why:** default arguments are evaluated **once, when the function is defined** — not on each call. Every call without an explicit \`basket\` shares the same list object.

**Fix:**

\`\`\`python
def add_item(item, basket=None):
    if basket is None:
        basket = []
    basket.append(item)
    return basket
\`\`\`

### 2. \`is\` vs \`==\`

\`==\` compares **values**. \`is\` compares **identity** — are these the same object in memory?

\`\`\`python
a = [1, 2, 3]
b = [1, 2, 3]
a == b      # True  — same contents
a is b      # False — different objects

x = 256; y = 256
x is y      # True  — small ints are cached
x = 257; y = 257
x is y      # False — outside the cache (in a REPL)
\`\`\`

CPython pre-allocates integers from −5 to 256, so \`is\` accidentally works for them. **This is an implementation detail, not a language guarantee** — saying that is the answer they want.

Rule: use \`is\` only for \`None\`, \`True\`, \`False\`. Everything else uses \`==\`.

### 3. Shallow vs deep copy

\`\`\`python
import copy

original = [[1, 2], [3, 4]]

shallow = copy.copy(original)      # or original[:] or list(original)
deep    = copy.deepcopy(original)

original[0][0] = 999
print(shallow[0][0])   # 999 ← inner lists are shared
print(deep[0][0])      # 1   ← fully independent
\`\`\`

A shallow copy duplicates the **outer** container but copies **references** to the inner objects. Deep copy recurses.

### 4. Multiplying a list of lists

\`\`\`python
grid = [[0] * 3] * 3       # BUG
grid[0][0] = 1
print(grid)                # [[1,0,0], [1,0,0], [1,0,0]]
\`\`\`

\`* 3\` repeats the **same list reference** three times. Fix with a comprehension:

\`\`\`python
grid = [[0] * 3 for _ in range(3)]
\`\`\`

This one bites in real DSA problems when you build a DP table, so it's worth genuinely internalising rather than just recognising.

### 5. Late binding in closures

\`\`\`python
funcs = [lambda: i for i in range(3)]
print([f() for f in funcs])       # [2, 2, 2]  — not [0, 1, 2]
\`\`\`

The lambda looks up \`i\` **when called**, by which point the loop has finished. Fix by binding at definition time with a default argument: \`lambda i=i: i\`.

### 6. Mutable objects as dict keys

Keys must be **hashable**. Lists aren't; tuples are (provided their contents are).

\`\`\`python
d = {[1, 2]: "x"}        # TypeError: unhashable type: 'list'
d = {(1, 2): "x"}        # fine
\`\`\`

You met this in Group Anagrams — \`sorted(word)\` returns a list, so it has to be joined or tupled.`,
    },
    {
      id: 'model',
      title: 'Memory, scope & data model',
      body: `### Reference counting and GC

CPython frees an object the moment its reference count hits zero. That's deterministic and immediate — unlike Java's tracing collector.

But reference counting can't handle **reference cycles**: \`a.ref = b; b.ref = a\` keeps both counts above zero even when nothing else points at them. So CPython adds a **generational garbage collector** purely to break cycles.

**Generational** means objects are grouped by age, and young objects are collected more often — based on the observation that most objects die young.

### Pass by value or reference?

Neither, and the right answer is **"pass by object reference"** (sometimes "pass by assignment").

The function receives a reference to the same object. What happens next depends on mutability:

\`\`\`python
def modify(lst, num):
    lst.append(4)      # mutates the caller's list — visible outside
    num += 1           # rebinds a local name — invisible outside

items, count = [1, 2, 3], 10
modify(items, count)
print(items, count)    # [1, 2, 3, 4] 10
\`\`\`

Mutating the object is visible; rebinding the name is not.

### LEGB scope resolution

Names are looked up in order: **Local → Enclosing → Global → Built-in.**

\`global\` rebinds a module-level name; \`nonlocal\` rebinds one in an enclosing function.

### list vs tuple

| | list | tuple |
| --- | --- | --- |
| Mutable | Yes | No |
| Hashable | No | Yes (if contents are) |
| Memory | More | Less |
| Use | Homogeneous, changing collection | Fixed record; dict key |

### How dicts work

A hash table. \`hash(key)\` gives a bucket; collisions are resolved by open addressing. O(1) average lookup, O(n) worst case.

**Since Python 3.7, dicts preserve insertion order** — that's a language guarantee, not just an implementation detail (it was an implementation detail in 3.6).

### Decorators and generators

A **decorator** is a function that takes a function and returns a replacement — the Decorator pattern with syntax support.

\`\`\`python
from functools import wraps

def timed(fn):
    @wraps(fn)                    # preserves __name__ and docstring
    def wrapper(*args, **kwargs):
        start = time.perf_counter()
        result = fn(*args, **kwargs)
        print(f"{fn.__name__} took {time.perf_counter() - start:.4f}s")
        return result
    return wrapper
\`\`\`

\`@wraps\` matters — without it the wrapped function reports the wrapper's name, which breaks debugging and introspection.

A **generator** uses \`yield\` to produce values lazily, holding one at a time instead of building a whole list. That's O(1) memory instead of O(n) — the reason \`range\` doesn't materialise a list.

\`\`\`python
def squares(n):
    for i in range(n):
        yield i * i          # suspends here, resumes on next()
\`\`\``,
    },
  ],
  rapidFire: [
    { q: 'What is the GIL?', a: 'A mutex in CPython allowing only one thread to execute Python bytecode at a time, even on multiple cores.' },
    { q: 'Why does the GIL exist?', a: 'CPython uses reference counting for memory management. The GIL makes refcount updates thread-safe with one coarse lock, rather than a slower per-object lock.' },
    { q: 'Does the GIL make threading useless?', a: 'No. It is released during I/O, so threads help a lot for I/O-bound work. It only blocks CPU-bound parallelism.' },
    { q: 'CPU-bound vs I/O-bound — what do you reach for?', a: 'CPU-bound → multiprocessing. I/O-bound → threading or asyncio.' },
    { q: 'How does multiprocessing escape the GIL?', a: 'Each process has its own interpreter and its own GIL, giving true multi-core parallelism — at the cost of spawn overhead and pickling data between processes.' },
    { q: 'What is asyncio’s main risk?', a: 'One blocking call freezes the entire event loop, since everything runs on a single thread.' },
    { q: 'Why does a mutable default argument misbehave?', a: 'Defaults are evaluated once at function definition, so every call without an explicit value shares the same object. Use None as the default and create inside.' },
    { q: 'is vs ==?', a: '== compares values; is compares identity (same object). Use is only for None, True, False.' },
    { q: 'Why does 256 is 256 give True but 257 is 257 give False?', a: 'CPython caches small integers from −5 to 256. It is an implementation detail, not a language guarantee.' },
    { q: 'Shallow vs deep copy?', a: 'Shallow duplicates the outer container but shares references to inner objects. Deep copy recurses and produces fully independent objects.' },
    { q: 'What is wrong with [[0] * 3] * 3?', a: 'It repeats the same inner list reference three times, so writing to one row writes to all. Use [[0] * 3 for _ in range(3)].' },
    { q: 'Is Python pass by value or pass by reference?', a: 'Neither — pass by object reference. Mutating the object is visible to the caller; rebinding the name is not.' },
    { q: 'Why does Python need a garbage collector on top of refcounting?', a: 'Reference counting cannot free reference cycles, so a generational GC exists purely to detect and break them.' },
    { q: 'What does LEGB stand for?', a: 'Local, Enclosing, Global, Built-in — the order Python resolves names in.' },
    { q: 'list vs tuple?', a: 'Lists are mutable and unhashable; tuples are immutable and hashable, so tuples can be dict keys and use slightly less memory.' },
    { q: 'Do dicts preserve insertion order?', a: 'Yes, guaranteed since Python 3.7 (an implementation detail in 3.6).' },
    { q: 'What is a generator and why use one?', a: 'A function using yield that produces values lazily — O(1) memory instead of building the whole sequence.' },
    { q: 'What does functools.wraps do?', a: 'Copies the wrapped function’s __name__, docstring and metadata onto the wrapper, so introspection and debugging still work.' },
    { q: 'Why does [lambda: i for i in range(3)] give [2, 2, 2]?', a: 'Late binding — the lambda looks up i when called, after the loop finished. Fix with lambda i=i: i.' },
    { q: 'Why can’t a list be a dict key?', a: 'Dict keys must be hashable, and mutable objects are not — their hash could change while stored.' },
  ],
};
