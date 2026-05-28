import { Link, useParams } from 'react-router-dom';
import { useProduct } from '../hooks/useProduct';
import { Gallery } from '../components/Gallery/Gallery';
import { InfoPanel } from '../components/InfoPanel/InfoPanel';
import { Details } from '../components/Details/Details';
import { FrequentlyBought } from '../components/FrequentlyBought/FrequentlyBought';
import styles from './ProductPage.module.scss';

export function ProductPage() {
  const { id: idParam } = useParams<{ id: string }>();
  const parsed = Number(idParam);
  const id = Number.isFinite(parsed) && parsed > 0 ? parsed : 1;

  const { product, loading, error } = useProduct(id);

  if (loading) return <LoadingShell />;
  if (error || !product) return <ErrorShell message={error ?? 'Product not found'} />;

  return (
    <main className={styles.root}>
      <nav className={styles.crumbs} aria-label="Breadcrumb">
        <Link to="/">Shop</Link>
        <span aria-hidden>/</span>
        <Link to="/">{product.category}</Link>
        <span aria-hidden>/</span>
        <span aria-current="page">{product.title}</span>
      </nav>

      <div className={styles.grid}>
        <div className={styles.gallery}>
          <Gallery images={product.galleryImages} alt={product.title} />
        </div>
        <div className={styles.info}>
          {/* Key on product.id so all local selection state resets when the user navigates to a different product. */}
          <InfoPanel key={product.id} product={product} />
        </div>
      </div>

      <Details product={product} />

      <FrequentlyBought currentProductId={product.id} />
    </main>
  );
}

function LoadingShell() {
  return (
    <main className={styles.root}>
      <div className={styles.grid}>
        <div className={`${styles.gallery} ${styles.skeleton}`} />
        <div className={styles.info}>
          <div className={`${styles.skelLine} ${styles.skelShort}`} />
          <div className={`${styles.skelLine} ${styles.skelTall}`} />
          <div className={`${styles.skelLine} ${styles.skelMedium}`} />
          <div className={`${styles.skelLine}`} />
          <div className={`${styles.skelLine}`} />
        </div>
      </div>
    </main>
  );
}

function ErrorShell({ message }: { message: string }) {
  return (
    <main className={styles.root}>
      <div className={styles.error}>
        <h2>Something went wrong</h2>
        <p>{message}</p>
        <button type="button" onClick={() => window.location.reload()}>Try again</button>
      </div>
    </main>
  );
}
