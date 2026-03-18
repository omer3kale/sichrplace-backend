import './styles/index.css';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import Header from './components/Header';
import Hero from './components/Hero';
import HowItWorks from './components/HowItWorks';
import Features from './components/Features';
import CustomerServiceFaq from './components/CustomerServiceFaq';
import Slider from './components/Slider';
import Testimonials from './components/Testimonials';
import Feedback from './components/Feedback';
import Footer from './components/Footer';
import ApplicantDashboardPage from './pages/ApplicantDashboardPage';
import LandlordDashboardPage from './pages/LandlordDashboardPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import TermsOfServicePage from './pages/TermsOfServicePage';
import AboutPage from './pages/AboutPage';
import CustomerServicePage from './pages/CustomerServicePage';
import FaqPage from './pages/FaqPage';
import PrivacyPolicyPage from './pages/PrivacyPolicyPage';
import PrivacySettingsPage from './pages/PrivacySettingsPage';
import ScamStoriesPage from './pages/ScamStoriesPage';
import ProtectedRoute from './components/ProtectedRoute';
import VerifyEmailPage from './pages/VerifyEmailPage';
import CreateListingPage from './pages/CreateListingPage';
import ApartmentsPage from './pages/ApartmentsPage';
import ApartmentDetailPage from './pages/ApartmentDetailPage';

function LandingPage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <CustomerServiceFaq />
        <Slider />
        <Testimonials />
        <Feedback />

        {/* Smart Matching & Secure Payments section */}
        <section className="matching-section">
          <h2>
            <i className="fa fa-handshake"></i> Smart Matching &amp; Secure Payments
          </h2>
          <ul className="matching-features-list">
            <li>
              <i className="fa fa-filter"></i>
              <span>
                <strong>Detailed Preferences:</strong> Both apartment searchers and
                landlords specify detailed preferences. Only compatible parties are matched
                and can see each other, ensuring relevant and efficient connections.
              </span>
            </li>
            <li>
              <i className="fa fa-clock"></i>
              <span>
                <strong>Auto-Deactivation:</strong> If a landlord does not interact with
                their offer within a set period, the listing is automatically deactivated
                to keep results fresh and reliable.
              </span>
            </li>
            <li>
              <i className="fa fa-euro-sign"></i>
              <span>
                <strong>Platform Payments:</strong> All payments—including
                searcher-to-company, company-to-landlord, and landlord-to-renter deposit
                returns—are processed exclusively through SichrPlace for maximum security
                and transparency.
              </span>
            </li>
          </ul>
          <div className="info">
            <i className="fa fa-info-circle"></i>
            <span>
              Matching and payment flows are fully automated. Conflicting or non-matching
              parties will not see each other, and all transactions are securely handled
              by the platform.
            </span>
          </div>
          <div className="payment-flow">
            <strong>How it works:</strong>
            <ol style={{ margin: '10px 0 0 18px' }}>
              <li>Apartment searchers pay the platform for booking or deposit.</li>
              <li>
                Landlords receive payments from the platform after successful rental
                agreements.
              </li>
              <li>
                Deposit repayments from landlords to renters are managed and released by
                SichrPlace after move-out.
              </li>
            </ol>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter basename="/">
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/apartments" element={<ApartmentsPage />} />
        <Route path="/apartments/:id" element={<ApartmentDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/terms-of-service" element={<TermsOfServicePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/customer-service" element={<CustomerServicePage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
        <Route path="/privacy-settings" element={<ProtectedRoute><PrivacySettingsPage /></ProtectedRoute>} />
        <Route path="/scam-stories" element={<ScamStoriesPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />
        <Route path="/dashboard/applicant" element={<ProtectedRoute requiredRole="TENANT"><ApplicantDashboardPage /></ProtectedRoute>} />
        <Route path="/dashboard/landlord" element={<ProtectedRoute requiredRole="LANDLORD"><LandlordDashboardPage /></ProtectedRoute>} />
        <Route path="/dashboard/landlord/listings/new" element={<ProtectedRoute requiredRole="LANDLORD"><CreateListingPage /></ProtectedRoute>} />
        <Route path="/dashboard/admin" element={<ProtectedRoute requiredRole="ADMIN"><AdminDashboardPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
    </AuthProvider>
  );
}
