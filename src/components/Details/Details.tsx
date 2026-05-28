import { useState } from 'react';
import { useMediaQuery } from '../../hooks/useMediaQuery';
import type { Product } from '../../types/product';
import styles from './Details.module.scss';

interface DetailsProps {
  product: Product;
}

type PanelId = 'description' | 'specs' | 'reviews';

const PANELS: { id: PanelId; label: string }[] = [
  { id: 'description', label: 'Description' },
  { id: 'specs', label: 'Specifications' },
  { id: 'reviews', label: 'Reviews' },
];

export function Details({ product }: DetailsProps) {
  // Tabs on desktop, accordion on mobile — see DECISIONS.md (Open Question #3).
  const isMobile = useMediaQuery('(max-width: 767px)');
  return isMobile ? <Accordion product={product} /> : <Tabs product={product} />;
}

// ---------- Shared content renderer ----------

function PanelContent({ id, product }: { id: PanelId; product: Product }) {
  switch (id) {
    case 'description':
      return <p className={styles.body}>{product.description}</p>;

    case 'specs':
      return (
        <table className={styles.specs}>
          <tbody>
            {product.specifications.map((s) => (
              <tr key={s.label}>
                <th scope="row">{s.label}</th>
                <td>{s.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      );

    case 'reviews':
      return (
        <ul className={styles.reviewList}>
          {product.reviews.map((r) => (
            <li key={r.id} className={styles.review}>
              <header className={styles.reviewHeader}>
                <span className={styles.reviewStars} aria-label={`${r.rating} out of 5`}>
                  {'★'.repeat(r.rating)}
                  {'☆'.repeat(5 - r.rating)}
                </span>
                <span className={styles.reviewAuthor}>{r.author}</span>
                <time className={styles.reviewDate} dateTime={r.date}>{r.date}</time>
              </header>
              <h4 className={styles.reviewTitle}>{r.title}</h4>
              <p className={styles.reviewBody}>{r.body}</p>
            </li>
          ))}
        </ul>
      );
  }
}

// ---------- Desktop: tabs ----------

function Tabs({ product }: DetailsProps) {
  const [active, setActive] = useState<PanelId>('description');

  return (
    <section className={styles.root}>
      <div className={styles.tabBar} role="tablist" aria-label="Product details">
        {PANELS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={active === p.id}
            aria-controls={`panel-${p.id}`}
            id={`tab-${p.id}`}
            className={`${styles.tab} ${active === p.id ? styles.tabActive : ''}`}
            onClick={() => setActive(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>
      <div
        className={styles.panel}
        role="tabpanel"
        id={`panel-${active}`}
        aria-labelledby={`tab-${active}`}
      >
        <PanelContent id={active} product={product} />
      </div>
    </section>
  );
}

// ---------- Mobile: accordion ----------

function Accordion({ product }: DetailsProps) {
  const [open, setOpen] = useState<PanelId | null>('description');

  return (
    <section className={styles.root}>
      {PANELS.map((p) => {
        const isOpen = open === p.id;
        return (
          <div key={p.id} className={styles.accItem}>
            <button
              type="button"
              className={styles.accHeader}
              aria-expanded={isOpen}
              aria-controls={`acc-${p.id}`}
              onClick={() => setOpen(isOpen ? null : p.id)}
            >
              <span>{p.label}</span>
              <span className={`${styles.accIcon} ${isOpen ? styles.accIconOpen : ''}`} aria-hidden>+</span>
            </button>
            {isOpen && (
              <div className={styles.accPanel} id={`acc-${p.id}`}>
                <PanelContent id={p.id} product={product} />
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
