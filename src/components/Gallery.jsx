import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Maximize2,
  X,
} from "lucide-react";

const photos = [
  {
    src: "/images/community-01.jpg",
    caption: "Music brings us together",
    alt: "Strings of Hope students and mentors gathered for a group photo with their instruments",
  },
  {
    src: "/images/community-02.jpg",
    caption: "Small steps, beautiful beginnings",
    alt: "Two young violinists practicing together with their teacher",
  },
  {
    src: "/images/community-03.jpg",
    caption: "Finding our rhythm",
    alt: "A mentor helping a young student position his violin and bow",
  },
  {
    src: "/images/community-04.jpg",
    caption: "A little practice. A lot of heart.",
    alt: "Young musicians playing violin together at a shared music stand",
  },
  {
    src: "/images/community-05.jpg",
    caption: "Made to be shared",
    alt: "A teacher guiding young cellists during a group lesson",
  },
  {
    src: "/images/community-06.jpg",
    caption: "Every note tells a story",
    alt: "Young cello students sitting together with their instruments",
  },
];

function GalleryLightbox({ index, setIndex, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog.showModal();
    const handleClose = () => onClose();
    dialog.addEventListener("close", handleClose);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.removeEventListener("close", handleClose);
      document.body.style.overflow = previousOverflow;
      opener?.focus();
    };
  }, [onClose]);

  return (
    <dialog
      className="gallery-lightbox"
      ref={dialogRef}
      aria-label="Community photo gallery"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          setIndex((index + photos.length - 1) % photos.length);
        }
        if (event.key === "ArrowRight") {
          event.preventDefault();
          setIndex((index + 1) % photos.length);
        }
      }}
    >
      <div className="gallery-lightbox-inner">
        <button
          type="button"
          className="gallery-lightbox-close"
          onClick={onClose}
          aria-label="Close photo gallery"
        >
          <X size={25} />
        </button>
        <img src={photos[index].src} alt={photos[index].alt} />
        <div className="gallery-lightbox-footer">
          <div>
            <span>
              {String(index + 1).padStart(2, "0")} /{" "}
              {String(photos.length).padStart(2, "0")}
            </span>
            <p>{photos[index].caption}</p>
          </div>
          <div className="gallery-lightbox-controls">
            <button
              type="button"
              onClick={() =>
                setIndex((index + photos.length - 1) % photos.length)
              }
              aria-label="Previous photo"
            >
              <ArrowLeft size={22} />
            </button>
            <button
              type="button"
              onClick={() => setIndex((index + 1) % photos.length)}
              aria-label="Next photo"
            >
              <ArrowRight size={22} />
            </button>
          </div>
        </div>
      </div>
    </dialog>
  );
}

export default function Gallery({ preview = false }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const closeLightbox = useCallback(() => setSelectedPhoto(null), []);
  const Heading = preview ? "h2" : "h1";
  const visiblePhotos = preview ? photos.slice(0, 3) : photos;

  return (
    <section
      className={`gallery-section${preview ? " gallery-preview" : ""}`}
      id="gallery"
      aria-labelledby="gallery-heading"
    >
      <div className="section-shell">
        <div className="section-topline">
          <div>
            <p className="eyebrow">
              <span /> LIFE AT STRINGS OF HOPE
            </p>
            <Heading className="section-heading" id="gallery-heading">
              More than music.
              <br />
              Moments that matter.
            </Heading>
          </div>
          <div className="gallery-heading-aside">
            <p className="section-intro">
              The concentration. The courage. The smiles between songs. This is
              what hope sounds like.
            </p>
            {preview ? (
              <a className="gallery-browse" href="/gallery">
                Explore the gallery <ArrowUpRight size={18} />
              </a>
            ) : (
              <button
                type="button"
                className="gallery-browse"
                onClick={() => setSelectedPhoto(0)}
              >
                A look inside <ArrowUpRight size={18} />
              </button>
            )}
          </div>
        </div>
        <div className="gallery-grid">
          {visiblePhotos.map((photo, index) => {
            const Photo = preview ? "a" : "button";
            return (
              <Photo
                type={preview ? undefined : "button"}
                href={preview ? "/gallery" : undefined}
                className={`gallery-photo gallery-photo-${index + 1}`}
                key={photo.src}
                onClick={preview ? undefined : () => setSelectedPhoto(index)}
                aria-label={preview
                  ? `Explore the gallery: ${photo.caption}`
                  : `Open photo ${index + 1}: ${photo.caption}`}
              >
                <img src={photo.src} alt={photo.alt} loading="lazy" />
                <span className="gallery-photo-caption">
                  {photo.caption}
                  {preview ? <ArrowUpRight size={17} /> : <Maximize2 size={17} />}
                </span>
              </Photo>
            );
          })}
        </div>
        <p className="gallery-footnote">
          Real people. Shared joy. Photographs from our community.
        </p>
      </div>
      {selectedPhoto !== null && (
        <GalleryLightbox
          index={selectedPhoto}
          setIndex={setSelectedPhoto}
          onClose={closeLightbox}
        />
      )}
    </section>
  );
}
