import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 62

// Time: O(m * n)
// Space: O(m * n)
// Top-Down Memo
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

const cases: TestCase<typeof uniquePaths_TDM>[] = [
  { input: [3, 7], output: 28 },
  { input: [3, 2], output: 3 },
  { input: [3, 6], output: 21 },
  { input: [3, 3], output: 6 },
];

runTests(uniquePaths_TDM, cases);
runCompare([uniquePaths_TDM], cases);
