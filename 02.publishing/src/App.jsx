import { Navigate, Route, Routes } from 'react-router';
import AppLayout from './layouts/AppLayout/AppLayout.jsx';
import GuideLayout from './layouts/GuideLayout/GuideLayout.jsx';
import RootLayout from './layouts/RootLayout/RootLayout.jsx';
import MyAccounts from './pages/MyAccounts/MyAccounts.jsx';
import BenefitDetail from './pages/BenefitDetail/BenefitDetail.jsx';
import Preparing from './pages/Preparing/Preparing.jsx';
import NotFound from './pages/NotFound/NotFound.jsx';
import ProductDetail from './pages/ProductDetail/ProductDetail.jsx';
import ProductFinder from './pages/ProductFinder/ProductFinder.jsx';
import SearchResult from './pages/SearchResult/SearchResult.jsx';
import TransactionHistory from './pages/TransactionHistory/TransactionHistory.jsx';
import Support from './pages/Support/Support.jsx';
import Transfer from './pages/Transfer/Transfer.jsx';
import ActionGuide from './pages/guide/ActionGuide/ActionGuide.jsx';
import DataGuide from './pages/guide/DataGuide/DataGuide.jsx';
import FeedbackGuide from './pages/guide/FeedbackGuide/FeedbackGuide.jsx';
import FormGuide from './pages/guide/FormGuide/FormGuide.jsx';
import FoundationGuide from './pages/guide/FoundationGuide/FoundationGuide.jsx';
import GuideHome from './pages/guide/GuideHome/GuideHome.jsx';
import LayoutGuide from './pages/guide/LayoutGuide/LayoutGuide.jsx';
import TokensGuide from './pages/guide/TokensGuide/TokensGuide.jsx';

export default function App() {
  return (
    <Routes>
      {/* layout 밖에 둔다. 안에 두면 첫 접속이 화면 이동으로 처리되어 초점이 본문으로 옮겨진다 */}
      <Route path="/" element={<Navigate to="/accounts" replace />} />
      <Route element={<RootLayout />}>
        <Route element={<AppLayout />}>
          <Route path="/accounts" element={<MyAccounts />} />
          <Route path="/transactions" element={<TransactionHistory />} />
          <Route path="/transfer" element={<Transfer />} />
          <Route path="/products" element={<ProductFinder />} />
          <Route path="/products/:id" element={<ProductDetail />} />
          <Route path="/support" element={<Support />} />
          <Route path="/search" element={<SearchResult />} />
          <Route path="/benefits/:id" element={<BenefitDetail />} />
          {/* 화면이 없는 링크. 화면을 만들면 element만 바꾼다 */}
          <Route path="/privacy" element={<Preparing title="개인정보처리방침" />} />
          <Route path="/terms" element={<Preparing title="이용약관" />} />
          <Route path="/accessibility" element={<Preparing title="접근성 안내" />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="/guide" element={<GuideLayout />}>
          <Route index element={<GuideHome />} />
          <Route path="tokens" element={<TokensGuide />} />
          <Route path="foundation" element={<FoundationGuide />} />
          <Route path="action" element={<ActionGuide />} />
          <Route path="form" element={<FormGuide />} />
          <Route path="feedback" element={<FeedbackGuide />} />
          <Route path="data" element={<DataGuide />} />
          <Route path="layout" element={<LayoutGuide />} />
        </Route>
      </Route>
    </Routes>
  );
}
