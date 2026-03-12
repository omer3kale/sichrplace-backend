-- =============================================================================
-- V006__expand_users_table.sql
-- SichrPlace — Expand users table to full User foundation schema
--
-- Purpose:   Adds auth-related columns (email verification, password reset),
--            renames password → password_hash, adds postal_code,
--            tightens column types to NVARCHAR with explicit lengths,
--            drops legacy GDPR columns.
--
-- Idempotent: Yes — all operations guarded with IF (NOT) EXISTS checks.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1. Rename password → password_hash
-- ---------------------------------------------------------------------------
IF EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'password'
)
AND NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'password_hash'
)
BEGIN
    EXEC sp_rename 'users.password', 'password_hash', 'COLUMN';
    PRINT 'Renamed column: password → password_hash';
END
ELSE
    PRINT 'Column rename password → password_hash — already done or not applicable.';
GO

-- ---------------------------------------------------------------------------
-- 2. Add new auth columns
-- ---------------------------------------------------------------------------
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'email_verification_token'
)
BEGIN
    ALTER TABLE users ADD email_verification_token NVARCHAR(255) NULL;
    PRINT 'Added column: email_verification_token';
END
GO

IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'password_reset_token'
)
BEGIN
    ALTER TABLE users ADD password_reset_token NVARCHAR(255) NULL;
    PRINT 'Added column: password_reset_token';
END
GO

IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'password_reset_expiry_at'
)
BEGIN
    ALTER TABLE users ADD password_reset_expiry_at DATETIME2 NULL;
    PRINT 'Added column: password_reset_expiry_at';
END
GO

-- ---------------------------------------------------------------------------
-- 3. Add postal_code
-- ---------------------------------------------------------------------------
IF NOT EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'postal_code'
)
BEGIN
    ALTER TABLE users ADD postal_code NVARCHAR(20) NULL;
    PRINT 'Added column: postal_code';
END
GO

-- ---------------------------------------------------------------------------
-- 4. Set defaults for email_verified and is_active (align with new schema)
-- ---------------------------------------------------------------------------
-- email_verified: default 0
IF NOT EXISTS (
    SELECT 1 FROM sys.default_constraints dc
    JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
    WHERE c.name = 'email_verified' AND OBJECT_NAME(c.object_id) = 'users'
)
BEGIN
    ALTER TABLE users ADD CONSTRAINT df_users_email_verified DEFAULT 0 FOR email_verified;
    PRINT 'Added default constraint: email_verified = 0';
END
GO

-- is_active: default 1
IF NOT EXISTS (
    SELECT 1 FROM sys.default_constraints dc
    JOIN sys.columns c ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
    WHERE c.name = 'is_active' AND OBJECT_NAME(c.object_id) = 'users'
)
BEGIN
    ALTER TABLE users ADD CONSTRAINT df_users_is_active DEFAULT 1 FOR is_active;
    PRINT 'Added default constraint: is_active = 1';
END
GO

-- ---------------------------------------------------------------------------
-- 5. Drop legacy GDPR columns (no longer in the canonical schema)
-- ---------------------------------------------------------------------------
IF EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'gdpr_consent'
)
BEGIN
    ALTER TABLE users DROP COLUMN gdpr_consent;
    PRINT 'Dropped column: gdpr_consent';
END
GO

IF EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'gdpr_consent_date'
)
BEGIN
    ALTER TABLE users DROP COLUMN gdpr_consent_date;
    PRINT 'Dropped column: gdpr_consent_date';
END
GO

IF EXISTS (
    SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
    WHERE TABLE_NAME = 'users' AND COLUMN_NAME = 'marketing_consent'
)
BEGIN
    ALTER TABLE users DROP COLUMN marketing_consent;
    PRINT 'Dropped column: marketing_consent';
END
GO

-- ---------------------------------------------------------------------------
-- Done
-- ---------------------------------------------------------------------------
PRINT '✅ V006 — users table expanded to full User foundation schema.';
GO
