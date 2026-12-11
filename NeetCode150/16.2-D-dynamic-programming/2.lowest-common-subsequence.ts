import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 1143

// ────────────────────────────────────────────────────────────────────────────
// Time: O(2^(n+m))
// Space: O(n + m)
function lowestCommonSubsequence_BF(text1: string, text2: string): number {
  const n = text1.length;
  const m = text2.length;

  return dfs(0, 0);

  function dfs(s1: number, s2: number): number {
    if (s1 >= n || s2 >= m) return 0;

    if (text1[s1] === text2[s2]) {
      return 1 + dfs(s1 + 1, s2 + 1);
    }

    return Math.max(dfs(s1 + 1, s2), dfs(s1, s2 + 1));
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Top-Down Memoization
// Time: O(m * n)
// Space: O(n * m)
function lowestCommonSubsequence_TDM(text1: string, text2: string): number {
  const n = text1.length;
  const m = text2.length;

  const memo = Array.from({ length: n }, () => Array(m).fill(-1));

  return dfs(0, 0);

  function dfs(s1: number, s2: number): number {
    if (s1 >= n || s2 >= m) return 0;

    if (memo[s1][s2] !== -1) return memo[s1][s2];

    if (text1[s1] === text2[s2]) {
      return (memo[s1][s2] = 1 + dfs(s1 + 1, s2 + 1));
    }

    return (memo[s1][s2] = Math.max(dfs(s1 + 1, s2), dfs(s1, s2 + 1)));
  }
}

// ────────────────────────────────────────────────────────────────────────────
// Bottom-up tabulation
// Time: O(m * n)
// Space: O(n * m)
function lowestCommonSubsequence_BUT(text1: string, text2: string): number {
  const n = text1.length;
  const m = text2.length;

  const dp = Array.from({ length: n + 1 }, () => Array(m + 1).fill(0));

  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (text1[i] === text2[j]) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  return dp[0][0];
}

// ────────────────────────────────────────────────────────────────────────────
const cases: TestCase<typeof lowestCommonSubsequence_BF>[] = [
  { input: ["abcde", "ace"], output: 3 },
  { input: ["abc", "abc"], output: 3 },
  { input: ["abc", "def"], output: 0 },
  { input: ["cat", "crabt"], output: 3 },
  { input: ["abcd", "abcd"], output: 4 },
  { input: ["abcd", "efgh"], output: 0 },

  // edge cases
  { input: ["abc", "bac"], output: 2 },
  { input: ["a", "aa"], output: 1 },
  { input: ["abcz", "zabc"], output: 3 },
  { input: ["zabc", "abcz"], output: 3 },
];

runTests(lowestCommonSubsequence_TDM, cases);
runCompare(
  [
    lowestCommonSubsequence_BF,
    lowestCommonSubsequence_TDM,
    lowestCommonSubsequence_BUT,
  ],
  cases,
);
