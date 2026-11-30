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

// Time: O(V²)
// Space: O(V)
// Prim's algorithm [optimal] (Minimum Spanning Tree)
function minCostConnectPoints_OPT(points: number[][]): number {
  const n = points.length;
  const minDist = Array(n).fill(Infinity);
  const visited = new Uint8Array(n);
  let totalCost = 0;

  minDist[0] = 0;

  for (let step = 0; step < n; step++) {
    // -1 means no candidate selected yet (valid indices start at 0).
    // Select the first unvisited vertex, then replace it whenever a cheaper one is found.
    let from = -1;

    // Find the unvisited vertex with the cheapest connection to the MST.
    for (let i = 0; i < n; i++) {
      if (!visited[i] && (from === -1 || minDist[i] < minDist[from])) {
        from = i;
      }
    }

    visited[from] = 1;
    totalCost += minDist[from];

    const [xf, yf] = points[from];

    // Update the cheapest known connections to unvisited vertices.
    for (let to = 0; to < n; to++) {
      if (visited[to]) continue;

      const [xt, yt] = points[to];
      const dist = Math.abs(xf - xt) + Math.abs(yf - yt);

      if (dist < minDist[to]) minDist[to] = dist;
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

runTests(minCostConnectPoints_OPT, cases, { gridMode: "plane" });
runCompare([minCostConnectPoints, minCostConnectPoints_OPT], cases);
