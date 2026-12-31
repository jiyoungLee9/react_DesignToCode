import './KeyValue.scss';

// 이름과 값을 짝지어 보여 주는 정보. variant는 table(표)과 list(값을 오른쪽에 맞춘 상자)다.
// columns는 table에만 쓰고, 767 이하에서는 항상 1열이다.
export default function KeyValue({ items, variant = 'table', columns = 1, className, ...rest }) {
  return (
    <dl
      {...rest}
      className={[
        'key-value',
        variant === 'list' ? 'key-value--list' : columns === 2 && 'key-value--2',
        className,
      ]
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
