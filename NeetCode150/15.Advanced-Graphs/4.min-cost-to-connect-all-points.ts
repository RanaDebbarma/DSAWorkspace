import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 1584

function minCostConnectPoints(points: number[][]): number {
  return 0;
}

const cases: TestCase<typeof minCostConnectPoints>[] = [
  {
    input: [
      [
        [0, 0],
        [2, 2],
        [3, 10],
        [5, 2],
        [7, 0],
      ],
    ],
    output: 20,
  },
  {
    input: [
      [
        [3, 12],
        [-2, 5],
        [-4, 1],
      ],
    ],
    output: 18,
  },
  {
    input: [
      [
        [0, 0],
        [2, 2],
        [3, 3],
        [2, 4],
        [4, 2],
      ],
    ],
    output: 10,
  },
];

runTests(minCostConnectPoints, cases, { gridMode: "plane" });
runCompare([minCostConnectPoints], cases);
