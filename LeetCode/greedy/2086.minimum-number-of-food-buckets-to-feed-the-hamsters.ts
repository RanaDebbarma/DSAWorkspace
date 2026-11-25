import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 2086

// time: O(n)
// space: O(1)
// Greedy
function minimumBuckets(hamsters: string): number {
  let buckets = 0;
  let i = 0;
  const len = hamsters.length;

  while (i < len) {
    // skip empty spots
    if (hamsters[i] !== "H") {
      i++;
      continue;
    }

    // Prefer placing a bucket to the right to maximize future coverage
    if (i + 1 < len && hamsters[i + 1] === ".") {
      buckets++;
      i += 3; // Skip index i+1 (bucket) and i+2 (already fed if 'H')
    }
    // Otherwise, place a bucket to the left if possible
    else if (i > 0 && hamsters[i - 1] === ".") {
      buckets++;
      i++;
    }
    // Trapped hamster with no adjacent empty spot
    else return -1;
  }

  return buckets;
}

const cases: TestCase<typeof minimumBuckets>[] = [
  { input: ["H..H"], output: 2 },
  { input: [".H.H."], output: 1 },
  { input: [".HHH."], output: -1 },

  // edge
  { input: [".H.H...H.H."], output: 2 },
  { input: [".H.H...H..H..."], output: 3 },

  { input: ["H"], output: -1 },
  { input: ["HH"], output: -1 },

  { input: [".HH."], output: 2 },

  { input: ["H.H"], output: 1 },
  { input: ["H.H.H"], output: 2 },
];

runTests(minimumBuckets, cases);
runCompare([minimumBuckets], cases);
