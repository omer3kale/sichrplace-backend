import Header from '../components/Header';
import Footer from '../components/Footer';
import PrivacySettingsLayout from '../components/settings/PrivacySettingsLayout';

export default function PrivacySettingsPage() {
  return (
    <>
      <Header />
      <main>
        <PrivacySettingsLayout />
      </main>
      <Footer />
    </>
  );
}
