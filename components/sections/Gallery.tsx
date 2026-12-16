"use client";

import { useState } from "react";
import Image from "next/image";
import { galleryPhotos, type GalleryPhoto } from "@/constants/gallery";
import Lightbox from "@/components/Lightbox";

export default function Gallery() {
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);
  // Closing the lightbox restores focus to the thumbnail, which browsers style as keyboard focus.
  // A thumbnail opened by pointer hides that ring until the visitor next uses the keyboard on it.
  const [pointerOpened, setPointerOpened] = useState<string | null>(null);
  return (
    <section className="gallery-section" aria-labelledby="page-title">
      <h1 id="page-title" className="page-title">Photography</h1>
      <div className="photo-grid">
        {galleryPhotos.map((photo, index) => (
          <button
            type="button"
            aria-label={`Open photo: ${photo.location}, ${photo.date}`}
            key={photo.src}
            className="gallery-photo"
            data-pointer-opened={pointerOpened === photo.src || undefined}
            onClick={(event) => {
              setPointerOpened(event.detail > 0 ? photo.src : null);
              setSelectedPhoto(photo);
            }}
            onKeyDown={() => setPointerOpened(null)}
            onBlur={() => { if (!selectedPhoto) setPointerOpened(null); }}
          >
            <span className="gallery-image"><Image src={photo.src} alt={`${photo.location}, ${photo.date}`} width={photo.width} height={photo.height} sizes="(max-width: 600px) 100vw, (max-width: 900px) 45vw, 340px" quality={75} loading={index < 3 ? "eager" : "lazy"} /></span>
            <span className="photo-caption">{photo.date} · {photo.location}</span>
          </button>
        ))}
      </div>
      <Lightbox photo={selectedPhoto} onClose={() => setSelectedPhoto(null)} />
    </section>
  );
}
