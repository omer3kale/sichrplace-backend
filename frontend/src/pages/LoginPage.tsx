import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import LoginLayout from '../components/auth/LoginLayout';
import { useAuth } from '../hooks/useAuth';

export default function LoginPage() {
  const { status, user } = useAuth();
  const navigate = useNavigate();

  // Redirect to the correct dashboard after successful login
  useEffect(() => {
    if (status !== 'authenticated' || !user) return;
    const destinations: Record<string, string> = {
      TENANT: '/dashboard/applicant',
      LANDLORD: '/dashboard/landlord',
      ADMIN: '/dashboard/admin',
    };
    navigate(destinations[user.role] ?? '/');
  }, [status, user, navigate]);

  return (
    <>
      <Header />
      <main>
        <LoginLayout />
      </main>
      <Footer />
    </>
  );
}
