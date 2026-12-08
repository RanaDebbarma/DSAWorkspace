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

  // Sort intervals by starting point.
  intervals.sort((a, b) => a[0] - b[0]);

  // Store queries alongside their original indices.
  const sortedQueries: [number, number][] = queries.map((query, i) => [
    query,
    i,
  ]);

  // Process queries in ascending order.
  sortedQueries.sort((a, b) => a[0] - b[0]);

  // Min-heap ordered by interval length.
  // Each entry: [interval length, right endpoint].
  const minHeap = new MinPriorityQueue((entry: [number, number]) => entry[0]);

  let intervalIndex = 0;

  for (const [query, originalIdx] of sortedQueries) {
    // Add all intervals that have started by the current query.
    while (intervalIndex < n && intervals[intervalIndex][0] <= query) {
      const [left, right] = intervals[intervalIndex];
      const length = right - left + 1;

      minHeap.enqueue([length, right]);
      intervalIndex++;
    }

    // Remove intervals that have already expired.
    while (!minHeap.isEmpty() && minHeap.front()![1] < query) {
      minHeap.dequeue();
    }

    // The smallest remaining interval is the optimal answer.
    if (!minHeap.isEmpty()) {
      result[originalIdx] = minHeap.front()![0];
    }
  }

  return result;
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
];

runTests(minInterval_OPT, cases, { visualizeInput: false, showHint: false });
runCompare([minInterval_BF, minInterval_OPT], cases);
