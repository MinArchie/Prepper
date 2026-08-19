import type { Problem } from '../lib/types';

/**
 * Every problem carries a runnable test suite. `check(actual, expected, label)`
 * is injected by the runner (see lib/python/harness.ts), so tests read as plain
 * assertions and failures print a readable diff rather than a bare traceback.
 */
export const PROBLEMS: Problem[] = [
  /* --- Two pointers ---------------------------------------------------- */
  {
    id: 'two-sum-sorted',
    title: 'Two Sum II — Sorted Input',
    patternId: 'two-pointers',
    difficulty: 'Easy',
    hook: 'The cleanest demonstration of why sorted input changes everything.',
    statement: `Given a **1-indexed** array of integers \`numbers\` that is already sorted in non-decreasing order, find two numbers that add up to \`target\`.

Return their indices as a list \`[index1, index2]\` where \`index1 < index2\`, **1-indexed**.

There is exactly one solution, and you may not use the same element twice. Solve it using O(1) extra space.`,
    approach: `The O(1) space requirement rules out a hash map, which is the giveaway that this is the two-pointer problem.

Start with \`left\` at the first element and \`right\` at the last — the widest possible pair, and therefore the largest sum available from the ends.

Now reason about the sum:

- **Too small?** The only way to increase it is to move \`left\` right. Moving \`right\` left would only shrink it further. And crucially, every pair \`(left, k)\` for \`k < right\` is *smaller still*, so you discard all of them in one step.
- **Too large?** Symmetric — move \`right\` left.

That "discard a whole row at once" argument is why this is O(n) rather than O(n²), and it's what you should say aloud.

The 1-indexing is a deliberate trip hazard. Add 1 to both indices on the way out.`,
    solution: `def two_sum(numbers, target):
    left, right = 0, len(numbers) - 1

    while left < right:
        total = numbers[left] + numbers[right]
        if total == target:
            return [left + 1, right + 1]   # the problem is 1-indexed
        elif total < target:
            left += 1                      # need a bigger sum
        else:
            right -= 1                     # need a smaller sum

    return []`,
    timeComplexity: 'O(n) — each pointer moves at most n times',
    spaceComplexity: 'O(1) — two integers',
    starter: `def two_sum(numbers, target):
    # numbers is sorted ascending. Return 1-indexed positions.
    pass`,
    tests: `check(two_sum([2, 7, 11, 15], 9), [1, 2], "basic")
check(two_sum([2, 3, 4], 6), [1, 3], "skip the middle")
check(two_sum([-1, 0], -1), [1, 2], "negatives")
check(two_sum([1, 2, 3, 4, 4, 9, 56, 90], 8), [4, 5], "duplicate values")
check(two_sum([0, 0, 3, 4], 0), [1, 2], "zeros")`,
    gotchas: [
      'The answer is 1-indexed — forgetting the +1 is the most common failure.',
      'Use `left < right`, not `<=`, or an element could pair with itself.',
      'O(1) space is required, so a hash map is not an acceptable answer here.',
    ],
    companies: ['Amazon', 'Microsoft', 'Adobe'],
  },

  {
    id: 'valid-palindrome',
    title: 'Valid Palindrome',
    patternId: 'two-pointers',
    difficulty: 'Easy',
    hook: 'Warm-up, but the "ignore non-alphanumeric" clause trips people up live.',
    statement: `Given a string \`s\`, return \`True\` if it reads the same forwards and backwards after converting all uppercase letters to lowercase and removing all non-alphanumeric characters.

Example: \`"A man, a plan, a canal: Panama"\` → \`True\`.`,
    approach: `You could clean the string first and compare it to its reverse — \`cleaned == cleaned[::-1]\`. That's one line and perfectly correct, but it costs O(n) extra space. Say that out loud, then offer the two-pointer version that uses O(1).

Walk from both ends. Before comparing, skip any character that isn't alphanumeric. Then compare case-insensitively.

The subtle bit is the inner skip loops: they need \`left < right\` in their conditions too, otherwise a string of pure punctuation runs the pointers past each other and you index out of range.`,
    solution: `def is_palindrome(s):
    left, right = 0, len(s) - 1

    while left < right:
        # Skip anything that isn't a letter or digit.
        while left < right and not s[left].isalnum():
            left += 1
        while left < right and not s[right].isalnum():
            right -= 1

        if s[left].lower() != s[right].lower():
            return False

        left += 1
        right -= 1

    return True`,
    timeComplexity: 'O(n) — each character is visited at most once',
    spaceComplexity: 'O(1)',
    starter: `def is_palindrome(s):
    pass`,
    tests: `check(is_palindrome("A man, a plan, a canal: Panama"), True, "classic")
check(is_palindrome("race a car"), False, "not a palindrome")
check(is_palindrome(""), True, "empty string")
check(is_palindrome(" "), True, "only a space")
check(is_palindrome(".,"), True, "only punctuation")
check(is_palindrome("0P"), False, "digit vs letter, not equal")
check(is_palindrome("aa"), True, "two chars")`,
    gotchas: [
      'The skip loops need `left < right` too, or `".,"` crashes.',
      '`"0P"` is a real test case — `isalnum()` is True for both, but they differ.',
      '`.isalnum()` covers letters *and* digits; `.isalpha()` would be wrong.',
    ],
    companies: ['Meta', 'Amazon'],
  },

  {
    id: 'container-most-water',
    title: 'Container With Most Water',
    patternId: 'two-pointers',
    difficulty: 'Medium',
    hook: 'The greedy move needs a real justification — that is the whole interview.',
    statement: `You are given an integer array \`height\` of length \`n\`. There are \`n\` vertical lines, where line \`i\` runs from \`(i, 0)\` to \`(i, height[i])\`.

Find two lines that, together with the x-axis, hold the most water. Return that maximum area.

Note that you may not slant the container.`,
    approach: `Area between \`left\` and \`right\` is \`min(height[left], height[right]) * (right - left)\` — bounded by the **shorter** wall.

Start at the widest pair. Every subsequent move makes the container narrower, so the only way to gain is a taller minimum.

Now the key question: which pointer do you move?

**Move the shorter one.** Here's why, and this is the actual answer they want:

Suppose \`height[left] < height[right]\`. Consider keeping \`left\` fixed and trying every other \`right\`. Width only shrinks, and the height is still capped by \`height[left]\` — so no such pair can beat what you already recorded. Every pair involving \`left\` is therefore dead, and you can discard \`left\` entirely.

If you move the taller one instead, you might shrink the minimum *and* the width, which can only be worse.

That eliminate-a-whole-set argument is what makes the greedy provably correct rather than a lucky guess.`,
    solution: `def max_area(height):
    left, right = 0, len(height) - 1
    best = 0

    while left < right:
        width = right - left
        best = max(best, min(height[left], height[right]) * width)

        # Move the shorter wall — it is the binding constraint, and no other
        # pair using it can beat what we just recorded.
        if height[left] < height[right]:
            left += 1
        else:
            right -= 1

    return best`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    starter: `def max_area(height):
    pass`,
    tests: `check(max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]), 49, "classic")
check(max_area([1, 1]), 1, "two bars")
check(max_area([4, 3, 2, 1, 4]), 16, "equal ends")
check(max_area([1, 2, 1]), 2, "peak in the middle")
check(max_area([2, 3, 4, 5, 18, 17, 6]), 17, "tall pair inside")`,
    gotchas: [
      'Height is the *minimum* of the two walls, not the maximum.',
      'When the walls are equal it does not matter which you move — but say so.',
      'Be ready to prove the greedy choice; "it works" is not an answer.',
    ],
    companies: ['Amazon', 'Google', 'Meta'],
  },

  /* --- Sliding window --------------------------------------------------- */
  {
    id: 'longest-unique-substring',
    title: 'Longest Substring Without Repeating Characters',
    patternId: 'sliding-window',
    difficulty: 'Medium',
    hook: 'The single most-asked sliding window question. Know it cold.',
    statement: `Given a string \`s\`, find the length of the longest substring without repeating characters.

\`"abcabcbb"\` → \`3\` (which is \`"abc"\`)
\`"bbbbb"\` → \`1\`
\`"pwwkew"\` → \`3\` (which is \`"wke"\` — note \`"pwke"\` is a *subsequence*, not a substring)`,
    approach: `"Substring" means contiguous, which points at sliding window.

Track the window's characters in a dict of \`char → last index seen\`.

Extend \`right\` one character at a time. If that character is already inside the current window, the window is now invalid — jump \`left\` to just past the previous occurrence.

The important subtlety: \`left = max(left, last[ch] + 1)\`. The \`max\` matters. Without it, a stale entry from *before* the current window drags \`left\` backwards, and you start counting duplicates again. Try \`"abba"\` by hand: at the final \`'a'\`, \`last['a']\` is 0, but \`left\` is already 2. Without the \`max\`, \`left\` snaps back to 1 and you return 3 instead of 2.

That test case is exactly what an interviewer will hand you.`,
    solution: `def length_of_longest_substring(s):
    last_seen = {}        # char -> most recent index
    left = 0
    best = 0

    for right, ch in enumerate(s):
        if ch in last_seen:
            # max() guards against a stale index from before the window.
            left = max(left, last_seen[ch] + 1)

        last_seen[ch] = right
        best = max(best, right - left + 1)

    return best`,
    timeComplexity: 'O(n) — one pass, each character processed once',
    spaceComplexity: 'O(min(n, alphabet size))',
    starter: `def length_of_longest_substring(s):
    pass`,
    tests: `check(length_of_longest_substring("abcabcbb"), 3, "abc")
check(length_of_longest_substring("bbbbb"), 1, "all same")
check(length_of_longest_substring("pwwkew"), 3, "wke")
check(length_of_longest_substring(""), 0, "empty")
check(length_of_longest_substring("abba"), 2, "the stale-index trap")
check(length_of_longest_substring("dvdf"), 3, "vdf")
check(length_of_longest_substring("a"), 1, "single char")`,
    gotchas: [
      '`"abba"` is the test that exposes a missing `max()`. Run it mentally, always.',
      'Substring means contiguous — `"pwke"` is not a valid answer for `"pwwkew"`.',
      'Return the *length*, not the substring, unless asked otherwise.',
    ],
    companies: ['Amazon', 'Google', 'Meta', 'Microsoft', 'Adobe'],
  },

  {
    id: 'max-subarray-sum-k',
    title: 'Maximum Sum Subarray of Size K',
    patternId: 'sliding-window',
    difficulty: 'Easy',
    hook: 'Fixed-size window — no inner while loop at all.',
    statement: `Given an array of integers \`nums\` and an integer \`k\`, find the maximum sum of any contiguous subarray of exactly size \`k\`.

If \`len(nums) < k\`, return \`0\`.`,
    approach: `The window size never changes, so there's no shrink phase — this is the simplest window variant.

Compute the first window's sum directly. Then slide: each step adds the element entering on the right and subtracts the one leaving on the left. That's O(1) per step instead of re-summing k elements.

The naive version re-sums every window for O(n·k). The sliding version is O(n). Stating that difference is the whole point of the question.

Watch the index arithmetic: when \`nums[i]\` enters, the element leaving is \`nums[i - k]\`.`,
    solution: `def max_sum_subarray(nums, k):
    if len(nums) < k or k <= 0:
        return 0

    window = sum(nums[:k])
    best = window

    for i in range(k, len(nums)):
        window += nums[i] - nums[i - k]   # add entering, drop leaving
        best = max(best, window)

    return best`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    starter: `def max_sum_subarray(nums, k):
    pass`,
    tests: `check(max_sum_subarray([2, 1, 5, 1, 3, 2], 3), 9, "5+1+3")
check(max_sum_subarray([2, 3, 4, 1, 5], 2), 7, "3+4")
check(max_sum_subarray([1, 2], 3), 0, "k larger than array")
check(max_sum_subarray([-1, -2, -3], 2), -3, "all negative")
check(max_sum_subarray([5], 1), 5, "single element")`,
    gotchas: [
      'Initialise `best` to the first window, not to 0 — all-negative inputs break otherwise.',
      'The leaving index is `i - k`, not `i - k + 1`.',
    ],
    companies: ['Amazon', 'Goldman Sachs'],
  },

  {
    id: 'min-size-subarray-sum',
    title: 'Minimum Size Subarray Sum',
    patternId: 'sliding-window',
    difficulty: 'Medium',
    hook: 'The "shortest" variant — the record step moves inside the while loop.',
    statement: `Given an array of **positive** integers \`nums\` and a positive integer \`target\`, return the minimal length of a contiguous subarray whose sum is greater than or equal to \`target\`.

If there is no such subarray, return \`0\`.`,
    approach: `This is the mirror image of "longest valid window", and getting the mirror right is the test.

For **longest**, you shrink while the window is *invalid* and record afterwards.
For **shortest**, you shrink while the window is still *valid* and record *before* each shrink.

So: grow \`right\`, adding to the running total. Then, while \`total >= target\`, the current window qualifies — record its length, then shrink from the left to see whether a smaller one still qualifies.

Note the problem guarantees positive integers. That's what makes shrinking sound: removing an element strictly decreases the sum. With negatives allowed this approach collapses and you'd need prefix sums instead.

Use \`float('inf')\` as the initial best so "no answer found" is distinguishable from a real answer of 0.`,
    solution: `def min_subarray_len(target, nums):
    left = 0
    total = 0
    best = float('inf')

    for right, n in enumerate(nums):
        total += n

        # Window is valid — record, then try to make it smaller.
        while total >= target:
            best = min(best, right - left + 1)
            total -= nums[left]
            left += 1

    return 0 if best == float('inf') else best`,
    timeComplexity: 'O(n) — amortised; each pointer moves forward at most n times',
    spaceComplexity: 'O(1)',
    starter: `def min_subarray_len(target, nums):
    pass`,
    tests: `check(min_subarray_len(7, [2, 3, 1, 2, 4, 3]), 2, "[4,3]")
check(min_subarray_len(4, [1, 4, 4]), 1, "single element suffices")
check(min_subarray_len(11, [1, 1, 1, 1, 1, 1, 1, 1]), 0, "impossible")
check(min_subarray_len(15, [1, 2, 3, 4, 5]), 5, "whole array")
check(min_subarray_len(3, [1, 1, 1, 1]), 3, "three ones")`,
    gotchas: [
      'Record *inside* the while loop, before shrinking. This is the classic inversion bug.',
      'Return 0, not `inf`, when nothing qualifies.',
      'The positive-integers guarantee is load-bearing — say why.',
    ],
    companies: ['Amazon', 'Google', 'Meta'],
  },

  /* --- Hashing ---------------------------------------------------------- */
  {
    id: 'two-sum',
    title: 'Two Sum',
    patternId: 'hashing',
    difficulty: 'Easy',
    hook: 'The one everyone starts with. The ordering of lookup vs insert is the real lesson.',
    statement: `Given an array of integers \`nums\` and an integer \`target\`, return the indices of the two numbers that add up to \`target\`.

You may assume exactly one solution exists, and you may not use the same element twice. The array is **not** sorted.`,
    approach: `The brute force is two nested loops, O(n²). Look at what the inner loop actually does: for a fixed \`nums[i]\`, it searches for the value \`target - nums[i]\`.

That's a pure lookup — exactly what a dict does in O(1). Replace the inner loop with a hash map and you get O(n).

Sweep once. At each element, first **ask** whether its complement is already in the map, then **store** the current element.

The order is not stylistic. Store first and \`nums = [3, 5]\`, \`target = 6\` will match 3 against itself and return \`[0, 0]\`. Ask before you store.

You could also sort and use two pointers, but sorting destroys the original indices — which are what the question wants back. Mention that you considered it and rejected it for that reason.`,
    solution: `def two_sum(nums, target):
    seen = {}                       # value -> index

    for i, n in enumerate(nums):
        complement = target - n
        if complement in seen:      # ask BEFORE storing
            return [seen[complement], i]
        seen[n] = i

    return []`,
    timeComplexity: 'O(n) average — dict lookups are O(1) average, O(n) worst case',
    spaceComplexity: 'O(n)',
    starter: `def two_sum(nums, target):
    pass`,
    tests: `check(two_sum([2, 7, 11, 15], 9), [0, 1], "basic")
check(two_sum([3, 2, 4], 6), [1, 2], "not the first element")
check(two_sum([3, 3], 6), [0, 1], "duplicate values")
check(two_sum([-1, -2, -3, -4, -5], -8), [2, 4], "negatives")
check(two_sum([0, 4, 3, 0], 0), [0, 3], "two zeros")`,
    gotchas: [
      'Lookup before insert, or an element pairs with itself.',
      'Say "O(1) *average*" for dict access — the qualifier shows precision.',
      'Sorting loses the indices the question asks for.',
    ],
    companies: ['Amazon', 'Google', 'Microsoft', 'Meta', 'Apple'],
  },

  {
    id: 'group-anagrams',
    title: 'Group Anagrams',
    patternId: 'hashing',
    difficulty: 'Medium',
    hook: 'Teaches the "design a canonical key" move, which generalises widely.',
    statement: `Given an array of strings \`strs\`, group the anagrams together. Return the groups as a list of lists, in any order.

\`["eat", "tea", "tan", "ate", "nat", "bat"]\` → \`[["eat","tea","ate"], ["tan","nat"], ["bat"]]\``,
    approach: `The question is really: **what makes two words the same for our purposes?** Find a value that is identical for anagrams and different for everything else — a canonical form.

Sorting the letters works. \`"eat"\`, \`"tea"\` and \`"ate"\` all sort to \`"aet"\`. Use that as a dict key and group by it.

One Python detail that bites live: \`sorted("eat")\` returns a **list**, and lists are unhashable — they can't be dict keys. Use \`"".join(sorted(word))\` or \`tuple(sorted(word))\`.

Complexity is O(n · k log k) for n words of length k, dominated by sorting each word.

**The follow-up they will ask:** can you avoid the sort? Yes — use a 26-length character count tuple as the key instead. That's O(n · k), better when words are long. Have it ready:

\`\`\`python
key = [0] * 26
for ch in word:
    key[ord(ch) - ord('a')] += 1
groups[tuple(key)].append(word)
\`\`\``,
    solution: `from collections import defaultdict

def group_anagrams(strs):
    groups = defaultdict(list)

    for word in strs:
        # Canonical form: anagrams share it, non-anagrams don't.
        # join() because sorted() gives a list, and lists aren't hashable.
        key = "".join(sorted(word))
        groups[key].append(word)

    return list(groups.values())`,
    timeComplexity: 'O(n · k log k) for n words of average length k',
    spaceComplexity: 'O(n · k)',
    starter: `def group_anagrams(strs):
    pass`,
    tests: `def norm(groups):
    """Order isn't specified, so compare as a sorted set of sorted groups."""
    return sorted(sorted(g) for g in groups)

check(norm(group_anagrams(["eat","tea","tan","ate","nat","bat"])),
      norm([["eat","tea","ate"],["tan","nat"],["bat"]]), "classic")
check(norm(group_anagrams([""])), [[""]], "empty string")
check(norm(group_anagrams(["a"])), [["a"]], "single letter")
check(norm(group_anagrams(["abc","bca","xyz"])), norm([["abc","bca"],["xyz"]]), "two groups")`,
    gotchas: [
      '`sorted(word)` is a list and cannot be a dict key — join it or make it a tuple.',
      '`defaultdict(list)` removes the "if key not in dict" boilerplate.',
      'Be ready for the O(n·k) counting-key follow-up.',
    ],
    companies: ['Amazon', 'Uber', 'Meta', 'Microsoft'],
  },

  {
    id: 'top-k-frequent',
    title: 'Top K Frequent Elements',
    patternId: 'hashing',
    difficulty: 'Medium',
    hook: 'Three valid solutions with different complexities — a discussion question.',
    statement: `Given an integer array \`nums\` and an integer \`k\`, return the \`k\` most frequent elements. You may return the answer in any order.

\`nums = [1,1,1,2,2,3], k = 2\` → \`[1, 2]\``,
    approach: `Count first — \`Counter(nums)\` — then the question becomes "top k of these counts", and there are three answers worth knowing:

1. **Sort the counts**: O(n log n). Simple, usually fine, and you should say it's fine before optimising.
2. **Min-heap of size k**: O(n log k). Better when k is much smaller than n.
3. **Bucket sort**: O(n). The clever one — a count can be at most \`n\`, so make \`n + 1\` buckets indexed by frequency, drop each value into its bucket, then read buckets from the top down.

Bucket sort is the "can you do it in linear time?" answer. The insight that unlocks it: *frequencies are bounded by the array length*, so they can be used directly as array indices. That's counting sort in disguise.

Lead with the sort, name its complexity, then offer the linear version. Showing the progression is worth more than jumping straight to the clever answer.`,
    solution: `from collections import Counter

def top_k_frequent(nums, k):
    counts = Counter(nums)

    # Bucket i holds every value that appears exactly i times.
    # A frequency can never exceed len(nums), so this many buckets is enough.
    buckets = [[] for _ in range(len(nums) + 1)]
    for value, freq in counts.items():
        buckets[freq].append(value)

    result = []
    for freq in range(len(buckets) - 1, 0, -1):   # highest frequency first
        for value in buckets[freq]:
            result.append(value)
            if len(result) == k:
                return result
    return result`,
    timeComplexity: 'O(n) — counting is O(n), and the bucket sweep is O(n)',
    spaceComplexity: 'O(n)',
    starter: `def top_k_frequent(nums, k):
    pass`,
    tests: `check(sorted(top_k_frequent([1,1,1,2,2,3], 2)), [1, 2], "classic")
check(top_k_frequent([1], 1), [1], "single element")
check(sorted(top_k_frequent([1,2], 2)), [1, 2], "k equals distinct count")
check(sorted(top_k_frequent([4,4,4,5,5,6], 2)), [4, 5], "clear ranking")
check(top_k_frequent([3,3,3], 1), [3], "all identical")`,
    gotchas: [
      'Buckets must be size `len(nums) + 1` — a value can appear n times.',
      'Iterate buckets in reverse; forgetting that returns the *least* frequent.',
      'Do not create buckets with `[[]] * n` — that aliases one list n times.',
    ],
    companies: ['Amazon', 'Meta', 'Yelp'],
  },

  {
    id: 'contains-duplicate',
    title: 'Contains Duplicate',
    patternId: 'hashing',
    difficulty: 'Easy',
    hook: 'Trivial, but a good place to practise stating the space tradeoff unprompted.',
    statement: `Given an integer array \`nums\`, return \`True\` if any value appears at least twice, and \`False\` if every element is distinct.`,
    approach: `A set answers "have I seen this?" in O(1) average.

Sweep once, and return \`True\` the moment you meet something already in the set.

The one-liner \`len(set(nums)) != len(nums)\` is equally correct and shorter — but it always builds the whole set, whereas the loop can exit early. On an array whose first two elements are duplicates, the loop stops after two steps.

Worth naming the alternatives, because "what if you can't use extra space?" is the standard follow-up: sorting first makes duplicates adjacent, giving O(n log n) time and O(1) extra space. That's the tradeoff — time for space — and articulating it is the actual point of an easy question like this.`,
    solution: `def contains_duplicate(nums):
    seen = set()

    for n in nums:
        if n in seen:
            return True      # early exit — no need to scan the rest
        seen.add(n)

    return False`,
    timeComplexity: 'O(n) average',
    spaceComplexity: 'O(n) — the tradeoff for linear time',
    starter: `def contains_duplicate(nums):
    pass`,
    tests: `check(contains_duplicate([1, 2, 3, 1]), True, "duplicate at the end")
check(contains_duplicate([1, 2, 3, 4]), False, "all distinct")
check(contains_duplicate([]), False, "empty")
check(contains_duplicate([1, 1]), True, "immediate duplicate")
check(contains_duplicate([-1, 0, 1, -1]), True, "negatives")`,
    gotchas: [
      'Use a set, not a list — `in` on a list is O(n) and makes this O(n²).',
      'Have the sort-based O(1)-space alternative ready for the follow-up.',
    ],
    companies: ['Amazon', 'Apple'],
  },

  /* --- Binary search ---------------------------------------------------- */
  {
    id: 'binary-search-basic',
    title: 'Binary Search',
    patternId: 'binary-search',
    difficulty: 'Easy',
    hook: 'Get the template right here and four harder problems come free.',
    statement: `Given a sorted array of distinct integers \`nums\` and a \`target\`, return the index of \`target\` if it exists, otherwise \`-1\`.

You must write an algorithm with O(log n) runtime.`,
    approach: `Use the half-open boundary template rather than the \`lo <= hi\` version — it generalises to "first occurrence" and "last occurrence" without rewriting anything.

\`hi\` starts at \`len(nums)\`, one past the end. The invariant: *everything before \`lo\` is known too small, everything from \`hi\` on is known not-too-small.* The loop shrinks that unknown middle until it's empty, and \`lo\` lands exactly on the boundary.

When the loop ends, \`lo\` is the insertion point. Check whether the element actually sitting there equals the target — guarding with \`lo < len(nums)\` first, because the boundary can legitimately be past the end.

The termination argument matters: when \`nums[mid] < target\` you set \`lo = mid + 1\`, which strictly advances. In the other branch \`hi = mid\`, and since \`mid < hi\` always holds, that strictly shrinks. The range always gets smaller, so it terminates.`,
    solution: `def search(nums, target):
    lo, hi = 0, len(nums)      # half-open: hi is one past the last candidate

    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1       # mid is too small, discard it
        else:
            hi = mid           # mid might be the answer, keep it in range

    # lo is now the insertion point.
    return lo if lo < len(nums) and nums[lo] == target else -1`,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    starter: `def search(nums, target):
    pass`,
    tests: `check(search([-1, 0, 3, 5, 9, 12], 9), 4, "found")
check(search([-1, 0, 3, 5, 9, 12], 2), -1, "absent")
check(search([5], 5), 0, "single, found")
check(search([5], -5), -1, "single, absent")
check(search([], 1), -1, "empty array")
check(search([1, 2, 3, 4, 5], 1), 0, "first element")
check(search([1, 2, 3, 4, 5], 5), 4, "last element")`,
    gotchas: [
      '`hi = len(nums)`, not `len(nums) - 1`, in the half-open form.',
      'Check `lo < len(nums)` before indexing — the boundary can be past the end.',
      'Mixing `lo = mid` with `lo < hi` gives an infinite loop.',
    ],
    companies: ['Amazon', 'Microsoft'],
  },

  {
    id: 'search-rotated',
    title: 'Search in Rotated Sorted Array',
    patternId: 'binary-search',
    difficulty: 'Medium',
    hook: 'The insight: one half is always still sorted. Find which.',
    statement: `An ascending sorted array of distinct integers was rotated at some unknown pivot. For example \`[0,1,2,4,5,6,7]\` might become \`[4,5,6,7,0,1,2]\`.

Given the rotated array \`nums\` and a \`target\`, return its index, or \`-1\`. Runtime must be O(log n).`,
    approach: `Binary search seems impossible because the array isn't sorted — but here's the observation that saves it:

**However you split a rotated sorted array at any midpoint, at least one half is still properly sorted.**

So at each step:

1. Compare \`nums[lo]\` to \`nums[mid]\`. If \`nums[lo] <= nums[mid]\`, the left half is sorted; otherwise the right half is.
2. In whichever half *is* sorted, you can check the target's range with a simple comparison.
3. If the target falls in that sorted range, search there. Otherwise search the other half.

Each step still halves the space, so it stays O(log n).

Use the inclusive \`lo <= hi\` form here — you're returning a found index, not a boundary, and the standard formulation reads more clearly.

Note \`nums[lo] <= nums[mid]\` uses \`<=\`, not \`<\`. When \`lo == mid\` (a two-element range) they're the same element, and \`<\` would misclassify the half.`,
    solution: `def search(nums, target):
    lo, hi = 0, len(nums) - 1

    while lo <= hi:
        mid = (lo + hi) // 2

        if nums[mid] == target:
            return mid

        if nums[lo] <= nums[mid]:          # left half is sorted
            if nums[lo] <= target < nums[mid]:
                hi = mid - 1               # target is inside the sorted left
            else:
                lo = mid + 1
        else:                              # right half is sorted
            if nums[mid] < target <= nums[hi]:
                lo = mid + 1               # target is inside the sorted right
            else:
                hi = mid - 1

    return -1`,
    timeComplexity: 'O(log n)',
    spaceComplexity: 'O(1)',
    starter: `def search(nums, target):
    pass`,
    tests: `check(search([4,5,6,7,0,1,2], 0), 4, "in the rotated part")
check(search([4,5,6,7,0,1,2], 3), -1, "absent")
check(search([1], 0), -1, "single, absent")
check(search([1], 1), 0, "single, found")
check(search([3,1], 1), 1, "two elements rotated")
check(search([5,1,3], 3), 2, "small rotation")
check(search([1,2,3,4,5], 4), 3, "not actually rotated")`,
    gotchas: [
      '`nums[lo] <= nums[mid]` needs `<=` — with `<`, two-element ranges break.',
      'The range checks are half-open on the mid side to avoid re-testing it.',
      'Duplicates change the problem — it degrades to O(n). Ask if they are possible.',
    ],
    companies: ['Amazon', 'Meta', 'Google', 'Microsoft'],
  },

  {
    id: 'koko-bananas',
    title: 'Koko Eating Bananas',
    patternId: 'binary-search',
    difficulty: 'Medium',
    hook: 'Binary search on the *answer* — the version that separates candidates.',
    statement: `Koko has \`piles\` of bananas and \`h\` hours before the guards return. Each hour she picks one pile and eats up to \`k\` bananas from it; if the pile has fewer than \`k\` left, she eats it all and stops for that hour.

Return the minimum integer \`k\` such that she finishes every pile within \`h\` hours.`,
    approach: `There is no sorted array to search here, which is exactly why it's a good question. You binary search the **space of possible answers**.

Two things make it work:

**Feasibility is checkable.** For a given speed \`k\`, hours needed is \`sum(ceil(pile / k))\`. That's one O(n) pass.

**Feasibility is monotonic.** If speed 10 finishes in time, so does 11. So the feasible speeds form a contiguous upper range, and you're looking for its lower boundary — which is exactly what binary search finds.

Bounds, and justify them out loud:
- \`lo = 1\` — she must eat something.
- \`hi = max(piles)\` — at that speed every pile takes exactly one hour, which is \`len(piles)\` hours, the fastest possible. Going higher never helps.

For the ceiling division, prefer \`-(-pile // k)\` or \`math.ceil\`. Avoid float division — it loses precision on large integers, and interviewers notice.`,
    solution: `def min_eating_speed(piles, h):
    def hours_needed(k):
        # -(-a // b) is integer ceiling division: exact, no floats.
        return sum(-(-pile // k) for pile in piles)

    lo, hi = 1, max(piles)     # 1: must eat something. max: one pile per hour.

    while lo < hi:
        mid = (lo + hi) // 2
        if hours_needed(mid) <= h:
            hi = mid           # fast enough — try slower
        else:
            lo = mid + 1       # too slow

    return lo`,
    timeComplexity: 'O(n log m) — n piles, m = max pile size',
    spaceComplexity: 'O(1)',
    starter: `def min_eating_speed(piles, h):
    pass`,
    tests: `check(min_eating_speed([3, 6, 7, 11], 8), 4, "classic")
check(min_eating_speed([30, 11, 23, 4, 20], 5), 30, "one pile per hour")
check(min_eating_speed([30, 11, 23, 4, 20], 6), 23, "slightly more time")
check(min_eating_speed([1], 1), 1, "single pile")
check(min_eating_speed([1000000000], 2), 500000000, "large numbers")`,
    gotchas: [
      'Use integer ceiling division; floats lose precision at 10⁹.',
      '`lo = 1`, never 0 — dividing by zero speed.',
      'Justify `hi = max(piles)`; guessing a bound is a weak answer.',
    ],
    companies: ['Google', 'Amazon', 'Meta'],
  },

  /* --- Prefix sums ------------------------------------------------------ */
  {
    id: 'subarray-sum-k',
    title: 'Subarray Sum Equals K',
    patternId: 'prefix-sum',
    difficulty: 'Medium',
    hook: 'Looks like sliding window. Is not, because of negatives. Know why.',
    statement: `Given an array of integers \`nums\` (which **may contain negatives**) and an integer \`k\`, return the total number of contiguous subarrays whose sum equals \`k\`.

\`nums = [1, 1, 1], k = 2\` → \`2\``,
    approach: `First, rule out sliding window, and say why: with negative numbers, extending a window can *decrease* the sum, so "shrink while too big" is no longer valid reasoning. That observation alone earns credit.

Now the prefix-sum identity:

\`\`\`
sum(i..j) = prefix[j+1] - prefix[i]
\`\`\`

You want that to equal \`k\`. Rearranged:

\`\`\`
prefix[i] = prefix[j+1] - k
\`\`\`

So as you sweep and maintain a running prefix, the question at each position is: **how many earlier prefixes equalled \`running - k\`?** A dict of prefix value → how many times seen answers that in O(1).

\`seen[0] = 1\` seeds the empty prefix. Without it you miss every subarray starting at index 0 — and that bug survives small test cases, which is what makes it dangerous.

Count, don't just check existence: the same prefix value can occur many times and each one is a distinct valid subarray.`,
    solution: `from collections import defaultdict

def subarray_sum(nums, k):
    seen = defaultdict(int)
    seen[0] = 1          # the empty prefix — needed for subarrays from index 0
    running = 0
    count = 0

    for n in nums:
        running += n
        # Every earlier prefix equal to (running - k) closes a subarray here.
        count += seen[running - k]
        seen[running] += 1

    return count`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n)',
    starter: `def subarray_sum(nums, k):
    pass`,
    tests: `check(subarray_sum([1, 1, 1], 2), 2, "overlapping pairs")
check(subarray_sum([1, 2, 3], 3), 2, "[1,2] and [3]")
check(subarray_sum([1], 0), 0, "no zero-sum subarray")
check(subarray_sum([-1, -1, 1], 0), 1, "negatives")
check(subarray_sum([1, -1, 0], 0), 3, "zeros and cancellation")
check(subarray_sum([3, 4, 7, 2, -3, 1, 4, 2], 7), 4, "mixed signs")`,
    gotchas: [
      '`seen[0] = 1` is mandatory. Miss it and subarrays starting at index 0 vanish.',
      'Count occurrences, not just presence.',
      'Explain why sliding window fails here — it is half the question.',
    ],
    companies: ['Meta', 'Amazon', 'Google'],
  },

  {
    id: 'product-except-self',
    title: 'Product of Array Except Self',
    patternId: 'prefix-sum',
    difficulty: 'Medium',
    hook: 'No division allowed — which forces the prefix/suffix insight.',
    statement: `Given an integer array \`nums\`, return an array \`answer\` where \`answer[i]\` is the product of all elements of \`nums\` **except** \`nums[i]\`.

You must solve it in O(n) **without using division**, and the output array does not count toward extra space.`,
    approach: `The obvious move — total product divided by \`nums[i]\` — is banned, and would break on zeros anyway. That restriction is pointing you somewhere.

Rewrite the target: the product of everything except \`i\` is

\`\`\`
(product of everything left of i) × (product of everything right of i)
\`\`\`

Both are prefix products, one from each direction. So:

1. Sweep left to right, writing the running product of everything *before* \`i\` into \`answer[i]\`.
2. Sweep right to left, multiplying \`answer[i]\` by the running product of everything *after* \`i\`.

Two passes, O(n), no division.

The neat part is space: you don't need separate prefix and suffix arrays. Build the prefix products directly into \`answer\`, then fold the suffix in during the second sweep using a single variable. Since the output doesn't count, that's O(1) extra space — and it's the answer to "can you do better?".`,
    solution: `def product_except_self(nums):
    n = len(nums)
    answer = [1] * n

    # Pass 1: answer[i] = product of everything to the LEFT of i.
    prefix = 1
    for i in range(n):
        answer[i] = prefix
        prefix *= nums[i]

    # Pass 2: fold in the product of everything to the RIGHT of i.
    suffix = 1
    for i in range(n - 1, -1, -1):
        answer[i] *= suffix
        suffix *= nums[i]

    return answer`,
    timeComplexity: 'O(n) — two passes',
    spaceComplexity: 'O(1) extra, excluding the output array',
    starter: `def product_except_self(nums):
    pass`,
    tests: `check(product_except_self([1, 2, 3, 4]), [24, 12, 8, 6], "classic")
check(product_except_self([-1, 1, 0, -3, 3]), [0, 0, 9, 0, 0], "contains a zero")
check(product_except_self([2, 3]), [3, 2], "two elements")
check(product_except_self([0, 0]), [0, 0], "two zeros")
check(product_except_self([1, 1, 1]), [1, 1, 1], "all ones")`,
    gotchas: [
      'Write `answer[i]` *before* updating the running product, not after.',
      'Zeros are the reason division fails — mention it even though it is banned.',
      'The second loop must run in reverse: `range(n - 1, -1, -1)`.',
    ],
    companies: ['Amazon', 'Meta', 'Microsoft', 'Apple'],
  },

  /* --- Stack ------------------------------------------------------------ */
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses',
    patternId: 'stack',
    difficulty: 'Easy',
    hook: 'Two failure modes, and candidates routinely handle only one.',
    statement: `Given a string \`s\` containing only \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine whether the input is valid.

Valid means: every bracket is closed by the same type, and closed in the correct order.`,
    approach: `Nesting is the signal for a stack. The most recently opened bracket must be the first one closed — last in, first out.

Push openers. On a closer, pop and check the types match.

There are **two** ways to be invalid, and missing the second is the classic mistake:

1. A closer arrives with an empty stack, or the popped opener is the wrong type. → \`return False\` immediately.
2. The string ends with brackets still on the stack — unclosed openers. → this is why the final line is \`return not stack\`, not \`return True\`.

Test \`"("\` against your code. If it returns \`True\`, you've hit failure mode 2.

A dict mapping closers to their openers keeps this tidy and makes membership testing (\`ch in pairs\`) the way you distinguish a closer from an opener.`,
    solution: `def is_valid(s):
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []

    for ch in s:
        if ch in pairs:                          # it's a closer
            if not stack or stack.pop() != pairs[ch]:
                return False                     # nothing to match, or mismatch
        else:                                    # it's an opener
            stack.append(ch)

    return not stack                             # leftovers mean unclosed`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(n) — worst case all openers',
    starter: `def is_valid(s):
    pass`,
    tests: `check(is_valid("()"), True, "simple pair")
check(is_valid("()[]{}"), True, "sequential")
check(is_valid("(]"), False, "type mismatch")
check(is_valid("([)]"), False, "wrong order")
check(is_valid("{[]}"), True, "nested")
check(is_valid("("), False, "unclosed opener")
check(is_valid(")"), False, "closer with empty stack")
check(is_valid(""), True, "empty string")`,
    gotchas: [
      '`return not stack`, not `return True`. `"("` must be False.',
      'Check `if not stack` before popping, or `")"` raises IndexError.',
      'Empty string is valid.',
    ],
    companies: ['Amazon', 'Google', 'Microsoft', 'Meta'],
  },

  {
    id: 'daily-temperatures',
    title: 'Daily Temperatures',
    patternId: 'stack',
    difficulty: 'Medium',
    hook: 'The monotonic stack, in its most readable form.',
    statement: `Given an array \`temperatures\`, return an array \`answer\` where \`answer[i]\` is the number of days you have to wait after day \`i\` to get a warmer temperature. If there is no future day that is warmer, put \`0\`.

\`[73,74,75,71,69,72,76,73]\` → \`[1,1,4,2,1,1,0,0]\``,
    approach: `Brute force is: for each day, scan forward until you find something warmer. O(n²).

The monotonic stack insight: hold days that are **still waiting** for a warmer day. Keep them in decreasing temperature order.

When a new temperature arrives, it resolves every waiting day that is cooler than it — so pop them all and record the distance. Then push the new day, which becomes the newest waiter.

Store **indices**, not temperatures, because the answer is a distance and you need \`i - popped_index\`.

The amortised argument is the follow-up question: there's a while inside a for, but every index is pushed exactly once and popped at most once. That's 2n operations total, so **O(n)**.

Anything still on the stack at the end never found a warmer day — pre-filling the answer with zeros handles those with no extra code.`,
    solution: `def daily_temperatures(temperatures):
    answer = [0] * len(temperatures)
    stack = []                              # indices, temperatures decreasing

    for i, temp in enumerate(temperatures):
        # This temperature resolves every cooler day still waiting.
        while stack and temperatures[stack[-1]] < temp:
            prev = stack.pop()
            answer[prev] = i - prev
        stack.append(i)

    # Whatever is left never warmed up — already 0.
    return answer`,
    timeComplexity: 'O(n) amortised — each index pushed and popped once',
    spaceComplexity: 'O(n)',
    starter: `def daily_temperatures(temperatures):
    pass`,
    tests: `check(daily_temperatures([73,74,75,71,69,72,76,73]), [1,1,4,2,1,1,0,0], "classic")
check(daily_temperatures([30,40,50,60]), [1,1,1,0], "strictly increasing")
check(daily_temperatures([60,50,40,30]), [0,0,0,0], "strictly decreasing")
check(daily_temperatures([30,60,90]), [1,1,0], "short")
check(daily_temperatures([50]), [0], "single day")
check(daily_temperatures([50,50,50]), [0,0,0], "all equal")`,
    gotchas: [
      'Store indices, not temperatures — you need the distance.',
      'Use `<` not `<=`, or equal temperatures wrongly count as warmer.',
      'Pre-fill with 0 so leftover stack entries need no special handling.',
    ],
    companies: ['Amazon', 'Google', 'Meta'],
  },

  {
    id: 'min-stack',
    title: 'Min Stack',
    patternId: 'stack',
    difficulty: 'Medium',
    hook: 'A design question — the trick is realising you can store pairs.',
    statement: `Design a stack supporting \`push\`, \`pop\`, \`top\` and \`get_min\`, all in **O(1)** time.

Implement the class \`MinStack\` with methods \`push(val)\`, \`pop()\`, \`top()\` and \`get_min()\`.`,
    approach: `\`get_min\` in O(1) is the whole problem. Scanning the stack is O(n), and keeping a single \`min\` variable fails: when you pop that minimum, you have no idea what the new minimum is.

The fix: **store the minimum-so-far alongside each element.**

Each stack entry becomes \`(value, min_at_this_point)\`. When pushing, the new minimum is \`min(val, current_min)\`. Popping discards both together — and the entry now on top already carries the correct minimum for that state.

Every operation is a single list append or pop. O(1) across the board, O(n) space.

The follow-up: "can you use less space?" Yes — keep a second stack that only pushes when a *new* minimum arrives, and pops only when the popped value equals the current minimum. Same worst case, better in practice. Careful with duplicate minimums there; the standard bug is popping the min-stack when you shouldn't.`,
    solution: `class MinStack:
    def __init__(self):
        # Each entry: (value, minimum of everything at or below this point)
        self.stack = []

    def push(self, val):
        current_min = val if not self.stack else min(val, self.stack[-1][1])
        self.stack.append((val, current_min))

    def pop(self):
        return self.stack.pop()[0]

    def top(self):
        return self.stack[-1][0]

    def get_min(self):
        return self.stack[-1][1]`,
    timeComplexity: 'O(1) for every operation',
    spaceComplexity: 'O(n)',
    starter: `class MinStack:
    def __init__(self):
        pass

    def push(self, val):
        pass

    def pop(self):
        pass

    def top(self):
        pass

    def get_min(self):
        pass`,
    tests: `s = MinStack()
s.push(-2); s.push(0); s.push(-3)
check(s.get_min(), -3, "min after three pushes")
s.pop()
check(s.top(), 0, "top after pop")
check(s.get_min(), -2, "min restored after popping the minimum")

t = MinStack()
t.push(5)
check(t.get_min(), 5, "single element")
t.push(5)
t.pop()
check(t.get_min(), 5, "duplicate minimums")

u = MinStack()
for v in [3, 1, 4, 1, 5]:
    u.push(v)
check(u.get_min(), 1, "min with duplicates present")
u.pop()
check(u.get_min(), 1, "still 1 after popping the 5")`,
    gotchas: [
      'A single `min` variable is wrong — popping the minimum loses the next one.',
      'Duplicate minimums break naive two-stack implementations.',
      'State that space is O(n) up front; they will ask.',
    ],
    companies: ['Amazon', 'Google', 'Bloomberg'],
  },

  /* --- Linked list ------------------------------------------------------ */
  {
    id: 'reverse-linked-list',
    title: 'Reverse Linked List',
    patternId: 'linked-list',
    difficulty: 'Easy',
    hook: 'Four lines you should be able to write without thinking.',
    statement: `Given the head of a singly linked list, reverse it and return the new head.

A \`ListNode\` has \`.val\` and \`.next\`.`,
    approach: `Three pointers, and the order inside the loop is everything.

\`prev\` trails behind, \`curr\` is where you are, \`nxt\` holds the rest of the list.

1. **Save** \`curr.next\` into \`nxt\` — you're about to overwrite it, and without this you lose the entire remainder of the list.
2. **Flip** \`curr.next = prev\`.
3. **Advance** both: \`prev = curr\`, \`curr = nxt\`.

Return \`prev\`. When the loop exits, \`curr\` is \`None\` and \`prev\` is the last node you processed — the new head. Returning \`curr\` returns \`None\`, which is the standard slip.

If you're asked for the recursive version, it's shorter but O(n) stack space — worth naming that as the tradeoff:

\`\`\`python
def reverse(head):
    if not head or not head.next:
        return head
    new_head = reverse(head.next)
    head.next.next = head
    head.next = None
    return new_head
\`\`\`

Draw three nodes on the whiteboard and step through once. That's faster than trying to hold it in your head.`,
    solution: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def reverse_list(head):
    prev = None
    curr = head

    while curr:
        nxt = curr.next     # save before destroying the link
        curr.next = prev    # flip the pointer
        prev = curr         # advance prev
        curr = nxt          # advance curr

    return prev             # prev is the new head, NOT curr`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1) iterative, O(n) recursive',
    starter: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def reverse_list(head):
    pass`,
    tests: `def build(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

check(to_list(reverse_list(build([1,2,3,4,5]))), [5,4,3,2,1], "five nodes")
check(to_list(reverse_list(build([1,2]))), [2,1], "two nodes")
check(to_list(reverse_list(build([1]))), [1], "single node")
check(to_list(reverse_list(None)), [], "empty list")`,
    gotchas: [
      'Return `prev`, not `curr`. `curr` is None when the loop ends.',
      'Save `curr.next` before overwriting it.',
      'Handle `head is None` — the loop does this naturally, but check.',
    ],
    companies: ['Amazon', 'Microsoft', 'Apple', 'Google'],
  },

  {
    id: 'linked-list-cycle',
    title: 'Linked List Cycle',
    patternId: 'linked-list',
    difficulty: 'Easy',
    hook: 'Floyd\'s algorithm — and be ready to prove why they must meet.',
    statement: `Given the head of a linked list, return \`True\` if the list has a cycle in it.

Solve it using O(1) memory.`,
    approach: `A hash set of visited nodes works and is O(n) space. Say that first — it's a legitimate answer and shows you can produce *something* — then give the O(1) version, which is what the constraint is asking for.

**Floyd's tortoise and hare.** \`slow\` advances one node per step, \`fast\` advances two. If there's a cycle, they eventually collide. If \`fast\` reaches the end, there isn't one.

**Why must they meet?** This is the follow-up. Once both pointers are inside the loop, \`fast\` closes the gap on \`slow\` by exactly one position per step. A gap that decreases by one each step must reach zero — \`fast\` can't leap over \`slow\` without landing on it. That's the proof, and it's short enough to say aloud.

The loop guard \`while fast and fast.next\` is load-bearing: \`fast.next.next\` needs both to exist. On an even-length acyclic list, \`fast\` lands exactly on \`None\`; on an odd-length one, \`fast.next\` is \`None\`. The guard covers both.

Compare with \`is\`, not \`==\` — you want the same object, not equal values.`,
    solution: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def has_cycle(head):
    slow = fast = head

    while fast and fast.next:      # both checks needed for fast.next.next
        slow = slow.next
        fast = fast.next.next
        if slow is fast:           # identity, not equality
            return True

    return False                   # fast ran off the end — no cycle`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    starter: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def has_cycle(head):
    pass`,
    tests: `def build_with_cycle(values, pos):
    """pos = index the tail links back to, or -1 for no cycle."""
    if not values:
        return None
    nodes = [ListNode(v) for v in values]
    for i in range(len(nodes) - 1):
        nodes[i].next = nodes[i + 1]
    if pos >= 0:
        nodes[-1].next = nodes[pos]
    return nodes[0]

check(has_cycle(build_with_cycle([3,2,0,-4], 1)), True, "cycle at index 1")
check(has_cycle(build_with_cycle([1,2], 0)), True, "two-node cycle")
check(has_cycle(build_with_cycle([1], -1)), False, "single node, no cycle")
check(has_cycle(build_with_cycle([1,2,3,4], -1)), False, "no cycle, even length")
check(has_cycle(build_with_cycle([1,2,3], -1)), False, "no cycle, odd length")
check(has_cycle(None), False, "empty list")
check(has_cycle(build_with_cycle([1], 0)), True, "self loop")`,
    gotchas: [
      '`while fast and fast.next` — both, or you get a NoneType error.',
      'Use `is` for node identity.',
      'Know the gap-shrinks-by-one proof; it is the standard follow-up.',
    ],
    companies: ['Amazon', 'Microsoft', 'Bloomberg'],
  },

  {
    id: 'merge-two-sorted-lists',
    title: 'Merge Two Sorted Lists',
    patternId: 'linked-list',
    difficulty: 'Easy',
    hook: 'The dummy-head trick, which removes an entire class of edge cases.',
    statement: `You are given the heads of two sorted linked lists \`list1\` and \`list2\`.

Splice them together into one sorted list and return its head. The result should be made by reusing the existing nodes.`,
    approach: `Standard merge, like the merge step of merge sort. Walk both lists, always attaching the smaller head.

The technique that makes this clean is the **dummy head**: create a throwaway node, build the result after it, and return \`dummy.next\` at the end.

Without it, you need a special case for the very first node — "is the result list empty yet?" — checked on every iteration. That branch is where the bug goes. With the dummy, there's always a node to attach to.

At the end, at most one list has anything left, and it's already sorted and already correctly linked — so attach it wholesale rather than looping. \`tail.next = list1 or list2\` does this in one line: Python's \`or\` returns the first truthy operand, and \`None\` is falsy.

Use \`<=\` rather than \`<\` for the comparison. It keeps the merge stable, which matters when equal values carry different payloads.`,
    solution: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def merge_two_lists(list1, list2):
    dummy = ListNode()      # throwaway head — removes the "first node" branch
    tail = dummy

    while list1 and list2:
        if list1.val <= list2.val:      # <= keeps the merge stable
            tail.next = list1
            list1 = list1.next
        else:
            tail.next = list2
            list2 = list2.next
        tail = tail.next

    # At most one list has nodes left, already sorted. Attach it whole.
    tail.next = list1 or list2

    return dummy.next`,
    timeComplexity: 'O(n + m)',
    spaceComplexity: 'O(1) — nodes are relinked, not copied',
    starter: `class ListNode:
    def __init__(self, val=0, next=None):
        self.val = val
        self.next = next


def merge_two_lists(list1, list2):
    pass`,
    tests: `def build(values):
    head = None
    for v in reversed(values):
        head = ListNode(v, head)
    return head

def to_list(head):
    out = []
    while head:
        out.append(head.val)
        head = head.next
    return out

check(to_list(merge_two_lists(build([1,2,4]), build([1,3,4]))), [1,1,2,3,4,4], "classic")
check(to_list(merge_two_lists(None, None)), [], "both empty")
check(to_list(merge_two_lists(None, build([0]))), [0], "one empty")
check(to_list(merge_two_lists(build([5]), build([1,2,3]))), [1,2,3,5], "very uneven")
check(to_list(merge_two_lists(build([1,1]), build([1,1]))), [1,1,1,1], "all equal")`,
    gotchas: [
      'Return `dummy.next`, not `dummy`.',
      '`tail.next = list1 or list2` handles the leftover tail in one line.',
      'Advance `tail` every iteration or you overwrite your own work.',
    ],
    companies: ['Amazon', 'Apple', 'Microsoft'],
  },

  /* --- Trees ------------------------------------------------------------ */
  {
    id: 'max-depth-tree',
    title: 'Maximum Depth of Binary Tree',
    patternId: 'trees',
    difficulty: 'Easy',
    hook: 'The three-question DFS skeleton in its purest form.',
    statement: `Given the root of a binary tree, return its maximum depth — the number of nodes along the longest path from the root down to a leaf.`,
    approach: `Answer the three DFS questions:

1. **Base case?** An empty tree has depth 0.
2. **What do the children give me?** The max depth of each subtree.
3. **How do I combine?** Take the larger, add 1 for myself.

That's the entire solution: \`1 + max(left, right)\`.

Every recursive tree problem has this shape. Only step 3 changes — sum of nodes is \`root.val + left + right\`, count of leaves is \`left + right\` with a leaf base case. Recognising the shared skeleton is what makes tree questions fast.

**Complexity, stated precisely:** O(n) time since every node is visited once. Space is **O(h)** for the recursion stack, where h is the height — O(log n) if balanced, O(n) if the tree degenerates into a chain. Say it that way; "O(n) space" alone is imprecise and "O(log n)" alone is wrong.

The BFS alternative counts levels and uses O(w) space for the widest level. Mention it if they ask about avoiding recursion.`,
    solution: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(root):
    if not root:                    # base case
        return 0
    return 1 + max(max_depth(root.left), max_depth(root.right))`,
    timeComplexity: 'O(n) — every node visited once',
    spaceComplexity: 'O(h) — O(log n) balanced, O(n) worst case',
    starter: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def max_depth(root):
    pass`,
    tests: `def build(values):
    """Level-order list with None for gaps -> tree."""
    if not values:
        return None
    nodes = [TreeNode(v) if v is not None else None for v in values]
    kids = nodes[1:][::-1]
    for node in nodes:
        if node:
            if kids:
                node.left = kids.pop()
            if kids:
                node.right = kids.pop()
    return nodes[0]

check(max_depth(build([3,9,20,None,None,15,7])), 3, "classic")
check(max_depth(build([1,None,2])), 2, "right-skewed")
check(max_depth(None), 0, "empty tree")
check(max_depth(build([1])), 1, "single node")
check(max_depth(build([1,2,3,4,5])), 3, "balanced-ish")`,
    gotchas: [
      'Say "O(h) space", then explain what h is in the best and worst case.',
      'The base case returns 0, not 1.',
      'Python\'s 1000-frame recursion limit is real for skewed trees.',
    ],
    companies: ['Amazon', 'Google', 'LinkedIn'],
  },

  {
    id: 'level-order-traversal',
    title: 'Binary Tree Level Order Traversal',
    patternId: 'trees',
    difficulty: 'Medium',
    hook: 'The `len(queue)` snapshot is the entire trick.',
    statement: `Given the root of a binary tree, return the values of its nodes level by level, from left to right, as a list of lists.

\`[3,9,20,null,null,15,7]\` → \`[[3], [9,20], [15,7]]\``,
    approach: `"Level by level" means BFS with a queue.

The one line that makes it work: \`for _ in range(len(queue))\`.

You snapshot the queue's length **before** the inner loop starts. That's exactly the number of nodes on the current level. As you process them you push their children, growing the queue — but the inner loop only runs the snapshotted number of times, so it stops precisely at the level boundary.

Drop that snapshot and every level merges into one flat list. It's the most common BFS bug.

Use \`collections.deque\`. A plain list's \`pop(0)\` is O(n) because it shifts every remaining element, which silently turns your O(n) traversal into O(n²). On a large tree that's a timeout, and it's the kind of thing interviewers watch for.

Space is O(w) where w is the widest level — for a complete tree that's n/2, so O(n).`,
    solution: `from collections import deque


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def level_order(root):
    if not root:
        return []

    levels = []
    queue = deque([root])

    while queue:
        level = []
        # Snapshot the size BEFORE the loop — this is the level boundary.
        for _ in range(len(queue)):
            node = queue.popleft()
            level.append(node.val)
            if node.left:
                queue.append(node.left)
            if node.right:
                queue.append(node.right)
        levels.append(level)

    return levels`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(w) — the widest level, up to n/2',
    starter: `from collections import deque


class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def level_order(root):
    pass`,
    tests: `def build(values):
    if not values:
        return None
    nodes = [TreeNode(v) if v is not None else None for v in values]
    kids = nodes[1:][::-1]
    for node in nodes:
        if node:
            if kids:
                node.left = kids.pop()
            if kids:
                node.right = kids.pop()
    return nodes[0]

check(level_order(build([3,9,20,None,None,15,7])), [[3],[9,20],[15,7]], "classic")
check(level_order(build([1])), [[1]], "single node")
check(level_order(None), [], "empty tree")
check(level_order(build([1,2,3,4,5,6,7])), [[1],[2,3],[4,5,6,7]], "complete tree")`,
    gotchas: [
      '`for _ in range(len(queue))` — without it, levels merge.',
      'Use `deque`; `list.pop(0)` is O(n).',
      'Return `[]` for an empty tree, not `[[]]`.',
    ],
    companies: ['Amazon', 'Microsoft', 'Meta', 'LinkedIn'],
  },

  {
    id: 'validate-bst',
    title: 'Validate Binary Search Tree',
    patternId: 'trees',
    difficulty: 'Medium',
    hook: 'The obvious local check is wrong, and the counterexample is the interview.',
    statement: `Given the root of a binary tree, determine whether it is a valid binary search tree.

Valid means: every node's left subtree contains **only** values less than the node, every node's right subtree contains **only** values greater, and both subtrees are themselves valid BSTs.`,
    approach: `The tempting solution is to check \`left.val < root.val < right.val\` at each node. **This is wrong**, and knowing why is the entire point of the question.

Counterexample: root 5, left child 1, right child 4, where 4 has children 3 and 6.

\`\`\`
    5
   / \\
  1   4
     / \\
    3   6
\`\`\`

Every local check passes. But 3 is in the root's right subtree and 3 < 5, so it's not a valid BST. The word in the definition is **only** — the constraint reaches all the way down, not just one level.

The fix: pass bounds down as you recurse. A node must lie strictly inside \`(low, high)\`. Going left tightens the upper bound to the current value; going right tightens the lower bound. Start with infinities.

The alternative is an in-order traversal, checking it comes out strictly increasing. Equally valid, and worth mentioning — it exploits the defining property of a BST directly.

Use strict inequalities: the standard definition disallows duplicates. Ask if you're unsure; it's a fair clarifying question.`,
    solution: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def is_valid_bst(root):
    def valid(node, low, high):
        if not node:
            return True                       # empty subtree is valid
        if not (low < node.val < high):
            return False                      # violates an ancestor's bound
        # Going left caps the maximum; going right raises the minimum.
        return (valid(node.left, low, node.val)
                and valid(node.right, node.val, high))

    return valid(root, float('-inf'), float('inf'))`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    starter: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def is_valid_bst(root):
    pass`,
    tests: `def build(values):
    if not values:
        return None
    nodes = [TreeNode(v) if v is not None else None for v in values]
    kids = nodes[1:][::-1]
    for node in nodes:
        if node:
            if kids:
                node.left = kids.pop()
            if kids:
                node.right = kids.pop()
    return nodes[0]

check(is_valid_bst(build([2,1,3])), True, "valid")
check(is_valid_bst(build([5,1,4,None,None,3,6])), False, "the classic counterexample")
check(is_valid_bst(build([1])), True, "single node")
check(is_valid_bst(build([2,2,2])), False, "duplicates are invalid")
check(is_valid_bst(build([10,5,15,None,None,6,20])), False, "6 violates the root bound")
check(is_valid_bst(None), True, "empty tree")`,
    gotchas: [
      'Local comparison is wrong. Know the counterexample by heart.',
      'Use `float("-inf")` / `float("inf")`, not arbitrary large numbers.',
      'Strict inequalities — duplicates make it invalid under the usual definition.',
    ],
    companies: ['Amazon', 'Meta', 'Microsoft', 'Google'],
  },

  {
    id: 'invert-tree',
    title: 'Invert Binary Tree',
    patternId: 'trees',
    difficulty: 'Easy',
    hook: 'Famous for the Homebrew tweet. Three lines.',
    statement: `Given the root of a binary tree, invert it (mirror it left-to-right) and return the root.`,
    approach: `Swap every node's children, then recurse into both.

In Python the swap is a tuple assignment on one line, which is why the whole function is three lines:

\`\`\`python
root.left, root.right = root.right, root.left
\`\`\`

Right-hand side evaluates fully before assignment, so no temporary variable is needed. In a language without that, you'd need one — a reasonable thing to note.

Order doesn't matter here. You can swap then recurse, or recurse then swap; both produce the same mirrored tree. Some problems care about pre- versus post-order, this one doesn't.

BFS works identically — pop a node, swap its children, push them. Offer it if they ask about avoiding recursion depth.`,
    solution: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def invert_tree(root):
    if not root:
        return None

    # Tuple assignment: the right side is fully evaluated first, so this is
    # a genuine swap with no temporary.
    root.left, root.right = root.right, root.left

    invert_tree(root.left)
    invert_tree(root.right)

    return root`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(h)',
    starter: `class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val = val
        self.left = left
        self.right = right


def invert_tree(root):
    pass`,
    tests: `def build(values):
    if not values:
        return None
    nodes = [TreeNode(v) if v is not None else None for v in values]
    kids = nodes[1:][::-1]
    for node in nodes:
        if node:
            if kids:
                node.left = kids.pop()
            if kids:
                node.right = kids.pop()
    return nodes[0]

def level_list(root):
    from collections import deque
    if not root:
        return []
    out, q = [], deque([root])
    while q:
        node = q.popleft()
        out.append(node.val)
        if node.left:
            q.append(node.left)
        if node.right:
            q.append(node.right)
    return out

check(level_list(invert_tree(build([4,2,7,1,3,6,9]))), [4,7,2,9,6,3,1], "classic")
check(level_list(invert_tree(build([2,1,3]))), [2,3,1], "three nodes")
check(invert_tree(None), None, "empty tree")
check(level_list(invert_tree(build([1]))), [1], "single node")`,
    gotchas: [
      'Return the root — the function mutates in place but must still return it.',
      'Handle the None base case first.',
    ],
    companies: ['Google', 'Amazon'],
  },

  /* --- Graphs ----------------------------------------------------------- */
  {
    id: 'number-of-islands',
    title: 'Number of Islands',
    patternId: 'graphs',
    difficulty: 'Medium',
    hook: 'Grid problems are graph problems. This is the gateway.',
    statement: `Given an \`m x n\` 2D grid of \`'1'\`s (land) and \`'0'\`s (water), return the number of islands.

An island is surrounded by water and formed by connecting adjacent land cells horizontally or vertically. Assume all four edges of the grid are surrounded by water.`,
    approach: `Reframe it: the grid is a graph. Each land cell is a node; two land cells are connected if they're vertically or horizontally adjacent. An island is a **connected component**.

Counting connected components is a standard sweep: scan every cell; when you find unvisited land, increment the count and flood-fill the entire component so you never count it again.

The flood fill can be DFS or BFS — either works, since you only need to *reach* everything, not find shortest paths.

Marking visited by overwriting the cell with \`'0'\` avoids a separate \`seen\` set and gives O(1) extra space beyond the recursion stack. **Ask permission to mutate the input first** — the question itself signals that you think about side effects.

Complexity: O(m·n). Every cell is examined a constant number of times — once by the outer sweep, once when flooded.

For a very large grid, recursive DFS can exceed Python's 1000-frame limit. The iterative version with an explicit stack is the safe answer; mention the tradeoff.`,
    solution: `def num_islands(grid):
    if not grid or not grid[0]:
        return 0

    rows, cols = len(grid), len(grid[0])
    count = 0

    def sink(start_r, start_c):
        # Explicit stack instead of recursion — a large grid would blow
        # Python's default 1000-frame recursion limit.
        stack = [(start_r, start_c)]
        while stack:
            r, c = stack.pop()
            if not (0 <= r < rows and 0 <= c < cols):
                continue
            if grid[r][c] != '1':
                continue
            grid[r][c] = '0'                   # mark visited by sinking it
            stack.extend([(r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)])

    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == '1':
                count += 1                     # a new component
                sink(r, c)

    return count`,
    timeComplexity: 'O(m · n)',
    spaceComplexity: 'O(m · n) worst case for the stack',
    starter: `def num_islands(grid):
    pass`,
    tests: `g1 = [list("11110"), list("11010"), list("11000"), list("00000")]
check(num_islands(g1), 1, "one big island")

g2 = [list("11000"), list("11000"), list("00100"), list("00011")]
check(num_islands(g2), 3, "three islands")

check(num_islands([]), 0, "empty grid")
check(num_islands([list("0")]), 0, "all water")
check(num_islands([list("1")]), 1, "single land cell")
check(num_islands([list("101"), list("010"), list("101")]), 5, "checkerboard")`,
    gotchas: [
      'Diagonals do NOT connect — only four directions.',
      'The grid holds strings `"1"`/`"0"`, not integers. Compare accordingly.',
      'Ask before mutating the input grid.',
    ],
    companies: ['Amazon', 'Google', 'Meta', 'Microsoft', 'Bloomberg'],
  },

  {
    id: 'course-schedule',
    title: 'Course Schedule',
    patternId: 'graphs',
    difficulty: 'Medium',
    hook: 'Cycle detection in disguise. Recognising that is the whole question.',
    statement: `There are \`num_courses\` courses labelled \`0\` to \`num_courses - 1\`. You are given \`prerequisites\` where \`prerequisites[i] = [a, b]\` means you must take course \`b\` before course \`a\`.

Return \`True\` if you can finish all courses.`,
    approach: `Translate it before you code: courses are nodes, prerequisites are directed edges. "Can I finish everything?" means "does a valid ordering exist?" — which is true exactly when the graph has **no cycle**.

If A requires B and B requires A, you can never start either. That's the failure case, and naming it is how you show you've understood the problem rather than pattern-matched it.

Kahn's algorithm gives you the answer and the ordering together:

1. Count each node's in-degree (how many prerequisites it has).
2. Queue everything with in-degree 0 — courses you can take right now.
3. Take one, and decrement the in-degree of everything that depended on it. Anything reaching 0 becomes available.
4. Repeat.

At the end, if you processed fewer than \`num_courses\` nodes, the leftovers were stuck in a mutual dependency — a cycle. That final count comparison *is* the cycle check.

Watch the edge direction. \`[a, b]\` means b → a: b unlocks a. Getting this backwards produces a solution that passes symmetric tests and fails real ones.`,
    solution: `from collections import defaultdict, deque


def can_finish(num_courses, prerequisites):
    graph = defaultdict(list)          # prerequisite -> courses it unlocks
    indegree = [0] * num_courses

    for course, prereq in prerequisites:
        graph[prereq].append(course)   # edge direction: prereq -> course
        indegree[course] += 1

    # Everything with no outstanding prerequisites is available now.
    queue = deque(c for c in range(num_courses) if indegree[c] == 0)
    completed = 0

    while queue:
        course = queue.popleft()
        completed += 1
        for unlocked in graph[course]:
            indegree[unlocked] -= 1
            if indegree[unlocked] == 0:
                queue.append(unlocked)

    # Short of the total means some courses were stuck in a cycle.
    return completed == num_courses`,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V + E)',
    starter: `def can_finish(num_courses, prerequisites):
    pass`,
    tests: `check(can_finish(2, [[1, 0]]), True, "simple chain")
check(can_finish(2, [[1, 0], [0, 1]]), False, "two-node cycle")
check(can_finish(1, []), True, "no prerequisites")
check(can_finish(4, [[1,0],[2,1],[3,2]]), True, "linear chain")
check(can_finish(3, [[0,1],[1,2],[2,0]]), False, "three-node cycle")
check(can_finish(5, [[1,0],[2,0],[3,1],[4,2]]), True, "tree shaped")`,
    gotchas: [
      '`[a, b]` means b comes first — the edge is b → a.',
      'The final count check is the cycle detection. Do not add a separate one.',
      'Courses with no prerequisites at all must still be counted.',
    ],
    companies: ['Amazon', 'Google', 'Meta', 'Uber'],
  },

  /* --- Heap ------------------------------------------------------------- */
  {
    id: 'kth-largest',
    title: 'Kth Largest Element in an Array',
    patternId: 'heap',
    difficulty: 'Medium',
    hook: 'The min-heap-for-largest inversion, which never feels intuitive at first.',
    statement: `Given an integer array \`nums\` and an integer \`k\`, return the \`k\`th largest element in the array.

Note this is the kth largest in **sorted order**, not the kth distinct element.`,
    approach: `Sorting and indexing \`nums[-k]\` is O(n log n) and completely acceptable. Say that first, then improve it.

The heap version is **O(n log k)**, better when k is much smaller than n, and it uses only O(k) space — which matters if the input is a stream you can't hold in memory.

Use a **min-heap of size k**. That inversion trips people up, so reason it out: the heap holds your current best k candidates. Its root is the *smallest* of those — precisely the one to evict when something better arrives. Checking "is this better than my worst?" is O(1); evicting is O(log k).

Once you've processed everything, the k largest elements are in the heap and its root is the smallest of them — which is the kth largest overall. Return \`heap[0]\`.

If they push for O(n) average, that's Quickselect — partition around a pivot and recurse into one side only. Worth naming even if you don't write it; it's O(n) average but O(n²) worst case.`,
    solution: `import heapq


def find_kth_largest(nums, k):
    heap = []                        # min-heap holding the k largest so far

    for n in nums:
        heapq.heappush(heap, n)
        if len(heap) > k:
            heapq.heappop(heap)      # evict the smallest of the k+1

    # Root of a min-heap of the k largest = the kth largest overall.
    return heap[0]`,
    timeComplexity: 'O(n log k)',
    spaceComplexity: 'O(k)',
    starter: `import heapq


def find_kth_largest(nums, k):
    pass`,
    tests: `check(find_kth_largest([3,2,1,5,6,4], 2), 5, "classic")
check(find_kth_largest([3,2,3,1,2,4,5,5,6], 4), 4, "with duplicates")
check(find_kth_largest([1], 1), 1, "single element")
check(find_kth_largest([2,1], 2), 1, "k equals length")
check(find_kth_largest([7,7,7], 2), 7, "all identical")
check(find_kth_largest([-1,-2,-3], 1), -1, "negatives")`,
    gotchas: [
      'Min-heap for kth *largest*. Reason it out rather than memorising.',
      'Duplicates count — the 2nd largest of [5,5,4] is 5, not 4.',
      'Return `heap[0]`, and do not pop it.',
    ],
    companies: ['Amazon', 'Meta', 'Microsoft', 'Apple'],
  },

  /* --- Backtracking ------------------------------------------------------ */
  {
    id: 'subsets',
    title: 'Subsets',
    patternId: 'backtracking',
    difficulty: 'Medium',
    hook: 'Choose / explore / un-choose, with the copy bug on full display.',
    statement: `Given an integer array \`nums\` of **unique** elements, return all possible subsets (the power set).

The solution set must not contain duplicate subsets. Return them in any order.`,
    approach: `Every element is either in a subset or not, so there are 2ⁿ subsets. That's the output size, so exponential is the correct complexity — you cannot beat it, and saying so pre-empts the "can you optimise?" question.

The backtracking shape:

- **Record** the current path at every node of the recursion tree, not only at the leaves. Every prefix is itself a valid subset, so the very first thing the function does is append.
- **Choose** element \`i\`, **explore** from \`i + 1\`, **un-choose**.

Passing \`i + 1\` (not \`start + 1\`) is what prevents duplicates: once you've moved past an element you never look back, so \`[1,2]\` is generated but \`[2,1]\` is not.

**\`result.append(path[:])\` — the slice is mandatory.** \`path\` is a single list being mutated throughout the recursion. Append it without copying and every entry in \`result\` is the same object; by the end they're all empty. This is *the* backtracking bug, it produces bizarre-looking output, and it will cost you real minutes if you don't know to look for it.

There's also a neat iterative version — start with \`[[]]\` and, for each number, add copies of every existing subset with that number appended. Worth mentioning.`,
    solution: `def subsets(nums):
    result = []
    path = []

    def backtrack(start):
        # Every prefix is a valid subset — record on entry, not just at leaves.
        result.append(path[:])          # the slice is a COPY, and mandatory

        for i in range(start, len(nums)):
            path.append(nums[i])        # choose
            backtrack(i + 1)            # explore, never looking backwards
            path.pop()                  # un-choose

    backtrack(0)
    return result`,
    timeComplexity: 'O(n · 2ⁿ) — 2ⁿ subsets, each costing O(n) to copy',
    spaceComplexity: 'O(n) for the recursion, excluding the output',
    starter: `def subsets(nums):
    pass`,
    tests: `def norm(subs):
    return sorted(sorted(s) for s in subs)

check(norm(subsets([1,2,3])),
      norm([[],[1],[2],[3],[1,2],[1,3],[2,3],[1,2,3]]), "three elements")
check(norm(subsets([0])), [[], [0]], "single element")
check(norm(subsets([])), [[]], "empty input still yields the empty subset")
check(len(subsets([1,2,3,4])), 16, "2^4 subsets")
check(norm(subsets([1,2])), norm([[],[1],[2],[1,2]]), "two elements")`,
    gotchas: [
      '`path[:]` — without the copy every result aliases the same list.',
      'Recurse with `i + 1`, not `start + 1`.',
      'The empty subset counts. `subsets([])` is `[[]]`, not `[]`.',
    ],
    companies: ['Amazon', 'Meta', 'Google'],
  },

  {
    id: 'permutations',
    title: 'Permutations',
    patternId: 'backtracking',
    difficulty: 'Medium',
    hook: 'Same skeleton as subsets, one parameter different.',
    statement: `Given an array \`nums\` of distinct integers, return all possible permutations. You may return them in any order.

\`[1,2,3]\` → six permutations.`,
    approach: `Compare directly with Subsets — the skeleton is identical and exactly one thing changes.

In Subsets, order doesn't matter, so you pass \`start\` and never look backwards. In Permutations, order *is* the point, so at each position you consider **every** element that hasn't been used yet.

Two ways to track "used":

1. A boolean array \`used[i]\`. Explicit, O(1) checks, easy to explain.
2. \`if nums[i] in path\` — shorter, but O(n) per check. Fine for interview-sized inputs; know it's the slower option.

Record only at the **leaves** here — a permutation must use every element, so a half-built path isn't a valid answer. That's the other difference from Subsets, which records at every node.

There are n! permutations, so the complexity is O(n · n!). Again, that's the output size; exponential is correct and not something to apologise for.

Same copy rule: \`result.append(path[:])\`.`,
    solution: `def permute(nums):
    result = []
    path = []
    used = [False] * len(nums)

    def backtrack():
        # A permutation must be complete — record at the leaves only.
        if len(path) == len(nums):
            result.append(path[:])
            return

        for i in range(len(nums)):
            if used[i]:
                continue
            used[i] = True              # choose
            path.append(nums[i])
            backtrack()                 # explore
            path.pop()                  # un-choose
            used[i] = False

    backtrack()
    return result`,
    timeComplexity: 'O(n · n!)',
    spaceComplexity: 'O(n) excluding the output',
    starter: `def permute(nums):
    pass`,
    tests: `def norm(perms):
    return sorted(perms)

check(norm(permute([1,2,3])),
      norm([[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]), "three elements")
check(permute([1]), [[1]], "single element")
check(norm(permute([0,1])), norm([[0,1],[1,0]]), "two elements")
check(len(permute([1,2,3,4])), 24, "4! permutations")
check(permute([]), [[]], "empty input")`,
    gotchas: [
      'Record at the leaves, unlike Subsets which records at every node.',
      'Reset `used[i] = False` on the way out — a missed reset silently loses results.',
      'Duplicates in the input change the problem; sort and skip siblings.',
    ],
    companies: ['Amazon', 'Meta', 'Microsoft'],
  },

  /* --- DP ---------------------------------------------------------------- */
  {
    id: 'climbing-stairs',
    title: 'Climbing Stairs',
    patternId: 'dp',
    difficulty: 'Easy',
    hook: 'Fibonacci wearing a hat. The gentlest possible introduction to DP.',
    statement: `You are climbing a staircase with \`n\` steps. Each time you can climb either 1 or 2 steps.

In how many distinct ways can you reach the top?`,
    approach: `Work backwards from the goal. To arrive at step \`n\`, your last move was either a 1-step (from \`n-1\`) or a 2-step (from \`n-2\`). Those are the only options and they don't overlap, so:

\`\`\`
ways(n) = ways(n - 1) + ways(n - 2)
\`\`\`

That's Fibonacci. Base cases: \`ways(1) = 1\`, \`ways(2) = 2\` (either 1+1 or 2).

Written as plain recursion this is O(2ⁿ) — \`ways(5)\` computes \`ways(3)\` twice, and it compounds. Adding \`@cache\` makes it O(n). That single decorator *is* top-down DP, and it's worth saying so explicitly.

Better still, notice you only ever look back two steps. You don't need an array at all — two variables suffice, giving **O(1) space**. That's the answer they're steering toward, and it's the same optimisation that shows up in half of all 1D DP problems.

Say the progression out loud: brute force → memoised → bottom-up → space-optimised. Walking that path is worth more than jumping to the final answer.`,
    solution: `def climb_stairs(n):
    # Only ever look back two steps, so two variables replace the whole array.
    if n <= 2:
        return max(n, 1)

    prev, curr = 1, 2          # ways to reach step 1 and step 2

    for _ in range(3, n + 1):
        prev, curr = curr, prev + curr

    return curr`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    starter: `def climb_stairs(n):
    pass`,
    tests: `check(climb_stairs(1), 1, "one step")
check(climb_stairs(2), 2, "two steps")
check(climb_stairs(3), 3, "three steps")
check(climb_stairs(5), 8, "five steps")
check(climb_stairs(10), 89, "ten steps")
check(climb_stairs(45), 1836311903, "large n, no overflow in Python")`,
    gotchas: [
      'Base cases: `ways(2)` is 2, not 1. Check by hand.',
      'Naive recursion times out around n = 40 — mention why.',
      'Point out the O(1) space version even if you write the array one.',
    ],
    companies: ['Amazon', 'Adobe', 'Apple'],
  },

  {
    id: 'house-robber',
    title: 'House Robber',
    patternId: 'dp',
    difficulty: 'Medium',
    hook: 'The "take it or skip it" decision that underpins all knapsack problems.',
    statement: `You are a robber planning to rob houses along a street. Each house has some money, but adjacent houses have connected security systems — robbing two adjacent houses triggers the alarm.

Given an integer array \`nums\` of the money in each house, return the maximum you can rob tonight without alerting the police.`,
    approach: `At each house you face one binary decision: **rob it, or skip it.**

- **Rob house \`i\`:** you get \`nums[i]\`, but you must have skipped \`i-1\`, so add the best from \`i-2\`.
- **Skip house \`i\`:** you keep whatever was best up to \`i-1\`.

Take the larger:

\`\`\`
dp[i] = max(nums[i] + dp[i-2], dp[i-1])
\`\`\`

State it clearly, because the interviewer will ask: **\`dp[i]\` is the maximum obtainable from the first \`i+1\` houses.** Being able to say that sentence is the difference between understanding DP and copying it.

The greedy instinct — take every other house, or always take the biggest — is wrong. \`[2, 1, 1, 2]\` breaks it: alternating gives 3, but robbing the first and last gives 4. Have that counterexample ready, because "why not greedy?" is a standard follow-up.

Again only two lookbacks are needed, so two variables replace the array and space drops to O(1).`,
    solution: `def rob(nums):
    # rob1 = best up to house i-2, rob2 = best up to house i-1
    rob1, rob2 = 0, 0

    for money in nums:
        # Either take this house plus everything up to i-2, or skip it.
        take = money + rob1
        skip = rob2
        rob1, rob2 = rob2, max(take, skip)

    return rob2`,
    timeComplexity: 'O(n)',
    spaceComplexity: 'O(1)',
    starter: `def rob(nums):
    pass`,
    tests: `check(rob([1,2,3,1]), 4, "first and third")
check(rob([2,7,9,3,1]), 12, "2+9+1")
check(rob([]), 0, "no houses")
check(rob([5]), 5, "one house")
check(rob([2,1,1,2]), 4, "the greedy counterexample")
check(rob([2,1,1,2,1,1,2]), 6, "longer alternating")
check(rob([100,1,1,100]), 200, "skip the middle")`,
    gotchas: [
      'Greedy alternation is wrong. Know `[2,1,1,2]`.',
      'Handle the empty array — the two-variable form does this naturally.',
      'Be able to state what `dp[i]` means in one sentence.',
    ],
    companies: ['Amazon', 'Google', 'LinkedIn'],
  },

  {
    id: 'coin-change',
    title: 'Coin Change',
    patternId: 'dp',
    difficulty: 'Medium',
    hook: 'The classic proof that greedy fails — and the counterexample is small.',
    statement: `You are given an integer array \`coins\` of coin denominations and an integer \`amount\`.

Return the **fewest** number of coins needed to make up that amount. If it cannot be made from any combination, return \`-1\`. You have an infinite supply of each coin.`,
    approach: `**Greedy is wrong**, and the counterexample is small enough to state instantly: \`coins = [1, 3, 4]\`, \`amount = 6\`. Greedy takes 4, then 1, then 1 — three coins. The optimum is 3 + 3, two coins. Lead with this; it's the reason the problem exists.

Now the DP. Define it precisely: **\`dp[a]\` is the fewest coins that make exactly amount \`a\`.**

For each amount, try every coin. If coin \`c\` fits, one option is "use \`c\`, plus however many were needed for \`a - c\`":

\`\`\`
dp[a] = min(dp[a - c] + 1) over all coins c <= a
\`\`\`

Initialise \`dp[0] = 0\` (zero coins make zero) and everything else to infinity, meaning "unreachable so far". Using \`inf\` rather than a sentinel like -1 keeps the \`min\` clean — you never need a special case for "not yet reachable".

At the end, \`dp[amount]\` still being infinite means the amount is impossible, so return -1.

This is **unbounded knapsack**: coins are reusable, which is why the inner loop doesn't restrict which coins remain.`,
    solution: `def coin_change(coins, amount):
    INF = float('inf')
    # dp[a] = fewest coins that make exactly a. INF means "not reachable yet".
    dp = [0] + [INF] * amount

    for a in range(1, amount + 1):
        for c in coins:
            if c <= a and dp[a - c] + 1 < dp[a]:
                dp[a] = dp[a - c] + 1

    return -1 if dp[amount] == INF else dp[amount]`,
    timeComplexity: 'O(amount × len(coins))',
    spaceComplexity: 'O(amount)',
    starter: `def coin_change(coins, amount):
    pass`,
    tests: `check(coin_change([1,2,5], 11), 3, "5+5+1")
check(coin_change([2], 3), -1, "impossible")
check(coin_change([1], 0), 0, "zero amount")
check(coin_change([1,3,4], 6), 2, "the greedy counterexample")
check(coin_change([2,5,10,1], 27), 4, "mixed denominations")
check(coin_change([186,419,83,408], 6249), 20, "large amount")
check(coin_change([], 5), -1, "no coins")`,
    gotchas: [
      'Greedy fails. `[1,3,4]` making 6 is the counterexample to memorise.',
      '`dp[0] = 0` — the base case that makes everything else work.',
      'Return -1 for unreachable amounts, not `inf`.',
    ],
    companies: ['Amazon', 'Google', 'Meta', 'Uber'],
  },

  /* --- Intervals --------------------------------------------------------- */
  {
    id: 'merge-intervals',
    title: 'Merge Intervals',
    patternId: 'intervals',
    difficulty: 'Medium',
    hook: 'Sort first. Everything else falls out.',
    statement: `Given an array of intervals where \`intervals[i] = [start_i, end_i]\`, merge all overlapping intervals and return an array of the non-overlapping intervals that cover all the input intervals.

\`[[1,3],[2,6],[8,10],[15,18]]\` → \`[[1,6],[8,10],[15,18]]\``,
    approach: `Sort by start time. That one step turns a hard problem into an easy one, because afterwards you only ever need to compare against the **most recently merged** interval — not all of them.

Why is that sufficient? Once sorted, any interval that overlaps the current one must start at or before its end. And since starts only increase, if the new interval doesn't overlap the last merged one, it can't overlap anything earlier either.

Then sweep:

- If the current interval starts at or before the last merged interval's end, they overlap. Extend the last one's end to \`max(last_end, current_end)\`.
- Otherwise, start a new merged interval.

The \`max\` matters. \`[[1,10],[2,3]]\` — the second interval is entirely contained in the first. Without the \`max\` you'd shrink the merged interval to \`[1,3]\` and lose data. That's a real test case.

Whether touching intervals like \`[1,4]\` and \`[4,5]\` should merge depends on the problem. **Ask.** For the standard version they do, so the comparison is \`<=\`.`,
    solution: `def merge(intervals):
    if not intervals:
        return []

    intervals.sort(key=lambda x: x[0])     # by start — the enabling step
    merged = [list(intervals[0])]          # copy, so we can mutate freely

    for start, end in intervals[1:]:
        last = merged[-1]
        if start <= last[1]:               # overlaps (touching counts)
            # max(), not end — the current interval may be fully contained.
            last[1] = max(last[1], end)
        else:
            merged.append([start, end])

    return merged`,
    timeComplexity: 'O(n log n) — dominated by the sort',
    spaceComplexity: 'O(n) for the output, O(1) auxiliary',
    starter: `def merge(intervals):
    pass`,
    tests: `check(merge([[1,3],[2,6],[8,10],[15,18]]), [[1,6],[8,10],[15,18]], "classic")
check(merge([[1,4],[4,5]]), [[1,5]], "touching intervals merge")
check(merge([[1,4],[2,3]]), [[1,4]], "fully contained - needs max()")
check(merge([]), [], "empty input")
check(merge([[1,4]]), [[1,4]], "single interval")
check(merge([[4,5],[1,4]]), [[1,5]], "unsorted input")
check(merge([[1,4],[0,4]]), [[0,4]], "second starts earlier")`,
    gotchas: [
      'Use `max(last[1], end)` — a contained interval would otherwise shrink the merge.',
      'Sort first. Unsorted input is an explicit test case.',
      'Ask whether touching endpoints count as overlapping.',
    ],
    companies: ['Amazon', 'Meta', 'Google', 'Microsoft', 'Salesforce'],
  },

  {
    id: 'meeting-rooms-ii',
    title: 'Meeting Rooms II',
    patternId: 'intervals',
    difficulty: 'Medium',
    hook: 'Reframe it as "maximum concurrency" and it becomes easy.',
    statement: `Given an array of meeting time intervals \`[start, end]\`, return the **minimum number of conference rooms** required to hold all of them.`,
    approach: `The reframing is the whole insight: the number of rooms you need equals the **maximum number of meetings happening at the same instant**.

Once you see that, you no longer care which meeting is in which room — only how many are concurrent.

**Sweep line.** Break each meeting into two events: \`+1\` at its start, \`-1\` at its end. Sort all events by time and sweep, tracking a running count. The peak of that count is the answer.

There's a tie-break subtlety worth calling out: at the same timestamp, ends must be processed before starts, because a room freed at 10:00 is available to a meeting starting at 10:00. Encoding events as \`(time, +1)\` and \`(time, -1)\` gives this for free — tuple sorting compares the second element on ties, and \`-1 < 1\`. Point that out; it looks like an accident otherwise.

**The heap alternative:** sort by start, keep a min-heap of end times. For each meeting, pop every end that's already passed, then push this one. The heap size is the rooms in use. Also O(n log n) — mention you know both, and that the sweep line generalises better to "how many at time T" questions.`,
    solution: `def min_meeting_rooms(intervals):
    if not intervals:
        return 0

    events = []
    for start, end in intervals:
        events.append((start, 1))     # a meeting begins
        events.append((end, -1))      # a meeting ends

    # At equal times, -1 sorts before +1 — so a room freed at T is reusable
    # by a meeting starting at T. This falls out of tuple comparison.
    events.sort()

    rooms = 0
    peak = 0
    for _, delta in events:
        rooms += delta
        peak = max(peak, rooms)

    return peak`,
    timeComplexity: 'O(n log n)',
    spaceComplexity: 'O(n)',
    starter: `def min_meeting_rooms(intervals):
    pass`,
    tests: `check(min_meeting_rooms([[0,30],[5,10],[15,20]]), 2, "classic")
check(min_meeting_rooms([[7,10],[2,4]]), 1, "no overlap")
check(min_meeting_rooms([]), 0, "no meetings")
check(min_meeting_rooms([[1,5]]), 1, "single meeting")
check(min_meeting_rooms([[1,5],[5,10]]), 1, "back to back reuses the room")
check(min_meeting_rooms([[1,10],[2,7],[3,19],[8,12],[10,20],[11,30]]), 4, "heavy overlap")
check(min_meeting_rooms([[1,3],[1,3],[1,3]]), 3, "all identical")`,
    gotchas: [
      'Ends must sort before starts at equal times — otherwise back-to-back meetings need two rooms.',
      'The answer is peak concurrency, not the number of overlapping pairs.',
      'Know the heap-of-end-times alternative too.',
    ],
    companies: ['Amazon', 'Google', 'Meta', 'Bloomberg'],
  },
];

export const PROBLEMS_BY_ID = new Map(PROBLEMS.map((p) => [p.id, p]));

export function problemsForPattern(patternId: string): Problem[] {
  return PROBLEMS.filter((p) => p.patternId === patternId);
}

/** Every company mentioned anywhere, for the filter chips. */
export const ALL_COMPANIES = Array.from(
  new Set(PROBLEMS.flatMap((p) => p.companies ?? [])),
).sort();
