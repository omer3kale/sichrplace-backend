package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.ConversationDto;
import com.sichrplace.backend.dto.CreateConversationRequest;
import com.sichrplace.backend.dto.MessageDto;
import com.sichrplace.backend.dto.SendMessageRequest;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.Conversation;
import com.sichrplace.backend.model.Message;
import com.sichrplace.backend.model.Notification;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.ConversationRepository;
import com.sichrplace.backend.repository.MessageRepository;
import com.sichrplace.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class ConversationServiceImpl implements ConversationService {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final ApartmentRepository apartmentRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public ConversationDto createOrGetConversation(Long userId, CreateConversationRequest request) {
        User tenant = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("Tenant not found"));
        User landlord = userRepository.findById(request.getLandlordId())
                .orElseThrow(() -> new IllegalArgumentException("Landlord not found"));

        if (userId.equals(request.getLandlordId())) {
            throw new IllegalStateException("Cannot create conversation with yourself");
        }

        Apartment apartment = apartmentRepository.findById(request.getApartmentId())
                .orElseThrow(() -> new IllegalArgumentException("Apartment not found"));

        if (!apartment.getOwner().getId().equals(request.getLandlordId())) {
            throw new IllegalArgumentException("Landlord is not the owner of this apartment");
        }

        Optional<Conversation> existing = conversationRepository
                .findByTenantIdAndLandlordIdAndApartmentId(
                        request.getApartmentId(), userId, request.getLandlordId());

        Conversation conversation;
        if (existing.isPresent()) {
            conversation = existing.get();
            log.debug("Returning existing conversation {} between tenant {} and landlord {}",
                    conversation.getId(), userId, request.getLandlordId());
        } else {
            conversation = Conversation.builder()
                    .tenant(tenant)
                    .landlord(landlord)
                    .apartment(apartment)
                    .build();
            conversation = conversationRepository.save(conversation);
            log.info("Created conversation {} between tenant {} and landlord {} for apartment {}",
                    conversation.getId(), userId, request.getLandlordId(), request.getApartmentId());
        }

        // Send initial message if provided
        if (request.getInitialMessage() != null && !request.getInitialMessage().isBlank()) {
            Message msg = Message.builder()
                    .conversation(conversation)
                    .sender(tenant)
                    .content(request.getInitialMessage())
                    .messageType(Message.MessageType.TEXT)
                    .build();
            messageRepository.save(msg);

            conversation.setLastMessageAt(LocalDateTime.now());
            conversation.setLandlordUnread(true);
            conversationRepository.save(conversation);

            notificationService.createNotification(
                    request.getLandlordId(),
                    Notification.NotificationType.MESSAGE_RECEIVED,
                    "Neue Nachricht",
                    tenant.getFirstName() + " hat Ihnen eine Nachricht gesendet",
                    "/conversations/" + conversation.getId()
            );
        }

        return ConversationDto.fromEntity(conversation);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<ConversationDto> getUserConversations(Long userId, Pageable pageable) {
        return conversationRepository.findByParticipant(userId, pageable)
                .map(ConversationDto::fromEntity);
    }

    @Override
    @Transactional(readOnly = true)
    public ConversationDto getConversation(Long userId, Long conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new IllegalArgumentException("Conversation not found"));

        if (!conversation.hasParticipant(userId)) {
            throw new SecurityException("Not authorized to access this conversation");
        }

        return ConversationDto.fromEntity(conversation);
    }

    @Override
    @Transactional
    public Page<MessageDto> getMessages(Long userId, Long conversationId, Pageable pageable) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new IllegalArgumentException("Conversation not found"));

        if (!conversation.hasParticipant(userId)) {
            throw new SecurityException("Not authorized to access this conversation");
        }

        // Mark messages as read when viewing and clear the unread flag
        messageRepository.markAsReadByConversation(conversationId, userId);
        clearUnreadFlag(conversation, userId);

        return messageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId, pageable)
                .map(MessageDto::fromEntity);
    }

    @Override
    @Transactional
    public MessageDto sendMessage(Long userId, Long conversationId, SendMessageRequest request) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new IllegalArgumentException("Conversation not found"));

        if (!conversation.hasParticipant(userId)) {
            throw new SecurityException("Not authorized to send messages in this conversation");
        }

        User sender = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Message message = Message.builder()
                .conversation(conversation)
                .sender(sender)
                .content(request.getContent())
                .messageType(request.getMessageType() != null
                        ? Message.MessageType.valueOf(request.getMessageType())
                        : Message.MessageType.TEXT)
                .attachmentUrl(request.getAttachmentUrl())
                .build();

        Message saved = messageRepository.save(message);

        // Update conversation's last message timestamp and set unread for the other participant
        conversation.setLastMessageAt(LocalDateTime.now());
        setUnreadForRecipient(conversation, userId);
        conversationRepository.save(conversation);

        // Notify the other participant
        User recipient = conversation.otherParticipant(userId);
        notificationService.createNotification(
                recipient.getId(),
                Notification.NotificationType.MESSAGE_RECEIVED,
                "Neue Nachricht",
                sender.getFirstName() + " hat Ihnen eine Nachricht gesendet",
                "/conversations/" + conversationId
        );

        log.info("User {} sent message in conversation {}", userId, conversationId);
        return MessageDto.fromEntity(saved);
    }

    @Override
    @Transactional
    public MessageDto editMessage(Long userId, Long messageId, String newContent) {
        Message message = messageRepository.findById(messageId)
                .orElseThrow(() -> new IllegalArgumentException("Message not found"));

        if (!message.getSender().getId().equals(userId)) {
            throw new SecurityException("Not authorized to edit this message");
        }

        // 24-hour edit window
        if (message.getCreatedAt().plus(Duration.ofHours(24)).isBefore(LocalDateTime.now())) {
            throw new IllegalStateException("Messages can only be edited within 24 hours");
        }

        message.setContent(newContent);
        message.setIsEdited(true);
        message.setEditedAt(LocalDateTime.now());

        Message saved = messageRepository.save(message);
        log.info("User {} edited message {}", userId, messageId);
        return MessageDto.fromEntity(saved);
    }

    @Override
    @Transactional
    public int markConversationAsRead(Long userId, Long conversationId) {
        Conversation conversation = conversationRepository.findById(conversationId)
                .orElseThrow(() -> new IllegalArgumentException("Conversation not found"));

        if (!conversation.hasParticipant(userId)) {
            throw new SecurityException("Not authorized to access this conversation");
        }

        int count = messageRepository.markAsReadByConversation(conversationId, userId);
        clearUnreadFlag(conversation, userId);
        return count;
    }

    @Override
    @Transactional(readOnly = true)
    public long getTotalUnreadCount(Long userId) {
        return messageRepository.countTotalUnread(userId);
    }

    // ── Helpers ──────────────────────────────────────────────────────

    private void setUnreadForRecipient(Conversation conversation, Long senderId) {
        if (conversation.getTenant().getId().equals(senderId)) {
            conversation.setLandlordUnread(true);
        } else {
            conversation.setTenantUnread(true);
        }
    }

    private void clearUnreadFlag(Conversation conversation, Long readerId) {
        if (conversation.getTenant().getId().equals(readerId)) {
            conversation.setTenantUnread(false);
        } else {
            conversation.setLandlordUnread(false);
        }
        conversationRepository.save(conversation);
    }
}
