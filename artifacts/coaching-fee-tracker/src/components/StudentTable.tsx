import { useState } from "react";
import { Student } from "@/lib/storage";
import { formatCurrency } from "@/lib/utils";
import { Link } from "wouter";
import { Search, Eye } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

interface StudentTableProps {
  students: Student[];
  getPaidAmount: (studentId: string) => number;
}

export function StudentTable({ students, getPaidAmount }: StudentTableProps) {
  const [search, setSearch] = useState("");

  const filtered = students.filter(s => 
    s.studentName.toLowerCase().includes(search.toLowerCase()) || 
    s.batchName.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input 
          placeholder="Search by name or batch..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
          data-testid="input-search-students"
        />
      </div>

      <div className="border rounded-md bg-card shadow-sm overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-muted/50">
              <TableHead>Student</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead className="text-right">Total Fee</TableHead>
              <TableHead className="text-right">Paid</TableHead>
              <TableHead className="text-right">Balance</TableHead>
              <TableHead className="text-center w-24">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No students found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((s) => {
                const paid = getPaidAmount(s.id);
                const balance = s.totalCourseFee - paid;
                
                let balanceColor = "text-red-600 font-medium";
                if (balance <= 0) balanceColor = "text-green-600 font-medium";
                else if (paid > 0) balanceColor = "text-amber-600 font-medium";

                return (
                  <TableRow key={s.id} data-testid={`row-student-${s.id}`}>
                    <TableCell className="font-medium">{s.studentName}</TableCell>
                    <TableCell>{s.batchName}</TableCell>
                    <TableCell className="text-right">{formatCurrency(s.totalCourseFee)}</TableCell>
                    <TableCell className="text-right">{formatCurrency(paid)}</TableCell>
                    <TableCell className={`text-right ${balanceColor}`}>
                      {formatCurrency(balance)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Link 
                        href={`/students/${s.id}`} 
                        className="inline-flex items-center justify-center p-2 rounded-md hover:bg-muted text-primary transition-colors"
                        title="View Details"
                        data-testid={`link-view-${s.id}`}
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
