// GET /api/admin/payments        — Payment[]
// GET /api/admin/payments/summary — RevenueSummaryDto
import {
  ADMIN_PAYMENT_TRANSACTIONS,
  ADMIN_REVENUE_SUMMARY,
  type AdminRevenueSummary,
} from '../data/adminPayments';
import type { AdminPaymentTransaction } from '../types/domain';

export function usePaymentsAdmin(): {
  transactions: AdminPaymentTransaction[];
  summary: AdminRevenueSummary;
} {
  return { transactions: ADMIN_PAYMENT_TRANSACTIONS, summary: ADMIN_REVENUE_SUMMARY };
}
