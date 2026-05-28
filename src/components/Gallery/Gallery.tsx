import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import styles from './Gallery.module.scss';

interface GalleryProps {
  images: string[];
  alt: string;
}

const MOBILE_QUERY = '(max-width: 767px)';

export function Gallery({ images, alt }: GalleryProps) {
  const isMobile = useMediaQuery(MOBILE_QUERY);
  const [active, setActive] = useState(0);

  // Reset when the image set changes (e.g. different product).
  useEffect(() => {
    setActive(0);
  }, [images]);

  if (images.length === 0) return null;

  return isMobile ? (
    <MobileGallery images={images} alt={alt} active={active} setActive={setActive} />
  ) : (
    <DesktopGallery images={images} alt={alt} active={active} setActive={setActive} />
  );
}

interface SubProps {
  images: string[];
  alt: string;
  active: number;
  setActive: (i: number) => void;
}

function DesktopGallery({ images, alt, active, setActive }: SubProps) {
  // Hover zoom: track cursor position over the main image and shift a scaled
  // copy so the area under the cursor stays centred. See DECISIONS.md (Open
  // Question #1) for why we chose CSS background-shift over a magnifier lens.
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [zoomPos, setZoomPos] = useState<{ x: number; y: number } | null>(null);

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomPos({ x, y });
  };

  return (
    <div className={styles.desktop}>
      <div
        ref={frameRef}
        className={styles.frame}
        onMouseMove={handleMove}
        onMouseLeave={() => setZoomPos(null)}
      >
        <img src={images[active]} alt={alt} className={styles.mainImage} />
        {zoomPos && (
          <div
            className={styles.zoomLayer}
            style={{
              backgroundImage: `url(${images[active]})`,
              backgroundPosition: `${zoomPos.x}% ${zoomPos.y}%`,
            }}
            aria-hidden
          />
        )}
      </div>
      <div className={styles.thumbs} role="tablist" aria-label="Product images">
        {images.map((src, i) => (
          <button
            key={`${src}-${i}`}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`View image ${i + 1}`}
            className={`${styles.thumb} ${i === active ? styles.thumbActive : ''}`}
            onClick={() => setActive(i)}
          >
            <img src={src} alt="" />
          </button>
        ))}
      </div>
    </div>
  );
}

function MobileGallery({ images, alt, active, setActive }: SubProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);

  // Update dot position based on scroll. Round to the nearest slide width.
  const onScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const i = Math.round(el.scrollLeft / el.clientWidth);
    if (i !== active) setActive(i);
  };

  return (
    <div className={styles.mobile}>
      <div className={styles.scroller} ref={scrollerRef} onScroll={onScroll}>
        {images.map((src, i) => (
          <div key={`${src}-${i}`} className={styles.slide}>
            <img src={src} alt={i === 0 ? alt : ''} />
          </div>
        ))}
      </div>
      <div className={styles.dots} role="tablist" aria-label="Image position">
        {images.map((_, i) => (
          <button
            key={i}
            type="button"
            role="tab"
            aria-selected={i === active}
            aria-label={`Go to image ${i + 1}`}
            className={`${styles.dot} ${i === active ? styles.dotActive : ''}`}
            onClick={() => {
              const el = scrollerRef.current;
              if (!el) return;
              el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
            }}
          />
        ))}
      </div>
    </div>
  );
}
