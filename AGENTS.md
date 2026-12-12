# DSAWorkspace — Framework & Agent Instructions

This repository is a local TypeScript practice and testing framework for LeetCode and NeetCode problems. It runs tests with zero external test runner boilerplate using `tsx`.

---

## 🚀 Execution & Commands

* **Run any problem file**:
  ```bash
  pnpm exec tsx "<path-to-file>"
  # Examples:
  # pnpm exec tsx "NeetCode150/10.Heap-Priority-Queue/1.kth-largest-element-in-a-stream.ts"
  # pnpm exec tsx "NeetCode150/7.Trees/1.invert-binary-tree.ts"
  ```
* **Run framework test suite**:
  ```bash
  pnpm test
  ```
* **CLI helper scripts**:
  * `pnpm new`: Interactively scaffolds a new solution file, auto-detecting the most recently modified directory, calculating the next problem number, and parsing test cases from clipboard.
  * `pnpm template [file]`: Applies/replaces boilerplate template into an existing file.
  * `pnpm populate [file]`: Appends parsed LeetCode test cases from clipboard into `runTests` or `runClassTests`.
  * `pnpm title [input]`: Formats problem title and copies slug to clipboard.

---

## 📦 Imports & Subpaths

TypeScript path aliases are configured in `package.json` and `tsconfig.json`:

```typescript
import { runTests, runClassTests, runCompare } from "#runner";
import { TreeNode, createBinaryTree } from "#ds/tree.js";
import { ListNode, createLinkedList, createCyclicLinkedList } from "#ds/linked-list.js";
import { GraphNode, createGraph } from "#ds/graph.js";
import { MinPriorityQueue, MaxPriorityQueue, PriorityQueue, MinHeap, MaxHeap } from "#ds/heap.js";
import { smartCompare, compareUnorderedArrays } from "#utils/compare.js";
```

---

## 🧪 Testing Patterns

### 1. Standard Function Problems (`runTests`)
```typescript
import { runTests } from "#runner";

function solve(...): ReturnType { ... }

runTests(solve, [
  {
    input: [/* arguments matching solve parameters */],
    output: /* expected return value */,
    unordered?: boolean, // Order-insensitive array comparison (optional)
    anyOf?: any[],       // Additional valid answers — output is also valid. (optional)
  },
], {
  // TestOptions (all optional):
  // showHeader?: boolean;       // Default: true
  // visualizeInput?: boolean;   // Default: true (renders trees, 2D grids, graphs)
  // visualizeOutput?: boolean;  // Default: true (renders visual tables/trees/graphs for output & diff)
  // showStringInput?: boolean;  // Default: true
  // unordered?: boolean;        // Default: false
  // anyOf?: any[];              // Per-test-case list of additional valid answers (output is also valid)
  // compare?: ComparatorFn;     // Custom suite-level comparator (actual, expected, actualInput) => boolean
  // showHint?: boolean;         // Default: true (shows index mismatch hint)
  // rawOutput?: boolean | number; // Default: false (Node raw inspect without green color; wraps arrays across lines cleanly)
  // hideBigOutput?: boolean | number | "omit"; // Default: false (hides large outputs with <hidden (N items)> badge or omits them)
  // hideOutput?: boolean | "omit"; // Default: false (hides output across all test cases, or "omit" to remove line)
  // showOutput?: boolean;       // Default: true (when false, suppresses output display)
  // isDirected?: boolean;       // Explicitly set graph direction (true/false) across suite
  // reverseEdges?: boolean;     // Flip edge direction in graph visualizations (swaps u↔v)
  // gridMode?: GridMode;        // 'auto' | 'board' | 'maze' | 'binary' | 'sudoku' | 'numeric' | 'chess' | 'plane' | 'none'
  // gridMapping?: GridMapping;  // Custom cell mapping & color-coding, e.g. { 2147483647: { label: "INF", color: "#74b9ff" }, [-1]: { label: "W", color: "#ff7675" }, 0: { label: "T", color: "#f1c40f" } }
});
```

### 2. Class Design / Interactive OOP Problems (`runClassTests`)
```typescript
import { runClassTests } from "#runner";

class MyClass { ... }

runClassTests(MyClass, [
  {
    operations: ["MyClass", "methodA", "methodB"],
    args: [[/* constructor args */], [/* methodA args */], [/* methodB args */]],
    expected: [null, expectedA, expectedB],
  },
]);
```

### 3. Comparing Multiple Implementations (`runCompare` / `runTests`)
```typescript
import { runCompare, runTests } from "#runner";

function solve_BF(...): ReturnType { ... }
function solve_DP(...): ReturnType { ... }
function solve_Optimal(...): ReturnType { ... }

// runTests with an array runs each function individually (full PASS/FAIL output per function):
runTests([solve_BF, solve_DP, solve_Optimal], tests);
// equivalent to:
// runTests(solve_BF, tests);
// runTests(solve_DP, tests);
// runTests(solve_Optimal, tests);

// runCompare runs all functions side-by-side with compact timing comparison:
runCompare([solve_BF, solve_DP, solve_Optimal], tests, {
  // CompareOptions (all optional):
  // fnLabel?: "both" | "number" | "name"; // Default: "name" (collapses summary table to 2 columns on narrow terminals)
  // summaryOnly?: boolean;  // Default: true (when false, prints per-test execution rows with inputs and timings)
  // showStringInput?: boolean; // Default: true (when false, omits inline input values)
  // showHeader?: boolean;   // Default: dynamic (false when function names fit directly in the summary table, true when numbers [1] are used as a legend)
  // compareFormat?: "multiplier" | "percent" | "none" | false; // Default: "multiplier" (e.g. 1.00× vs 32.58× or — vs +3158%)
  // compareMode?: "slower" | "faster" | "baseline"; // Default: "faster" (header "Faster" / "Slower" / "vs [1]")
  // showPercent?: boolean;   // Alias to toggle relative comparison column. Default: true
  // showFastest?: boolean;   // Default: true (shows ◀ badge on the fastest function)
});
```
`runCompare` displays a compact per-test timing row with `✓`/`✗`, fastest indicator (`◀`), relative speed comparison column (`Slower`, `Faster`, or `vs [1]`), and an aggregated summary table with average and total runtimes.

---

## 🔍 Built-in Framework Capabilities

1. **`smartCompare` Comparison Engine**:
   * Automatically deep-compares primitives, objects, `TreeNode`, `ListNode` (handles cycles safely), and `GraphNode`.
   * Floating-point tolerance: Automatically allows `1e-5` difference.
   * Unordered comparisons: Handles 1D and 2D arrays order-insensitively when `{ unordered: true }` or for recognized problems (3Sum, Group Anagrams, Subsets).
   * **Topological Sort Auto-Detection**: Automatically validates DAG ordering constraints when multiple valid topological orderings exist (e.g. Course Schedule II / LeetCode 210) without needing manual configuration.
   * **Longest Palindromic Substring Auto-Detection**: Accepts any equal-length palindrome that is a substring of the single string input as a valid answer (e.g. both `"bab"` and `"aba"` pass for `"babad"`).

2. **Heap & PriorityQueue (`#ds/heap.js`)**:
   * Fully matches LeetCode `@datastructures-js/priority-queue` (`MinPriorityQueue`, `MaxPriorityQueue`, `PriorityQueue`) with `.enqueue()`, `.dequeue()`, `.front()`, `.size()`, and `.isEmpty()`.
   * Also supports standard DSA aliases (`.push()`, `.pop()`, `.peek()`).
   * Includes a compact 20-line copy-paste snippet in comments for NeetCode.io submissions.

3. **Automatic Input Isolation**:
   * All inputs are deep-cloned with `cloneValue()` before running each test case so in-place mutations (e.g., sorting `nums`, reversing linked list) do not corrupt subsequent test runs.

4. **Rich Input & Output Visualizers (on by default)**:
   * **Side-by-Side Test Cards**: Dynamically packs test blocks into multi-column rows based on terminal width, with balanced horizontal and vertical spacing.
   * **Binary Trees**: Renders top-down ASCII tree with branch connectors. Supports subnode highlighting for LCA problems (`tree.find(val)`).
   * **2D Grids**: Box-drawing table visualizer (auto-detects Sudoku, chess, maze, binary grid, numeric matrix) for inputs, expected outputs, and diffs. Supports `gridMapping` to customize cell labels and color-code using hex codes (`"#74b9ff"`) or chalk functions/styles.
   * **Graphs**: Visualizes adjacency lists, raw adjacency maps, and edge lists with automatic directed/undirected detection.
   * **Linked Lists**: Arrow-linked chains (`1 → 2 → 3 → null`).

5. **Console Output Capture**:
   * `console.log()` inside solution code is intercepted and formatted cleanly between the input visualizer and test results.

6. **Dynamic Reporting & Box Borders**:
   * **Enclosed Box Borders**: Full box-drawing frames (`┌─┬─┐`, `├─┼─┤`, `└─┴─┘`) for comparison summary tables and OOP class design traces.
   * **Narrow-Terminal 2-Column Summary**: Automatically condenses the comparison summary table to 2 columns (`Function` and `Faster`/`Total`) on narrow screens (< 54 cols) so full function names fit down to 35 columns without overflow.
   * **Adaptive Summary Banner**: Reports labeled test results (`passed: 5/5 · avg: 0.016 ms · total: 0.082 ms`), automatically wrapping with clean indentation on narrow terminals.

7. **JIT Warmup & Dual-Pass Benchmarking (`runCompare`)**:
   * Pre-warms every candidate function across test inputs to eliminate V8 JIT compilation tier-up and cold-start bias.
   * Executes symmetric forward and reverse passes (`(t1 + t2) / 2`) to neutralize execution order and CPU cache bias. (Note: `runTests` runs each test once without warmup to reflect raw first-run execution).

8. **Stress Testing & Input Generators (`#utils/gen.js`)**:
   * `createRng(seed)`, `stressCase(refFn, genFn, opts)`, and `stressCases(count, refFn, genFn, opts)` generate deterministic large inputs and validate optimal solutions against a brute-force reference.

