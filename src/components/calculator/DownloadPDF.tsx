import { useState, type RefObject } from "react";
import type { Chart as ChartJS } from "chart.js";
import { toast } from "react-toastify";
import type { EstimateResult } from "../../utils/estimator";

interface DownloadPDFProps {
  result: EstimateResult;
  pieChartRef: RefObject<ChartJS<"pie"> | undefined>;
  barChartRef: RefObject<ChartJS<"bar"> | undefined>;
}

function formatRs(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-IN")}`;
}

// Temporarily apply light-mode label/grid/border colors during synchronous snapshot capture so PDF charts stay legible in Dark Mode.
function captureChartForPdf(
  chart: ChartJS<"pie"> | ChartJS<"bar"> | undefined,
  isPie: boolean
): string | undefined {
  if (!chart) return undefined;
  const legendLabels = chart.options.plugins?.legend?.labels;
  const prevLegendColor = legendLabels?.color;
  const scales = chart.options.scales as
    | {
        x?: { ticks?: { color?: unknown } };
        y?: { ticks?: { color?: unknown }; grid?: { color?: unknown } };
      }
    | undefined;
  const prevXTick = scales?.x?.ticks?.color;
  const prevYTick = scales?.y?.ticks?.color;
  const prevYGrid = scales?.y?.grid?.color;
  const firstDataset = chart.data.datasets[0] as
    | { borderColor?: unknown }
    | undefined;
  const prevBorderColor = firstDataset?.borderColor;

  try {
    if (legendLabels) legendLabels.color = "#3d3d3a";
    if (scales?.x?.ticks) scales.x.ticks.color = "#6c6a64";
    if (scales?.y?.ticks) scales.y.ticks.color = "#6c6a64";
    if (scales?.y?.grid) scales.y.grid.color = "rgba(20, 20, 19, 0.07)";
    if (isPie && firstDataset) {
      firstDataset.borderColor = "#ffffff";
    }
    chart.update("none");
    return chart.toBase64Image();
  } finally {
    if (legendLabels) legendLabels.color = prevLegendColor;
    if (scales?.x?.ticks) scales.x.ticks.color = prevXTick;
    if (scales?.y?.ticks) scales.y.ticks.color = prevYTick;
    if (scales?.y?.grid) scales.y.grid.color = prevYGrid;
    if (isPie && firstDataset) {
      firstDataset.borderColor = prevBorderColor;
    }
    chart.update("none");
  }
}

function DownloadPDF({ result, pieChartRef, barChartRef }: DownloadPDFProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  const generatePDF = async () => {
    if (isGenerating) return;
    setIsGenerating(true);
    try {
      const [{ default: jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);

    const doc = new jsPDF();
    const docWithTable = doc as unknown as {
      lastAutoTable?: { finalY?: number };
    };

    // Header Banner (DESIGN.md obsidian #181715 + terracotta #cc5b2b)
    doc.setFillColor(24, 23, 21);
    doc.rect(0, 0, 210, 34, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(20);
    doc.setTextColor(204, 91, 43);
    doc.text("BUILDWISE", 14, 15);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(255, 255, 255);
    doc.text("Preliminary Construction Cost & BOQ Estimate", 14, 24);
    doc.setFontSize(9);
    doc.text(
      `Generated: ${new Date().toLocaleDateString("en-IN")}`,
      196,
      24,
      { align: "right" }
    );

    // Total Highlight
    doc.setTextColor(22, 163, 74);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(
      `Estimated Total: ${formatRs(result.totalCost)}`,
      14,
      46
    );
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(71, 85, 105);
    doc.text(
      `Effective Rate: ${formatRs(result.effectiveRatePerSqft)} / sq.ft (${
        result.isCustomRate ? "Custom Override" : "Indicative Market Rate"
      })`,
      14,
      53
    );

    // Project Parameters Table
    autoTable(doc, {
      startY: 59,
      head: [["Parameter", "Value", "Parameter", "Value"]],
      body: [
        [
          "Footprint Area",
          `${result.area.toLocaleString("en-IN")} sq.ft`,
          "Total Built-up",
          `${result.totalArea.toLocaleString("en-IN")} sq.ft`,
        ],
        [
          "Construction Type",
          result.type,
          "Material Quality",
          result.quality,
        ],
        [
          "Location Tier",
          result.locationTier,
          "Floors / Duration",
          `${result.floors} | ${result.duration}`,
        ],
      ],
      theme: "grid",
      headStyles: { fillColor: [204, 91, 43], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 2.5 },
    });

    // Cost Breakdown Table
    const costRows: string[][] = [
      ["Materials", formatRs(result.costBreakdown.materials)],
      ["Labour", formatRs(result.costBreakdown.labour)],
      ["Finishing", formatRs(result.costBreakdown.finishing)],
      ["MEP & Miscellaneous", formatRs(result.costBreakdown.mepAndMisc)],
    ];
    if (result.costBreakdown.contingency > 0) {
      costRows.push([
        "Contingency & Approvals (5%)",
        formatRs(result.costBreakdown.contingency),
      ]);
    }
    costRows.push(["Grand Total", formatRs(result.totalCost)]);

    autoTable(doc, {
      startY: (docWithTable.lastAutoTable?.finalY ?? 95) + 7,
      head: [["Cost Category", "Estimated Amount"]],
      body: costRows,
      theme: "striped",
      headStyles: { fillColor: [24, 23, 21], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 2.5 },
      columnStyles: { 1: { halign: "right" } },
    });

    // BOQ Material Table
    autoTable(doc, {
      startY: (docWithTable.lastAutoTable?.finalY ?? 150) + 7,
      head: [["Material Item", "Quantity", "Unit Rate", "Estimated Cost"]],
      body: result.boqItems.map((item) => [
        item.label,
        item.quantity !== null
          ? `${item.quantity.toLocaleString("en-IN")} ${item.unit}`
          : item.unit,
        item.unitRate !== null
          ? `${formatRs(item.unitRate)} / ${item.unit}`
          : "-",
        formatRs(item.cost),
      ]),
      theme: "striped",
      headStyles: { fillColor: [24, 23, 21], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 2.5 },
      columnStyles: { 3: { halign: "right" } },
    });

    // Page 2: Quality Comparison + Embedded Charts
    doc.addPage();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(14);
    doc.setTextColor(24, 23, 21);
    doc.text("Quality Tier Comparison & Visual Summary", 14, 18);

    autoTable(doc, {
      startY: 24,
      head: [["Tier", "Rate / sq.ft", "Estimated Total", "Duration", "Cement", "Steel"]],
      body: result.tierComparison.map((t) => [
        t.quality,
        formatRs(t.effectiveRatePerSqft),
        formatRs(t.totalCost),
        t.duration,
        `${t.cementBags.toLocaleString("en-IN")} Bags`,
        `${t.steelKg.toLocaleString("en-IN")} Kg`,
      ]),
      theme: "grid",
      headStyles: { fillColor: [204, 91, 43], textColor: 255 },
      styles: { fontSize: 9, cellPadding: 2.5 },
    });

    let chartY = (docWithTable.lastAutoTable?.finalY ?? 65) + 10;
    const pieImg = captureChartForPdf(pieChartRef.current, true);
    const barImg = captureChartForPdf(barChartRef.current, false);

    if (pieImg) {
      doc.setFontSize(11);
      doc.text("Cost Distribution", 14, chartY);
      doc.addImage(pieImg, "PNG", 14, chartY + 4, 82, 82);
    }
    if (barImg) {
      doc.setFontSize(11);
      doc.text("Material Cost Breakdown", 104, chartY);
      doc.addImage(barImg, "PNG", 104, chartY + 12, 92, 62);
    }
    chartY += 96;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      "Disclaimer: This preliminary estimate uses indicative baseline market rates and standard structural thumb-rules. Actual costs vary by site soil conditions, architectural complexity, contractor rates, and local material pricing.",
      14,
      Math.min(chartY + 8, 272),
      { maxWidth: 182 }
    );

    doc.save("BuildWise-Estimate.pdf");
    toast.success("Estimate PDF downloaded.");
    } catch {
      toast.error("Unable to generate PDF proposal. Please try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <button
      type="button"
      disabled={isGenerating}
      onClick={generatePDF}
      className="min-h-[44px] w-full cursor-pointer rounded-lg bg-[#cc5b2b] px-7 py-3.5 text-sm font-medium text-white transition hover:bg-[#b2491d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#cc5b2b] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      {isGenerating ? "Generating PDF..." : "Download Proposal PDF"}
    </button>
  );
}

export default DownloadPDF;
