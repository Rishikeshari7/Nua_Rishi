import { useEffect, useMemo, useRef } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { variantOverlays } from '../data/variants';
import type { CartLine } from '../types/product';
import styles from './ThankYouPage.module.scss';

// Data passed via `navigate('/thank-you', { state: { lines, total } })`.
interface CheckoutState {
  lines: CartLine[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  orderNumber: string;
}

function isCheckoutState(value: unknown): value is CheckoutState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Partial<CheckoutState>;
  return (
    Array.isArray(v.lines) &&
    typeof v.subtotal === 'number' &&
    typeof v.total === 'number' &&
    typeof v.orderNumber === 'string'
  );
}

export function ThankYouPage() {
  const location = useLocation();
  const { clear } = useCart();

  const state = useMemo<CheckoutState | null>(
    () => (isCheckoutState(location.state) ? location.state : null),
    [location.state],
  );

  // Clear cart exactly once, after we've read the snapshot from navigate state.
  const hasCleared = useRef(false);
  useEffect(() => {
    if (state && !hasCleared.current) {
      hasCleared.current = true;
      clear();
    }
  }, [state, clear]);

  // Direct URL access (refresh, copy-paste) — no order context, bounce home.
  if (!state) return <Navigate to="/" replace />;

  return (
    <main className={styles.root}>
      <section className={styles.hero}>
        <div className={styles.checkmark} aria-hidden>✓</div>
        <p className={styles.eyebrow}>Order confirmed</p>
        <h1 className={styles.title}>Thank you for your order.</h1>
        <p className={styles.body}>
          We've sent a confirmation to your inbox. Your gear is being prepared and you'll get a
          tracking link as soon as it ships.
        </p>
        <p className={styles.orderNumber}>
          Order <strong>#{state.orderNumber}</strong>
        </p>
      </section>

      <section className={styles.summary} aria-label="Order summary">
        <h2 className={styles.summaryTitle}>Order summary</h2>

        <ul className={styles.lines}>
          {state.lines.map((line) => {
            const overlay = variantOverlays[line.productId];
            const colorLabel = overlay?.colors.find((c) => c.id === line.colorId)?.label ?? line.colorId;
            const sizeLabel = overlay?.sizes.find((s) => s.id === line.sizeId)?.label ?? line.sizeId.toUpperCase();
            return (
              <li key={`${line.productId}-${line.colorId}-${line.sizeId}`} className={styles.line}>
                <div className={styles.lineImage}>
                  <img src={line.image} alt={line.title} />
                </div>
                <div className={styles.lineBody}>
                  <p className={styles.lineTitle}>{line.title}</p>
                  <p className={styles.lineMeta}>
                    {colorLabel} · {sizeLabel} · Qty {line.quantity}
                  </p>
                </div>
                <div className={styles.linePrice}>${(line.unitPrice * line.quantity).toFixed(2)}</div>
              </li>
            );
          })}
        </ul>

        <dl className={styles.totals}>
          <div>
            <dt>Subtotal</dt>
            <dd>${state.subtotal.toFixed(2)}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{state.shipping === 0 ? <span className={styles.free}>Free</span> : `$${state.shipping.toFixed(2)}`}</dd>
          </div>
          <div>
            <dt>Tax</dt>
            <dd>${state.tax.toFixed(2)}</dd>
          </div>
          <div className={styles.totalRow}>
            <dt>Total</dt>
            <dd>${state.total.toFixed(2)}</dd>
          </div>
        </dl>
      </section>

      <div className={styles.actions}>
        <Link to="/" className={styles.cta}>Continue shopping</Link>
      </div>
    </main>
  );
}
