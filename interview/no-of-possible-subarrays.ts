/*
Problem: Count Subarrays with Bounded Cost

Description:
You are given an array of integers `nums` and an integer `k`.

The cost of a subarray is defined as:
Cost = (maximum element of subarray - minimum element of subarray) * length of subarray

Return the total number of subarrays whose **cost** is less than or equal to `k`.

Constraints:

  1 <= nums.length <= 10^5
  1 <= nums[i] <= 10^9
  0 <= k <= 10^15

Example:

  Input: nums = [1, 3, 2], k = 4
  Output: 5
  Explanation: The valid subarrays are `[1]`, `[3]`, `[2]`, `[1, 3]`, and `[3, 2]`. 
  (Subarray `[1, 3, 2]` has cost `(3-1) * 3 = 6`, which is > 4).

Follow-up: Can you solve this in $O(n)$ time complexity using two monotonic deques?
*/

import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

function subArrays(nums: number[], k: number): number {
  const n = nums.length;

  // Decreasing deque: maintains maximum indices.
  const maxDeque: number[] = [];

  // Increasing deque: maintains minimum indices.
  const minDeque: number[] = [];

  let maxHead = 0;
  let minHead = 0;

  let start = 0;
  let subArraysFound = 0;

  for (let i = 0; i < n; i++) {
    // Maintain decreasing monotonic deque.
    while (
      maxDeque.length > maxHead &&
      nums[maxDeque[maxDeque.length - 1]] <= nums[i]
    ) {
      maxDeque.pop();
    }

    maxDeque.push(i);

    // Maintain increasing monotonic deque.
    while (
      minDeque.length > minHead &&
      nums[minDeque[minDeque.length - 1]] >= nums[i]
    ) {
      minDeque.pop();
    }

    minDeque.push(i);

    // Shrink window until its cost is valid.
    while (
      (nums[maxDeque[maxHead]] - nums[minDeque[minHead]]) * (i - start + 1) >
      k
    ) {
      start++;

      // Remove expired maximum/minimum indices.
      if (maxDeque[maxHead] < start) maxHead++;
      if (minDeque[minHead] < start) minHead++;
    }

    // Count all valid subarrays ending at i.
    subArraysFound += i - start + 1;
  }

  return subArraysFound;
}

const cases: TestCase<typeof subArrays>[] = [
  { input: [[1, 3, 2], 4], output: 5 },
  { input: [[1, 2, 3], 3], output: 5 },
  { input: [[5, 5, 5], 0], output: 6 },
  { input: [[1, 3, 2, 4], 4], output: 7 },
];

runTests(subArrays, cases);
runCompare([subArrays], cases);

