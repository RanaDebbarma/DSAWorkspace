import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 1574

// Time: O(n)
// Space: O(1)
function findLengthOfShortestSubarray(arr: number[]): number {
  const n = arr.length;

  // Find longest non-decreasing prefix
  let left = 0;
  while (left + 1 < n && arr[left] <= arr[left + 1]) {
    left++;
  }

  // Already sorted
  if (left === n - 1) return 0;

  // Find longest non-decreasing suffix
  let right = n - 1;
  while (right > 0 && arr[right - 1] <= arr[right]) {
    right--;
  }

  // Remove either the entire suffix or prefix
  let ans = Math.min(n - left - 1, right);

  // Merge prefix and suffix using two pointers
  let l = 0;
  let r = right;

  while (l <= left && r < n) {
    if (arr[l] <= arr[r]) {
      ans = Math.min(ans, r - l - 1);
      l++;
    } else {
      r++;
    }
  }

  return ans;
}

const cases: TestCase<typeof findLengthOfShortestSubarray>[] = [
  { input: [[1, 5, 2, 3]], output: 1 },
  { input: [[3, 2, 1]], output: 2 },
  { input: [[1, 1, 1]], output: 0 },
  { input: [[1, 2, 3, 10, 4, 2, 3, 5]], output: 3 },
  { input: [[5, 4, 3, 2, 1]], output: 4 },
  { input: [[1, 2, 3]], output: 0 },

  // edge
  { input: [[1, 2, 3, 0]], output: 1 },
];

runTests(findLengthOfShortestSubarray, cases);
runCompare([findLengthOfShortestSubarray], cases);
