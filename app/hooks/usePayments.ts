import { useMutation, useQuery } from "react-query";
import { api } from "../lib/api";
import { Payment } from "../types";

export const useCreatePayment = () => {
  return useMutation(
    (data: {
      bookingId: string;
      amount: number;
      method: "CARD" | "STRIPE" | "MOCK";
      token?: string;
    }) => api.createPayment(data)
  );
};

export const useConfirmPayment = () => {
  return useMutation((paymentId: string) => api.confirmPayment(paymentId));
};

export const usePayment = (id: string) => {
  return useQuery(["payment", id], () => api.getPaymentById(id), {
    enabled: !!id,
  });
};
