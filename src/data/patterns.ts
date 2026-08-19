import type { Pattern } from '../lib/types';

/**
 * Patterns, not problem counts.
 *
 * The premise: there are maybe a dozen shapes behind most interview questions.
 * Recognising the shape in the first 60 seconds is the skill being tested —
 * so every entry leads with *how to spot it from the wording*.
 */
export const PATTERNS: Pattern[] = [
  {
    id: 'two-pointers',
    name: 'Two Pointers',
    glyph: '↔',
    oneLiner: 'Two indices walking a sorted array, collapsing an O(n²) scan to O(n).',
    complexity: 'Time O(n) · Space O(1)',
    recognise: [
      'The input is sorted, or sorting it wouldn\'t lose information you need',
      '"Find a pair / triplet that sums to..."',
      '"Remove duplicates in place" or "without extra space"',
      'Palindrome checks, or comparing a sequence against its own reverse',
    ],
    template: `def two_sum_sorted(nums, target):
    left, right = 0, len(nums) - 1
    while left < right:
        total = nums[left] + nums[right]
        if total == target:
            return [left, right]
        if total < target:
            left += 1      # need a bigger sum
        else:
            right -= 1     # need a smaller sum
    return []`,
    notes: `## The idea

You have a sorted array and you want a pair adding to a target. The obvious move is two nested loops — check every pair. That's O(n²) and it throws away the one thing you were given for free: **the order**.

Put one pointer at each end. Look at the sum:

- Too small? The only way to grow it is \`left += 1\`. Every pair using the current \`left\` with anything to the left of \`right\` is *even smaller*, so you can discard that whole set at once.
- Too big? Symmetrically, \`right -= 1\`.

Each step permanently eliminates a row or a column of the pair matrix. That's why it's linear.

## Why this convinces an interviewer

Say the discard step out loud. "When the sum is too small I move \`left\`, because every pair between \`left\` and \`right\` is at most this sum, so none of them can work." That sentence *is* the proof of correctness, and it's what separates you from someone who memorised the code.

## The variants

**Opposite ends** — the one above. Pair sums, container-with-most-water, palindromes.

**Same direction (fast/slow)** — one pointer reads, one writes. This is how you do in-place removal:

\`\`\`python
def remove_duplicates(nums):
    if not nums:
        return 0
    write = 1
    for read in range(1, len(nums)):
        if nums[read] != nums[write - 1]:
            nums[write] = nums[read]
            write += 1
    return write
\`\`\`

\`write\` never outruns \`read\`, so you never clobber something you haven't read yet.

**Two arrays** — merging sorted lists, or intersection. One pointer per array, advance whichever is behind.

## Where people slip

- \`while left < right\` versus \`<=\`. Use \`<\` when a pair needs two *distinct* elements. Use \`<=\` when a single middle element is a valid answer.
- Skipping duplicates in 3Sum. After recording a hit you must advance past every equal neighbour, or you'll emit the same triplet repeatedly.
- Forgetting that the array being sorted was an assumption. If the question doesn't guarantee it, sorting costs you O(n log n) — which may still be fine, but say it.`,
  },

  {
    id: 'sliding-window',
    name: 'Sliding Window',
    glyph: '▭',
    oneLiner: 'A contiguous range that grows on the right and shrinks on the left.',
    complexity: 'Time O(n) · Space O(k) for the window contents',
    recognise: [
      '"Contiguous" / "subarray" / "substring" — the giveaway word',
      '"Longest / shortest / maximum" subarray satisfying some condition',
      '"At most k distinct" or "no repeating characters"',
      'A fixed window size is stated outright ("every window of size k")',
    ],
    template: `def longest_ok_window(s):
    from collections import defaultdict
    counts = defaultdict(int)
    left = 0
    best = 0

    for right, ch in enumerate(s):
        counts[ch] += 1                    # 1. grow right

        while not is_valid(counts):        # 2. shrink until valid again
            counts[s[left]] -= 1
            if counts[s[left]] == 0:
                del counts[s[left]]
            left += 1

        best = max(best, right - left + 1)  # 3. record
    return best`,
    notes: `## The shape

Three lines, always in this order:

1. **Extend** the right edge by one, updating whatever you're tracking.
2. **Contract** the left edge \`while\` the window is invalid.
3. **Record** the answer.

Once you internalise those three steps, most window problems become "what do I track, and what makes it invalid".

## Why it's O(n) and not O(n²)

There's a nested \`while\` inside a \`for\`, which *looks* quadratic. It isn't. \`left\` only ever increases, and it can't exceed \`n\`. So across the whole run the inner loop executes at most \`n\` times total.

This is amortised analysis, and interviewers ask about it directly. The answer: **each pointer traverses the array once, so it's 2n steps, which is O(n).** Have that ready.

## Two flavours

**Longest valid window** — shrink only while *invalid*, record after shrinking.

**Shortest valid window** — the opposite. Shrink while *valid*, and record *before* each shrink:

\`\`\`python
def min_window_at_least(nums, target):
    left, total, best = 0, 0, float('inf')
    for right, n in enumerate(nums):
        total += n
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1
    return 0 if best == float('inf') else best
\`\`\`

Note the record moved *inside* the while. Getting this backwards is the single most common sliding-window bug.

**Fixed size k** — no while loop at all. Add the entering element, remove the leaving one:

\`\`\`python
window = sum(nums[:k])
best = window
for i in range(k, len(nums)):
    window += nums[i] - nums[i - k]
    best = max(best, window)
\`\`\`

## Where people slip

- **Negative numbers break it.** The whole technique assumes extending the window moves the metric in one direction. With negatives, a longer subarray can have a smaller sum, so shrinking is no longer justified. That problem needs prefix sums plus a hash map instead. Interviewers love this trap.
- Deleting the key when a count hits zero. If you leave \`{'a': 0}\` in the dict, \`len(counts)\` lies to you about distinct characters.
- Off-by-one in the width. It's \`right - left + 1\`. Write it once, carefully.`,
  },

  {
    id: 'hashing',
    name: 'Hash Maps & Sets',
    glyph: '#',
    oneLiner: 'Trade memory for time — turn "have I seen this?" into O(1).',
    complexity: 'Time O(n) · Space O(n)',
    recognise: [
      '"Have we seen this before" / "find the duplicate"',
      '"Count occurrences" / "most frequent"',
      '"Group these by some property" — anagrams, and anything like them',
      'Any O(n²) brute force where the inner loop is just a lookup',
    ],
    template: `def two_sum(nums, target):
    seen = {}                      # value -> index
    for i, n in enumerate(nums):
        if target - n in seen:     # ask before you store
            return [seen[target - n], i]
        seen[n] = i
    return []`,
    notes: `## The move

Almost every hash-map solution is the same trick: **you had a nested loop, and the inner loop was only looking something up.** Replace it with a dict and the O(n²) collapses to O(n).

Practise spotting it. Brute-force Two Sum is "for each \`i\`, scan for \`target - nums[i]\`". The inner scan answers one question — *does this value exist, and where* — which is exactly what a dict does in O(1).

## Ask before you store

In the template, the lookup comes **before** the insert. That's not stylistic. If you insert first, then \`nums = [3, 5]\` with \`target = 6\` matches \`3\` against itself and returns \`[0, 0]\`.

Order matters whenever an element must not pair with itself.

## The Python you should actually use

\`\`\`python
from collections import Counter, defaultdict

Counter("interview")           # {'i': 2, 'n': 1, ...} in one line
Counter(words).most_common(3)  # top-3, already sorted

groups = defaultdict(list)     # no "if key not in dict" boilerplate
for word in words:
    groups[tuple(sorted(word))].append(word)   # anagram grouping
\`\`\`

Knowing \`Counter\` and \`defaultdict\` cold saves you a minute of live coding and reads as fluency. \`defaultdict(list)\` in particular kills the most common source of live-coding KeyErrors.

## Keys must be hashable

Lists can't be dict keys. Tuples can. This is why anagram grouping uses \`tuple(sorted(word))\` and not \`sorted(word)\` — and it's a genuine runtime error people hit under pressure. \`frozenset\` works too when order shouldn't matter.

## Where people slip

- Claiming O(1) without qualification. It's O(1) *average*. Worst case is O(n) under adversarial collisions. Say "average case" and you sound precise.
- Reaching for a dict when a set is enough. If you never need the value, use a set — clearer intent, less memory.
- Forgetting that the space cost is real. "O(n) time but O(n) extra space" is a tradeoff you should name before they ask.`,
  },

  {
    id: 'binary-search',
    name: 'Binary Search',
    glyph: '⤒',
    oneLiner: 'Halve the search space every step — on arrays, and on answers.',
    complexity: 'Time O(log n) · Space O(1)',
    recognise: [
      'Sorted input and a target — the obvious case',
      '"Find the first / last position where..." — boundary search',
      '"Minimise the maximum" or "maximum the minimum" — search on the answer',
      'The input size is huge (10⁹) but the answer is a bounded number',
    ],
    template: `def lower_bound(nums, target):
    """Index of the first element >= target (len(nums) if none)."""
    lo, hi = 0, len(nums)          # half-open: hi is one past the end
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1           # mid is too small, discard it
        else:
            hi = mid               # mid might be the answer, keep it
    return lo`,
    notes: `## Learn one template, not five

Most people learn \`while lo <= hi\` with \`return mid\`, then fall apart on "find the first occurrence". Use the half-open boundary template above for everything. It answers **"where does the property flip from False to True?"** — and plain search is just a special case.

The invariant, which you can state out loud: *everything below \`lo\` fails the predicate, everything at or above \`hi\` passes it.* The loop shrinks that gap until it's empty, and \`lo\` lands exactly on the boundary.

## Plain search, from the same template

\`\`\`python
i = lower_bound(nums, target)
found = i < len(nums) and nums[i] == target
\`\`\`

And \`upper_bound\` is one character different — \`<=\` instead of \`<\`. That gives you the last occurrence too. Three problems, one template.

## Binary search on the answer

This is the version that separates candidates, and it comes up constantly.

When a question says *"minimise the maximum load"* or *"the smallest capacity that finishes in D days"*, you're not searching an array. You're searching the **range of possible answers**, and you need one helper: given a candidate answer, is it feasible?

\`\`\`python
def min_capacity(weights, days):
    def days_needed(cap):
        used, current = 1, 0
        for w in weights:
            if current + w > cap:
                used += 1
                current = 0
            current += w
        return used

    lo, hi = max(weights), sum(weights)   # bounds you must justify
    while lo < hi:
        mid = (lo + hi) // 2
        if days_needed(mid) <= days:
            hi = mid                      # feasible — try smaller
        else:
            lo = mid + 1
    return lo
\`\`\`

The tell: **feasibility is monotonic.** If capacity 20 works, so does 21. That monotonicity is the only thing binary search ever needs — the array being sorted was just the most obvious way to get it.

Justify your \`lo\` and \`hi\` explicitly. \`lo = max(weights)\` because a single item must fit; \`hi = sum(weights)\` because one enormous day always works.

## Where people slip

- **Infinite loops.** With \`lo < hi\` and \`hi = mid\`, you must use \`lo = mid + 1\` in the other branch. If both branches can leave the range unchanged, it never terminates.
- Reaching for \`(lo + hi) // 2\` overflow protection. In Python integers are arbitrary precision — this is a genuine concern in Java or C++, not here. Mention that you know the difference.
- Not checking \`lo < len(nums)\` before indexing after a boundary search.`,
  },

  {
    id: 'prefix-sum',
    name: 'Prefix Sums',
    glyph: '∑',
    oneLiner: 'Precompute running totals so any range sum is one subtraction.',
    complexity: 'Build O(n) · Query O(1) · Space O(n)',
    recognise: [
      '"Sum of the subarray from i to j", asked many times',
      '"How many subarrays sum to k" — especially with negative numbers',
      'Anything asking about a range where the operation is reversible',
      'Sliding window would work, except the values can be negative',
    ],
    template: `def subarray_sum_equals_k(nums, k):
    """Count subarrays summing to exactly k. Works with negatives."""
    from collections import defaultdict
    seen = defaultdict(int)
    seen[0] = 1            # the empty prefix — needed for subarrays from index 0
    running = 0
    count = 0

    for n in nums:
        running += n
        count += seen[running - k]   # how many earlier prefixes leave exactly k
        seen[running] += 1
    return count`,
    notes: `## The identity

\`\`\`
sum(i..j) = prefix[j + 1] - prefix[i]
\`\`\`

Build \`prefix\` once in O(n), then every range query is O(1). If a problem asks for many range sums, this is almost always the answer.

\`\`\`python
prefix = [0]
for n in nums:
    prefix.append(prefix[-1] + n)
# sum of nums[2:5] is prefix[5] - prefix[2]

# or, in one line:
from itertools import accumulate
prefix = [0] + list(accumulate(nums))
\`\`\`

The leading zero is not decoration. Without it, ranges starting at index 0 need a special case, and that special case is where bugs live.

## The version that actually gets asked

"Count subarrays summing to \`k\`" — with negative numbers allowed, so sliding window is out.

Rearrange the identity. A subarray ending at \`j\` sums to \`k\` exactly when:

\`\`\`
prefix[j + 1] - prefix[i] = k    →    prefix[i] = prefix[j + 1] - k
\`\`\`

So as you sweep, ask: *how many earlier prefixes had the value \`running - k\`?* A hash map of prefix→count answers that in O(1). One pass, O(n).

\`seen[0] = 1\` seeds the empty prefix. Drop it and you miss every subarray that starts at index 0 — a bug that passes small tests and fails the real ones.

## Recognising it against sliding window

Both handle subarrays. The split:

| | Sliding window | Prefix + hash |
|---|---|---|
| Values | Non-negative only | Any, including negatives |
| Finds | Longest/shortest valid | Count of exact matches |
| Space | O(1) | O(n) |

If the constraints mention negative numbers and the question is about subarray sums, go straight here.

## Related tricks

- **Prefix XOR** — same idea, XOR instead of \`+\` (it's its own inverse, so \`prefix[j] ^ prefix[i]\`).
- **Difference array** — the inverse. For many range *updates* and one final read, add at \`i\`, subtract at \`j+1\`, then accumulate once.
- **2D prefix sums** — inclusion-exclusion for rectangle sums.`,
  },

  {
    id: 'stack',
    name: 'Stacks & Monotonic Stacks',
    glyph: '▤',
    oneLiner: 'Hold things until you know what to do with them.',
    complexity: 'Time O(n) · Space O(n)',
    recognise: [
      'Brackets, nesting, or anything with matched pairs',
      '"Next greater / previous smaller element"',
      '"Largest rectangle", "trapping rain water", "stock span"',
      'Undo, backtracking through history, or expression evaluation',
    ],
    template: `def next_greater(nums):
    """For each index, the next element to its right that is larger."""
    result = [-1] * len(nums)
    stack = []                       # holds indices, values decreasing

    for i, n in enumerate(nums):
        while stack and nums[stack[-1]] < n:
            result[stack.pop()] = n  # n is the answer for everything smaller
        stack.append(i)
    return result`,
    notes: `## Plain stacks

Bracket matching is the canonical one, and the pattern is worth memorising exactly:

\`\`\`python
def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack        # leftovers mean unclosed brackets
\`\`\`

Two failure modes, and candidates routinely miss the second: a closer with nothing to match, and openers left at the end. \`return not stack\` covers the latter — \`return True\` is wrong.

## Monotonic stacks

This is the one that feels like magic until it clicks.

You keep the stack **sorted** by invariant. Before pushing, pop everything that violates it. The insight: *when you pop an element, the thing that forced it out is its answer.*

In the template, the stack holds indices with decreasing values. When \`n\` arrives and is bigger than the top, that top has finally found its "next greater element" — so you resolve it and pop.

Every index is pushed once and popped at most once. **2n operations, so O(n)** — even though there's a while inside a for. Same amortised argument as sliding window; expect to be asked.

## Choosing the direction

| Want | Stack holds | Pop when |
|---|---|---|
| Next greater | decreasing | incoming > top |
| Next smaller | increasing | incoming < top |
| Previous greater | decreasing, read top before push | — |

Don't memorise the table. Derive it: you pop when the incoming element *resolves* the one on top.

## Where people slip

- Storing values instead of indices. You usually need the index to write into the result or compute a width. Store indices; read \`nums[stack[-1]]\` when you need the value.
- Not handling the leftovers. Whatever remains on the stack at the end has no answer — that's why the result is pre-filled with \`-1\`.
- Using \`stack.pop(0)\`. That's O(n) and makes it a queue by accident. \`pop()\` from the end is O(1).`,
  },

  {
    id: 'linked-list',
    name: 'Linked Lists',
    glyph: '⛓',
    oneLiner: 'Pointer surgery — reversal, cycle detection, and the dummy-head trick.',
    complexity: 'Time O(n) · Space O(1)',
    recognise: [
      'The input is a linked list (obviously) — but check whether O(1) space is demanded',
      '"Detect a cycle" / "find where the cycle starts"',
      '"Find the middle" / "the nth node from the end"',
      'Reversing, merging, or reordering nodes in place',
    ],
    template: `def reverse(head):
    prev = None
    curr = head
    while curr:
        nxt = curr.next    # save it before you destroy the link
        curr.next = prev   # flip
        prev = curr        # advance both
        curr = nxt
    return prev            # prev is the new head`,
    notes: `## Reversal, four lines

Draw it. Three nodes, three arrows, and step through by hand once — that's the fastest way to stop fearing this.

The order inside the loop is the whole problem. \`nxt = curr.next\` must come first, because the very next line overwrites \`curr.next\` and you'd lose the rest of the list forever.

Return \`prev\`, not \`curr\`. When the loop ends \`curr\` is \`None\` and \`prev\` is the last node you touched — the new head.

## Fast and slow pointers

One pointer moves one step, the other moves two. That single idea solves three separate classic problems:

\`\`\`python
def middle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
    return slow                    # fast covered 2x, so slow is at the midpoint

def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow, fast = slow.next, fast.next.next
        if slow is fast:           # 'is', not '=='
            return True
    return False
\`\`\`

**Why a cycle guarantees a meeting:** inside a loop, \`fast\` gains one position on \`slow\` per step. The gap shrinks by exactly one each time, so it must hit zero. It cannot "jump over" — that's the proof, and it's a real follow-up question.

\`while fast and fast.next\` is the guard that stops \`fast.next.next\` from exploding on even-length lists. Get this wrong and you get a \`NoneType\` error in front of the interviewer.

## The dummy head

Any problem where the head itself might be removed or replaced gets much simpler with a fake node in front:

\`\`\`python
def remove_all(head, val):
    dummy = ListNode(0, head)
    curr = dummy
    while curr.next:
        if curr.next.val == val:
            curr.next = curr.next.next   # skip it
        else:
            curr = curr.next
    return dummy.next
\`\`\`

Without the dummy you need a separate branch for "what if the first node matches", and that branch is where the bug is. Reach for it in merges too.

## Where people slip

- Comparing nodes with \`==\` instead of \`is\`. You want identity, not value equality.
- Losing the list by reassigning \`.next\` before saving it.
- Not asking whether the list is singly or doubly linked, and whether you may mutate it. Both change the answer.`,
  },

  {
    id: 'trees',
    name: 'Trees — DFS & BFS',
    glyph: '🌳',
    oneLiner: 'Recursion on the left, recursion on the right, combine.',
    complexity: 'Time O(n) · Space O(h), h = height',
    recognise: [
      'The input is a tree — start by asking DFS or BFS',
      '"Level by level" / "the deepest level" / "the right-side view" → BFS',
      '"Path", "depth", "does a subtree..." → DFS',
      '"Binary search tree" → the in-order traversal is sorted, use it',
    ],
    template: `def max_depth(root):
    if not root:              # base case: an empty tree has depth 0
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))


from collections import deque

def level_order(root):
    if not root:
        return []
    levels, queue = [], deque([root])
    while queue:
        level = []
        for _ in range(len(queue)):    # snapshot the size — this is the trick
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        levels.append(level)
    return levels`,
    notes: `## DFS is three questions

Every recursive tree solution answers the same three:

1. **What's the base case?** Almost always \`if not root\`.
2. **What do I get from my children?** Recurse on both.
3. **How do I combine that with myself?** This line is the actual problem.

\`max_depth\` is \`1 + max(left, right)\`. Sum-of-nodes is \`root.val + left + right\`. The skeleton never changes; only step 3 does. Once you see that, tree problems stop being scary.

## BFS and the level snapshot

\`for _ in range(len(queue))\` is the entire trick to level-order traversal. You capture the queue's size *before* the inner loop, so you process exactly the current level even as you push the next one.

Drop that line and every level smears into one list. This is the most common BFS bug.

Use \`collections.deque\`, never a plain list. \`list.pop(0)\` is O(n) — it shifts every element — turning your O(n) traversal into O(n²). Interviewers do notice.

## BSTs: the in-order property

In a binary search tree, **in-order traversal produces sorted output**. That single fact solves a whole family of problems: validate a BST, find the kth smallest, find the closest value.

\`\`\`python
def kth_smallest(root, k):
    stack, curr = [], root
    while stack or curr:
        while curr:              # go as far left as possible
            stack.append(curr)
            curr = curr.left
        curr = stack.pop()
        k -= 1
        if k == 0:
            return curr.val
        curr = curr.right
\`\`\`

Validating a BST is the classic trap: checking only \`left.val < root.val < right.val\` locally is **wrong**. A node deep in the left subtree can still violate the ancestor's bound. Pass \`(low, high)\` limits down instead.

## Space complexity, said correctly

It's O(h), not O(n). For a balanced tree that's O(log n); for a degenerate one-sided tree it's O(n). Saying "O(h), which is O(log n) balanced and O(n) worst case" is exactly the level of precision they want.

## Where people slip

- Forgetting the null check before pushing children into the BFS queue.
- Using a list as a queue.
- Recursing without a base case — Python's default recursion limit is 1000, which a skewed tree of 10⁴ nodes will blow straight through.`,
  },

  {
    id: 'graphs',
    name: 'Graphs',
    glyph: '🕸',
    oneLiner: 'A tree that can loop — so you must remember where you have been.',
    complexity: 'Time O(V + E) · Space O(V)',
    recognise: [
      '"Islands", "regions", "connected components" — a grid is a graph',
      '"Shortest path" with equal-weight edges → BFS',
      '"Course prerequisites", "build order", "is there a cycle" → topological sort',
      '"Can A reach B" → any traversal will do',
    ],
    template: `from collections import deque

def bfs_shortest(grid, start, goal):
    """Fewest steps on an unweighted grid. BFS, not DFS."""
    rows, cols = len(grid), len(grid[0])
    queue = deque([(start, 0)])
    seen = {start}

    while queue:
        (r, c), dist = queue.popleft()
        if (r, c) == goal:
            return dist
        for dr, dc in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            nr, nc = r + dr, c + dc
            if (0 <= nr < rows and 0 <= nc < cols
                    and grid[nr][nc] != '#' and (nr, nc) not in seen):
                seen.add((nr, nc))       # mark on PUSH, not on pop
                queue.append(((nr, nc), dist + 1))
    return -1`,
    notes: `## The one rule

**Mark visited when you push, not when you pop.**

If you mark on pop, the same node can be queued many times before it's first processed — the queue blows up and, on a large grid, you time out. This is the single most common graph bug in interviews.

## BFS or DFS?

- **Shortest path in an unweighted graph → BFS.** Non-negotiable. BFS explores by distance, so the first time you reach a node you've reached it optimally. DFS gives you *a* path, not the shortest.
- **Just need to visit everything → either.** Counting islands, flood fill, connected components. DFS is shorter to write.
- **Weighted edges → Dijkstra** (BFS with a heap). Negative weights → Bellman-Ford.

## Grids are graphs

A grid cell's neighbours are the four (or eight) adjacent cells. Write the direction vector once:

\`\`\`python
DIRS = ((1, 0), (-1, 0), (0, 1), (0, -1))
\`\`\`

Counting islands is just "for each unvisited land cell, flood-fill it and add one":

\`\`\`python
def num_islands(grid):
    if not grid:
        return 0
    rows, cols = len(grid), len(grid[0])
    count = 0

    def sink(r, c):
        if not (0 <= r < rows and 0 <= c < cols) or grid[r][c] != '1':
            return
        grid[r][c] = '0'          # mutate to mark visited — O(1) space
        for dr, dc in DIRS:
            sink(r + dr, c + dc)

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1
                sink(r, c)
    return count
\`\`\`

Mutating the grid saves a \`seen\` set. Ask first — "may I modify the input?" — because that question itself scores points.

## Topological sort

For "course prerequisites" and "build order". Kahn's algorithm, and it detects cycles for free:

\`\`\`python
def course_order(n, prereqs):
    from collections import defaultdict, deque
    graph = defaultdict(list)
    indegree = [0] * n
    for course, need in prereqs:
        graph[need].append(course)
        indegree[course] += 1

    queue = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)

    return order if len(order) == n else []   # short means a cycle
\`\`\`

That last line is the cycle check: if you couldn't order everything, something was mutually dependent.

## Where people slip

- Marking visited on pop. Say it again.
- Recursive DFS on a 10⁶-node graph → \`RecursionError\`. Use an explicit stack when the input is large.
- Forgetting that an undirected edge must be added in both directions.`,
  },

  {
    id: 'heap',
    name: 'Heaps & Top-K',
    glyph: '⛰',
    oneLiner: 'Cheap access to the smallest thing, when you never need full order.',
    complexity: 'Push/pop O(log n) · Peek O(1)',
    recognise: [
      '"Top k" / "k largest" / "k closest" / "kth smallest"',
      '"Median of a stream" — two heaps facing each other',
      '"Merge k sorted lists"',
      'A scheduler picking the next task by priority',
    ],
    template: `import heapq

def top_k_largest(nums, k):
    """O(n log k) and O(k) space — better than sorting when k is small."""
    heap = []                       # min-heap of the k largest so far
    for n in nums:
        heapq.heappush(heap, n)
        if len(heap) > k:
            heapq.heappop(heap)     # evict the smallest
    return sorted(heap, reverse=True)`,
    notes: `## Why a min-heap for the *largest* k

This inverts most people's intuition, so get it straight.

Keep a heap of size \`k\`. Its **root is the smallest of your current best k** — which is exactly the one to evict when something better arrives. Checking "is this new number better than my current worst?" is O(1), and evicting is O(log k).

For the k *smallest*, use a max-heap. Python only has min-heaps, so push \`-n\` and negate on the way out.

## The complexity argument

Sorting is O(n log n). This is **O(n log k)**. When k is 10 and n is a million, that's a large real difference — and space drops from O(n) to O(k), which matters for a stream you can't hold in memory.

That comparison is the answer to "can you do better than sorting?", and it's why this pattern gets asked.

## The heapq API

\`\`\`python
import heapq

heapq.heappush(heap, item)
smallest = heapq.heappop(heap)
smallest = heap[0]                  # peek, O(1), no mutation
heapq.heapify(existing_list)        # O(n), in place — faster than n pushes
heapq.nlargest(k, nums)             # when you just want the answer
\`\`\`

\`heapify\` being O(n) rather than O(n log n) is a nice detail to know.

## Tuples for priority

\`\`\`python
heapq.heappush(heap, (count, word))       # sorts by count, then word
heapq.heappush(heap, (-count, word))      # negate for max-heap behaviour
\`\`\`

Careful: if the first elements tie, Python compares the second. That's usually what you want, but if the second element is a custom object with no \`<\` defined, it raises \`TypeError\`. Add a tiebreaker counter when the payload isn't comparable.

## Two heaps for a running median

A max-heap for the lower half, a min-heap for the upper half. Keep their sizes within one of each other, and the median is at the root(s). Rebalance after every insert. This is the standard "median of a data stream" answer.

## Where people slip

- Reaching for a heap when sorting once is simpler. If you need *all* elements in order, just sort.
- Forgetting Python's heap is min-only.
- Mutating an object after pushing it — the heap invariant silently breaks.`,
  },

  {
    id: 'backtracking',
    name: 'Backtracking',
    glyph: '🌿',
    oneLiner: 'Try a choice, recurse, undo it, try the next.',
    complexity: 'Often O(2ⁿ) or O(n!) — exponential by nature',
    recognise: [
      '"All possible" / "every combination" / "generate all"',
      'Permutations, subsets, combinations',
      'Sudoku, N-Queens, word search in a grid',
      'Small constraints (n ≤ 20) — a hint that exponential is acceptable',
    ],
    template: `def subsets(nums):
    result = []
    path = []

    def backtrack(start):
        result.append(path[:])          # copy! path keeps mutating
        for i in range(start, len(nums)):
            path.append(nums[i])        # choose
            backtrack(i + 1)            # explore
            path.pop()                  # un-choose
    backtrack(0)
    return result`,
    notes: `## Choose, explore, un-choose

Three lines, and every backtracking problem is a variation on them:

\`\`\`python
path.append(candidate)   # choose
backtrack(...)           # explore everything reachable from here
path.pop()               # un-choose, so the next iteration starts clean
\`\`\`

The \`pop()\` is what makes it *back*tracking. Forget it and \`path\` accumulates garbage from branches you already abandoned.

## The copy that everyone forgets

\`result.append(path[:])\` — the slice is mandatory.

\`path\` is one list being mutated throughout. If you append the reference, every entry in \`result\` points at the same list, and at the end they're all identical (usually all empty). \`path[:]\` or \`list(path)\` snapshots it.

This is the number one backtracking bug. It produces output that looks eerily wrong and takes ages to debug if you don't know to look for it.

## Combinations vs permutations

The difference is one parameter:

\`\`\`python
# Combinations — order doesn't matter, so never look backwards
def backtrack(start):
    for i in range(start, len(nums)):
        ...
        backtrack(i + 1)

# Permutations — order matters, so consider everything unused
def backtrack():
    for i in range(len(nums)):
        if used[i]:
            continue
        used[i] = True
        ...
        used[i] = False
\`\`\`

\`start\` prevents revisiting earlier elements. \`used\` allows any order but prevents reuse.

## Pruning is the real skill

Raw enumeration is exponential. Cutting branches early is what makes it finish:

\`\`\`python
if current_sum > target:
    return                 # every extension only gets worse — stop now
\`\`\`

Sorting first often enables a \`break\` instead of a \`continue\`, which prunes the entire remaining loop. When an interviewer asks "can you make it faster", pruning is the expected answer — not a different algorithm.

## Handling duplicates

Sort the input, then skip repeats at the same depth:

\`\`\`python
nums.sort()
for i in range(start, len(nums)):
    if i > start and nums[i] == nums[i - 1]:
        continue           # same value already tried at this level
\`\`\`

\`i > start\` is doing careful work: it skips duplicates *across siblings* while still allowing the same value deeper in a path.

## Where people slip

- No copy on append.
- No un-choose.
- Panicking about O(2ⁿ). If n ≤ 20, exponential is the *intended* answer. Say "the output itself is exponential in size, so we can't beat it asymptotically" and move on.`,
  },

  {
    id: 'dp',
    name: 'Dynamic Programming',
    glyph: '▦',
    oneLiner: 'Recursion where you stop recomputing the same subproblem.',
    complexity: 'Usually O(n) to O(n·m) once memoised',
    recognise: [
      '"How many ways" / "minimum cost" / "maximum profit"',
      '"Can you reach / partition / make up exactly..."',
      'A recursive brute force that re-solves identical subproblems',
      'Choices at each step, where the best choice depends on the future',
    ],
    template: `from functools import cache

def climb_stairs(n):
    @cache                      # this decorator IS the DP
    def ways(step):
        if step <= 2:
            return max(step, 1)
        return ways(step - 1) + ways(step - 2)
    return ways(n)


def climb_stairs_iterative(n):
    """Same thing bottom-up, O(1) space."""
    prev, curr = 1, 1
    for _ in range(n - 1):
        prev, curr = curr, prev + curr
    return curr`,
    notes: `## Start by writing the brute force

The reliable route into any DP problem, and the one to narrate out loud:

1. **Write the plain recursion.** What's the decision at each step? What's the base case? Ignore efficiency completely.
2. **Notice the repeats.** Draw two levels of the call tree. If the same arguments appear twice, memoisation applies.
3. **Add \`@cache\`.** In Python this is genuinely all top-down DP requires.
4. **Convert to a table**, only if asked or if recursion depth is a risk.

Doing it in this order means you're never staring at a blank screen trying to guess a recurrence. You *derive* it.

## \`functools.cache\` is your friend

\`\`\`python
from functools import cache

@cache
def solve(i, remaining):
    ...
\`\`\`

That decorator turns exponential into polynomial in one line. Arguments must be hashable — so pass indices and tuples, not lists.

Say what it did: "this is top-down DP; the cache collapses the O(2ⁿ) call tree to O(n·k) distinct states." That sentence shows you understand *why* it's faster, not just that it is.

## Naming the state

The hard part of DP isn't the code — it's answering **"what exactly does \`dp[i]\` mean?"** in one sentence.

- \`dp[i]\` = the best answer considering the first \`i\` items
- \`dp[i][j]\` = the best answer using the first \`i\` items with capacity \`j\`

If you can't state it cleanly, you don't have the recurrence yet. Interviewers ask this directly, so practise saying it.

## The classic shapes

**1D, look back one or two** — climbing stairs, house robber, Fibonacci.
\`dp[i] = f(dp[i-1], dp[i-2])\`

**2D grid** — unique paths, edit distance, LCS.
\`dp[i][j] = f(dp[i-1][j], dp[i][j-1], dp[i-1][j-1])\`

**Knapsack** — subset sum, coin change, partition.
For each item, take it or don't:
\`\`\`python
def coin_change(coins, amount):
    INF = float('inf')
    dp = [0] + [INF] * amount            # dp[a] = fewest coins making a
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return -1 if dp[amount] == INF else dp[amount]
\`\`\`

## Space optimisation

If \`dp[i]\` only reads \`dp[i-1]\`, you don't need the whole array — two variables suffice. That's the difference between the two \`climb_stairs\` above: O(n) space versus O(1).

Mention it even if you don't implement it. "I could drop this to O(1) space since I only look back one row" is a strong closing line.

## Where people slip

- Trying to write the table first. Write the recursion, then memoise.
- Wrong base case. Check \`n = 0\` and \`n = 1\` by hand before running anything.
- Using \`@cache\` on a function taking a list. \`TypeError: unhashable\`. Convert to a tuple.
- Deep recursion on large inputs blowing the 1000-frame limit. That's when you go bottom-up.`,
  },

  {
    id: 'intervals',
    name: 'Intervals & Greedy',
    glyph: '▬',
    oneLiner: 'Sort, then make the locally best choice — and justify why it is globally best.',
    complexity: 'Time O(n log n), dominated by the sort',
    recognise: [
      'The input is a list of [start, end] pairs',
      '"Merge overlapping" / "can they attend all meetings" / "how many rooms"',
      '"Maximum number of non-overlapping..."',
      'Scheduling, calendars, or booking',
    ],
    template: `def merge(intervals):
    if not intervals:
        return []
    intervals.sort(key=lambda x: x[0])       # sort by start — almost always step 1
    merged = [intervals[0]]

    for start, end in intervals[1:]:
        if start <= merged[-1][1]:           # overlaps the last one
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
    notes: `## Step one is always sorting

The only real decision is **sort by start, or sort by end?**

- **By start** — merging, inserting, detecting any overlap.
- **By end** — "maximum non-overlapping intervals". Finishing earliest leaves the most room for everything after it. That's the greedy exchange argument, and stating it is the point of the question.

\`\`\`python
def max_non_overlapping(intervals):
    intervals.sort(key=lambda x: x[1])       # by END
    count, last_end = 0, float('-inf')
    for start, end in intervals:
        if start >= last_end:
            count += 1
            last_end = end
    return count
\`\`\`

## Overlap, precisely

Two intervals \`[a, b]\` and \`[c, d]\` overlap when \`a <= d and c <= b\`.

Whether touching endpoints count as overlapping depends on the problem — a meeting ending at 10:00 doesn't conflict with one starting at 10:00, but a covered range might. **Ask.** It's a legitimate clarifying question and it's the difference between \`<\` and \`<=\`.

## Meeting rooms, two ways

"How many rooms do I need?" is really "what's the maximum number of concurrent meetings?"

\`\`\`python
# Sweep line: +1 at each start, -1 at each end, track the running peak
def min_rooms(intervals):
    events = []
    for start, end in intervals:
        events.append((start, 1))
        events.append((end, -1))
    events.sort()                # ends sort before starts at the same time,
                                 # because -1 < 1 — which is what we want
    rooms = peak = 0
    for _, delta in events:
        rooms += delta
        peak = max(peak, rooms)
    return peak
\`\`\`

That tie-break comment is worth understanding: a room freed at 10:00 is reusable at 10:00, so the \`-1\` must be processed first. It falls out of tuple sorting for free.

The alternative is a min-heap of end times — push each meeting's end, pop any that finished before the current start, and the heap size is the room count. Both are O(n log n); mention that you know both exist.

## Greedy needs a justification

Greedy is only correct when the local choice provably doesn't rule out a global optimum. **Do not just say "greedy works here".** Say *why*:

> "Picking the interval that ends earliest is safe, because any solution using a later-ending interval could swap it for this one without conflicting with anything — so there's always an optimal solution containing our choice."

That's an exchange argument. It's short, and it's what they're listening for.

## Where people slip

- Forgetting to sort at all.
- Sorting by the wrong key — by start when the problem wanted earliest finish.
- Mutating \`merged[-1]\` when the intervals are tuples. Tuples are immutable; convert to lists first.`,
  },
];

export const PATTERN_BY_ID = new Map(PATTERNS.map((p) => [p.id, p]));
