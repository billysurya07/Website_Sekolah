"use client";

import { useRef, useState, type TouchEvent } from "react";
import { Icon } from "./Icon";

export type GalleryPhoto = {
  id: number;
  image_url: string;
  caption: string | null;
};

export function GalleryCarousel({
  photos,
  albumTitle,
}: {
  photos: GalleryPhoto[];
  albumTitle: string;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  if (!photos.length) {
    return <p className="gallery-empty">Foto untuk album ini belum tersedia.</p>;
  }

  function showPrevious() {
    setActiveIndex((index) => (index - 1 + photos.length) % photos.length);
  }

  function showNext() {
    setActiveIndex((index) => (index + 1) % photos.length);
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const startX = touchStartX.current;
    const endX = event.changedTouches[0]?.clientX;
    touchStartX.current = null;
    if (startX === null || endX === undefined || Math.abs(endX - startX) < 45) return;
    if (endX < startX) showNext();
    else showPrevious();
  }

  return (
    <div
      className="gallery-carousel"
      role="region"
      aria-label={`Foto album ${albumTitle}`}
      aria-roledescription="carousel"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <figure className="gallery-slide" key={photos[activeIndex].id}>
        <img
          src={photos[activeIndex].image_url}
          alt={photos[activeIndex].caption || albumTitle}
        />
        {photos[activeIndex].caption && (
          <figcaption>{photos[activeIndex].caption}</figcaption>
        )}
      </figure>
      {photos.length > 1 && (
        <>
          <button
            className="gallery-control gallery-control-previous"
            type="button"
            onClick={showPrevious}
            aria-label="Foto sebelumnya"
          >
            <Icon name="arrow-right" />
          </button>
          <button
            className="gallery-control gallery-control-next"
            type="button"
            onClick={showNext}
            aria-label="Foto berikutnya"
          >
            <Icon name="arrow-right" />
          </button>
          <div className="gallery-carousel-footer">
            <div className="gallery-dots" aria-label="Pilih foto">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  className={`gallery-dot${index === activeIndex ? " active" : ""}`}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Tampilkan foto ${index + 1}`}
                  aria-current={index === activeIndex ? "true" : undefined}
                />
              ))}
            </div>
            <span className="gallery-counter" aria-live="polite">
              {activeIndex + 1} / {photos.length}
            </span>
          </div>
        </>
      )}
    </div>
  );
}
