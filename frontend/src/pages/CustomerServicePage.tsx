import Header from '../components/Header';
import Footer from '../components/Footer';
import CustomerServiceLayout from '../components/static/CustomerServiceLayout';

export default function CustomerServicePage() {
  return (
    <>
      <Header />
      <main>
        <CustomerServiceLayout />
      </main>
      <Footer />
    </>
  );
}
