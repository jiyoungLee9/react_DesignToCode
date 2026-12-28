import { Navigate, Route, Routes } from 'react-router';
import AppLayout from './layouts/AppLayout/AppLayout.jsx';
import GuideLayout from './layouts/GuideLayout/GuideLayout.jsx';
import RootLayout from './layouts/RootLayout/RootLayout.jsx';
import MyAccounts from './pages/MyAccounts/MyAccounts.jsx';
import NotFound from './pages/NotFound/NotFound.jsx';
import ProductFinder from './pages/ProductFinder/ProductFinder.jsx';
import TransactionHistory from './pages/TransactionHistory/TransactionHistory.jsx';
import ActionGuide from './pages/guide/ActionGuide/ActionGuide.jsx';
import FormGuide from './pages/guide/FormGuide/FormGuide.jsx';
import FoundationGuide from './pages/guide/FoundationGuide/FoundationGuide.jsx';
import GuideHome from './pages/guide/GuideHome/GuideHome.jsx';

export default function App() {
  return (
    <Routes>
      {/* layout 밖에 둔다. 안에 두면 첫 접속이 화면 이동으로 처리되어 초점이 본문으로 옮겨진다 */}
      <Route path="/" element={<Navigate to="/accounts" replace />} />
      <Route element={<RootLayout />}>
        <Route element={<AppLayout />}>
          <Route path="/accounts" element={<MyAccounts />} />
          <Route path="/transactions" element={<TransactionHistory />} />
          <Route path="/products" element={<ProductFinder />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/guide" element={<GuideLayout />}>
          <Route index element={<GuideHome />} />
          <Route path="foundation" element={<FoundationGuide />} />
          <Route path="action" element={<ActionGuide />} />
          <Route path="form" element={<FormGuide />} />
        </Route>
      </Route>
    </Routes>
  );
}
