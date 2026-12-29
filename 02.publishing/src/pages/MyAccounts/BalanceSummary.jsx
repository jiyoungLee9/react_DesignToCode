import { formatNumber } from '../../utils/format.js';
import './BalanceSummary.scss';

// 총 잔액과 종류별 소계. 총 잔액은 items의 amount를 더한 값이다.
export default function BalanceSummary({ items }) {
  const total = items.reduce((sum, { amount }) => sum + amount, 0);

  return (
    <section>
      <h2 className="visually-hidden">잔액 요약</h2>
      <dl className="balance-summary">
        <div className="balance-summary__total">
          <dt className="balance-summary__total-label">총 잔액</dt>
          <dd className="balance-summary__total-amount">{formatNumber(total)}원</dd>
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
