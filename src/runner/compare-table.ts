import chalk from "chalk";
import { padEndVisible, padStartVisible, stripAnsi } from "#render/display.js";
import type { FnLabelMode } from "./types.js";

export const badgeColor = chalk.hex("#94a3b8");
export const fastestBadge = chalk.yellow.bold("◀");
export const COL_PCT = 6;

export function badge(i: number): string {
  return `[${i + 1}]`;
}

export function padR(s: string, n: number): string {
  return s.padStart(n);
}

export type CompareStat = { passed: number; totalTime: number };

export type CompareMetricConfig = {
  showComparisonCol: boolean;
  compareFormat: "multiplier" | "percent" | "none";
  compareMode: "faster" | "slower" | "baseline";
};

export function resolveFnLabelMode(options: {
  fnLabel?: FnLabelMode;
  fnDisplay?: FnLabelMode;
  showFnName?: boolean;
  showFnNumber?: boolean;
}): FnLabelMode {
  const raw = options.fnLabel ?? options.fnDisplay;
  if (typeof raw === "string") {
    const lower = raw.toLowerCase().trim();
    if (lower === "number" || lower === "num" || lower === "index" || lower === "id") return "number";
    if (lower === "name" || lower === "fn" || lower === "function") return "name";
    if (lower === "both" || lower === "all") return "both";
  }
  if (options.showFnName === true && options.showFnNumber === true) return "both";
  if (options.showFnName === false) return "number";
  if (options.showFnNumber === false) return "name";
  return "name";
}

export function formatRelativeMetric(
  config: CompareMetricConfig,
  time: number,
  isPassed: boolean,
  fnIdx: number,
  fastestIdx: number,
  slowestIdx: number,
  baselineIdx: number,
  fastestTime: number,
  slowestTime: number,
  baselineTime: number,
  colWidth: number = COL_PCT,
): string {
  const { showComparisonCol, compareFormat, compareMode } = config;
  if (!showComparisonCol || !isPassed || time <= 0) return "";

  const NOISE_FLOOR_MS = 0.001;
  if (slowestTime - fastestTime < NOISE_FLOOR_MS) {
    return `  ${chalk.hex("#888888")(padR("—", colWidth))}`;
  }

  let refTime = fastestTime;
  let isAnchor = false;
  const isWinner = fnIdx === fastestIdx;

  if (compareMode === "slower") {
    refTime = fastestTime;
    isAnchor = fnIdx === fastestIdx;
  } else if (compareMode === "faster") {
    refTime = slowestTime;
    isAnchor = fnIdx === slowestIdx;
  } else {
    refTime = baselineTime;
    isAnchor = fnIdx === baselineIdx;
  }

  if (refTime <= 0 || !Number.isFinite(refTime)) return "";

  let rawStr = "";
  if (compareFormat === "multiplier") {
    const mult = compareMode === "slower" ? time / refTime : refTime / time;
    rawStr = `${mult.toFixed(2)}×`;
  } else if (compareFormat === "percent") {
    if (isAnchor) {
      rawStr = "—";
    } else if (compareMode === "slower") {
      const pct = ((time - refTime) / refTime) * 100;
      rawStr = `+${pct >= 100 ? Math.round(pct) : pct.toFixed(1)}%`;
    } else if (compareMode === "faster") {
      const pct = ((refTime - time) / time) * 100;
      rawStr = `+${pct >= 100 ? Math.round(pct) : pct.toFixed(1)}%`;
    } else if (time < refTime) {
      const pct = ((refTime - time) / time) * 100;
      rawStr = `+${pct >= 100 ? Math.round(pct) : pct.toFixed(1)}%`;
    } else {
      const pct = ((time - refTime) / refTime) * 100;
      rawStr = `-${pct >= 100 ? Math.round(pct) : pct.toFixed(1)}%`;
    }
  }

  const padded = padR(rawStr, colWidth);
  return isWinner ? `  ${chalk.yellow(padded)}` : `  ${chalk.hex("#888888")(padded)}`;
}

export function renderCompareSummaryTable(params: {
  fnNames: string[];
  stats: CompareStat[];
  testCount: number;
  termCols: number;
  fnLabelMode: FnLabelMode;
  maxBadgeLen: number;
  pctHeaderTitle: string;
  showFastestBadge: boolean;
  metricConfig: CompareMetricConfig;
}): void {
  const {
    fnNames,
    stats,
    testCount,
    termCols,
    fnLabelMode,
    maxBadgeLen,
    pctHeaderTitle,
    showFastestBadge,
    metricConfig,
  } = params;
  const { showComparisonCol } = metricConfig;

  let overallFastestIdx = -1;
  let overallFastestTime = Infinity;
  let overallSecondFastestTime = Infinity;
  let overallSlowestIdx = -1;
  let overallSlowestTime = -Infinity;
  const overallBaselineIdx = 0;
  const overallBaselineTime = stats[0]?.passed === testCount ? stats[0].totalTime : 0;
  let fullPassCount = 0;

  for (const [i, stat] of stats.entries()) {
    if (stat.passed === testCount) {
      fullPassCount++;
      if (stat.totalTime < overallFastestTime) {
        overallSecondFastestTime = overallFastestTime;
        overallFastestTime = stat.totalTime;
        overallFastestIdx = i;
      } else if (stat.totalTime < overallSecondFastestTime) {
        overallSecondFastestTime = stat.totalTime;
      }
      if (stat.totalTime > overallSlowestTime) {
        overallSlowestTime = stat.totalTime;
        overallSlowestIdx = i;
      }
    }
  }

  const showOverallFastest =
    showFastestBadge &&
    fullPassCount > 1 &&
    overallSecondFastestTime - overallFastestTime >= 0.0005;

  const borderColor = chalk.hex("#5d5d5d");
  const colFnHeader = fnLabelMode === "number" ? "Fn" : "Function";
  let wFn = Math.max(
    colFnHeader.length,
    ...fnNames.map((name, i) =>
      fnLabelMode === "number"
        ? badge(i).length
        : fnLabelMode === "name"
          ? name.length
          : badge(i).length + 2 + name.length,
    ),
  );
  const wPass = Math.max("Pass".length, `${testCount}/${testCount}`.length);
  const wAvg = Math.max("Avg".length, ...stats.map((s) => `${(s.totalTime / testCount).toFixed(3)} ms`.length));
  const wTot = Math.max("Total".length, ...stats.map((s) => `${s.totalTime.toFixed(3)} ms`.length));

  let maxRelLen = pctHeaderTitle.length;
  if (showComparisonCol) {
    for (const [i, stat] of stats.entries()) {
      const allPassed = stat.passed === testCount;
      const fastest = showOverallFastest && i === overallFastestIdx;
      const relStr = formatRelativeMetric(
        metricConfig,
        stat.totalTime,
        allPassed,
        i,
        overallFastestIdx,
        overallSlowestIdx,
        overallBaselineIdx,
        overallFastestTime,
        overallSlowestTime,
        overallBaselineTime,
      );
      const relTrimmed = stripAnsi(relStr).trim();
      const relContent = relTrimmed.length > 0 ? relTrimmed : "—";
      const badgeStr = fastest ? "  " + fastestBadge : (showFastestBadge ? "   " : "");
      const fullLen = stripAnsi(relContent + badgeStr).length;
      if (fullLen > maxRelLen) maxRelLen = fullLen;
    }
  }
  const wPct = showComparisonCol ? Math.max(maxRelLen, 10) : 0;

  const fullOtherCols = [wPass, wAvg, wTot];
  if (showComparisonCol) fullOtherCols.push(wPct);
  const fullOtherColsWidth = fullOtherCols.reduce((sum, w) => sum + w + 3, 0) + 1;

  const isCompactNarrow = termCols < fullOtherColsWidth + 10;
  const colMetricHeader = showComparisonCol ? pctHeaderTitle : "Total";
  const wMetric = showComparisonCol ? wPct : wTot;

  const currentOtherCols = isCompactNarrow ? [wMetric] : fullOtherCols;
  const currentOtherColsWidth = currentOtherCols.reduce((sum, w) => sum + w + 3, 0) + 1;
  const maxPossibleFn = termCols - currentOtherColsWidth - 3;
  if (fnLabelMode === "name" && wFn > maxPossibleFn && maxPossibleFn >= 8) {
    wFn = maxPossibleFn;
  }

  const cols = isCompactNarrow
    ? [wFn, wMetric]
    : [wFn, wPass, wAvg, wTot, ...(showComparisonCol ? [wPct] : [])];

  const topBorder = borderColor("┌" + cols.map((w) => "─".repeat(w + 2)).join("┬") + "┐");
  const midBorder = borderColor("├" + cols.map((w) => "─".repeat(w + 2)).join("┼") + "┤");
  const botBorder = borderColor("└" + cols.map((w) => "─".repeat(w + 2)).join("┴") + "┘");

  console.log();
  console.log(`${chalk.bold.bgBlue.white(" SUMMARY ")}`);
  console.log(topBorder);

  const headerParts = isCompactNarrow
    ? [
        chalk.gray(padEndVisible(colFnHeader, wFn)),
        chalk.gray(padStartVisible(colMetricHeader, wMetric)),
      ]
    : [
        chalk.gray(padEndVisible(colFnHeader, wFn)),
        chalk.gray(padStartVisible("Pass", wPass)),
        chalk.gray(padStartVisible("Avg", wAvg)),
        chalk.gray(padStartVisible("Total", wTot)),
        ...(showComparisonCol ? [chalk.gray(padStartVisible(pctHeaderTitle, wPct))] : []),
      ];
  console.log(borderColor("│ ") + headerParts.join(borderColor(" │ ")) + borderColor(" │"));
  console.log(midBorder);

  for (const [i, stat] of stats.entries()) {
    const allPassed = stat.passed === testCount;
    const passedStr = `${stat.passed}/${testCount}`;
    const avgStr = `${(stat.totalTime / testCount).toFixed(3)} ms`;
    const totStr = `${stat.totalTime.toFixed(3)} ms`;
    const fastest = showOverallFastest && i === overallFastestIdx;
    const nameColor = allPassed ? chalk.magenta : chalk.red;
    const passColor = allPassed ? chalk.green : chalk.red;
    const b = badge(i).padEnd(maxBadgeLen);

    const relStr = formatRelativeMetric(
      metricConfig,
      stat.totalTime,
      allPassed,
      i,
      overallFastestIdx,
      overallSlowestIdx,
      overallBaselineIdx,
      overallFastestTime,
      overallSlowestTime,
      overallBaselineTime,
    );

    let fnCell = "";
    if (fnLabelMode === "number") {
      fnCell = padEndVisible(badgeColor(b), wFn);
    } else if (fnLabelMode === "name") {
      const displayName = fnNames[i].length > wFn ? fnNames[i].slice(0, wFn - 1) + "…" : fnNames[i];
      fnCell = padEndVisible(nameColor(displayName), wFn);
    } else {
      fnCell = padEndVisible(`${badgeColor(b)}  ${nameColor(fnNames[i])}`, wFn);
    }

    const relTrimmed = stripAnsi(relStr).trim();
    const relContent = allPassed ? (relTrimmed.length > 0 ? relTrimmed : "—") : "FAIL";
    const badgeStr = fastest ? "  " + fastestBadge : (showFastestBadge ? "   " : "");
    const fullText = (fastest ? chalk.yellow(relContent) : (allPassed ? chalk.hex("#888888")(relContent) : chalk.red(relContent))) + badgeStr;
    const metricCell = showComparisonCol
      ? padStartVisible(fullText, wPct)
      : padStartVisible(chalk.gray(totStr), wTot);

    const rowParts = isCompactNarrow
      ? [fnCell, metricCell]
      : [
          fnCell,
          padStartVisible(passColor(passedStr), wPass),
          padStartVisible(chalk.gray(avgStr), wAvg),
          padStartVisible(chalk.gray(totStr), wTot),
          ...(showComparisonCol ? [padStartVisible(fullText, wPct)] : []),
        ];
    console.log(borderColor("│ ") + rowParts.join(borderColor(" │ ")) + borderColor(" │"));
  }

  console.log(botBorder);
}
