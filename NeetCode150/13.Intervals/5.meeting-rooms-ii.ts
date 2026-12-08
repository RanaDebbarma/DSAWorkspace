import { MinPriorityQueue } from "#ds/heap.js";
import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 253

class Interval {
  start: number;
  end: number;

  constructor(start: number, end: number) {
    this.start = start;
    this.end = end;
  }
}

// Time: O(n log n)
// Space: O(n)
// Min-heap tracks the end times of currently occupied rooms.
function minMeetingRooms(intervals: Interval[]): number {
  if (intervals.length === 0) return 0;

  // Process meetings chronologically by start time.
  intervals.sort((a, b) => a.start - b.start);

  const occupiedRooms = new MinPriorityQueue();
  let maxRooms = 0;

  for (const { start, end } of intervals) {
    // Release all rooms whose meetings have already ended.
    // A room ending exactly when another starts can be reused.
    while (!occupiedRooms.isEmpty() && occupiedRooms.peek()! <= start) {
      occupiedRooms.dequeue();
    }

    // Assign an available room or allocate a new one.
    // Store the ending time of the current meeting.
    occupiedRooms.enqueue(end);

    // Track the maximum number of simultaneously occupied rooms.
    maxRooms = Math.max(maxRooms, occupiedRooms.size());
  }

  return maxRooms;
}

const I = (start: number, end: number) => new Interval(start, end);

const cases: TestCase<typeof minMeetingRooms>[] = [
  { input: [[I(0, 40), I(5, 10), I(15, 20)]], output: 2 },
  { input: [[I(4, 9)]], output: 1 },

  {
    name: "Edge-case",
    input: [[I(0, 2), I(1, 3), I(4, 6), I(5, 7)]],
    output: 2,
  },
];

runTests(minMeetingRooms, cases, { showStringInput: false });
runCompare([minMeetingRooms], cases);
