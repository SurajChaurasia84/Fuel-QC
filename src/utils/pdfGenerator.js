import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

/**
 * Generates a clean, professional PDF receipt report of the test results
 * and triggers a browser download.
 */
export function generatePDFReport(data) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // Branding Palette
  const primaryColor = [15, 23, 42];    // Slate 900
  const secondaryColor = [30, 41, 59];  // Slate 800
  const accentColor = [245, 158, 11];   // Amber 500
  const passColor = [16, 185, 129];     // Emerald 500
  const failColor = [244, 63, 94];      // Rose 500

  // 1. Draw Header Banner
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, 210, 45, 'F');

  // Brand Accent Line
  doc.setFillColor(...accentColor);
  doc.rect(0, 45, 210, 2, 'F');

  // Header Title & Subtitle
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('PETROLEUM QC RECEIPT', 15, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(148, 163, 184); // Slate 400
  doc.text('Official Fuel Density & Quantity Audit Report (ASTM Table 53B)', 15, 30);

  // Metadata: Receipt ID & Timestamp
  const dateStr = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }) + ' (IST)';
  const receiptId = `QC-${Math.floor(100000 + Math.random() * 900000)}`;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text(`Receipt ID: ${receiptId}`, 145, 20);
  doc.text(`Date/Time: ${dateStr}`, 145, 26);
  doc.text(`Standard Ref: ASTM D1250 / 53B`, 145, 32);

  // 2. Section: Measured Parameters
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('1. AUDIT MEASUREMENTS', 15, 60);

  // Draw Details Table using jsPDF-AutoTable
  doc.autoTable({
    startY: 65,
    margin: { left: 15, right: 15 },
    head: [['Parameter Measured', 'Observed Value', 'Standard Reference', 'Status / Verification']],
    body: [
      [
        'Observed Density', 
        `${data.observedDensity.toFixed(4)} g/ml  (${ (data.observedDensity * 1000).toFixed(1) } kg/m³)`, 
        '0.7100 to 0.7900 g/ml', 
        'Valid Range'
      ],
      [
        'Observed Temperature', 
        `${data.observedTemp.toFixed(1)} °C`, 
        '-', 
        '-'
      ],
      [
        'Standard Density (at 15°C)', 
        `${data.standardDensity.toFixed(4)} g/ml  (${ (data.standardDensity * 1000).toFixed(1) } kg/m³)`, 
        '0.7200 to 0.7750 g/ml', 
        { 
          content: data.isPass ? 'PASS (In-Range)' : 'FAIL (Out-of-Range)', 
          styles: { textColor: data.isPass ? passColor : failColor, fontStyle: 'bold' } 
        }
      ],
      [
        'Observed Weight (Sample)', 
        `${data.weight.toFixed(2)} g`, 
        '-', 
        '-'
      ],
      [
        'Calculated Volume', 
        `${data.volume.toFixed(1)} ml`, 
        `${data.targetVolume} ml`, 
        { 
          content: data.isShort ? `SHORTAGE (${data.shortMl.toFixed(1)} ml)` : 'OK (Correct Fill)', 
          styles: { textColor: data.isShort ? failColor : passColor, fontStyle: 'bold' } 
        }
      ]
    ],
    theme: 'striped',
    headStyles: { fillColor: primaryColor, textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    styles: { font: 'helvetica', fontSize: 9.5, cellPadding: 3.5 },
    columnStyles: {
      0: { cellWidth: 50 },
      1: { cellWidth: 55 },
      2: { cellWidth: 40 },
      3: { cellWidth: 35 }
    }
  });

  // 3. Section: Test Result Summary Cards
  const finalY = doc.previousAutoTable.finalY + 12;
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('2. DECISION REPORT & COMPLIANCE', 15, finalY);

  // Draw Quality Check Card (Left)
  doc.setDrawColor(226, 232, 240); // Slate 200
  doc.setFillColor(248, 250, 252); // Slate 50
  doc.roundedRect(15, finalY + 4, 86, 42, 2, 2, 'FD');

  doc.setTextColor(...secondaryColor);
  doc.setFontSize(11);
  doc.text('QUALITY CONTROL (Density)', 20, finalY + 11);
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139); // Slate 500
  doc.text('Corrected Density at 15°C:', 20, finalY + 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...primaryColor);
  doc.text(`${data.standardDensity.toFixed(4)} g/ml`, 20, finalY + 25);

  // Quality PASS/FAIL Stamp
  doc.setFillColor(...(data.isPass ? passColor : failColor));
  doc.roundedRect(20, finalY + 29, 32, 8, 1, 1, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(data.isPass ? 'PASS' : 'FAIL', 31, finalY + 34.5);

  // Draw Quantity Check Card (Right)
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(109, finalY + 4, 86, 42, 2, 2, 'FD');

  doc.setTextColor(...secondaryColor);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('QUANTITY AUDIT (Filling)', 114, finalY + 11);
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Measured Volume for ${data.targetVolume}ml target:`, 114, finalY + 18);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(...primaryColor);
  doc.text(`${data.volume.toFixed(1)} ml`, 114, finalY + 25);

  // Quantity Badge
  if (data.isShort) {
    doc.setFillColor(...failColor);
    doc.roundedRect(114, finalY + 29, 70, 8, 1, 1, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(8.5);
    doc.text(`SHORTAGE: ${data.shortMl.toFixed(1)} ml short`, 117, finalY + 34.5);
  } else {
    doc.setFillColor(...passColor);
    doc.roundedRect(114, finalY + 29, 32, 8, 1, 1, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9.5);
    doc.text('OK FILL', 123, finalY + 34.5);
  }

  // 4. Section: Signatures
  const sigY = finalY + 62;
  doc.setLineWidth(0.2);
  doc.setDrawColor(203, 213, 225); // Slate 300
  doc.line(15, sigY, 195, sigY);

  // Disclaimer text
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(7.5);
  doc.setFont('helvetica', 'italic');
  doc.text('Disclaimer: This report is generated dynamically based on standard ASTM Table 53B algorithms.', 15, sigY + 5);
  doc.text('Calculated volumes utilize observed weights divided by observed density values as per fuel inspection standards.', 15, sigY + 9);

  // Signature Blocks
  const signBlockY = sigY + 26;
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('AUTHORIZED SIGNATORY (Pump Operator)', 20, signBlockY);
  doc.setDrawColor(148, 163, 184);
  doc.line(20, signBlockY + 12, 85, signBlockY + 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Signature & Pump Stamp', 20, signBlockY + 16);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('CUSTOMER VERIFICATION', 125, signBlockY);
  doc.line(125, signBlockY + 12, 190, signBlockY + 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('Acknowledged Signature', 125, signBlockY + 16);

  // Trigger browser download
  doc.save(`Fuel_QC_Report_${receiptId}.pdf`);
}
