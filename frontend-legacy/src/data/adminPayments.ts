/**
 * adminPayments — static seed data for the admin payments dashboard.
 *
 * AdminPaymentTransaction is defined in src/types/domain.ts.
 * This file owns only the seed constants and AdminRevenueSummary
 * (a frontend-aggregated summary with no Java DTO counterpart yet).
 *
 * Backend endpoints (planned, ADMIN role required):
 *   GET /api/admin/payments          — Payment[]
 *   GET /api/admin/payments/summary  — RevenueSummaryDto
 *
 * All monetary fields are in currency minor units (cents).
 */
import type { AdminPaymentTransaction, PaymentGateway } from '../types/domain';

/**
 * Frontend-only revenue summary for the admin payments section.
 * No Java DTO exists yet.
 * All monetary fields are in currency minor units (cents).
 */
export interface AdminRevenueSummary {
  /** Total revenue collected this calendar month, in minor units (e.g. cents). */
  totalRevenueMonthMinor: number;
  /** Total payouts made this calendar month, in minor units. */
  totalPayoutsMonthMinor: number;
  pendingPayments: number;
  /** Primary gateway currently active on the platform. */
  primaryGateway: PaymentGateway;
}

// GET /api/admin/payments — Payment[]
export const ADMIN_PAYMENT_TRANSACTIONS: AdminPaymentTransaction[] = [
  {
    id: 1,
    bookingId: 101,
    tenantId: 42,
    tenantName: 'Alex Tenant',
    grossAmountMinor: 15000,
    netAmountMinor: 13500,
    currency: 'EUR',
    gateway: 'STRIPE',
    paymentType: 'BOOKING_FEE',
    paymentMethod: 'card',
    stripePaymentIntentId: 'pi_3OxSt2ElGjZ8x5Ri000000001',
    stripeSubscriptionId: null,
    paypalOrderId: null,
    paypalSubscriptionId: null,
    status: 'PAID',
    paidAt: '2026-03-08T10:00:00.000Z',
    refundedAt: null,
    failureReason: null,
    createdAt: '2026-03-08T09:58:00.000Z',
    updatedAt: '2026-03-08T10:00:00.000Z',
    gatewayLabel: 'Stripe',
    paymentTypeLabel: 'Booking Fee',
  },
  {
    id: 2,
    bookingId: 98,
    tenantId: 15,
    tenantName: 'Sam Renter',
    grossAmountMinor: 90000,
    netAmountMinor: 81000,
    currency: 'EUR',
    gateway: 'STRIPE',
    paymentType: 'BOOKING_FEE',
    paymentMethod: 'sepa_debit',
    stripePaymentIntentId: 'pi_3OxSt2ElGjZ8x5Ri000000002',
    stripeSubscriptionId: null,
    paypalOrderId: null,
    paypalSubscriptionId: null,
    status: 'PAID',
    paidAt: '2026-03-07T14:22:00.000Z',
    refundedAt: null,
    failureReason: null,
    createdAt: '2026-03-07T14:20:00.000Z',
    updatedAt: '2026-03-07T14:22:00.000Z',
    gatewayLabel: 'Stripe',
    paymentTypeLabel: 'Booking Fee',
  },
  {
    id: 3,
    bookingId: 77,
    tenantId: 77,
    tenantName: 'Jamie Applicant',
    grossAmountMinor: 2500,
    netAmountMinor: 2250,
    currency: 'EUR',
    gateway: 'PAYPAL',
    paymentType: 'VIEWING_FEE',
    paymentMethod: 'paypal_balance',
    stripePaymentIntentId: null,
    stripeSubscriptionId: null,
    paypalOrderId: '8NC70523U6812341R',
    paypalSubscriptionId: null,
    status: 'PAID',
    paidAt: '2026-03-06T11:05:00.000Z',
    refundedAt: null,
    failureReason: null,
    createdAt: '2026-03-06T11:03:00.000Z',
    updatedAt: '2026-03-06T11:05:00.000Z',
    gatewayLabel: 'PayPal',
    paymentTypeLabel: 'Viewing Fee',
  },
  {
    id: 4,
    bookingId: 101,
    tenantId: 42,
    tenantName: 'Alex Tenant',
    grossAmountMinor: 15000,
    netAmountMinor: 13500,
    currency: 'EUR',
    gateway: 'STRIPE',
    paymentType: 'BOOKING_FEE',
    paymentMethod: 'card',
    stripePaymentIntentId: 'pi_3OxSt2ElGjZ8x5Ri000000001',
    stripeSubscriptionId: null,
    paypalOrderId: null,
    paypalSubscriptionId: null,
    status: 'REFUNDED',
    paidAt: '2026-03-05T08:00:00.000Z',
    refundedAt: '2026-03-07T09:00:00.000Z',
    failureReason: null,
    createdAt: '2026-03-05T07:58:00.000Z',
    updatedAt: '2026-03-07T09:00:00.000Z',
    gatewayLabel: 'Stripe',
    paymentTypeLabel: 'Booking Fee',
  },
  {
    id: 5,
    bookingId: 115,
    tenantId: 31,
    tenantName: 'Chris User',
    grossAmountMinor: 15000,
    netAmountMinor: 13500,
    currency: 'EUR',
    gateway: 'STRIPE',
    paymentType: 'BOOKING_FEE',
    paymentMethod: 'card',
    stripePaymentIntentId: 'pi_3OxSt2ElGjZ8x5Ri000000005',
    stripeSubscriptionId: null,
    paypalOrderId: null,
    paypalSubscriptionId: null,
    status: 'INITIATED',
    paidAt: null,
    refundedAt: null,
    failureReason: null,
    createdAt: '2026-03-04T16:00:00.000Z',
    updatedAt: '2026-03-04T16:00:00.000Z',
    gatewayLabel: 'Stripe',
    paymentTypeLabel: 'Booking Fee',
  },
];

export const ADMIN_REVENUE_SUMMARY: AdminRevenueSummary = {
  totalRevenueMonthMinor: 1245000,
  totalPayoutsMonthMinor: 820000,
  pendingPayments: 3,
  primaryGateway: 'STRIPE',
};
