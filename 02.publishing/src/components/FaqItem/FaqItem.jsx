import { useId, useState } from 'react';
import Icon from '../Icon/Icon.jsx';
import './FaqItem.scss';

// 자주 묻는 질문 한 줄(li). 질문 전체가 답변을 펼치고 접는 버튼이다.
export default function FaqItem({
  question,
  answer,
  headingLevel = 3,
  defaultExpanded = false,
  className,
  ...rest
}) {
  const answerId = useId();
  const [expanded, setExpanded] = useState(defaultExpanded);
  const Heading = `h${headingLevel}`;

  return (
    <li {...rest} className={['faq-item', className].filter(Boolean).join(' ')}>
      <Heading>
        <button
          type="button"
          className="faq-item__question"
          aria-expanded={expanded}
          aria-controls={answerId}
          onClick={() => setExpanded(!expanded)}
        >
          <span className="faq-item__label">{question}</span>
          <Icon
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size="m"
            className="faq-item__icon"
          />
        </button>
      </Heading>
      <p id={answerId} className="faq-item__answer" hidden={!expanded}>
        {answer}
      </p>
    </li>
  );
}
