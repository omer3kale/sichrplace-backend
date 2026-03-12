import { useSearchParams } from 'react-router-dom';

interface Props {
  currentPage: number;   // 0-based page index from the backend
  totalPages: number;
}

/**
 * Pagination — page navigation controls for the apartment listing.
 *
 * Teaching note: Pagination writes `page=N` to the URL via setSearchParams,
 * which triggers useApartments to re-fetch.  There is no React state here —
 * the URL is the source of truth for which page is active.
 */
export default function Pagination({ currentPage, totalPages }: Props) {
  const [, setSearchParams] = useSearchParams();

  if (totalPages <= 1) return null; // no controls needed for a single page

  const goToPage = (page: number) => {
    setSearchParams(prev => {
      const next = new URLSearchParams(prev);
      if (page === 0) {
        next.delete('page'); // page 0 is the default — keep URLs clean
      } else {
        next.set('page', String(page));
      }
      return next;
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="pagination" aria-label="Page navigation">
      <button
        className="pagination__btn"
        onClick={() => goToPage(currentPage - 1)}
        disabled={currentPage === 0}
        aria-label="Previous page"
      >
        ← Prev
      </button>

      <span className="pagination__info" aria-current="page">
        Page {currentPage + 1} of {totalPages}
      </span>

      <button
        className="pagination__btn"
        onClick={() => goToPage(currentPage + 1)}
        disabled={currentPage >= totalPages - 1}
        aria-label="Next page"
      >
        Next →
      </button>
    </nav>
  );
}
