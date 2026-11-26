import { PriorityQueue } from "#ds/heap.js";
import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 743

// time: O((V + E) log E)
// space: O(V + E)
// Djikstra Algorithm
function networkDelayTime(times: number[][], n: number, k: number): number {
  // 1-indexed adjacency list: graph[from] -> [to, weight]
  const graph: [number, number][][] = Array.from({ length: n + 1 }, () => []);

  for (const [from, to, weight] of times) {
    graph[from].push([to, weight]);
  }

  // Shortest known arrival time from source node k
  const minDelay = Array(n + 1).fill(Infinity);
  minDelay[k] = 0;

  // Min-heap ordered by total elapsed time: [node, currTime]
  const minHeap = new PriorityQueue<[number, number]>((a, b) => a[1] - b[1]);
  minHeap.enqueue([k, 0]);

  while (!minHeap.isEmpty()) {
    const [node, currTime] = minHeap.dequeue()!;

    // Skip outdated entries if a faster path to `node` was already found
    if (currTime > minDelay[node]) continue;

    // Relax outgoing edges from `node`
    for (const [neighbor, weight] of graph[node]) {
      const arrivalTime = currTime + weight;

      if (arrivalTime < minDelay[neighbor]) {
        minDelay[neighbor] = arrivalTime;
        minHeap.enqueue([neighbor, arrivalTime]); // Push total elapsed time, not edge weight
      }
    }
  }

  // Answer is the latest arrival time; -1 if any node is unreachable
  let maxDelay = 0;

  for (let i = 1; i <= n; i++) {
    if (minDelay[i] === Infinity) return -1;
    maxDelay = Math.max(maxDelay, minDelay[i]);
  }

  return maxDelay;
}

const cases: TestCase<typeof networkDelayTime>[] = [
  {
    input: [
      [
        [2, 1, 1],
        [2, 3, 1],
        [3, 4, 1],
      ],
      4,
      2,
    ],
    output: 2,
  },
  { input: [[[1, 2, 1]], 2, 1], output: 1 },
  { input: [[[1, 2, 1]], 2, 2], output: -1 },
  {
    input: [
      [
        [1, 2, 1],
        [2, 3, 1],
        [1, 4, 4],
        [3, 4, 1],
      ],
      4,
      1,
    ],
    output: 3,
  },
  {
    input: [
      [
        [1, 2, 1],
        [2, 3, 1],
      ],
      3,
      2,
    ],
    output: -1,
  },
];

runTests(networkDelayTime, cases, { isDirected: true });
runCompare([networkDelayTime], cases);
