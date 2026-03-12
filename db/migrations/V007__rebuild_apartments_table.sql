-- =============================================================================
-- V007__rebuild_apartments_table.sql
-- SichrPlace — Rebuild apartments table to German rental model schema
--
-- Purpose:   Drops and recreates the apartments table with the canonical
--            German rental model columns (Kaltmiete, Nebenkosten, Warmmiete,
--            Kaution), structured address fields, feature flags, JSON arrays
--            for utilities/images, and energy certificate fields.
--
-- ⚠ WARNING: This drops the existing apartments table and all data in it.
--            Run only in dev/beta where seed data can be re-created.
--
-- Idempotent: Yes — guarded with IF EXISTS / IF NOT EXISTS.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Drop dependent FKs and tables that reference apartments
-- ---------------------------------------------------------------------------

-- Drop FK from user_favorites → apartments (if exists)
IF EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE name = 'fk_favorite_apartment' OR name = 'FK_user_favorites_apartment'
       OR (parent_object_id = OBJECT_ID('user_favorites')
           AND referenced_object_id = OBJECT_ID('apartments'))
)
BEGIN
    DECLARE @fk1 NVARCHAR(256);
    SELECT TOP 1 @fk1 = fk.name
    FROM sys.foreign_keys fk
    WHERE fk.parent_object_id = OBJECT_ID('user_favorites')
      AND fk.referenced_object_id = OBJECT_ID('apartments');
    IF @fk1 IS NOT NULL
        EXEC('ALTER TABLE user_favorites DROP CONSTRAINT [' + @fk1 + ']');
    PRINT 'Dropped FK: user_favorites → apartments';
END
GO

-- Drop FK from conversations → apartments (if exists)
IF EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE parent_object_id = OBJECT_ID('conversations')
      AND referenced_object_id = OBJECT_ID('apartments')
)
BEGIN
    DECLARE @fk2 NVARCHAR(256);
    SELECT TOP 1 @fk2 = fk.name
    FROM sys.foreign_keys fk
    WHERE fk.parent_object_id = OBJECT_ID('conversations')
      AND fk.referenced_object_id = OBJECT_ID('apartments');
    IF @fk2 IS NOT NULL
        EXEC('ALTER TABLE conversations DROP CONSTRAINT [' + @fk2 + ']');
    PRINT 'Dropped FK: conversations → apartments';
END
GO

-- Drop FK from viewing_requests → apartments (if exists)
IF EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE parent_object_id = OBJECT_ID('viewing_requests')
      AND referenced_object_id = OBJECT_ID('apartments')
)
BEGIN
    DECLARE @fk3 NVARCHAR(256);
    SELECT TOP 1 @fk3 = fk.name
    FROM sys.foreign_keys fk
    WHERE fk.parent_object_id = OBJECT_ID('viewing_requests')
      AND fk.referenced_object_id = OBJECT_ID('apartments');
    IF @fk3 IS NOT NULL
        EXEC('ALTER TABLE viewing_requests DROP CONSTRAINT [' + @fk3 + ']');
    PRINT 'Dropped FK: viewing_requests → apartments';
END
GO

-- Drop FK from apartment_reviews → apartments (if exists)
IF EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE parent_object_id = OBJECT_ID('apartment_reviews')
      AND referenced_object_id = OBJECT_ID('apartments')
)
BEGIN
    DECLARE @fk4 NVARCHAR(256);
    SELECT TOP 1 @fk4 = fk.name
    FROM sys.foreign_keys fk
    WHERE fk.parent_object_id = OBJECT_ID('apartment_reviews')
      AND fk.referenced_object_id = OBJECT_ID('apartments');
    IF @fk4 IS NOT NULL
        EXEC('ALTER TABLE apartment_reviews DROP CONSTRAINT [' + @fk4 + ']');
    PRINT 'Dropped FK: apartment_reviews → apartments';
END
GO

-- ---------------------------------------------------------------------------
-- 2. Drop old apartments table
-- ---------------------------------------------------------------------------
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'apartments')
BEGIN
    DROP TABLE apartments;
    PRINT 'Dropped old apartments table.';
END
GO

-- ---------------------------------------------------------------------------
-- 3. Create new apartments table (German rental model)
-- ---------------------------------------------------------------------------
CREATE TABLE apartments (
    id                      BIGINT          IDENTITY(1,1)   NOT NULL,
    owner_id                BIGINT          NOT NULL,

    -- Core listing info
    title                   NVARCHAR(200)   NOT NULL,
    description             NVARCHAR(2000)  NULL,

    -- Address (Straße, Hausnummer, PLZ, Ort, Bundesland, Land)
    street_name             NVARCHAR(200)   NOT NULL,
    house_number            NVARCHAR(20)    NOT NULL,
    city                    NVARCHAR(100)   NOT NULL,
    postal_code             NVARCHAR(20)    NOT NULL,
    state_name              NVARCHAR(100)   NULL,
    country                 NVARCHAR(2)     NOT NULL,

    -- German pricing model
    cold_rent               DECIMAL(19,2)   NOT NULL,
    warm_utilities          DECIMAL(19,2)   NOT NULL,
    cold_utilities          DECIMAL(19,2)   NOT NULL,
    total_rent              DECIMAL(19,2)   NOT NULL,
    deposit                 DECIMAL(19,2)   NOT NULL,
    additional_costs        DECIMAL(19,2)   NOT NULL DEFAULT 0,

    -- Physical details
    rooms                   INT             NOT NULL,
    size                    DECIMAL(10,2)   NOT NULL,
    floor                   INT             NULL,
    total_floors            INT             NULL,

    -- Features
    furnished               BIT             NOT NULL DEFAULT 0,
    pets_allowed            BIT             NOT NULL DEFAULT 0,
    smoking_allowed         BIT             NOT NULL DEFAULT 0,
    parking_available       BIT             NOT NULL DEFAULT 0,
    balcony                 BIT             NOT NULL DEFAULT 0,
    elevator                BIT             NOT NULL DEFAULT 0,
    wheelchair_accessible   BIT             NOT NULL DEFAULT 0,
    utilities               NVARCHAR(MAX)   NOT NULL DEFAULT '[]',

    -- Media
    image_urls              NVARCHAR(MAX)   NOT NULL DEFAULT '[]',
    virtual_tour_url        NVARCHAR(2048)  NULL,

    -- Energy certificate
    energy_efficiency_class NVARCHAR(5)     NULL,
    energy_certificate_type NVARCHAR(20)    NULL,

    -- Availability & status
    available_from_at       DATETIME2       NOT NULL,
    available_until_at      DATETIME2       NULL,
    status                  NVARCHAR(20)    NOT NULL,

    -- Audit
    created_at              DATETIME2       NOT NULL,
    updated_at              DATETIME2       NOT NULL,

    CONSTRAINT pk_apartments PRIMARY KEY (id),
    CONSTRAINT fk_apartment_owner FOREIGN KEY (owner_id) REFERENCES users(id)
);
GO

-- ---------------------------------------------------------------------------
-- 4. Indexes
-- ---------------------------------------------------------------------------
CREATE INDEX idx_apartment_owner      ON apartments (owner_id);
CREATE INDEX idx_apartment_status     ON apartments (status);
CREATE INDEX idx_apartment_city       ON apartments (city);
CREATE INDEX idx_apartment_postal     ON apartments (postal_code);
CREATE INDEX idx_apartment_created_at ON apartments (created_at);
CREATE INDEX idx_apartment_cold_rent  ON apartments (cold_rent);
CREATE INDEX idx_apartment_rooms      ON apartments (rooms);
GO

-- ---------------------------------------------------------------------------
-- 5. Re-add FKs from dependent tables → apartments
-- ---------------------------------------------------------------------------
IF OBJECT_ID('user_favorites', 'U') IS NOT NULL
   AND NOT EXISTS (
       SELECT 1 FROM sys.foreign_keys
       WHERE parent_object_id = OBJECT_ID('user_favorites')
         AND referenced_object_id = OBJECT_ID('apartments'))
BEGIN
    ALTER TABLE user_favorites
    ADD CONSTRAINT fk_favorite_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id);
    PRINT 'Re-added FK: user_favorites → apartments';
END
GO

IF OBJECT_ID('conversations', 'U') IS NOT NULL
   AND NOT EXISTS (
       SELECT 1 FROM sys.foreign_keys
       WHERE parent_object_id = OBJECT_ID('conversations')
         AND referenced_object_id = OBJECT_ID('apartments'))
BEGIN
    ALTER TABLE conversations
    ADD CONSTRAINT fk_conversation_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id);
    PRINT 'Re-added FK: conversations → apartments';
END
GO

IF OBJECT_ID('viewing_requests', 'U') IS NOT NULL
   AND NOT EXISTS (
       SELECT 1 FROM sys.foreign_keys
       WHERE parent_object_id = OBJECT_ID('viewing_requests')
         AND referenced_object_id = OBJECT_ID('apartments'))
BEGIN
    ALTER TABLE viewing_requests
    ADD CONSTRAINT fk_viewing_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id);
    PRINT 'Re-added FK: viewing_requests → apartments';
END
GO

IF OBJECT_ID('apartment_reviews', 'U') IS NOT NULL
   AND NOT EXISTS (
       SELECT 1 FROM sys.foreign_keys
       WHERE parent_object_id = OBJECT_ID('apartment_reviews')
         AND referenced_object_id = OBJECT_ID('apartments'))
BEGIN
    ALTER TABLE apartment_reviews
    ADD CONSTRAINT fk_review_apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id);
    PRINT 'Re-added FK: apartment_reviews → apartments';
END
GO

PRINT '✅ V007 — apartments table rebuilt with German rental model schema.';
GO
