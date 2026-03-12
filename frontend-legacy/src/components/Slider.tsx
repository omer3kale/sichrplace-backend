import { useState } from 'react';
import SlideTopApartments from './SlideTopApartments';
import SlideUserOpinions from './SlideUserOpinions';
import SlideMarketplace from './SlideMarketplace';
import SlideScamStories from './SlideScamStories';

const SLIDE_COUNT = 4;

export default function Slider() {
  const [activeIndex, setActiveIndex] = useState(0);

  function showSlide(idx: number) {
    setActiveIndex(idx);
  }

  const slides = [
    <SlideTopApartments key="top-apartments" />,
    <SlideUserOpinions key="user-opinions" />,
    <SlideMarketplace key="marketplace" />,
    <SlideScamStories key="scam-stories" />,
  ];

  return (
    <section className="slider-section">
      <div className="slider-container">
        <div
          className="slides"
          style={{ transform: `translateX(-${activeIndex * 100}%)` }}
        >
          {slides}
        </div>
      </div>
      <div className="slider-nav">
        {Array.from({ length: SLIDE_COUNT }, (_, i) => (
          <button
            key={i}
            className={`slider-dot${activeIndex === i ? ' active' : ''}`}
            onClick={() => showSlide(i)}
            aria-label={`Go to slide ${i + 1}`}
          ></button>
        ))}
      </div>
    </section>
  );
}
