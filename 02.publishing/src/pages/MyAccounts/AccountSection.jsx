import { useId, useState } from 'react';
import { useOutletContext } from 'react-router';
import AccountRow from '../../components/AccountRow/AccountRow.jsx';
import Button from '../../components/Button/Button.jsx';
import SectionHeader from '../../components/SectionHeader/SectionHeader.jsx';
import Table from '../../components/Table/Table.jsx';
import TableMeta from '../../components/TableMeta/TableMeta.jsx';
import TableState from '../../components/TableState/TableState.jsx';
import { formatNumber } from '../../utils/format.js';
import sortRows from '../../utils/sortRows.js';
import './AccountSection.scss';

// 거래내역 화면이 account로 계좌를 고른다
const historyOf = ({ id }) => `/transactions?account=${id}`;

function HistoryButton({ account, ...rest }) {
  return (
    <Button {...rest} to={historyOf(account)} aria-label={`${account.name} 조회`}>
      조회
    </Button>
  );
}

// 계좌 종류 하나. 768 이상은 표, 767 이하는 목록이다.
// dateColumn은 종류마다 다른 날짜 열 { key, label }, renderAction은 표의 조회 옆 버튼,
// renderRowAction은 목록의 버튼이며 없으면 조회를 보여 준다. detailOf는 목록의 계좌번호 뒤에 붙일 글자를 준다.
export default function AccountSection({
  title,
  accounts,
  asOf,
  dateColumn,
  renderAction,
  renderRowAction,
  detailOf,
}) {
  const contentId = useId();
  const { showUnavailable } = useOutletContext();
  const [expanded, setExpanded] = useState(true);
  const [sort, setSort] = useState(null);

  const columns = [
    { key: 'name', label: '계좌명', width: 440, sortable: true, rowHeader: true, wrap: true },
    { key: 'number', label: '계좌번호', width: 170, align: 'center', sortable: true },
    { key: 'opened', label: '신규일', width: 120, align: 'center', sortable: true },
    { ...dateColumn, width: 120, align: 'center', sortable: true },
    {
      key: 'balance',
      label: '잔액(원)',
      width: 170,
      align: 'right',
      tone: 'strong',
      sortable: true,
      render: ({ balance }) => formatNumber(balance),
    },
    {
      key: 'actions',
      label: '업무',
      width: 180,
      align: 'center',
      actions: true,
      render: (account) => (
        <>
          <HistoryButton account={account} variant="secondary" size="s" />
          {renderAction?.(account)}
        </>
      ),
    },
  ];

  return (
    <section className="account-section" aria-label={title}>
      <SectionHeader
        title={title}
        count={accounts.length}
        expanded={expanded}
        controls={contentId}
        onToggle={() => setExpanded(!expanded)}
      />
      {/* 접기 버튼은 768 이상에만 있으므로 접힌 내용도 768 이상에서만 숨긴다 */}
      <div id={contentId} className={expanded ? undefined : 'mobile-only'}>
        {accounts.length === 0 ? (
          <TableState role={undefined} message={`보유한 ${title} 계좌가 없습니다.`} />
        ) : (
          <>
            <div className="pc-only">
              <TableMeta
                count={`조회건수 총 ${accounts.length}건`}
                timestamp={`기준일시 ${asOf}`}
                className="account-section__meta"
              >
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
                  aria-label={`${title} 파일저장`}
                  onClick={() => showUnavailable('파일저장')}
                >
                  파일저장
                </Button>
              </TableMeta>
              <Table
                caption={`${title} 계좌`}
                summary={`계좌마다 계좌번호, 신규일, ${dateColumn.label}, 잔액과 업무 버튼을 보여 줍니다. 머리글의 버튼으로 정렬합니다.`}
                columns={columns}
                rows={sortRows(accounts, sort)}
                sort={sort}
                onSort={setSort}
              />
            </div>
            <div className="mobile-only">
              <ul className="account-section__list">
                {accounts.map((account) => (
                  <AccountRow
                    key={account.id}
                    name={account.name}
                    number={[account.number, detailOf?.(account)].filter(Boolean).join(' · ')}
                    amount={account.balance}
                    to={historyOf(account)}
                    action={
                      renderRowAction?.(account) ?? (
                        <HistoryButton account={account} variant="tonal" size="m" />
                      )
                    }
                  />
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
