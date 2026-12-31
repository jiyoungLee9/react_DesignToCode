import { useId } from 'react';
import Chip from '../../components/Chip/Chip.jsx';
import DateField from '../../components/DateField/DateField.jsx';
import Icon from '../../components/Icon/Icon.jsx';
import { isPreset, presets, today, types } from './search.js';
import './FilterFields.scss';

// 조회 조건 입력. variant는 bar(768 이상, 한 줄)와 sheet(조회 조건 창).
// 기간 칩은 두 날짜를 채우는 버튼이고, 선택 여부는 날짜에서 계산한다.
// error는 { field, message }, children은 bar의 조회 버튼이다.
export default function FilterFields({ variant = 'bar', value, error, onChange, children }) {
  const id = useId();
  const messageId = `${id}-message`;
  const update = (changes) => onChange({ ...value, ...changes });

  const dateProps = (field) => ({
    hideLabel: true,
    name: field,
    max: today,
    value: value[field],
    onChange: (event) => update({ [field]: event.target.value }),
    className: `filter-fields__date filter-fields__date--${variant}`,
    ...(error?.field === field && { 'aria-invalid': true, 'aria-describedby': messageId }),
  });

  return (
    <div className={`filter-fields filter-fields--${variant}`}>
      <div role="group" aria-labelledby={`${id}-period`} className="filter-fields__period">
        <div className={`filter-fields__row filter-fields__row--${variant}`}>
          <p id={`${id}-period`} className="filter-fields__label">
            {variant === 'bar' ? '조회기간' : '기간'}
          </p>
          <div className="filter-fields__chips">
            {presets.map((preset) => (
              <Chip
                key={preset.label}
                selected={isPreset(value, preset)}
                onClick={() => update({ start: preset.start, end: preset.end })}
              >
                {preset.label}
              </Chip>
            ))}
          </div>
          <div className="filter-fields__range">
            <DateField label="시작일" {...dateProps('start')} />
            <span aria-hidden="true" className="filter-fields__tilde">
              ~
            </span>
            <DateField label="종료일" {...dateProps('end')} />
          </div>
        </div>
        {/* 초점이 이미 입력창에 있어도 오류를 읽어 주도록 항상 남겨 둔다 */}
        <div aria-live="polite">
          {error && (
            <p id={messageId} className="filter-fields__message">
              <Icon name="alert" size="s" className="filter-fields__message-icon" />
              {error.message}
            </p>
          )}
        </div>
      </div>
      <div className="filter-fields__end">
        <div
          role="group"
          aria-labelledby={`${id}-type`}
          className={`filter-fields__row filter-fields__row--${variant}`}
        >
          <p
            id={`${id}-type`}
            className={variant === 'bar' ? 'visually-hidden' : 'filter-fields__label'}
          >
            거래 구분
          </p>
          <div className="filter-fields__chips">
            {types.map((type) => (
              <Chip key={type} selected={value.type === type} onClick={() => update({ type })}>
                {type}
              </Chip>
            ))}
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
