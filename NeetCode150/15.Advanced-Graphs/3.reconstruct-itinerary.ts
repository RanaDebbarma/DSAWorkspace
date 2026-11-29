import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 332

// Time: O(E log E)
// Space: O(E)
// Hierholzer's Algorithm (Eulerian Path
function findItinerary(tickets: string[][]): string[] {
  const path: string[] = [];
  const graph = new Map<string, string[]>();

  for (const [from, to] of tickets) {
    if (!graph.has(from)) graph.set(from, []);
    graph.get(from)!.push(to);
  }

  // Reverse sort so pop() consumes the smallest destination first.
  for (const destinations of graph.values()) {
    destinations.sort((a, b) => b.localeCompare(a));
  }

  const stack: string[] = ["JFK"];

  while (stack.length) {
    const currAirport = stack.at(-1)!;
    const nextAirports = graph.get(currAirport) ?? [];

    // Consume an unused ticket and continue traversing.
    if (nextAirports.length) stack.push(nextAirports.pop()!);
    // Finalize the airport when no outgoing tickets remain.
    else path.push(stack.pop()!);
  }

  // Reverse postorder to obtain the Eulerian path.
  return path.reverse();
}

const cases: TestCase<typeof findItinerary>[] = [
  // lc
  {
    input: [
      [
        ["MUC", "LHR"],
        ["JFK", "MUC"],
        ["SFO", "SJC"],
        ["LHR", "SFO"],
      ],
    ],
    output: ["JFK", "MUC", "LHR", "SFO", "SJC"],
  },
  {
    input: [
      [
        ["JFK", "SFO"],
        ["JFK", "ATL"],
        ["SFO", "ATL"],
        ["ATL", "JFK"],
        ["ATL", "SFO"],
      ],
    ],
    output: ["JFK", "ATL", "JFK", "SFO", "ATL", "SFO"],
  },

  // // nc
  // {
  //   input: [
  //     [
  //       ["BUF", "HOU"],
  //       ["HOU", "SEA"],
  //       ["JFK", "BUF"],
  //     ],
  //   ],
  //   output: ["JFK", "BUF", "HOU", "SEA"],
  // },
  // {
  //   input: [
  //     [
  //       ["HOU", "JFK"],
  //       ["SEA", "JFK"],
  //       ["JFK", "SEA"],
  //       ["JFK", "HOU"],
  //     ],
  //   ],
  //   output: ["JFK", "HOU", "JFK", "SEA", "JFK"],
  // },

  // edge
  {
    input: [
      [
        ["JFK", "KUL"],
        ["JFK", "NRT"],
        ["NRT", "JFK"],
      ],
    ],
    output: ["JFK", "NRT", "JFK", "KUL"],
  },
  {
    input: [
      [
        ["JFK", "JFK"],
        ["JFK", "A"],
      ],
    ],
    output: ["JFK", "JFK", "A"],
  },
];

runTests(findItinerary, cases, { isDirected: true });
runCompare([findItinerary], cases);
