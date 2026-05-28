import { useEffect, useMemo, useState } from 'react';
import type { Product } from '../../types/product';
import { useCart } from '../../hooks/useCart';
import { useVariantUrl } from '../../hooks/useVariantUrl';
import { Price } from '../Price/Price';
import { ColorPicker } from '../ColorPicker/ColorPicker';
import { SizePicker } from '../SizePicker/SizePicker';
import { QuantityPicker } from '../QuantityPicker/QuantityPicker';
import styles from './InfoPanel.module.scss';

interface InfoPanelProps {
  product: Product;
  onGalleryImageChange?: (image: string) => void;
}

// Two-step add-to-cart UX:
//  idle  → "Add to Cart"
//  added → "Added — view cart" for 2.5s, then back to idle.
type AddState = 'idle' | 'added';

export function InfoPanel({ product }: InfoPanelProps) {
  const { variant, setVariant } = useVariantUrl();
  const { addLine } = useCart();

  // Resolve initial colour + size.
  // Priority: URL → first available colour, then first in-stock size for it.
  const initialColor = useMemo(() => {
    if (variant.colorId && product.colors.some((c) => c.id === variant.colorId)) return variant.colorId;
    return product.colors[0]?.id ?? '';
  }, [variant.colorId, product.colors]);

  const [colorId, setColorId] = useState<string>(initialColor);

  const stockBySize = useMemo<Record<string, number>>(
    () => product.stock[colorId] ?? {},
    [product.stock, colorId],
  );

  const initialSize = useMemo(() => {
    if (variant.sizeId && (stockBySize[variant.sizeId] ?? 0) > 0) return variant.sizeId;
    const firstInStock = product.sizes.find((s) => (stockBySize[s.id] ?? 0) > 0);
    return firstInStock?.id ?? '';
  }, [variant.sizeId, stockBySize, product.sizes]);

  const [sizeId, setSizeId] = useState<string>(initialSize);
  const [quantity, setQuantity] = useState(1);
  const [addState, setAddState] = useState<AddState>('idle');

  const currentStock = stockBySize[sizeId] ?? 0;
  const isSoldOut = currentStock <= 0;
  const unitPrice = product.salePrice ?? product.price;

  // Keep quantity within the new variant's stock cap whenever colour/size changes.
  useEffect(() => {
    if (isSoldOut) {
      setQuantity(1);
      return;
    }
    setQuantity((q) => Math.min(Math.max(1, q), currentStock));
  }, [colorId, sizeId, currentStock, isSoldOut]);

  // Keep URL in sync.
  useEffect(() => {
    setVariant({ colorId, sizeId: sizeId || undefined });
  }, [colorId, sizeId, setVariant]);

  // Auto-revert added → idle.
  useEffect(() => {
    if (addState !== 'added') return;
    const t = window.setTimeout(() => setAddState('idle'), 2500);
    return () => window.clearTimeout(t);
  }, [addState]);

  const handleColorChange = (next: string) => {
    setColorId(next);
    // If the previously-selected size is sold out under the new colour,
    // pick the first available one so the CTA stays usable.
    const sizesForColor = product.stock[next] ?? {};
    if ((sizesForColor[sizeId] ?? 0) <= 0) {
      const firstInStock = product.sizes.find((s) => (sizesForColor[s.id] ?? 0) > 0);
      setSizeId(firstInStock?.id ?? '');
    }
  };

  const handleAdd = () => {
    if (isSoldOut || !sizeId) return;
    addLine({
      productId: product.id,
      colorId,
      sizeId,
      quantity,
      title: product.title,
      image: product.image,
      unitPrice,
    });
    setAddState('added');
  };

  return (
    <div className={styles.root}>
      <div className={styles.heading}>
        <div className={styles.brand}>{product.brand}</div>
        <h1 className={styles.title}>{product.title}</h1>
        <div className={styles.rating} aria-label={`Rated ${product.rating.rate} out of 5`}>
          <span aria-hidden>{'★'.repeat(Math.round(product.rating.rate))}{'☆'.repeat(5 - Math.round(product.rating.rate))}</span>
          <span className={styles.ratingCount}>({product.rating.count})</span>
        </div>
      </div>

      <Price price={product.price} salePrice={product.salePrice} />

      <ColorPicker colors={product.colors} selectedId={colorId} onSelect={handleColorChange} />

      <SizePicker
        sizes={product.sizes}
        stockBySize={stockBySize}
        selectedId={sizeId}
        onSelect={setSizeId}
      />

      <div className={styles.qtyRow}>
        <span className={styles.qtyLabel}>Quantity</span>
        <QuantityPicker
          value={quantity}
          max={Math.max(1, currentStock)}
          onChange={setQuantity}
          disabled={isSoldOut}
        />
        {!isSoldOut && currentStock <= 3 && (
          <span className={styles.qtyHint}>Only {currentStock} left in stock</span>
        )}
      </div>

      <button
        type="button"
        className={`${styles.cta} ${isSoldOut ? styles.ctaDisabled : ''} ${addState === 'added' ? styles.ctaAdded : ''}`}
        onClick={handleAdd}
        disabled={isSoldOut}
        aria-live="polite"
      >
        {isSoldOut ? 'Sold out' : addState === 'added' ? 'Added to cart ✓' : 'Add to Cart'}
      </button>

      {!isSoldOut && product.deliveryEstimate && (
        <p className={styles.delivery}>{product.deliveryEstimate}</p>
      )}
    </div>
  );
}
