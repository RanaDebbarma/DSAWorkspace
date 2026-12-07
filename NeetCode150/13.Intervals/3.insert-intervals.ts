import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 57

// Time: O(n)
// Space: O(n)
function insert(intervals: number[][], newInterval: number[]): number[][] {
  const n = intervals.length;
  const result: number[][] = [];
  let i = 0;

  // 1. Append intervals completely before newInterval.
  while (i < n && intervals[i][1] < newInterval[0]) {
    result.push(intervals[i]);
    i++;
  }

  // 2. Merge all overlapping intervals.
  while (i < n && intervals[i][0] <= newInterval[1]) {
    newInterval[0] = Math.min(newInterval[0], intervals[i][0]);
    newInterval[1] = Math.max(newInterval[1], intervals[i][1]);
    i++;
  }

  console.log(result);
  console.log(newInterval);

  // Insert the merged interval.
  result.push(newInterval);

  // 3. Append all remaining intervals.
  while (i < n) {
    result.push(intervals[i]);
    i++;
  }

  return result;
}

const cases: TestCase<typeof insert>[] = [
  {
    input: [
      [
        [1, 3],
        [6, 9],
      ],
      [2, 5],
    ],
    output: [
      [1, 5],
      [6, 9],
    ],
  },
  {
    input: [
      [
        [1, 2],
        [3, 5],
        [6, 7],
        [8, 10],
        [12, 16],
      ],
      [4, 8],
    ],
    output: [
      [1, 2],
      [3, 10],
      [12, 16],
    ],
  },
  {
    input: [
      [
        [1, 3],
        [4, 6],
      ],
      [2, 5],
    ],
    output: [[1, 6]],
  },
  {
    input: [
      [
        [1, 2],
        [3, 5],
        [9, 10],
      ],
      [6, 7],
    ],
    output: [
      [1, 2],
      [3, 5],
      [6, 7],
      [9, 10],
    ],
  },
];

runTests(insert, cases, {
  visualizeInput: false,
  visualizeOutput: false,
  showHint: false,
});
runCompare([insert], cases);
