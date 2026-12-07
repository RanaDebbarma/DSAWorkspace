import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 56

// Time: O(n log n)
// Space: O(n)
function merge(intervals: number[][]): number[][] {
  if (intervals.length <= 0) return intervals;

  // [start, end]
  intervals.sort((a, b) => a[0] - b[0]);

  const res: number[][] = [intervals[0]];

  for (let i = 1; i < intervals.length; i++) {
    const [start, end] = intervals[i];
    const prev = res[res.length - 1];

    if (start <= prev[1]) {
      prev[1] = Math.max(prev[1], end);
    } else {
      res.push([start, end]);
    }
  }

  return res;
}

const cases: TestCase<typeof merge>[] = [
  {
    input: [
      [
        [1, 3],
        [2, 6],
        [8, 10],
        [15, 18],
      ],
    ],
    output: [
      [1, 6],
      [8, 10],
      [15, 18],
    ],
  },
  {
    input: [
      [
        [1, 4],
        [4, 5],
      ],
    ],
    output: [[1, 5]],
  },
  {
    input: [
      [
        [4, 7],
        [1, 4],
      ],
    ],
    output: [[1, 7]],
  },
  {
    name: "Edge-case",
    input: [
      [
        [1, 10],
        [2, 3],
      ],
    ],
    output: [[1, 10]],
  },
];

runTests(merge, cases, {
  visualizeInput: false,
  visualizeOutput: false,
  showHint: false,
});
runCompare([merge], cases);
