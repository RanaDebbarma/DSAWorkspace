import { MinPriorityQueue } from "#ds/heap.js";
import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 778

// Time: O(V log V) where V = ROWS * COLS
// Space: O(V)
// Dijkstra's algorithm (Minimax shortest path)
function swimInWater(grid: number[][]): number {
  const ROWS = grid.length;
  const COLS = grid[0].length;

  const DIRECTIONS = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];

  // minTime[r][c] = minimum possible maximum elevation
  // encountered along a path from the start to (r, c).
  const minTime = Array.from({ length: ROWS }, () =>
    Array(COLS).fill(Infinity),
  );

  minTime[0][0] = grid[0][0];

  // Min-heap: [maximum elevation encountered, [row, col]]
  const minHeap = new MinPriorityQueue(
    (entry: [number, [number, number]]) => entry[0],
  );

  minHeap.enqueue([grid[0][0], [0, 0]]);

  while (!minHeap.isEmpty()) {
    const [time, [r, c]] = minHeap.dequeue()!;

    // Skip outdated entries whose costs have already improved.
    if (time > minTime[r][c]) continue;

    // The first time we dequeue the destination,
    // its minimum possible cost is finalized.
    if (r === ROWS - 1 && c === COLS - 1) return time;

    for (const [dr, dc] of DIRECTIONS) {
      const nr = r + dr;
      const nc = c + dc;

      // Skip out-of-bounds neighbors.
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) {
        continue;
      }

      // Path cost is the maximum elevation encountered so far.
      const nextTime = Math.max(time, grid[nr][nc]);

      // Relax only when we discover a better path.
      if (nextTime < minTime[nr][nc]) {
        minTime[nr][nc] = nextTime;
        minHeap.enqueue([nextTime, [nr, nc]]);
      }
    }
  }

  return minTime[ROWS - 1][COLS - 1];
}

const cases: TestCase<typeof swimInWater>[] = [
  {
    input: [
      [
        [0, 2],
        [1, 3],
      ],
    ],
    output: 3,
  },
  {
    input: [
      [
        [0, 1, 2, 3, 4],
        [24, 23, 22, 21, 5],
        [12, 13, 14, 15, 16],
        [11, 17, 18, 19, 20],
        [10, 9, 8, 7, 6],
      ],
    ],
    output: 16,
  },
  {
    input: [
      [
        [0, 1, 2, 10],
        [9, 14, 4, 13],
        [12, 3, 8, 15],
        [11, 5, 7, 6],
      ],
    ],
    output: 8,
  },
  {
    input: [
      [
        [0, 1, 8],
        [2, 7, 6],
        [3, 4, 5],
      ],
    ],
    output: 5,
  },
];

runTests(swimInWater, cases, { showStringInput: false });
runCompare([swimInWater], cases);
