import { useState } from 'react';
import AccountRow from '../../../components/AccountRow/AccountRow.jsx';
import Button from '../../../components/Button/Button.jsx';
import FaqItem from '../../../components/FaqItem/FaqItem.jsx';
import KeyValue from '../../../components/KeyValue/KeyValue.jsx';
import ResultItem from '../../../components/ResultItem/ResultItem.jsx';
import Pagination from '../../../components/Pagination/Pagination.jsx';
import ProductCard from '../../../components/ProductCard/ProductCard.jsx';
import Table from '../../../components/Table/Table.jsx';
import TableMeta from '../../../components/TableMeta/TableMeta.jsx';
import TransactionRow from '../../../components/TransactionRow/TransactionRow.jsx';
import { formatNumber } from '../../../utils/format.js';
import sortRows from '../../../utils/sortRows.js';
import ComponentDoc from '../ComponentDoc/ComponentDoc.jsx';
import GuidePage from '../GuidePage/GuidePage.jsx';
import './DataGuide.scss';

const accounts = [
  {
    id: 1,
    name: '데모 생활비 통장',
    number: '000-00-000101',
    opened: '2024.03.04',
    lastUsed: '2027.03.15',
    balance: 1250000,
  },
  {
    id: 2,
    name: '데모 모임 통장',
    number: '000-00-000102',
    opened: '2025.03.04',
    lastUsed: '2027.03.10',
    balance: 300000,
  },
];

const accountColumns = [
  { key: 'name', label: '계좌명', width: 440, sortable: true, rowHeader: true, wrap: true },
  { key: 'number', label: '계좌번호', width: 170, align: 'center', sortable: true },
  { key: 'opened', label: '신규일', width: 120, align: 'center', sortable: true },
  { key: 'lastUsed', label: '최근거래일', width: 120, align: 'center', sortable: true },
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
    render: ({ name }) => (
      <>
        <Button variant="secondary" size="s" to="/transactions" aria-label={`${name} 조회`}>
          조회
        </Button>
        <Button size="s" aria-label={`${name} 이체`}>
          이체
        </Button>
      </>
    ),
  },
];

const transactions = [
  {
    id: 1,
    date: '2027.03.15',
    time: '09:00',
    title: '이데모',
    type: '이체',
    amount: 100000,
    balance: 1250000,
  },
  {
    id: 2,
    date: '2027.03.10',
    time: '14:00',
    title: '데모 모임 통장',
    type: '이체',
    amount: -50000,
    balance: 1150000,
  },
];

const transactionColumns = [
  {
    key: 'date',
    label: '일시',
    width: 200,
    align: 'center',
    rowHeader: true,
    render: ({ date, time }) => `${date} ${time}`,
  },
  { key: 'title', label: '내용', width: 320, wrap: true },
  { key: 'type', label: '구분', width: 140, align: 'center' },
  {
    key: 'out',
    label: '출금(원)',
    width: 170,
    align: 'right',
    tone: 'fall',
    render: ({ amount }) => amount < 0 && formatNumber(-amount),
  },
  {
    key: 'in',
    label: '입금(원)',
    width: 170,
    align: 'right',
    tone: 'rise',
    render: ({ amount }) => amount > 0 && formatNumber(amount),
  },
  {
    key: 'balance',
    label: '잔액(원)',
    width: 200,
    align: 'right',
    tone: 'strong',
    render: ({ balance }) => formatNumber(balance),
  },
];

const channels = [
  { label: '인터넷', tone: 'brand' },
  { label: '모바일', tone: 'brand' },
  { label: '영업점', tone: 'neutral' },
];

const products = [
  {
    id: 1,
    title: '데모 차곡 자유적금',
    description: '원할 때 원하는 만큼 모으는 적금',
    channels,
    maxRate: 3,
    minRate: 2,
  },
  {
    id: 2,
    title: '데모 개인사업자 정기적금',
    description: '매달 같은 금액을 모으는 개인사업자용 적금',
    channels,
    maxRate: 3.5,
    minRate: 2.5,
  },
  {
    id: 3,
    title: '데모 앱으로 모으기 적금',
    description: '앱에서 가입하는 간편 적금',
    channels: [channels[1]],
    maxRate: 2.5,
    minRate: 2.5,
  },
];

// 컴포넌트 예제: Table·TableMeta·Pagination·KeyValue·AccountRow·TransactionRow·ProductCard·FaqItem·ResultItem
export default function DataGuide() {
  const [sort, setSort] = useState(null);
  const [page, setPage] = useState(1);
  const [favorites, setFavorites] = useState([]);

  const toggleFavorite = (id, next) =>
    setFavorites(next ? [...favorites, id] : favorites.filter((item) => item !== id));

  return (
    <GuidePage title="데이터 컴포넌트 예제">
      <ComponentDoc
        name="Table"
        description="계좌, 거래처럼 행과 열로 비교하는 데이터를 보여 줍니다."
        code={`const columns = [
  { key: 'name', label: '계좌명', width: 440, sortable: true, rowHeader: true, wrap: true },
  { key: 'balance', label: '잔액(원)', width: 170, align: 'right', tone: 'strong',
    render: (row) => formatNumber(row.balance) },
];

<Table caption="입출금 계좌" summary="계좌명과 잔액을 보여 줍니다."
  columns={columns} rows={sortRows(rows, sort)} sort={sort} onSort={setSort} />`}
        props={[
          ['caption', '글자', '필수', '표 제목. 화면에는 보이지 않고 스크린리더가 읽습니다.'],
          ['summary', '글자', '필수', '표의 구조나 읽는 방법. caption과 다른 문구로 씁니다.'],
          ['columns', '배열', '필수', '열. 아래 columns 항목을 넣습니다.'],
          ['rows', '배열', '필수', '행. 행마다 겹치지 않는 id가 있어야 합니다.'],
          [
            'sort',
            '{ key, direction }',
            '없음',
            '정렬한 열과 방향(ascending · descending). 부모가 관리합니다.',
          ],
          [
            'onSort',
            '함수',
            '없음',
            '머리글을 누르면 다음 { key, direction }을 받습니다. sortable 열이 있으면 필수입니다. rows 순서는 부모가 바꿉니다(utils/sortRows.js).',
          ],
          [
            'columns: key, label',
            '글자',
            '필수',
            '열 이름과 머리글. render가 없으면 row[key]를 보여 줍니다.',
          ],
          ['columns: width', '숫자', '없음', '열 폭(px). 표가 좁아지면 내용에 맞게 줄어듭니다.'],
          ['columns: align', 'left · center · right', 'left', '정렬 위치. 금액은 right를 씁니다.'],
          ['columns: tone', 'strong · muted · rise · fall', '없음', '글자 굵기와 색'],
          ['columns: sortable', 'true · false', 'false', '머리글을 정렬 버튼으로 만듭니다.'],
          [
            'columns: rowHeader',
            'true · false',
            'false',
            '그 행을 대표하는 열. 행 제목(th)이 됩니다.',
          ],
          ['columns: wrap', 'true · false', 'false', '긴 글자를 줄바꿈합니다. 이름 열에 씁니다.'],
          ['columns: actions', 'true · false', 'false', '버튼을 넣는 열'],
          ['columns: render', '함수', '없음', 'row를 받아 셀 내용을 만듭니다.'],
          [
            '그 밖',
            'table 속성',
            '없음',
            'id, className 등을 바깥 스크롤 영역이 아닌 table에 전달합니다.',
          ],
        ]}
        notes={[
          'rowHeader는 표마다 한 열에 줍니다. 스크린리더가 셀을 읽을 때 어느 행인지 함께 알려 줍니다.',
          '행마다 반복되는 버튼에는 aria-label로 "데모 생활비 통장 조회"처럼 대상을 함께 적습니다.',
          '표가 화면보다 넓으면 표만 가로로 스크롤되고, 그때만 키보드 초점을 받습니다. 업무 화면에서는 767px 이하에서 목록으로 바꿉니다.',
          '내용이 없거나 불러오는 중이면 Table 대신 TableState를 보여 줍니다.',
        ]}
      >
        <TableMeta count="조회건수 총 2건" timestamp="기준일시 2027.03.15 10:00">
          <Button variant="secondary" size="s" leadingIcon="print">
            인쇄
          </Button>
          <Button variant="secondary" size="s" leadingIcon="download">
            파일저장
          </Button>
        </TableMeta>
        <p className="data-guide__hint">표가 화면보다 넓으면 옆으로 밀어서 볼 수 있습니다.</p>
        <Table
          caption="입출금 계좌"
          summary="계좌마다 계좌번호, 신규일, 최근거래일, 잔액과 업무 버튼을 보여 줍니다. 머리글의 버튼으로 정렬합니다."
          columns={accountColumns}
          rows={sortRows(accounts, sort)}
          sort={sort}
          onSort={setSort}
        />
      </ComponentDoc>

      <ComponentDoc
        name="TableMeta"
        description="표 위에 조회건수, 기준일시, 표에 쓰는 버튼을 보여 줍니다."
        code={`<TableMeta count="조회건수 총 2건" timestamp="기준일시 2027.03.15 10:00">
  <Button variant="secondary" size="s" leadingIcon="print">인쇄</Button>
</TableMeta>`}
        props={[
          ['count', '글자', '필수', '조회건수'],
          ['timestamp', '글자', '없음', '기준일시'],
          ['children', '요소', '없음', '오른쪽 버튼'],
          ['그 밖', 'div 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={['버튼은 secondary, s 크기를 씁니다.']}
      >
        <TableMeta count="최근거래내역 총 8건" timestamp="기준일시 2027.03.15 10:00">
          <Button
            variant="secondary"
            size="s"
            leadingIcon="download"
            aria-label="거래내역 파일저장"
          >
            파일저장
          </Button>
        </TableMeta>
      </ComponentDoc>

      <ComponentDoc
        name="Pagination"
        description="목록을 여러 페이지로 나눌 때 페이지를 옮깁니다."
        code={`<Pagination page={page} total={10} onChange={setPage} />`}
        props={[
          ['page', '숫자', '필수', '현재 페이지. 1부터 시작하고 부모가 관리합니다.'],
          ['total', '숫자', '필수', '전체 페이지 수. 번호는 5개까지 보입니다.'],
          ['onChange', '함수', '필수', '옮길 페이지 번호를 받습니다.'],
          [
            'label',
            '글자',
            '페이지 이동',
            '스크린리더가 읽는 영역 이름. 한 화면에 둘 이상이면 다르게 줍니다.',
          ],
          ['그 밖', 'nav 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '현재 페이지는 aria-current="page"로 알립니다.',
          '첫 페이지와 마지막 페이지에서 화살표는 눌러도 동작하지 않지만 초점은 유지합니다.',
        ]}
      >
        <Pagination page={page} total={10} onChange={setPage} />
        <p role="status">10페이지 중 {page}페이지</p>
      </ComponentDoc>

      <ComponentDoc
        name="KeyValue"
        description="이름과 값을 짝지어 보여 주는 정보 표입니다."
        code={`<KeyValue columns={2} items={[{ label: '계좌명', value: '데모 생활비 통장' }]} />`}
        props={[
          ['items', '{ label, value } 배열', '필수', '이름과 값. label은 겹치지 않게 씁니다.'],
          ['variant', 'table · list', 'table', '표 모양 · 값을 오른쪽에 맞춘 상자 모양'],
          [
            'columns',
            '1 · 2',
            '1',
            '한 줄에 놓을 짝의 수. table에만 쓰고 767px 이하에서는 항상 1입니다.',
          ],
          ['그 밖', 'dl 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '행과 열로 비교하는 데이터에는 Table을 씁니다.',
          'list는 확인 창처럼 좁은 곳에 씁니다. Dialog의 details도 이 모양입니다.',
        ]}
      >
        <KeyValue
          columns={2}
          items={[
            { label: '계좌명', value: '데모 생활비 통장' },
            { label: '계좌번호', value: '000-00-000101' },
            { label: '신규일', value: '2024.03.04' },
          ]}
        />
        <KeyValue items={[{ label: '입금합계(건수)', value: '2,100,000원 (2건)' }]} />
        <KeyValue
          variant="list"
          items={[
            { label: '받는 분', value: '김가상' },
            { label: '이체 금액', value: '50,000원' },
          ]}
        />
      </ComponentDoc>

      <ComponentDoc
        name="AccountRow"
        description="모바일에서 계좌를 한 줄씩 보여 줍니다. PC에서는 Table을 씁니다."
        code={`<ul>
  <AccountRow name="데모 생활비 통장" number="000-00-000101" amount={1250000} to="/transactions"
    action={<Button variant="tonal" size="m" aria-label="데모 생활비 통장 이체">이체</Button>} />
</ul>`}
        props={[
          ['name', '글자', '필수', '계좌명'],
          ['number', '글자', '필수', '계좌번호'],
          ['amount', '숫자', '필수', '잔액'],
          ['to', '주소', '없음', '주면 줄 전체를 눌러 이동합니다.'],
          ['action', '요소', '없음', '오른쪽 버튼. 줄과 따로 눌립니다.'],
          ['그 밖', 'li 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          'li이므로 ul 안에 넣습니다. 줄 사이 간격(4px)은 ul에서 줍니다.',
          '링크 이름은 계좌명입니다. 초점 표시는 줄 전체에 그려집니다.',
        ]}
      >
        <ul className="data-guide__list">
          {accounts.map(({ id, name, number, balance }) => (
            <AccountRow
              key={id}
              name={name}
              number={number}
              amount={balance}
              to="/transactions"
              action={
                <Button variant="tonal" size="m" aria-label={`${name} 이체`}>
                  이체
                </Button>
              }
            />
          ))}
        </ul>
      </ComponentDoc>

      <ComponentDoc
        name="TransactionRow"
        description="모바일에서 거래를 한 줄씩 보여 줍니다. PC에서는 Table을 씁니다. 화면 폭을 줄이면 아래 예제가 표에서 목록으로 바뀝니다."
        code={`<div className="pc-only">
  <Table … />
</div>
<div className="mobile-only">
  <h3>2027.03.10</h3>
  <ul>
    <TransactionRow title="데모 모임 통장" meta="14:00 · 이체" amount={-50000} balance={1150000} />
  </ul>
</div>`}
        props={[
          ['title', '글자', '필수', '거래 내용'],
          ['meta', '글자', '필수', '시각과 구분'],
          ['amount', '숫자', '필수', '음수는 출금(-, 파랑), 양수는 입금(+, 빨강)'],
          ['balance', '숫자', '필수', '거래 후 잔액'],
          ['그 밖', 'li 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          'li이므로 ul 안에 넣고, 날짜별로 제목과 ul을 하나씩 만듭니다.',
          '0 이상은 입금으로 표시합니다. 부호와 함께 "출금", "입금"을 숨김 글자로 넣어 스크린리더도 구분할 수 있습니다.',
          'pc-only와 mobile-only로 감싸면 폭에 맞는 쪽만 보이고, 스크린리더도 그쪽만 읽습니다. 인쇄에는 항상 pc-only 쪽이 나옵니다. 두 쪽에 같은 id를 쓰지 않습니다.',
        ]}
      >
        <div className="pc-only">
          <Table
            caption="거래내역"
            summary="거래 일시마다 내용, 구분, 출금액, 입금액, 거래 후 잔액을 보여 줍니다."
            columns={transactionColumns}
            rows={transactions}
          />
        </div>
        <div className="mobile-only">
          <div className="data-guide__days">
            {transactions.map(({ id, date, time, title, type, amount, balance }) => (
              <div key={id}>
                <h4 className="data-guide__date">{date}</h4>
                <ul>
                  <TransactionRow
                    title={title}
                    meta={`${time} · ${type}`}
                    amount={amount}
                    balance={balance}
                  />
                </ul>
              </div>
            ))}
          </div>
        </div>
      </ComponentDoc>

      <ComponentDoc
        name="ProductCard"
        description="예금·적금 상품을 카드로 보여 줍니다."
        code={`<ul>
  <ProductCard title="데모 차곡 자유적금" description="원할 때 원하는 만큼 모으는 적금"
    channels={[{ label: '인터넷', tone: 'brand' }]} maxRate={3} minRate={2} term="12개월 세전"
    to="/products" favorite={favorite} onFavoriteChange={setFavorite} />
</ul>`}
        props={[
          ['title', '글자', '필수', '상품명'],
          ['description', '글자', '필수', '한 줄 설명'],
          ['channels', '{ label, tone } 배열', '빈 배열', '가입 채널. tone은 Badge의 tone입니다.'],
          [
            'maxRate, minRate',
            '숫자',
            '필수',
            '최고·최저 금리(연 %). 소수 둘째 자리까지 보여 줍니다.',
          ],
          ['term', '글자', '필수', '금리 기준. 예: 12개월 세전'],
          ['to', '주소', '필수', '상세보기 링크. 카드 전체를 눌러 이동합니다.'],
          ['favorite', 'true · false', 'false', '관심 상품 여부. 부모가 관리합니다.'],
          [
            'onFavoriteChange',
            '함수',
            '없음',
            '관심 버튼을 누르면 바뀔 값(true · false)을 받습니다.',
          ],
          ['headingLevel', '2 ~ 6', '3', '상품명의 제목 단계. 화면의 제목 순서에 맞춥니다.'],
          ['그 밖', 'li 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          'li이므로 ul 안에 넣습니다.',
          '링크 이름은 "데모 차곡 자유적금 상세보기"처럼 상품명을 포함합니다.',
          '관심 버튼은 카드와 따로 눌립니다. 켜지면 하트를 채우고 스크린리더에도 알립니다.',
        ]}
      >
        <ul className="data-guide__cards">
          {products.map(({ id, ...product }) => (
            <ProductCard
              key={id}
              {...product}
              term="12개월 세전"
              to="/products"
              headingLevel={4}
              favorite={favorites.includes(id)}
              onFavoriteChange={(next) => toggleFavorite(id, next)}
            />
          ))}
        </ul>
      </ComponentDoc>

      <ComponentDoc
        name="FaqItem"
        description="자주 묻는 질문 한 줄입니다. 질문을 누르면 답변을 펼치고 접습니다."
        code={`<ul>
  <FaqItem question="이체 한도는 얼마인가요?" answer="한 번에 1,000,000원까지 보낼 수 있습니다." />
</ul>`}
        props={[
          ['question', '글자', '필수', '질문'],
          ['answer', '글자', '필수', '답변'],
          ['headingLevel', '2 ~ 6', '3', '질문의 제목 단계. 화면의 제목 순서에 맞춥니다.'],
          ['defaultExpanded', 'true · false', 'false', '처음에 펼쳐 둘지 여부'],
          ['그 밖', 'li 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          'li이므로 ul 안에 넣습니다.',
          '펼침 상태는 aria-expanded로 알립니다. 여러 개를 함께 펼칠 수 있습니다.',
          '목록의 key를 바꾸면 모두 처음 상태로 돌아갑니다.',
        ]}
      >
        <ul>
          <FaqItem
            question="이체 한도는 얼마인가요?"
            answer="한 번에 1,000,000원까지 보낼 수 있습니다. 가상 화면이라 실제로 이체되지 않습니다."
            headingLevel={4}
            defaultExpanded
          />
          <FaqItem
            question="예금 계좌에서는 왜 이체할 수 없나요?"
            answer="예금과 적금은 만기까지 맡겨 두는 계좌라 이체할 수 없습니다."
            headingLevel={4}
          />
        </ul>
      </ComponentDoc>

      <ComponentDoc
        name="ResultItem"
        description="통합검색 결과 한 줄입니다. 줄 전체가 링크의 클릭 영역입니다."
        code={`<ul>
  <ResultItem title="데모 목표 모으기 적금" description="목표 금액을 정하고 매달 모으는 적금" to="/products/304" />
</ul>`}
        props={[
          ['title', '글자', '필수', '링크 글자'],
          ['description', '글자', '필수', '설명'],
          ['to', '주소', '필수', '이동할 화면'],
          ['그 밖', 'li 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={['li이므로 ul 안에 넣습니다.']}
      >
        <ul>
          <ResultItem
            title="데모 목표 모으기 적금"
            description="목표 금액을 정하고 매달 모으는 적금"
            to="/products/304"
          />
          <ResultItem
            title="상품 찾기"
            description="예금과 적금을 종류와 금리로 찾아봅니다."
            to="/products"
          />
        </ul>
      </ComponentDoc>
    </GuidePage>
  );
}
