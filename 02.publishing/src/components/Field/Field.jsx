import { useId } from 'react';
import Icon from '../Icon/Icon.jsx';
import './Field.scss';

// TextField·Select·DateField가 함께 쓰는 틀: 레이블, 도움말, 오류 문구를 입력 요소와 연결한다.
// children은 입력 요소에 줄 속성을 받아 입력 요소를 그리는 함수다.
export default function Field({
  id,
  label,
  hideLabel = false,
  helperText,
  errorMessage,
  describedBy,
  className,
  children,
}) {
  const autoId = useId();
  if (!label) throw new Error('입력 컴포넌트에 label이 없습니다');

  const controlId = id ?? autoId;
  const messageId = `${controlId}-message`;
  const message = errorMessage || helperText;
  const descriptionIds = [describedBy, message && messageId].filter(Boolean).join(' ');

  return (
    <div className={['field', className].filter(Boolean).join(' ')}>
      <label htmlFor={controlId} className={hideLabel ? 'visually-hidden' : 'field__label'}>
        {label}
      </label>
      {children({
        id: controlId,
        ...(errorMessage && { 'aria-invalid': true }),
        ...(descriptionIds && { 'aria-describedby': descriptionIds }),
      })}
      {/* 초점이 이미 입력창에 있어도 오류를 읽어 주도록 항상 남겨 둔다 */}
      <div aria-live="polite">
        {message && (
          <p
            id={messageId}
            className={['field__message', errorMessage && 'field__message--error']
              .filter(Boolean)
              .join(' ')}
          >
            {errorMessage && <Icon name="alert" size="s" className="field__message-icon" />}
            {message}
          </p>
        )}
      </div>
    </div>
  );
}
