import { Student, Payment } from "./storage";

function escapeCsv(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return "";
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const bom = "\uFEFF";
  const blob = new Blob([bom + content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportStudentsCSV(students: Student[], payments: Payment[]) {
  const headers = [
    "Student Name",
    "Parent/Guardian",
    "Mobile",
    "Batch / Class",
    "Total Fee (₹)",
    "Paid (₹)",
    "Balance (₹)",
    "Enrolled On",
  ];

  const rows = students.map((s) => {
    const paid = payments
      .filter((p) => p.studentId === s.id)
      .reduce((sum, p) => sum + p.amount, 0);
    const balance = s.totalCourseFee - paid;
    return [
      s.studentName,
      s.parentName,
      s.mobileNumber,
      s.batchName,
      s.totalCourseFee,
      paid,
      balance,
      new Date(s.createdAt).toLocaleDateString("en-IN"),
    ]
      .map(escapeCsv)
      .join(",");
  });

  const csv = [headers.join(","), ...rows].join("\r\n");
  const date = new Date().toISOString().split("T")[0];
  downloadFile(csv, `students-${date}.csv`, "text/csv;charset=utf-8");
}

export function exportPaymentsCSV(students: Student[], payments: Payment[]) {
  const headers = [
    "Date",
    "Student Name",
    "Parent/Guardian",
    "Batch / Class",
    "Amount (₹)",
    "Notes",
  ];

  const studentMap = new Map(students.map((s) => [s.id, s]));

  const rows = [...payments]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .map((p) => {
      const s = studentMap.get(p.studentId);
      return [
        new Date(p.date).toLocaleDateString("en-IN"),
        s?.studentName ?? "Unknown",
        s?.parentName ?? "",
        s?.batchName ?? "",
        p.amount,
        p.notes ?? "",
      ]
        .map(escapeCsv)
        .join(",");
    });

  const csv = [headers.join(","), ...rows].join("\r\n");
  const date = new Date().toISOString().split("T")[0];
  downloadFile(csv, `payments-${date}.csv`, "text/csv;charset=utf-8");
}
