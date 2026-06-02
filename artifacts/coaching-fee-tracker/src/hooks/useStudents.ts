import { useState, useEffect } from "react";
import { Student, getStudents, saveStudents, getPayments, savePayments } from "@/lib/storage";

export function useStudents() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setStudents(getStudents());
    setLoading(false);
  }, []);

  const addStudent = (student: Omit<Student, "id" | "createdAt">) => {
    const newStudent: Student = {
      ...student,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...students, newStudent];
    setStudents(updated);
    saveStudents(updated);
    return newStudent;
  };

  const updateStudent = (id: string, updates: Partial<Omit<Student, "id" | "createdAt">>) => {
    const updated = students.map((s) => (s.id === id ? { ...s, ...updates } : s));
    setStudents(updated);
    saveStudents(updated);
  };

  const deleteStudent = (id: string) => {
    const updated = students.filter((s) => s.id !== id);
    setStudents(updated);
    saveStudents(updated);

    const payments = getPayments().filter((p) => p.studentId !== id);
    savePayments(payments);
  };

  return {
    students,
    loading,
    addStudent,
    updateStudent,
    deleteStudent,
  };
}
