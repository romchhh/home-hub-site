"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { mediaUrl } from "@/lib/mediaUrl";

export function PhotoGalleryModal({
  open,
  onClose,
  title,
  images,
  initialIndex = 0,
  closeLabel,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  images: string[];
  initialIndex?: number;
  closeLabel: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [session, setSession] = useState({ open, initialIndex });
  if (session.open !== open || session.initialIndex !== initialIndex) {
    setSession({ open, initialIndex });
    if (open) setActiveIndex(initialIndex);
  }

  useLockBodyScroll(open);

  useEffect(() => {
    if (!open || !trackRef.current) return;
    const track = trackRef.current;
    const slide = track.querySelector<HTMLElement>("[data-gallery-slide]");
    const width = slide?.offsetWidth ?? track.clientWidth;
    track.scrollLeft = width * initialIndex;
  }, [open, initialIndex, images]);

  function goTo(index: number) {
    const next = Math.max(0, Math.min(images.length - 1, index));
    setActiveIndex(next);
    const track = trackRef.current;
    if (!track) return;
    const slide = track.querySelector<HTMLElement>("[data-gallery-slide]");
    const width = slide?.offsetWidth ?? track.clientWidth;
    track.scrollTo({ left: width * next, behavior: "auto" });
  }

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        const next = Math.max(
          0,
          Math.min(images.length - 1, activeIndex + (e.key === "ArrowRight" ? 1 : -1)),
        );
        setActiveIndex(next);
        const track = trackRef.current;
        if (!track) return;
        const slide = track.querySelector<HTMLElement>("[data-gallery-slide]");
        const width = slide?.offsetWidth ?? track.clientWidth;
        track.scrollTo({ left: width * next, behavior: "auto" });
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose, activeIndex, images.length]);

  function handleScroll() {
    const track = trackRef.current;
    if (!track) return;
    const slide = track.querySelector<HTMLElement>("[data-gallery-slide]");
    const width = slide?.offsetWidth ?? track.clientWidth ?? 1;
    const index = Math.round(track.scrollLeft / width);
    if (index !== activeIndex && index >= 0 && index < images.length) {
      setActiveIndex(index);
    }
  }

  if (!open) return null;

  return (
    <div className="photo-gallery-modal" role="dialog" aria-modal aria-label={title}>
      <button type="button" className="photo-gallery-modal-overlay" aria-label={closeLabel} onClick={onClose} />
      <button
        type="button"
        className="photo-gallery-modal-close"
        aria-label={closeLabel}
        onClick={onClose}
      >
        ×
      </button>
      {images.length > 1 ? (
        <>
          <button
            type="button"
            className="photo-gallery-modal-nav photo-gallery-modal-nav--prev"
            aria-label="Previous image"
            disabled={activeIndex <= 0}
            onClick={() => goTo(activeIndex - 1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="photo-gallery-modal-nav photo-gallery-modal-nav--next"
            aria-label="Next image"
            disabled={activeIndex >= images.length - 1}
            onClick={() => goTo(activeIndex + 1)}
          >
            ›
          </button>
        </>
      ) : null}
      <div ref={trackRef} className="photo-gallery-modal-track" onScroll={handleScroll}>
        {images.map((key, index) => (
          <figure key={`${key}-${index}`} data-gallery-slide className="photo-gallery-modal-slide">
            <Image
              src={mediaUrl(key)}
              alt={`${title} — ${index + 1}${images.length > 1 ? ` / ${images.length}` : ""}`}
              fill
              className="photo-gallery-modal-image"
              sizes="100vw"
              priority={index === initialIndex}
            />
          </figure>
        ))}
      </div>
    </div>
  );
}
