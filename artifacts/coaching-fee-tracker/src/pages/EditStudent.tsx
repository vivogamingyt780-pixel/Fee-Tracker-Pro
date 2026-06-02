import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation, useParams } from "wouter";
import { useStudents } from "@/hooks/useStudents";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useEffect } from "react";

const schema = z.object({
  studentName: z.string().min(2, "Name is required"),
  parentName: z.string().min(2, "Parent name is required"),
  mobileNumber: z.string().min(10, "Valid mobile number is required"),
  batchName: z.string().min(2, "Batch name is required"),
  totalCourseFee: z.coerce.number().min(1, "Fee must be greater than 0"),
});

export default function EditStudent() {
  const params = useParams();
  const id = params.id;
  const { students, loading, updateStudent } = useStudents();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const student = students.find((s) => s.id === id);

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      studentName: "",
      parentName: "",
      mobileNumber: "",
      batchName: "",
      totalCourseFee: 0,
    },
  });

  useEffect(() => {
    if (student) {
      form.reset({
        studentName: student.studentName,
        parentName: student.parentName,
        mobileNumber: student.mobileNumber,
        batchName: student.batchName,
        totalCourseFee: student.totalCourseFee,
      });
    }
    // form is intentionally excluded — its reference changes every render
    // and including it would cause an infinite reset loop
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [student]);

  const onSubmit = (data: z.infer<typeof schema>) => {
    if (id) {
      updateStudent(id, data);
      toast({ title: "Student Updated", description: "Student details have been saved." });
      setLocation(`/students/${id}`);
    }
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-6 text-center text-muted-foreground">
        Loading...
      </div>
    );
  }

  if (!student) {
    return (
      <div className="max-w-2xl mx-auto py-12 px-6 text-center">
        <h2 className="text-2xl font-bold mb-4">Student not found</h2>
        <Link href="/">
          <Button variant="outline">Return to Dashboard</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto py-8 px-6 space-y-6">
      <Link href={`/students/${id}`} className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-back">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Student
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Edit Student</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="studentName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Student Name</FormLabel>
                    <FormControl><Input {...field} data-testid="input-student-name" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="parentName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Parent/Guardian Name</FormLabel>
                    <FormControl><Input {...field} data-testid="input-parent-name" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="mobileNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Mobile Number</FormLabel>
                    <FormControl><Input {...field} data-testid="input-mobile" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="batchName" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Batch / Class</FormLabel>
                    <FormControl><Input {...field} data-testid="input-batch" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="totalCourseFee" render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Total Course Fee (₹)</FormLabel>
                    <FormControl><Input type="number" {...field} data-testid="input-fee" /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
              <div className="flex justify-end pt-4">
                <Button type="submit" data-testid="btn-update-student">Save Changes</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
