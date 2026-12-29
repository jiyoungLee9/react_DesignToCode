import { useState } from 'react';
import { useOutletContext } from 'react-router';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb.jsx';
import PageTitle from '../../components/PageTitle/PageTitle.jsx';
import './PageHeader.scss';

// 업무 화면의 위치와 제목. AppLayout 안에서만 쓴다. parents는 상위 메뉴 [{ label, to }].
export default function PageHeader({ title, parents }) {
  const { showUnavailable } = useOutletContext();
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <div className="page-header">
      <Breadcrumb homeTo="/accounts" items={parents} current={title} />
      <PageTitle
        title={title}
        bookmarked={bookmarked}
        onBookmark={() => setBookmarked(!bookmarked)}
        onDownload={() => showUnavailable('파일저장')}
        onPrint={() => window.print()}
      />
    </div>
  );
}
