import { useState, useCallback } from "react";
import { Payment, getPayments, savePayments } from "@/lib/storage";

export function usePayments() {
  const [payments, setPayments] = useState<Payment[]>(() => getPayments());

  const addPayment = (payment: Omit<Payment, "id" | "createdAt">) => {
    const current = getPayments();
    const newPayment: Payment = {
      ...payment,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...current, newPayment];
    setPayments(updated);
    savePayments(updated);
    return newPayment;
  };

  const getStudentPayments = useCallback((studentId: string) => {
    return getPayments().filter((p) => p.studentId === studentId);
  }, []);

  return {
    payments,
    addPayment,
    getStudentPayments,
  };
}
