import { runTests } from "#functions/code-tester.js";

function removeDuplicates(nums: number[]): number {
  const n = nums.length;
  let duplicates = 0;

  for (let i = 1; i < n; i++) {
    if (nums[i] === nums[i - (duplicates + 1)]) duplicates++;
    else if (duplicates > 0) {
      [nums[i], nums[i - duplicates]] = [nums[i - duplicates], nums[i]];
    }
  }

  return n - duplicates;
}

runTests(removeDuplicates, [
  { input: [[1, 1, 2]], output: 2 },
  // [1, 2, "_", "_"]
  {
    input: [[0, 0, 1, 1, 1, 2, 2, 3, 3, 4]],
    output: 5,
  },
  // [0, 1, 2, 3, 4, "_", "_", "_"]
]);
