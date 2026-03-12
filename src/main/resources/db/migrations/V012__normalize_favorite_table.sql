-- ============================================================================
-- V012 — Normalize the Favorites table
--
-- Changes:
--   1. Rename table  user_favorites → favorites
--   2. Make created_at NOT NULL
--   3. Drop old constraints (fk_fav_user, fk_fav_apartment, uq_user_apartment_favorite)
--   4. Add canonical FKs (FK_Favorite_User, FK_Favorite_Apartment)
--   5. Add canonical unique constraint (UQ_Favorite_User_Apartment)
--   6. Re-create canonical indexes (idx_favorite_user, idx_favorite_apartment)
-- ============================================================================

-- ── 1. Rename table ──────────────────────────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'user_favorites')
    AND NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_NAME = 'favorites')
BEGIN
    EXEC sp_rename 'user_favorites', 'favorites';
    PRINT 'Renamed table user_favorites → favorites';
END
GO

-- ── 2. Make created_at NOT NULL (backfill first) ─────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'favorites' AND COLUMN_NAME = 'created_at' AND IS_NULLABLE = 'YES')
BEGIN
    UPDATE favorites SET created_at = GETDATE() WHERE created_at IS NULL;
    ALTER TABLE favorites ALTER COLUMN created_at DATETIME2 NOT NULL;
    PRINT 'Made created_at NOT NULL on favorites';
END
GO

-- ── 3. Drop old constraints ──────────────────────────────────────────────────
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_fav_user')
BEGIN
    ALTER TABLE favorites DROP CONSTRAINT fk_fav_user;
    PRINT 'Dropped FK fk_fav_user';
END
GO

IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_fav_apartment')
BEGIN
    ALTER TABLE favorites DROP CONSTRAINT fk_fav_apartment;
    PRINT 'Dropped FK fk_fav_apartment';
END
GO

IF EXISTS (SELECT 1 FROM sys.key_constraints WHERE name = 'uq_user_apartment_favorite')
BEGIN
    ALTER TABLE favorites DROP CONSTRAINT uq_user_apartment_favorite;
    PRINT 'Dropped UQ uq_user_apartment_favorite';
END
GO

IF EXISTS (SELECT 1 FROM sys.key_constraints WHERE name = 'pk_user_favorites')
BEGIN
    ALTER TABLE favorites DROP CONSTRAINT pk_user_favorites;
    ALTER TABLE favorites ADD CONSTRAINT PK_Favorite PRIMARY KEY (id);
    PRINT 'Renamed PK pk_user_favorites → PK_Favorite';
END
GO

-- Drop old indexes
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_fav_user' AND object_id = OBJECT_ID('favorites'))
BEGIN
    DROP INDEX idx_fav_user ON favorites;
    PRINT 'Dropped index idx_fav_user';
END
GO

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_fav_apartment' AND object_id = OBJECT_ID('favorites'))
BEGIN
    DROP INDEX idx_fav_apartment ON favorites;
    PRINT 'Dropped index idx_fav_apartment';
END
GO

-- ── 4. Add canonical FKs ─────────────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Favorite_User')
BEGIN
    ALTER TABLE favorites ADD CONSTRAINT FK_Favorite_User
        FOREIGN KEY (user_id) REFERENCES [User](id);
    PRINT 'Added FK FK_Favorite_User';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Favorite_Apartment')
BEGIN
    ALTER TABLE favorites ADD CONSTRAINT FK_Favorite_Apartment
        FOREIGN KEY (apartment_id) REFERENCES Apartment(id);
    PRINT 'Added FK FK_Favorite_Apartment';
END
GO

-- ── 5. Add canonical unique constraint ───────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.key_constraints WHERE name = 'UQ_Favorite_User_Apartment')
BEGIN
    ALTER TABLE favorites ADD CONSTRAINT UQ_Favorite_User_Apartment
        UNIQUE (user_id, apartment_id);
    PRINT 'Added UQ UQ_Favorite_User_Apartment';
END
GO

-- ── 6. Create canonical indexes ──────────────────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_favorite_user' AND object_id = OBJECT_ID('favorites'))
BEGIN
    CREATE INDEX idx_favorite_user ON favorites (user_id);
    PRINT 'Created index idx_favorite_user';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_favorite_apartment' AND object_id = OBJECT_ID('favorites'))
BEGIN
    CREATE INDEX idx_favorite_apartment ON favorites (apartment_id);
    PRINT 'Created index idx_favorite_apartment';
END
GO

PRINT '═══════════════════════════════════════════════════════';
PRINT '  V012 — Favorites table normalized.';
PRINT '  Table: user_favorites → favorites';
PRINT '  FKs:   FK_Favorite_User, FK_Favorite_Apartment';
PRINT '  UQ:    UQ_Favorite_User_Apartment';
PRINT '═══════════════════════════════════════════════════════';
GO
