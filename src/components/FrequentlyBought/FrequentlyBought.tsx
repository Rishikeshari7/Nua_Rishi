import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useProducts } from '../../hooks/useProducts';
import { variantOverlays } from '../../data/variants';
import type { FakeStoreProduct } from '../../types/product';
import styles from './FrequentlyBought.module.scss';

interface FrequentlyBoughtProps {
  currentProductId: number;
  count?: number;
}

// Deterministic shuffle so the picks stay stable while the user is on the
// page (no jitter on re-render). Seed = current product id, so each PDP
// gets its own consistent set.
function pickFive(products: FakeStoreProduct[], excludeId: number, count: number, seed: number): FakeStoreProduct[] {
  const pool = products.filter((p) => p.id !== excludeId);
  if (pool.length === 0) return [];

  // Simple LCG seeded by the product id. Good enough for "random looking".
  let state = seed * 9301 + 49297;
  const rand = () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };

  const shuffled = pool.slice();
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count);
}

export function FrequentlyBought({ currentProductId, count = 5 }: FrequentlyBoughtProps) {
  const { products, loading } = useProducts();

  const picks = useMemo(
    () => pickFive(products, currentProductId, count, currentProductId),
    [products, currentProductId, count],
  );

  if (loading || picks.length === 0) return null;

  return (
    <section className={styles.root} aria-labelledby="fb-heading">
      <header className={styles.header}>
        <h2 id="fb-heading" className={styles.title}>Frequently bought together</h2>
        <p className={styles.subtitle}>Other gear from this collection</p>
      </header>

      <div className={styles.scroller}>
        <ul className={styles.list}>
          {picks.map((p) => (
            <li key={p.id} className={styles.item}>
              <MiniCard product={p} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function MiniCard({ product }: { product: FakeStoreProduct }) {
  const overlay = variantOverlays[product.id];
  const onSale = overlay?.salePrice && overlay.salePrice < product.price;
  const displayPrice = onSale ? overlay.salePrice! : product.price;
  const brand = overlay?.brand ?? 'Summit';

  return (
    <Link to={`/product/${product.id}`} className={styles.card}>
      <div className={styles.imageWrap}>
        <img src={product.image} alt={product.title} loading="lazy" />
      </div>
      <div className={styles.body}>
        <span className={styles.brand}>{brand}</span>
        <h3 className={styles.cardTitle}>{product.title}</h3>
        <div className={styles.priceRow}>
          {onSale && <span className={styles.was}>${product.price.toFixed(2)}</span>}
          <span className={styles.price}>${displayPrice.toFixed(2)}</span>
        </div>
      </div>
    </Link>
  );
}
