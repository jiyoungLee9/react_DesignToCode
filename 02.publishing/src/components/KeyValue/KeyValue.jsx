import './KeyValue.scss';

// 이름과 값을 짝지어 보여 주는 정보 표. 767 이하에서는 항상 1열이다.
export default function KeyValue({ items, columns = 1, className, ...rest }) {
  return (
    <dl
      {...rest}
      className={['key-value', columns === 2 && 'key-value--2', className]
        .filter(Boolean)
        .join(' ')}
    >
      {items.map(({ label, value }) => (
        <div key={label} className="key-value__pair">
          <dt className="key-value__label">{label}</dt>
          <dd className="key-value__value">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
