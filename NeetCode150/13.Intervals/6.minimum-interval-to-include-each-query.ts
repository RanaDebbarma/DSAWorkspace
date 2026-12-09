import { MinPriorityQueue } from "#ds/heap.js";
import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 1851

// Time: O(n * m)
// Space: O(n + m)
function minInterval_BF(intervals: number[][], queries: number[]): number[] {
  const n = intervals.length;
  const m = queries.length;
  const result = Array(m).fill(-1);

  intervals.sort((a, b) => a[0] - b[0]);

  // [interval, index]
  const intervalIdx: [number, number][] = Array(n);

  for (const [i, [left, right]] of intervals.entries()) {
    intervalIdx[i] = [right - left + 1, i];
  }

  intervalIdx.sort((a, b) => a[0] - b[0]);

  for (const [i, query] of queries.entries()) {
    for (const [interval, index] of intervalIdx) {
      const [left, right] = intervals[index];

      if (left <= query && right >= query) {
        result[i] = interval;
        break;
      }
    }
  }

  return result;
}

// Time: O(n log n + m log m)
// Space: O(n + m)
function minInterval_OPT(intervals: number[][], queries: number[]): number[] {
  const n = intervals.length;
  const m = queries.length;
  const result = Array(m).fill(-1);

  // sort by left value
  const sortedIntervals = [...intervals].sort((a, b) => a[0] - b[0]);
  // [query, originalIdx]
  // sorted by query so we can write answers back to result[idx]
  const sortedQueries = queries
    .map((q, i) => [q, i])
    .sort((a, b) => a[0] - b[0]);

  // [interval length, right value], ordered by length
  const minHeap = new MinPriorityQueue((entry: [number, number]) => entry[0]);

  let intervalIdx = 0;
  for (const [query, idx] of sortedQueries) {
    // Add all intervals that have left value <= query
    while (intervalIdx < n && sortedIntervals[intervalIdx][0] <= query) {
      const [left, right] = sortedIntervals[intervalIdx];
      const length = right - left + 1;

      minHeap.enqueue([length, right]);
      intervalIdx++;
    }

    // Lazy deletion: pop only expired intervals at the top (right < query).
    // Deeper expired intervals can stay until they reach the top.
    while (!minHeap.isEmpty() && minHeap.front()![1] < query) {
      minHeap.dequeue();
    }

    // Top of heap is now the smallest valid interval containing query
    if (!minHeap.isEmpty()) {
      result[idx] = minHeap.front()![0];
    }
  }

  return result;
}

function makeBigCase(n: number, m: number): TestCase<typeof minInterval_OPT> {
  let seed = 42;
  const rand = (max: number) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed % max;
  };

  const intervals = Array.from({ length: n }, () => {
    const l = rand(10_000);
    return [l, l + rand(500)];
  });
  const queries = Array.from({ length: m }, () => rand(10_500));

  return {
    input: [intervals, queries],
    output: minInterval_BF(
      intervals.map((x) => [...x]),
      [...queries],
    ),
    showStringInput: false,
  };
}

const cases: TestCase<typeof minInterval_OPT>[] = [
  {
    input: [
      [
        [1, 4],
        [2, 4],
        [3, 6],
        [4, 4],
      ],
      [2, 3, 4, 5],
    ],
    output: [3, 3, 1, 4],
  },
  {
    input: [
      [
        [2, 3],
        [2, 5],
        [1, 8],
        [20, 25],
      ],
      [2, 19, 5, 22],
    ],
    output: [2, -1, 4, 6],
  },
  {
    input: [
      [
        [1, 3],
        [2, 3],
        [3, 7],
        [6, 6],
      ],
      [2, 3, 1, 7, 6, 8],
    ],
    output: [2, 2, 3, 5, 1, -1],
  },
  makeBigCase(500, 500),
];

runTests(minInterval_OPT, cases, {
  visualizeInput: false,
  showHint: false,
  hideBigOutput: true,
});
runCompare([minInterval_BF, minInterval_OPT], cases);
