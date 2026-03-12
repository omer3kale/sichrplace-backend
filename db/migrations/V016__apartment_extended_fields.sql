-- =============================================================================
-- V016__apartment_extended_fields.sql
-- SichrPlace — Extend apartments table with FTL-1 domain fields
--
-- Purpose:   Adds the new columns required by the listing/search feature:
--            property_type, bed configuration, stay rules, administrative
--            flags, structured amenity booleans, and area_description.
--
-- Safe defaults are chosen so that existing rows remain valid:
--   - property_type defaults to 'APARTMENT'
--   - numeric fields default to 0 (or sensible minimum)
--   - booleans default to false (no amenity claimed unless explicitly set)
--
-- Idempotent: each ALTER TABLE is wrapped in an IF NOT EXISTS guard so
--             re-running this migration in different environments is safe.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Categorisation
-- ---------------------------------------------------------------------------

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'property_type'
)
BEGIN
    ALTER TABLE apartments
        ADD property_type NVARCHAR(20) NOT NULL DEFAULT 'APARTMENT';
    PRINT 'Added column: property_type';
END
GO

-- ---------------------------------------------------------------------------
-- 2. Capacity
-- ---------------------------------------------------------------------------

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'single_beds'
)
BEGIN
    ALTER TABLE apartments ADD single_beds INT NOT NULL DEFAULT 0;
    PRINT 'Added column: single_beds';
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'double_beds'
)
BEGIN
    ALTER TABLE apartments ADD double_beds INT NOT NULL DEFAULT 0;
    PRINT 'Added column: double_beds';
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'max_persons'
)
BEGIN
    ALTER TABLE apartments ADD max_persons INT NOT NULL DEFAULT 1;
    PRINT 'Added column: max_persons';
END
GO

-- ---------------------------------------------------------------------------
-- 3. Stay rules
-- ---------------------------------------------------------------------------

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'min_stay_days'
)
BEGIN
    ALTER TABLE apartments ADD min_stay_days INT NOT NULL DEFAULT 30;
    PRINT 'Added column: min_stay_days';
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'timeslot_type'
)
BEGIN
    ALTER TABLE apartments ADD timeslot_type NVARCHAR(20) NOT NULL DEFAULT 'FIXED';
    PRINT 'Added column: timeslot_type';
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'notice_period_days'
)
BEGIN
    ALTER TABLE apartments ADD notice_period_days INT NOT NULL DEFAULT 30;
    PRINT 'Added column: notice_period_days';
END
GO

-- ---------------------------------------------------------------------------
-- 4. Administrative
-- ---------------------------------------------------------------------------

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'payment_due_day'
)
BEGIN
    ALTER TABLE apartments ADD payment_due_day INT NOT NULL DEFAULT 1;
    PRINT 'Added column: payment_due_day';
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'is_exchange_offer'
)
BEGIN
    ALTER TABLE apartments ADD is_exchange_offer BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: is_exchange_offer';
END
GO

IF NOT EXISTS (
    SELECT 1 FROM sys.columns
    WHERE object_id = OBJECT_ID('apartments') AND name = 'area_description'
)
BEGIN
    ALTER TABLE apartments ADD area_description NVARCHAR(2000) NULL;
    PRINT 'Added column: area_description';
END
GO

-- ---------------------------------------------------------------------------
-- 5. Structured amenity booleans
--    Replacing free-text utilities JSON for reliable filter queries.
-- ---------------------------------------------------------------------------

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'wifi')
BEGIN
    ALTER TABLE apartments ADD wifi BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: wifi';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'washing_machine')
BEGIN
    ALTER TABLE apartments ADD washing_machine BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: washing_machine';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'dryer')
BEGIN
    ALTER TABLE apartments ADD dryer BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: dryer';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'dishwasher')
BEGIN
    ALTER TABLE apartments ADD dishwasher BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: dishwasher';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'tv')
BEGIN
    ALTER TABLE apartments ADD tv BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: tv';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'kitchen')
BEGIN
    ALTER TABLE apartments ADD kitchen BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: kitchen';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'air_conditioning')
BEGIN
    ALTER TABLE apartments ADD air_conditioning BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: air_conditioning';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'heating')
BEGIN
    ALTER TABLE apartments ADD heating BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: heating';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'private_bathroom')
BEGIN
    ALTER TABLE apartments ADD private_bathroom BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: private_bathroom';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'cleaning_service')
BEGIN
    ALTER TABLE apartments ADD cleaning_service BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: cleaning_service';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('apartments') AND name = 'tv_fee')
BEGIN
    ALTER TABLE apartments ADD tv_fee BIT NOT NULL DEFAULT 0;
    PRINT 'Added column: tv_fee';
END
GO

-- ---------------------------------------------------------------------------
-- 6. Indexes for the most-filtered columns
-- ---------------------------------------------------------------------------

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('apartments') AND name = 'idx_apartment_property_type')
BEGIN
    CREATE INDEX idx_apartment_property_type ON apartments (property_type);
    PRINT 'Created index: idx_apartment_property_type';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('apartments') AND name = 'idx_apartment_min_stay')
BEGIN
    CREATE INDEX idx_apartment_min_stay ON apartments (min_stay_days);
    PRINT 'Created index: idx_apartment_min_stay';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE object_id = OBJECT_ID('apartments') AND name = 'idx_apartment_exchange')
BEGIN
    CREATE INDEX idx_apartment_exchange ON apartments (is_exchange_offer);
    PRINT 'Created index: idx_apartment_exchange';
END
GO
