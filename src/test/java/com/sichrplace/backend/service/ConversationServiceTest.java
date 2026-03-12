package com.sichrplace.backend.service;

import com.sichrplace.backend.dto.ConversationDto;
import com.sichrplace.backend.dto.CreateConversationRequest;
import com.sichrplace.backend.dto.MessageDto;
import com.sichrplace.backend.dto.SendMessageRequest;
import com.sichrplace.backend.model.Apartment;
import com.sichrplace.backend.model.Conversation;
import com.sichrplace.backend.model.Message;
import com.sichrplace.backend.model.User;
import com.sichrplace.backend.repository.ApartmentRepository;
import com.sichrplace.backend.repository.ConversationRepository;
import com.sichrplace.backend.repository.MessageRepository;
import com.sichrplace.backend.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("ConversationService — Create, Send, Read, Edit, Unread flags")
class ConversationServiceTest {

    @Mock private ConversationRepository conversationRepository;
    @Mock private MessageRepository messageRepository;
    @Mock private UserRepository userRepository;
    @Mock private ApartmentRepository apartmentRepository;
    @Mock private NotificationService notificationService;

    @InjectMocks private ConversationServiceImpl conversationService;

    private User tenantUser;
    private User landlordUser;
    private Apartment apartment;
    private Conversation conversation;

    @BeforeEach
    void setUp() {
        tenantUser = User.builder()
                .id(1L).email("tenant@example.com").passwordHash("hashed")
                .firstName("Ten").lastName("Ant")
                .role(User.UserRole.TENANT).isActive(true).build();

        landlordUser = User.builder()
                .id(2L).email("landlord@example.com").passwordHash("hashed")
                .firstName("Land").lastName("Lord")
                .role(User.UserRole.LANDLORD).isActive(true).build();

        apartment = Apartment.builder()
                .id(100L).owner(landlordUser).title("Test Wohnung")
                .streetName("Teststraße").houseNumber("1").postalCode("52062").country("DE")
                .city("Aachen").rooms(2).size(new BigDecimal("50"))
                .coldRent(new BigDecimal("500")).warmUtilities(BigDecimal.ZERO)
                .coldUtilities(BigDecimal.ZERO).totalRent(new BigDecimal("500"))
                .deposit(BigDecimal.ZERO).availableFromAt(Instant.now())
                .status(Apartment.ApartmentStatus.AVAILABLE).build();

        conversation = Conversation.builder()
                .id(10L)
                .tenant(tenantUser).landlord(landlordUser).apartment(apartment)
                .tenantUnread(false).landlordUnread(false)
                .lastMessageAt(LocalDateTime.of(2026, 1, 15, 10, 0))
                .createdAt(LocalDateTime.of(2026, 1, 10, 9, 0))
                .updatedAt(LocalDateTime.of(2026, 1, 15, 10, 0))
                .build();
    }

    // ── createOrGetConversation ──────────────────────────────────────

    @Nested
    @DisplayName("createOrGetConversation")
    class CreateOrGet {

        @Test
        @DisplayName("creates new conversation with initial message")
        void createNew() {
            CreateConversationRequest request = CreateConversationRequest.builder()
                    .landlordId(2L).apartmentId(100L)
                    .initialMessage("Hallo, ist die Wohnung noch frei?")
                    .build();

            when(userRepository.findById(1L)).thenReturn(Optional.of(tenantUser));
            when(userRepository.findById(2L)).thenReturn(Optional.of(landlordUser));
            when(apartmentRepository.findById(100L)).thenReturn(Optional.of(apartment));
            when(conversationRepository.findByTenantIdAndLandlordIdAndApartmentId(100L, 1L, 2L))
                    .thenReturn(Optional.empty());
            when(conversationRepository.save(any(Conversation.class)))
                    .thenAnswer(inv -> {
                        Conversation c = inv.getArgument(0);
                        c.setId(10L);
                        return c;
                    });
            when(messageRepository.save(any(Message.class))).thenAnswer(inv -> inv.getArgument(0));

            ConversationDto result = conversationService.createOrGetConversation(1L, request);

            assertNotNull(result);
            assertEquals(1L, result.getTenantId());
            assertEquals(2L, result.getLandlordId());
            assertEquals(100L, result.getApartmentId());
            verify(messageRepository).save(any(Message.class));
            verify(notificationService).createNotification(eq(2L), any(), any(), any(), any());
        }

        @Test
        @DisplayName("returns existing conversation without duplicate")
        void returnExisting() {
            CreateConversationRequest request = CreateConversationRequest.builder()
                    .landlordId(2L).apartmentId(100L).build();

            when(userRepository.findById(1L)).thenReturn(Optional.of(tenantUser));
            when(userRepository.findById(2L)).thenReturn(Optional.of(landlordUser));
            when(apartmentRepository.findById(100L)).thenReturn(Optional.of(apartment));
            when(conversationRepository.findByTenantIdAndLandlordIdAndApartmentId(100L, 1L, 2L))
                    .thenReturn(Optional.of(conversation));

            ConversationDto result = conversationService.createOrGetConversation(1L, request);

            assertEquals(10L, result.getId());
            verify(conversationRepository, never()).save(any());
        }

        @Test
        @DisplayName("rejects conversation with self")
        void selfConversation() {
            CreateConversationRequest request = CreateConversationRequest.builder()
                    .landlordId(1L).apartmentId(100L).build();

            when(userRepository.findById(1L)).thenReturn(Optional.of(tenantUser));

            assertThrows(IllegalStateException.class,
                    () -> conversationService.createOrGetConversation(1L, request));
        }
    }

    // ── sendMessage ──────────────────────────────────────────────────

    @Nested
    @DisplayName("sendMessage")
    class SendMessage {

        @Test
        @DisplayName("tenant sends message, landlordUnread set to true")
        void tenantSendsMessage() {
            SendMessageRequest request = SendMessageRequest.builder()
                    .content("Wann kann ich die Wohnung besichtigen?").build();

            when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));
            when(userRepository.findById(1L)).thenReturn(Optional.of(tenantUser));
            when(messageRepository.save(any(Message.class))).thenAnswer(inv -> {
                Message m = inv.getArgument(0);
                m.setId(1L);
                m.setCreatedAt(LocalDateTime.now());
                return m;
            });
            when(conversationRepository.save(any(Conversation.class))).thenAnswer(inv -> inv.getArgument(0));

            MessageDto result = conversationService.sendMessage(1L, 10L, request);

            assertNotNull(result);
            assertEquals("Wann kann ich die Wohnung besichtigen?", result.getContent());
            assertEquals("TEXT", result.getMessageType());
            assertTrue(conversation.getLandlordUnread());
            assertFalse(conversation.getTenantUnread());
            verify(notificationService).createNotification(eq(2L), any(), any(), any(), any());
        }

        @Test
        @DisplayName("landlord sends message, tenantUnread set to true")
        void landlordSendsMessage() {
            SendMessageRequest request = SendMessageRequest.builder()
                    .content("Samstag 14 Uhr passt.").build();

            when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));
            when(userRepository.findById(2L)).thenReturn(Optional.of(landlordUser));
            when(messageRepository.save(any(Message.class))).thenAnswer(inv -> {
                Message m = inv.getArgument(0);
                m.setId(2L);
                m.setCreatedAt(LocalDateTime.now());
                return m;
            });
            when(conversationRepository.save(any(Conversation.class))).thenAnswer(inv -> inv.getArgument(0));

            MessageDto result = conversationService.sendMessage(2L, 10L, request);

            assertNotNull(result);
            assertTrue(conversation.getTenantUnread());
            assertFalse(conversation.getLandlordUnread());
        }

        @Test
        @DisplayName("non-participant cannot send message")
        void nonParticipantDenied() {
            User other = User.builder().id(99L).email("x@x.com").passwordHash("h")
                    .firstName("O").lastName("O").role(User.UserRole.TENANT).isActive(true).build();

            when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));

            assertThrows(SecurityException.class,
                    () -> conversationService.sendMessage(99L, 10L,
                            SendMessageRequest.builder().content("test").build()));
        }

        @Test
        @DisplayName("sends FILE message with attachmentUrl")
        void fileMessage() {
            SendMessageRequest request = SendMessageRequest.builder()
                    .content("Mein Ausweis")
                    .messageType("FILE")
                    .attachmentUrl("https://docs.sichrplace.de/ausweis.pdf")
                    .build();

            when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));
            when(userRepository.findById(1L)).thenReturn(Optional.of(tenantUser));
            when(messageRepository.save(any(Message.class))).thenAnswer(inv -> {
                Message m = inv.getArgument(0);
                m.setId(3L);
                m.setCreatedAt(LocalDateTime.now());
                return m;
            });
            when(conversationRepository.save(any(Conversation.class))).thenAnswer(inv -> inv.getArgument(0));

            MessageDto result = conversationService.sendMessage(1L, 10L, request);

            assertEquals("FILE", result.getMessageType());
            assertEquals("https://docs.sichrplace.de/ausweis.pdf", result.getAttachmentUrl());
        }
    }

    // ── getConversation ──────────────────────────────────────────────

    @Nested
    @DisplayName("getConversation")
    class GetConversation {

        @Test
        @DisplayName("returns conversation with tenant/landlord info")
        void happyPath() {
            when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));

            ConversationDto result = conversationService.getConversation(1L, 10L);

            assertEquals(10L, result.getId());
            assertEquals("Ten Ant", result.getTenantDisplayName());
            assertEquals("Land Lord", result.getLandlordDisplayName());
            assertEquals("Test Wohnung", result.getApartmentTitle());
            assertEquals("Aachen", result.getApartmentCity());
        }

        @Test
        @DisplayName("non-participant cannot access conversation")
        void nonParticipantDenied() {
            when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));

            assertThrows(SecurityException.class,
                    () -> conversationService.getConversation(99L, 10L));
        }
    }

    // ── getMessages & markAsRead ─────────────────────────────────────

    @Nested
    @DisplayName("getMessages and markConversationAsRead")
    class MessagesAndRead {

        @Test
        @DisplayName("getMessages marks them as read and clears unread flag")
        void getMessagesMarksRead() {
            conversation.setTenantUnread(true);
            Message msg = Message.builder()
                    .id(1L).conversation(conversation).sender(landlordUser)
                    .content("Hallo!").messageType(Message.MessageType.TEXT)
                    .isRead(false).isEdited(false)
                    .createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now())
                    .build();
            Page<Message> page = new PageImpl<>(List.of(msg));

            when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));
            when(messageRepository.markAsReadByConversation(10L, 1L)).thenReturn(1);
            when(conversationRepository.save(any(Conversation.class))).thenAnswer(inv -> inv.getArgument(0));
            when(messageRepository.findByConversationIdOrderByCreatedAtAsc(eq(10L), any(Pageable.class)))
                    .thenReturn(page);

            Page<MessageDto> result = conversationService.getMessages(1L, 10L, PageRequest.of(0, 20));

            assertEquals(1, result.getTotalElements());
            assertFalse(conversation.getTenantUnread());
            verify(messageRepository).markAsReadByConversation(10L, 1L);
        }

        @Test
        @DisplayName("markConversationAsRead returns count and clears flag")
        void markAsRead() {
            conversation.setLandlordUnread(true);
            when(conversationRepository.findById(10L)).thenReturn(Optional.of(conversation));
            when(messageRepository.markAsReadByConversation(10L, 2L)).thenReturn(3);
            when(conversationRepository.save(any(Conversation.class))).thenAnswer(inv -> inv.getArgument(0));

            int count = conversationService.markConversationAsRead(2L, 10L);

            assertEquals(3, count);
            assertFalse(conversation.getLandlordUnread());
        }
    }

    // ── editMessage ──────────────────────────────────────────────────

    @Nested
    @DisplayName("editMessage")
    class EditMessage {

        @Test
        @DisplayName("edits message within 24h window, sets isEdited")
        void happyPath() {
            Message msg = Message.builder()
                    .id(1L).conversation(conversation).sender(tenantUser)
                    .content("Old text").messageType(Message.MessageType.TEXT)
                    .isRead(false).isEdited(false)
                    .createdAt(LocalDateTime.now().minusHours(1))
                    .updatedAt(LocalDateTime.now().minusHours(1))
                    .build();

            when(messageRepository.findById(1L)).thenReturn(Optional.of(msg));
            when(messageRepository.save(any(Message.class))).thenAnswer(inv -> inv.getArgument(0));

            MessageDto result = conversationService.editMessage(1L, 1L, "New text");

            assertEquals("New text", result.getContent());
            assertTrue(result.getIsEdited());
            assertNotNull(result.getEditedAt());
        }

        @Test
        @DisplayName("rejects edit after 24h window")
        void editExpired() {
            Message msg = Message.builder()
                    .id(1L).conversation(conversation).sender(tenantUser)
                    .content("Old text").messageType(Message.MessageType.TEXT)
                    .isRead(false).isEdited(false)
                    .createdAt(LocalDateTime.now().minusHours(25))
                    .updatedAt(LocalDateTime.now().minusHours(25))
                    .build();

            when(messageRepository.findById(1L)).thenReturn(Optional.of(msg));

            assertThrows(IllegalStateException.class,
                    () -> conversationService.editMessage(1L, 1L, "New text"));
        }

        @Test
        @DisplayName("non-sender cannot edit message")
        void nonSenderDenied() {
            Message msg = Message.builder()
                    .id(1L).conversation(conversation).sender(tenantUser)
                    .content("Old text").messageType(Message.MessageType.TEXT)
                    .isRead(false).isEdited(false)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();

            when(messageRepository.findById(1L)).thenReturn(Optional.of(msg));

            assertThrows(SecurityException.class,
                    () -> conversationService.editMessage(2L, 1L, "Hacked!"));
        }
    }
}
