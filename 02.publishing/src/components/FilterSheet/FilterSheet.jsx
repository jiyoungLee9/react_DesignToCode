import { useId, useRef } from 'react';
import useModalDialog from '../../hooks/useModalDialog.js';
import Button from '../Button/Button.jsx';
import IconButton from '../IconButton/IconButton.jsx';
import './FilterSheet.scss';

// 767 이하에서 화면 아래에 열리는 조회 조건 창. 조건은 children으로 받는다.
// 열림은 부모가 open으로 관리한다. onSubmit 뒤에 닫는 것도 부모가 한다 (Dialog와 같음).
export default function FilterSheet({
  open,
  title = '조회 조건',
  submitLabel = '조회',
  onSubmit,
  onClose,
  className,
  children,
  ...rest
}) {
  const titleRef = useRef(null);
  const id = useId();
  const dialogProps = useModalDialog({
    open,
    onClose,
    initialFocusRef: titleRef,
    mobileOnly: true,
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit(event);
  };

  return (
    <dialog
      {...rest}
      {...dialogProps}
      className={['filter-sheet', className].filter(Boolean).join(' ')}
      aria-labelledby={id}
    >
      <div className="filter-sheet__header">
        <h2 ref={titleRef} id={id} className="filter-sheet__title" tabIndex={-1}>
          {title}
        </h2>
        <IconButton icon="close" label="닫기" onClick={() => onClose()} />
      </div>
      <form className="filter-sheet__form" noValidate onSubmit={handleSubmit}>
        {children}
        <Button type="submit">{submitLabel}</Button>
      </form>
    </dialog>
  );
}
