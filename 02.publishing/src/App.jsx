import { Routes, Route } from 'react-router';
import SetupCheck from './pages/SetupCheck/SetupCheck.jsx';

// 실행 환경 확인용 라우트. 화면(내 계좌·거래내역·상품 찾기)을 만들면 교체한다.
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<SetupCheck />} />
      <Route path="*" element={<SetupCheck notFound />} />
    </Routes>
  );
}
