import chalk from "chalk";
import { performance } from "node:perf_hooks";
import { smartCompare } from "#utils/compare.js";
import { cloneValue } from "#utils/clone.js";
import { captureConsoleOutput } from "#utils/console-capture.js";
import { getParamNames, formatValue, stripAnsi, type GridMode, type GridMapping } from "#render/display.js";
import type { TestCase, CompareOptions, FnLabelMode, CompareFormat, CompareMode, CompareAnchor } from "./types.js";
import { renderInputBlock } from "./cards.js";
import {
  badge,
  badgeColor,
  fastestBadge,
  COL_PCT,
  resolveFnLabelMode,
  formatRelativeMetric,
  renderCompareSummaryTable,
  type CompareMetricConfig,
} from "./compare-table.js";

export type { CompareOptions, FnLabelMode, CompareFormat, CompareMode, CompareAnchor };
export type RunCompareOptions<F extends (...args: any[]) => any = any> = CompareOptions<F>;

type FnResult = {
  passed: boolean;
  time: number;
  actual: any;
  error?: unknown;
};

function truncate(s: string, max: number): string {
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

function compact(val: any): string {
  if (val === null) return "null";
  if (val === undefined) return "undefined";
  try { return JSON.stringify(val); } catch { return String(val); }
}

function padL(s: string, n: number): string {
  return s.length > n ? s.slice(0, n - 1) + "…" : s.padEnd(n);
}

/**
 * Runs multiple function implementations against the same test suite and
 * prints a compact per-test timing table plus an aggregated summary.
 */
export function runCompare<F extends (...args: any[]) => any>(
  fns: F[],
  tests: TestCase<F>[],
  options: CompareOptions<F> = {},
): void {
  if (fns.length === 0) {
    console.log(chalk.yellow("⚠ No functions provided."));
    return;
  }
  if (tests.length === 0) {
    console.log(chalk.yellow("⚠ No test cases provided."));
    return;
  }

  const fnNames = fns.map((fn, i) => fn.name || `fn${i + 1}`);
  const maxNameLen = Math.max(...fnNames.map((n) => n.length), 8);
  const maxBadgeLen = Math.max(...fns.map((_, i) => badge(i).length));
  const termCols = process.stdout.columns || 60;
  const suiteUnordered = options.unordered ?? false;
  const suiteCompare = options.compare;
  const showStringInput = options.showStringInput ?? true;
  const summaryOnly = options.summaryOnly ?? (options.showTests !== undefined ? options.showTests === false : true);
  const tableBorders = options.tableBorders ?? true;
  const visualizeInput = options.visualizeInput ?? false;
  const suiteIsDirected = options.isDirected;
  const suiteReverseEdges = options.reverseEdges;
  const suiteGridMode = options.gridMode as GridMode | undefined;
  const suiteGridMapping = options.gridMapping as GridMapping | undefined;

  let compareFormat: "multiplier" | "percent" | "none" = "multiplier";
  if (options.compareFormat === false || options.compareFormat === "none" || options.showPercent === false) {
    compareFormat = "none";
  } else if (options.compareFormat === "percent") {
    compareFormat = "percent";
  }

  const rawMode = (options.compareMode ?? options.compareAnchor) as string | undefined;
  let compareMode: "faster" | "slower" | "baseline" = "faster";
  if (rawMode === "slower" || rawMode === "fastest") {
    compareMode = "slower";
  } else if (rawMode === "baseline") {
    compareMode = "baseline";
  }

  const showComparisonCol = compareFormat !== "none" && fns.length > 1;
  const showFastestBadge = options.showFastest ?? true;
  const metricConfig: CompareMetricConfig = { showComparisonCol, compareFormat, compareMode };

  const COL_NAME = maxNameLen;
  const COL_PASS = 5;
  const COL_AVG = 9;
  const COL_TOT = 9;

  const pctHeaderTitle =
    compareMode === "faster" ? "Faster" : compareMode === "slower" ? "Slower" : "vs [1]";

  const fnLabelMode = resolveFnLabelMode(options);
  const showHeader = options.showHeader ?? (fnLabelMode === "name" ? false : true);
  const pctExtra = showComparisonCol ? 2 + COL_PCT + (tableBorders ? 3 : 0) : 0;

  const summaryContentWidth =
    fnLabelMode === "number"
      ? 2 + maxBadgeLen + 2 + COL_PASS + 2 + COL_AVG + 2 + COL_TOT + pctExtra + 3
      : fnLabelMode === "name"
        ? 2 + COL_NAME + 2 + COL_PASS + 2 + COL_AVG + 2 + COL_TOT + pctExtra + 3
        : 2 + maxBadgeLen + 2 + COL_NAME + 2 + COL_PASS + 2 + COL_AVG + 2 + COL_TOT + pctExtra + 3;

  const headerContentWidth = Math.max(...fnNames.map((n) => n.length + maxBadgeLen + 4), 35);
  const baseWidth =
    fnLabelMode === "number"
      ? Math.max(summaryContentWidth, 36)
      : Math.max(summaryContentWidth, headerContentWidth, 50);
  const borderExtra = tableBorders ? (showComparisonCol ? 12 : 9) : 0;
  const defaultWidth = Math.min(termCols, baseWidth + borderExtra);

  const div = (char = "─", width = defaultWidth) => {
    console.log(chalk.hex("#5d5d5d")(char.repeat(Math.min(termCols, width))));
  };

  const stats = fns.map(() => ({ passed: 0, totalTime: 0 }));

  if (showHeader) {
    div("═");
    console.log(
      `${chalk.bold.bgBlue.white(" COMPARE ")}  ` +
      chalk.gray(`${fns.length} functions · ${tests.length} tests`),
    );
    div();
    for (const [i, name] of fnNames.entries()) {
      console.log(`  ${badgeColor(badge(i))}  ${chalk.magenta(name)}`);
    }
    if (summaryOnly) console.log();
  }

  // Warmup pass: prime V8 JIT and Inline Caches symmetrically
  let _warmT0 = 0;
  let _warmT1 = 0;
  for (let w = 0; w < 3; w++) {
    for (const t of tests) {
      for (const fn of fns) {
        try {
          const warmupInput = cloneValue(t.input) as Parameters<F>;
          captureConsoleOutput(() => {
            _warmT0 = performance.now();
            fn(...warmupInput);
            _warmT1 = performance.now();
          });
        } catch {}
      }
    }
  }
  void _warmT0; void _warmT1;

  for (const [testIdx, test] of tests.entries()) {
    const { input, output, compare, unordered, anyOf } = test;
    const isUnordered = unordered ?? suiteUnordered;
    const effectiveCompare = compare ?? suiteCompare;
    const times = new Array(fns.length).fill(0);

    // Pass 1: Forward execution
    const pass1Results = fns.map((fn, i) => {
      const actualInput = cloneValue(input) as Parameters<F>;
      let start = 0;
      let end = 0;
      const execution = captureConsoleOutput(() => {
        start = performance.now();
        const val = fn(...actualInput);
        end = performance.now();
        return val;
      });
      times[i] = end - start;
      return { execution, actualInput };
    });

    // Pass 2: Symmetrical reverse execution
    if (fns.length > 1) {
      for (let i = fns.length - 1; i >= 0; i--) {
        if (!pass1Results[i].execution.error) {
          const actualInput = cloneValue(input) as Parameters<F>;
          let t0 = 0;
          let t1 = 0;
          try {
            captureConsoleOutput(() => {
              t0 = performance.now();
              fns[i](...actualInput);
              t1 = performance.now();
            });
          } catch {}
          times[i] = (times[i] + (t1 - t0)) / 2;
        }
      }
    }

    const results: FnResult[] = fns.map((fn, i) => {
      const { execution, actualInput } = pass1Results[i];
      const actual = execution.value as ReturnType<F>;
      const passed = execution.error
        ? false
        : effectiveCompare
          ? effectiveCompare(actual, output, actualInput)
          : anyOf
            ? [output, ...anyOf].some((alt) =>
                smartCompare(actual, alt, actualInput, { unordered: isUnordered, fnName: fn.name }),
              )
            : smartCompare(actual, output, actualInput, { unordered: isUnordered, fnName: fn.name });
      return { passed, time: times[i], actual, error: execution.error };
    });

    for (const [i, res] of results.entries()) {
      if (res.passed) stats[i].passed++;
      stats[i].totalTime += res.time;
    }

    let fastestIdx = -1;
    let fastestTime = Infinity;
    let secondFastestTime = Infinity;
    let slowestIdx = -1;
    let slowestTime = -Infinity;
    const baselineIdx = 0;
    const baselineTime = results[0]?.passed ? results[0].time : 0;

    for (const [i, res] of results.entries()) {
      if (res.passed) {
        if (res.time < fastestTime) {
          secondFastestTime = fastestTime;
          fastestTime = res.time;
          fastestIdx = i;
        } else if (res.time < secondFastestTime) {
          secondFastestTime = res.time;
        }
        if (res.time > slowestTime) {
          slowestTime = res.time;
          slowestIdx = i;
        }
      }
    }
    const showFastestThisTest =
      showFastestBadge &&
      results.filter((r) => r.passed).length > 1 &&
      secondFastestTime - fastestTime >= 0.0005;

    if (!summaryOnly) {
      div();
      const effectiveShowStringInput = test.showStringInput ?? showStringInput;
      const testTitle = test.name ? `Test ${testIdx + 1} — ${test.name}` : `Test ${testIdx + 1}`;

      if (effectiveShowStringInput) {
        const paramNames = getParamNames(fns[0]);
        const inputParts = (input as any[]).map((raw, i) => {
          const pName = paramNames[i] || `p${i + 1}`;
          const val = typeof raw === "string"
            ? truncate(`"${raw}"`, 30)
            : truncate(JSON.stringify(formatValue(raw)), 30);
          return { plain: `${pName} = ${val}`, colored: `${chalk.cyan(pName)} ${chalk.gray("=")} ${chalk.white(val)}` };
        });

        const prefix = `  ${testTitle}  ·  `;
        const sep = chalk.gray(", ");
        const sepLen = 2;

        let budget = termCols - stripAnsi(prefix).length;
        let included = 0;
        for (const part of inputParts) {
          const cost = stripAnsi(part.plain).length + (included > 0 ? sepLen : 0);
          if (budget - cost < 0) break;
          budget -= cost;
          included++;
        }
        const omitted = inputParts.length - included;

        let partsStr = "";
        if (inputParts.length > 0) {
          const visibleParts = inputParts.slice(0, included).map((p) => p.colored);
          if (omitted > 0) visibleParts.push(chalk.gray(`+${omitted} more`));
          partsStr = `  ${chalk.gray("·")}  ${visibleParts.join(sep)}`;
        }
        console.log(`  ${chalk.bold.white(testTitle)}${partsStr}`);
      } else {
        console.log(`  ${chalk.bold.white(testTitle)}`);
      }
      console.log();

      if (visualizeInput) {
        renderInputBlock(
          fns[0],
          input as any[],
          true,
          false,
          (test as any).isDirected,
          suiteIsDirected,
          (test as any).reverseEdges,
          suiteReverseEdges,
          (test as any).gridMode,
          suiteGridMode,
          (test as any).gridMapping,
          suiteGridMapping,
        );
      }

      const COL_TIME = 9;
      for (const [i, res] of results.entries()) {
        const b = badge(i).padEnd(maxBadgeLen);
        const timeStr = `${res.time.toFixed(3)} ms`.padStart(COL_TIME);
        const isFastest = showFastestThisTest && i === fastestIdx;
        const label = fnLabelMode === "name" ? chalk.magenta(padL(fnNames[i], COL_NAME)) : badgeColor(b);

        const relStr = formatRelativeMetric(
          metricConfig,
          res.time,
          res.passed,
          i,
          fastestIdx,
          slowestIdx,
          baselineIdx,
          fastestTime,
          slowestTime,
          baselineTime,
        );

        if (res.passed) {
          console.log(
            `  ${chalk.green("✓")}  ${label}  ${chalk.gray(timeStr)}` +
            relStr +
            (isFastest ? `  ${fastestBadge}` : ""),
          );
        } else {
          const gotStr = res.error
            ? chalk.red(truncate(`Error: ${res.error instanceof Error ? res.error.message : String(res.error)}`, 28))
            : chalk.red(truncate(compact(res.actual), 20));
          const expStr = chalk.green(truncate(compact(output), 20));
          console.log(
            `  ${chalk.red("✗")}  ${label}  ${chalk.gray(timeStr)}` +
            `  ${chalk.gray("got")} ${gotStr}  ${chalk.gray("exp")} ${expStr}`,
          );
        }
      }
      console.log();
    }
  }

  renderCompareSummaryTable({
    fnNames,
    stats,
    testCount: tests.length,
    termCols,
    fnLabelMode,
    maxBadgeLen,
    pctHeaderTitle,
    showFastestBadge,
    metricConfig,
  });
}
