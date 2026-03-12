-- ============================================================================
-- V010 – Create canonical payments table
-- ============================================================================
-- Connects approved BookingApplications to money flows:
-- Kaution (DEPOSIT), first month's rent, ongoing monthly rent, and
-- additional costs (Nebenkosten-Nachzahlung, etc.).
-- Status workflow: PENDING → PROCESSING → COMPLETED / FAILED → REFUNDED
-- ============================================================================

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'payments')
BEGIN
    DROP TABLE payments;
    PRINT 'Dropped old (Hibernate-generated) payments table';
END
GO

-- ── 1. Create canonical payments table ───────────────────────────────────────

CREATE TABLE payments (
    id                          BIGINT          IDENTITY(1,1)   NOT NULL,
    booking_id                  BIGINT                          NOT NULL,
    payer_id                    BIGINT                          NOT NULL,
    gross_amount                DECIMAL(19,2)                   NOT NULL,
    net_amount                  DECIMAL(19,2)                   NULL,
    currency                    NVARCHAR(3)                     NOT NULL,
    payment_type                NVARCHAR(30)                    NOT NULL,
    payment_method              NVARCHAR(20)                    NOT NULL,
    stripe_payment_intent_id    NVARCHAR(255)                   NULL,
    paypal_order_id             NVARCHAR(255)                   NULL,
    transaction_id              NVARCHAR(255)                   NULL,
    status                      NVARCHAR(20)                    NOT NULL,
    paid_at                     DATETIME2                       NULL,
    refunded_at                 DATETIME2                       NULL,
    failure_reason              NVARCHAR(500)                   NULL,
    created_at                  DATETIME2                       NOT NULL,
    updated_at                  DATETIME2                       NOT NULL,

    CONSTRAINT PK_Payment           PRIMARY KEY (id),
    CONSTRAINT FK_Payment_Booking   FOREIGN KEY (booking_id) REFERENCES booking_applications(id),
    CONSTRAINT FK_Payment_Payer     FOREIGN KEY (payer_id)   REFERENCES [users](id)
);
GO

PRINT 'Created canonical payments table';
GO

-- ── 2. Indexes ───────────────────────────────────────────────────────────────

CREATE INDEX idx_pay_booking    ON payments (booking_id);
CREATE INDEX idx_pay_payer      ON payments (payer_id);
CREATE INDEX idx_pay_status     ON payments (status);
CREATE INDEX idx_pay_type       ON payments (payment_type);
CREATE INDEX idx_pay_created_at ON payments (created_at);
GO

PRINT 'Created indexes on payments';
GO

PRINT '✓ V010 – payments table created with canonical types';
GO
