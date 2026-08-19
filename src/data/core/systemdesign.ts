import type { CoreTopic } from './types';

export const SYSTEM_DESIGN: CoreTopic = {
  id: 'system-design',
  name: 'System Design Basics',
  glyph: '🏗',
  oneLiner: 'Enough vocabulary and structure to not freeze.',
  estMinutes: 45,
  priority: 2,
  why: "You won't be asked to design Twitter at trainee level. You will be asked 'how would you scale this?' — and the goal is a framework and the right words, not a finished architecture.",
  sections: [
    {
      id: 'framework',
      title: 'A framework so you never freeze',
      body: `The failure mode in a design question isn't a wrong answer — it's silence, or jumping straight to naming technologies. Have a script.

### 1. Clarify (2 min) — always start here

Never start designing. Ask:

- Who uses it, and roughly how many?
- What are the core features? What's explicitly out of scope?
- Read-heavy or write-heavy?
- How fresh must data be — is eventual consistency acceptable?

**Asking these is scored.** It shows you don't build before you understand the problem, which is the single trait they're screening for.

### 2. Estimate (2 min)

Rough numbers, stated as rough.

> "Say 1 million users, 10% daily active, 10 requests each — that's a million requests a day, roughly 12 per second average, maybe 5x that at peak. That's small; a single well-provisioned server handles it. The interesting problem is storage growth, not request rate."

Being able to say "this is actually small" is a *strong* signal. Most candidates over-engineer.

### 3. High-level design (5 min)

Draw the boxes. Client → load balancer → application servers → cache → database. Add a queue if there's async work, and object storage if there are files.

### 4. Go deep on one thing (5 min)

Pick the interesting part — usually the data model or the bottleneck — and let them steer.

### 5. Bottlenecks and tradeoffs (3 min)

Name what breaks first and what you'd do about it. **Every answer should end in a tradeoff, not a triumph.** "This gives us X at the cost of Y" is the sentence they're listening for.`,
    },
    {
      id: 'scaling',
      title: 'Scaling, load balancing, caching',
      body: `\`\`\`mermaid
flowchart TD
    C[Clients] --> LB[Load Balancer]
    LB --> A1[App Server 1]
    LB --> A2[App Server 2]
    LB --> A3[App Server 3]
    A1 --> CA[(Cache)]
    A2 --> CA
    A3 --> CA
    CA -.miss.-> DB[(Primary DB)]
    DB --> R1[(Read Replica)]
    A1 --> Q[Queue]
    Q --> W[Workers]
\`\`\`

### Vertical vs horizontal scaling

**Vertical** — a bigger machine. Simple, no code changes, but there's a ceiling and it's a single point of failure.

**Horizontal** — more machines. Effectively unlimited and fault-tolerant, but requires your app to be **stateless** so any server can handle any request.

*Stateless* is the key word: no user session stored in a server's memory, because the next request may land elsewhere. Push session state into a shared cache or a signed token.

### Load balancing

Distributes traffic and removes dead servers via health checks.

- **Round robin** — in turn. Simple default.
- **Least connections** — to the least busy. Better for uneven request costs.
- **Consistent hashing** — same key to the same server. Essential for distributed caches, because it minimises how much is remapped when a node joins or leaves.

**L4 vs L7:** Layer 4 balances on IP/port and is fast; Layer 7 reads the HTTP request and can route by path or host, at more cost.

### Caching

The single highest-leverage optimisation, and the one they'll expect you to name.

**Where:** browser → CDN → application (Redis/Memcached) → database query cache.

**Strategies:**
- **Cache-aside** (most common) — app checks cache, on a miss reads the DB and populates it.
- **Write-through** — write to cache and DB together. Consistent, slower writes.
- **Write-back** — write to cache, flush later. Fast, risks loss on crash.

**Eviction:** LRU is the default answer. Also LFU, and TTL-based expiry.

**The two hard parts** — worth naming, because they show depth:
- **Invalidation** — keeping the cache honest when the source changes. ("There are only two hard things in computer science..." is a fine line to use here.)
- **Stampede** — a hot key expires and a thousand requests hit the database simultaneously. Mitigate with staggered TTLs or a lock so only one request repopulates.

### Database scaling, in order

1. **Indexes** — cheapest and usually enough. Always first.
2. **Read replicas** — copies serving reads. Great for read-heavy loads; introduces **replication lag**, so a user may not immediately see their own write.
3. **Sharding** — split data across databases by a key. Real horizontal scale, but cross-shard queries and joins become painful and rebalancing is hard. **Last resort.**

Saying "I'd add an index and a read replica before I'd shard" is a much better answer than reaching for sharding immediately.

### Queues

Decouple slow work from the request. Signup returns instantly; the welcome email goes on a queue. Also smooths traffic spikes — the queue absorbs the burst instead of the database.`,
    },
    {
      id: 'concepts',
      title: 'Vocabulary worth having',
      body: `### CAP theorem

In a distributed system you can have at most two of **Consistency**, **Availability**, **Partition tolerance**.

The nuance that matters: network partitions *will* happen, so **P is not optional**. The real choice is **CP or AP** — during a partition, do you refuse requests to stay correct, or serve possibly-stale data to stay up?

- **CP** — a bank balance. Refuse rather than be wrong.
- **AP** — a social feed. Slightly stale is fine; being down is not.

### Consistency models

- **Strong** — a read always returns the latest write.
- **Eventual** — reads may be stale, but converge if writes stop. What read replicas and most caches give you.

### SQL vs NoSQL

| | SQL | NoSQL |
| --- | --- | --- |
| Schema | Fixed | Flexible |
| Scaling | Vertical, harder to shard | Horizontal by design |
| Transactions | Strong ACID | Often limited |
| Best for | Relationships, correctness | Scale, evolving/unstructured data |

Don't say "NoSQL is more scalable" flatly. Say **"I'd default to Postgres unless I had a specific reason not to"** — that's the answer of someone who's shipped something, and modern Postgres handles far more scale than people assume.

### Latency numbers, roughly

Useful for justifying a cache without pretending to precision:

| Operation | Order of magnitude |
| --- | --- |
| Memory read | ~100 ns |
| SSD read | ~100 µs |
| Same-datacentre round trip | ~500 µs |
| Disk seek (spinning) | ~10 ms |
| Cross-continent round trip | ~150 ms |

The takeaway: **memory is ~1000x faster than SSD, and network latency dominates everything.** That one sentence justifies caching and explains why chatty service-to-service calls hurt.

### Other terms

- **Idempotency** — a retried request has the same effect as one attempt. Essential for payments; usually implemented with a client-supplied idempotency key.
- **Rate limiting** — token bucket is the standard answer.
- **CDN** — static assets served from a location near the user.
- **Single point of failure** — anything whose loss takes the system down. Spotting one in your own design and saying so unprompted scores well.`,
    },
  ],
  rapidFire: [
    { q: 'What do you do first in a system design question?', a: 'Clarify requirements — users, scale, core features, read vs write heavy, consistency needs. Never start designing immediately.' },
    { q: 'Vertical vs horizontal scaling?', a: 'Vertical: a bigger machine — simple, but has a ceiling and is a single point of failure. Horizontal: more machines — unlimited and fault-tolerant, but requires stateless app servers.' },
    { q: 'Why must app servers be stateless to scale horizontally?', a: 'Any request may hit any server, so session state cannot live in one server’s memory — push it to a shared cache or a signed token.' },
    { q: 'Name three load-balancing algorithms.', a: 'Round robin, least connections, consistent hashing.' },
    { q: 'Why consistent hashing for distributed caches?', a: 'It minimises how many keys get remapped when a node is added or removed, avoiding a mass cache miss.' },
    { q: 'What is cache-aside?', a: 'The app checks the cache; on a miss it reads the database and populates the cache. The most common strategy.' },
    { q: 'Write-through vs write-back?', a: 'Write-through writes to cache and DB together — consistent, slower. Write-back writes to cache and flushes later — fast, risks loss on crash.' },
    { q: 'What is a cache stampede?', a: 'A hot key expires and many requests hit the database at once. Mitigate with staggered TTLs or a lock so only one request repopulates.' },
    { q: 'In what order do you scale a database?', a: 'Indexes first, then read replicas, then sharding as a last resort.' },
    { q: 'What is replication lag?', a: 'The delay before a write on the primary appears on read replicas — so a user may not immediately see their own write.' },
    { q: 'Why is sharding a last resort?', a: 'Cross-shard queries and joins become painful, rebalancing is hard, and transactions across shards are difficult.' },
    { q: 'State the CAP theorem and the real-world nuance.', a: 'At most two of Consistency, Availability, Partition tolerance. Partitions are unavoidable, so P is mandatory — the real choice is CP or AP.' },
    { q: 'Give a CP and an AP example.', a: 'CP: a bank balance — refuse rather than be wrong. AP: a social feed — stale is fine, downtime is not.' },
    { q: 'Strong vs eventual consistency?', a: 'Strong: a read always returns the latest write. Eventual: reads may be stale but converge once writes stop.' },
    { q: 'SQL or NoSQL — what is the safe answer?', a: 'Default to a relational database like Postgres unless there is a specific reason not to. NoSQL for horizontal scale or genuinely unstructured, evolving data.' },
    { q: 'Roughly how much faster is memory than SSD?', a: 'About 1000x — ~100 ns versus ~100 µs. This is why caching works.' },
    { q: 'What is idempotency and where does it matter?', a: 'A retried request has the same effect as one attempt. Critical for payments; implemented with a client-supplied idempotency key.' },
    { q: 'What does a message queue buy you?', a: 'Decouples slow work from the request path and absorbs traffic spikes, so the database is not hit by the full burst.' },
    { q: 'What is the standard rate-limiting algorithm?', a: 'Token bucket — tokens refill at a fixed rate, each request consumes one, requests are rejected when empty.' },
    { q: 'How should a design answer end?', a: 'On a tradeoff — "this gives us X at the cost of Y" — plus what would break first at higher scale.' },
  ],
};
