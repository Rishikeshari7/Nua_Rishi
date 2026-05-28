import type { ColorOption } from '../../types/product';
import styles from './ColorPicker.module.scss';

interface ColorPickerProps {
  colors: ColorOption[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function ColorPicker({ colors, selectedId, onSelect }: ColorPickerProps) {
  const selectedLabel = colors.find((c) => c.id === selectedId)?.label;

  return (
    <fieldset className={styles.root}>
      <legend className={styles.legend}>
        Colour{selectedLabel && <span className={styles.value}>: {selectedLabel}</span>}
      </legend>
      <div className={styles.swatches} role="radiogroup" aria-label="Colour">
        {colors.map((c) => {
          const isActive = c.id === selectedId;
          return (
            <button
              key={c.id}
              type="button"
              role="radio"
              aria-checked={isActive}
              aria-label={c.label}
              title={c.label}
              className={`${styles.swatch} ${isActive ? styles.active : ''}`}
              onClick={() => onSelect(c.id)}
            >
              <span className={styles.dot} style={{ backgroundColor: c.hex }} />
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}
