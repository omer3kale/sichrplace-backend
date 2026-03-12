-- ============================================================================
-- V014 — Normalize the Reviews table
--
-- Changes:
--   1. Rename table  apartment_reviews → reviews
--   2. Add booking_id BIGINT NULL (with FK to booking_applications)
--   3. Alter title → NVARCHAR(200) NULL
--   4. Add content NVARCHAR(2000) NULL (migrate from comment)
--   5. Add sub-rating columns: cleanliness, accuracy, communication, location, value_for_money
--   6. Add is_published BIT NOT NULL DEFAULT 1 (migrate from status=APPROVED)
--   7. Add is_verified_tenant BIT NOT NULL DEFAULT 0
--   8. Make created_at / updated_at NOT NULL
--   9. Drop legacy columns: comment, pros, cons, would_recommend,
--      landlord_rating, location_rating, value_rating, status,
--      moderated_by, moderated_at, moderation_notes
--  10. Drop old FKs/indexes; add canonical ones
-- ============================================================================

-- ── 1. Rename table ──────────────────────────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'apartment_reviews')
    AND NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'reviews')
BEGIN
    EXEC sp_rename 'apartment_reviews', 'reviews';
    PRINT 'Renamed table apartment_reviews → reviews';
END
GO

-- ── 2. Add booking_id ────────────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'booking_id')
BEGIN
    ALTER TABLE reviews ADD booking_id BIGINT NULL;
    PRINT 'Added column booking_id';
END
GO

-- ── 3. Alter title → NVARCHAR(200) NULL ──────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'title')
BEGIN
    ALTER TABLE reviews ALTER COLUMN title NVARCHAR(200) NULL;
    PRINT 'Altered title to NVARCHAR(200) NULL';
END
GO

-- ── 4. Add content NVARCHAR(2000), migrate from comment ──────────────────────
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'content')
BEGIN
    ALTER TABLE reviews ADD content NVARCHAR(2000) NULL;
    PRINT 'Added column content';
END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'comment')
BEGIN
    UPDATE reviews SET content = CAST(comment AS NVARCHAR(2000)) WHERE content IS NULL;
    PRINT 'Migrated comment → content';
END
GO

-- ── 5. Add sub-rating columns ────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'cleanliness')
BEGIN
    ALTER TABLE reviews ADD cleanliness INT NULL;
    -- Migrate landlord_rating → cleanliness as the closest "property quality" metric
    UPDATE reviews SET cleanliness = landlord_rating WHERE landlord_rating IS NOT NULL;
    PRINT 'Added column cleanliness (migrated from landlord_rating)';
END
GO

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'accuracy')
BEGIN
    ALTER TABLE reviews ADD accuracy INT NULL;
    PRINT 'Added column accuracy';
END
GO

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'communication')
BEGIN
    ALTER TABLE reviews ADD communication INT NULL;
    PRINT 'Added column communication';
END
GO

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'location')
BEGIN
    ALTER TABLE reviews ADD location INT NULL;
    -- Migrate location_rating → location
    UPDATE reviews SET location = location_rating WHERE location_rating IS NOT NULL;
    PRINT 'Added column location (migrated from location_rating)';
END
GO

IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'value_for_money')
BEGIN
    ALTER TABLE reviews ADD value_for_money INT NULL;
    -- Migrate value_rating → value_for_money
    UPDATE reviews SET value_for_money = value_rating WHERE value_rating IS NOT NULL;
    PRINT 'Added column value_for_money (migrated from value_rating)';
END
GO

-- ── 6. Add is_published, migrate from status ─────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'is_published')
BEGIN
    ALTER TABLE reviews ADD is_published BIT NOT NULL DEFAULT 1;
    -- status=APPROVED → is_published=1, everything else → 0
    UPDATE reviews SET is_published = CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END;
    PRINT 'Added is_published (migrated from status)';
END
GO

-- ── 7. Add is_verified_tenant ────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'is_verified_tenant')
BEGIN
    ALTER TABLE reviews ADD is_verified_tenant BIT NOT NULL DEFAULT 0;
    PRINT 'Added column is_verified_tenant';
END
GO

-- ── 8. Make audit columns NOT NULL ───────────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'created_at' AND IS_NULLABLE = 'YES')
BEGIN
    UPDATE reviews SET created_at = GETDATE() WHERE created_at IS NULL;
    ALTER TABLE reviews ALTER COLUMN created_at DATETIME2 NOT NULL;
    PRINT 'Made created_at NOT NULL';
END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'updated_at' AND IS_NULLABLE = 'YES')
BEGIN
    UPDATE reviews SET updated_at = GETDATE() WHERE updated_at IS NULL;
    ALTER TABLE reviews ALTER COLUMN updated_at DATETIME2 NOT NULL;
    PRINT 'Made updated_at NOT NULL';
END
GO

-- ── 9. Drop legacy columns ──────────────────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'comment')
BEGIN ALTER TABLE reviews DROP COLUMN comment; PRINT 'Dropped column comment'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'pros')
BEGIN ALTER TABLE reviews DROP COLUMN pros; PRINT 'Dropped column pros'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'cons')
BEGIN ALTER TABLE reviews DROP COLUMN cons; PRINT 'Dropped column cons'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'would_recommend')
BEGIN ALTER TABLE reviews DROP COLUMN would_recommend; PRINT 'Dropped column would_recommend'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'landlord_rating')
BEGIN ALTER TABLE reviews DROP COLUMN landlord_rating; PRINT 'Dropped column landlord_rating'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'location_rating')
BEGIN ALTER TABLE reviews DROP COLUMN location_rating; PRINT 'Dropped column location_rating'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'value_rating')
BEGIN ALTER TABLE reviews DROP COLUMN value_rating; PRINT 'Dropped column value_rating'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'status')
BEGIN ALTER TABLE reviews DROP COLUMN status; PRINT 'Dropped column status'; END
GO

-- Drop moderated_by FK first, then columns
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_review_moderator')
BEGIN ALTER TABLE reviews DROP CONSTRAINT fk_review_moderator; PRINT 'Dropped FK fk_review_moderator'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'moderated_by')
BEGIN ALTER TABLE reviews DROP COLUMN moderated_by; PRINT 'Dropped column moderated_by'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'moderated_at')
BEGIN ALTER TABLE reviews DROP COLUMN moderated_at; PRINT 'Dropped column moderated_at'; END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = 'reviews' AND COLUMN_NAME = 'moderation_notes')
BEGIN ALTER TABLE reviews DROP COLUMN moderation_notes; PRINT 'Dropped column moderation_notes'; END
GO

-- ── 10. Drop old constraints/indexes, add canonical ones ─────────────────────
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_review_apartment')
BEGIN ALTER TABLE reviews DROP CONSTRAINT fk_review_apartment; PRINT 'Dropped FK fk_review_apartment'; END
GO

IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_review_reviewer')
BEGIN ALTER TABLE reviews DROP CONSTRAINT fk_review_reviewer; PRINT 'Dropped FK fk_review_reviewer'; END
GO

IF EXISTS (SELECT 1 FROM sys.key_constraints WHERE name = 'uq_apartment_reviewer')
BEGIN ALTER TABLE reviews DROP CONSTRAINT uq_apartment_reviewer; PRINT 'Dropped UQ uq_apartment_reviewer'; END
GO

IF EXISTS (SELECT 1 FROM sys.key_constraints WHERE name = 'pk_apartment_reviews')
BEGIN
    ALTER TABLE reviews DROP CONSTRAINT pk_apartment_reviews;
    ALTER TABLE reviews ADD CONSTRAINT PK_Review PRIMARY KEY (id);
    PRINT 'Renamed PK → PK_Review';
END
GO

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_apartment' AND object_id = OBJECT_ID('reviews'))
BEGIN DROP INDEX idx_review_apartment ON reviews; END
GO
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_reviewer' AND object_id = OBJECT_ID('reviews'))
BEGIN DROP INDEX idx_review_reviewer ON reviews; END
GO
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_status' AND object_id = OBJECT_ID('reviews'))
BEGIN DROP INDEX idx_review_status ON reviews; END
GO
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_created_at' AND object_id = OBJECT_ID('reviews'))
BEGIN DROP INDEX idx_review_created_at ON reviews; END
GO

-- Add canonical FKs
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Review_Apartment')
BEGIN
    ALTER TABLE reviews ADD CONSTRAINT FK_Review_Apartment
        FOREIGN KEY (apartment_id) REFERENCES Apartment(id);
    PRINT 'Added FK FK_Review_Apartment';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Review_Reviewer')
BEGIN
    ALTER TABLE reviews ADD CONSTRAINT FK_Review_Reviewer
        FOREIGN KEY (reviewer_id) REFERENCES [User](id);
    PRINT 'Added FK FK_Review_Reviewer';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Review_Booking')
BEGIN
    ALTER TABLE reviews ADD CONSTRAINT FK_Review_Booking
        FOREIGN KEY (booking_id) REFERENCES booking_applications(id);
    PRINT 'Added FK FK_Review_Booking';
END
GO

-- Add canonical indexes
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_apartment_id' AND object_id = OBJECT_ID('reviews'))
BEGIN CREATE INDEX idx_review_apartment_id ON reviews (apartment_id); END
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_reviewer_id' AND object_id = OBJECT_ID('reviews'))
BEGIN CREATE INDEX idx_review_reviewer_id ON reviews (reviewer_id); END
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_booking_id' AND object_id = OBJECT_ID('reviews'))
BEGIN CREATE INDEX idx_review_booking_id ON reviews (booking_id); END
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_is_published' AND object_id = OBJECT_ID('reviews'))
BEGIN CREATE INDEX idx_review_is_published ON reviews (is_published); END
GO
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_review_created' AND object_id = OBJECT_ID('reviews'))
BEGIN CREATE INDEX idx_review_created ON reviews (created_at); END
GO

PRINT '═══════════════════════════════════════════════════════';
PRINT '  V014 — Reviews table normalized.';
PRINT '  Table: apartment_reviews → reviews';
PRINT '  Added: booking_id, content, cleanliness, accuracy,';
PRINT '         communication, location, value_for_money,';
PRINT '         is_published, is_verified_tenant';
PRINT '  Dropped: comment, pros, cons, would_recommend,';
PRINT '           landlord_rating, location_rating, value_rating,';
PRINT '           status, moderated_by, moderated_at, moderation_notes';
PRINT '  FKs: FK_Review_Apartment, FK_Review_Reviewer, FK_Review_Booking';
PRINT '═══════════════════════════════════════════════════════';
GO
