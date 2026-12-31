import { formatNumber } from '../../utils/format.js';
import './AccountSummary.scss';

// 계좌 이름과 잔액. children은 이체 같은 버튼이다.
// 기준일시는 표 위(TableMeta)에도 있으므로 표가 없는 767 이하에서만 보인다.
export default function AccountSummary({ name, number, balance, asOf, children }) {
  return (
    <section className="account-summary" aria-label="계좌 요약">
      <div className="account-summary__account">
        <h2 className="account-summary__name">{name}</h2>
        <p className="account-summary__number">{number}</p>
      </div>
      <dl className="account-summary__balance">
        <dt className="account-summary__label">잔액</dt>
        <dd className="account-summary__amount">{formatNumber(balance)}원</dd>
        <dd className="account-summary__timestamp mobile-only">기준일시 {asOf}</dd>
      </dl>
      {children}
    </section>
  );
}
