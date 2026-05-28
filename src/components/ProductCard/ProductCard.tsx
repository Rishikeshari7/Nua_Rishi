import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { variantOverlays, getVariantOverlay } from '../../data/variants';
import { useCart } from '../../hooks/useCart';
import type { FakeStoreProduct } from '../../types/product';
import styles from './ProductCard.module.scss';

interface ProductCardProps {
  product: FakeStoreProduct;
}

type AddState = 'idle' | 'added' | 'unavailable';

export function ProductCard({ product }: ProductCardProps) {
  const { addLine } = useCart();
  const [addState, setAddState] = useState<AddState>('idle');

  const overlay = variantOverlays[product.id] ?? getVariantOverlay(product.id, product.image);
  const onSale = typeof overlay.salePrice === 'number' && overlay.salePrice < product.price;
  const displayPrice = onSale ? overlay.salePrice! : product.price;
  const brand = overlay.brand;

  // Brief flash of confirmation, then revert to idle.
  useEffect(() => {
    if (addState === 'idle') return;
    const t = window.setTimeout(() => setAddState('idle'), 1800);
    return () => window.clearTimeout(t);
  }, [addState]);

  const handleQuickAdd: React.MouseEventHandler<HTMLButtonElement> = (e) => {
    // Card root is not a link, but stop bubbling so future enhancements
    // (e.g. wrapping the card) don't accidentally navigate.
    e.preventDefault();
    e.stopPropagation();

    const firstColor = overlay.colors[0];
    if (!firstColor) {
      setAddState('unavailable');
      return;
    }
    const stockForColor = overlay.stock[firstColor.id] ?? {};
    const firstInStock = overlay.sizes.find((s) => (stockForColor[s.id] ?? 0) > 0);
    if (!firstInStock) {
      setAddState('unavailable');
      return;
    }

    addLine({
      productId: product.id,
      colorId: firstColor.id,
      sizeId: firstInStock.id,
      quantity: 1,
      title: product.title,
      image: product.image,
      unitPrice: displayPrice,
    });
    setAddState('added');
  };

  return (
    <article className={styles.card}>
      <Link to={`/product/${product.id}`} className={styles.media}>
        <div className={styles.imageWrap}>
          <img src={product.image} alt={product.title} loading="lazy" />
          {onSale && <span className={styles.saleTag}>Sale</span>}
        </div>
      </Link>

      <div className={styles.body}>
        <span className={styles.brand}>{brand}</span>
        <Link to={`/product/${product.id}`} className={styles.titleLink}>
          <h3 className={styles.title}>{product.title}</h3>
        </Link>
        <div className={styles.priceRow}>
          <span className={styles.price}>
            {onSale && <span className={styles.was}>${product.price.toFixed(2)}</span>}
            ${displayPrice.toFixed(2)}
          </span>
          <span className={styles.rating} aria-label={`Rated ${product.rating.rate} out of 5`}>
            ★ {product.rating.rate.toFixed(1)}
          </span>
        </div>

        <button
          type="button"
          className={`${styles.addBtn} ${addState === 'added' ? styles.addBtnAdded : ''} ${addState === 'unavailable' ? styles.addBtnUnavailable : ''}`}
          onClick={handleQuickAdd}
          disabled={addState !== 'idle'}
          aria-live="polite"
        >
          {addState === 'added' && 'Added ✓'}
          {addState === 'unavailable' && 'Sold out'}
          {addState === 'idle' && 'Quick add'}
        </button>
      </div>
    </article>
  );
}
