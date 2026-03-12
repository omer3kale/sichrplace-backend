-- ============================================================================
-- V013 — Normalize the Notifications table
--
-- Changes:
--   1. Rename user_id → recipient_id
--   2. Rename type → notification_type, widen to NVARCHAR(50)
--   3. Widen title → NVARCHAR(200), message → NVARCHAR(500) NOT NULL
--   4. Widen action_url → NVARCHAR(2048)
--   5. Add is_read BIT NOT NULL DEFAULT 0  (migrate from read_at presence)
--   6. Make created_at NOT NULL
--   7. Drop: related_entity_type, related_entity_id, priority, expires_at
--   8. Drop old FK/indexes; add canonical FK_Notification_Recipient + indexes
-- ============================================================================

-- ── 1. Rename user_id → recipient_id ─────────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'user_id')
    AND NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'recipient_id')
BEGIN
    EXEC sp_rename 'notifications.user_id', 'recipient_id', 'COLUMN';
    PRINT 'Renamed column user_id → recipient_id';
END
GO

-- ── 2. Rename type → notification_type ───────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'type')
    AND NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
                    WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'notification_type')
BEGIN
    EXEC sp_rename 'notifications.type', 'notification_type', 'COLUMN';
    PRINT 'Renamed column type → notification_type';
END
GO

-- Widen notification_type to NVARCHAR(50)
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'notification_type')
BEGIN
    ALTER TABLE notifications ALTER COLUMN notification_type NVARCHAR(50) NOT NULL;
    PRINT 'Widened notification_type to NVARCHAR(50)';
END
GO

-- ── 3. Alter title → NVARCHAR(200) NOT NULL ──────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'title')
BEGIN
    ALTER TABLE notifications ALTER COLUMN title NVARCHAR(200) NOT NULL;
    PRINT 'Altered title to NVARCHAR(200) NOT NULL';
END
GO

-- Alter message → NVARCHAR(500) NOT NULL
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'message')
BEGIN
    UPDATE notifications SET message = '' WHERE message IS NULL;
    ALTER TABLE notifications ALTER COLUMN message NVARCHAR(500) NOT NULL;
    PRINT 'Altered message to NVARCHAR(500) NOT NULL';
END
GO

-- ── 4. Widen action_url → NVARCHAR(2048) ────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'action_url')
BEGIN
    ALTER TABLE notifications ALTER COLUMN action_url NVARCHAR(2048) NULL;
    PRINT 'Widened action_url to NVARCHAR(2048)';
END
GO

-- ── 5. Add is_read BIT NOT NULL DEFAULT 0 ───────────────────────────────────
IF NOT EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
               WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'is_read')
BEGIN
    ALTER TABLE notifications ADD is_read BIT NOT NULL DEFAULT 0;
    -- Migrate: if read_at is set, mark is_read = 1
    UPDATE notifications SET is_read = 1 WHERE read_at IS NOT NULL;
    PRINT 'Added is_read BIT and migrated from read_at';
END
GO

-- ── 6. Make created_at NOT NULL ─────────────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'created_at' AND IS_NULLABLE = 'YES')
BEGIN
    UPDATE notifications SET created_at = GETDATE() WHERE created_at IS NULL;
    ALTER TABLE notifications ALTER COLUMN created_at DATETIME2 NOT NULL;
    PRINT 'Made created_at NOT NULL';
END
GO

-- ── 7. Drop legacy columns ──────────────────────────────────────────────────
IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'related_entity_type')
BEGIN
    ALTER TABLE notifications DROP COLUMN related_entity_type;
    PRINT 'Dropped column related_entity_type';
END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'related_entity_id')
BEGIN
    ALTER TABLE notifications DROP COLUMN related_entity_id;
    PRINT 'Dropped column related_entity_id';
END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'priority')
BEGIN
    -- Drop the default constraint first
    DECLARE @dfName NVARCHAR(200);
    SELECT @dfName = d.name
    FROM sys.default_constraints d
    JOIN sys.columns c ON d.parent_object_id = c.object_id AND d.parent_column_id = c.column_id
    WHERE d.parent_object_id = OBJECT_ID('notifications') AND c.name = 'priority';
    IF @dfName IS NOT NULL
        EXEC('ALTER TABLE notifications DROP CONSTRAINT ' + @dfName);
    ALTER TABLE notifications DROP COLUMN priority;
    PRINT 'Dropped column priority';
END
GO

IF EXISTS (SELECT 1 FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_NAME = 'notifications' AND COLUMN_NAME = 'expires_at')
BEGIN
    ALTER TABLE notifications DROP COLUMN expires_at;
    PRINT 'Dropped column expires_at';
END
GO

-- ── 8. Drop old FK/indexes, add canonical ones ──────────────────────────────
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_notif_user')
BEGIN
    ALTER TABLE notifications DROP CONSTRAINT fk_notif_user;
    PRINT 'Dropped FK fk_notif_user';
END
GO

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_notif_user' AND object_id = OBJECT_ID('notifications'))
BEGIN
    DROP INDEX idx_notif_user ON notifications;
    PRINT 'Dropped index idx_notif_user';
END
GO

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_notif_read_at' AND object_id = OBJECT_ID('notifications'))
BEGIN
    DROP INDEX idx_notif_read_at ON notifications;
    PRINT 'Dropped index idx_notif_read_at';
END
GO

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_notif_type' AND object_id = OBJECT_ID('notifications'))
BEGIN
    DROP INDEX idx_notif_type ON notifications;
    PRINT 'Dropped index idx_notif_type';
END
GO

IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_notif_created_at' AND object_id = OBJECT_ID('notifications'))
BEGIN
    DROP INDEX idx_notif_created_at ON notifications;
    PRINT 'Dropped index idx_notif_created_at';
END
GO

-- Add canonical FK
IF NOT EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'FK_Notification_Recipient')
BEGIN
    ALTER TABLE notifications ADD CONSTRAINT FK_Notification_Recipient
        FOREIGN KEY (recipient_id) REFERENCES [User](id);
    PRINT 'Added FK FK_Notification_Recipient';
END
GO

-- Add canonical indexes
IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_notification_recipient' AND object_id = OBJECT_ID('notifications'))
BEGIN
    CREATE INDEX idx_notification_recipient ON notifications (recipient_id);
    PRINT 'Created index idx_notification_recipient';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_notification_is_read' AND object_id = OBJECT_ID('notifications'))
BEGIN
    CREATE INDEX idx_notification_is_read ON notifications (is_read);
    PRINT 'Created index idx_notification_is_read';
END
GO

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_notification_created_at' AND object_id = OBJECT_ID('notifications'))
BEGIN
    CREATE INDEX idx_notification_created_at ON notifications (created_at);
    PRINT 'Created index idx_notification_created_at';
END
GO

PRINT '═══════════════════════════════════════════════════════';
PRINT '  V013 — Notifications table normalized.';
PRINT '  Renames: user_id → recipient_id, type → notification_type';
PRINT '  Added:   is_read BIT';
PRINT '  Dropped: related_entity_type, related_entity_id, priority, expires_at';
PRINT '  FK:      FK_Notification_Recipient';
PRINT '═══════════════════════════════════════════════════════';
GO
