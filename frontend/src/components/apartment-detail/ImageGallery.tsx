import { useState } from 'react';

interface Props {
  imageUrls: string;
  title: string;
}

/**
 * ImageGallery — carousel of apartment images with prev/next navigation.
 *
 * Teaching note: imageUrls is a JSON string from the backend.
 * Parse it on the client side: JSON.parse(imageUrls).
 * Empty array results in a placeholder.
 */
export default function ImageGallery({ imageUrls, title }: Props) {
  let urls: string[] = [];
  try {
    urls = JSON.parse(imageUrls);
  } catch {
    urls = [];
  }

  const [currentIndex, setCurrentIndex] = useState(0);

  const goToPrev = () => {
    setCurrentIndex(prev => (prev === 0 ? urls.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentIndex(prev => (prev === urls.length - 1 ? 0 : prev + 1));
  };

  if (urls.length === 0) {
    return (
      <div className="image-gallery image-gallery--placeholder">
        <div className="placeholder-content">
          <span>📷</span>
          <p>No images available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="image-gallery">
      <div className="image-gallery__container">
        <img
          src={urls[currentIndex]}
          alt={`${title} - Image ${currentIndex + 1} of ${urls.length}`}
          className="image-gallery__image"
          loading="lazy"
        />
      </div>

      {urls.length > 1 && (
        <>
          <button
            className="image-gallery__prev"
            onClick={goToPrev}
            aria-label="Previous image"
            disabled={urls.length <= 1}
          >
            ‹
          </button>
          <button
            className="image-gallery__next"
            onClick={goToNext}
            aria-label="Next image"
            disabled={urls.length <= 1}
          >
            ›
          </button>

          <div className="image-gallery__counter">
            {currentIndex + 1} / {urls.length}
          </div>
        </>
      )}
    </div>
  );
}
