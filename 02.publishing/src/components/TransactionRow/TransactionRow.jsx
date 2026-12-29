import { formatNumber } from '../../utils/format.js';
import './TransactionRow.scss';

// 모바일 거래 한 줄(li). amount가 음수면 출금, 양수면 입금이다.
export default function TransactionRow({ title, meta, amount, balance, className, ...rest }) {
  const type = amount < 0 ? 'out' : 'in';

  return (
    <li {...rest} className={['transaction-row', className].filter(Boolean).join(' ')}>
      <div className="transaction-row__info">
        <p className="transaction-row__title">{title}</p>
        <p className="transaction-row__meta">{meta}</p>
      </div>
      <div className="transaction-row__amounts">
        <p className={`transaction-row__amount transaction-row__amount--${type}`}>
          {/* 스크린리더가 부호를 읽지 않을 수 있어 글자로도 알린다 */}
          <span className="visually-hidden">{type === 'out' ? '출금 ' : '입금 '}</span>
          {type === 'out' ? '-' : '+'}
          {formatNumber(Math.abs(amount))}원
        </p>
        <p className="transaction-row__balance">잔액 {formatNumber(balance)}원</p>
      </div>
    </li>
  );
}
