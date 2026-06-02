import { useStudents } from "@/hooks/useStudents";
import { usePayments } from "@/hooks/usePayments";
import { StatCard } from "@/components/StatCard";
import { StudentTable } from "@/components/StudentTable";
import { formatCurrency } from "@/lib/utils";
import { Users, Banknote, Receipt } from "lucide-react";
import { useMemo } from "react";

export default function Dashboard() {
  const { students } = useStudents();
  const { payments } = usePayments();

  const stats = useMemo(() => {
    let totalFees = 0;
    let totalPaid = 0;
    
    students.forEach(s => {
      totalFees += s.totalCourseFee;
    });
    
    payments.forEach(p => {
      totalPaid += p.amount;
    });
    
    return {
      totalStudents: students.length,
      totalCollected: totalPaid,
      totalPending: Math.max(0, totalFees - totalPaid)
    };
  }, [students, payments]);

  const getPaidAmount = (studentId: string) => {
    return payments
      .filter(p => p.studentId === studentId)
      .reduce((sum, p) => sum + p.amount, 0);
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-6 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Students" 
          value={stats.totalStudents} 
          icon={<Users className="w-4 h-4" />} 
          testId="stat-total-students"
        />
        <StatCard 
          title="Total Fees Collected" 
          value={formatCurrency(stats.totalCollected)} 
          icon={<Banknote className="w-4 h-4" />} 
          testId="stat-fees-collected"
        />
        <StatCard 
          title="Total Pending Fees" 
          value={formatCurrency(stats.totalPending)} 
          icon={<Receipt className="w-4 h-4 text-amber-600" />} 
          testId="stat-fees-pending"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold tracking-tight">Student Roster</h2>
        </div>
        <StudentTable students={students} getPaidAmount={getPaidAmount} />
      </div>
    </div>
  );
}
