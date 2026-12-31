import { useState } from 'react';
import Breadcrumb from '../../../components/Breadcrumb/Breadcrumb.jsx';
import Button from '../../../components/Button/Button.jsx';
import Chip from '../../../components/Chip/Chip.jsx';
import FilterSheet from '../../../components/FilterSheet/FilterSheet.jsx';
import Footer from '../../../components/Footer/Footer.jsx';
import GNB from '../../../components/GNB/GNB.jsx';
import PageTitle from '../../../components/PageTitle/PageTitle.jsx';
import SearchPanel from '../../../components/SearchPanel/SearchPanel.jsx';
import SectionHeader from '../../../components/SectionHeader/SectionHeader.jsx';
import SuggestedKeywords from '../../../components/SuggestedKeywords/SuggestedKeywords.jsx';
import ComponentDoc from '../ComponentDoc/ComponentDoc.jsx';
import Example from '../Example/Example.jsx';
import GuidePage from '../GuidePage/GuidePage.jsx';
import './LayoutGuide.scss';

// 예제의 링크는 모두 이 화면으로 온다
const here = '/guide/layout';
const items = [
  { label: '내 계좌', to: here, current: 'page' },
  { label: '이체', to: here },
  { label: '상품', to: here },
  { label: '고객지원', to: here },
];
const links = [
  { label: '개인정보처리방침', to: here, strong: true },
  { label: '이용약관', to: here },
  { label: '접근성 안내', to: here },
  { label: '고객지원', to: here },
];
const keywords = [
  { label: '신규가입', to: here },
  { label: '환전', to: here },
];
const types = ['전체', '입금', '출금'];

// 컴포넌트 예제: GNB·MobileMenu·Footer·Breadcrumb·PageTitle·SectionHeader·FilterSheet·SearchPanel·SuggestedKeywords
export default function LayoutGuide() {
  const [login, setLogin] = useState(true);
  const [pressed, setPressed] = useState('');
  const [bookmarked, setBookmarked] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [type, setType] = useState('전체');
  const [result, setResult] = useState('');
  const [downloaded, setDownloaded] = useState(false);

  const goTop = () => {
    document.getElementById('main').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };

  return (
    <GuidePage title="화면 공통 컴포넌트 예제">
      <ComponentDoc
        name="GNB"
        description="화면 위쪽의 공통 메뉴입니다. 767px 이하에서는 로고, 검색, 메뉴 버튼만 보이고 메뉴 버튼이 전체 메뉴(MobileMenu)를 엽니다."
        code={`<GNB
  items={[
    { label: '내 계좌', to: '/accounts', current: 'page' },
    { label: '이체', to: '/transfer' },
  ]}
  homeTo="/accounts"
  timeLeft="10:00"
  onSearch={openSearch}
  onExtend={extend}
  onLogout={logout}
/>`}
        props={[
          ['items', '{ label, to, current } 배열', '필수', '메뉴. label은 서로 달라야 합니다.'],
          [
            'items의 current',
            "'page' · true",
            '없음',
            "그 화면을 보고 있으면 'page', 그 메뉴의 하위 화면을 보고 있으면 true",
          ],
          ['homeTo', '주소', '/', '로고를 눌렀을 때 갈 곳'],
          ['login', 'true · false', 'true', '남은 시간·연장·로그아웃 · 로그인 버튼'],
          ['timeLeft', '글자', '없음', '남은 시간. 보여 주기만 합니다.'],
          ['onSearch', '함수', '없음', '검색을 눌렀을 때'],
          ['onExtend, onLogout, onLogin', '함수', '없음', '연장, 로그아웃, 로그인을 눌렀을 때'],
          ['그 밖', 'header 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '남은 시간은 스스로 줄지 않습니다. 실제로 줄이려면 끝나기 20초 이상 전에 알리고 연장할 수 있게 해야 합니다(KWCAG 6.2.1).',
          '현재 메뉴는 aria-current로 표시합니다. 색과 밑줄이 함께 바뀝니다. 메뉴 항목은 NavItem이 그립니다.',
          '1280px보다 좁은 PC 화면에서는 메뉴와 버튼 사이 간격이 줄어듭니다.',
          '메뉴가 5개 이상이거나 이름이 길면 768px 화면에서 한 줄에 들어가는지 확인합니다.',
        ]}
      >
        <Example title="상태 바꾸기">
          <Button variant="secondary" size="m" onClick={() => setLogin(!login)}>
            {login ? '로그인 전 보기' : '로그인 후 보기'}
          </Button>
          <span role="status">{pressed && `${pressed}을(를) 눌렀습니다.`}</span>
        </Example>
        <GNB
          items={items}
          homeTo={here}
          login={login}
          timeLeft="10:00"
          onSearch={() => setPressed('검색')}
          onLogin={() => setPressed('로그인')}
          onExtend={() => setPressed('연장')}
          onLogout={() => setPressed('로그아웃')}
        />
      </ComponentDoc>

      <ComponentDoc
        name="MobileMenu"
        description="767px 이하에서 메뉴 버튼으로 여는 전체 화면 메뉴입니다. GNB 안에 들어 있어 보통 따로 쓰지 않습니다."
        code={`<MobileMenu open={open} items={items} timeLeft="10:00" onClose={() => setOpen(false)} />`}
        props={[
          ['open', 'true · false', '필수', '열림. 부모가 관리합니다.'],
          ['onClose', '함수', '필수', '닫기 버튼, Esc, 메뉴를 누르거나 화면이 넓어져 닫힐 때'],
          [
            'items, login, timeLeft, onExtend, onLogout, onLogin',
            'GNB와 같음',
            'GNB와 같음',
            'GNB가 받은 값을 그대로 넘깁니다.',
          ],
          ['그 밖', 'dialog 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '메뉴 항목은 MenuItem이 그립니다.',
          '열면 닫기 버튼으로 초점이 가고, 닫으면 메뉴 버튼으로 돌아갑니다.',
          '열어 둔 채 화면이 768px 이상이 되면 닫히고 초점은 본문으로 갑니다.',
          '열어 둔 채 뒤로 가기 등으로 화면을 옮기면 GNB가 닫습니다(useNavigationClose). GNB 없이 쓸 때는 부모가 닫습니다.',
        ]}
      >
        <p className="mobile-only">위 GNB 예제의 메뉴 버튼을 눌러 봅니다.</p>
        <p className="pc-only">
          창 폭을 767px 이하로 줄이면 GNB 예제의 메뉴 버튼으로 열 수 있습니다.
        </p>
      </ComponentDoc>

      <ComponentDoc
        name="Footer"
        description="화면 아래쪽의 공통 영역입니다."
        code={`<Footer
  links={[{ label: '개인정보처리방침', to: '/privacy', strong: true }]}
  contact="고객센터 0000-0000 (가상)"
  hours="평일 09:00~18:00"
  copyright="© DEMO BANK."
  onTop={goTop}
/>`}
        props={[
          ['links', '{ label, to, strong } 배열', '필수', '링크. strong은 강조색으로 보입니다.'],
          ['contact', '글자', '필수', '문의처'],
          ['hours', '글자', '필수', '문의 시간. 767px 이하에서는 다음 줄로 내려갑니다.'],
          ['copyright', '글자', '필수', '저작권과 안내 문구'],
          ['onTop', '함수', '필수', '맨 위로를 눌렀을 때'],
          ['그 밖', 'footer 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          'onTop에서는 스크롤과 함께 초점도 본문 처음으로 옮깁니다. 스크롤만 하면 다음 Tab에서 화면이 다시 아래로 내려갑니다.',
          '문의처는 모든 화면에서 같은 자리에 둡니다(KWCAG 7.2.2).',
        ]}
      >
        <Footer
          links={links}
          contact="고객센터 0000-0000 (가상)"
          hours="평일 09:00~18:00 (은행 휴무일 제외)"
          copyright="© DEMO BANK. 이 화면은 가상 데이터로 만든 시안입니다."
          onTop={goTop}
        />
      </ComponentDoc>

      <ComponentDoc
        name="Breadcrumb"
        description="현재 화면이 어느 메뉴 아래에 있는지 보여 줍니다. 767px 이하에서는 보이지 않습니다."
        code={`<Breadcrumb homeTo="/accounts" items={[{ label: '내 계좌', to: '/accounts' }]} current="거래내역" />`}
        props={[
          ['current', '글자', '필수', '현재 화면 이름'],
          [
            'items',
            '{ label, to } 배열',
            '[]',
            '상위 메뉴. 위에서 아래 순서. 자기 화면이 없으면 to를 뺍니다.',
          ],
          ['homeTo', '주소', '/', '집 아이콘을 눌렀을 때 갈 곳'],
          ['그 밖', 'nav 속성', '없음', 'aria-label(기본 "현재 위치") 등을 그대로 전달합니다.'],
        ]}
        notes={['현재 화면은 링크가 아니라 글자이며 aria-current="page"가 붙습니다.']}
      >
        <p className="mobile-only">이 폭에서는 보이지 않습니다.</p>
        <Breadcrumb homeTo={here} items={[{ label: '내 계좌', to: here }]} current="거래내역" />
      </ComponentDoc>

      <ComponentDoc
        name="PageTitle"
        description="화면 제목입니다. 업무 화면에서는 Breadcrumb와 묶은 PageHeader(layouts)를 씁니다."
        code={`<PageTitle title="거래내역" bookmarked={bookmarked} onBookmark={toggle} onPrint={() => window.print()} />`}
        props={[
          ['title', '글자', '필수', '화면 제목'],
          ['headingLevel', '1 ~ 6', '1', '제목 단계. 업무 화면에서는 바꾸지 않습니다.'],
          ['bookmarked', 'true · false', 'false', '즐겨찾기 켜짐'],
          [
            'onBookmark, onDownload, onPrint',
            '함수',
            '없음',
            '준 것만 버튼이 보입니다. 767px 이하에서는 모두 보이지 않습니다.',
          ],
          ['그 밖', 'div 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '한 화면에 하나만 씁니다. 문서 제목은 바뀌지 않으므로 usePageTitle도 함께 부릅니다.',
          '모바일에서도 필요한 기능은 화면 안에 따로 둡니다.',
        ]}
      >
        <PageTitle
          title="거래내역"
          headingLevel={4}
          bookmarked={bookmarked}
          onBookmark={() => setBookmarked(!bookmarked)}
          onDownload={() => setDownloaded(true)}
          onPrint={() => window.print()}
        />
        <p role="status">{downloaded && '파일저장을 눌렀습니다.'}</p>
      </ComponentDoc>

      <ComponentDoc
        name="SectionHeader"
        description="본문을 나누는 구역의 제목입니다. 건수, 전체보기 링크, 접기 버튼을 붙일 수 있습니다."
        code={`<SectionHeader title="입출금" count={2} expanded={expanded} controls="deposit" onToggle={toggle} />
<div id="deposit" className={expanded ? undefined : 'mobile-only'}>…</div>`}
        props={[
          ['title', '글자', '필수', '제목'],
          ['headingLevel', '1 ~ 6', '2', '제목 단계'],
          ['size', 'l · m', 'l', '글자 크기. 767px 이하에서는 모두 m으로 보입니다.'],
          ['count', '숫자', '없음', '건수. 0도 보입니다.'],
          ['subtitle', '글자', '없음', '제목 옆의 보조 글자'],
          ['actionTo', '주소', '없음', '전체보기 링크. 주면 보입니다.'],
          ['actionLabel', '글자', '전체보기', '링크 글자'],
          ['onToggle', '함수', '없음', '접기 버튼을 눌렀을 때. 주면 버튼이 보입니다.'],
          ['expanded', 'true · false', 'true', '펼침. 부모가 관리합니다.'],
          ['controls', 'id', '없음', '접히는 내용의 id'],
          ['그 밖', 'div 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '접힌 내용은 부모가 숨깁니다. 767px 이하에는 접기 버튼이 없으므로 mobile-only 클래스로 PC에서만 숨깁니다.',
          '전체보기는 스크린리더에서 "입출금 전체보기"로 읽혀 다른 구역의 링크와 구분됩니다.',
        ]}
      >
        <SectionHeader
          title="입출금"
          headingLevel={4}
          count={2}
          expanded={expanded}
          controls="layout-guide-deposit"
          onToggle={() => setExpanded(!expanded)}
        />
        <p id="layout-guide-deposit" className={expanded ? undefined : 'mobile-only'}>
          접었다 펼 수 있는 내용입니다.
        </p>
        <SectionHeader
          title="예금·적금"
          headingLevel={4}
          size="m"
          count={2}
          subtitle="13,000,000원"
          actionTo={here}
        />
      </ComponentDoc>

      <ComponentDoc
        name="FilterSheet"
        description="767px 이하에서 화면 아래에 열리는 조회 조건 창입니다. 조건은 children으로 넣습니다."
        code={`<FilterSheet open={open} onSubmit={search} onClose={() => setOpen(false)}>
  <fieldset>…</fieldset>
</FilterSheet>`}
        props={[
          ['open', 'true · false', '필수', '열림. 부모가 관리합니다.'],
          ['title', '글자', '조회 조건', '제목이자 창의 이름'],
          ['submitLabel', '글자', '조회', '아래쪽 버튼 글자'],
          ['children', '요소', '필수', '조회 조건'],
          [
            'onSubmit',
            '함수',
            '필수',
            '조회를 누르거나 입력창에서 Enter를 눌렀을 때. submit 이벤트를 받으며 새로고침은 이미 막혀 있습니다. 자동으로 닫히지 않으므로 open을 false로 바꿉니다.',
          ],
          ['onClose', '함수', '필수', '닫기 버튼, Esc, 화면이 넓어져 닫힐 때'],
          ['그 밖', 'dialog 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '열면 제목으로 초점이 가고, 닫으면 연 버튼으로 돌아갑니다.',
          '여는 버튼은 767px 이하에서만 보이게 합니다. PC에서는 조건을 화면에 펼쳐 둡니다.',
          '조건을 고르는 것만으로 조회하지 않고 조회 버튼을 눌렀을 때 반영합니다.',
          'required, max 같은 브라우저 기본 검사는 끕니다. onSubmit에서 값을 확인하고 오류를 보여 줍니다.',
        ]}
      >
        <p className="pc-only">창 폭을 767px 이하로 줄이면 여는 버튼이 보입니다.</p>
        <div className="mobile-only">
          <Example title="눌러 보기">
            <Button variant="secondary" size="m" onClick={() => setFilterOpen(true)}>
              조회 조건 열기
            </Button>
            <span role="status">{result}</span>
          </Example>
        </div>
        <FilterSheet
          open={filterOpen}
          onSubmit={() => {
            setResult(`${type} 거래를 조회했습니다.`);
            setFilterOpen(false);
          }}
          onClose={() => setFilterOpen(false)}
        >
          <fieldset>
            <legend className="layout-guide__legend">거래 구분</legend>
            <div className="layout-guide__chips">
              {types.map((name) => (
                <Chip key={name} selected={type === name} onClick={() => setType(name)}>
                  {name}
                </Chip>
              ))}
            </div>
          </fieldset>
        </FilterSheet>
      </ComponentDoc>

      <ComponentDoc
        name="SearchPanel"
        description="위쪽 메뉴의 검색 버튼이 여는 통합검색 창입니다. 화면 위에서 열리고 뒤 화면은 어둡게 덮습니다."
        code={`<SearchPanel open={open} placeholder="상품, 메뉴, 혜택 등을 검색해 보세요"
  suggestions={[{ label: '환전', to: '/search?q=환전' }]}
  onSearch={(keyword) => navigate(searchPath(keyword))} onClose={() => setOpen(false)} />`}
        props={[
          ['open', 'true · false', '필수', '열림. 부모가 관리합니다.'],
          ['placeholder', '글자', '없음', '검색창의 안내 글자'],
          ['suggestions', '배열', '필수', '추천 검색어. { label, to }'],
          [
            'onSearch',
            '함수',
            '필수',
            '돋보기를 누르거나 Enter를 눌렀을 때 검색어를 받습니다. 자동으로 닫히지 않습니다.',
          ],
          ['onClose', '함수', '필수', '닫기 버튼과 Esc'],
          ['그 밖', 'dialog 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={[
          '열면 검색창으로 초점이 가고, 닫으면 연 버튼으로 돌아갑니다. 다시 열면 검색창은 비어 있습니다.',
          '화면을 옮기면 닫히도록 부모에서 useNavigationClose를 함께 씁니다.',
        ]}
      >
        <Example title="눌러 보기">
          <Button variant="secondary" size="m" onClick={() => setSearchOpen(true)}>
            통합검색 열기
          </Button>
          <span role="status">{keyword && `'${keyword}' 검색함`}</span>
        </Example>
        <SearchPanel
          open={searchOpen}
          placeholder="상품, 메뉴, 혜택 등을 검색해 보세요"
          suggestions={keywords}
          onSearch={(text) => {
            setKeyword(text);
            setSearchOpen(false);
          }}
          onClose={() => setSearchOpen(false)}
        />
      </ComponentDoc>

      <ComponentDoc
        name="SuggestedKeywords"
        description="추천 검색어입니다. 통합검색 창과 검색 결과가 없는 화면에서 씁니다."
        code={`<SuggestedKeywords items={[{ label: '환전', to: '/search?q=환전' }]} />`}
        props={[
          ['title', '글자', '이런 검색어를 추천드려요', '목록의 제목'],
          ['items', '배열', '필수', '{ label, to }'],
          ['그 밖', 'div 속성', '없음', 'id 등을 그대로 전달합니다.'],
        ]}
        notes={['누르면 화면이 바뀌므로 버튼이 아니라 링크입니다.']}
      >
        <SuggestedKeywords items={keywords} />
      </ComponentDoc>
    </GuidePage>
  );
}
