import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import styles from './SiteHeader.module.scss';

export function SiteHeader() {
  const { totalQuantity } = useCart();
  return (
    <header className={styles.root}>
      <div className={styles.inner}>
        <Link className={styles.brand} to="/">
          <span className={styles.mark} aria-hidden>▲</span>
          Summit Outdoor
        </Link>
        <nav className={styles.nav}>
          <NavLink to="/" end>Shop</NavLink>
          <a href="#">Guides</a>
          <a href="#">Stories</a>
        </nav>
        <Link
          to="/cart"
          className={styles.cartBadge}
          aria-label={`Cart with ${totalQuantity} item${totalQuantity === 1 ? '' : 's'}`}
        >
          <span className={styles.cartIcon} aria-hidden>🛒</span>
          {totalQuantity > 0 && <span className={styles.cartCount}>{totalQuantity}</span>}
        </Link>
      </div>
    </header>
  );
}
