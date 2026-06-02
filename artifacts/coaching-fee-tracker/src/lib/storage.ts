export type Student = {
  id: string;
  studentName: string;
  parentName: string;
  mobileNumber: string;
  batchName: string;
  totalCourseFee: number;
  createdAt: string;
};

export type Payment = {
  id: string;
  studentId: string;
  amount: number;
  date: string;
  notes?: string;
  createdAt: string;
};

export const getStudents = (): Student[] => {
  try {
    const data = localStorage.getItem("students");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveStudents = (students: Student[]) => {
  localStorage.setItem("students", JSON.stringify(students));
};

export const getPayments = (): Payment[] => {
  try {
    const data = localStorage.getItem("payments");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const savePayments = (payments: Payment[]) => {
  localStorage.setItem("payments", JSON.stringify(payments));
};
