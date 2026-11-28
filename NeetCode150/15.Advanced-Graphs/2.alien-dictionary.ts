import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 269

// time: O(N + V + E)
// space: O(V + E)
// Graph Construction + Kahn's Topological Sort (BFS)
function foreignDictionary(words: string[]): string {
  const len = words.length;
  const graph = new Map<string, Set<string>>();
  const indegree = new Int32Array(26);

  // Initialize graph with all unique characters.
  for (const word of words) {
    for (const ch of word) {
      if (graph.has(ch)) continue;
      graph.set(ch, new Set());
    }
  }

  // Build directed edges by comparing adjacent words.
  for (let i = 0; i < len - 1; i++) {
    const word1 = words[i];
    const word2 = words[i + 1];

    let p = 0;
    let samePrefix = true;

    // Find the first differing character.
    while (p < word1.length && p < word2.length) {
      const ch1 = word1[p];
      const ch2 = word2[p];
      p++;

      if (ch1 !== ch2) {
        samePrefix = false;
        const neighbor = graph.get(ch1)!;

        // Add dependency only if the edge doesn't already exist.
        if (!neighbor.has(ch2)) {
          neighbor.add(ch2);
          indegree[ch2.charCodeAt(0) - 97]++;
        }

        // Only the first differing character determines the order.
        break;
      }
    }

    // A longer word cannot precede its own prefix.
    if (word1.length > word2.length && samePrefix) return "";
  }

  // Topological sort using Kahn's algorithm (BFS).
  const order: string[] = [];
  const queue: string[] = [];
  let head = 0;

  // Start with characters that have no dependencies.
  for (const ch of graph.keys()) {
    if (indegree[ch.charCodeAt(0) - 97] === 0) queue.push(ch);
  }

  while (head < queue.length) {
    const ch = queue[head++];
    order.push(ch);

    // Remove outgoing edges and update indegrees.
    for (const next of graph.get(ch)!) {
      const idx = next.charCodeAt(0) - 97;
      indegree[idx]--;

      // Character is ready once all dependencies are resolved.
      if (indegree[idx] === 0) queue.push(next);
    }
  }

  // If not all characters were processed, the graph contains a cycle.
  return order.length === graph.size ? order.join("") : "";
}

const cases: TestCase<typeof foreignDictionary>[] = [
  { input: [["z", "o"]], output: "zo" },
  { input: [["hrn", "hrf", "er", "enn", "rfnn"]], output: "hernf" },
  { input: [["abc", "ab"]], output: "" },

  //edeg
  { input: [["abc", "aba"]], output: "bca" },
  { input: [["ab", "ac", "ba", "bc"]], output: "abc" },

  // cycle
  { input: [["a", "b", "c", "d", "c"]], output: "" },
];

runTests(foreignDictionary, cases);
runCompare([foreignDictionary], cases);
