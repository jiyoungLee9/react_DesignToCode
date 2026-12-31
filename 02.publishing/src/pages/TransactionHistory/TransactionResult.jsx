import { useState } from 'react';
import { useOutletContext } from 'react-router';
import Button from '../../components/Button/Button.jsx';
import KeyValue from '../../components/KeyValue/KeyValue.jsx';
import Pagination from '../../components/Pagination/Pagination.jsx';
import SectionHeader from '../../components/SectionHeader/SectionHeader.jsx';
import Table from '../../components/Table/Table.jsx';
import TableMeta from '../../components/TableMeta/TableMeta.jsx';
import TableState from '../../components/TableState/TableState.jsx';
import TransactionRow from '../../components/TransactionRow/TransactionRow.jsx';
import { formatNumber } from '../../utils/format.js';
import sortRows from '../../utils/sortRows.js';
import './TransactionResult.scss';

const pageSize = 10;

// 정렬할 값이 key에 있어야 하므로 일시와 출금·입금을 따로 만든다 (utils/sortRows.js)
const toTableRow = (row) => ({
  ...row,
  dateTime: `${row.date} ${row.time}`,
  out: Math.max(-row.amount, 0),
  in: Math.max(row.amount, 0),
});

const columns = [
  { key: 'dateTime', label: '일시', width: 200, align: 'center', sortable: true, rowHeader: true },
  { key: 'title', label: '내용', width: 320, sortable: true, wrap: true },
  { key: 'type', label: '구분', width: 140, align: 'center', sortable: true },
  {
    key: 'out',
    label: '출금(원)',
    width: 170,
    align: 'right',
    tone: 'fall',
    sortable: true,
    render: (row) => row.out > 0 && formatNumber(row.out),
  },
  {
    key: 'in',
    label: '입금(원)',
    width: 170,
    align: 'right',
    tone: 'rise',
    sortable: true,
    render: (row) => row.in > 0 && formatNumber(row.in),
  },
  {
    key: 'balance',
    label: '잔액(원)',
    width: 200,
    align: 'right',
    tone: 'strong',
    sortable: true,
    render: ({ balance }) => formatNumber(balance),
  },
];

// 조회 결과. 768 이상은 정렬되는 표, 767 이하는 날짜별 목록이고 쪽 번호는 함께 쓴다.
// result는 search()의 결과, condition은 인쇄에만 나오는 조회 조건이다. 새로 조회하면 부모가 key를 바꿔 정렬과 쪽을 처음으로 돌린다.
export default function TransactionResult({ result, condition, asOf }) {
  const { rows, deposit, withdrawal } = result;
  const { showUnavailable } = useOutletContext();
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);

  const total = Math.ceil(rows.length / pageSize);
  const paginate = (list) => list.slice((page - 1) * pageSize, page * pageSize);
  const days = Object.entries(Object.groupBy(paginate(rows), ({ date }) => date));

  const handleSort = (next) => {
    setSort(next);
    setPage(1);
  };

  const pcHeader = (
    <>
      <SectionHeader title="거래내역" count={rows.length} />
      <TableMeta count={`최근거래내역 총 ${rows.length}건`} timestamp={`기준일시 ${asOf}`}>
        <Button
          variant="secondary"
          size="s"
          leadingIcon="print"
          aria-label="화면 전체 인쇄"
          onClick={() => window.print()}
        >
          인쇄
        </Button>
        <Button
          variant="secondary"
          size="s"
          leadingIcon="download"
          aria-label="거래내역 파일저장"
          onClick={() => showUnavailable('파일저장')}
        >
          파일저장
        </Button>
      </TableMeta>
      <p className="transaction-result__condition print-only">
        조회기간 {condition}
        {total > 0 && ` (총 ${rows.length}건 중 ${page}/${total}쪽)`}
      </p>
      <KeyValue
        columns={2}
        items={[
          {
            label: '입금합계(건수)',
            value: `${formatNumber(deposit.amount)}원 (${deposit.count}건)`,
          },
          {
            label: '출금합계(건수)',
            value: `${formatNumber(withdrawal.amount)}원 (${withdrawal.count}건)`,
          },
        ]}
      />
    </>
  );

  return (
    <div className="transaction-result">
      <div className="pc-only">
        <div className="transaction-result__pc">
          {pcHeader}
          {rows.length > 0 && (
            <Table
              caption="거래내역"
              summary="거래마다 일시, 내용, 구분, 출금액, 입금액과 거래 후 잔액을 보여 줍니다. 머리글의 버튼으로 정렬합니다."
              columns={columns}
              rows={paginate(sortRows(rows.map(toTableRow), sort))}
              sort={sort}
              onSort={handleSort}
            />
          )}
        </div>
      </div>
      <div className="mobile-only">
        <h2 className="visually-hidden">거래내역</h2>
        <dl className="transaction-result__totals">
          {[
            ['입금', deposit],
            ['출금', withdrawal],
          ].map(([label, { count, amount }]) => (
            <div key={label} className="transaction-result__total">
              <dt className="transaction-result__total-label">
                {label} {count}건
              </dt>
              <dd className="transaction-result__total-amount">{formatNumber(amount)}원</dd>
            </div>
          ))}
        </dl>
        {days.map(([date, items]) => (
          <div key={date} className="transaction-result__day">
            <h3 className="transaction-result__date">{date}</h3>
            <ul>
              {items.map(({ id, time, title, type, amount, balance }) => (
                <TransactionRow
                  key={id}
                  title={title}
                  meta={`${time} · ${type}`}
                  amount={amount}
                  balance={balance}
                />
              ))}
            </ul>
          </div>
        ))}
      </div>
      {rows.length === 0 ? (
        // 결과 수는 화면의 status가 알리므로 여기서는 다시 알리지 않는다
        <TableState role={undefined} message="조건에 맞는 거래가 없습니다." />
      ) : (
        <Pagination page={page} total={total} onChange={setPage} />
      )}
    </div>
  );
}
