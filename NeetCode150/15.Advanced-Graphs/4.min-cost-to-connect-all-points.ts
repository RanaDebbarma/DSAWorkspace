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
  let edgesUsed = 0;

  // [edge weight, destination node]
  const minHeap = new MinPriorityQueue((entry: number[]) => entry[0]);

  minDist[0] = 0;
  minHeap.enqueue([0, 0]);

  while (edgesUsed < n && !minHeap.isEmpty()) {
    const [w, from] = minHeap.dequeue()!;

    // Skip stale entries for already-connected vertices.
    if (visited[from]) continue;

    visited[from] = true;
    totalCost += w;
    edgesUsed++;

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

// Time:  O(V² log V)
// Space: O(V²)
// Kruskal's Algorithm — Minimum Spanning Tree
function minCostConnectPoints_KuA(points: number[][]): number {
  const n = points.length;
  let totalCost = 0;

  type Edge = {
    from: number;
    to: number;
    weight: number;
  };

  const edges: Edge[] = [];

  // Generate all unique undirected edges.
  // Complete graph: E = V * (V - 1) / 2
  // Time: O(V²)
  for (let from = 0; from < n; from++) {
    const [x1, y1] = points[from];

    // Start at from + 1 to avoid duplicate edges.
    for (let to = from + 1; to < n; to++) {
      const [x2, y2] = points[to];

      const weight = Math.abs(x1 - x2) + Math.abs(y1 - y2);

      edges.push({ from, to, weight });
    }
  }

  // Process cheapest edges first.
  // Time: O(E log E) = O(V² log V)
  edges.sort((a, b) => a.weight - b.weight);

  const dsu = new DSU(Array.from({ length: n }, (_, i) => i));
  let edgesUsed = 0;

  // Greedily select edges that don't create cycles.
  // Time: O(E * α(V))
  for (const { from, to, weight } of edges) {
    // Union returns false if both vertices are already connected.
    if (dsu.union(from, to)) {
      totalCost += weight;
      edgesUsed++;
    }

    // An MST with V vertices contains exactly V - 1 edges.
    if (edgesUsed === n - 1) break;
  }

  return totalCost;
}

// DSU data structure for Kruskal's algo implementation
class DSU<T> {
  private parent = new Map<T, T>();
  private size = new Map<T, number>();

  constructor(nodes: Iterable<T>) {
    for (const node of nodes) {
      this.parent.set(node, node);
      this.size.set(node, 1);
    }
  }

  find(n: T): T {
    const parent = this.parent.get(n)!;

    if (parent === n) return n;

    // Path compression: flatten the tree during traversal.
    const root = this.find(parent);
    this.parent.set(n, root);

    return root;
  }

  union(n1: T, n2: T): boolean {
    let root1 = this.find(n1);
    let root2 = this.find(n2);

    if (root1 === root2) return false;

    const size1 = this.size.get(root1)!;
    const size2 = this.size.get(root2)!;

    // Union by size: attach smaller tree under larger tree.
    if (size1 < size2) {
      [root1, root2] = [root2, root1];
    }

    this.parent.set(root2, root1);
    this.size.set(root1, size1 + size2);

    return true;
  }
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
  {
    name: "Edge-case",
    input: [
      [
        [0, 8],
        [1, 0],
        [8, 8],
        [0, 0],
      ],
    ],
    output: 17,
  },
];

runTests(minCostConnectPoints_OPT, cases, { gridMode: "plane" });
runCompare(
  [minCostConnectPoints, minCostConnectPoints_KuA, minCostConnectPoints_OPT],
  cases,
);
