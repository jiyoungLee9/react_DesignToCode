import { Link } from 'react-router';
import { formatNumber } from '../../utils/format.js';
import './AccountRow.scss';

// 모바일 계좌 한 줄(li). to를 주면 줄 전체가 링크의 클릭 영역이 된다.
export default function AccountRow({ name, number, amount, to, action, className, ...rest }) {
  return (
    <li {...rest} className={['account-row', className].filter(Boolean).join(' ')}>
      <div className="account-row__info">
        <p className="account-row__name">
          {to ? (
            <Link to={to} className="account-row__link">
              {name}
            </Link>
          ) : (
            name
          )}
        </p>
        <p className="account-row__number">{number}</p>
        <p className="account-row__amount">{formatNumber(amount)}원</p>
      </div>
      {action && <div className="account-row__action">{action}</div>}
    </li>
  );
}
