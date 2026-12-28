import Field from '../Field/Field.jsx';
import Icon from '../Icon/Icon.jsx';
import './Select.scss';

// 네이티브 select. 지원하는 브라우저에서는 펼친 목록도 디자인대로 보이고, 나머지는 기본 목록이 열린다.
export default function Select({
  id,
  label,
  hideLabel,
  helperText,
  errorMessage,
  placeholder,
  options,
  className,
  'aria-describedby': describedBy,
  ...rest
}) {
  return (
    <Field {...{ id, label, hideLabel, helperText, errorMessage, describedBy, className }}>
      {(controlProps) => (
        <span className="select">
          <select {...rest} {...controlProps} className="select__control">
            {placeholder && (
              <option value="" disabled hidden className="select__placeholder">
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="select__option"
              >
                {option.label}
              </option>
            ))}
          </select>
          <Icon name="chevron-down" size="m" className="select__icon" />
        </span>
      )}
    </Field>
  );
}
