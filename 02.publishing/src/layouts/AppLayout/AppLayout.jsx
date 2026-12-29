import { useState } from 'react';
import { Outlet, useLocation } from 'react-router';
import Dialog from '../../components/Dialog/Dialog.jsx';
import Footer from '../../components/Footer/Footer.jsx';
import GNB from '../../components/GNB/GNB.jsx';
import { footerLinks, menu } from './menu.js';
import './AppLayout.scss';

// 업무 화면의 공통 골격. 시안에 없는 기능은 안내 창을 띄운다.
// 화면에서는 useOutletContext()의 showUnavailable('파일저장')으로 같은 창을 띄운다.
export default function AppLayout() {
  const { pathname } = useLocation();
  const [unavailable, setUnavailable] = useState({ open: false, name: '' });
  const showUnavailable = (name) => setUnavailable({ open: true, name });

  const items = menu.map(({ label, to, children }) => ({
    label,
    to,
    current: pathname === to ? 'page' : children?.includes(pathname),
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
        timeLeft="10:00"
        onSearch={() => showUnavailable('검색')}
        onExtend={() => showUnavailable('시간 연장')}
        onLogout={() => showUnavailable('로그아웃')}
      />
      <main id="main" className="app-layout__main" tabIndex={-1}>
        <Outlet context={{ showUnavailable }} />
      </main>
      <Footer
        links={footerLinks}
        contact="고객센터 0000-0000 (가상)"
        hours="평일 09:00~18:00 (은행 휴무일 제외)"
        copyright="© DEMO BANK. 이 화면은 가상 데이터로 만든 시안입니다."
        onTop={goTop}
      />
      <Dialog
        open={unavailable.open}
        type="alert"
        title="시안에서는 제공하지 않습니다"
        onClose={() => setUnavailable({ ...unavailable, open: false })}
      >
        {unavailable.name} 기능은 버튼 모양만 만들었습니다.
      </Dialog>
    </div>
  );
}
