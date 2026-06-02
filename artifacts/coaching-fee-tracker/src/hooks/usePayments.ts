import { useState, useEffect, useCallback } from "react";
import { Payment, getPayments, savePayments } from "@/lib/storage";

export function usePayments() {
  const [payments, setPayments] = useState<Payment[]>([]);

  const fetchPayments = useCallback(() => {
    setPayments(getPayments());
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const addPayment = (payment: Omit<Payment, "id" | "createdAt">) => {
    const newPayment: Payment = {
      ...payment,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...getPayments(), newPayment];
    setPayments(updated);
    savePayments(updated);
    return newPayment;
  };

  const getStudentPayments = useCallback((studentId: string) => {
    return getPayments().filter(p => p.studentId === studentId);
  }, []);

  return {
    payments,
    addPayment,
    getStudentPayments,
    fetchPayments,
  };
}
