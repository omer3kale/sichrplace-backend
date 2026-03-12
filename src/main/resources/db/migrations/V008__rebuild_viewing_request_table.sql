-- ============================================================================
-- V008 – Rebuild viewing_requests table with canonical column types
-- ============================================================================
-- The V001 schema used VARCHAR(MAX) / VARCHAR(255) and nullable audit columns.
-- This migration drops the old table and recreates it with NVARCHAR lengths,
-- NOT NULL audit columns, and explicit FK constraint names.
-- ============================================================================

-- ── 1. Drop dependents that reference viewing_requests ───────────────────────

-- 1a. Drop FK from viewing_request_transitions → viewing_requests
IF EXISTS (
    SELECT 1 FROM sys.foreign_keys
    WHERE name = 'fk_vrt_viewing_request' AND parent_object_id = OBJECT_ID('viewing_request_transitions')
)
BEGIN
    ALTER TABLE viewing_request_transitions DROP CONSTRAINT fk_vrt_viewing_request;
    PRINT 'Dropped FK fk_vrt_viewing_request on viewing_request_transitions';
END
GO

-- Also handle the auto-generated FK name convention from Hibernate
DECLARE @fk NVARCHAR(256);
SELECT @fk = fk.name
FROM sys.foreign_keys fk
JOIN sys.tables tp ON fk.parent_object_id = tp.object_id
WHERE tp.name = 'viewing_request_transitions'
  AND fk.name LIKE '%viewing_request%'
  AND fk.name <> 'fk_vrt_viewing_request';

IF @fk IS NOT NULL
BEGIN
    EXEC('ALTER TABLE viewing_request_transitions DROP CONSTRAINT [' + @fk + ']');
    PRINT 'Dropped auto-generated FK on viewing_request_transitions: ' + @fk;
END
GO

-- ── 2. Drop old viewing_requests table ───────────────────────────────────────

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'viewing_requests')
BEGIN
    DROP TABLE viewing_requests;
    PRINT 'Dropped old viewing_requests table';
END
GO

-- ── 3. Create canonical viewing_requests table ───────────────────────────────

CREATE TABLE viewing_requests (
    id                  BIGINT          IDENTITY(1,1)   NOT NULL,
    apartment_id        BIGINT                          NOT NULL,
    tenant_id           BIGINT                          NOT NULL,
    proposed_date_time  DATETIME2                       NOT NULL,
    message             NVARCHAR(500)                   NULL,
    status              NVARCHAR(20)                    NOT NULL,
    responded_at        DATETIME2                       NULL,
    confirmed_date_time DATETIME2                       NULL,
    decline_reason      NVARCHAR(500)                   NULL,
    created_at          DATETIME2                       NOT NULL,
    updated_at          DATETIME2                       NOT NULL,

    CONSTRAINT PK_ViewingRequest           PRIMARY KEY (id),
    CONSTRAINT FK_ViewingRequest_Apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id),
    CONSTRAINT FK_ViewingRequest_Tenant    FOREIGN KEY (tenant_id)    REFERENCES [users](id)
);
GO

PRINT 'Created canonical viewing_requests table';
GO

-- ── 4. Indexes ───────────────────────────────────────────────────────────────

CREATE INDEX idx_vr_tenant     ON viewing_requests (tenant_id);
CREATE INDEX idx_vr_apartment  ON viewing_requests (apartment_id);
CREATE INDEX idx_vr_status     ON viewing_requests (status);
CREATE INDEX idx_vr_created_at ON viewing_requests (created_at);
GO

PRINT 'Created indexes on viewing_requests';
GO

-- ── 5. Re-add FK from viewing_request_transitions → viewing_requests ─────────

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'viewing_request_transitions')
BEGIN
    ALTER TABLE viewing_request_transitions
        ADD CONSTRAINT fk_vrt_viewing_request
        FOREIGN KEY (viewing_request_id) REFERENCES viewing_requests(id);
    PRINT 'Re-added FK fk_vrt_viewing_request on viewing_request_transitions';
END
GO

PRINT '✓ V008 – viewing_requests table rebuilt with canonical types';
GO
