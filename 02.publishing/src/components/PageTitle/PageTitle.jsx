import IconButton from '../IconButton/IconButton.jsx';
import './PageTitle.scss';

// 화면 제목. 화면마다 하나만 쓴다. 이벤트를 준 도구 버튼만 보이고, 767 이하에서는 제목만 보인다.
export default function PageTitle({
  title,
  headingLevel = 1,
  bookmarked = false,
  onBookmark,
  onDownload,
  onPrint,
  className,
  ...rest
}) {
  const Heading = `h${headingLevel}`;

  return (
    <div {...rest} className={['page-title', className].filter(Boolean).join(' ')}>
      <Heading className="page-title__heading">{title}</Heading>
      {(onBookmark || onDownload || onPrint) && (
        <div className="page-title__tools">
          {onBookmark && (
            <IconButton icon="star" label="즐겨찾기" pressed={bookmarked} onClick={onBookmark} />
          )}
          {onDownload && <IconButton icon="download" label="파일저장" onClick={onDownload} />}
          {onPrint && <IconButton icon="print" label="화면 전체 인쇄" onClick={onPrint} />}
        </div>
      )}
    </div>
  );
}
