# LeetCode / NeetCode Local Workspace

Welcome to your local practice environment for solving and testing LeetCode/NeetCode problems in TypeScript. This setup includes a custom, zero-boilerplate testing framework, custom data structure parsers, system-design class runners, and CLI helper scripts.

---

## 📂 Directory Structure

```
NeetCode150/              # Contains categorized folders with solutions
LeetCode/                 # Flat folder for standalone LeetCode problems
src/                      # Core infrastructure files
├── ds/                   # Data structure definitions (classes + builders + serializers)
│   ├── linked-list.ts    # ListNode, Node, create/clone/compare/stringify helpers
│   ├── tree.ts           # TreeNode, BFS tree builder, clone, compare, serializer
│   ├── graph.ts          # GraphNode, adjacency list builder, clone, compare
│   └── heap.ts           # MinPriorityQueue, MaxPriorityQueue, PriorityQueue, MinHeap, MaxHeap
├── functions/            # Test framework entry point
│   ├── code-tester.ts    # runTests, runClassTests, TestCase, ClassTestCase types
│   └── run-compare.ts    # runCompare multi-implementation runtime comparison
├── utils/                # Internal test runner & CLI helper utilities
│   ├── clone.ts          # Deep input cloning (arrays, ListNode, TreeNode, GraphNode)
│   ├── compare.ts        # Comparison engine (smartCompare, unordered arrays, aliases)
│   ├── console-capture.ts # Intercepts console.log calls during test execution
│   ├── diff.ts           # Structured/colored console diff rendering
│   ├── display.ts        # Serialization, parameter parsing, visual formatters (facade)
│   ├── gen.ts            # Seeded PRNG & DSA input generator toolkit (stressCase, stressCases)
│   ├── testcase-parser.ts # LeetCode testcase parser facade (re-exports parser/*)
│   ├── title-helper.ts   # Kebab-case title formatting + camelCase derivation
│   ├── parser/           # Modular testcase parser sub-modules
│   │   ├── types.ts           # Shared interfaces (ParamInfo, StandardTestCase, ClassTestCase)
│   │   ├── json-repair.ts     # repairJson, parseValue, extractTopLevelJsonArrays
│   │   ├── class-parser.ts    # Class Design parser (LeetCode 2-array & NeetCode interleaved)
│   │   ├── text-parser.ts     # Entry point: parseLeetCodeText, clipboard I/O, standard parser
│   │   ├── signature-infer.ts # TypeScript type + function signature inference
│   │   └── code-formatter.ts  # Testcase value stringification & TS code generation
│   └── visualizers/      # Modular ASCII visualizer sub-modules
│       ├── tree-visualizer.ts  # Binary tree top-down & sideways ASCII renderer
│       ├── grid-visualizer.ts  # 2D matrix box-drawing table renderer
│       ├── plane-visualizer.ts # 2D Cartesian scatter plot renderer (gridMode: "plane")
│       └── graph-visualizer.ts # Graph spatial layout & adjacency-list renderer
├── templates/
│   └── boilerplates.ts   # Exported boilerplate template functions (used by CLI)
├── tests/
│   └── feature-test.ts   # Framework feature test suite (run with: pnpm test)
└── scripts/
    ├── new.ts            # CLI tool to scaffold new problem files interactively
    ├── template.ts       # CLI tool to write/replace boilerplate template into an existing file
    ├── populate.ts       # CLI tool to append parsed LeetCode testcases into existing files
    └── copy-title.ts     # Internal utility to format & clipboard-copy problem titles
playground/               # Sandbox directory for practice, testing, or quick scratchpads
package.json              # Project scripts and dependency configuration
tsconfig.json             # TypeScript path mappings (#functions/*, #ds/*, #utils/*, #templates/*)
AGENTS.md                 # Framework instructions and configuration for AI agents
```

---

## 🚀 Quick Start Guide

### Step 1: Scaffold a New Problem File (`pnpm new`)

Run the interactive file generator from anywhere in your workspace:

```bash
pnpm new
```

The CLI automatically detects your **recently modified directories** and lists them as numbered options:

```
◆  Create new file in:
   [1] NeetCode150/3.Stack
   [2] NeetCode150/2.Two-Pointers
   [3] NeetCode150/1.Arrays-Hashing
   📁  .  (terminal dir)
   📂  Choose a different directory...
   📝  Populate template into an existing file
```

After choosing a location, the CLI will prompt for problem details:

```
◆ Problem number (auto-detected: 6)
│  Press Enter to accept, or type to override (e.g. an LC number like 1299)
│  Leave blank for no number prefix.

◆ Problem name
│  e.g. Car Fleet  (leave blank for 'untitled')

◆ Select a template
│  ❯ Standard          (arrays, strings, math)
│    Linked List
│    Cyclic Linked List
│    Binary Tree
│    Graph
│    Class Design      (MinStack, LRU Cache, etc.)
│    Multi-Param Tree  (LCA, path problems)

✔  Created & opened: NeetCode150/3.Stack/6.car-fleet.ts
```

> 💡 **Smart Numbering**: If the target directory contains numbered files (`1.foo.ts`, `5.bar.ts`), the tool **auto-detects the next number** (e.g. `6`) as default.

> 💡 **Clipboard Auto-Fill**: If you copy LeetCode example test cases to your clipboard *before* running `pnpm new`, the CLI auto-detects the test cases and pre-fills them in your new file!

---

### Step 2: Write Template to an Existing File (`pnpm template`)

To populate or overwrite an existing file (like `playground/practice/practice.ts` or any active file) with a fresh template:

```bash
pnpm template
# or specify target directly:
pnpm template practice.ts
```

The CLI auto-detects your most recently modified file and lets you pick a template to write directly into it. If LeetCode test cases are in your clipboard, it auto-fills them into the template as well!

---

### Step 3: Append Test Cases to an Existing File (`pnpm populate`)

Append test cases to any solution file without re-writing the code:

1. **Copy** any example text block from LeetCode (supports single or multiple example blocks, explanations, raw lines, and `runClassTests` formats):

```text
Example 1:

Input:
nums = [2,5,6,9]
target = 9

Output: [[2,2,5],[9]]
```

2. Run:
```bash
pnpm populate
# or specify file directly:
pnpm populate practice.ts
```

3. The script pre-selects your most recently modified file and appends formatted test case objects into `runTests(solve, [...])`.

---

### Step 4: Copy Problem Titles (`pnpm title`)

Need clean problem titles for file naming or documentation?

```bash
pnpm title "13. 3Sum Closest"
# Copies formatted title to clipboard: 3.3sum-closest.ts
```

Or run `pnpm title` with no arguments to copy the formatted title of your most recently modified file.

---

### Step 5: Run the Code

Run any solution file directly using `tsx` from the workspace root:

```bash
pnpm exec tsx "NeetCode150/1.Array & Hashing/10.valid-sudoku.ts"
```

Or for playground practice:
```bash
pnpm exec tsx playground/practice/practice.ts
```

---

### Step 6: Run Framework Feature Tests
```bash
pnpm test
```

---

## 🛠 Scripts Reference

| Command | Description |
|---|---|
| `pnpm new` | Scaffold a new problem file with smart directory auto-detection & template selection |
| `pnpm new practice.ts` | Target a specific filename directly with boilerplate & pre-filled clipboard test cases |
| `pnpm template [file]` | Write/replace boilerplate template directly into an existing file |
| `pnpm populate [file]` | Appends parsed LeetCode test cases from clipboard directly into an existing file |
| `pnpm title [input]` | Formats problem title & copies filename slug / title to clipboard |
| `pnpm test` | Runs the full framework feature test suite |

---

## 📋 Available Boilerplate Templates

The CLI (`pnpm new`) lets you pick from these templates at creation time:

| Template | Use case |
|---|---|
| **Standard** | Arrays, strings, math — the default for most problems |
| **Linked List** | Problems with `ListNode` inputs/outputs |
| **Cyclic Linked List** | Cycle-detection problems (e.g. LC 141) |
| **Binary Tree** | Problems with `TreeNode` inputs/outputs |
| **Graph** | Problems with `GraphNode` and adjacency lists |
| **Class Design** | System design problems (MinStack, LRU Cache, etc.) |
| **Multi-Param Tree** | LCA and path problems with multiple node refs in the same tree |

---

## ✨ Features Breakdown

1. **Zero-Boilerplate Comparison (`smartCompare`)**:
   The test runner automatically inspects your solution outputs and arguments. If it sees nested arrays, `ListNode`s, `TreeNode`s, or cyclic `GraphNode`s, it selects the correct structural comparator out-of-the-box — no custom comparators needed.
   - **Unordered 2D arrays** (Subsets, Combinations, Group Anagrams, 3Sum): Automatically compared without caring about order of rows or elements.
   - **Topological Sort Auto-Detection** (Course Schedule II, Alien Dictionary, DAG problems): Automatically detects graph dependencies and validates alternative valid topological orderings without requiring manual configuration.
   - **Longest Palindromic Substring Auto-Detection**: When a function takes a single string input and returns a string of equal length to the expected answer, `smartCompare` automatically accepts any valid alternative — as long as the returned string is a palindrome and a substring of the input. Guards are strict (single-string input signature, equal length, substring membership) to prevent false positives on unrelated problems.
   - **Floating-point results** (Pow, geometry, probability): Compared with `1e-5` tolerance automatically.

2. **LeetCode-Style Parameter Display**:
   The test runner extracts your function's parameter names at runtime. The console output formats inputs with their exact variable names:
   - `nums = [1,2,3,1]`
   - `root = [4,2,7,1,3,6,9]`
   - `s = "abc", k = 2`

3. **Execution Timing**:
   Every test case tracks execution time using high-precision timers (`performance.now()`).

4. **Input Preservation**:
   The test runner deep-clones all arguments before running your function, so in-place mutations (reversing a list, sorting an array) never corrupt subsequent test cases.

5. **Cycle-Safe & Standalone Graph Visualizations**:
   - **`GraphNode` Objects**: Cyclic graph structures are serialized into stable, sorted adjacency lists without stack overflows.
   - **Raw Adjacency Maps**: Objects like `{ 0: ["8", "1"], 1: ["0"] }` or `{ a: ["b", "c"] }` automatically visualize as clean graph component layouts without requiring `createGraph()`.
   - **Edge Lists (String & Numeric)**: Tuples like `[["w", "x"], ["x", "y"]]` or `[[0, 1], [1, 2]]` auto-render as graph layouts with configurable directed (`──►`) or undirected (`──`) edge rendering and component grouping.
   - **Graph Direction Resolution (`isDirected`)**:
     By default, raw edge lists default to **undirected** (`isDirected: false`), automatically building bidirectional adjacency and grouping components accurately. Direction is resolved via:
     1. **Per-Test Case Override**: `{ input: [...], output: ..., isDirected: true }`
     2. **Suite-Level Option**: `runTests(fn, tests, { isDirected: true })`
     3. **Parameter Name Heuristic**: Parameters matching `/directed|prereq|flight|dag|order|dependency/i` (e.g. `prerequisites`, `directedEdges`) default to directed (`isDirected: true`).

6. **Class Design Testing (`runClassTests`)**:
   Interactive / OOP problems (MinStack, LRU Cache, MedianFinder, Trie) execute step-by-step with a formatted execution trace table showing step index, operation name + arguments, expected vs actual values, and pass/fail indicators.

7. **`TreeNode.find(val)` — Node Reference Lookup**:
   For problems that take multiple tree node refs (e.g. `p`, `q` in LCA), locate a node within an existing tree:
   ```typescript
   const tree = createBinaryTree([6, 2, 8, 0, 4])!;
   tree.find(2)  // returns the TreeNode with val=2 inside tree
   ```

8. **Heaps & Priority Queues (`#ds/heap.js`)**:
   Full LeetCode `@datastructures-js/priority-queue` compatibility with zero runtime dependencies:
   - **LeetCode Classes**: `MinPriorityQueue`, `MaxPriorityQueue`, and `PriorityQueue`.
   - **Supported Methods**: `.enqueue(val)`, `.dequeue()`, `.front()`, `.size()`, `.isEmpty()`, plus standard DSA aliases (`.push()`, `.pop()`, `.peek()`).
   - **Custom Comparators & Priority Callbacks**:
     ```typescript
     import { MinPriorityQueue, MaxPriorityQueue, PriorityQueue } from "#ds/heap.js";

     // Min/Max numbers
     const minQ = new MinPriorityQueue();
     const maxQ = new MaxPriorityQueue();

     // 1-arg priority callback (LeetCode / NeetCode v5+ style) or options object
     const pq1 = new MinPriorityQueue((e: number[]) => e[0]);
     const pq2 = new MinPriorityQueue<{ val: number }>({ priority: (x) => x.val });

     // 2-arg comparator
     const pq3 = new PriorityQueue<[number, number]>((a, b) => a[1] - b[1]);
     ```
   - **NeetCode.io Compatibility**: Includes a compact copy-paste snippet in comments for environments without built-in priority queue support.

9. **Multi-Function Convenience (`runTests([fn1, fn2])`) and Runtime Comparison (`runCompare`)**:
   When you have multiple implementations and want to run them against the same test suite:
   - **`runTests([fn1, fn2, fn3], tests)`** — Runs each function through the full individual test runner sequentially (complete `RUNS fn() / PASS / FAIL` output for each). A pure convenience shorthand — no extra imports, no restructuring.
   - **`runCompare([fn1, fn2, fn3], tests)`** — Dedicated side-by-side runtime comparison:
     - **Narrow-Panel Friendly**: Stacked function headers, bracketed `[1]` function badges, and tight single-line test headers fit narrow side terminals.
     - **Unbiased Benchmarking**: Eliminates V8 engine warmup and positional bias using pre-run JIT warmups (timed-closure pattern warmed) and symmetrical forward/reverse passes with timers placed identically inside the capture wrapper in both directions.
     - **`◀` Fastest Indicators**: Automatically highlights the fastest implementation per test and in the summary table — suppressed when the absolute time spread is too small to be meaningful.
     - **Noise-Suppressed Relative Comparison**: Shows multiplier (`1.00×` vs `32.58×`) or percentage (`—` vs `+3158%`) via `compareFormat`, anchored to slowest (`compareMode: 'faster'`), fastest (`compareMode: 'slower'`), or baseline (`compareMode: 'baseline'`). When all functions run within 1µs of each other, the column shows `—` for all entries instead of a misleading ratio.
     - **`summaryOnly: true` Option**: Skip individual test rows and jump straight to the aggregated summary table.

---

10. **Responsive Side-by-Side Cards & Box-Enclosed Reporting**:
    - **Multi-Column Greedy Row Packing**: In `runTests`, individual test case results render as discrete cards (`┌─┐`, `│ │`, `├─┤`, `└─┘`) packed horizontally across available terminal width, with balanced horizontal (3-space) and vertical (1-line) spacing.
    - **Adaptive Summary Banner**: Displays clean labeled metrics (`passed: 5/5 · avg: 0.016 ms · total: 0.082 ms`), dynamically choosing single-line output or cleanly wrapping with 5-space indentation on narrow terminals.
    - **Box-Enclosed Tables**: Full box borders (`┌─┬─┐`, `├─┼─┤`, `└─┴─┘`) for comparison summary tables and interactive OOP class traces (`runClassTests`).
    - **Narrow-Terminal 2-Column Summary**: When the terminal is narrow (< 54 cols), `runCompare` automatically collapses the summary table to 2 columns (`Function` and `Faster`/`Total`), allowing full function names to fit cleanly down to 35 columns without horizontal wrapping.

---

## ⚙️ Test Options Reference

The third argument to `runTests(fn, tests, options)` controls display behavior. All options default to `true` and `visualizeInput` & `visualizeOutput` are **on by default**.

```typescript
runTests(solve, tests, {
  showHeader?: boolean;       // Show the "RUNS solve()" banner. Default: true
  visualizeInput?: boolean;   // Render rich visual inputs per test. Default: true
  visualizeOutput?: boolean;  // Render rich visual tables/structures for expected output & diffs. Default: true
  showStringInput?: boolean;  // Show `param = value` lines below visuals. Default: true
  unordered?: boolean;        // Compare array outputs order-insensitively (1D & 2D). Default: false
  compare?: ComparatorFn;     // Custom suite-level comparator (actual, expected, actualInput) => boolean
  showHint?: boolean;         // Show index failure hint (↳ index [i]: expected X, got Y). Default: true
  rawOutput?: boolean | number; // Node raw inspect without green color; wraps arrays cleanly across lines. Default: false
  hideBigOutput?: boolean | number | "omit"; // Hide large outputs with <hidden (N items)> badge or omit them. Default: false
  isDirected?: boolean;       // Explicitly set graph direction (true/false) across suite. Default: auto
  reverseEdges?: boolean;     // Flip edge direction in graph visualizations (swaps u↔v). Default: false
  gridMode?: GridMode;        // Grid style: 'auto' | 'board' | 'maze' | 'binary' | 'sudoku' | 'numeric' | 'chess' | 'plane' | 'none'. Default: 'auto'
  gridMapping?: GridMapping;  // Custom cell labels & colors (hex codes or chalk). Default: undefined
});
```

### 1. `TestOptions` (`runTests`)

| Option | Default | Description |
|---|---|---|
| `showHeader` | `true` | Displays the `RUNS fn()` banner at the top |
| `visualizeInput` | **`true`** | Renders structured visual diagrams before each test case |
| `visualizeOutput` | **`true`** | Renders structured visual ASCII tables/structures for expected outputs and test diffs |
| `showStringInput` | `true` | Prints plain `param = value` lines (can suppress when using visuals only) |
| `unordered` | `false` | Treats array output order as insensitive (`compareUnorderedArrays` / `compareUnordered2DArrays`) |
| `compare` | `undefined` | Suite-level custom comparator (`(actual, expected, actualInput) => boolean`). Overridden by per-test case `compare`. |
| `showHint` | `true` | Shows detailed index mismatch hint on test failure |
| `rawOutput` | `false` | When `true` (or a number specifying `breakLength`), formats output using Node's raw inspect without green color; dynamically wraps arrays/objects across lines cleanly to keep cards compact. |
| `hideBigOutput` | `false` | When `true` (or a number specifying threshold), hides large outputs (e.g. long arrays, big strings) with a compact `<hidden (N items)>` badge to keep cards responsive and side-by-side. Set to `"omit"` to completely suppress the line. |
| `isDirected` | `auto` | Suite-level default for graph direction (`true` for directed, `false` for undirected). Overridden by per-test `isDirected`. |
| `reverseEdges` | `false` | Flips the edge direction in graph visualizations (swaps u↔v). Useful when the raw `[a, b]` convention means "b → a" semantically. Overridden by per-test `reverseEdges`. |
| `gridMode` | `'auto'` | Suite-level grid visualizer mode (`'auto' \| 'board' \| 'maze' \| 'binary' \| 'sudoku' \| 'numeric' \| 'chess' \| 'plane' \| 'none'`). Use `'plane'` to plot `[x, y]` points on a 2D Cartesian plane, or `'none'` to disable table formatting. |
| `gridMapping` | `undefined` | Custom cell representation and color-coding using hex codes (`"#74b9ff"`), chalk styles, or replacement labels. |

### 2. `CompareOptions` (`runCompare`)

| Option | Default | Description |
|---|---|---|
| `fnLabel` | `auto` | Controls function labeling: dynamic by default (`'name'` with no number badge when table fits in terminal columns; `'number'` badge `[1]` when narrow) |
| `compareMode` | `'faster'` | Relative comparison anchor & heading: `'faster'` (header `Faster`, compares vs slowest), `'slower'` (header `Slower`, compares vs fastest), or `'baseline'` (header `vs [1]`) |
| `compareFormat` | `'multiplier'` | Display format: `'multiplier'` (`1.00×`, `32.58×`), `'percent'` (`—`, `+3158%`), `'none'`, or `false` |
| `showFastest` | `true` | When `false`, hides the `◀` fastest-function indicator badge |
| `showPercent` | `true` | Alias to toggle the relative speed comparison column |
| `summaryOnly` | `true` | Skips per-test timing rows and renders only the aggregated summary table (pass `false` to print per-test execution rows) |
| `showTests` | `false` | When `true`, prints per-test outputs (alias for `summaryOnly: false`) |
| `showStringInput` | `true` | When `false`, omits inline input values in test headers |
| `showHeader` | `auto` | Displays the `COMPARE` header banner (automatically hidden when function names fit directly in the summary table; shown when numbers are used as a legend) |
| `unordered` | `false` | Treats array output order as insensitive across all functions |
| `compare` | `undefined` | Custom comparator applied across all functions |

### 3. `ClassTestOptions` (`runClassTests`)

| Option | Default | Description |
|---|---|---|
| `showHeader` | `true` | Displays the `RUNS new Class()` banner |
| `unordered` | `false` | Treats array output order as insensitive across method operations |
| `showHint` | `true` | Shows step failure mismatch hint |

> 💡 **Per-Test Case Options**: Individual test case objects in `runTests` also support `unordered`, `anyOf`, `isDirected`, `reverseEdges`, `gridMode`, `gridMapping`, `rawOutput`, and `hideBigOutput` for granular per-test control.

### Visualizer Output by Type

When `visualizeInput: true` and `visualizeOutput: true` (the defaults), values are visually rendered for inputs, outputs, and diffs:

| Input / Output Type | Visual Output |
|---|---|
| **Binary Tree** | Top-down ASCII tree with branch connectors |
| **2D Grid / Matrix** | Box-drawing table with row/column borders (`4x4` matrix, `9x9` Sudoku, chessboards) |
| **2D Points (`gridMode: "plane"`)** | Enclosed Cartesian scatter plot (`●`) with 0/2 origin axes, point-only axis ticks, and color-coded `+pos`/`-neg` legend |
| **Linked List** | `1 → 2 → 3 → null` arrow chain |
| **Graph (`GraphNode` / Adj Map / Edge List)** | Node adjacency list with directed (`──►`) / undirected (`──`) edge rendering & component grouping |
| **Multi-param Trees (LCA, etc.)** | Single unified tree diagram with `p [green]` and `q [yellow]` node labels |

> 💡 **Smart 2D Array Disambiguation**:
> For 2D arrays (`any[][]`), the visualizer automatically distinguishes true 2D Grids from Graph Edge Lists, intervals, triplets, and ragged arrays:
> - **Parameter Name Precedence**: Parameters named `grid`, `board`, `matrix`, or `table` are **always** rendered as 2D Grids. Parameters named `edges`, `prereqs`, `flights`, `connections`, `times`, or `adj` are **always** rendered as Graph Edge Lists.
> - **Structural Fallback**: For generic parameter names (e.g. `arr`), 2-tuple or 3-tuple rows (`[u, v]` or `[u, v, weight]`) default to Graph Edge Lists, while rectangular matrices of dimensions $\ge 2\times 2$ default to 2D Grids.

### 2D Matrix Grid Mapping & Custom Colors (`gridMapping`)

For matrix problems where raw numbers or characters represent domain concepts (e.g. `2147483647` for empty rooms/islands, `-1` for obstacles/walls, `0` for gates/treasures), use `gridMapping` to customize cell labels and color-code them:

```typescript
runTests(islandsAndTreasure, tests, {
  gridMapping: {
    // 1. Object format with custom hex color or chalk:
    2147483647: { label: "INF", color: "#74b9ff" }, // Light Blue
    [-1]:        { label: "W",   color: "#ff7675" }, // Warm Red
    0:           { label: "T",   color: "#f1c40f" }, // Gold

    // 2. Pre-styled string with chalk:
    // 2147483647: chalk.hex("#74b9ff")("INF"),

    // 3. Direct chalk function without changing the label:
    // 2147483647: chalk.dim,
  },
});
```

All table borders and column widths dynamically adjust using ANSI-aware string measuring (`stripAnsi`), keeping ASCII tables perfectly aligned regardless of color styling.

### Examples

```typescript
// Default — visualizeInput and visualizeOutput are ON
runTests(levelOrder, [
  { input: [createBinaryTree([3, 9, 20, null, null, 15, 7])], output: [[3], [9, 20], [15, 7]] },
]);

// Turn OFF visual matrix table output (falls back to JSON array output)
runTests(islandsAndTreasure, tests, { visualizeOutput: false });

// Render [x, y] coordinate pairs on a 2D Cartesian plane
runTests(minCostConnectPoints, tests, { gridMode: "plane" });

// Suppress visualizer (plain param = value output only)
runTests(twoSum, tests, { visualizeInput: false });

// Suppress all input display entirely (output-only)
runTests(solve, tests, { visualizeInput: false, showStringInput: false });

// Tree problems with highlighted sub-nodes for LCA
runTests(lowestCommonAncestor, tests, { visualizeInput: true });

// Class design testing (interactive data structures)
import { runClassTests } from "#functions/code-tester.js";
import { MinStack } from "./min-stack.js";

runClassTests(MinStack, [
  {
    operations: ["MinStack", "push", "push", "push", "getMin", "pop", "top", "getMin"],
    args: [[], [-2], [0], [-3], [], [], [], []],
    expected: [null, null, null, null, -3, null, 0, -2],
  },
]);

// Multi-function convenience: runs each function individually in sequence
import { runTests } from "#functions/code-tester.js";

runTests([longestPalindrome_BF, longestPalindrome_BU, longestPalindrome], tests);
// equivalent to runTests(longestPalindrome_BF, tests) then runTests(longestPalindrome_BU, tests) etc.

// Multi-function timing comparison (compact table with ◀ fastest badge and summary)
import { runCompare } from "#functions/code-tester.js";

runCompare([longestPalindrome_BF, longestPalindrome_BU, longestPalindrome], tests, {
  // compareMode: "slower",    // "faster" (default) | "slower" | "baseline"
  // compareFormat: "percent", // "multiplier" (default) | "percent" | "none"
  // showFastest: false,       // hide the ◀ badge (default: true)
  // summaryOnly: true,        // skip individual test rows, display only summary table
  // showStringInput: false,   // omit inline param=value text from test headers
  // showHeader: false,        // hide the top COMPARE header banner
});
```

### Unordered Comparison Helpers

For problems where 1D or 2D output order doesn't matter (e.g. *Top K Frequent Elements*, *Intersection of Two Arrays*):

```typescript
// 1. Suite-level option (applies to all test cases in the run)
runTests(topKFrequent, [
  { input: [[1, 2, 2, 3, 3, 3], 2], output: [2, 3] },
  { input: [[7, 7], 1], output: [7] },
], { unordered: true });

// 2. Per test case option
runTests(topKFrequent, [
  { input: [[1, 2, 2, 3, 3, 3], 2], output: [2, 3], unordered: true },
]);

// 3. anyOf — explicit multiple valid answers for a single test case
// `output` is the canonical answer (also valid); `anyOf` lists additional valid alternatives.
// On failure, displays:  - Expected (any of):  "bab" | "aba"
runTests(longestPalindrome, [
  { input: ["ababd"], output: "bab", anyOf: ["aba"] },
  { input: ["babad"], output: "bab", anyOf: ["aba"] },
]);
// NOTE: For Longest Palindromic Substring specifically, smartCompare auto-detects
// valid alternatives without needing anyOf — it's shown here for illustration.

// 4. Custom comparator (if custom logic is required)
import { compareUnorderedArrays } from "#functions/code-tester.js";
runTests(fn, [{ input: [...], output: [...], compare: compareUnorderedArrays }]);

// NOTE: smartCompare automatically handles 2D primitive arrays (Group Anagrams, 3Sum) out of the box.
```

---

### Stress Testing & Big Input Generators (`#utils/gen.js`)

Use `createRng`, `stressCase`, and `stressCases` to generate deterministic large test cases and validate optimal solutions against a brute-force reference (`refFn`):

```typescript
import { runTests, runCompare } from "#functions/code-tester.js";
import { stressCase, stressCases } from "#utils/gen.js";

const tests = [
  // Single stress test case (seed defaults to 42)
  stressCase(
    solve_BF,
    (rng) => [
      rng.intervals(3000, 1, 10_000, { minLen: 0, maxLen: 500 }),
      rng.array(3000, () => rng.int(1, 10_500)),
    ],
    { name: "Stress 3000x3000", seed: 42, showStringInput: false },
  ),

  // Batch of 3 stress cases using seeds 100, 101, 102
  ...stressCases(
    3,
    solve_BF,
    (rng, i) => [
      rng.intervals(500 * (i + 1), 1, 10_000),
      rng.array(500 * (i + 1), () => rng.int(1, 10_500)),
    ],
    { name: "Stress", baseSeed: 100, showStringInput: false },
  ),
];

runTests(solve_OPT, tests, { hideBigOutput: true });
runCompare([solve_BF, solve_OPT], tests);
```

Available `createRng(seed)` helpers: `int`, `bool`, `pick`, `shuffle`, `sample`, `array`, `sortedArray`, `permutation`, `string`, `matrix`, `intervals`, `graphEdges`, `treeArray`, `tree`, and `linkedList`.

---
