import { useState } from 'react';
import { useLocation } from 'react-router';

// 화면을 옮기면(같은 주소로 다시 이동해도) close를 부른다. 입력값을 주소에 맞출 때도 쓴다.
// 창을 연 채 뒤로 가기 등으로 화면을 옮기면 close를 부른다. 여러 화면이 함께 쓰는 틀의 창에만 필요하다.
// 렌더링 중에 닫아야 창이 닫힌 뒤 RootLayout이 본문으로 초점을 옮긴다.
export default function useNavigationClose(close) {
  const { key } = useLocation();
  const [currentKey, setCurrentKey] = useState(key);
  if (key !== currentKey) {
    setCurrentKey(key);
    close();
  }
}
