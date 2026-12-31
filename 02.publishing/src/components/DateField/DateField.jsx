import Field from '../Field/Field.jsx';
import Icon from '../Icon/Icon.jsx';
import './DateField.scss';

// 브라우저 기본 날짜 입력. value·min·max는 2027-03-15 형식이고, 보이는 표기는 브라우저가 정한다.
export default function DateField({
  id,
  label,
  hideLabel,
  helperText,
  errorMessage,
  className,
  'aria-describedby': describedBy,
  ...rest
}) {
  return (
    <Field {...{ id, label, hideLabel, helperText, errorMessage, describedBy, className }}>
      {(controlProps) => (
        <span className="date-field">
          <input {...rest} {...controlProps} type="date" className="date-field__input" />
          <Icon name="calendar" size="m" className="date-field__icon" />
        </span>
      )}
    </Field>
  );
}
