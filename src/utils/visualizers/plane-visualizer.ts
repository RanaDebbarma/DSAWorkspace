import chalk from "chalk";

export interface PlaneOptions {
  /** Maximum plot width in characters (excluding Y-axis labels and box borders). Default: 30 */
  maxWidth?: number;
  /** Maximum plot height in rows (excluding X-axis labels and box borders). Default: 18 */
  maxHeight?: number;
  /** Maximum number of points before hiding the plot. Default: 100 */
  maxPoints?: number;
}

const formatPos = chalk.hex("#55efc4");
const formatNeg = chalk.hex("#ff7675");
const formatZero = chalk.gray;

function formatSignedTick(val: number): { text: string; styled: string } {
  const text = String(Math.abs(val));
  if (val > 0) return { text, styled: formatPos(text) };
  if (val < 0) return { text, styled: formatNeg(text) };
  return { text, styled: formatZero(text) };
}

/**
 * Checks whether a value is a non-empty array of [x, y] finite number pairs.
 */
export function isPointList(value: unknown): value is [number, number][] {
  if (!Array.isArray(value) || value.length === 0) return false;
  return value.every(
    (p) =>
      Array.isArray(p) &&
      p.length === 2 &&
      typeof p[0] === "number" &&
      typeof p[1] === "number" &&
      Number.isFinite(p[0]) &&
      Number.isFinite(p[1]),
  );
}

interface AxisTick {
  col: number;
  val: number;
  priority: number;
}

/**
 * Builds an X-axis label line placing unsigned, color-coded tick values at their exact column positions.
 * Higher-priority ticks (e.g. origin 0, bounds) are placed first; others are placed if they
 * leave at least a 1-space gap from already-placed labels.
 */
function buildXAxisLabels(
  ticks: AxisTick[],
  plotW: number,
  xStartPad: string,
): string | null {
  if (ticks.length === 0) return null;

  const prepared = ticks.map((t) => ({
    ...t,
    ...formatSignedTick(t.val),
  }));
  const ordered = [...prepared].sort((a, b) => b.priority - a.priority || a.col - b.col);
  const bufWidth = Math.max(plotW, ...ordered.map((t) => t.col + t.text.length));
  const cells = Array<string>(bufWidth).fill(" ");
  const occupied = Array<boolean>(bufWidth).fill(false);

  for (const { col, text, styled } of ordered) {
    if (col < 0 || col + text.length > bufWidth) continue;

    // Require at least 1 empty space before and after the label
    const checkStart = Math.max(0, col - 1);
    const checkEnd = Math.min(bufWidth - 1, col + text.length);
    let collides = false;
    for (let i = checkStart; i <= checkEnd; i++) {
      if (occupied[i]) {
        collides = true;
        break;
      }
    }
    if (collides) continue;

    cells[col] = styled;
    occupied[col] = true;
    for (let k = 1; k < text.length; k++) {
      cells[col + k] = "";
      occupied[col + k] = true;
    }
  }

  let end = cells.length;
  while (end > 0 && cells[end - 1] === " ") end--;
  if (end === 0) return null;

  return `${xStartPad}${cells.slice(0, end).join("")}`;
}

/**
 * Renders an array of [x, y] coordinates onto an enclosed 2D Cartesian plane in the terminal.
 *
 * - Draws 0 internal origin axes when all points lie within a single quadrant (the box border acts as the axis).
 * - Draws both vertical (x = 0) and horizontal (y = 0) origin axes when points cross an axis.
 * - Places unsigned, color-coded coordinate numbers outside the box only where points exist
 *   (positive in mint green, negative in coral red, zero in gray).
 */
export function planeToString(points: [number, number][], options?: PlaneOptions): string {
  if (!isPointList(points)) return String(points);

  const maxW = options?.maxWidth ?? 30;
  const maxH = options?.maxHeight ?? 18;
  const maxPoints = options?.maxPoints ?? 100;

  if (points.length > maxPoints) {
    return chalk.dim(`<plane hidden (${points.length} points)>`);
  }

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;

  for (const [x, y] of points) {
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  // Include 0 on an axis when doing so still fits 1:1 in the canvas
  const withZeroMinX = Math.min(minX, 0);
  const withZeroMaxX = Math.max(maxX, 0);
  if ((withZeroMaxX - withZeroMinX) * 2 + 1 <= maxW) {
    minX = withZeroMinX;
    maxX = withZeroMaxX;
  }

  const withZeroMinY = Math.min(minY, 0);
  const withZeroMaxY = Math.max(maxY, 0);
  if (withZeroMaxY - withZeroMinY + 1 <= maxH) {
    minY = withZeroMinY;
    maxY = withZeroMaxY;
  }

  const spanX = maxX - minX;
  const spanY = maxY - minY;

  // Evaluate 1:1 fit independently for X and Y
  const naturalW = spanX * 2 + 1;
  const naturalH = spanY + 1;
  const fitsX = naturalW <= maxW;
  const fitsY = naturalH <= maxH;

  const plotW = spanX === 0 ? 1 : fitsX ? naturalW : maxW;
  const plotH = spanY === 0 ? 1 : fitsY ? naturalH : maxH;

  const counts: number[][] = Array.from({ length: plotH }, () => Array(plotW).fill(0));
  const rowYValues: Set<number>[] = Array.from({ length: plotH }, () => new Set());

  let hasXZero = false;
  let hasYZero = false;
  let hasOriginPoint = false;

  const mapX = (x: number): number => {
    if (spanX === 0) return 0;
    if (fitsX) return (x - minX) * 2;
    return Math.round(((x - minX) / spanX) * (plotW - 1));
  };

  const mapY = (y: number): number => {
    if (spanY === 0) return 0;
    // Invert Y so maxY is at row 0 (top) and minY is at row plotH - 1 (bottom)
    if (fitsY) return maxY - y;
    return Math.round(((maxY - y) / spanY) * (plotH - 1));
  };

  for (const [x, y] of points) {
    if (x === 0) hasXZero = true;
    if (y === 0) hasYZero = true;
    if (x === 0 && y === 0) hasOriginPoint = true;
    const col = Math.max(0, Math.min(plotW - 1, mapX(x)));
    const row = Math.max(0, Math.min(plotH - 1, mapY(y)));
    counts[row][col]++;
    rowYValues[row].add(y);
  }

  // Show either 0 origin axes (single quadrant: box borders act as axes)
  // or 2 origin axes (both vertical & horizontal when points cross an axis).
  const crossesX = minX < 0 && maxX > 0;
  const crossesY = minY < 0 && maxY > 0;
  const multiQuadrant = crossesX || crossesY;

  const originCol = multiQuadrant && minX <= 0 && maxX >= 0 ? mapX(0) : -1;
  const originRow = multiQuadrant && minY <= 0 && maxY >= 0 ? mapY(0) : -1;

  // Single-quadrant corner placement when (0, 0) itself is a point
  const isSingleQuadBottomLeft = !multiQuadrant && minX === 0 && minY === 0 && hasOriginPoint;
  const isSingleQuadBottomRight = !multiQuadrant && maxX === 0 && minY === 0 && hasOriginPoint;
  const isSingleQuadTopLeft = !multiQuadrant && minX === 0 && maxY === 0 && hasOriginPoint;
  const isSingleQuadTopRight = !multiQuadrant && maxX === 0 && maxY === 0 && hasOriginPoint;

  // Show 0 on X when a point has x = 0 (or at corner when (0, 0) is a point in single-quadrant)
  const xZeroOffset = isSingleQuadBottomLeft
    ? 0
    : isSingleQuadBottomRight
      ? plotW + 3
      : hasXZero && !isSingleQuadTopLeft && !isSingleQuadTopRight
        ? (fitsX ? mapX(0) : Math.min(mapX(0), plotW - 1)) + 2
        : -1;

  // In single-quadrant corner mode, the corner 0 already represents both axes.
  // In multi-quadrant mode, show 0 on Y whenever any point has y = 0 (consistent with other coordinates like 2,2).
  const hideCornerZeroY =
    isSingleQuadBottomLeft ||
    isSingleQuadBottomRight ||
    isSingleQuadTopLeft ||
    isSingleQuadTopRight;

  // Resolve Y-axis label value per row (only rows with points, or bounds when scaled)
  const yLabelVals: Array<number | null> = Array.from({ length: plotH }, (_, r) => {
    const yVals = rowYValues[r];
    if (fitsY) {
      const yVal = maxY - r;
      if (yVals.size === 0 || (yVal === 0 && hideCornerZeroY)) return null;
      return yVal;
    }
    if (yVals.size === 1) {
      const [onlyY] = yVals;
      if (onlyY === 0 && hideCornerZeroY) return null;
      return onlyY;
    }
    if (r === 0 && !(maxY === 0 && !hasYZero) && !(maxY === 0 && hideCornerZeroY)) return maxY;
    if (r === plotH - 1 && !(minY === 0 && !hasYZero) && !(minY === 0 && hideCornerZeroY)) return minY;
    return null;
  });

  const yLabelW = Math.max(
    1,
    ...yLabelVals.map((v) => (v !== null ? formatSignedTick(v).text.length : 0)),
  );
  const lines: string[] = [];
  const borderPad = " ".repeat(yLabelW + 1);
  const boxTotalW = yLabelW + 1 + plotW + 4;
  const sideLegendLines = [`  ${formatPos("■ +pos")}`, `  ${formatNeg("■ -neg")}`];
  const sideLegendW = 8; // "  ■ +pos".length
  const availWidth = Math.max(40, (process.stdout.columns || 80) - 6);
  const placeLegendRight = plotH >= 2 && boxTotalW + sideLegendW <= availWidth;

  if (!placeLegendRight) {
    lines.push(`${borderPad}${formatPos("■ +pos")}  ${formatNeg("■ -neg")}`);
  }

  // If (0, 0) is a point in Q3 or Q4 (maxY === 0), place 0 above the top corner (┌ or ┐)
  if (isSingleQuadTopLeft) {
    lines.push(`${borderPad}${formatZero("0")}`);
  } else if (isSingleQuadTopRight) {
    lines.push(`${borderPad}${" ".repeat(plotW + 3)}${formatZero("0")}`);
  }

  // Top box border
  lines.push(`${borderPad}${chalk.dim(`┌${"─".repeat(plotW + 2)}┐`)}`);

  for (let r = 0; r < plotH; r++) {
    const yVal = yLabelVals[r];
    let styledYLabel = " ".repeat(yLabelW);
    if (yVal !== null) {
      const { text, styled } = formatSignedTick(yVal);
      styledYLabel = " ".repeat(yLabelW - text.length) + styled;
    }

    let rowCells = "";
    for (let c = 0; c < plotW; c++) {
      const count = counts[r][c];
      if (count === 1) {
        rowCells += chalk.cyan("●");
      } else if (count > 1) {
        rowCells += chalk.yellow(count <= 9 ? String(count) : "*");
      } else if (r === originRow && c === originCol) {
        rowCells += chalk.dim("┼");
      } else if (r === originRow) {
        rowCells += chalk.dim("─");
      } else if (c === originCol) {
        rowCells += chalk.dim("│");
      } else {
        rowCells += " ";
      }
    }

    const rightSuffix = placeLegendRight && r < 2 ? sideLegendLines[r] : "";
    lines.push(`${styledYLabel} ${chalk.dim("│")} ${rowCells} ${chalk.dim("│")}${rightSuffix}`);
  }

  // Bottom box border
  lines.push(`${borderPad}${chalk.dim(`└${"─".repeat(plotW + 2)}┘`)}`);

  // X-axis tick labels outside bottom border (aligned relative to borderPad)
  const tickMap = new Map<number, AxisTick>();
  const addTick = (x: number, col: number, priority: number) => {
    const existing = tickMap.get(x);
    if (!existing || priority > existing.priority) {
      tickMap.set(x, { col, val: x, priority });
    }
  };

  if (spanX === 0) {
    if (xZeroOffset >= 0) {
      addTick(0, xZeroOffset, 3);
    } else if (minX !== 0 || hasXZero) {
      addTick(minX, 2, 2);
    }
  } else {
    for (const [x] of points) {
      if (x === 0) continue;
      const rawCol = fitsX ? mapX(x) : Math.min(mapX(x), plotW - formatSignedTick(x).text.length);
      addTick(x, rawCol + 2, 1);
    }
    if (!fitsX) {
      if (minX !== 0) addTick(minX, 2, 2);
      if (maxX !== 0) {
        addTick(maxX, plotW - formatSignedTick(maxX).text.length + 2, 2);
      }
    }
    if (xZeroOffset >= 0) {
      addTick(0, xZeroOffset, 3);
    }
  }

  const xLabelLine = buildXAxisLabels(Array.from(tickMap.values()), plotW + 4, borderPad);
  if (xLabelLine) {
    lines.push(xLabelLine);
  }

  return lines.join("\n");
}
