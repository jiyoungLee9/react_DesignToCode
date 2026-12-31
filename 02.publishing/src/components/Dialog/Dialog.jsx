import { useId, useRef } from 'react';
import useModalDialog from '../../hooks/useModalDialog.js';
import Button from '../Button/Button.jsx';
import IconButton from '../IconButton/IconButton.jsx';
import KeyValue from '../KeyValue/KeyValue.jsx';
import './Dialog.scss';

// 확인 대화상자. 열고 닫는 처리는 useModalDialog가 맡는다. details는 본문 아래에 보여 줄 이름과 값의 목록이다.
// 열림은 부모가 open으로 관리한다. onConfirm 뒤에 닫는 것도 부모가 한다.
export default function Dialog({
  open,
  type = 'confirm',
  title,
  details,
  confirmLabel = '확인',
  cancelLabel = '취소',
  onConfirm,
  onClose,
  className,
  children,
  ...rest
}) {
  const titleRef = useRef(null);
  const id = useId();
  const dialogProps = useModalDialog({ open, onClose, initialFocusRef: titleRef });

  return (
    <dialog
      {...rest}
      {...dialogProps}
      className={['dialog', className].filter(Boolean).join(' ')}
      aria-labelledby={`${id}-title`}
      aria-describedby={details ? `${id}-body ${id}-details` : `${id}-body`}
    >
      <div className="dialog__header">
        <h2 ref={titleRef} id={`${id}-title`} className="dialog__title" tabIndex={-1}>
          {title}
        </h2>
        <IconButton icon="close" label="닫기" size="s" onClick={() => onClose()} />
      </div>
      <div id={`${id}-body`} className="dialog__body">
        {children}
      </div>
      {details && <KeyValue variant="list" id={`${id}-details`} items={details} />}
      <div className="dialog__footer">
        {type === 'confirm' && (
          <Button variant="neutral" className="dialog__action" onClick={() => onClose()}>
            {cancelLabel}
          </Button>
        )}
        <Button className="dialog__action" onClick={() => (onConfirm ?? onClose)()}>
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
