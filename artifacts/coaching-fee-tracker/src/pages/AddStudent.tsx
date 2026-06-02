import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useLocation } from "wouter";
import { useStudents } from "@/hooks/useStudents";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";

const schema = z.object({
  studentName: z.string().min(2, "Name is required"),
  parentName: z.string().min(2, "Parent name is required"),
  mobileNumber: z.string().min(10, "Valid mobile number is required"),
  batchName: z.string().min(2, "Batch name is required"),
  totalCourseFee: z.coerce.number().min(1, "Fee must be greater than 0"),
});

export default function AddStudent() {
  const { addStudent } = useStudents();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      studentName: "",
      parentName: "",
      mobileNumber: "",
      batchName: "",
      totalCourseFee: "" as unknown as number,
    },
  });

  const onSubmit = (data: z.infer<typeof schema>) => {
    const student = addStudent(data);
    toast({ title: "Student Added", description: `${data.studentName} has been added successfully.` });
    setLocation(`/students/${student.id}`);
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-6 space-y-6">
      <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-foreground transition-colors" data-testid="link-back">
        <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Add New Student</CardTitle>
          <CardDescription>Enter student details and course fee to create a new record.</CardDescription>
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
                <Button type="submit" data-testid="btn-save-student">Save Student</Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
