package com.sichrplace.backend.dto;

import com.sichrplace.backend.model.Message;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageDto {
    private Long id;
    private Long conversationId;
    private Long senderId;
    private String senderName;
    private String content;
    private String messageType;
    private String attachmentUrl;
    private Boolean isRead;
    private Boolean isEdited;
    private LocalDateTime editedAt;
    private LocalDateTime createdAt;

    public static MessageDto fromEntity(Message m) {
        return MessageDto.builder()
                .id(m.getId())
                .conversationId(m.getConversation().getId())
                .senderId(m.getSender().getId())
                .senderName(m.getSender().getFirstName() + " " + m.getSender().getLastName())
                .content(m.getContent())
                .messageType(m.getMessageType().name())
                .attachmentUrl(m.getAttachmentUrl())
                .isRead(m.getIsRead())
                .isEdited(m.getIsEdited())
                .editedAt(m.getEditedAt())
                .createdAt(m.getCreatedAt())
                .build();
    }
}
