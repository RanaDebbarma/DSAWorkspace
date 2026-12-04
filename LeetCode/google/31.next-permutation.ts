import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 31

// time: o(n)
// space: o(n)
function nextPermutation(nums: number[]): number[] {
  const n = nums.length;

  let breakPoint = -1;

  for (let i = n - 2; i >= 0; i--) {
    if (nums[i] < nums[i + 1]) {
      breakPoint = i;
      break;
    }
  }

  if (breakPoint < 0) {
    return nums.reverse();
  }

  for (let i = n - 1; i > breakPoint; i--) {
    if (nums[i] > nums[breakPoint]) {
      [nums[i], nums[breakPoint]] = [nums[breakPoint], nums[i]];
      break;
    }
  }

  let left = breakPoint + 1;
  let right = n - 1;

  while (left < right) {
    [nums[left], nums[right]] = [nums[right], nums[left]];
    left++;
    right--;
  }

  return nums;
}

// time: o(n)
// space: o(1)
function nextPermutation_OPT(nums: number[]): number[] {
  const n = nums.length;

  // Find the rightmost increasing pair
  let pivot = n - 2;
  while (pivot >= 0 && nums[pivot] >= nums[pivot + 1]) pivot--;

  // Already the largest permutation
  if (pivot < 0) return nums.reverse();

  // Find the smallest number greater than the pivot
  let successor = n - 1;
  while (nums[successor] <= nums[pivot]) successor--;

  // Swap pivot and successor
  [nums[pivot], nums[successor]] = [nums[successor], nums[pivot]];

  // Reverse the suffix to obtain the smallest possible permutation
  let left = pivot + 1;
  let right = n - 1;

  while (left < right) {
    [nums[left], nums[right]] = [nums[right], nums[left]];
    left++;
    right--;
  }

  return nums;
}

const cases: TestCase<typeof nextPermutation>[] = [
  { input: [[1, 2]], output: [2, 1] },
  { input: [[1, 2, 3]], output: [1, 3, 2] },
  { input: [[3, 2, 1]], output: [1, 2, 3] },
  { input: [[1, 1, 5]], output: [1, 5, 1] },
  { input: [[2, 1, 5, 4, 3, 0, 0]], output: [2, 3, 0, 0, 1, 4, 5] },
];

runTests(nextPermutation, cases);
runCompare([nextPermutation, nextPermutation_OPT], cases);
