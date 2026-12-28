import { useEffect } from 'react';

// 화면마다 다른 문서 제목 (코드규칙 2-5). 형식: 화면명 - 데모은행
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} - 데모은행`;
  }, [title]);
}
