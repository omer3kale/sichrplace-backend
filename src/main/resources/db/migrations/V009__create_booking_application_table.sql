-- ============================================================================
-- V009 – Create canonical booking_applications table
-- ============================================================================
-- Mietanfrage: connects a tenant to an apartment with move-in/out preferences,
-- financial screening, and a status workflow
-- (SUBMITTED → UNDER_REVIEW → APPROVED / REJECTED / WITHDRAWN).
-- ============================================================================

-- ── 1. Drop old table if auto-created by Hibernate ───────────────────────────

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'booking_applications')
BEGIN
    DROP TABLE booking_applications;
    PRINT 'Dropped old (Hibernate-generated) booking_applications table';
END
GO

-- ── 2. Create canonical booking_applications table ───────────────────────────

CREATE TABLE booking_applications (
    id                      BIGINT          IDENTITY(1,1)   NOT NULL,
    apartment_id            BIGINT                          NOT NULL,
    tenant_id               BIGINT                          NOT NULL,
    preferred_move_in_date  DATE                            NOT NULL,
    preferred_move_out_date DATE                            NULL,
    reason                  NVARCHAR(1000)                  NULL,
    habits                  NVARCHAR(1000)                  NULL,
    occupation              NVARCHAR(200)                   NULL,
    monthly_income          DECIMAL(19,2)                   NULL,
    net_monthly_income      DECIMAL(19,2)                   NULL,
    payer                   NVARCHAR(200)                   NULL,
    document_urls           NVARCHAR(MAX)                   NOT NULL    DEFAULT '[]',
    status                  NVARCHAR(20)                    NOT NULL,
    screening_status        NVARCHAR(20)                    NULL,
    screening_score         INT                             NULL,
    screening_updated_at    DATETIME2                       NULL,
    affordability_ratio     DECIMAL(10,4)                   NULL,
    reviewed_at             DATETIME2                       NULL,
    rejection_reason        NVARCHAR(500)                   NULL,
    created_at              DATETIME2                       NOT NULL,
    updated_at              DATETIME2                       NOT NULL,

    CONSTRAINT PK_BookingApplication            PRIMARY KEY (id),
    CONSTRAINT FK_BookingApplication_Apartment  FOREIGN KEY (apartment_id) REFERENCES apartments(id),
    CONSTRAINT FK_BookingApplication_Tenant     FOREIGN KEY (tenant_id)    REFERENCES [users](id)
);
GO

PRINT 'Created canonical booking_applications table';
GO

-- ── 3. Indexes ───────────────────────────────────────────────────────────────

CREATE INDEX idx_ba_tenant     ON booking_applications (tenant_id);
CREATE INDEX idx_ba_apartment  ON booking_applications (apartment_id);
CREATE INDEX idx_ba_status     ON booking_applications (status);
CREATE INDEX idx_ba_created_at ON booking_applications (created_at);
GO

PRINT 'Created indexes on booking_applications';
GO

PRINT '✓ V009 – booking_applications table created with canonical types';
GO
