import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 435

// Time: O(n log n)
// Space: O(1) auxiliary space
function eraseOverlapIntervals(intervals: number[][]): number {
  // Sort intervals by start time.
  intervals.sort((a, b) => a[0] - b[0]);

  let prevEnd = -Infinity;
  let overlaps = 0;

  for (const [start, end] of intervals) {
    if (start < prevEnd) {
      // Overlap found: remove the interval that ends later.
      // Keep the earlier-ending interval to leave more room
      // for subsequent intervals.
      overlaps++;
      prevEnd = Math.min(prevEnd, end);
    } else {
      // No overlap: keep the current interval.
      prevEnd = end;
    }
  }

  return overlaps;
}

const cases: TestCase<typeof eraseOverlapIntervals>[] = [
  {
    input: [
      [
        [1, 2],
        [2, 3],
        [3, 4],
        [1, 3],
      ],
    ],
    output: 1,
  },
  {
    input: [
      [
        [1, 2],
        [1, 2],
        [1, 2],
      ],
    ],
    output: 2,
  },
  {
    input: [
      [
        [1, 2],
        [2, 3],
      ],
    ],
    output: 0,
  },
  {
    input: [
      [
        [1, 2],
        [2, 4],
        [1, 4],
      ],
    ],
    output: 1,
  },
];

runTests(eraseOverlapIntervals, cases, { visualizeInput: false });
runCompare([eraseOverlapIntervals], cases);
