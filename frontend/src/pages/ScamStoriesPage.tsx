import Header from '../components/Header';
import Footer from '../components/Footer';
import ScamStoriesLayout from '../components/static/ScamStoriesLayout';

export default function ScamStoriesPage() {
  return (
    <>
      <Header />
      <main>
        <ScamStoriesLayout />
      </main>
      <Footer />
    </>
  );
}
