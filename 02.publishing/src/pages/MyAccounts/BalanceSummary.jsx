import { formatNumber } from '../../utils/format.js';
import './BalanceSummary.scss';

// 총 잔액과 종류별 소계. 총 잔액은 items의 amount를 더한 값이다.
// 기준일시는 표 위(TableMeta)에도 있으므로 표가 없는 767 이하에서만 보인다.
export default function BalanceSummary({ items, asOf }) {
  const total = items.reduce((sum, { amount }) => sum + amount, 0);

  return (
    <section>
      <h2 className="visually-hidden">잔액 요약</h2>
      <dl className="balance-summary">
        <div className="balance-summary__total">
          <dt className="balance-summary__total-label">총 잔액</dt>
          <dd className="balance-summary__total-amount">{formatNumber(total)}원</dd>
          <dd className="balance-summary__timestamp mobile-only">기준일시 {asOf}</dd>
        </div>
        {items.map(({ label, amount }) => (
          <div key={label} className="balance-summary__item">
            <dt className="balance-summary__label">{label}</dt>
            <dd className="balance-summary__amount">{formatNumber(amount)}원</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
