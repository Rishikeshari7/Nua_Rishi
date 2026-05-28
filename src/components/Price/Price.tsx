import styles from './Price.module.scss';

interface PriceProps {
  price: number;
  salePrice?: number;
}

function format(value: number) {
  return value.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

export function Price({ price, salePrice }: PriceProps) {
  const onSale = typeof salePrice === 'number' && salePrice < price;
  return (
    <div className={styles.root} aria-label="Price">
      {onSale ? (
        <>
          <span className={styles.sale}>{format(salePrice)}</span>
          <span className={styles.original} aria-label={`Was ${format(price)}`}>{format(price)}</span>
        </>
      ) : (
        <span className={styles.current}>{format(price)}</span>
      )}
    </div>
  );
}
