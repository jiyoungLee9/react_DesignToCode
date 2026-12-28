import { Navigate, Route, Routes } from 'react-router';
import AppLayout from './layouts/AppLayout/AppLayout.jsx';
import MyAccounts from './pages/MyAccounts/MyAccounts.jsx';
import NotFound from './pages/NotFound/NotFound.jsx';
import ProductFinder from './pages/ProductFinder/ProductFinder.jsx';
import TransactionHistory from './pages/TransactionHistory/TransactionHistory.jsx';
import FoundationGuide from './pages/guide/FoundationGuide/FoundationGuide.jsx';

export default function App() {
  return (
    <Routes>
      {/* layout 밖에 둔다. 안에 두면 첫 접속이 화면 이동으로 처리되어 초점이 본문으로 옮겨진다 */}
      <Route path="/" element={<Navigate to="/accounts" replace />} />
      <Route element={<AppLayout />}>
        <Route path="/accounts" element={<MyAccounts />} />
        <Route path="/transactions" element={<TransactionHistory />} />
        <Route path="/products" element={<ProductFinder />} />
        <Route path="/guide/foundation" element={<FoundationGuide />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
