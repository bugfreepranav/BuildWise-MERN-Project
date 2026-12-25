import { describe, expect, it, vi } from "vitest";
import { captureChartForPdf, type PdfCapturableChart } from "./pdfCharts";

describe("captureChartForPdf (dark-mode PDF chart snapshot)", () => {
  it("returns undefined when chart ref is empty", () => {
    expect(captureChartForPdf(undefined, true)).toBeUndefined();
    expect(captureChartForPdf(undefined, false)).toBeUndefined();
  });

  it("overrides dark-mode pie legend and border colors during capture and restores them", () => {
    let observedLegend: unknown;
    let observedBorder: unknown;
    const chart: PdfCapturableChart = {
      options: {
        plugins: {
          legend: { labels: { color: "#cbccc4" } },
        },
      },
      data: {
        datasets: [{ borderColor: "#1b1917" }],
      },
      update: vi.fn(),
      toBase64Image: () => {
        observedLegend = chart.options.plugins?.legend?.labels?.color;
        observedBorder = chart.data.datasets[0].borderColor;
        return "data:image/png;base64,pie";
      },
    };

    const img = captureChartForPdf(chart, true);
    expect(img).toBe("data:image/png;base64,pie");
    expect(observedLegend).toBe("#3d3d3a");
    expect(observedBorder).toBe("#ffffff");
    expect(chart.options.plugins?.legend?.labels?.color).toBe("#cbccc4");
    expect(chart.data.datasets[0].borderColor).toBe("#1b1917");
    expect(chart.update).toHaveBeenNthCalledWith(1, "none");
    expect(chart.update).toHaveBeenNthCalledWith(2, "none");
  });

  it("overrides dark-mode bar ticks and gridlines during capture and restores them", () => {
    let observedX: unknown;
    let observedY: unknown;
    let observedGrid: unknown;
    const chart: PdfCapturableChart = {
      options: {
        scales: {
          x: { ticks: { color: "#9e9a92" } },
          y: {
            ticks: { color: "#9e9a92" },
            grid: { color: "rgba(250, 249, 245, 0.08)" },
          },
        },
      },
      data: {
        datasets: [{ borderColor: "#24221f" }],
      },
      update: vi.fn(),
      toBase64Image: () => {
        observedX = chart.options.scales?.x?.ticks?.color;
        observedY = chart.options.scales?.y?.ticks?.color;
        observedGrid = chart.options.scales?.y?.grid?.color;
        return "data:image/png;base64,bar";
      },
    };

    const img = captureChartForPdf(chart, false);
    expect(img).toBe("data:image/png;base64,bar");
    expect(observedX).toBe("#6c6a64");
    expect(observedY).toBe("#6c6a64");
    expect(observedGrid).toBe("rgba(20, 20, 19, 0.07)");
    // Bar dataset borderColor must stay untouched when isPie is false.
    expect(chart.data.datasets[0].borderColor).toBe("#24221f");
    expect(chart.options.scales?.x?.ticks?.color).toBe("#9e9a92");
    expect(chart.options.scales?.y?.ticks?.color).toBe("#9e9a92");
    expect(chart.options.scales?.y?.grid?.color).toBe(
      "rgba(250, 249, 245, 0.08)"
    );
  });

  it("restores dark-mode colors even if toBase64Image throws", () => {
    const chart: PdfCapturableChart = {
      options: {
        plugins: { legend: { labels: { color: "#cbccc4" } } },
        scales: { y: { ticks: { color: "#9e9a92" } } },
      },
      data: { datasets: [{ borderColor: "#1b1917" }] },
      update: vi.fn(),
      toBase64Image: () => {
        throw new Error("canvas tainted");
      },
    };

    expect(() => captureChartForPdf(chart, true)).toThrow("canvas tainted");
    expect(chart.options.plugins?.legend?.labels?.color).toBe("#cbccc4");
    expect(chart.options.scales?.y?.ticks?.color).toBe("#9e9a92");
    expect(chart.data.datasets[0].borderColor).toBe("#1b1917");
    expect(chart.update).toHaveBeenCalledTimes(2);
  });
});
