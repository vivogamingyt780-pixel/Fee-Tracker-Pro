import { Student, Payment, saveStudents, savePayments } from "./storage";

export type BackupData = {
  version: 1;
  exportedAt: string;
  students: Student[];
  payments: Payment[];
};

export function downloadBackup(students: Student[], payments: Payment[]) {
  const data: BackupData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    students,
    payments,
  };
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const date = new Date().toISOString().split("T")[0];
  a.download = `coaching-backup-${date}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function restoreBackup(
  file: File,
): Promise<{ students: number; payments: number }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const raw = JSON.parse(e.target?.result as string);
        if (!Array.isArray(raw.students) || !Array.isArray(raw.payments)) {
          throw new Error(
            "Invalid backup file — expected { students: [], payments: [] }",
          );
        }
        const data = raw as BackupData;
        saveStudents(data.students);
        savePayments(data.payments);
        resolve({ students: data.students.length, payments: data.payments.length });
      } catch (err) {
        reject(err instanceof Error ? err : new Error(String(err)));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsText(file);
  });
}
