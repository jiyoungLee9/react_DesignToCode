import { useLocation, useNavigate } from 'react-router';
import searchPath from '../utils/searchPath.js';

// 검색어를 받아 통합검색 결과로 이동한다.
// 이미 보고 있는 검색 결과면 방문 기록을 쌓지 않는다. 쌓이면 뒤로 가기를 눌러도 화면이 그대로다.
export default function useSearchNavigate() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();

  return (keyword) => {
    const to = searchPath(keyword);
    navigate(to, { replace: to === pathname + search });
  };
}
