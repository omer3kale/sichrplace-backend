package com.sichrplace.backend.config;

import com.sichrplace.backend.model.*;
import com.sichrplace.backend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Seeds the database with synthetic "workplace" data on first startup.
 * <p>
 * Active only when the {@code beta-mssql}, {@code local-mssql}, or {@code h2} profile is set.
 * The runner checks whether the {@code users} table is empty — if it already
 * contains rows, seeding is skipped (idempotent).
 * <p>
 * <strong>Teaching note:</strong> This class uses Spring's {@link CommandLineRunner}
 * interface, which Spring Boot invokes after the application context is fully
 * initialised.  The {@link Profile} annotation limits it to non-production
 * profiles, so it can never accidentally run against the real database.
 */
@Component
@Profile({"beta-mssql", "local-mssql", "h2"})
@Order(1)
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ApartmentRepository apartmentRepository;
    private final ListingRepository listingRepository;
    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final ViewingRequestRepository viewingRequestRepository;
    private final ViewingRequestTransitionRepository transitionRepository;
    private final SavedSearchRepository savedSearchRepository;
    private final ReviewRepository reviewRepository;
    private final FavoriteRepository favoriteRepository;
    private final NotificationRepository notificationRepository;
    private final BookingApplicationRepository bookingApplicationRepository;
    private final PaymentRepository paymentRepository;
    private final PasswordEncoder passwordEncoder;

    /** Shared password for every seed account. */
    private static final String SEED_PASSWORD = "password123";

    @Override
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("DataSeeder: database already contains users – skipping seed.");
            return;
        }

        log.info("DataSeeder: populating SichrPlace workplace seed data …");

        // ── Users ────────────────────────────────────────────────────
        String encodedPw = passwordEncoder.encode(SEED_PASSWORD);

        User admin = userRepository.save(User.builder()
                .email("admin@sichrplace.com").passwordHash(encodedPw)
                .firstName("Admin").lastName("SichrPlace")
                .bio("Platform administrator for SichrPlace.")
                .role(User.UserRole.ADMIN).emailVerified(true)
                .city("Aachen").country("DE")
                .isActive(true).build());

        User alice = userRepository.save(User.builder()
                .email("alice.tutor@rwth-aachen.de").passwordHash(encodedPw)
                .firstName("Alice").lastName("Schmidt")
                .bio("SE tutor at RWTH Aachen. Rents two apartments near the university.")
                .phone("+49 241 555 0001")
                .role(User.UserRole.LANDLORD).emailVerified(true)
                .city("Aachen").country("DE")
                .isActive(true).build());

        User bob = userRepository.save(User.builder()
                .email("bob.landlord@gmail.com").passwordHash(encodedPw)
                .firstName("Bob").lastName("Mueller")
                .bio("Private landlord offering student housing in Aachen city centre.")
                .phone("+49 241 555 0002")
                .role(User.UserRole.LANDLORD).emailVerified(true)
                .city("Aachen").country("DE")
                .isActive(true).build());

        User charlie = userRepository.save(User.builder()
                .email("charlie.student@rwth-aachen.de").passwordHash(encodedPw)
                .firstName("Charlie").lastName("Weber")
                .bio("MSc Informatik student at RWTH, looking for a flat near campus.")
                .phone("+49 176 555 1001")
                .role(User.UserRole.TENANT).emailVerified(true)
                .city("Aachen").country("DE")
                .isActive(true).build());

        User diana = userRepository.save(User.builder()
                .email("diana.student@rwth-aachen.de").passwordHash(encodedPw)
                .firstName("Diana").lastName("Fischer")
                .bio("BSc SE student starting her thesis. Searching for a quiet WG-Zimmer.")
                .phone("+49 176 555 1002")
                .role(User.UserRole.TENANT).emailVerified(true)
                .city("Aachen").country("DE")
                .isActive(true).build());

        User erik = userRepository.save(User.builder()
                .email("erik.student@rwth-aachen.de").passwordHash(encodedPw)
                .firstName("Erik").lastName("Braun")
                .bio("Erasmus exchange student from Sweden, here for two semesters.")
                .phone("+49 176 555 1003")
                .role(User.UserRole.TENANT).emailVerified(false)
                .city("Aachen").country("DE")
                .isActive(true).build());

        log.info("  ✓ 6 users created");

        // ── Apartments ───────────────────────────────────────────────
        Apartment ponttor = apartmentRepository.save(Apartment.builder()
                .owner(alice).title("Gemütliche 2-Zimmer-Wohnung am Ponttor")
                .description("Helle, renovierte Wohnung direkt am Ponttor, 5 Min. zur RWTH. "
                        + "Einbauküche, Holzdielen, ruhiger Innenhof.")
                .streetName("Pontstraße").houseNumber("42")
                .city("Aachen").postalCode("52062").stateName("Nordrhein-Westfalen").country("DE")
                .coldRent(new BigDecimal("520.00")).warmUtilities(new BigDecimal("60.00"))
                .coldUtilities(new BigDecimal("40.00")).totalRent(new BigDecimal("620.00"))
                .deposit(new BigDecimal("1560.00"))
                .rooms(2).size(new BigDecimal("55.00")).floor(2).totalFloors(4)
                .furnished(true).petsAllowed(false).parkingAvailable(false)
                .elevator(true).balcony(true)
                .utilities("[\"WiFi\",\"Waschmaschine\",\"Einbauküche\",\"Keller\"]")
                .availableFromAt(Instant.parse("2026-04-01T00:00:00Z"))
                .status(Apartment.ApartmentStatus.AVAILABLE).build());

        Apartment lousberg = apartmentRepository.save(Apartment.builder()
                .owner(alice).title("Helles Studio am Lousberg")
                .description("Kompaktes Apartment mit Blick über Aachen. Ideal für Einzelpersonen. Möbliert.")
                .streetName("Lousbergstraße").houseNumber("18")
                .city("Aachen").postalCode("52064").stateName("Nordrhein-Westfalen").country("DE")
                .coldRent(new BigDecimal("350.00")).warmUtilities(new BigDecimal("60.00"))
                .coldUtilities(new BigDecimal("40.00")).totalRent(new BigDecimal("450.00"))
                .deposit(new BigDecimal("1050.00"))
                .rooms(1).size(new BigDecimal("28.00")).floor(3).totalFloors(5)
                .furnished(true).petsAllowed(false).parkingAvailable(true)
                .elevator(false).balcony(false)
                .utilities("[\"WiFi\",\"Möbliert\",\"Stellplatz\",\"Keller\"]")
                .availableFromAt(Instant.parse("2026-03-01T00:00:00Z"))
                .status(Apartment.ApartmentStatus.AVAILABLE).build());

        Apartment wgZimmer = apartmentRepository.save(Apartment.builder()
                .owner(bob).title("WG-Zimmer nahe RWTH Informatikzentrum")
                .description("Zimmer in einer 3er-WG, nur 3 Gehminuten vom Informatikzentrum. "
                        + "Großes Wohnzimmer wird geteilt. Waschmaschine im Keller.")
                .streetName("Ahornstraße").houseNumber("17")
                .city("Aachen").postalCode("52074").stateName("Nordrhein-Westfalen").country("DE")
                .coldRent(new BigDecimal("300.00")).warmUtilities(new BigDecimal("50.00"))
                .coldUtilities(new BigDecimal("30.00")).totalRent(new BigDecimal("380.00"))
                .deposit(new BigDecimal("900.00"))
                .rooms(1).size(new BigDecimal("16.00")).floor(1).totalFloors(3)
                .furnished(false).petsAllowed(true).parkingAvailable(false)
                .elevator(false).balcony(false)
                .utilities("[\"WiFi\",\"Gemeinschaftsküche\",\"Waschmaschine\"]")
                .availableFromAt(Instant.parse("2026-02-15T00:00:00Z"))
                .status(Apartment.ApartmentStatus.AVAILABLE).build());

        Apartment mitte = apartmentRepository.save(Apartment.builder()
                .owner(bob).title("Moderne 1-Zimmer-Wohnung Aachen Mitte")
                .description("Neubau-Apartment im Stadtzentrum, barrierefrei. "
                        + "Fußbodenheizung, Einbauküche, TG-Stellplatz optional.")
                .streetName("Markt").houseNumber("5")
                .city("Aachen").postalCode("52062").stateName("Nordrhein-Westfalen").country("DE")
                .coldRent(new BigDecimal("580.00")).warmUtilities(new BigDecimal("80.00"))
                .coldUtilities(new BigDecimal("60.00")).totalRent(new BigDecimal("720.00"))
                .deposit(new BigDecimal("1740.00"))
                .rooms(1).size(new BigDecimal("38.00")).floor(4).totalFloors(6)
                .furnished(true).petsAllowed(false).parkingAvailable(true)
                .elevator(true).balcony(true).wheelchairAccessible(true)
                .utilities("[\"WiFi\",\"Einbauküche\",\"Fußbodenheizung\",\"Tiefgarage\",\"Balkon\"]")
                .availableFromAt(Instant.parse("2026-05-01T00:00:00Z"))
                .status(Apartment.ApartmentStatus.PENDING).build());

        log.info("  ✓ 4 apartments created");

        // ── Listings ─────────────────────────────────────────────────
        listingRepository.save(Listing.builder()
                .title("Gemütliche 2-Zimmer-Wohnung am Ponttor")
                .description("Helle, renovierte Wohnung direkt am Ponttor.")
                .city("Aachen").district("Ponttor")
                .monthlyRent(new BigDecimal("620.00"))
                .sizeSquareMeters(55.0).furnished(true)
                .availableFrom(LocalDate.of(2026, 4, 1))
                .ownerId(alice.getId()).build());

        listingRepository.save(Listing.builder()
                .title("WG-Zimmer nahe RWTH Informatikzentrum")
                .description("Zimmer in einer 3er-WG, 3 Min. zum IZ.")
                .city("Aachen").district("Hörn")
                .monthlyRent(new BigDecimal("380.00"))
                .sizeSquareMeters(16.0).furnished(false)
                .availableFrom(LocalDate.of(2026, 2, 15))
                .ownerId(bob.getId()).build());

        log.info("  ✓ 2 listings created");

        // ── Conversations ────────────────────────────────────────────
        Conversation conv1 = conversationRepository.save(Conversation.builder()
                .apartment(ponttor).tenant(charlie).landlord(alice)
                .lastMessageAt(LocalDateTime.of(2025, 11, 12, 15, 45)).build());

        Conversation conv2 = conversationRepository.save(Conversation.builder()
                .apartment(wgZimmer).tenant(diana).landlord(bob)
                .lastMessageAt(LocalDateTime.of(2025, 11, 15, 18, 20)).build());

        Conversation conv3 = conversationRepository.save(Conversation.builder()
                .apartment(lousberg).tenant(erik).landlord(alice)
                .lastMessageAt(LocalDateTime.of(2025, 11, 18, 20, 10)).build());

        log.info("  ✓ 3 conversations created");

        // ── Messages ─────────────────────────────────────────────────
        // Conv 1: Charlie ↔ Alice
        saveMsg(conv1, charlie, "Hallo Frau Schmidt, ist die Wohnung am Ponttor noch verfügbar? Ich studiere Informatik an der RWTH und suche ab April.",
                true);
        saveMsg(conv1, alice, "Hallo Charlie! Ja, die Wohnung ist noch frei. Möchtest du einen Besichtigungstermin vereinbaren?",
                true);
        saveMsg(conv1, charlie, "Sehr gerne! Passt Samstag um 14 Uhr?",
                true);
        saveMsg(conv1, alice, "Perfekt, Samstag 14 Uhr passt mir. Bis dann!",
                true);
        saveMsg(conv1, charlie, "Danke! Ich freue mich. Muss ich etwas mitbringen?",
                false);

        // Conv 2: Diana ↔ Bob
        saveMsg(conv2, diana, "Hi Bob, ich interessiere mich für das WG-Zimmer in der Ahornstraße. Wie ist die WG-Atmosphäre?",
                true);
        saveMsg(conv2, bob, "Hi Diana! Die WG ist super – zwei Informatik-Studenten, sehr ruhig unter der Woche, am Wochenende wird auch mal gekocht. Komm gerne vorbei!",
                true);
        saveMsg(conv2, diana, "Das klingt toll! Kann ich Mittwoch Nachmittag kommen?",
                true);
        saveMsg(conv2, bob, "Mittwoch 15 Uhr? Die anderen Mitbewohner sind dann auch da.",
                false);

        // Conv 3: Erik ↔ Alice
        saveMsg(conv3, erik, "Hello! I am an Erasmus student from Sweden. Is the studio at Lousberg available for two semesters starting March?",
                true);
        saveMsg(conv3, alice, "Hi Erik, welcome to Aachen! Yes, the studio is available from March. The minimum lease is 6 months, so two semesters works perfectly.",
                true);
        saveMsg(conv3, erik, "Great! Can I schedule a viewing this weekend?",
                false);

        // FILE message example
        messageRepository.save(Message.builder()
                .conversation(conv1).sender(charlie)
                .content("Hier ist mein Studentenausweis.")
                .messageType(Message.MessageType.FILE)
                .attachmentUrl("https://docs.sichrplace.de/ausweis-charlie.pdf")
                .isRead(true).build());

        log.info("  ✓ 13 messages created");

        // ── Viewing Requests ─────────────────────────────────────────
        ViewingRequest vr1 = viewingRequestRepository.save(ViewingRequest.builder()
                .apartment(ponttor).tenant(charlie)
                .proposedDateTime(LocalDateTime.of(2025, 11, 16, 14, 0))
                .message("Ich möchte die Wohnung gerne am Samstag besichtigen.")
                .status(ViewingRequest.ViewingStatus.CONFIRMED)
                .respondedAt(LocalDateTime.of(2025, 11, 11, 9, 30))
                .confirmedDateTime(LocalDateTime.of(2025, 11, 16, 14, 0))
                .build());

        ViewingRequest vr2 = viewingRequestRepository.save(ViewingRequest.builder()
                .apartment(wgZimmer).tenant(diana)
                .proposedDateTime(LocalDateTime.of(2025, 11, 20, 15, 0))
                .message("Mittwoch Nachmittag wäre ideal für mich.")
                .status(ViewingRequest.ViewingStatus.PENDING).build());

        ViewingRequest vr3 = viewingRequestRepository.save(ViewingRequest.builder()
                .apartment(lousberg).tenant(erik)
                .proposedDateTime(LocalDateTime.of(2025, 11, 23, 11, 0))
                .message("Weekend viewing if possible, please.")
                .status(ViewingRequest.ViewingStatus.PENDING).build());

        log.info("  ✓ 3 viewing requests created");

        // ── Viewing Request Transitions ──────────────────────────────
        // VR 1 (Charlie → Ponttor): PENDING → CONFIRMED
        transitionRepository.save(ViewingRequestTransition.builder()
                .viewingRequest(vr1).fromStatus(null)
                .toStatus("PENDING").changedBy(charlie)
                .changedAt(LocalDateTime.of(2025, 11, 10, 10, 0))
                .reason("Viewing request created").build());
        transitionRepository.save(ViewingRequestTransition.builder()
                .viewingRequest(vr1).fromStatus("PENDING")
                .toStatus("CONFIRMED").changedBy(alice)
                .changedAt(LocalDateTime.of(2025, 11, 11, 9, 30))
                .build());

        // VR 2 (Diana → WG-Zimmer): only initial PENDING
        transitionRepository.save(ViewingRequestTransition.builder()
                .viewingRequest(vr2).fromStatus(null)
                .toStatus("PENDING").changedBy(diana)
                .changedAt(LocalDateTime.of(2025, 11, 14, 16, 0))
                .reason("Viewing request created").build());

        // VR 3 (Erik → Lousberg): only initial PENDING
        transitionRepository.save(ViewingRequestTransition.builder()
                .viewingRequest(vr3).fromStatus(null)
                .toStatus("PENDING").changedBy(erik)
                .changedAt(LocalDateTime.of(2025, 11, 17, 12, 0))
                .reason("Viewing request created").build());

        log.info("  ✓ 4 viewing request transitions created");

        // ── Booking Applications (Mietanfragen) ─────────────────────
        BookingApplication bookingCharlie = bookingApplicationRepository.save(BookingApplication.builder()
                .apartment(ponttor).tenant(charlie)
                .preferredMoveInDate(LocalDate.of(2026, 1, 1))
                .preferredMoveOutDate(LocalDate.of(2027, 12, 31))
                .reason("Ich studiere ab Januar an der RWTH und suche eine ruhige Wohnung in der Nähe.")
                .habits("Nichtraucher, keine Haustiere, ruhig")
                .occupation("Student – RWTH Aachen, Informatik")
                .monthlyIncome(new BigDecimal("950.00"))
                .netMonthlyIncome(new BigDecimal("950.00"))
                .payer("PARENTS")
                .documentUrls("[\"https://docs.sichrplace.de/schufa-charlie.pdf\"]")
                .status(BookingApplication.BookingApplicationStatus.SUBMITTED)
                .build());

        BookingApplication bookingDiana = bookingApplicationRepository.save(BookingApplication.builder()
                .apartment(wgZimmer).tenant(diana)
                .preferredMoveInDate(LocalDate.of(2026, 2, 1))
                .reason("Suche ein WG-Zimmer für mein Praxissemester in Aachen.")
                .habits("Gesellig, koche gerne, Frühaufsteherin")
                .occupation("Studentin – FH Aachen, Wirtschaftsingenieurwesen")
                .monthlyIncome(new BigDecimal("1200.00"))
                .netMonthlyIncome(new BigDecimal("1050.00"))
                .payer("SELF")
                .documentUrls("[]")
                .status(BookingApplication.BookingApplicationStatus.UNDER_REVIEW)
                .screeningStatus(BookingApplication.ScreeningStatus.PENDING)
                .affordabilityRatio(new BigDecimal("0.3810"))
                .build());

        BookingApplication bookingErik = bookingApplicationRepository.save(BookingApplication.builder()
                .apartment(lousberg).tenant(erik)
                .preferredMoveInDate(LocalDate.of(2026, 3, 15))
                .preferredMoveOutDate(LocalDate.of(2026, 9, 15))
                .reason("6-month exchange semester at RWTH.")
                .habits("Non-smoker, tidy, quiet")
                .occupation("Exchange student – TU Munich → RWTH Aachen")
                .monthlyIncome(new BigDecimal("800.00"))
                .netMonthlyIncome(new BigDecimal("800.00"))
                .payer("EMPLOYER")
                .documentUrls("[\"https://docs.sichrplace.de/enrollment-erik.pdf\",\"https://docs.sichrplace.de/schufa-erik.pdf\"]")
                .status(BookingApplication.BookingApplicationStatus.APPROVED)
                .screeningStatus(BookingApplication.ScreeningStatus.PASSED)
                .screeningScore(85)
                .screeningUpdatedAt(LocalDateTime.of(2026, 1, 20, 14, 30))
                .affordabilityRatio(new BigDecimal("0.6250"))
                .reviewedAt(LocalDateTime.of(2026, 1, 22, 10, 0))
                .build());

        log.info("  ✓ 3 booking applications created");

        // ── Payments (Zahlungen) ─────────────────────────────────────
        // Erik's APPROVED booking → Kaution (deposit) – completed via Stripe
        paymentRepository.save(Payment.builder()
                .booking(bookingErik).payer(erik)
                .grossAmount(new BigDecimal("1000.00"))
                .netAmount(new BigDecimal("971.00"))   // 1000 − 2.9 % platform fee
                .currency("EUR")
                .paymentType(Payment.PaymentType.DEPOSIT)
                .paymentMethod(Payment.PaymentMethod.STRIPE)
                .stripePaymentIntentId("pi_seed_erik_deposit")
                .transactionId("txn_seed_erik_deposit")
                .status(Payment.PaymentStatus.COMPLETED)
                .paidAt(LocalDateTime.of(2026, 2, 1, 9, 15))
                .build());

        // Erik's APPROVED booking → first month's rent – processing via PayPal
        paymentRepository.save(Payment.builder()
                .booking(bookingErik).payer(erik)
                .grossAmount(new BigDecimal("500.00"))
                .netAmount(new BigDecimal("485.50"))   // 500 − 2.9 % platform fee
                .currency("EUR")
                .paymentType(Payment.PaymentType.FIRST_MONTH_RENT)
                .paymentMethod(Payment.PaymentMethod.PAYPAL)
                .paypalOrderId("pp_seed_erik_rent")
                .status(Payment.PaymentStatus.PROCESSING)
                .build());

        log.info("  ✓ 2 payments created");

        // ── Saved Searches ───────────────────────────────────────────
        savedSearchRepository.save(SavedSearch.builder()
                .user(charlie).name("Ponttor unter 650€")
                .filterJson("{\"city\":\"Aachen\",\"postalCode\":\"52062\",\"maxPrice\":650,\"furnished\":true}")
                .isActive(true).matchCount(0).build());

        savedSearchRepository.save(SavedSearch.builder()
                .user(diana).name("WG-Zimmer Aachen")
                .filterJson("{\"city\":\"Aachen\",\"maxPrice\":400,\"minRooms\":1,\"petsAllowed\":true}")
                .isActive(true).matchCount(0).build());

        log.info("  ✓ 2 saved searches created");

        // ── Reviews ──────────────────────────────────────────────────
        reviewRepository.save(Review.builder()
                .apartment(ponttor).reviewer(charlie).rating(5)
                .title("Perfekte Lage für Studenten")
                .content("Die Wohnung liegt direkt am Ponttor – man ist in 5 Minuten an der RWTH. "
                        + "Die Vermieterin ist sehr freundlich und reagiert schnell.")
                .cleanliness(5).accuracy(4).communication(5).location(5).valueForMoney(4)
                .booking(bookingCharlie).isPublished(true).isVerifiedTenant(true)
                .build());

        reviewRepository.save(Review.builder()
                .apartment(ponttor).reviewer(diana).rating(4)
                .title("Sehr schöne Wohnung")
                .content("Meine Freundin hat hier gewohnt. Tolle Einbauküche und netter Innenhof.")
                .cleanliness(4).accuracy(4).communication(4).location(5).valueForMoney(4)
                .isPublished(true).isVerifiedTenant(false)
                .build());

        reviewRepository.save(Review.builder()
                .apartment(wgZimmer).reviewer(charlie).rating(4)
                .title("Gute WG, nette Mitbewohner")
                .content("Ich habe mich bei der Besichtigung direkt wohlgefühlt. "
                        + "Die Mitbewohner sind entspannt und das Zimmer ist okay für den Preis.")
                .cleanliness(3).accuracy(4).communication(4).location(5).valueForMoney(4)
                .isPublished(false).isVerifiedTenant(false)
                .build());

        log.info("  ✓ 3 reviews created");

        // ── Favorites ────────────────────────────────────────────────
        favoriteRepository.save(Favorite.builder().user(charlie).apartment(ponttor).build());
        favoriteRepository.save(Favorite.builder().user(charlie).apartment(wgZimmer).build());
        favoriteRepository.save(Favorite.builder().user(diana).apartment(wgZimmer).build());
        favoriteRepository.save(Favorite.builder().user(erik).apartment(lousberg).build());
        favoriteRepository.save(Favorite.builder().user(diana).apartment(mitte).build());

        log.info("  ✓ 5 favorites created");

        // ── Notifications ────────────────────────────────────────────
        notificationRepository.save(Notification.builder()
                .recipient(charlie).notificationType(Notification.NotificationType.VIEWING_APPROVED)
                .title("Besichtigungstermin bestätigt")
                .message("Ihr Termin für \"Gemütliche 2-Zimmer-Wohnung am Ponttor\" wurde bestätigt: Sa 16. Nov, 14:00 Uhr.")
                .actionUrl("/viewings/1")
                .isRead(true).readAt(LocalDateTime.of(2025, 11, 12, 10, 0))
                .build());

        notificationRepository.save(Notification.builder()
                .recipient(alice).notificationType(Notification.NotificationType.VIEWING_REQUEST_RECEIVED)
                .title("Neue Besichtigungsanfrage")
                .message("Charlie Weber möchte Ihre Wohnung \"Gemütliche 2-Zimmer-Wohnung am Ponttor\" besichtigen.")
                .actionUrl("/viewings/1")
                .isRead(true).readAt(LocalDateTime.of(2025, 11, 10, 15, 0))
                .build());

        notificationRepository.save(Notification.builder()
                .recipient(alice).notificationType(Notification.NotificationType.MESSAGE_RECEIVED)
                .title("Neue Nachricht von Erik Braun")
                .message("Erik Braun hat Ihnen eine Nachricht zum \"Helles Studio am Lousberg\" geschrieben.")
                .actionUrl("/messages/" + conv3.getId())
                .build());

        notificationRepository.save(Notification.builder()
                .recipient(admin).notificationType(Notification.NotificationType.SYSTEM_ANNOUNCEMENT)
                .title("Willkommen bei SichrPlace")
                .message("Das MSSQL-Beta-System wurde erfolgreich eingerichtet. Alle Seed-Daten sind geladen.")
                .actionUrl("/")
                .build());

        notificationRepository.save(Notification.builder()
                .recipient(diana).notificationType(Notification.NotificationType.FAVORITE_UPDATED)
                .title("Aktualisierung einer Merkliste")
                .message("Die Wohnung \"Moderne 1-Zimmer-Wohnung Aachen Mitte\" hat neue Informationen.")
                .actionUrl("/apartments/" + mitte.getId())
                .build());

        log.info("  ✓ 5 notifications created");

        log.info("═══════════════════════════════════════════════════════");
        log.info("  SichrPlace workplace seed complete! (13 tables)");
        log.info("  Login with any seed account: password123");
        log.info("═══════════════════════════════════════════════════════");
    }

    // ── Helper ───────────────────────────────────────────────────────

    private void saveMsg(Conversation conv, User sender, String content, boolean read) {
        Message msg = Message.builder()
                .conversation(conv).sender(sender).content(content)
                .messageType(Message.MessageType.TEXT)
                .isRead(read)
                .build();
        messageRepository.save(msg);
    }
}
