import { useParams } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import ApartmentDetailHeader from '../components/apartment-detail/ApartmentDetailHeader';
import ImageGallery from '../components/apartment-detail/ImageGallery';
import ApartmentMainInfoCard from '../components/apartment-detail/ApartmentMainInfoCard';
import IncludedInPriceBlock from '../components/apartment-detail/IncludedInPriceBlock';
import KeyFeaturesSummary from '../components/apartment-detail/KeyFeaturesSummary';
import AmenitiesBlock from '../components/apartment-detail/AmenitiesBlock';
import DescriptionsBlock from '../components/apartment-detail/DescriptionsBlock';
import AvailabilityRulesBlock from '../components/apartment-detail/AvailabilityRulesBlock';
import LandlordSidebar from '../components/apartment-detail/LandlordSidebar';
import { useApartment } from '../hooks/useApartment';

/**
 * ApartmentDetailPage — full apartment detail view.
 *
 * Migrated from: legacy offer.html in the SichrSpace repo.
 * Route: /apartments/:id
 * Auth: public (no login required to view listings)
 *
 * Architecture:
 *   ┌─ ApartmentDetailPage ─────────────────────────────────────────┐
 *   │  ├─ ApartmentDetailHeader (breadcrumb + Offer ID)             │
 *   │  ├─ Two-column layout:                                        │
 *   │  │  ├─ Left column (detail content)                           │
 *   │  │  │  ├─ ImageGallery                                        │
 *   │  │  │  ├─ ApartmentMainInfoCard                               │
 *   │  │  │  ├─ IncludedInPriceBlock                                │
 *   │  │  │  ├─ KeyFeaturesSummary                                  │
 *   │  │  │  ├─ AmenitiesBlock                                      │
 *   │  │  │  ├─ DescriptionsBlock                                   │
 *   │  │  │  └─ AvailabilityRulesBlock                              │
 *   │  │  └─ Right column (sidebar)                                 │
 *   │  │     └─ LandlordSidebar (landlord info + CTAs)              │
 *   │                                                                │
 *   │  useApartment(id) — reads route param → GET /api/apartments/{id} → state
 *   └──────────────────────────────────────────────────────────────┘
 *
 * Teaching note: this page is a pure composition layer.
 *   It owns NO state management. All data comes from the hook.
 *   All business logic (price derivation, amenity filtering) lives
 *   in the subcomponents.
 */
export default function ApartmentDetailPage() {
  const { id } = useParams<{ id: string }>();
  const apartmentId = id ? parseInt(id, 10) : 0;

  const { apartment, isLoading, error, isNotFound, refetch } = useApartment(apartmentId);

  // ──────────────────────────────────────────────────────────────────────────
  // Error States
  // ──────────────────────────────────────────────────────────────────────────

  if (isNotFound) {
    return (
      <>
        <Header />
        <main className="apartment-detail-page apartment-detail-page--error">
          <div className="error-container">
            <h1>Apartment Not Found</h1>
            <p>The apartment you're looking for doesn't exist or has been removed.</p>
            <a href="/apartments" className="back-link">
              ← Back to Apartments
            </a>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  if (error) {
    return (
      <>
        <Header />
        <main className="apartment-detail-page apartment-detail-page--error">
          <div className="error-container">
            <h1>Unable to Load Apartment</h1>
            <p>Something went wrong while loading the apartment details. Please try again.</p>
            <button onClick={refetch} className="retry-button">
              Retry
            </button>
            <a href="/apartments" className="back-link">
              ← Back to Apartments
            </a>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Loading State
  // ──────────────────────────────────────────────────────────────────────────

  if (isLoading || !apartment) {
    return (
      <>
        <Header />
        <main className="apartment-detail-page apartment-detail-page--loading">
          <div className="loading-container">
            <div className="skeleton skeleton--header" />
            <div className="skeleton skeleton--image-large" />
            <div className="skeleton skeleton--text" />
            <div className="skeleton skeleton--text" />
          </div>
        </main>
        <Footer />
      </>
    );
  }

  // ──────────────────────────────────────────────────────────────────────────
  // Success State
  // ──────────────────────────────────────────────────────────────────────────

  return (
    <>
      <Header />
      <ApartmentDetailHeader
        id={apartment.id}
        title={apartment.title}
        city={apartment.city}
        propertyType={apartment.propertyType}
        status={apartment.status}
      />

      <main className="apartment-detail-page">
        <div className="detail-layout">
          {/* Left Column: Main Detail Content */}
          <div className="detail-column detail-column--left">
            <ImageGallery
              imageUrls={apartment.imageUrls}
              title={apartment.title}
            />

            <ApartmentMainInfoCard
              title={apartment.title}
              streetName={apartment.streetName}
              houseNumber={apartment.houseNumber}
              postalCode={apartment.postalCode}
              city={apartment.city}
              totalRent={apartment.totalRent}
              coldRent={apartment.coldRent}
              warmUtilities={apartment.warmUtilities}
              deposit={apartment.deposit}
              additionalCosts={apartment.additionalCosts}
            />

            <IncludedInPriceBlock
              warmUtilities={apartment.warmUtilities}
              wifi={apartment.wifi}
              cleaningService={apartment.cleaningService}
              tvFee={apartment.tvFee}
            />

            <KeyFeaturesSummary
              propertyType={apartment.propertyType}
              size={apartment.size}
              rooms={apartment.rooms}
              singleBeds={apartment.singleBeds}
              doubleBeds={apartment.doubleBeds}
              maxPersons={apartment.maxPersons}
              furnished={apartment.furnished}
              floor={apartment.floor}
            />

            <AmenitiesBlock
              wifi={apartment.wifi}
              washingMachine={apartment.washingMachine}
              dryer={apartment.dryer}
              dishwasher={apartment.dishwasher}
              tv={apartment.tv}
              kitchen={apartment.kitchen}
              airConditioning={apartment.airConditioning}
              heating={apartment.heating}
              privateBathroom={apartment.privateBathroom}
              cleaningService={apartment.cleaningService}
              elevator={apartment.elevator}
              petsAllowed={apartment.petsAllowed}
              smokingAllowed={apartment.smokingAllowed}
              parkingAvailable={apartment.parkingAvailable}
              balcony={apartment.balcony}
            />

            <DescriptionsBlock
              description={apartment.description ?? null}
              areaDescription={apartment.areaDescription ?? null}
            />

            <AvailabilityRulesBlock
              availableFromAt={apartment.availableFromAt}
              availableUntilAt={apartment.availableUntilAt ?? null}
              minStayDays={apartment.minStayDays}
              timeslotType={apartment.timeslotType}
              noticePeriodDays={apartment.noticePeriodDays}
              paymentDueDay={apartment.paymentDueDay}
              isExchangeOffer={apartment.isExchangeOffer}
            />
          </div>

          {/* Right Column: Landlord Sidebar */}
          <div className="detail-column detail-column--right">
            <LandlordSidebar
              id={apartment.id}
              landlordName={apartment.ownerName}
            />
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
