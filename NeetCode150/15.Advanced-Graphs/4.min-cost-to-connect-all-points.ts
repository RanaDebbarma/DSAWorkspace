import { MinPriorityQueue } from "#ds/heap.js";
import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 1584

// Time: O(V² log V)
// Space: O(V²) - heap can contain multiple entries per vertex
// Prim's algorithm (Minimum Spanning Tree)
function minCostConnectPoints(points: number[][]): number {
  const n = points.length;
  const minDist = Array(n).fill(Infinity);
  const visited = new Array(n).fill(false);
  let totalCost = 0;

  // [edge weight, destination node]
  const minHeap = new MinPriorityQueue((entry: number[]) => entry[0]);

  minDist[0] = 0;
  minHeap.enqueue([0, 0]);

  while (!minHeap.isEmpty()) {
    const [w, from] = minHeap.dequeue()!;

    // Skip stale entries for already-connected vertices.
    if (visited[from]) continue;

    visited[from] = true;
    totalCost += w;

    const [xf, yf] = points[from];

    // Update the cheapest known connection for every unvisited vertex.
    for (let to = 0; to < n; to++) {
      if (visited[to]) continue;

      const [xt, yt] = points[to];
      const dist = Math.abs(xf - xt) + Math.abs(yf - yt);

      if (dist < minDist[to]) {
        minDist[to] = dist;
        minHeap.enqueue([dist, to]);
      }
    }
  }

  return totalCost;
}

const cases: TestCase<typeof minCostConnectPoints>[] = [
  {
    input: [
      [
        [0, 0],
        [2, 2],
        [3, 10],
        [5, 2],
        [7, 0],
      ],
    ],
    output: 20,
  },
  {
    input: [
      [
        [3, 12],
        [-2, 5],
        [-4, 1],
      ],
    ],
    output: 18,
  },
  {
    input: [
      [
        [0, 0],
        [2, 2],
        [3, 3],
        [2, 4],
        [4, 2],
      ],
    ],
    output: 10,
  },
];

runTests(minCostConnectPoints, cases, { gridMode: "plane" });
runCompare([minCostConnectPoints], cases);
