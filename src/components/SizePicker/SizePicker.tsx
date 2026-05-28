import type { SizeOption } from '../../types/product';
import styles from './SizePicker.module.scss';

const LOW_STOCK_THRESHOLD = 3;

interface SizePickerProps {
  sizes: SizeOption[];
  stockBySize: Record<string, number>;
  selectedId: string | null;
  onSelect: (id: string) => void;
}

type SizeStatus = 'available' | 'low' | 'sold-out';

function statusFor(stock: number): SizeStatus {
  if (stock <= 0) return 'sold-out';
  if (stock <= LOW_STOCK_THRESHOLD) return 'low';
  return 'available';
}

export function SizePicker({ sizes, stockBySize, selectedId, onSelect }: SizePickerProps) {
  return (
    <fieldset className={styles.root}>
      <legend className={styles.legend}>Size</legend>
      <div className={styles.grid} role="radiogroup" aria-label="Size">
        {sizes.map((s) => {
          const stock = stockBySize[s.id] ?? 0;
          const status = statusFor(stock);
          const isSoldOut = status === 'sold-out';
          const isActive = s.id === selectedId;

          return (
            <button
              key={s.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-disabled={isSoldOut}
              disabled={isSoldOut}
              className={`${styles.size} ${isActive ? styles.active : ''} ${styles[status]}`}
              onClick={() => !isSoldOut && onSelect(s.id)}
            >
              <span className={styles.label}>{s.label}</span>
              {status === 'low' && <span className={styles.note}>Only {stock} left</span>}
              {status === 'sold-out' && <span className={styles.note}>Sold out</span>}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
