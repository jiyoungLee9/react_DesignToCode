import { useState } from 'react';
import { useOutletContext } from 'react-router';
import Breadcrumb from '../../components/Breadcrumb/Breadcrumb.jsx';
import PageTitle from '../../components/PageTitle/PageTitle.jsx';
import './PageHeader.scss';

// 업무 화면의 위치와 제목. AppLayout 안에서만 쓴다. parents는 상위 메뉴 [{ label, to }].
// 즐겨찾기나 인쇄가 필요 없는 화면은 tools={false}로 도구 버튼을 숨긴다.
export default function PageHeader({ title, parents, tools = true }) {
  const { showUnavailable } = useOutletContext();
  const [bookmarked, setBookmarked] = useState(false);

  return (
    <div className="page-header">
      <Breadcrumb homeTo="/accounts" items={parents} current={title} />
      <PageTitle
        title={title}
        {...(tools && {
          bookmarked,
          onBookmark: () => setBookmarked(!bookmarked),
          onDownload: () => showUnavailable('파일저장'),
          onPrint: () => window.print(),
        })}
      />
    </div>
  );
}
