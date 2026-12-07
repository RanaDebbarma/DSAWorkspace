import { runCompare, runTests, TestCase } from "#functions/code-tester.js";

// LeetCode 252

class Interval {
  start: number;
  end: number;

  constructor(start: number, end: number) {
    this.start = start;
    this.end = end;
  }
}

// Time: O(n log n)
// Space: O(1) auxiliary (excluding sort implementation)
function canAttendMeetings(intervals: Interval[]): boolean {
  if (intervals.length <= 1) return true;

  intervals.sort((a, b) => a.start - b.start);

  let previousEnd = intervals[0].end;

  for (let i = 1; i < intervals.length; i++) {
    if (previousEnd > intervals[i].start) return false;
    previousEnd = intervals[i].end;
  }

  return true;
}

const I = (s: number, e: number) => new Interval(s, e);

const cases: TestCase<typeof canAttendMeetings>[] = [
  { input: [[I(0, 30), I(5, 10), I(15, 20)]], output: false },
  { input: [[I(5, 8), I(9, 15)]], output: true },
];

runTests(canAttendMeetings, cases, { showStringInput: false });
runCompare([canAttendMeetings], cases);
