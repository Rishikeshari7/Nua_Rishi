import { useProducts } from '../hooks/useProducts';
import { ProductCard } from '../components/ProductCard/ProductCard';
import styles from './HomePage.module.scss';

export function HomePage() {
  const { products, loading, error } = useProducts();

  return (
    <main className={styles.root}>
      <section className={styles.hero}>
        <p className={styles.eyebrow}>New arrivals</p>
        <h1 className={styles.heroTitle}>Built for the long way around.</h1>
        <p className={styles.heroBody}>
          Hand-picked outdoor gear from brands that build for decades, not seasons.
        </p>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>All products</h2>
          {!loading && !error && (
            <span className={styles.count}>{products.length} items</span>
          )}
        </div>

        {loading && <SkeletonGrid />}
        {error && <ErrorPanel message={error} />}

        {!loading && !error && (
          <ul className={styles.grid}>
            {products.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}

function SkeletonGrid() {
  return (
    <ul className={styles.grid}>
      {Array.from({ length: 8 }).map((_, i) => (
        <li key={i}>
          <div className={styles.skeletonCard}>
            <div className={`${styles.skelImage} ${styles.pulse}`} />
            <div className={`${styles.skelLine} ${styles.pulse}`} />
            <div className={`${styles.skelLine} ${styles.skelShort} ${styles.pulse}`} />
          </div>
        </li>
      ))}
    </ul>
  );
}

function ErrorPanel({ message }: { message: string }) {
  return (
    <div className={styles.error}>
      <h3>Couldn't load products</h3>
      <p>{message}</p>
      <button type="button" onClick={() => window.location.reload()}>Try again</button>
    </div>
  );
}
