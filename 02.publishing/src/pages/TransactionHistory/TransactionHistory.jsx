import { useState } from 'react';
import { flushSync } from 'react-dom';
import { useOutletContext, useSearchParams } from 'react-router';
import Button from '../../components/Button/Button.jsx';
import FilterSheet from '../../components/FilterSheet/FilterSheet.jsx';
import Icon from '../../components/Icon/Icon.jsx';
import Notice from '../../components/Notice/Notice.jsx';
import TableState from '../../components/TableState/TableState.jsx';
import usePageTitle from '../../hooks/usePageTitle.js';
import PageHeader from '../../layouts/PageHeader/PageHeader.jsx';
import { asOf, deposits, savings } from '../../mock/accounts.js';
import { transactions } from '../../mock/transactions.js';
import AccountSummary from './AccountSummary.jsx';
import FilterFields from './FilterFields.jsx';
import TransactionResult from './TransactionResult.jsx';
import { describe, describeDates, initialConditions, search, validate } from './search.js';
import './TransactionHistory.scss';

// 내 계좌와 같은 값과 이름을 쓴다. 정기예금처럼 둘 다 아니면 버튼이 없다
function AccountAction({ account }) {
  const { showUnavailable } = useOutletContext();
  const { id, name, transferable, payable } = account;
  if (transferable) {
    return (
      <Button to={`/transfer?from=${id}`} aria-label={`${name} 이체`}>
        이체
      </Button>
    );
  }
  return (
    payable && (
      <Button aria-label={`${name} 입금`} onClick={() => showUnavailable('입금')}>
        입금
      </Button>
    )
  );
}

// 고치는 중인 조건(draft)과 조회한 조건(applied)을 나누어, 조회를 눌렀을 때만 결과를 바꾼다
function AccountHistory({ account }) {
  const [applied, setApplied] = useState(initialConditions);
  const [draft, setDraft] = useState(initialConditions);
  const [error, setError] = useState(null);
  const [searchCount, setSearchCount] = useState(0);
  const [sheetOpen, setSheetOpen] = useState(false);

  const result = search(transactions[account.id], applied);

  const change = (next) => {
    setDraft(next);
    setError(null);
  };

  const submit = (event) => {
    event.preventDefault();
    const { elements } = event.currentTarget;
    const found = validate(draft);
    // 오류 문구를 화면에 그린 뒤 초점을 옮겨야 스크린리더가 새 문구를 읽는다
    flushSync(() => setError(found));
    if (found) {
      elements[found.field].focus();
      return;
    }
    setApplied(draft);
    setSearchCount(searchCount + 1);
    setSheetOpen(false);
  };

  // 창은 조회한 조건으로 열고, 조회하지 않고 닫으면 고치던 조건을 버린다
  const toggleSheet = (open) => {
    change(applied);
    setSheetOpen(open);
  };

  const fieldProps = { value: draft, error, onChange: change };

  return (
    <>
      <AccountSummary {...account} asOf={asOf}>
        <AccountAction account={account} />
      </AccountSummary>
      <div className="pc-only screen-only">
        <form
          className="transaction-history__filter"
          aria-label="조회 조건"
          noValidate
          onSubmit={submit}
        >
          <FilterFields {...fieldProps}>
            <Button type="submit" variant="secondary" size="m">
              조회
            </Button>
          </FilterFields>
        </form>
      </div>
      <div className="mobile-only">
        <button
          type="button"
          className="transaction-history__trigger"
          aria-haspopup="dialog"
          onClick={() => toggleSheet(true)}
        >
          <span>
            <span className="visually-hidden">조회 조건 </span>
            {describe(applied)}
          </span>
          <Icon name="chevron-down" size="m" className="transaction-history__trigger-icon" />
        </button>
      </div>
      <FilterSheet open={sheetOpen} onSubmit={submit} onClose={() => toggleSheet(false)}>
        <FilterFields variant="sheet" {...fieldProps} />
      </FilterSheet>
      <section aria-label="조회 결과">
        <p role="status" className="visually-hidden">
          {searchCount > 0 && `${describe(applied)} 거래 ${result.rows.length}건을 조회했습니다.`}
        </p>
        <TransactionResult
          key={searchCount}
          result={result}
          condition={describeDates(applied)}
          asOf={asOf}
        />
      </section>
    </>
  );
}

export default function TransactionHistory() {
  usePageTitle('거래내역');
  const [params] = useSearchParams();
  const accounts = [...deposits, ...savings];
  const id = params.get('account');
  const account = id === null ? accounts[0] : accounts.find((item) => item.id === id);

  return (
    <div className="transaction-history">
      <PageHeader title="거래내역" parents={[{ label: '내 계좌', to: '/accounts' }]} />
      {account ? (
        <AccountHistory key={account.id} account={account} />
      ) : (
        <div className="transaction-history__missing">
          <TableState role={undefined} message="계좌를 찾을 수 없습니다." />
          <Button to="/accounts" variant="secondary" size="m">
            내 계좌로 이동
          </Button>
        </div>
      )}
      <Notice tone="neutral" title="예금자보호">
        이 서비스의 상품은 가상이며 실제 예금자보호 대상이 아닙니다.
      </Notice>
    </div>
  );
}
