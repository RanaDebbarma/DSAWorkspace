import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 63

// ────────────────────────────────────────────────────────────────────────────────────
// source to destination
// Time: O(ROWS * COLS)
// Space: O(COLS)
function uniquePathsWithObstacles_SD(obstacleGrid: number[][]): number {
  const ROWS = obstacleGrid.length;
  const COLS = obstacleGrid[0].length;

  // Initialize the first row.
  // Once an obstacle is encountered, all cells to its right become unreachable.
  let reachable = 1;

  const dp = obstacleGrid[0].map((v) => {
    if (v === 1) reachable = 0;
    return reachable;
  });

  for (let r = 1; r < ROWS; r++) {
    // An obstacle in the first column blocks all cells below it.
    if (obstacleGrid[r][0] === 1) dp[0] = 0;

    for (let c = 1; c < COLS; c++) {
      // An obstacle makes the current cell unreachable.
      if (obstacleGrid[r][c] === 1) dp[c] = 0;
      // Otherwise, paths can arrive from above or from the left.
      else dp[c] += dp[c - 1];
    }
  }

  // Number of paths reaching the bottom-right cell.
  return dp[COLS - 1];
}

// ────────────────────────────────────────────────────────────────────────────────────
// destination to source
// Time: O(M * N)
// Space: O(N)
function uniquePathsWithObstacles_DS(grid: number[][]): number {
  const M = grid.length;
  const N = grid[0].length;

  // dp[c] stores the number of paths from the current cell to the destination.
  // Extra position acts as a zero boundary to avoid out-of-bounds checks.
  const dp = Array(N + 1).fill(0);

  // Base case: one path from the destination to itself.
  dp[N - 1] = 1;

  // Process the grid from bottom-right to top-left.
  for (let r = M - 1; r >= 0; r--) {
    for (let c = N - 1; c >= 0; c--) {
      // Obstacles make the current cell unreachable.
      if (grid[r][c] === 1) {
        dp[c] = 0;
      } else {
        // Paths from below (old dp[c]) + paths from the right (updated dp[c + 1]).
        dp[c] += dp[c + 1];
      }
    }
  }

  // Number of paths from the starting cell.
  return dp[0];
}

// ────────────────────────────────────────────────────────────────────────────────────
const cases: TestCase<typeof uniquePathsWithObstacles_DS>[] = [
  {
    input: [
      [
        [0, 0, 0],
        [0, 1, 0],
        [0, 0, 0],
      ],
    ],
    output: 2,
  },
  {
    input: [
      [
        [0, 1],
        [0, 0],
      ],
    ],
    output: 1,
  },
  {
    input: [
      [
        [0, 0, 0],
        [0, 0, 0],
        [0, 1, 0],
      ],
    ],
    output: 3,
  },
  {
    input: [
      [
        [0, 0, 0],
        [0, 0, 1],
        [0, 1, 0],
      ],
    ],
    output: 0,
  },
];

runTests(uniquePathsWithObstacles_DS, cases, { showStringInput: false });
runCompare([uniquePathsWithObstacles_SD, uniquePathsWithObstacles_DS], cases);
