import { useOutletContext } from 'react-router';
import Button from '../../components/Button/Button.jsx';
import Notice from '../../components/Notice/Notice.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';
import { asOf, deposits, savings } from '../../mock/accounts.js';
import AccountSection from './AccountSection.jsx';
import BalanceSummary from './BalanceSummary.jsx';
import './MyAccounts.scss';

const notes = ['해지한 계좌는 목록에 표시되지 않습니다.', '표시된 정보는 모두 가상 데이터입니다.'];

const sumOf = (accounts) => accounts.reduce((sum, { balance }) => sum + balance, 0);

export default function MyAccounts() {
  usePageTitle('내 계좌');
  const { showUnavailable } = useOutletContext();

  // 버튼이 없으면 null을 주어 목록에서 조회 버튼을 보여 준다
  const transferButton = ({ id, name, transferable }, props) =>
    transferable ? (
      <Button {...props} to={`/transfer?from=${id}`} aria-label={`${name} 이체`}>
        이체
      </Button>
    ) : null;

  return (
    <div className="my-accounts">
      <PageHeader title="내 계좌" />
      <BalanceSummary
        asOf={asOf}
        items={[
          { label: '입출금', amount: sumOf(deposits) },
          { label: '예금·적금', amount: sumOf(savings) },
        ]}
      />
      <AccountSection
        title="입출금"
        accounts={deposits}
        asOf={asOf}
        dateColumn={{ key: 'lastUsed', label: '최근거래일' }}
        renderAction={(account) => transferButton(account, { size: 's' })}
        renderRowAction={(account) => transferButton(account, { variant: 'tonal', size: 'm' })}
      />
      <AccountSection
        title="예금·적금"
        accounts={savings}
        asOf={asOf}
        dateColumn={{ key: 'matures', label: '만기일' }}
        detailOf={({ matures }) => `만기 ${matures}`}
        renderAction={({ name, payable }) =>
          payable && (
            <Button
              variant="tonal"
              size="s"
              aria-label={`${name} 입금`}
              onClick={() => showUnavailable('입금')}
            >
              입금
            </Button>
          )
        }
      />
      <section className="my-accounts__empty">
        <h2 className="my-accounts__empty-title">외화 계좌</h2>
        <p className="my-accounts__empty-message">보유한 외화 계좌가 없습니다.</p>
      </section>
      {/* 거래내역으로 가는 방법이 폭마다 달라 첫 문장이 다르고, 종이에는 필요 없다 */}
      <div className="pc-only screen-only">
        <Notice title="알아두세요" items={['조회를 누르면 거래내역을 볼 수 있습니다.', ...notes]} />
      </div>
      <div className="mobile-only">
        <Notice
          title="알아두세요"
          items={['계좌를 선택하면 거래내역을 볼 수 있습니다.', ...notes]}
        />
      </div>
      <div className="print-only">
        <Notice title="알아두세요" items={notes} />
      </div>
    </div>
  );
}
