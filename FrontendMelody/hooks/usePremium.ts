import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { paymentsAPI } from "../lib/api";

export interface PremiumStatusResponse {
  is_premium: boolean;
  days_remaining?: number;
  premium_until?: string;
}

export interface PaymentResponse {
  amount: string;
  card_last4: string;
  transaction_id: string;
  days_remaining: number;
}

export function usePremiumStatus() {
  return useQuery<PremiumStatusResponse>({
    queryKey: ["premium", "status"],
    queryFn: async () => {
      const res = await paymentsAPI.getStatus();
      return res.data;
    },
    retry: 1, // Don't retry much if it fails
  });
}

export function useProcessPayment() {
  const queryClient = useQueryClient();
  return useMutation<PaymentResponse, any, { card_last4: string; card_name: string }>({
    mutationFn: async (data: { card_last4: string; card_name: string }) => {
      const res = await paymentsAPI.processPayment(data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["premium", "status"] });
    },
  });
}
