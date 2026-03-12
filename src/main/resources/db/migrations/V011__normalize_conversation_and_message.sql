-- ============================================================================
-- V011  Normalize conversations & messages tables to canonical schema
-- ============================================================================
-- Changes:
--   conversations:
--     - Rename participant_1_id → tenant_id, participant_2_id → landlord_id
--     - Add tenant_unread BIT, landlord_unread BIT
--     - Make apartment_id NOT NULL, created_at/updated_at NOT NULL
--     - Rename constraints to FK_Conversation_Tenant, FK_Conversation_Landlord,
--       FK_Conversation_Apartment
--   messages:
--     - Replace content VARCHAR(MAX) → NVARCHAR(2000)
--     - Replace read_by_recipient → is_read, add is_edited
--     - Replace file_url/file_name/file_size → attachment_url NVARCHAR(2048)
--     - Drop read_at, is_deleted columns
--     - Add updated_at DATETIME2 NOT NULL
--     - Make created_at NOT NULL
--     - Use NVARCHAR for message_type
--     - Rename constraints to FK_Message_Conversation, FK_Message_Sender
-- ============================================================================

-- ══════════════════════════════════════════════════════════════════════════════
-- CONVERSATIONS: Column renames and additions
-- ══════════════════════════════════════════════════════════════════════════════

-- 1. Drop old unique constraint so we can rename columns
IF EXISTS (SELECT 1 FROM sys.key_constraints WHERE name = 'uq_conversation_participants_apartment')
    ALTER TABLE conversations DROP CONSTRAINT uq_conversation_participants_apartment;
GO

-- 2. Drop old foreign keys
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_conv_p1')
    ALTER TABLE conversations DROP CONSTRAINT fk_conv_p1;
GO
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_conv_p2')
    ALTER TABLE conversations DROP CONSTRAINT fk_conv_p2;
GO
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_conv_apartment')
    ALTER TABLE conversations DROP CONSTRAINT fk_conv_apartment;
GO

-- 3. Drop old indexes on participant columns
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_conv_p1' AND object_id = OBJECT_ID('conversations'))
    DROP INDEX idx_conv_p1 ON conversations;
GO
IF EXISTS (SELECT 1 FROM sys.indexes WHERE name = 'idx_conv_p2' AND object_id = OBJECT_ID('conversations'))
    DROP INDEX idx_conv_p2 ON conversations;
GO

-- 4. Rename columns
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('conversations') AND name = 'participant_1_id')
    EXEC sp_rename 'conversations.participant_1_id', 'tenant_id', 'COLUMN';
GO
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('conversations') AND name = 'participant_2_id')
    EXEC sp_rename 'conversations.participant_2_id', 'landlord_id', 'COLUMN';
GO

-- 5. Add new unread flag columns
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('conversations') AND name = 'tenant_unread')
    ALTER TABLE conversations ADD tenant_unread BIT NOT NULL DEFAULT 0;
GO
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('conversations') AND name = 'landlord_unread')
    ALTER TABLE conversations ADD landlord_unread BIT NOT NULL DEFAULT 0;
GO

-- 6. Make apartment_id NOT NULL (backfill NULLs if any)
UPDATE conversations SET apartment_id = 0 WHERE apartment_id IS NULL;
GO
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('conversations') AND name = 'apartment_id' AND is_nullable = 1)
    ALTER TABLE conversations ALTER COLUMN apartment_id BIGINT NOT NULL;
GO

-- 7. Make created_at, updated_at NOT NULL
UPDATE conversations SET created_at = GETDATE() WHERE created_at IS NULL;
GO
UPDATE conversations SET updated_at = GETDATE() WHERE updated_at IS NULL;
GO
ALTER TABLE conversations ALTER COLUMN created_at DATETIME2 NOT NULL;
GO
ALTER TABLE conversations ALTER COLUMN updated_at DATETIME2 NOT NULL;
GO

-- 8. Re-add canonical foreign keys
ALTER TABLE conversations ADD
    CONSTRAINT FK_Conversation_Tenant    FOREIGN KEY (tenant_id)    REFERENCES [users](id),
    CONSTRAINT FK_Conversation_Landlord  FOREIGN KEY (landlord_id)  REFERENCES [users](id),
    CONSTRAINT FK_Conversation_Apartment FOREIGN KEY (apartment_id) REFERENCES apartments(id);
GO

-- 9. Re-add indexes with canonical names
CREATE INDEX idx_conv_tenant   ON conversations (tenant_id);
GO
CREATE INDEX idx_conv_landlord ON conversations (landlord_id);
GO

-- 10. Re-add unique constraint with canonical columns
ALTER TABLE conversations ADD CONSTRAINT UQ_Conversation_Tenant_Landlord_Apartment
    UNIQUE (apartment_id, tenant_id, landlord_id);
GO

PRINT 'V011: conversations table normalized.';
GO

-- ══════════════════════════════════════════════════════════════════════════════
-- MESSAGES: Column replacements and additions
-- ══════════════════════════════════════════════════════════════════════════════

-- 1. Drop old foreign keys
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_msg_conversation')
    ALTER TABLE messages DROP CONSTRAINT fk_msg_conversation;
GO
IF EXISTS (SELECT 1 FROM sys.foreign_keys WHERE name = 'fk_msg_sender')
    ALTER TABLE messages DROP CONSTRAINT fk_msg_sender;
GO

-- 2. Add is_read column (from read_by_recipient)
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'is_read')
    ALTER TABLE messages ADD is_read BIT NOT NULL DEFAULT 0;
GO
-- Migrate existing data
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'read_by_recipient')
BEGIN
    UPDATE messages SET is_read = ISNULL(read_by_recipient, 0);
END
GO

-- 3. Add is_edited column
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'is_edited')
    ALTER TABLE messages ADD is_edited BIT NOT NULL DEFAULT 0;
GO
-- Migrate: if edited_at is not null, then is_edited = 1
UPDATE messages SET is_edited = 1 WHERE edited_at IS NOT NULL;
GO

-- 4. Add attachment_url column (from file_url)
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'attachment_url')
    ALTER TABLE messages ADD attachment_url NVARCHAR(2048) NULL;
GO
-- Migrate existing file_url data
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'file_url')
BEGIN
    UPDATE messages SET attachment_url = file_url WHERE file_url IS NOT NULL;
END
GO

-- 5. Add updated_at column
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'updated_at')
    ALTER TABLE messages ADD updated_at DATETIME2 NULL;
GO
UPDATE messages SET updated_at = ISNULL(created_at, GETDATE()) WHERE updated_at IS NULL;
GO
ALTER TABLE messages ALTER COLUMN updated_at DATETIME2 NOT NULL;
GO

-- 6. Make created_at NOT NULL
UPDATE messages SET created_at = GETDATE() WHERE created_at IS NULL;
GO
ALTER TABLE messages ALTER COLUMN created_at DATETIME2 NOT NULL;
GO

-- 7. Change content to NVARCHAR(2000)
ALTER TABLE messages ALTER COLUMN content NVARCHAR(2000) NOT NULL;
GO

-- 8. Change message_type to NVARCHAR(20)
ALTER TABLE messages ALTER COLUMN message_type NVARCHAR(20) NOT NULL;
GO

-- 9. Drop legacy columns
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'read_by_recipient')
    ALTER TABLE messages DROP COLUMN read_by_recipient;
GO
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'read_at')
    ALTER TABLE messages DROP COLUMN read_at;
GO
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'file_url')
    ALTER TABLE messages DROP COLUMN file_url;
GO
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'file_name')
    ALTER TABLE messages DROP COLUMN file_name;
GO
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'file_size')
    ALTER TABLE messages DROP COLUMN file_size;
GO
IF EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID('messages') AND name = 'is_deleted')
    ALTER TABLE messages DROP COLUMN is_deleted;
GO

-- 10. Re-add canonical foreign keys
ALTER TABLE messages ADD
    CONSTRAINT FK_Message_Conversation FOREIGN KEY (conversation_id) REFERENCES conversations(id),
    CONSTRAINT FK_Message_Sender       FOREIGN KEY (sender_id)       REFERENCES [users](id);
GO

PRINT 'V011: messages table normalized.';
GO
