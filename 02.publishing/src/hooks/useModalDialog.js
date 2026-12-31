import { useLayoutEffect, useRef } from 'react';

// styles/abstracts/_breakpoints.scss의 $mobile-max와 같은 값 (JS에서는 Sass 변수를 쓸 수 없다)
// screen이 없으면 용지 폭이 768 이상일 때 인쇄하면서 창이 닫힌다
const DESKTOP = 'screen and (not (max-width: 767px))';

// 네이티브 dialog를 open으로 열고 닫는다 (Dialog·MobileMenu·FilterSheet·SearchPanel 공용).
// showModal()이 배경 막기, Esc 닫기, 연 버튼으로 초점 복귀를 맡는다.
// mobileOnly를 주면 열어 둔 채 화면이 768 이상이 될 때 닫는다.
export default function useModalDialog({ open, onClose, initialFocusRef, mobileOnly = false }) {
  const dialogRef = useRef(null);

  // 화면에서 빠지기 전에 닫아야 연 버튼으로 초점이 돌아가므로 layout effect를 쓴다
  useLayoutEffect(() => {
    if (!open) return undefined;
    const dialog = dialogRef.current;
    const root = document.documentElement;
    // 스크롤바가 자리를 차지하고 있을 때만 그 자리를 남긴다 (_reset.scss). 겹쳐 열 때는 처음 값을 유지한다
    if (!document.querySelector('dialog[open]')) {
      root.toggleAttribute('data-scrollbar', window.innerWidth > root.clientWidth);
    }
    dialog.showModal();
    initialFocusRef.current.focus();

    // 연 버튼이 화면에서 사라져 초점이 돌아갈 곳이 없으면 본문으로 옮긴다
    const close = () => {
      dialog.close();
      const { activeElement, body } = document;
      if (activeElement === body || dialog.contains(activeElement)) {
        document.getElementById('main')?.focus({ preventScroll: true });
      }
    };
    if (!mobileOnly) return close;

    const desktop = window.matchMedia(DESKTOP);
    const handleChange = (event) => {
      if (event.matches) close();
    };
    desktop.addEventListener('change', handleChange);
    return () => {
      desktop.removeEventListener('change', handleChange);
      close();
    };
  }, [open, initialFocusRef, mobileOnly]);

  // 부모가 닫지 않은 경우(Esc, 화면 폭 변경)만 부모에 알린다
  const handleClose = (event) => {
    if (open && !event.currentTarget.open) onClose();
  };

  return { ref: dialogRef, onClose: handleClose };
}
