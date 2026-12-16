import { toast } from "react-toastify";
import type { EstimateResult } from "../../utils/estimator";

interface DownloadPDFProps {
  result: EstimateResult;
}

function DownloadPDF({ result }: DownloadPDFProps) {
  const generatePDF = async () => {
    const { default: jsPDF } = await import("jspdf");
    const doc = new jsPDF();

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("BUILDWISE", 20, 20);

    doc.setFontSize(16);
    doc.text("Construction Cost Estimate", 20, 32);

    doc.line(20, 38, 190, 38);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    doc.text(`Area: ${result.area} sq.ft`, 20, 50);
    doc.text(`Construction Type: ${result.type}`, 20, 60);
    doc.text(`Material Quality: ${result.quality}`, 20, 70);
    doc.text(`Floors: ${result.floors}`, 20, 80);
    doc.text(`Estimated Duration: ${result.duration}`, 20, 90);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(0, 128, 0);
    doc.text(
      `Estimated Cost: Rs.${result.totalCost.toLocaleString("en-IN")}`,
      20,
      110
    );
    doc.setTextColor(0, 0, 0);

    doc.line(20, 118, 190, 118);

    doc.setFontSize(15);
    doc.text("Material Estimation", 20, 130);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);

    doc.text(`Cement : ${result.materials.cement} Bags`, 20, 145);
    doc.text(`Steel : ${result.materials.steel} Kg`, 20, 155);
    doc.text(`Bricks : ${result.materials.bricks}`, 20, 165);
    doc.text(`Sand : ${result.materials.sand} cu.ft`, 20, 175);
    doc.text(`Aggregate : ${result.materials.aggregate} cu.ft`, 20, 185);

    doc.line(20, 195, 190, 195);

    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text("BUILDWISE", 20, 210);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);

    doc.text("Construction Cost Estimation System", 20, 218);
    doc.text(`Generated on: ${new Date().toLocaleDateString("en-IN")}`, 20, 226);
    doc.text(
      "This estimate is approximate and may vary based on location, labour charges and market rates.",
      20,
      236,
      { maxWidth: 170 }
    );

    doc.save("BuildWise-Estimate.pdf");
    toast.success("Estimate PDF downloaded.");
  };

  return (
    <div className="mt-10 text-center">
      <button
        type="button"
        onClick={generatePDF}
        className="cursor-pointer rounded-xl bg-orange-500 px-8 py-4 font-semibold text-white transition hover:bg-orange-600"
      >
        📄 Download Estimate PDF
      </button>
    </div>
  );
}

export default DownloadPDF;
