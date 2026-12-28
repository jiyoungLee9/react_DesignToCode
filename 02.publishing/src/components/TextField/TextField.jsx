import Field from '../Field/Field.jsx';
import Icon from '../Icon/Icon.jsx';
import './TextField.scss';

export default function TextField({
  id,
  label,
  hideLabel,
  helperText,
  errorMessage,
  trailingIcon,
  type = 'text',
  className,
  'aria-describedby': describedBy,
  ...rest
}) {
  return (
    <Field {...{ id, label, hideLabel, helperText, errorMessage, describedBy, className }}>
      {(controlProps) => (
        <span className="text-field">
          <input
            {...rest}
            {...controlProps}
            type={type}
            className={['text-field__input', trailingIcon && 'text-field__input--with-icon']
              .filter(Boolean)
              .join(' ')}
          />
          {trailingIcon && <Icon name={trailingIcon} size="m" className="text-field__icon" />}
        </span>
      )}
    </Field>
  );
}
