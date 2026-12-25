export interface PdfCapturableChart {
  options: {
    plugins?: {
      legend?: {
        labels?: {
          color?: unknown;
        };
      };
    };
    scales?: Record<
      string,
      | {
          ticks?: { color?: unknown };
          grid?: { color?: unknown };
        }
      | undefined
    >;
  };
  data: {
    datasets: Array<{ borderColor?: unknown }>;
  };
  update: (mode?: "none") => void;
  toBase64Image: () => string;
}

/**
 * Temporarily applies light-mode label/grid/border colors during synchronous snapshot
 * capture so exported PDF charts stay legible even when the UI is in Dark Mode.
 */
export function captureChartForPdf(
  chart: PdfCapturableChart | undefined,
  isPie: boolean
): string | undefined {
  if (!chart) return undefined;

  const legendLabels = chart.options.plugins?.legend?.labels;
  const prevLegendColor = legendLabels?.color;
  const xTicks = chart.options.scales?.x?.ticks;
  const yTicks = chart.options.scales?.y?.ticks;
  const yGrid = chart.options.scales?.y?.grid;
  const prevXTick = xTicks?.color;
  const prevYTick = yTicks?.color;
  const prevYGrid = yGrid?.color;
  const firstDataset = chart.data.datasets[0];
  const prevBorderColor = firstDataset?.borderColor;

  try {
    if (legendLabels) legendLabels.color = "#3d3d3a";
    if (xTicks) xTicks.color = "#6c6a64";
    if (yTicks) yTicks.color = "#6c6a64";
    if (yGrid) yGrid.color = "rgba(20, 20, 19, 0.07)";
    if (isPie && firstDataset) {
      firstDataset.borderColor = "#ffffff";
    }
    chart.update("none");
    return chart.toBase64Image();
  } finally {
    if (legendLabels) legendLabels.color = prevLegendColor;
    if (xTicks) xTicks.color = prevXTick;
    if (yTicks) yTicks.color = prevYTick;
    if (yGrid) yGrid.color = prevYGrid;
    if (isPie && firstDataset) {
      firstDataset.borderColor = prevBorderColor;
    }
    chart.update("none");
  }
}
