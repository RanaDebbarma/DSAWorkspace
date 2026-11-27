import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 269

// time: O(N + V + E)
// space: O(V + E)
// Graph Construction + Kahn's Topological Sort (BFS)
function foreignDictionary(words: string[]): string {
  const len = words.length;
  const graph = new Map<string, Set<string>>();
  const indegree = new Int32Array(26);

  // Initialize every unique character, including isolated nodes.
  for (const word of words) {
    for (const ch of word) {
      if (graph.has(ch)) continue;
      graph.set(ch, new Set());
    }
  }

  // Build directed edges from adjacent words.
  for (let i = 0; i < len - 1; i++) {
    const word1 = words[i];
    const word2 = words[i + 1];

    // A longer word cannot precede its exact prefix.
    if (word1.length > word2.length && word1.startsWith(word2)) return "";

    // Only the first differing character determines the ordering.
    let p = 0;
    while (p < word1.length && p < word2.length) {
      const ch1 = word1[p];
      const ch2 = word2[p];
      p++;

      if (ch1 !== ch2) {
        const neighbors = graph.get(ch1)!;

        // Avoid duplicate edges and incorrect indegree counts.
        if (!neighbors.has(ch2)) {
          neighbors.add(ch2);
          indegree[ch2.charCodeAt(0) - 97]++;
        }

        break;
      }
    }
  }

  // Kahn's algorithm: start with all zero-indegree nodes.
  const order: string[] = [];
  const queue: string[] = [];
  let head = 0;

  for (const [ch] of graph) {
    if (indegree[ch.charCodeAt(0) - 97] === 0) {
      queue.push(ch);
    }
  }

  // Process nodes in topological order.
  while (head < queue.length) {
    const ch = queue[head++]!;
    order.push(ch);

    for (const neighbor of graph.get(ch)!) {
      const idx = neighbor.charCodeAt(0) - 97;

      // Remove the processed dependency.
      indegree[idx]--;

      if (indegree[idx] === 0) {
        queue.push(neighbor);
      }
    }
  }

  // If some nodes remain, the graph contains a cycle.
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
