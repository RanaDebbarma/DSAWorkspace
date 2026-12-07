import { MinPriorityQueue } from "#ds/heap.js";
import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 787

// Time: O((K + 1) * E * log((K + 1) * E))
// Space: O((K + 2) * V + (K + 1) * E)
// Modified Dijkstra's Algorithm
function findCheapestPrice(
  n: number,
  flights: number[][],
  src: number,
  dst: number,
  k: number,
): number {
  // Build adjacency list: [destination, price]
  const adj: [number, number][][] = Array.from({ length: n }, () => []);

  for (const [from, to, price] of flights) {
    adj[from].push([to, price]);
  }

  // minPrice[node][flightsUsed] = cheapest price to reach node
  // using exactly flightsUsed flights.
  // Maximum allowed flights = k + 1.
  const maxFlights = k + 1;

  const minPrice = Array.from({ length: n }, () =>
    Array(maxFlights + 1).fill(Infinity),
  );

  minPrice[src][0] = 0;

  // Heap entries: [node, totalPrice, flightsUsed]
  // Prioritize states by total price.
  const minHeap = new MinPriorityQueue(
    (state: [number, number, number]) => state[1],
  );

  minHeap.enqueue([src, 0, 0]);

  while (!minHeap.isEmpty()) {
    const [node, totalPrice, flightsUsed] = minHeap.dequeue()!;

    // Skip outdated heap entries.
    if (totalPrice > minPrice[node][flightsUsed]) continue;

    // The first destination state dequeued is optimal.
    if (node === dst) return totalPrice;

    // Cannot take more flights.
    if (flightsUsed === maxFlights) continue;

    const nextFlightsUsed = flightsUsed + 1;

    for (const [neighbor, flightPrice] of adj[node]) {
      const nextPrice = totalPrice + flightPrice;

      // Relax the edge for this specific flight count.
      if (nextPrice < minPrice[neighbor][nextFlightsUsed]) {
        minPrice[neighbor][nextFlightsUsed] = nextPrice;

        minHeap.enqueue([neighbor, nextPrice, nextFlightsUsed]);
      }
    }
  }

  return -1;
}

// Time: O(E * (K + 1))
// Space: O(V)
// Bellman-Ford's Algorithm
function findCheapestPrice_OPT(
  n: number,
  flights: number[][],
  src: number,
  dst: number,
  k: number,
): number {
  // Minimum price to reach each node.
  let minPrice = Array(n).fill(Infinity);
  minPrice[src] = 0;

  // At most K stops means at most K + 1 flights.
  const maxFlights = k + 1;

  for (let i = 0; i < maxFlights; i++) {
    // Snapshot previous distances to limit this round to one extra flight.
    const tmp = [...minPrice];

    for (const [from, to, price] of flights) {
      if (minPrice[from] === Infinity) continue;

      // Relax edge using the previous round's distances.
      tmp[to] = Math.min(tmp[to], minPrice[from] + price);
    }

    // Commit updates after processing all edges.
    minPrice = tmp;
  }

  return minPrice[dst] === Infinity ? -1 : minPrice[dst];
}

const cases: TestCase<typeof findCheapestPrice>[] = [
  {
    input: [
      4,
      [
        [0, 1, 100],
        [1, 2, 100],
        [2, 0, 100],
        [1, 3, 600],
        [2, 3, 200],
      ],
      0,
      3,
      1,
    ],
    output: 700,
  },
  {
    input: [
      3,
      [
        [0, 1, 100],
        [1, 2, 100],
        [0, 2, 500],
      ],
      0,
      2,
      1,
    ],
    output: 200,
  },
  {
    input: [
      3,
      [
        [0, 1, 100],
        [1, 2, 100],
        [0, 2, 500],
      ],
      0,
      2,
      0,
    ],
    output: 500,
  },

  {
    name: "Edge-case",
    input: [
      4,
      [
        [0, 1, 1],
        [1, 2, 1],
        [0, 2, 10],
        [2, 3, 1],
      ],
      0,
      3,
      1,
    ],
    output: 11,
  },
];

runTests(findCheapestPrice_OPT, cases);
runCompare([findCheapestPrice, findCheapestPrice_OPT], cases);
