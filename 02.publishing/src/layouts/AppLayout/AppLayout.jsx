import { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import Dialog from '../../components/Dialog/Dialog.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import GNB from '../../components/GNB/GNB.jsx';
import SearchPanel from '../../components/SearchPanel/SearchPanel.jsx';
import useNavigationClose from '../../hooks/useNavigationClose.js';
import useSearchNavigate from '../../hooks/useSearchNavigate.js';
import { footer, timeLeft } from '../../mock/bank.js';
import { suggestedKeywords } from '../../mock/search.js';
import searchPath from '../../utils/searchPath.js';
import { footerLinks, menu } from './menu.js';
import './AppLayout.scss';

const suggestions = suggestedKeywords.map((label) => ({ label, to: searchPath(label) }));

// 업무 화면의 공통 골격. 시안에 없는 기능은 안내 창을 띄운다.
// 화면에서는 useOutletContext()의 showUnavailable('파일저장')으로 같은 창을 띄운다.
export default function AppLayout() {
  const { pathname } = useLocation();
  const searchNavigate = useSearchNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [unavailable, setUnavailable] = useState({ open: false, name: '' });
  const showUnavailable = (name) => setUnavailable({ open: true, name });

  const closeUnavailable = () => setUnavailable({ ...unavailable, open: false });
  useNavigationClose(() => {
    closeUnavailable();
    setSearchOpen(false);
  });

  const items = menu.map(({ label, to, children }) => ({
    label,
    to,
    current:
      pathname === to ? 'page' : children?.includes(pathname) || pathname.startsWith(`${to}/`),
  }));

  // 버튼이 화면 아래에 남으므로 초점도 본문 처음으로 옮긴다
  const goTop = () => {
    document.getElementById('main').focus({ preventScroll: true });
    window.scrollTo(0, 0);
  };

  return (
    <div className="app-layout">
      <GNB
        items={items}
        homeTo="/accounts"
        timeLeft={timeLeft}
        onSearch={() => setSearchOpen(true)}
        onExtend={() => showUnavailable('시간 연장')}
        onLogout={() => showUnavailable('로그아웃')}
      />
      <main id="main" className="app-layout__main" tabIndex={-1}>
        <Outlet context={{ showUnavailable }} />
      </main>
      <Footer links={footerLinks} {...footer} onTop={goTop} />
      <SearchPanel
        open={searchOpen}
        placeholder="상품, 메뉴, 혜택 등을 검색해 보세요"
        suggestions={suggestions}
        onSearch={searchNavigate}
        onClose={() => setSearchOpen(false)}
      />
      <Dialog
        open={unavailable.open}
        type="alert"
        title="시안에서는 제공하지 않습니다"
        onClose={closeUnavailable}
      >
        {unavailable.name} 기능은 버튼 모양만 만들었습니다.
      </Dialog>
    </div>
  );
}
