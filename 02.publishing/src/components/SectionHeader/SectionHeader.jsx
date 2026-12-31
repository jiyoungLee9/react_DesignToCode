import Button from '../Button/Button.jsx';
import IconButton from '../IconButton/IconButton.jsx';
import './SectionHeader.scss';

// 본문 구역의 제목. onToggle을 주면 접기 버튼이 생기고, 접힌 내용을 숨기는 것은 부모가 맡는다.
// 767 이하에서는 접기 버튼이 없으므로 부모는 접힌 내용을 PC에서만 숨긴다 (className="mobile-only").
export default function SectionHeader({
  title,
  headingLevel = 2,
  size = 'l',
  count,
  subtitle,
  actionLabel = '전체보기',
  actionTo,
  expanded = true,
  controls,
  onToggle,
  className,
  ...rest
}) {
  const Heading = `h${headingLevel}`;

  return (
    <div {...rest} className={['section-header', className].filter(Boolean).join(' ')}>
      <div className="section-header__text">
        <Heading
          className={['section-header__title', size === 'm' && 'section-header__title--m']
            .filter(Boolean)
            .join(' ')}
        >
          {title}
          {count !== undefined && (
            <>
              {' '}
              <span className="section-header__count">{count}</span>
            </>
          )}
        </Heading>
        {subtitle && <p className="section-header__subtitle">{subtitle}</p>}
      </div>
      {actionTo && (
        <Button
          variant="text"
          size="s"
          trailingIcon="chevron-right"
          to={actionTo}
          aria-label={`${title} ${actionLabel}`}
        >
          {actionLabel}
        </Button>
      )}
      {onToggle && (
        <div className="section-header__toggle pc-only">
          <IconButton
            icon={expanded ? 'minus' : 'plus'}
            label={`${title} 내용`}
            variant="outline"
            size="s"
            aria-expanded={expanded}
            aria-controls={controls}
            onClick={onToggle}
          />
        </div>
      )}
    </div>
  );
}
