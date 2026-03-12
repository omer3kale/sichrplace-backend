-- ============================================================
-- V015: Cross-Domain CHECK Constraints
-- Adds value-range constraints that the ORM cannot enforce.
-- Idempotent: every ADD is guarded by an IF NOT EXISTS check.
-- ============================================================

-- ── Booking Applications ────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_BookingApplication_Status')
    ALTER TABLE booking_applications
        ADD CONSTRAINT CK_BookingApplication_Status
        CHECK (status IN ('SUBMITTED','UNDER_REVIEW','APPROVED','REJECTED','WITHDRAWN'));
GO

-- ── Payments ────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Payment_Type')
    ALTER TABLE payments
        ADD CONSTRAINT CK_Payment_Type
        CHECK (payment_type IN ('DEPOSIT','FIRST_MONTH_RENT','MONTHLY_RENT','ADDITIONAL_COSTS'));
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Payment_Method')
    ALTER TABLE payments
        ADD CONSTRAINT CK_Payment_Method
        CHECK (payment_method IN ('STRIPE','PAYPAL'));
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Payment_Status')
    ALTER TABLE payments
        ADD CONSTRAINT CK_Payment_Status
        CHECK (status IN ('PENDING','PROCESSING','COMPLETED','FAILED','REFUNDED'));
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Payment_GrossAmount')
    ALTER TABLE payments
        ADD CONSTRAINT CK_Payment_GrossAmount
        CHECK (gross_amount > 0);
GO

-- ── Reviews ─────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Review_Rating')
    ALTER TABLE reviews
        ADD CONSTRAINT CK_Review_Rating
        CHECK (rating BETWEEN 1 AND 5);
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Review_Cleanliness')
    ALTER TABLE reviews
        ADD CONSTRAINT CK_Review_Cleanliness
        CHECK (cleanliness IS NULL OR cleanliness BETWEEN 1 AND 5);
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Review_Accuracy')
    ALTER TABLE reviews
        ADD CONSTRAINT CK_Review_Accuracy
        CHECK (accuracy IS NULL OR accuracy BETWEEN 1 AND 5);
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Review_Communication')
    ALTER TABLE reviews
        ADD CONSTRAINT CK_Review_Communication
        CHECK (communication IS NULL OR communication BETWEEN 1 AND 5);
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Review_Location')
    ALTER TABLE reviews
        ADD CONSTRAINT CK_Review_Location
        CHECK (location IS NULL OR location BETWEEN 1 AND 5);
GO

IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Review_ValueForMoney')
    ALTER TABLE reviews
        ADD CONSTRAINT CK_Review_ValueForMoney
        CHECK (value_for_money IS NULL OR value_for_money BETWEEN 1 AND 5);
GO

-- ── Viewing Requests ────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_ViewingRequest_Status')
    ALTER TABLE viewing_requests
        ADD CONSTRAINT CK_ViewingRequest_Status
        CHECK (status IN ('PENDING','CONFIRMED','DECLINED','COMPLETED','CANCELLED'));
GO

-- ── Notifications ───────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.check_constraints WHERE name = 'CK_Notification_Type')
    ALTER TABLE notifications
        ADD CONSTRAINT CK_Notification_Type
        CHECK (notification_type IN (
            'VIEWING_REQUEST_RECEIVED','VIEWING_REQUEST_CONFIRMED','VIEWING_REQUEST_DECLINED',
            'BOOKING_APPLICATION_RECEIVED','BOOKING_APPLICATION_APPROVED','BOOKING_APPLICATION_REJECTED',
            'PAYMENT_RECEIVED','PAYMENT_CONFIRMED',
            'MESSAGE_RECEIVED','REVIEW_MODERATED','SYSTEM_ANNOUNCEMENT'
        ));
GO

-- ── Conversations: composite index (covers the UQ but also speeds lookups) ──
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'IX_Conversation_Tenant_Landlord_Apartment'
               AND object_id = OBJECT_ID('conversations'))
    CREATE NONCLUSTERED INDEX IX_Conversation_Tenant_Landlord_Apartment
        ON conversations (tenant_id, landlord_id, apartment_id);
GO
