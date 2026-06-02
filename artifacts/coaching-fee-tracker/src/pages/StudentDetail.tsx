import { useState } from "react";
import { useParams, Link, useLocation } from "wouter";
import { useStudents } from "@/hooks/useStudents";
import { usePayments } from "@/hooks/usePayments";
import { formatCurrency, formatDate } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Edit, Trash2, Plus, Phone, User, Book } from "lucide-react";
import { PaymentDialog } from "@/components/PaymentDialog";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function StudentDetail() {
  const params = useParams();
  const id = params.id as string;
  const [, setLocation] = useLocation();
  const { students, loading, deleteStudent } = useStudents();
  const { addPayment, getStudentPayments } = usePayments();
  const { toast } = useToast();
  
  const [isPaymentOpen, setIsPaymentOpen] = useState(false);

  const student = students.find((s) => s.id === id);
  const payments = getStudentPayments(id);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-6 text-center text-muted-foreground">
        Loading student...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="max-w-4xl mx-auto py-12 px-6 text-center">
        <h2 className="text-2xl font-bold mb-4">Student not found</h2>
        <Link href="/">
          <Button variant="outline">Return to Dashboard</Button>
        </Link>
      </div>
    );
  }

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const balance = Math.max(0, student.totalCourseFee - totalPaid);
  const progress = student.totalCourseFee > 0
    ? Math.min(100, (totalPaid / student.totalCourseFee) * 100)
    : 0;

  let balanceColor = "text-red-600";
  if (balance <= 0) balanceColor = "text-green-600";
  else if (totalPaid > 0) balanceColor = "text-amber-600";

  const handleDelete = () => {
    deleteStudent(student.id);
    toast({ title: "Student Deleted", description: "Record and payments removed." });
    setLocation("/");
  };

  const handlePayment = (data: { amount: number; date: string; notes?: string }) => {
    addPayment({
      studentId: student.id,
      amount: data.amount,
      date: data.date,
      notes: data.notes
    });
    toast({ title: "Payment Recorded", description: `Added ${formatCurrency(data.amount)} to account.` });
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-6 space-y-6">
      <div className="flex items-center justify-between">
        <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-back">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </Link>
        <div className="flex gap-2">
          <Link href={`/students/${student.id}/edit`}>
            <Button variant="outline" size="sm" className="h-9" data-testid="btn-edit-student">
              <Edit className="w-4 h-4 mr-2" /> Edit
            </Button>
          </Link>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm" className="h-9" data-testid="btn-delete-student">
                <Trash2 className="w-4 h-4 mr-2" /> Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will permanently delete {student.studentName}'s record and all associated payment history.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Delete Student
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader className="pb-4">
            <CardTitle className="text-2xl">{student.studentName}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-y-4 gap-x-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <User className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Parent/Guardian</p>
                  <p className="font-medium">{student.parentName}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <Phone className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Mobile</p>
                  <p className="font-medium">{student.mobileNumber}</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                  <Book className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Batch / Class</p>
                  <p className="font-medium">{student.batchName}</p>
                </div>
              </div>
              <div className="col-span-2 pt-4 mt-2 border-t">
                <p className="text-xs text-muted-foreground mb-1">Enrolled On</p>
                <p className="text-sm">{formatDate(student.createdAt)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-primary/5 border-primary/20">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Fee Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Course Fee</span>
              <span className="font-medium">{formatCurrency(student.totalCourseFee)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Total Paid</span>
              <span className="font-medium">{formatCurrency(totalPaid)}</span>
            </div>
            <div className="pt-2 border-t flex justify-between items-center">
              <span className="font-medium">Balance</span>
              <span className={`text-xl font-bold ${balanceColor}`} data-testid="text-balance">
                {formatCurrency(balance)}
              </span>
            </div>
            
            <div className="pt-2">
              <div className="flex justify-between text-xs mb-1">
                <span>Progress</span>
                <span>{progress.toFixed(0)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>

            <Button 
              className="w-full mt-4" 
              onClick={() => setIsPaymentOpen(true)}
              disabled={balance <= 0}
              data-testid="btn-record-payment"
            >
              <Plus className="w-4 h-4 mr-2" /> Record Payment
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Payment History</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground bg-muted/30 rounded-lg border border-dashed">
              <p>No payments recorded yet.</p>
            </div>
          ) : (
            <div className="border rounded-md">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead>Date</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map(p => (
                    <TableRow key={p.id}>
                      <TableCell className="font-medium">{formatDate(p.date)}</TableCell>
                      <TableCell>{formatCurrency(p.amount)}</TableCell>
                      <TableCell className="text-muted-foreground">{p.notes || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      <PaymentDialog 
        open={isPaymentOpen} 
        onOpenChange={setIsPaymentOpen}
        onSubmit={handlePayment}
        maxAmount={balance}
      />
    </div>
  );
}
