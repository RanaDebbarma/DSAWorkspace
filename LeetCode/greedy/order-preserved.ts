import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// time: O(n + m)
// space: O(n)
// n = order.length; m = str.length
function orderPreserved(order: string, str: string): boolean {
  // Map each character to its position in the reference sequence.
  const map = new Map<string, number>();
  for (let i = 0; i < order.length; i++) {
    map.set(order[i], i);
  }

  let o = -1; // Index of the last matched character in order.
  let i = 0;

  while (i < str.length) {
    const ch = str[i++];

    if (map.has(ch)) {
      const nextIdx = map.get(ch)!;

      if (nextIdx === o) continue; // Allow repeated characters.
      if (nextIdx > o) o = nextIdx; // Advance to a later character.
      else return false; // Reject characters appearing out of order.
    }
  }

  return true;
}

const cases: TestCase<typeof orderPreserved>[] = [
  { input: ["ABCD", "AAAABBBBCCCCDDD"], output: true },
  { input: ["ABCD", "AAA---B----D----C"], output: false },
  { input: ["ABCD", "qwerAoiuCiuBxxD"], output: false },
  { input: ["ABCD", "BBBCC"], output: true },
  { input: ["ABCD", "AsdfBasdfgCpoiD"], output: true },
  
  // edge
  { input: ["ABCD", "AD"], output: true },
];

runTests(orderPreserved, cases);
runCompare([orderPreserved], cases);
