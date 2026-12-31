import Button from '../../components/Button/Button.jsx';
import KeyValue from '../../components/KeyValue/KeyValue.jsx';
import Notice from '../../components/Notice/Notice.jsx';
import SectionHeader from '../../components/SectionHeader/SectionHeader.jsx';
import { formatNumber } from '../../utils/format.js';
import { describeAccount, summarize } from './transfer.js';
import './TransferResult.scss';

// 이체 완료. 768 이상은 표, 767 이하는 목록으로 보여 준다.
export default function TransferResult({
  account,
  recipient,
  amount,
  toMemo,
  fromMemo,
  transferredAt,
  onRestart,
}) {
  const itemsWith = (from) => [
    ...summarize({ recipient, amount, from }),
    { label: '받는 분 통장 표시', value: toMemo },
    { label: '내 통장 표시', value: fromMemo },
    { label: '이체 일시', value: transferredAt },
  ];

  return (
    <>
      <Notice
        tone="success"
        title={`${recipient.name} 님에게 ${formatNumber(amount)}원을 보냈습니다.`}
      />
      <section aria-label="이체 내용" className="transfer-result">
        <SectionHeader title="이체 내용" />
        <div className="pc-only">
          <KeyValue items={itemsWith(describeAccount(account))} />
        </div>
        <div className="mobile-only">
          <KeyValue
            variant="list"
            items={itemsWith(account.name)}
            className="transfer-result__list"
          />
        </div>
      </section>
      <div className="transfer-result__actions">
        <Button to={`/transactions?account=${account.id}`}>거래내역 보기</Button>
        <Button variant="secondary" onClick={onRestart}>
          추가 이체
        </Button>
      </div>
    </>
  );
}
