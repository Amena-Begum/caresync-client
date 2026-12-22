import type { jsPDF } from "jspdf";
import { dayLabel, stamp, timeLabel } from "./format";
import type { Appointment, Payment } from "./types";

const INK = "#14183d";
const SOFT = "#565a7c";
const PEN = "#1f35d6";
const M = 48;

// The PDF fonts have no Taka sign or Bangla letters, so amounts use "BDT"
const bdt = (n: number) => `BDT ${n.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;
const plain = (s: string) => s.replace(/[^\x20-\x7E\n\u00A0-\u00FF]/g, (c) => ({ "’": "'", "‘": "'", "“": '"', "”": '"', "–": "-", "—": "-", "…": "..." })[c] ?? "?");

async function sheet(title: string, reference: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const w = doc.internal.pageSize.getWidth();
  doc.setDrawColor("#f6cfc8").setLineWidth(0.4);
  for (let x = 0; x <= w; x += 12) doc.line(x, 0, x, 96);
  for (let y = 0; y <= 96; y += 12) doc.line(0, y, w, y);
  doc.setDrawColor(PEN).setLineWidth(1.8);
  const beat = [[0, 0], [40, 0], [48, -5], [56, 0], [62, 6], [70, -34], [78, 12], [84, 0], [100, -8], [112, 0], [150, 0]];
  beat.slice(1).forEach(([x, y], i) => doc.line(w - M - 150 + beat[i][0], 60 + beat[i][1], w - M - 150 + x, 60 + y));
  doc.setFont("helvetica", "bold").setFontSize(22).setTextColor(INK).text("CareSync", M, 52);
  doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(SOFT).text("+880 9610 100 200   support@caresync.com", M, 70);
  doc.setFont("helvetica", "bold").setFontSize(18).setTextColor(INK).text(title, M, 138);
  doc.setFont("helvetica", "normal").setFontSize(10).setTextColor(SOFT).text(`Reference ${reference}`, M, 156);
  return { doc, w, y: 190 };
}

function room(doc: jsPDF, y: number, need: number) {
  if (y + need < doc.internal.pageSize.getHeight() - 70) return y;
  doc.addPage();
  return 60;
}

function rows(doc: jsPDF, w: number, y: number, list: [string, string][]) {
  for (const [k, v] of list) {
    const lines: string[] = doc.setFont("helvetica", "bold").setFontSize(10.5).splitTextToSize(plain(v || "-"), w - M * 2 - 160);
    y = room(doc, y, lines.length * 14 + 10);
    doc.setFont("helvetica", "normal").setTextColor(SOFT).text(k, M, y);
    doc.setFont("helvetica", "bold").setTextColor(INK).text(lines, M + 160, y);
    y += lines.length * 14 + 6;
    doc.setDrawColor("#f1d2ca").setLineWidth(0.6).line(M, y - 8, w - M, y - 8);
    y += 8;
  }
  return y;
}

function paragraph(doc: jsPDF, w: number, y: number, title: string, text: string) {
  const lines: string[] = doc.setFont("helvetica", "normal").setFontSize(11).splitTextToSize(plain(text), w - M * 2);
  y = room(doc, y, 44);
  doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(INK).text(title, M, y);
  y += 18;
  doc.setFont("helvetica", "normal").setFontSize(11);
  for (const line of lines) {
    y = room(doc, y, 16);
    doc.text(line, M, y);
    y += 15;
  }
  return y + 12;
}

function footer(doc: jsPDF, text: string) {
  const h = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= doc.getNumberOfPages(); i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal").setFontSize(8.5).setTextColor(SOFT).text(text, M, h - 36);
  }
}

const visit = (a: Partial<Appointment>): [string, string][] => [
  ["Date and time", a.date ? `${dayLabel(a.date, true)}, ${timeLabel(a.startTime!)} to ${timeLabel(a.endTime!)}` : ""],
  ["Visit type", a.mode ?? ""],
  ["Clinic", a.clinicName ?? ""],
];

/** Payment receipt with the appointment, the doctor's registration number and the fee breakdown. */
export async function downloadReceipt(payment: Payment, a: Partial<Appointment>) {
  const s = await sheet(payment.status === "Paid" ? "Consultation invoice and receipt" : "Payment record (unpaid)", payment.appointmentRef);
  const { doc, w } = s;
  let y = rows(doc, w, s.y, [["Patient", payment.patientName], ["Specialist", [payment.doctorName, a.doctorTitle].filter(Boolean).join(", ")], ["Doctor registration no.", a.doctorLicense ?? ""], ...visit(a)]);
  y += 14;
  doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(INK).text("Fee breakdown", M, y);
  y += 22;
  for (const [k, v] of [["Consultation fee", payment.amount], ["Platform charge", 0], ["VAT", 0]] as [string, number][]) {
    doc.setFont("helvetica", "normal").setFontSize(11).setTextColor(INK).text(k, M, y).text(bdt(v), w - M, y, { align: "right" });
    y += 18;
  }
  doc.setDrawColor(INK).setLineWidth(1).line(M, y - 6, w - M, y - 6);
  doc.setFont("helvetica", "bold").setFontSize(13).text(payment.status === "Paid" ? "Total paid" : "Total due", M, y + 12).text(bdt(payment.amount), w - M, y + 12, { align: "right" });
  y += 48;
  rows(doc, w, y, [["Payment status", payment.status], ["Transaction ID", payment.transactionId], ["Paid through", [payment.gateway, payment.method].filter(Boolean).join(", ")], ["Bank reference", payment.bankTransactionId], ["Payment time", payment.paidAt ? stamp(payment.paidAt) : "Not paid"]]);
  footer(doc, "Computer generated receipt. Sandbox payments carry no monetary value.");
  doc.save(`caresync-receipt-${payment.appointmentRef}.pdf`);
}

export async function downloadPrescription(a: Appointment) {
  const s = await sheet("Prescription", a.reference);
  const { doc, w } = s;
  let y = rows(doc, w, s.y, [["Patient", a.patientName], ["Prescribed by", `${a.doctorName}, ${a.doctorTitle}`], ["Doctor registration no.", a.doctorLicense], ["Diagnosis", a.diagnosis], ["Issued", stamp(a.prescribedAt) || dayLabel(a.date, true)]]);
  y += 12;
  a.prescription.forEach((p, i) => {
    y = room(doc, y, 44);
    doc.setFont("helvetica", "bold").setFontSize(12).setTextColor(INK).text(plain(`${i + 1}. ${p.medicine}  ${p.dosage}`), M, y);
    doc.setFont("helvetica", "normal").setFontSize(11).setTextColor(SOFT).text(plain([p.frequency, p.duration].filter(Boolean).join(", ")), M + 16, y + 16);
    y += 42;
  });
  if (a.notes) paragraph(doc, w, y + 6, "Advice", a.notes);
  footer(doc, "Take medicines only as directed. Contact your doctor if symptoms get worse.");
  doc.save(`caresync-prescription-${a.reference}.pdf`);
}

export async function downloadNotes(a: Appointment) {
  const s = await sheet("Consultation notes", a.reference);
  const { doc, w } = s;
  let y = rows(doc, w, s.y, [["Patient", a.patientName], ["Specialist", `${a.doctorName}, ${a.doctorTitle}`], ...visit(a), ["Diagnosis", a.diagnosis]]) + 14;
  y = paragraph(doc, w, y, "Symptoms reported", a.symptoms);
  if (a.medicalHistory) y = paragraph(doc, w, y, "Medical history", a.medicalHistory);
  paragraph(doc, w, y, "Notes and advice", a.notes || "No notes were added.");
  footer(doc, "Confidential medical record. Share it only with people involved in your care.");
  doc.save(`caresync-notes-${a.reference}.pdf`);
}
