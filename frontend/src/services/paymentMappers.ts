/**
 * paymentMappers — translates raw PaymentDto responses from the Java backend
 * into frontend Payment and AdminPaymentTransaction domain types.
 *
 * This is the single authoritative location for Java→TS payment field mapping.
 * Monetary amounts arrive in minor units (cents) and are kept in minor units
 * throughout the frontend; divide by 100 only at the display layer.
 *
 * When the real backend is connected, import these functions in
 * paymentsService.ts and call them on the raw fetch() responses.
 */

import type { AdminPaymentTransaction, Payment, PaymentGateway, PaymentStatus, PaymentType } from '../types';

// ---------------------------------------------------------------------------
// Raw DTO shape — mirrors PaymentDto.java exactly (field names and types).
// Not exported; used only as input type for the mapping functions below.
// ---------------------------------------------------------------------------

/**
 * Raw shape of GET /api/admin/payments[] and related endpoint responses.
 * Mirrors com.sichrplace.backend.dto.PaymentDto.
 * Amounts are in minor units (cents); IDs are JSON numbers (Java Long).
 */
interface PaymentDto {
  id: number;
  bookingId: number;
  tenantId: number;
  tenantName: string;
  grossAmountMinor: number;
  netAmountMinor: number;
  currency: string;
  gateway: PaymentGateway;
  paymentType: PaymentType;
  paymentMethod: string;
  stripePaymentIntentId?: string | null;
  stripeSubscriptionId?: string | null;
  paypalOrderId?: string | null;
  paypalSubscriptionId?: string | null;
  status: PaymentStatus;
  paidAt?: string | null;
  refundedAt?: string | null;
  failureReason?: string | null;
  createdAt: string;
  updatedAt: string;
}

// ---------------------------------------------------------------------------
// Derived display values
// ---------------------------------------------------------------------------

const GATEWAY_LABEL: Record<PaymentGateway, string> = {
  STRIPE: 'Stripe',
  PAYPAL: 'PayPal',
};

const PAYMENT_TYPE_LABEL: Record<PaymentType, string> = {
  VIEWING_FEE: 'Viewing Fee',
  BOOKING_FEE: 'Booking Fee',
  SUBSCRIPTION: 'Subscription',
};

// ---------------------------------------------------------------------------
// Mapping functions
// ---------------------------------------------------------------------------

/**
 * Map a raw PaymentDto to the canonical Payment domain interface.
 * No display enrichment; use mapPaymentDtoToAdminPayment for admin views.
 */
export function mapPaymentDtoToPayment(dto: PaymentDto): Payment {
  return {
    id: dto.id,
    bookingId: dto.bookingId,
    tenantId: dto.tenantId,
    tenantName: dto.tenantName,
    grossAmountMinor: dto.grossAmountMinor,
    netAmountMinor: dto.netAmountMinor,
    currency: dto.currency,
    gateway: dto.gateway,
    paymentType: dto.paymentType,
    paymentMethod: dto.paymentMethod,
    stripePaymentIntentId: dto.stripePaymentIntentId ?? null,
    stripeSubscriptionId: dto.stripeSubscriptionId ?? null,
    paypalOrderId: dto.paypalOrderId ?? null,
    paypalSubscriptionId: dto.paypalSubscriptionId ?? null,
    status: dto.status,
    paidAt: dto.paidAt ?? null,
    refundedAt: dto.refundedAt ?? null,
    failureReason: dto.failureReason ?? null,
    createdAt: dto.createdAt,
    updatedAt: dto.updatedAt,
  };
}

/**
 * Map a raw PaymentDto to AdminPaymentTransaction, which extends Payment
 * with computed display labels for the admin UI.
 *
 * gatewayLabel and paymentTypeLabel are frontend-only; never send them
 * back to the server.
 */
export function mapPaymentDtoToAdminPayment(dto: PaymentDto): AdminPaymentTransaction {
  return {
    ...mapPaymentDtoToPayment(dto),
    gatewayLabel: GATEWAY_LABEL[dto.gateway],
    paymentTypeLabel: PAYMENT_TYPE_LABEL[dto.paymentType],
  };
}
