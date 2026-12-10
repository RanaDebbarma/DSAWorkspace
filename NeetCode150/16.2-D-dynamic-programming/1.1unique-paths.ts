import { runCompare, runTests, TestCase } from "#functions/code-tester.js";
import { serializeForDisplay } from "#utils/display.js";

// LeetCode 62

// ─────────────────────────────────────────────────────────────────────────────────
// Top-Down Memo
// Time: O(m * n)
// Space: O(m * n)
function uniquePaths_TDM(m: number, n: number): number {
  const memo = Array.from({ length: m }, () => Array(n).fill(0));

  dfs(0, 0);

  return memo[0][0];

  function dfs(r: number, c: number): number {
    if (r >= m || c >= n) return 0;

    if (memo[r][c]) return memo[r][c];

    if (r === m - 1 && c === n - 1) return 1;

    return (memo[r][c] = dfs(r + 1, c) + dfs(r, c + 1));
  }
}

// ─────────────────────────────────────────────────────────────────────────────────
// Bottom-up DP (Tabulation)
// Time: O(m * n)
// Space: O(m * n)
function uniquePaths_BUT(m: number, n: number): number {
  // dp[r][c] = number of unique paths from (r, c) to destination.
  const dp = Array.from({ length: m }, () => Array(n).fill(0));

  // Base case: exactly one way to reach the destination from itself.
  dp[m - 1][n - 1] = 1;

  // Traverse backwards, building results from bottom-right to top-left.
  for (let r = m - 1; r >= 0; r--) {
    for (let c = n - 1; c >= 0; c--) {
      // Preserve the destination's base case.
      if (r === m - 1 && c === n - 1) continue;

      // Out-of-bounds moves contribute zero paths.
      const down = r + 1 < m ? dp[r + 1][c] : 0;
      const right = c + 1 < n ? dp[r][c + 1] : 0;

      // Total paths = paths from moving down + paths from moving right.
      dp[r][c] = down + right;
    }
  }

  // Return the total paths from the starting position.
  return dp[0][0];
}

// ─────────────────────────────────────────────────────────────────────────────────
// Bottom-up tabulation [with padding]
// Time: O(m * n)
// Space: O(m * n)
function uniquePaths_BUTP(m: number, n: number): number {
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  dp[m - 1][n - 1] = 1;

  for (let r = m - 1; r >= 0; r--) {
    for (let c = n - 1; c >= 0; c--) {
      dp[r][c] += dp[r + 1][c] + dp[r][c + 1];
    }
  }

  // console.log(serializeForDisplay(dp)); // visualize

  return dp[0][0];
}

// ─────────────────────────────────────────────────────────────────────────────────
// Bottom-up DP (Space Optimized)
// Time: O(m * n)
// Space: O(n)
function uniquePaths_SO(m: number, n: number): number {
  // First row: each cell has exactly one path from the starting position.
  const dp = Array(n).fill(1);

  // Process remaining rows using the same 1D array.
  for (let r = 1; r < m; r++) {
    for (let c = 1; c < n; c++) {
      // dp[c] holds paths from above (previous row).
      // dp[c - 1] holds paths from the left (current row).
      dp[c] += dp[c - 1];
    }

    // console.log(serializeForDisplay(dp)); // visualize
  }

  // Return the number of paths to the destination.
  return dp[n - 1];
}

// ─────────────────────────────────────────────────────────────────────────────────
const cases: TestCase<typeof uniquePaths_BUT>[] = [
  { input: [3, 7], output: 28 },
  { input: [3, 2], output: 3 },
  { input: [3, 6], output: 21 },
  { input: [3, 3], output: 6 },
];

runTests(uniquePaths_SO, cases);
runCompare(
  [uniquePaths_TDM, uniquePaths_BUT, uniquePaths_BUTP, uniquePaths_SO],
  cases,
);
