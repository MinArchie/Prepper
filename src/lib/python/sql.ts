/**
 * A real SQLite database inside the Python runtime.
 *
 * Pyodide ships CPython's `sqlite3`, so the DBMS section can actually execute
 * the second-highest-salary query rather than just displaying it. Reading a
 * query is not the same as watching DENSE_RANK and RANK disagree on your own
 * data — that difference is why this exists.
 */

export const SEED_SQL = `
CREATE TABLE departments (
    id   INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);

CREATE TABLE employees (
    id         INTEGER PRIMARY KEY,
    name       TEXT NOT NULL,
    dept_id    INTEGER,
    salary     INTEGER NOT NULL,
    manager_id INTEGER,
    hire_date  TEXT NOT NULL,
    status     TEXT NOT NULL DEFAULT 'active',
    FOREIGN KEY (dept_id)    REFERENCES departments(id),
    FOREIGN KEY (manager_id) REFERENCES employees(id)
);

INSERT INTO departments (id, name) VALUES
    (1, 'Engineering'),
    (2, 'Sales'),
    (3, 'Marketing'),
    (4, 'Legal');            -- deliberately empty: shows up only in outer joins

-- Salaries include ties at the top so RANK and DENSE_RANK visibly disagree.
-- Priya has no manager (the CEO) and Farah has no department, so LEFT vs INNER
-- joins produce genuinely different results.
INSERT INTO employees (id, name, dept_id, salary, manager_id, hire_date, status) VALUES
    (1,  'Priya',   1,    150000, NULL, '2018-01-15', 'active'),
    (2,  'Arjun',   1,    120000, 1,    '2019-03-01', 'active'),
    (3,  'Meera',   1,    120000, 1,    '2019-07-22', 'active'),
    (4,  'Rohan',   1,     95000, 2,    '2020-11-05', 'active'),
    (5,  'Sana',    1,     88000, 2,    '2021-02-18', 'active'),
    (6,  'Vikram',  2,    110000, 1,    '2019-05-30', 'active'),
    (7,  'Divya',   2,     92000, 6,    '2020-08-12', 'active'),
    (8,  'Karthik', 2,     92000, 6,    '2021-06-01', 'active'),
    (9,  'Anita',   3,     85000, 1,    '2020-01-20', 'active'),
    (10, 'Zoya',    3,     78000, 9,    '2022-04-11', 'active'),
    (11, 'Imran',   3,     67000, 9,    '2023-01-09', 'inactive'),
    (12, 'Farah',   NULL,  72000, 1,    '2023-09-25', 'active');
`;

/** Queries worth running first — each demonstrates one thing from the notes. */
export const SQL_EXAMPLES: { label: string; hint: string; sql: string }[] = [
  {
    label: 'Second highest salary',
    hint: 'The subquery form. Handles ties correctly.',
    sql: `SELECT MAX(salary) AS second_highest
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
  },
  {
    label: 'RANK vs DENSE_RANK vs ROW_NUMBER',
    hint: 'Watch them disagree — Arjun and Meera are tied at 120000.',
    sql: `SELECT name, salary,
       ROW_NUMBER() OVER (ORDER BY salary DESC) AS row_num,
       RANK()       OVER (ORDER BY salary DESC) AS rnk,
       DENSE_RANK() OVER (ORDER BY salary DESC) AS dense_rnk
FROM employees
ORDER BY salary DESC;`,
  },
  {
    label: 'Second highest, the DENSE_RANK way',
    hint: 'Change to RANK() and see it return nothing extra — the tie is the point.',
    sql: `SELECT name, salary
FROM (
    SELECT name, salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employees
) ranked
WHERE rnk = 2;`,
  },
  {
    label: '2nd highest per department',
    hint: 'PARTITION BY. This is why window functions win.',
    sql: `SELECT d.name AS dept, r.name, r.salary
FROM (
    SELECT name, dept_id, salary,
           DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
    FROM employees
) r
JOIN departments d ON d.id = r.dept_id
WHERE r.rnk = 2;`,
  },
  {
    label: 'INNER vs LEFT join',
    hint: 'Farah has no department. INNER drops her; LEFT keeps her with a NULL.',
    sql: `SELECT e.name, d.name AS dept
FROM employees e
LEFT JOIN departments d ON e.dept_id = d.id
ORDER BY d.name IS NULL DESC, e.name;`,
  },
  {
    label: 'Departments with no employees',
    hint: 'The anti-join pattern. Legal has nobody.',
    sql: `SELECT d.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE e.id IS NULL;`,
  },
  {
    label: 'Employee and manager (self join)',
    hint: 'LEFT, not INNER — otherwise Priya the CEO disappears.',
    sql: `SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON e.manager_id = m.id
ORDER BY m.name IS NULL DESC, e.name;`,
  },
  {
    label: 'WHERE vs HAVING',
    hint: 'WHERE drops rows before grouping; HAVING drops whole groups after.',
    sql: `SELECT d.name AS dept, COUNT(*) AS headcount, AVG(e.salary) AS avg_salary
FROM employees e
JOIN departments d ON d.id = e.dept_id
WHERE e.status = 'active'
GROUP BY d.name
HAVING AVG(e.salary) > 90000;`,
  },
  {
    label: 'Running total with a window',
    hint: 'SUM with ORDER BY becomes a running total. LAG reaches back a row.',
    sql: `SELECT name, hire_date, salary,
       SUM(salary) OVER (ORDER BY hire_date) AS running_total,
       LAG(salary)  OVER (ORDER BY hire_date) AS previous_hire_salary
FROM employees
ORDER BY hire_date;`,
  },
  {
    label: 'Above your department average',
    hint: 'A window function keeps every row, so no join back is needed.',
    sql: `SELECT name, salary, dept_avg
FROM (
    SELECT name, salary,
           AVG(salary) OVER (PARTITION BY dept_id) AS dept_avg
    FROM employees
) x
WHERE salary > dept_avg;`,
  },
];

/**
 * Wraps the user's SQL in a Python program that runs it against the seeded
 * in-memory database and prints an aligned table.
 *
 * The SQL is passed base64-encoded rather than interpolated, so quotes and
 * triple-quotes in a query can't break out of the Python string literal.
 */
export function buildSqlProgram(userSql: string): string {
  const encode = (s: string) => btoa(unescape(encodeURIComponent(s)));

  return `import sqlite3, base64

_seed = base64.b64decode("${encode(SEED_SQL)}").decode("utf-8")
_sql  = base64.b64decode("${encode(userSql)}").decode("utf-8")

conn = sqlite3.connect(":memory:")
conn.executescript(_seed)
cur = conn.cursor()

def _render(cur):
    """Print the result set as an aligned table."""
    if cur.description is None:
        print(f"OK — {cur.rowcount} row(s) affected.")
        return

    cols = [d[0] for d in cur.description]
    rows = cur.fetchall()
    cells = [[("NULL" if v is None else str(v)) for v in row] for row in rows]

    widths = [len(c) for c in cols]
    for row in cells:
        for i, v in enumerate(row):
            widths[i] = max(widths[i], len(v))

    line = "  ".join(c.ljust(widths[i]) for i, c in enumerate(cols))
    print(line)
    print("  ".join("-" * w for w in widths))
    for row in cells:
        print("  ".join(v.ljust(widths[i]) for i, v in enumerate(row)))
    print("")
    print(f"{len(rows)} row(s).")

# sqlite3.execute takes exactly one statement, so drop a trailing semicolon.
# Anything more than one statement is reported rather than guessed at, since
# splitting on ";" would corrupt any query containing one inside a string.
_query = _sql.strip().rstrip(";").strip()

try:
    if not _query:
        print("Write a query first.")
    else:
        cur.execute(_query)
        _render(cur)
        conn.commit()
except Exception as e:
    # sqlite3 raises Warning (not Error) for multiple statements, so catch broadly.
    print(f"SQL error: {e}")
finally:
    conn.close()
`;
}
