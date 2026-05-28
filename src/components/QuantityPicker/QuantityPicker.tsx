import styles from './QuantityPicker.module.scss';

interface QuantityPickerProps {
  value: number;
  min?: number;
  max: number;
  onChange: (value: number) => void;
  disabled?: boolean;
}

export function QuantityPicker({ value, min = 1, max, onChange, disabled }: QuantityPickerProps) {
  const clamp = (n: number) => Math.max(min, Math.min(max, n));
  const atMin = value <= min;
  const atMax = value >= max;

  return (
    <div className={styles.root} aria-label="Quantity">
      <button
        type="button"
        className={styles.btn}
        onClick={() => onChange(clamp(value - 1))}
        disabled={disabled || atMin}
        aria-label="Decrease quantity"
      >
        −
      </button>
      <input
        type="number"
        className={styles.input}
        value={value}
        min={min}
        max={max}
        disabled={disabled}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (!Number.isNaN(n)) onChange(clamp(n));
        }}
        aria-label="Quantity"
      />
      <button
        type="button"
        className={styles.btn}
        onClick={() => onChange(clamp(value + 1))}
        disabled={disabled || atMax}
        aria-label="Increase quantity"
      >
        +
      </button>
    </div>
  );
}
