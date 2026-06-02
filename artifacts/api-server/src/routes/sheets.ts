import { Router } from "express";
import { getUncachableGoogleSheetsClient } from "../lib/google-sheets";

const router = Router();

type Student = {
  id: string;
  studentName: string;
  parentName: string;
  mobileNumber: string;
  batchName: string;
  totalCourseFee: number;
  createdAt: string;
};

type Payment = {
  id: string;
  studentId: string;
  amount: number;
  date: string;
  notes?: string;
  createdAt: string;
};

router.get("/status", async (req, res) => {
  try {
    await getUncachableGoogleSheetsClient();
    res.json({ connected: true });
  } catch {
    res.json({ connected: false });
  }
});

router.post("/sync", async (req, res) => {
  const { students, payments, spreadsheetId } = req.body as {
    students: Student[];
    payments: Payment[];
    spreadsheetId?: string;
  };

  if (!Array.isArray(students) || !Array.isArray(payments)) {
    res.status(400).json({ error: "students and payments must be arrays" });
    return;
  }

  try {
    const sheets = await getUncachableGoogleSheetsClient();
    let sheetId = spreadsheetId;

    if (!sheetId) {
      const created = await sheets.spreadsheets.create({
        requestBody: {
          properties: { title: "Coaching Fee Tracker" },
          sheets: [
            { properties: { sheetId: 0, title: "Students", index: 0 } },
            { properties: { sheetId: 1, title: "Payments", index: 1 } },
          ],
        },
      });
      sheetId = created.data.spreadsheetId!;
    } else {
      await sheets.spreadsheets.values.clear({
        spreadsheetId: sheetId,
        range: "Students",
      });
      await sheets.spreadsheets.values.clear({
        spreadsheetId: sheetId,
        range: "Payments",
      });
    }

    const studentMap = new Map(students.map((s) => [s.id, s]));

    const studentRows: (string | number)[][] = [
      [
        "Student Name",
        "Parent / Guardian",
        "Mobile",
        "Batch / Class",
        "Total Fee (₹)",
        "Paid (₹)",
        "Balance (₹)",
        "Enrolled On",
      ],
      ...students.map((s) => {
        const paid = payments
          .filter((p) => p.studentId === s.id)
          .reduce((sum, p) => sum + p.amount, 0);
        return [
          s.studentName,
          s.parentName,
          s.mobileNumber,
          s.batchName,
          s.totalCourseFee,
          paid,
          s.totalCourseFee - paid,
          new Date(s.createdAt).toLocaleDateString("en-IN"),
        ];
      }),
    ];

    const paymentRows: (string | number)[][] = [
      ["Date", "Student Name", "Parent / Guardian", "Batch / Class", "Amount (₹)", "Notes"],
      ...[...payments]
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
          ];
        }),
    ];

    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: "Students!A1",
      valueInputOption: "RAW",
      requestBody: { values: studentRows },
    });

    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: "Payments!A1",
      valueInputOption: "RAW",
      requestBody: { values: paymentRows },
    });

    res.json({
      spreadsheetId: sheetId,
      spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
      studentsUpdated: students.length,
      paymentsUpdated: payments.length,
    });
  } catch (err: unknown) {
    const e = err as { code?: string; message?: string };
    if (e.code === "NOT_CONNECTED" || e.message?.includes("NOT_CONNECTED")) {
      res.status(503).json({
        error: "Google Sheets not connected",
        code: "NOT_CONNECTED",
      });
      return;
    }
    req.log.error({ err }, "sheets sync error");
    res.status(500).json({ error: e.message ?? "Internal server error" });
  }
});

export default router;
