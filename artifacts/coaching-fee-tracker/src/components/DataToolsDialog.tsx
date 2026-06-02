import { useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Download,
  Upload,
  FileSpreadsheet,
  TableIcon,
  CreditCard,
  RefreshCw,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Unlink,
} from "lucide-react";
import { getStudents, getPayments } from "@/lib/storage";
import { exportStudentsCSV, exportPaymentsCSV } from "@/lib/export";
import { downloadBackup, restoreBackup } from "@/lib/backup";
import {
  syncToSheets,
  checkSheetsStatus,
  getSavedSheetInfo,
  clearSavedSheetInfo,
} from "@/lib/sheets-client";
import { useToast } from "@/hooks/use-toast";

interface DataToolsDialogProps {
  open: boolean;
  onClose: () => void;
}

export function DataToolsDialog({ open, onClose }: DataToolsDialogProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoring, setRestoring] = useState(false);

  const [syncStatus, setSyncStatus] = useState<
    "idle" | "syncing" | "success" | "error"
  >("idle");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [sheetInfo, setSheetInfo] = useState(() => getSavedSheetInfo());

  function handleExportStudents() {
    const students = getStudents();
    const payments = getPayments();
    exportStudentsCSV(students, payments);
    toast({ title: "Downloaded students.csv" });
  }

  function handleExportPayments() {
    const students = getStudents();
    const payments = getPayments();
    exportPaymentsCSV(students, payments);
    toast({ title: "Downloaded payments.csv" });
  }

  function handleBackup() {
    const students = getStudents();
    const payments = getPayments();
    downloadBackup(students, payments);
    toast({ title: "Backup downloaded" });
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setRestoreFile(e.target.files?.[0] ?? null);
  }

  async function handleRestore() {
    if (!restoreFile) return;
    setRestoring(true);
    try {
      const result = await restoreBackup(restoreFile);
      toast({
        title: "Backup restored",
        description: `${result.students} students and ${result.payments} payments loaded.`,
      });
      onClose();
      window.location.reload();
    } catch (err) {
      toast({
        title: "Restore failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setRestoring(false);
    }
  }

  async function handleSync() {
    setSyncStatus("syncing");
    setSyncError(null);
    try {
      const students = getStudents();
      const payments = getPayments();
      const result = await syncToSheets(students, payments);
      const updated = getSavedSheetInfo();
      setSheetInfo(updated);
      setSyncStatus("success");
      toast({
        title: "Synced to Google Sheets",
        description: `${result.studentsUpdated} students · ${result.paymentsUpdated} payments`,
      });
    } catch (err) {
      setSyncStatus("error");
      if (err instanceof Error && err.message === "NOT_CONNECTED") {
        setSyncError(
          "Google Sheets is not connected yet. Please complete the Google OAuth setup from the Replit integrations panel.",
        );
      } else {
        setSyncError(
          err instanceof Error ? err.message : "An unknown error occurred.",
        );
      }
    }
  }

  function handleDisconnect() {
    clearSavedSheetInfo();
    setSheetInfo({ spreadsheetId: null, spreadsheetUrl: null, lastSynced: null });
    setSyncStatus("idle");
    setSyncError(null);
    toast({ title: "Disconnected from Google Sheets" });
  }

  const students = getStudents();
  const payments = getPayments();

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Data Tools</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="export">
          <TabsList className="w-full">
            <TabsTrigger value="export" className="flex-1">
              Export CSV
            </TabsTrigger>
            <TabsTrigger value="backup" className="flex-1">
              Backup &amp; Restore
            </TabsTrigger>
            <TabsTrigger value="sheets" className="flex-1">
              Google Sheets
            </TabsTrigger>
          </TabsList>

          {/* ── Export ── */}
          <TabsContent value="export" className="space-y-3 pt-2">
            <p className="text-sm text-muted-foreground">
              Download your data as CSV files — compatible with Excel and Google
              Sheets.
            </p>
            <div className="grid gap-3">
              <div className="rounded-lg border p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-blue-50 text-blue-600">
                    <TableIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Students + Balances</p>
                    <p className="text-xs text-muted-foreground">
                      {students.length} student{students.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={handleExportStudents}>
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Download
                </Button>
              </div>

              <div className="rounded-lg border p-4 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-md bg-green-50 text-green-600">
                    <CreditCard className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Payment History</p>
                    <p className="text-xs text-muted-foreground">
                      {payments.length} payment{payments.length !== 1 ? "s" : ""}
                    </p>
                  </div>
                </div>
                <Button size="sm" variant="outline" onClick={handleExportPayments}>
                  <Download className="w-3.5 h-3.5 mr-1.5" />
                  Download
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* ── Backup & Restore ── */}
          <TabsContent value="backup" className="space-y-4 pt-2">
            <div className="rounded-lg border p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Download className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm font-medium">Download Backup</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Save a complete snapshot of all students and payments as a JSON
                file.
              </p>
              <Button size="sm" onClick={handleBackup}>
                <Download className="w-3.5 h-3.5 mr-1.5" />
                Download Backup ({students.length} students, {payments.length}{" "}
                payments)
              </Button>
            </div>

            <div className="rounded-lg border p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-muted-foreground" />
                <p className="text-sm font-medium">Restore from Backup</p>
              </div>
              <p className="text-xs text-muted-foreground">
                Upload a previously downloaded backup file. This will{" "}
                <span className="font-semibold text-destructive">
                  replace all current data
                </span>
                .
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleFileChange}
                className="hidden"
              />
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload className="w-3.5 h-3.5 mr-1.5" />
                  {restoreFile ? restoreFile.name : "Choose backup file…"}
                </Button>
                {restoreFile && (
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={handleRestore}
                    disabled={restoring}
                  >
                    {restoring ? "Restoring…" : "Restore Now"}
                  </Button>
                )}
              </div>
            </div>
          </TabsContent>

          {/* ── Google Sheets ── */}
          <TabsContent value="sheets" className="space-y-4 pt-2">
            <p className="text-sm text-muted-foreground">
              Automatically sync all student and payment data to a Google
              Spreadsheet.
            </p>

            {sheetInfo.lastSynced && sheetInfo.spreadsheetUrl && (
              <div className="rounded-lg border border-green-200 bg-green-50 p-3 flex items-start gap-3">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5 shrink-0" />
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-medium text-green-800">
                    Last synced{" "}
                    {new Date(sheetInfo.lastSynced).toLocaleString("en-IN")}
                  </p>
                  <a
                    href={sheetInfo.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-green-700 underline flex items-center gap-1"
                  >
                    Open in Google Sheets{" "}
                    <ExternalLink className="w-3 h-3 inline" />
                  </a>
                </div>
              </div>
            )}

            {syncStatus === "error" && syncError && (
              <div className="rounded-lg border border-red-200 bg-red-50 p-3 flex items-start gap-3">
                <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 shrink-0" />
                <p className="text-xs text-red-700">{syncError}</p>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <Button
                onClick={handleSync}
                disabled={syncStatus === "syncing"}
                className="flex-1"
              >
                {syncStatus === "syncing" ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5 animate-spin" />
                    Syncing…
                  </>
                ) : (
                  <>
                    <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" />
                    {sheetInfo.spreadsheetId ? "Sync Now" : "Create & Sync"}
                  </>
                )}
              </Button>

              {sheetInfo.spreadsheetUrl && (
                <Button variant="outline" asChild>
                  <a
                    href={sheetInfo.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                    Open Sheet
                  </a>
                </Button>
              )}

              {sheetInfo.spreadsheetId && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDisconnect}
                  className="text-muted-foreground"
                >
                  <Unlink className="w-3.5 h-3.5 mr-1.5" />
                  Disconnect
                </Button>
              )}
            </div>

            <p className="text-xs text-muted-foreground">
              Sync overwrites the sheet with the latest data. Each sync updates
              the "Students" and "Payments" tabs.
            </p>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
