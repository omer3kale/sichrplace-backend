import Header from '../components/Header';
import Footer from '../components/Footer';
import RegisterLayout from '../components/auth/RegisterLayout';

export default function RegisterPage() {
  return (
    <>
      <Header />
      <main>
        <RegisterLayout />
      </main>
      <Footer />
    </>
  );
}
