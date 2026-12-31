import { useId, useRef, useState } from 'react';
import useModalDialog from '../../hooks/useModalDialog.js';
import IconButton from '../IconButton/IconButton.jsx';
import SearchField from '../SearchField/SearchField.jsx';
import SuggestedKeywords from '../SuggestedKeywords/SuggestedKeywords.jsx';
import './SearchPanel.scss';

// 화면 위에서 열리는 통합검색 창. GNB의 검색 버튼이 연다. 열면 검색창으로 초점이 간다.
// 검색하거나 추천 검색어로 이동한 뒤 닫는 것은 부모가 한다 (useNavigationClose).
export default function SearchPanel({
  open,
  placeholder,
  suggestions,
  onSearch,
  onClose,
  className,
  ...rest
}) {
  const inputRef = useRef(null);
  const id = useId();
  const dialogProps = useModalDialog({ open, onClose, initialFocusRef: inputRef });

  // 다시 열 때는 빈 검색창으로 시작한다
  const [text, setText] = useState('');
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setText('');
  }

  return (
    <dialog
      {...rest}
      {...dialogProps}
      className={['search-panel', className].filter(Boolean).join(' ')}
      aria-labelledby={id}
    >
      <div className="search-panel__inner">
        <div className="search-panel__header">
          <h2 id={id} className="search-panel__title">
            통합검색
          </h2>
          <IconButton icon="close" label="닫기" onClick={() => onClose()} />
        </div>
        <form
          role="search"
          aria-labelledby={id}
          onSubmit={(event) => {
            event.preventDefault();
            // 검색어가 없으면 이동하지 않고 이어서 입력하게 한다
            if (text.trim()) onSearch(text.trim());
            else inputRef.current.focus();
          }}
        >
          <SearchField
            ref={inputRef}
            label="검색어"
            placeholder={placeholder}
            value={text}
            onChange={(event) => setText(event.target.value)}
          />
        </form>
        <SuggestedKeywords items={suggestions} />
      </div>
    </dialog>
  );
}
