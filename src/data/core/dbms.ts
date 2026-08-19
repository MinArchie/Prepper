import type { CoreTopic } from './types';

export const DBMS: CoreTopic = {
  id: 'dbms',
  name: 'DBMS & SQL',
  glyph: '🗄',
  oneLiner: 'The greatest hits — asked almost verbatim, so learn them verbatim.',
  estMinutes: 60,
  priority: 3,
  why: 'They listed window functions, DENSE_RANK, second-highest salary, ACID, normalisation and joins by name. That is not a hint, it is the question list.',
  sqlPlayground: true,
  sections: [
    {
      id: 'execution-order',
      title: 'Query execution order',
      body: `SQL is **written** in one order and **executed** in another. This single fact explains three separate exam questions, so learn it first.

\`\`\`
Written:    SELECT → FROM → WHERE → GROUP BY → HAVING → ORDER BY → LIMIT

Executed:   FROM  →  JOIN  →  WHERE  →  GROUP BY  →  HAVING
                  →  SELECT  →  DISTINCT  →  ORDER BY  →  LIMIT
\`\`\`

### What it explains

**Why you can't use a SELECT alias in WHERE.**

\`\`\`sql
SELECT salary * 12 AS annual
FROM employees
WHERE annual > 500000;        -- ERROR
\`\`\`

\`WHERE\` runs *before* \`SELECT\`, so \`annual\` doesn't exist yet. Repeat the expression, or wrap it in a subquery.

**Why you CAN use an alias in ORDER BY.**

\`ORDER BY\` runs *after* \`SELECT\`, so the alias exists by then. \`ORDER BY annual\` works fine.

**WHERE vs HAVING.**

\`WHERE\` filters **rows, before grouping**. \`HAVING\` filters **groups, after aggregation**.

\`\`\`sql
SELECT dept_id, AVG(salary) AS avg_sal
FROM employees
WHERE status = 'active'        -- drops rows first
GROUP BY dept_id
HAVING AVG(salary) > 60000;    -- then drops whole groups
\`\`\`

You cannot put an aggregate in \`WHERE\` — at that point the groups don't exist. That's a very common gotcha question.`,
    },
    {
      id: 'second-highest',
      title: 'Second highest salary',
      body: `The single most-asked SQL interview question. Know **three** solutions and the tradeoff between them — knowing only one is what separates a memoriser from someone who understands it.

### 1. Subquery with MAX

\`\`\`sql
SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);
\`\`\`

"The largest salary that isn't the largest salary." Handles ties correctly and returns \`NULL\` if there's no second value — which is usually the required behaviour.

### 2. LIMIT / OFFSET with DISTINCT

\`\`\`sql
SELECT DISTINCT salary
FROM employees
ORDER BY salary DESC
LIMIT 1 OFFSET 1;
\`\`\`

Reads clearly and generalises instantly to Nth highest — just change the offset. **\`DISTINCT\` is essential:** without it, two people earning the top salary make row 2 the *same* value as row 1, and you return the wrong answer.

Caveat: returns an empty set rather than \`NULL\` when there's no second salary. If the question demands \`NULL\`, wrap it: \`SELECT (SELECT DISTINCT ... LIMIT 1 OFFSET 1) AS second\`.

### 3. DENSE_RANK (the one they're fishing for)

\`\`\`sql
SELECT salary
FROM (
    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
) ranked
WHERE rnk = 2;
\`\`\`

**\`DENSE_RANK\`, not \`RANK\`** — with two people tied at the top, \`RANK\` skips straight to 3 and \`rnk = 2\` returns nothing.

This is the version to lead with, because they explicitly listed DENSE_RANK. Then mention the other two as alternatives.

### Nth highest per department

The natural follow-up. Add \`PARTITION BY\`:

\`\`\`sql
SELECT dept_id, salary
FROM (
    SELECT dept_id, salary,
           DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
    FROM employees
) ranked
WHERE rnk = 2;
\`\`\`

This is why window functions win — the subquery and LIMIT approaches don't extend to per-group ranking without real contortion.`,
    },
    {
      id: 'window-functions',
      title: 'Window functions',
      body: `A window function computes across a set of rows **without collapsing them**. That's the whole idea, and it's the one-line definition to give.

\`GROUP BY\` turns 10 rows into 3. A window function keeps all 10 and adds a column.

\`\`\`sql
SELECT name, dept_id, salary,
       AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg,
       salary - AVG(salary) OVER (PARTITION BY dept_id) AS diff_from_avg
FROM employees;
\`\`\`

Every row survives, and each carries its department's average alongside it. Doing that with \`GROUP BY\` needs a join back to the original table.

### The three ranking functions

This comparison is asked constantly. Memorise the table.

Salaries \`100, 90, 90, 80\`:

| Function | Result | Behaviour on ties |
| --- | --- | --- |
| \`ROW_NUMBER()\` | 1, 2, 3, 4 | Always unique. Ties broken arbitrarily. |
| \`RANK()\` | 1, 2, 2, 4 | Ties share a rank, then **skips**. |
| \`DENSE_RANK()\` | 1, 2, 2, 3 | Ties share a rank, **no gap**. |

Mnemonic: **RANK skips, DENSE_RANK is dense** (no holes).

Which to use:
- "Top 3 salaries **including ties**" → \`DENSE_RANK() <= 3\`
- "Exactly 3 rows, tie-break doesn't matter" → \`ROW_NUMBER() <= 3\`
- Competition-style placing (two golds, no silver) → \`RANK()\`

### Anatomy of OVER

\`\`\`sql
FUNCTION() OVER (
    PARTITION BY col     -- optional: restart per group
    ORDER BY col         -- required for ranking and running totals
)
\`\`\`

\`PARTITION BY\` is "GROUP BY for windows" — it restarts the calculation per group without collapsing rows.

### Others worth knowing

\`\`\`sql
SELECT name, salary,
       LAG(salary) OVER (ORDER BY hire_date)  AS prev_hire_salary,
       LEAD(salary) OVER (ORDER BY hire_date) AS next_hire_salary,
       SUM(salary) OVER (ORDER BY hire_date)  AS running_total
FROM employees;
\`\`\`

\`LAG\`/\`LEAD\` reach to the previous/next row — the standard way to compute a change over time. A \`SUM\` with \`ORDER BY\` becomes a running total.

**Where you can use them:** \`SELECT\` and \`ORDER BY\` only. Never in \`WHERE\` — window functions run *after* \`WHERE\`, which is exactly why the ranking queries above need a subquery wrapper.`,
    },
    {
      id: 'joins',
      title: 'Joins',
      body: `\`\`\`mermaid
flowchart LR
    A["INNER JOIN<br/>only matching rows"] --> B["LEFT JOIN<br/>all of left + matches"]
    B --> C["RIGHT JOIN<br/>all of right + matches"]
    C --> D["FULL OUTER<br/>everything, both sides"]
    D --> E["CROSS JOIN<br/>every combination"]
\`\`\`

Two tables — \`employees\` (some have no department) and \`departments\` (some have no employees):

**INNER JOIN** — only rows matching on both sides. Employees without a department and empty departments both disappear.

\`\`\`sql
SELECT e.name, d.name AS dept
FROM employees e
INNER JOIN departments d ON e.dept_id = d.id;
\`\`\`

**LEFT JOIN** — every row from the left table; \`NULL\` where the right has no match. Keeps employees with no department.

**RIGHT JOIN** — mirror image. Rare in practice; people flip the tables and use LEFT.

**FULL OUTER JOIN** — everything from both, \`NULL\`s filling the gaps.

**CROSS JOIN** — every combination. 10 × 5 rows = 50. Occasionally deliberate (generating date grids), usually an accidental missing \`ON\`.

**SELF JOIN** — a table joined to itself. The classic is employee-to-manager:

\`\`\`sql
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id;
\`\`\`

\`LEFT\`, not \`INNER\` — otherwise the CEO, who has no manager, vanishes. That detail is exactly what gets probed.

### "Find rows with no match"

A very common follow-up. LEFT JOIN, then filter for the NULL:

\`\`\`sql
SELECT e.name
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
WHERE d.id IS NULL;
\`\`\`

This is the **anti-join** and it's usually faster than \`NOT IN\` — which additionally has a nasty trap: if the subquery returns even one \`NULL\`, \`NOT IN\` returns no rows at all. \`NOT EXISTS\` is the safe alternative.

### ON vs WHERE on an outer join

Subtle and genuinely asked. On a LEFT JOIN, a condition in \`ON\` filters *before* the join (unmatched left rows survive with NULLs); the same condition in \`WHERE\` filters *after*, which discards those NULL rows and silently turns your LEFT JOIN into an INNER JOIN.`,
    },
    {
      id: 'acid',
      title: 'ACID & transactions',
      body: `One line each. They'll ask you to list them and probably to give an example of one.

**Atomicity** — all or nothing. A transfer debits one account and credits another; if the second fails, the first is rolled back. There is no half-done state.

**Consistency** — a transaction moves the database from one valid state to another. All constraints, foreign keys and triggers hold before and after.

**Isolation** — concurrent transactions don't see each other's partial work. Running two at once gives the same result as running them one after the other.

**Durability** — once committed, it survives a crash. Guaranteed by writing to a durable log (write-ahead log) before acknowledging.

### The transfer example (use this)

\`\`\`sql
BEGIN;
UPDATE accounts SET balance = balance - 1000 WHERE id = 1;
UPDATE accounts SET balance = balance + 1000 WHERE id = 2;
COMMIT;   -- or ROLLBACK
\`\`\`

Atomicity means money can't vanish between the two statements. It's the clearest illustration of all four, so reach for it.

### Isolation levels

Only if pushed, but the read phenomena are fair game:

| Level | Dirty read | Non-repeatable read | Phantom read |
| --- | --- | --- | --- |
| Read Uncommitted | possible | possible | possible |
| Read Committed | prevented | possible | possible |
| Repeatable Read | prevented | prevented | possible |
| Serializable | prevented | prevented | prevented |

- **Dirty read** — you read another transaction's *uncommitted* change.
- **Non-repeatable read** — you read the same row twice and get different values, because someone committed an UPDATE in between.
- **Phantom read** — you run the same query twice and get *different rows*, because someone committed an INSERT matching your WHERE.

Stricter isolation costs concurrency. Most databases default to Read Committed for that reason.`,
    },
    {
      id: 'normalization',
      title: 'Normalisation',
      body: `**The goal: eliminate redundancy, so a fact is stored in exactly one place and can't become inconsistent.**

Give that sentence first, then the forms.

### 1NF — atomic values

No repeating groups, no comma-separated lists in a column.

\`\`\`
BAD:   student_id | courses
       1          | "Math, Physics, CS"

GOOD:  student_id | course      (one row per pair)
       1          | Math
       1          | Physics
\`\`\`

### 2NF — 1NF + no partial dependency

Every non-key column depends on the **whole** composite key, not part of it.

\`\`\`
Key = (student_id, course_id)

BAD:   student_name depends only on student_id — half the key.
GOOD:  move student_name to a students table.
\`\`\`

2NF can only be violated when the primary key is composite. If your key is a single column, you're already in 2NF — a good detail to mention.

### 3NF — 2NF + no transitive dependency

No non-key column depends on another non-key column.

\`\`\`
BAD:   employee_id | dept_id | dept_name
       dept_name depends on dept_id, which isn't the key.

GOOD:  split into employees(employee_id, dept_id)
                   departments(dept_id, dept_name)
\`\`\`

**The one-line summary interviewers love:**

> Every non-key attribute must depend on the key, the whole key, and nothing but the key.

That maps exactly to 1NF, 2NF, 3NF in order.

**BCNF** — a stricter 3NF where *every* determinant is a candidate key. Mention it exists; you're unlikely to be pushed further.

### Denormalisation — know why you'd reverse it

Normalisation minimises redundancy but **multiplies joins**. On a read-heavy system, deliberately duplicating a column to avoid a join is a legitimate performance decision, at the cost of having to keep copies in sync.

Being able to argue both directions is what separates a good answer from a recited one.`,
    },
    {
      id: 'performance',
      title: 'Indexing & performance',
      body: `They listed "performance optimization". This is what they mean.

### What an index is

A **B-tree** (usually) that maps column values to row locations. It turns a full table scan — O(n) — into a tree lookup, O(log n).

The cost: indexes consume disk, and every \`INSERT\`, \`UPDATE\` and \`DELETE\` must update them too. **So indexes speed up reads and slow down writes.** State that tradeoff unprompted; it's the point of the question.

### What to index

- Columns in \`WHERE\` clauses
- Foreign keys and join columns
- Columns in \`ORDER BY\`

### What kills an index

**A function on the indexed column.** The index stores \`created_at\`, not \`YEAR(created_at)\`, so this scans the whole table:

\`\`\`sql
-- Index unused
WHERE YEAR(created_at) = 2024

-- Index used
WHERE created_at >= '2024-01-01' AND created_at < '2025-01-01'
\`\`\`

Same for \`WHERE UPPER(name) = 'SWATHI'\`. This rewrite is the single most useful optimisation to be able to demonstrate.

**A leading wildcard.** \`LIKE '%son'\` can't use a B-tree — the tree is ordered by prefix. \`LIKE 'john%'\` can.

**Implicit type conversion.** Comparing an indexed integer column to a string forces a cast on every row.

### Composite indexes and the left-prefix rule

An index on \`(a, b, c)\` can serve queries filtering on \`a\`, on \`(a, b)\`, or on \`(a, b, c)\` — but **not** on \`b\` alone. Like a phone book sorted by surname then first name: useless for finding everyone called "Priya".

Order the columns most-selective-first, and match your actual query patterns.

### Other things to name

- **\`EXPLAIN\` / \`EXPLAIN ANALYZE\`** — always the first move. "I'd look at the query plan before guessing." That sentence alone scores.
- **\`SELECT *\`** — pulls columns you don't need and prevents *covering indexes* (where the index alone answers the query without touching the table).
- **N+1 queries** — one query for a list, then one per row. The classic ORM performance bug; fix with a join or an eager-load.
- **Covering index** — includes every column the query needs, so the database never reads the table itself.`,
    },
  ],
  rapidFire: [
    { q: 'What is the SQL logical execution order?', a: 'FROM → JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT.' },
    { q: 'Why can’t you use a SELECT alias in WHERE?', a: 'WHERE executes before SELECT, so the alias does not exist yet. It works in ORDER BY because that runs after SELECT.' },
    { q: 'WHERE vs HAVING?', a: 'WHERE filters rows before grouping; HAVING filters groups after aggregation. Aggregates cannot appear in WHERE.' },
    { q: 'ROW_NUMBER vs RANK vs DENSE_RANK on 100, 90, 90, 80?', a: 'ROW_NUMBER: 1,2,3,4. RANK: 1,2,2,4 (skips). DENSE_RANK: 1,2,2,3 (no gap).' },
    { q: 'Second highest salary using a subquery?', a: 'SELECT MAX(salary) FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);' },
    { q: 'Second highest salary using LIMIT — what is essential?', a: 'DISTINCT. SELECT DISTINCT salary ORDER BY salary DESC LIMIT 1 OFFSET 1 — without DISTINCT, ties give the wrong answer.' },
    { q: 'Why DENSE_RANK rather than RANK for "2nd highest"?', a: 'With two people tied at the top, RANK jumps to 3 and rnk = 2 returns nothing.' },
    { q: 'What is a window function?', a: 'A function computed across a set of rows without collapsing them — unlike GROUP BY, every input row survives.' },
    { q: 'Where can window functions be used?', a: 'SELECT and ORDER BY only. Never in WHERE — which is why ranking queries need a subquery wrapper.' },
    { q: 'What does PARTITION BY do?', a: 'Restarts the window calculation per group — GROUP BY for windows, without collapsing rows.' },
    { q: 'List the ACID properties.', a: 'Atomicity (all or nothing), Consistency (valid state to valid state), Isolation (concurrent transactions do not see partial work), Durability (committed survives a crash).' },
    { q: 'Dirty read vs non-repeatable read vs phantom read?', a: 'Dirty: reading uncommitted data. Non-repeatable: same row, different value on re-read (UPDATE). Phantom: same query, different rows on re-run (INSERT).' },
    { q: 'State 1NF, 2NF, 3NF in one sentence.', a: 'Every non-key attribute must depend on the key (1NF), the whole key (2NF), and nothing but the key (3NF).' },
    { q: 'What is 1NF?', a: 'Atomic values — no repeating groups or comma-separated lists in a column.' },
    { q: 'When can 2NF not be violated?', a: 'When the primary key is a single column — partial dependency requires a composite key.' },
    { q: 'Why would you denormalise?', a: 'Normalisation multiplies joins. On read-heavy workloads, duplicating a column to avoid a join is a deliberate performance tradeoff, at the cost of keeping copies in sync.' },
    { q: 'INNER vs LEFT JOIN?', a: 'INNER returns only matching rows from both sides. LEFT returns every row from the left table, with NULLs where the right has no match.' },
    { q: 'How do you find rows with no match?', a: 'LEFT JOIN then WHERE right.id IS NULL — the anti-join. Safer than NOT IN, which returns nothing if the subquery contains a NULL.' },
    { q: 'Why must an employee/manager self-join be a LEFT join?', a: 'Otherwise the top of the hierarchy — whoever has no manager — is dropped.' },
    { q: 'What is the tradeoff of adding an index?', a: 'Faster reads, slower writes — every INSERT/UPDATE/DELETE must maintain it — plus disk space.' },
    { q: 'Why does WHERE YEAR(created_at) = 2024 not use an index?', a: 'The index stores created_at, not YEAR(created_at). Rewrite as a range: created_at >= 2024-01-01 AND < 2025-01-01.' },
    { q: 'What is the left-prefix rule?', a: 'An index on (a, b, c) serves queries on a, (a,b) or (a,b,c) — but not on b alone.' },
    { q: 'What is an N+1 query problem?', a: 'One query for a list, then one more per row. The classic ORM bug — fix with a join or eager loading.' },
    { q: 'First thing you do to optimise a slow query?', a: 'Run EXPLAIN / EXPLAIN ANALYZE and read the plan rather than guessing.' },
    { q: 'DELETE vs TRUNCATE vs DROP?', a: 'DELETE removes rows, is logged, can have WHERE, is rollback-able. TRUNCATE removes all rows fast, minimal logging, resets identity. DROP removes the table itself.' },
    { q: 'Primary key vs unique key?', a: 'Both enforce uniqueness. A primary key cannot be NULL and there is exactly one per table; unique keys allow NULLs and you can have several.' },
  ],
};
