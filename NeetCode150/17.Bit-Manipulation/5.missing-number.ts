import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 268

function missingNumber_OPT(nums: number[]): number {
  return 0;
}

const cases: TestCase<typeof missingNumber_OPT>[] = [
  { input: [[3, 0, 1]], output: 2 },
  { input: [[0, 1]], output: 2 },
  { input: [[9, 6, 4, 2, 3, 5, 7, 0, 1]], output: 8 },
  { input: [[1, 2, 3]], output: 0 },
  { input: [[0, 2]], output: 1 },
];

runTests(missingNumber_OPT, cases);
runCompare([missingNumber_OPT], cases);
