import type { CoreTopic } from './types';

export const OS: CoreTopic = {
  id: 'os',
  name: 'Operating Systems',
  glyph: '⚙',
  oneLiner: 'Process vs thread, deadlock, scheduling, virtual memory.',
  estMinutes: 35,
  priority: 5,
  why: 'Standard warm-up territory. A handful of definitions carry almost all of it, and the concurrency half feeds straight into the Python GIL question.',
  sections: [
    {
      id: 'process-thread',
      title: 'Process vs thread',
      body: `The most likely OS question you'll get. Have the table memorised.

| | Process | Thread |
| --- | --- | --- |
| Memory | Own address space | Shares the process's memory |
| Creation cost | Heavy | Light |
| Communication | IPC (pipes, sockets, shared memory) | Shared variables — direct |
| Crash impact | Isolated; others survive | Can take down the whole process |
| Context switch | Expensive (swap page tables) | Cheap |

**One-line definition:** a process is a program in execution with its own memory space; a thread is a unit of execution *inside* a process, sharing that memory with its siblings.

**What each thread has of its own:** stack, registers, program counter.
**What threads share:** heap, code, open files, global variables.

That split is exactly why threads communicate easily *and* why they corrupt each other's data — the shared heap is both the feature and the bug.

### Context switch

Saving one execution context and restoring another so the CPU can run something else. Costs: register save/restore, and for processes, a page-table swap plus TLB flush — which is why process switches cost much more than thread switches.

### Concurrency vs parallelism

**Concurrency** — several tasks *in progress* at once, possibly interleaved on one core. Structure.
**Parallelism** — several tasks *executing* at the same instant, requiring multiple cores. Execution.

Single core: concurrency yes, parallelism no. This distinction is the setup for the Python GIL question, so have it ready.`,
    },
    {
      id: 'deadlock',
      title: 'Deadlock',
      body: `**Definition:** two or more processes each holding a resource and waiting for one the other holds, so none can proceed.

### The four Coffman conditions

All four must hold simultaneously. Break any one and deadlock is impossible — that's the whole framework, and the question is nearly always "name the four conditions".

1. **Mutual exclusion** — at least one resource is non-shareable.
2. **Hold and wait** — a process holds one resource while waiting for another.
3. **No preemption** — a resource can't be forcibly taken; it must be released voluntarily.
4. **Circular wait** — a cycle of processes, each waiting on the next.

Mnemonic: **M-H-N-C** — "Mutual Hold, No Circle."

### Handling it — four strategies

**Prevention** — structurally break a condition. The practical one is attacking *circular wait* by imposing a **global lock ordering**: every process acquires locks in the same fixed order, so no cycle can form. If you name one prevention technique, name this.

**Avoidance** — grant a request only if the system stays in a "safe state". **Banker's algorithm**. Needs advance knowledge of maximum resource needs, which is why it's rare in practice.

**Detection and recovery** — let it happen, run cycle detection on the resource-allocation graph, then kill or roll back a victim. What real databases do.

**Ostrich algorithm** — ignore it, reboot if it happens. What most general-purpose operating systems actually do, because deadlocks are rare and prevention is expensive. Worth mentioning by name; it shows you know the practical tradeoff.

### Starvation vs deadlock

**Deadlock** — nobody progresses, permanently.
**Starvation** — the system progresses, but one unlucky process never gets scheduled (e.g. a low-priority task under a priority scheduler). Fixed with **ageing**: gradually raise the priority of waiting processes.`,
    },
    {
      id: 'sync',
      title: 'Synchronisation',
      body: `**Race condition** — the result depends on the unpredictable timing of concurrent access to shared data.

The canonical example, and worth being able to explain: \`counter += 1\` is not atomic. It's *read, add, write*. Two threads can both read 5, both write 6, and one increment vanishes.

**Critical section** — the code region touching shared data that must not be entered by two threads at once.

### Mutex vs semaphore

| | Mutex | Semaphore |
| --- | --- | --- |
| Value | Binary — locked/unlocked | Integer counter |
| Purpose | Mutual exclusion | Control access to N resources |
| Ownership | Owned — only the locker unlocks | Not owned — anyone can signal |

**Binary semaphore vs mutex** is the trap follow-up: they look identical, but ownership is the difference. A mutex must be released by the thread that acquired it; a semaphore can be signalled by any thread. That makes semaphores suitable for *signalling* between threads, and mutexes suitable for *protecting* data.

**Spinlock** — a lock that busy-waits instead of sleeping. Worth it only when the wait is shorter than the cost of a context switch.

### Producer-consumer

The standard problem. A bounded buffer, producers adding, consumers removing. Needs a mutex for the buffer plus two counting semaphores — \`empty\` slots and \`full\` slots — so producers block when full and consumers block when empty.`,
    },
    {
      id: 'scheduling',
      title: 'CPU scheduling',
      body: `**Why:** keep the CPU busy while processes wait on I/O.

| Algorithm | How | Weakness |
| --- | --- | --- |
| **FCFS** | Arrival order | Convoy effect — one long job blocks everyone |
| **SJF** | Shortest job first | Optimal average wait, but burst time isn't knowable; starves long jobs |
| **Round Robin** | Fixed time quantum, cycle | Fair and responsive; quantum too small = switch overhead dominates |
| **Priority** | Highest priority first | Starvation — fix with ageing |
| **Multilevel feedback queue** | Multiple queues, jobs move between them | Complex; what real systems approximate |

**Preemptive vs non-preemptive:** preemptive can interrupt a running process (needed for responsiveness and real-time); non-preemptive runs each to completion or until it blocks.

**Metrics** you might be asked to compute:
- **Turnaround time** = completion − arrival
- **Waiting time** = turnaround − burst
- **Response time** = first-run − arrival

Round Robin optimises *response* time; SJF optimises *average waiting* time. Knowing which metric each targets is the real question.`,
    },
    {
      id: 'memory',
      title: 'Memory & virtual memory',
      body: `**Virtual memory** — every process gets its own contiguous-looking address space, larger than physical RAM, backed by disk. Buys isolation, simpler programming, and the ability to over-commit.

**Paging** — split memory into fixed-size **pages** (virtual) and **frames** (physical). A **page table** maps between them, and the **MMU** does the translation in hardware.

**TLB** — a small cache of recent page-table lookups. Without it, every memory access would need an extra one to read the page table.

**Page fault** — the page isn't in RAM. The OS traps, loads it from disk, and resumes. Normal in small numbers.

**Thrashing** — so little RAM per process that the system spends nearly all its time paging rather than executing. The give-away symptom is high disk activity with low CPU utilisation.

### Page replacement

- **FIFO** — oldest out. Suffers **Belady's anomaly**: more frames can mean *more* faults. That anomaly is a favourite exam question.
- **LRU** — least recently used. Good approximation of optimal, and the one to name.
- **Optimal (OPT)** — evict what's needed furthest in the future. Not implementable (requires the future); used as a benchmark.

### Fragmentation

- **Internal** — allocated block is bigger than requested; the slack inside is wasted. A paging problem.
- **External** — enough total free memory, but no single contiguous chunk. A segmentation problem, solved by compaction.

**Paging vs segmentation:** pages are fixed-size and invisible to the programmer; segments are variable-size and correspond to logical units (code, stack, heap).`,
    },
  ],
  rapidFire: [
    { q: 'Process vs thread, in one line?', a: 'A process is a program in execution with its own memory space; a thread is a unit of execution inside a process, sharing that memory.' },
    { q: 'What does a thread have of its own?', a: 'Stack, registers, program counter. It shares heap, code, globals and open files with sibling threads.' },
    { q: 'Why is a thread context switch cheaper than a process one?', a: 'No address-space change — no page-table swap and no TLB flush.' },
    { q: 'Name the four Coffman conditions for deadlock.', a: 'Mutual exclusion, hold and wait, no preemption, circular wait. All four must hold at once.' },
    { q: 'Most practical way to prevent deadlock?', a: 'Break circular wait with a global lock ordering — every process acquires locks in the same fixed order.' },
    { q: 'What is the Banker’s algorithm?', a: 'Deadlock avoidance — grant a resource request only if the system remains in a safe state. Requires knowing maximum needs in advance.' },
    { q: 'What is the ostrich algorithm?', a: 'Ignore deadlock and reboot if it happens — what most general-purpose OSes actually do, since prevention costs more than the rare deadlock.' },
    { q: 'Deadlock vs starvation?', a: 'Deadlock: nobody progresses, permanently. Starvation: the system progresses but one process never gets scheduled. Fix starvation with ageing.' },
    { q: 'What is a race condition?', a: 'When the result depends on the unpredictable timing of concurrent access to shared data — e.g. counter += 1 is read-add-write, not atomic.' },
    { q: 'Mutex vs semaphore?', a: 'Mutex: binary, owned — only the locking thread unlocks. Semaphore: integer counter, not owned — any thread can signal.' },
    { q: 'Binary semaphore vs mutex — the real difference?', a: 'Ownership. A mutex must be released by whoever acquired it; a semaphore can be signalled by any thread.' },
    { q: 'Concurrency vs parallelism?', a: 'Concurrency: multiple tasks in progress, possibly interleaved on one core (structure). Parallelism: multiple tasks executing at the same instant, needs multiple cores (execution).' },
    { q: 'What is thrashing?', a: 'The system spends nearly all its time paging rather than executing. Symptom: high disk activity, low CPU use.' },
    { q: 'What is a page fault?', a: 'The requested page is not in RAM, so the OS traps, loads it from disk, and resumes the instruction.' },
    { q: 'What is the TLB?', a: 'A hardware cache of recent virtual-to-physical page-table translations, avoiding an extra memory access per lookup.' },
    { q: 'What is Belady’s anomaly?', a: 'With FIFO page replacement, adding more frames can increase the number of page faults. LRU and OPT do not suffer it.' },
    { q: 'Internal vs external fragmentation?', a: 'Internal: wasted space inside an allocated block (paging). External: enough total free memory but no contiguous chunk (segmentation).' },
    { q: 'Which scheduler optimises response time vs average waiting time?', a: 'Round Robin optimises response time; SJF gives optimal average waiting time.' },
    { q: 'What is the convoy effect?', a: 'Under FCFS, one long-running process makes every shorter process behind it wait.' },
    { q: 'Preemptive vs non-preemptive scheduling?', a: 'Preemptive can interrupt a running process; non-preemptive runs it until completion or until it blocks.' },
  ],
};
