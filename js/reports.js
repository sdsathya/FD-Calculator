    function reportText() {
        if (!latestReport) buildProjection();
        const r = latestReport;
        const divider = "----------------------------------------";
        const rows = r.points.map((p, index) =>
            `${String(index + 1).padStart(2, "0")}. ${p.label.padEnd(12, " ")} ${formatRupees(p.amount)}`
        );

        return [
            "FIXED DEPOSIT MATURITY REPORT",
            divider,
            `Report date: ${new Date().toLocaleDateString("en-IN")}`,
            "",
            "1. INVESTMENT DETAILS",
            `   Principal amount       : ${formatRupees(r.principal)}`,
            `   Annual interest rate    : ${r.rate}%`,
            `   Investment tenure       : ${r.tenureValue} ${r.unit}`,
            "   Compounding frequency   : Quarterly",
            "",
            "2. MATURITY SUMMARY",
            `   Maturity amount         : ${formatRupees(r.maturity)}`,
            `   Total interest earned   : ${formatRupees(r.interest)}`,
            "",
            "3. GROWTH PROJECTION",
            "   Period       Projected balance",
            "   " + "-".repeat(34),
            ...rows.map(value => "   " + value),
            "",
            divider,
            "Note: This is an estimate based on the entered interest rate and quarterly compounding.",
            "Actual maturity values may vary according to the bank's terms and rounding rules."
        ].join("\n");
    }

    function downloadPdfReport() {
        if (!latestReport) buildProjection();
        const r = latestReport;
        if (!window.jspdf || !window.jspdf.jsPDF) {
            alert("PDF library could not be loaded. Please check your internet connection and try again.");
            return;
        }
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({ unit: "mm", format: "a4" });
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 17;
        let y = 18;

        // Header
        doc.setFillColor(99, 71, 209);
        doc.roundedRect(margin, y, pageWidth - margin * 2, 29, 4, 4, "F");
        doc.setTextColor(255, 255, 255);
        doc.setFont("helvetica", "bold");
        doc.setFontSize(17);
        doc.text("FIXED DEPOSIT REPORT", margin + 7, y + 11);
        doc.setFont("helvetica", "normal");
        doc.setFontSize(9);
        doc.text("Maturity summary and investment growth projection", margin + 7, y + 19);
        doc.text(`Generated: ${new Date().toLocaleDateString("en-IN")}`, pageWidth - margin - 7, y + 19, { align: "right" });
        y += 40;

        const section = (title) => {
            doc.setFillColor(245, 242, 255);
            doc.roundedRect(margin, y, pageWidth - margin * 2, 8, 2, 2, "F");
            doc.setTextColor(65, 53, 120);
            doc.setFont("helvetica", "bold");
            doc.setFontSize(10);
            doc.text(title, margin + 4, y + 5.5);
            y += 13;
        };
        const row = (label, value, strong = false) => {
            doc.setFont("helvetica", strong ? "bold" : "normal");
            doc.setFontSize(10);
            doc.setTextColor(75, 75, 90);
            doc.text(label, margin + 2, y);
            doc.setTextColor(30, 34, 67);
            doc.text(String(value), pageWidth - margin - 2, y, { align: "right" });
            y += 8;
        };

        section("01  INVESTMENT DETAILS");
        row("Principal amount", formatRupees(r.principal));
        row("Annual interest rate", `${r.rate}%`);
        row("Investment tenure", `${r.tenureValue} ${r.unit}`);
        row("Compounding frequency", "Quarterly");
        y += 3;

        section("02  MATURITY SUMMARY");
        row("Maturity amount", formatRupees(r.maturity), true);
        row("Total interest earned", formatRupees(r.interest), true);
        y += 3;

        section("03  GROWTH PROJECTION");
        doc.setFont("helvetica", "bold");
        doc.setFontSize(9);
        doc.setTextColor(90, 88, 110);
        doc.text("Period", margin + 3, y);
        doc.text("Projected balance", pageWidth - margin - 3, y, { align: "right" });
        y += 5;
        doc.setDrawColor(225, 222, 238);
        doc.line(margin, y, pageWidth - margin, y);
        y += 6;

        r.points.forEach((p, i) => {
            if (y > 270) { doc.addPage(); y = 20; }
            if (i % 2 === 0) {
                doc.setFillColor(250, 249, 253);
                doc.rect(margin, y - 4, pageWidth - margin * 2, 7, "F");
            }
            doc.setFont("helvetica", "normal");
            doc.setFontSize(9);
            doc.setTextColor(75, 75, 90);
            doc.text(p.label, margin + 3, y);
            doc.setTextColor(30, 34, 67);
            doc.text(formatRupees(p.amount), pageWidth - margin - 3, y, { align: "right" });
            y += 7;
        });

        if (y > 270) { doc.addPage(); y = 20; }
        y += 5;
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8);
        doc.setTextColor(125, 125, 135);
        const note = "Note: Values are estimates using quarterly compounding and a constant annual interest rate. Actual bank maturity values may vary.";
        doc.text(doc.splitTextToSize(note, pageWidth - margin * 2), margin, y);
        doc.save("Fixed-Deposit-Maturity-Report.pdf");
    }

    document.getElementById("share-report").addEventListener("click", async () => {
        const text = reportText();
        const title = "Fixed Deposit Maturity Report";
        if (navigator.share) {
            try {
                await navigator.share({ title, text });
            } catch (err) {
                if (err.name !== "AbortError") console.error(err);
            }
        } else if (navigator.clipboard) {
            try {
                await navigator.clipboard.writeText(text);
                alert("Formatted FD report copied. You can now paste and share it.");
            } catch (err) {
                prompt("Copy your FD report:", text);
            }
        } else {
            prompt("Copy your FD report:", text);
        }
    });

    document.getElementById("download-report").addEventListener("click", downloadPdfReport);
