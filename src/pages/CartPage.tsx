import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { variantOverlays } from '../data/variants';
import { QuantityPicker } from '../components/QuantityPicker/QuantityPicker';
import type { CartLine } from '../types/product';
import styles from './CartPage.module.scss';

const FREE_SHIPPING_THRESHOLD = 75;

export function CartPage() {
  const { lines, totalQuantity, totalPrice, updateQuantity, removeLine, clear } = useCart();
  const navigate = useNavigate();

  if (lines.length === 0) return <EmptyCart />;

  const shipping = totalPrice >= FREE_SHIPPING_THRESHOLD ? 0 : 7.99;
  const tax = totalPrice * 0.08;
  const grandTotal = totalPrice + shipping + tax;

  const handleCheckout = () => {
    // Generate a short, friendly-looking order number. Real apps would get
    // this back from the server after a successful charge.
    const orderNumber = `SUMMIT-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    navigate('/thank-you', {
      state: {
        lines,
        subtotal: totalPrice,
        shipping,
        tax,
        total: grandTotal,
        orderNumber,
      },
    });
  };

  return (
    <main className={styles.root}>
      <header className={styles.heading}>
        <h1>Your cart</h1>
        <p className={styles.headingMeta}>
          {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
        </p>
      </header>

      <div className={styles.grid}>
        <section className={styles.lines} aria-label="Cart items">
          <ul>
            {lines.map((line) => (
              <li key={`${line.productId}-${line.colorId}-${line.sizeId}`}>
                <CartLineRow
                  line={line}
                  onQuantityChange={(q) => updateQuantity(line.productId, line.colorId, line.sizeId, q)}
                  onRemove={() => removeLine(line.productId, line.colorId, line.sizeId)}
                />
              </li>
            ))}
          </ul>

          <div className={styles.linesFooter}>
            <Link to="/" className={styles.continueLink}>← Continue shopping</Link>
            <button type="button" className={styles.clearBtn} onClick={clear}>
              Clear cart
            </button>
          </div>
        </section>

        <aside className={styles.summary} aria-label="Order summary">
          <h2 className={styles.summaryTitle}>Order summary</h2>

          <dl className={styles.summaryRows}>
            <div>
              <dt>Subtotal</dt>
              <dd>${totalPrice.toFixed(2)}</dd>
            </div>
            <div>
              <dt>Shipping</dt>
              <dd>{shipping === 0 ? <span className={styles.free}>Free</span> : `$${shipping.toFixed(2)}`}</dd>
            </div>
            <div>
              <dt>Tax (est.)</dt>
              <dd>${tax.toFixed(2)}</dd>
            </div>
            <div className={styles.totalRow}>
              <dt>Total</dt>
              <dd>${grandTotal.toFixed(2)}</dd>
            </div>
          </dl>

          {shipping > 0 && (
            <p className={styles.shippingHint}>
              Add ${(FREE_SHIPPING_THRESHOLD - totalPrice).toFixed(2)} more for free shipping.
            </p>
          )}

          <button type="button" className={styles.checkout} onClick={handleCheckout}>
            Checkout
          </button>

          <p className={styles.security}>Secure checkout — your details are encrypted.</p>
        </aside>
      </div>
    </main>
  );
}

interface CartLineRowProps {
  line: CartLine;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

function CartLineRow({ line, onQuantityChange, onRemove }: CartLineRowProps) {
  // Resolve readable colour/size labels from the local overlay. If the overlay
  // is missing for this product, fall back to the raw id.
  const overlay = variantOverlays[line.productId];
  const colorLabel = overlay?.colors.find((c) => c.id === line.colorId)?.label ?? line.colorId;
  const sizeLabel = overlay?.sizes.find((s) => s.id === line.sizeId)?.label ?? line.sizeId.toUpperCase();
  const lineTotal = line.unitPrice * line.quantity;

  // Stock cap for the current variant — if we know it, respect it. If we
  // don't have an overlay for this product, fall back to a generous cap.
  const variantStock = overlay?.stock?.[line.colorId]?.[line.sizeId];
  const maxQty = typeof variantStock === 'number' && variantStock > 0 ? variantStock : 99;

  return (
    <article className={styles.line}>
      <Link to={`/product/${line.productId}`} className={styles.lineImage}>
        <img src={line.image} alt={line.title} loading="lazy" />
      </Link>

      <div className={styles.lineBody}>
        <Link to={`/product/${line.productId}`} className={styles.lineTitle}>
          {line.title}
        </Link>
        <div className={styles.lineMeta}>
          <span>Colour: {colorLabel}</span>
          <span>Size: {sizeLabel}</span>
        </div>

        <div className={styles.lineControls}>
          <QuantityPicker value={line.quantity} max={maxQty} onChange={onQuantityChange} />
          <button type="button" className={styles.removeBtn} onClick={onRemove}>
            Remove
          </button>
        </div>
      </div>

      <div className={styles.linePrice}>
        <div className={styles.linePriceTotal}>${lineTotal.toFixed(2)}</div>
        {line.quantity > 1 && (
          <div className={styles.linePriceUnit}>${line.unitPrice.toFixed(2)} each</div>
        )}
      </div>
    </article>
  );
}

function EmptyCart() {
  return (
    <main className={styles.root}>
      <div className={styles.empty}>
        <h1>Your cart is empty</h1>
        <p>Browse our gear and find something you'll wear for years.</p>
        <Link to="/" className={styles.emptyCta}>Shop products</Link>
      </div>
    </main>
  );
}
